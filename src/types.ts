export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  completedAt?: string;
  categoryId: string;
  priority: Priority;
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  reminderMinutesBefore?: number; // 0, 5, 15, 30, 60, 1440 (1 day)
  reminderSent?: boolean;
  googleCalendarEventId?: string;
  googleCalendarSynced?: boolean;
  tags: string[];
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
  estimatedMinutes?: number;
  starred?: boolean;
}

export interface Category {
  id: string;
  name: string;
  color: string; // Tailwind color token or hex
  icon: string; // Lucide icon name
  description?: string;
  isDefault?: boolean;
}

export type ViewFilter = 'all' | 'today' | 'upcoming' | 'completed' | 'starred' | 'category';

export interface FilterOptions {
  view: ViewFilter;
  categoryId?: string;
  priority: 'all' | Priority;
  searchQuery: string;
  sortBy: 'dueDate' | 'priority' | 'createdAt' | 'title';
  sortDirection: 'asc' | 'desc';
  showCompleted: boolean;
}

export interface GoogleAuthUser {
  accessToken: string | null;
  expiresAt: number | null;
  userEmail: string | null;
  userName: string | null;
  avatarUrl: string | null;
}

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  htmlLink?: string;
  status?: string;
}

export interface NotificationLog {
  id: string;
  taskId: string;
  taskTitle: string;
  timestamp: string;
  message: string;
}
