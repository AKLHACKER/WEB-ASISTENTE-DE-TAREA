import { Task } from '../types';

class NotificationService {
  private audioCtx: AudioContext | null = null;

  // Initialize web audio synthesizer for gentle notification chime
  public playChime(type: 'reminder' | 'success' | 'alert' = 'reminder') {
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;

      if (!this.audioCtx || this.audioCtx.state === 'suspended') {
        this.audioCtx = new AudioContextClass();
      }

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      if (type === 'reminder') {
        // High soft double ping
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
        osc.start(now);
        osc.stop(now + 0.6);
      } else if (type === 'success') {
        // Joyful chord ping
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.2, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
      } else {
        // Subtle alert tone
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now); // A4
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.12, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
      }
    } catch (e) {
      console.warn('Audio playback error:', e);
    }
  }

  public isSupported(): boolean {
    return 'Notification' in window;
  }

  public getPermission(): NotificationPermission {
    if (!this.isSupported()) return 'denied';
    return Notification.permission;
  }

  public async requestPermission(): Promise<NotificationPermission> {
    if (!this.isSupported()) return 'denied';
    try {
      const permission = await Notification.requestPermission();
      return permission;
    } catch {
      return 'denied';
    }
  }

  public sendTaskNotification(task: Task, minutesBefore?: number): boolean {
    this.playChime('reminder');

    const title = minutesBefore !== undefined && minutesBefore > 0
      ? `⏰ Recordatorio (${minutesBefore}m antes): ${task.title}`
      : `⏰ ¡Hora de tu tarea! ${task.title}`;

    const body = task.description 
      ? `${task.description}\nPrioridad: ${task.priority.toUpperCase()}`
      : `Prioridad: ${task.priority.toUpperCase()} | Fecha: ${task.dueDate || 'Hoy'} ${task.dueTime || ''}`;

    if (this.isSupported() && Notification.permission === 'granted') {
      try {
        const notif = new Notification(title, {
          body,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag: `task-${task.id}`,
        });

        notif.onclick = () => {
          window.focus();
          notif.close();
        };
        return true;
      } catch (e) {
        console.warn('Native notification failed:', e);
      }
    }
    return false;
  }

  /**
   * Check all tasks and trigger notifications for tasks that reached reminder time
   */
  public checkDueReminders(
    tasks: Task[], 
    onTriggerNotification: (task: Task, minutesBefore: number) => void
  ) {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
    const currentDay = String(now.getDate()).padStart(2, '0');
    const todayStr = `${currentYear}-${currentMonth}-${currentDay}`;

    tasks.forEach(task => {
      if (task.completed || task.reminderSent || !task.dueDate) return;

      let taskDateTime: Date;
      if (task.dueTime) {
        taskDateTime = new Date(`${task.dueDate}T${task.dueTime}:00`);
      } else {
        taskDateTime = new Date(`${task.dueDate}T09:00:00`);
      }

      if (isNaN(taskDateTime.getTime())) return;

      const reminderOffsetMinutes = task.reminderMinutesBefore ?? 0;
      const triggerTime = new Date(taskDateTime.getTime() - reminderOffsetMinutes * 60 * 1000);

      // Check if trigger time is within the last 5 minutes and now or just passed
      const diffMs = now.getTime() - triggerTime.getTime();
      
      // If diff is between 0 and 3 minutes (180000ms), fire notification
      if (diffMs >= 0 && diffMs <= 180000) {
        this.sendTaskNotification(task, reminderOffsetMinutes);
        onTriggerNotification(task, reminderOffsetMinutes);
      }
    });
  }
}

export const notificationService = new NotificationService();
