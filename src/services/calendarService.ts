import { Task, GoogleCalendarEvent, GoogleAuthUser } from '../types';

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: {
              access_token?: string;
              error?: string;
              expires_in?: number;
            }) => void;
          }) => {
            requestAccessToken: (options?: { prompt?: string }) => void;
          };
        };
      };
    };
  }
}

const GOOGLE_AUTH_STORAGE_KEY = 'taskflow_google_auth';
const CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3';
const USERINFO_API_BASE = 'https://www.googleapis.com/oauth2/v2/userinfo';

class GoogleCalendarService {
  private tokenClient: { requestAccessToken: (options?: { prompt?: string }) => void } | null = null;

  public getSavedAuth(): GoogleAuthUser | null {
    try {
      const data = localStorage.getItem(GOOGLE_AUTH_STORAGE_KEY);
      if (!data) return null;
      const parsed: GoogleAuthUser = JSON.parse(data);
      if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
        // Expired
        this.clearAuth();
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  public saveAuth(auth: GoogleAuthUser) {
    localStorage.setItem(GOOGLE_AUTH_STORAGE_KEY, JSON.stringify(auth));
  }

  public clearAuth() {
    localStorage.removeItem(GOOGLE_AUTH_STORAGE_KEY);
  }

  public async fetchUserProfile(accessToken: string): Promise<{ email?: string; name?: string; picture?: string } | null> {
    try {
      const res = await fetch(USERINFO_API_BASE, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to fetch user profile:', e);
      return null;
    }
  }

  /**
   * Request Google OAuth Access Token via GSI
   */
  public async requestOAuthToken(clientId: string): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!window.google?.accounts?.oauth2) {
        reject(new Error('Google Identity Services no está listo aún. Por favor espera unos segundos y reintenta.'));
        return;
      }

      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
        callback: (resp) => {
          if (resp.error) {
            reject(new Error(resp.error));
          } else if (resp.access_token) {
            const expiresInSec = resp.expires_in || 3599;
            const expiresAt = Date.now() + expiresInSec * 1000;
            
            // Get user info
            this.fetchUserProfile(resp.access_token).then((profile) => {
              const auth: GoogleAuthUser = {
                accessToken: resp.access_token!,
                expiresAt,
                userEmail: profile?.email || null,
                userName: profile?.name || null,
                avatarUrl: profile?.picture || null,
              };
              this.saveAuth(auth);
            });

            resolve(resp.access_token);
          } else {
            reject(new Error('No se recibió token de acceso.'));
          }
        },
      });

      this.tokenClient = client;
      client.requestAccessToken({ prompt: '' });
    });
  }

  /**
   * Fetch upcoming Google Calendar events
   */
  public async fetchEvents(
    accessToken: string,
    timeMin?: string,
    timeMax?: string
  ): Promise<GoogleCalendarEvent[]> {
    const min = timeMin || new Date().toISOString();
    const max = timeMax || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days ahead

    const url = `${CALENDAR_API_BASE}/calendars/primary/events?timeMin=${encodeURIComponent(
      min
    )}&timeMax=${encodeURIComponent(max)}&singleEvents=true&orderBy=startTime&maxResults=50`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!res.ok) {
      if (res.status === 401) {
        this.clearAuth();
        throw new Error('Sesión de Google Calendar expirada. Por favor vuelve a conectar tu cuenta.');
      }
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Error al obtener eventos (${res.status})`);
    }

    const data = await res.json();
    return data.items || [];
  }

  /**
   * Create an event in Google Calendar for a task
   */
  public async createCalendarEvent(
    accessToken: string,
    task: Task
  ): Promise<{ id: string; htmlLink?: string }> {
    if (!task.dueDate) {
      throw new Error('La tarea debe tener una fecha para sincronizarse con Google Calendar.');
    }

    let start: Record<string, string>;
    let end: Record<string, string>;

    if (task.dueTime) {
      const startDateTime = `${task.dueDate}T${task.dueTime}:00`;
      const startDate = new Date(startDateTime);
      // Duration default: estimatedMinutes or 30 minutes
      const durationMin = task.estimatedMinutes || 30;
      const endDate = new Date(startDate.getTime() + durationMin * 60 * 1000);

      const endHours = String(endDate.getHours()).padStart(2, '0');
      const endMinutes = String(endDate.getMinutes()).padStart(2, '0');
      const endDateTime = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}T${endHours}:${endMinutes}:00`;

      const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      start = { dateTime: startDate.toISOString(), timeZone: userTimeZone };
      end = { dateTime: endDate.toISOString(), timeZone: userTimeZone };
    } else {
      // All day event
      start = { date: task.dueDate };
      // End date for all-day events in Google Calendar is exclusive
      const parts = task.dueDate.split('-');
      const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      d.setDate(d.getDate() + 1);
      const nextDayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      end = { date: nextDayStr };
    }

    const remindersList = task.reminderMinutesBefore !== undefined
      ? [{ method: 'popup', minutes: task.reminderMinutesBefore }]
      : [{ method: 'popup', minutes: 15 }];

    const subtasksText = task.subtasks && task.subtasks.length > 0
      ? `\n\nSubtareas:\n` + task.subtasks.map(s => `[${s.completed ? 'x' : ' '}] ${s.title}`).join('\n')
      : '';

    const body = {
      summary: `[Tarea] ${task.title}`,
      description: `${task.description || ''}\nPrioridad: ${task.priority.toUpperCase()}${subtasksText}\n\n(Sincronizado desde TaskFlow Minimalist)`,
      start,
      end,
      reminders: {
        useDefault: false,
        overrides: remindersList,
      },
    };

    const res = await fetch(`${CALENDAR_API_BASE}/calendars/primary/events`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      if (res.status === 401) {
        this.clearAuth();
        throw new Error('Sesión de Google Calendar expirada.');
      }
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Error al crear evento (${res.status})`);
    }

    const created = await res.json();
    return { id: created.id, htmlLink: created.htmlLink };
  }

  /**
   * Update existing Google Calendar event
   */
  public async updateCalendarEvent(
    accessToken: string,
    eventId: string,
    task: Task
  ): Promise<{ id: string; htmlLink?: string }> {
    if (!task.dueDate) return { id: eventId };

    let start: Record<string, string>;
    let end: Record<string, string>;

    if (task.dueTime) {
      const startDateTime = `${task.dueDate}T${task.dueTime}:00`;
      const startDate = new Date(startDateTime);
      const durationMin = task.estimatedMinutes || 30;
      const endDate = new Date(startDate.getTime() + durationMin * 60 * 1000);
      const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

      start = { dateTime: startDate.toISOString(), timeZone: userTimeZone };
      end = { dateTime: endDate.toISOString(), timeZone: userTimeZone };
    } else {
      start = { date: task.dueDate };
      const parts = task.dueDate.split('-');
      const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      d.setDate(d.getDate() + 1);
      const nextDayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      end = { date: nextDayStr };
    }

    const subtasksText = task.subtasks && task.subtasks.length > 0
      ? `\n\nSubtareas:\n` + task.subtasks.map(s => `[${s.completed ? 'x' : ' '}] ${s.title}`).join('\n')
      : '';

    const body = {
      summary: `${task.completed ? '✅ ' : ''}[Tarea] ${task.title}`,
      description: `${task.description || ''}\nEstado: ${task.completed ? 'Completada' : 'Pendiente'}\nPrioridad: ${task.priority.toUpperCase()}${subtasksText}\n\n(Sincronizado desde TaskFlow Minimalist)`,
      start,
      end,
      reminders: {
        useDefault: false,
        overrides: [{ method: 'popup', minutes: task.reminderMinutesBefore ?? 15 }],
      },
    };

    const res = await fetch(`${CALENDAR_API_BASE}/calendars/primary/events/${eventId}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      if (res.status === 404) {
        // Event deleted remotely, recreate
        return this.createCalendarEvent(accessToken, task);
      }
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Error al actualizar evento (${res.status})`);
    }

    const updated = await res.json();
    return { id: updated.id, htmlLink: updated.htmlLink };
  }

  /**
   * Delete event from Google Calendar
   */
  public async deleteCalendarEvent(accessToken: string, eventId: string): Promise<boolean> {
    try {
      const res = await fetch(`${CALENDAR_API_BASE}/calendars/primary/events/${eventId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return res.ok || res.status === 404;
    } catch {
      return false;
    }
  }
}

export const googleCalendarService = new GoogleCalendarService();
