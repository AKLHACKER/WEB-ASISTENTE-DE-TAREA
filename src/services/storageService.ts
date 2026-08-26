import { Task, Category, NotificationLog } from '../types';

const TASKS_STORAGE_KEY = 'taskflow_tasks_v1';
const CATEGORIES_STORAGE_KEY = 'taskflow_categories_v1';
const NOTIF_LOGS_STORAGE_KEY = 'taskflow_notif_logs_v1';
const THEME_STORAGE_KEY = 'taskflow_theme_v1';

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat-work',
    name: 'Trabajo & Carrera',
    color: 'indigo',
    icon: 'Briefcase',
    description: 'Reuniones, entregables y metas profesionales',
    isDefault: true,
  },
  {
    id: 'cat-personal',
    name: 'Vida Personal',
    color: 'sky',
    icon: 'User',
    description: 'Hogar, compras y trámites personales',
    isDefault: true,
  },
  {
    id: 'cat-projects',
    name: 'Proyectos & Metas',
    color: 'emerald',
    icon: 'FolderKanban',
    description: 'Iniciativas de largo plazo y desarrollo personal',
    isDefault: true,
  },
  {
    id: 'cat-health',
    name: 'Salud & Bienestar',
    color: 'rose',
    icon: 'HeartPulse',
    description: 'Ejercicio, hidratación, descanso y médicos',
    isDefault: true,
  },
  {
    id: 'cat-study',
    name: 'Estudio & Aprendizaje',
    color: 'amber',
    icon: 'GraduationCap',
    description: 'Cursos, libros y habilidades nuevas',
    isDefault: true,
  },
];

const getTodayString = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Revisar métricas y preparar resumen semanal',
    description: 'Consolidar estadísticas clave para la reunión de equipo y definir prioridades.',
    completed: false,
    categoryId: 'cat-work',
    priority: 'high',
    dueDate: getTodayString(0),
    dueTime: '17:00',
    reminderMinutesBefore: 15,
    tags: ['reporte', 'urgente'],
    subtasks: [
      { id: 'sub-1', title: 'Exportar datos analíticos', completed: true },
      { id: 'sub-2', title: 'Diseñar diapositiva de resumen', completed: false },
      { id: 'sub-3', title: 'Enviar enlace a los integrantes', completed: false },
    ],
    estimatedMinutes: 45,
    starred: true,
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'task-2',
    title: 'Conectar sincronización con Google Calendar',
    description: 'Presiona el botón "Conectar Google Calendar" para sincronizar tus tareas y eventos bidireccionalmente.',
    completed: false,
    categoryId: 'cat-projects',
    priority: 'urgent',
    dueDate: getTodayString(0),
    dueTime: '18:30',
    reminderMinutesBefore: 30,
    tags: ['google', 'sincronización'],
    subtasks: [
      { id: 'sub-4', title: 'Habilitar notificaciones del navegador', completed: false },
      { id: 'sub-5', title: 'Vincular cuenta de Google', completed: false },
    ],
    estimatedMinutes: 15,
    starred: true,
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'task-3',
    title: 'Rutina de entrenamiento o caminata 30 min',
    description: 'Mantener la constancia y beber al menos 2 litros de agua.',
    completed: false,
    categoryId: 'cat-health',
    priority: 'medium',
    dueDate: getTodayString(0),
    dueTime: '07:30',
    reminderMinutesBefore: 0,
    tags: ['salud', 'cardio'],
    subtasks: [
      { id: 'sub-6', title: 'Calentamiento articular (5 min)', completed: false },
      { id: 'sub-7', title: 'Sesión activa (25 min)', completed: false },
    ],
    estimatedMinutes: 30,
    starred: false,
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
  },
  {
    id: 'task-4',
    title: 'Avanzar 1 capítulo del libro de diseño UI/UX',
    description: 'Tomar notas de los principios de contraste, jerarquía y espaciado.',
    completed: true,
    completedAt: new Date().toISOString(),
    categoryId: 'cat-study',
    priority: 'low',
    dueDate: getTodayString(-1),
    dueTime: '21:00',
    tags: ['lectura', 'diseño'],
    subtasks: [
      { id: 'sub-8', title: 'Leer páginas 45 a 70', completed: true },
      { id: 'sub-9', title: 'Anotar ideas clave', completed: true },
    ],
    estimatedMinutes: 40,
    starred: false,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export const storageService = {
  getTasks(): Task[] {
    try {
      const data = localStorage.getItem(TASKS_STORAGE_KEY);
      if (!data) {
        this.saveTasks(INITIAL_TASKS);
        return INITIAL_TASKS;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_TASKS;
    }
  },

  saveTasks(tasks: Task[]): void {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error('Failed to save tasks to localStorage:', e);
    }
  },

  getCategories(): Category[] {
    try {
      const data = localStorage.getItem(CATEGORIES_STORAGE_KEY);
      if (!data) {
        this.saveCategories(DEFAULT_CATEGORIES);
        return DEFAULT_CATEGORIES;
      }
      return JSON.parse(data);
    } catch {
      return DEFAULT_CATEGORIES;
    }
  },

  saveCategories(categories: Category[]): void {
    try {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
    } catch (e) {
      console.error('Failed to save categories to localStorage:', e);
    }
  },

  getNotificationLogs(): NotificationLog[] {
    try {
      const data = localStorage.getItem(NOTIF_LOGS_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  addNotificationLog(log: NotificationLog): void {
    try {
      const existing = this.getNotificationLogs();
      const updated = [log, ...existing].slice(0, 50); // Keep last 50
      localStorage.setItem(NOTIF_LOGS_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save notification log:', e);
    }
  },

  clearNotificationLogs(): void {
    localStorage.removeItem(NOTIF_LOGS_STORAGE_KEY);
  },

  getTheme(): 'dark' | 'light' {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  },

  saveTheme(theme: 'dark' | 'light'): void {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (e) {
      console.error('Failed to save theme:', e);
    }
  },

  exportBackup(): string {
    const payload = {
      tasks: this.getTasks(),
      categories: this.getCategories(),
      exportedAt: new Date().toISOString(),
      version: '1.0',
    };
    return JSON.stringify(payload, null, 2);
  },

  importBackup(jsonString: string): { success: boolean; count?: number; error?: string } {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed.tasks)) {
        this.saveTasks(parsed.tasks);
      }
      if (Array.isArray(parsed.categories)) {
        this.saveCategories(parsed.categories);
      }
      return { success: true, count: parsed.tasks?.length || 0 };
    } catch (e) {
      return { success: false, error: (e as Error).message || 'Formato de archivo inválido' };
    }
  },
};
