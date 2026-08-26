import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Inbox,
  Clock,
  Calendar as CalendarIcon,
  Star,
  CheckCircle2,
  Filter,
  ArrowUpDown,
  Sparkles,
  Plus,
  AlertCircle,
  FolderKanban,
  Search,
  RefreshCw,
} from 'lucide-react';
import {
  Task,
  Category,
  ViewFilter,
  Priority,
  GoogleAuthUser,
  GoogleCalendarEvent,
  NotificationLog,
} from './types';
import { storageService, DEFAULT_CATEGORIES } from './services/storageService';
import { googleCalendarService } from './services/calendarService';
import { notificationService } from './services/notificationService';
import { renderCategoryIcon, COLOR_CONFIG } from './utils/themeAndIcons';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { TaskCard } from './components/TaskCard';
import { QuickAddTask } from './components/QuickAddTask';
import { TaskModal } from './components/TaskModal';
import { CategoryModal } from './components/CategoryModal';
import { CalendarSyncModal } from './components/CalendarSyncModal';
import { NotificationSettingsModal } from './components/NotificationSettingsModal';
import { StatsModal } from './components/StatsModal';

export default function App() {
  // --- Persistent States ---
  const [tasks, setTasks] = useState<Task[]>(() => storageService.getTasks());
  const [categories, setCategories] = useState<Category[]>(() => storageService.getCategories());
  const [notificationLogs, setNotificationLogs] = useState<NotificationLog[]>(() =>
    storageService.getNotificationLogs()
  );
  const [theme, setTheme] = useState<'dark' | 'light'>(() => storageService.getTheme());
  const [googleAuth, setGoogleAuth] = useState<GoogleAuthUser | null>(() =>
    googleCalendarService.getSavedAuth()
  );

  // --- Network & Browser State ---
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(
    notificationService.getPermission()
  );

  // --- Navigation & View State ---
  const [activeView, setActiveView] = useState<ViewFilter>('today');
  const [activeCategoryId, setActiveCategoryId] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'createdAt' | 'title'>('dueDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [showCompleted, setShowCompleted] = useState<boolean>(true);

  // --- Modals State ---
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [isNotifModalOpen, setIsNotifModalOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // --- Calendar Events & Sync State ---
  const [calendarEvents, setCalendarEvents] = useState<GoogleCalendarEvent[]>([]);
  const [isSyncingCalendar, setIsSyncingCalendar] = useState(false);

  // --- Save Persistence Handlers ---
  useEffect(() => {
    storageService.saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    storageService.saveCategories(categories);
  }, [categories]);

  useEffect(() => {
    storageService.saveTheme(theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [theme]);

  // --- Online/Offline Listeners ---
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // --- Background Reminder Checker Interval ---
  useEffect(() => {
    const checkReminders = () => {
      notificationService.checkDueReminders(tasks, (task, minutesBefore) => {
        // Mark task reminder as sent to avoid repeated alerts
        setTasks((prev) =>
          prev.map((t) => (t.id === task.id ? { ...t, reminderSent: true } : t))
        );

        const newLog: NotificationLog = {
          id: 'log-' + Date.now(),
          taskId: task.id,
          taskTitle: task.title,
          timestamp: new Date().toISOString(),
          message:
            minutesBefore > 0
              ? `Recordatorio enviado ${minutesBefore} minutos antes.`
              : 'Recordatorio enviado al momento límite.',
        };
        storageService.addNotificationLog(newLog);
        setNotificationLogs((prev) => [newLog, ...prev]);
      });
    };

    const interval = setInterval(checkReminders, 20000); // every 20 seconds
    return () => clearInterval(interval);
  }, [tasks]);

  // --- Google Calendar Fetch Events on Startup if Authenticated ---
  useEffect(() => {
    if (googleAuth?.accessToken && isOnline) {
      googleCalendarService
        .fetchEvents(googleAuth.accessToken)
        .then((events) => setCalendarEvents(events))
        .catch((err) => {
          console.warn('Auto fetch calendar events failed:', err);
        });
    }
  }, [googleAuth, isOnline]);

  // --- Theme Toggle ---
  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // --- Google OAuth Connect ---
  const handleConnectCalendar = async () => {
    // Client ID configured for this project
    const clientId = '282409270151-60u90u4k6e8ebcq2kgnf8a70nclcv3fa.apps.googleusercontent.com';
    const token = await googleCalendarService.requestOAuthToken(clientId);
    
    // Refresh auth state
    const auth = googleCalendarService.getSavedAuth();
    setGoogleAuth(auth);

    if (token) {
      const events = await googleCalendarService.fetchEvents(token);
      setCalendarEvents(events);
    }
  };

  const handleDisconnectCalendar = () => {
    googleCalendarService.clearAuth();
    setGoogleAuth(null);
    setCalendarEvents([]);
  };

  // --- Full Sync with Google Calendar ---
  const handleSyncAllTasks = async () => {
    if (!googleAuth?.accessToken) {
      throw new Error('Debes conectar tu cuenta de Google Calendar primero.');
    }

    setIsSyncingCalendar(true);
    let syncedCount = 0;
    let importedCount = 0;

    try {
      const token = googleAuth.accessToken;

      // 1. Export local pending tasks with dueDate to Google Calendar
      const updatedTasks = [...tasks];
      for (let i = 0; i < updatedTasks.length; i++) {
        const task = updatedTasks[i];
        if (!task.completed && task.dueDate) {
          try {
            if (task.googleCalendarEventId) {
              await googleCalendarService.updateCalendarEvent(
                token,
                task.googleCalendarEventId,
                task
              );
            } else {
              const created = await googleCalendarService.createCalendarEvent(token, task);
              updatedTasks[i] = {
                ...task,
                googleCalendarEventId: created.id,
                googleCalendarSynced: true,
              };
            }
            syncedCount++;
          } catch (e) {
            console.warn(`Error syncing task ${task.id}:`, e);
          }
        }
      }
      setTasks(updatedTasks);

      // 2. Fetch latest events from Google Calendar
      const events = await googleCalendarService.fetchEvents(token);
      setCalendarEvents(events);

      // 3. Import events from calendar that aren't in tasks yet
      const existingEventIds = new Set(
        updatedTasks.map((t) => t.googleCalendarEventId).filter(Boolean)
      );

      const targetCategoryId = categories[0]?.id || 'cat-work';
      const newImportedTasks: Task[] = [];

      for (const evt of events) {
        if (!existingEventIds.has(evt.id) && evt.summary) {
          const startDate = evt.start.dateTime || evt.start.date || '';
          let dueDate = '';
          let dueTime = '';

          if (startDate.includes('T')) {
            const parts = startDate.split('T');
            dueDate = parts[0];
            dueTime = parts[1].substring(0, 5);
          } else if (startDate) {
            dueDate = startDate;
          }

          newImportedTasks.push({
            id: 'task-gcal-' + evt.id,
            title: evt.summary.replace(/^\[Tarea\]\s*/i, '').replace(/^✅\s*/i, ''),
            description: evt.description || undefined,
            completed: false,
            categoryId: targetCategoryId,
            priority: 'medium',
            dueDate: dueDate || undefined,
            dueTime: dueTime || undefined,
            googleCalendarEventId: evt.id,
            googleCalendarSynced: true,
            tags: ['calendar'],
            subtasks: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
          importedCount++;
        }
      }

      if (newImportedTasks.length > 0) {
        setTasks((prev) => [...newImportedTasks, ...prev]);
      }

      notificationService.playChime('success');
      return { synced: syncedCount, imported: importedCount };
    } finally {
      setIsSyncingCalendar(false);
    }
  };

  // --- Sync Single Task with Google Calendar ---
  const handleSyncSingleTask = async (task: Task) => {
    if (!googleAuth?.accessToken) {
      setIsCalendarModalOpen(true);
      return;
    }

    if (!task.dueDate) {
      alert('La tarea debe tener una fecha límite asignada para sincronizarse con Google Calendar.');
      return;
    }

    setIsSyncingCalendar(true);
    try {
      if (task.googleCalendarEventId) {
        await googleCalendarService.updateCalendarEvent(
          googleAuth.accessToken,
          task.googleCalendarEventId,
          task
        );
        setTasks((prev) =>
          prev.map((t) => (t.id === task.id ? { ...t, googleCalendarSynced: true } : t))
        );
      } else {
        const created = await googleCalendarService.createCalendarEvent(
          googleAuth.accessToken,
          task
        );
        setTasks((prev) =>
          prev.map((t) =>
            t.id === task.id
              ? {
                  ...t,
                  googleCalendarEventId: created.id,
                  googleCalendarSynced: true,
                }
              : t
          )
        );
      }
      notificationService.playChime('success');
    } catch (err) {
      alert((err as Error).message || 'Error al sincronizar con Google Calendar');
    } finally {
      setIsSyncingCalendar(false);
    }
  };

  // --- Task CRUD Handlers ---
  const handleToggleComplete = async (taskId: string) => {
    setTasks((prev) => {
      const updated = prev.map((t) => {
        if (t.id === taskId) {
          const nextCompleted = !t.completed;
          return {
            ...t,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : undefined,
            updatedAt: new Date().toISOString(),
          };
        }
        return t;
      });

      // If synced with Google Calendar, update event status remotely
      const task = updated.find((t) => t.id === taskId);
      if (task?.googleCalendarSynced && task?.googleCalendarEventId && googleAuth?.accessToken) {
        googleCalendarService
          .updateCalendarEvent(googleAuth.accessToken, task.googleCalendarEventId, task)
          .catch((err) => console.warn('Failed to update calendar completion:', err));
      }

      return updated;
    });
  };

  const handleToggleStar = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, starred: !t.starred } : t))
    );
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return {
            ...t,
            subtasks: t.subtasks.map((s) =>
              s.id === subtaskId ? { ...s, completed: !s.completed } : s
            ),
            updatedAt: new Date().toISOString(),
          };
        }
        return t;
      })
    );
  };

  const handleAddSubtask = (taskId: string, title: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const newSub = {
            id: 'sub-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
            title,
            completed: false,
          };
          return {
            ...t,
            subtasks: [...(t.subtasks || []), newSub],
            updatedAt: new Date().toISOString(),
          };
        }
        return t;
      })
    );
  };

  const handleDeleteTask = async (taskId: string) => {
    const taskToDelete = tasks.find((t) => t.id === taskId);
    if (
      taskToDelete?.googleCalendarSynced &&
      taskToDelete?.googleCalendarEventId &&
      googleAuth?.accessToken
    ) {
      googleCalendarService
        .deleteCalendarEvent(googleAuth.accessToken, taskToDelete.googleCalendarEventId)
        .catch((err) => console.warn('Delete calendar event error:', err));
    }
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleSaveTask = async (taskData: Partial<Task>) => {
    const now = new Date().toISOString();

    if (taskData.id) {
      // Editing existing task
      let updatedTask: Task | null = null;
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id === taskData.id) {
            updatedTask = {
              ...t,
              ...taskData,
              updatedAt: now,
            } as Task;
            return updatedTask;
          }
          return t;
        })
      );

      if (
        updatedTask &&
        (updatedTask as Task).googleCalendarSynced &&
        (updatedTask as Task).dueDate &&
        googleAuth?.accessToken
      ) {
        handleSyncSingleTask(updatedTask as Task);
      }
    } else {
      // Creating new task
      const newTask: Task = {
        id: 'task-' + Date.now(),
        title: taskData.title || '',
        description: taskData.description,
        completed: false,
        categoryId: taskData.categoryId || categories[0]?.id || 'cat-work',
        priority: taskData.priority || 'medium',
        dueDate: taskData.dueDate,
        dueTime: taskData.dueTime,
        reminderMinutesBefore: taskData.reminderMinutesBefore,
        googleCalendarSynced: taskData.googleCalendarSynced || false,
        tags: taskData.tags || [],
        subtasks: taskData.subtasks || [],
        estimatedMinutes: taskData.estimatedMinutes || 30,
        starred: taskData.starred || false,
        createdAt: now,
        updatedAt: now,
      };

      setTasks((prev) => [newTask, ...prev]);

      if (newTask.googleCalendarSynced && newTask.dueDate && googleAuth?.accessToken) {
        handleSyncSingleTask(newTask);
      }
    }
  };

  // --- Category CRUD Handlers ---
  const handleSaveCategory = (cat: Category) => {
    setCategories((prev) => {
      const exists = prev.some((c) => c.id === cat.id);
      if (exists) {
        return prev.map((c) => (c.id === cat.id ? cat : c));
      }
      return [...prev, cat];
    });
  };

  const handleDeleteCategory = (catId: string) => {
    const fallbackId = categories.find((c) => c.id !== catId)?.id || 'cat-work';
    setCategories((prev) => prev.filter((c) => c.id !== catId));
    // Reassign orphan tasks to fallback category
    setTasks((prev) =>
      prev.map((t) => (t.categoryId === catId ? { ...t, categoryId: fallbackId } : t))
    );
    if (activeCategoryId === catId) {
      setActiveCategoryId(undefined);
      setActiveView('all');
    }
  };

  // --- Backup Handlers ---
  const handleExportBackup = () => {
    const jsonStr = storageService.exportBackup();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        const result = storageService.importBackup(text);
        if (result.success) {
          setTasks(storageService.getTasks());
          setCategories(storageService.getCategories());
          alert(`¡Respaldo importado correctamente con ${result.count} tareas!`);
        } else {
          alert('Error al importar el archivo: ' + result.error);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  // --- Notification Request ---
  const handleRequestNotifPermission = async () => {
    const perm = await notificationService.requestPermission();
    setNotifPermission(perm);
  };

  // --- Filter & Sorting Logic ---
  const filteredTasks = useMemo(() => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    return tasks.filter((t) => {
      // Completed filter
      if (!showCompleted && t.completed) return false;

      // View Filter
      if (activeView === 'today') {
        if (t.dueDate !== todayStr) return false;
      } else if (activeView === 'upcoming') {
        if (!t.dueDate || t.dueDate <= todayStr) return false;
      } else if (activeView === 'starred') {
        if (!t.starred) return false;
      } else if (activeView === 'completed') {
        if (!t.completed) return false;
      } else if (activeView === 'category') {
        if (activeCategoryId && t.categoryId !== activeCategoryId) return false;
      }

      // Priority filter
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = t.title.toLowerCase().includes(q);
        const matchesDesc = t.description?.toLowerCase().includes(q) || false;
        const matchesTags = t.tags?.some((tag) => tag.toLowerCase().includes(q)) || false;
        if (!matchesTitle && !matchesDesc && !matchesTags) return false;
      }

      return true;
    });
  }, [tasks, activeView, activeCategoryId, priorityFilter, searchQuery, showCompleted]);

  // Sorted tasks
  const sortedTasks = useMemo(() => {
    const priorityWeights: Record<Priority, number> = {
      urgent: 4,
      high: 3,
      medium: 2,
      low: 1,
    };

    return [...filteredTasks].sort((a, b) => {
      // Keep uncompleted tasks before completed ones
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }

      let comparison = 0;

      if (sortBy === 'dueDate') {
        if (!a.dueDate && !b.dueDate) comparison = 0;
        else if (!a.dueDate) comparison = 1;
        else if (!b.dueDate) comparison = -1;
        else {
          const aDateTime = `${a.dueDate}T${a.dueTime || '23:59'}`;
          const bDateTime = `${b.dueDate}T${b.dueTime || '23:59'}`;
          comparison = aDateTime.localeCompare(bDateTime);
        }
      } else if (sortBy === 'priority') {
        comparison = priorityWeights[b.priority] - priorityWeights[a.priority];
      } else if (sortBy === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else if (sortBy === 'createdAt') {
        comparison = b.createdAt.localeCompare(a.createdAt);
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [filteredTasks, sortBy, sortDirection]);

  // Current view title & details
  const viewDetails = useMemo(() => {
    switch (activeView) {
      case 'today':
        return {
          title: 'Tareas de Hoy',
          icon: Clock,
          color: 'text-amber-400',
          desc: 'Enfócate en tus metas y compromisos para el día de hoy.',
        };
      case 'upcoming':
        return {
          title: 'Próximas Tareas',
          icon: CalendarIcon,
          color: 'text-sky-400',
          desc: 'Planifica con anticipación tus fechas límite y eventos.',
        };
      case 'starred':
        return {
          title: 'Tareas Destacadas',
          icon: Star,
          color: 'text-yellow-400',
          desc: 'Prioridades esenciales que requieren atención especial.',
        };
      case 'completed':
        return {
          title: 'Tareas Completadas',
          icon: CheckCircle2,
          color: 'text-emerald-400',
          desc: 'Historial de logros alcanzados.',
        };
      case 'category': {
        const cat = categories.find((c) => c.id === activeCategoryId);
        return {
          title: cat ? cat.name : 'Categoría',
          icon: FolderKanban,
          color: 'text-indigo-400',
          desc: cat?.description || 'Proyecto y categoría personalizada.',
        };
      }
      default:
        return {
          title: 'Todas las Tareas',
          icon: Inbox,
          color: 'text-zinc-400',
          desc: 'Vista global de todas tus tareas registradas.',
        };
    }
  }, [activeView, activeCategoryId, categories]);

  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter((t) => t.completed).length;
  const pendingTasksCount = totalTasksCount - completedTasksCount;
  const efficiencyScore = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-neutral-200 flex flex-col font-sans transition-colors duration-200">
      {/* Top Navigation Bar */}
      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        isOnline={isOnline}
        googleAuth={googleAuth}
        onOpenCalendarModal={() => setIsCalendarModalOpen(true)}
        onOpenNewTask={() => {
          setEditingTask(null);
          setIsTaskModalOpen(true);
        }}
        onOpenStats={() => setIsStatsModalOpen(true)}
        onOpenNotifModal={() => setIsNotifModalOpen(true)}
        notificationPermission={notifPermission}
        onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        isSyncingCalendar={isSyncingCalendar}
        totalTasks={totalTasksCount}
        completedTasks={completedTasksCount}
      />

      {/* Main Container Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex">
        {/* Left Sidebar */}
        <Sidebar
          categories={categories}
          tasks={tasks}
          activeView={activeView}
          activeCategoryId={activeCategoryId}
          onSelectView={(view, catId) => {
            setActiveView(view);
            setActiveCategoryId(catId);
          }}
          onOpenNewCategory={() => {
            setEditingCategory(null);
            setIsCategoryModalOpen(true);
          }}
          onEditCategory={(cat) => {
            setEditingCategory(cat);
            setIsCategoryModalOpen(true);
          }}
          onDeleteCategory={handleDeleteCategory}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onOpenStats={() => setIsStatsModalOpen(true)}
          isOpenMobile={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Center & Right Content Grid */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            {/* Main Task Stream */}
            <div className="xl:col-span-8 space-y-6">
              {/* Header Title Section */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-neutral-900 border border-neutral-800">
                      <viewDetails.icon className={`w-5 h-5 ${viewDetails.color}`} />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
                        <span>{viewDetails.title}</span>
                        <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-neutral-900 border border-neutral-800 text-neutral-400">
                          {sortedTasks.length}
                        </span>
                      </h1>
                      <p className="text-xs text-neutral-400 mt-0.5">{viewDetails.desc}</p>
                    </div>
                  </div>
                </div>

                {/* Primary Action Button */}
                <button
                  onClick={() => {
                    setEditingTask(null);
                    setIsTaskModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition-all self-start sm:self-auto shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nueva Tarea</span>
                </button>
              </div>

              {/* Quick Add Inline Component */}
              <QuickAddTask
                categories={categories}
                activeCategoryId={activeCategoryId}
                onAddTask={(data) => handleSaveTask(data)}
                onOpenFullModal={() => {
                  setEditingTask(null);
                  setIsTaskModalOpen(true);
                }}
              />

              {/* Filter & Sort Controls Bar */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <select
                      id="priority-filter-select"
                      value={priorityFilter}
                      onChange={(e) => setPriorityFilter(e.target.value as 'all' | Priority)}
                      className="bg-neutral-900 text-xs text-neutral-300 pl-3 pr-7 py-1.5 rounded-lg border border-neutral-800 focus:outline-none focus:border-indigo-500 cursor-pointer"
                    >
                      <option value="all">Todas las prioridades</option>
                      <option value="urgent">Urgente</option>
                      <option value="high">Alta</option>
                      <option value="medium">Media</option>
                      <option value="low">Baja</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg p-0.5">
                  <select
                    id="sort-by-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="bg-transparent text-xs text-neutral-300 px-2 py-1 focus:outline-none cursor-pointer"
                  >
                    <option value="dueDate">Fecha</option>
                    <option value="priority">Prioridad</option>
                    <option value="createdAt">Creación</option>
                    <option value="title">Título</option>
                  </select>

                  <button
                    id="toggle-sort-direction-btn"
                    onClick={() => setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'))}
                    className="p-1 text-neutral-400 hover:text-neutral-200 transition-colors"
                    title={sortDirection === 'asc' ? 'Ascendente' : 'Descendente'}
                  >
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Tasks List */}
              <div className="space-y-3">
                {sortedTasks.length === 0 ? (
                  <div className="py-16 px-4 text-center rounded-2xl bg-neutral-900/30 border border-dashed border-neutral-800">
                    <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-500 mx-auto mb-3">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h3 className="text-sm font-bold text-neutral-200">No hay tareas en esta vista</h3>
                    <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
                      {searchQuery
                        ? `No encontramos tareas que coincidan con "${searchQuery}".`
                        : '¡Estás al día! Añade una nueva tarea o sincroniza tus eventos de Google Calendar.'}
                    </p>
                    <button
                      onClick={() => {
                        setEditingTask(null);
                        setIsTaskModalOpen(true);
                      }}
                      className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Crear primera tarea</span>
                    </button>
                  </div>
                ) : (
                  sortedTasks.map((task) => {
                    const category = categories.find((c) => c.id === task.categoryId);
                    return (
                      <TaskCard
                        key={task.id}
                        task={task}
                        category={category}
                        onToggleComplete={handleToggleComplete}
                        onToggleStar={handleToggleStar}
                        onEdit={(t) => {
                          setEditingTask(t);
                          setIsTaskModalOpen(true);
                        }}
                        onDelete={handleDeleteTask}
                        onToggleSubtask={handleToggleSubtask}
                        onAddSubtask={handleAddSubtask}
                        onSyncGoogleCalendar={handleSyncSingleTask}
                        isCalendarConnected={!!googleAuth?.accessToken}
                      />
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Analytical Widgets Column */}
            <div className="xl:col-span-4 space-y-6">
              {/* Efficiency Score Card */}
              <div className="bg-neutral-900 rounded-2xl p-5 border border-neutral-800">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500">
                    Puntuación de Eficiencia
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-mono text-[10px] uppercase font-bold tracking-wider border border-indigo-500/20">
                    Hoy
                  </span>
                </div>

                <div className="flex items-center gap-5">
                  <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-neutral-800 stroke-current"
                        strokeWidth="3"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-indigo-500 stroke-current transition-all duration-700"
                        strokeWidth="3"
                        strokeDasharray={`${efficiencyScore}, 100`}
                        strokeLinecap="round"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <span className="absolute text-lg font-bold text-white font-mono">
                      {efficiencyScore}%
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs flex-1">
                    <div className="flex justify-between items-center text-neutral-400">
                      <span>Completadas:</span>
                      <span className="font-semibold text-emerald-400 font-mono">
                        {completedTasksCount}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-neutral-400">
                      <span>Pendientes:</span>
                      <span className="font-semibold text-amber-400 font-mono">
                        {pendingTasksCount}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-neutral-400">
                      <span>Total:</span>
                      <span className="font-semibold text-neutral-200 font-mono">
                        {totalTasksCount}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setIsStatsModalOpen(true)}
                  className="mt-4 w-full py-2 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 text-xs font-medium rounded-xl transition-colors text-center block cursor-pointer"
                >
                  Ver Métricas Completas
                </button>
              </div>

              {/* Google Calendar Upcoming Events Widget */}
              <div className="bg-neutral-900 rounded-2xl p-5 border border-neutral-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500 flex items-center gap-1.5">
                    <CalendarIcon className="w-3.5 h-3.5 text-indigo-400" />
                    Google Calendar
                  </h3>
                  <button
                    onClick={() => setIsCalendarModalOpen(true)}
                    className="text-[11px] text-indigo-400 hover:underline cursor-pointer"
                  >
                    {googleAuth?.accessToken ? 'Gestionar' : 'Conectar'}
                  </button>
                </div>

                {googleAuth?.accessToken ? (
                  <div className="space-y-2.5">
                    {calendarEvents.length === 0 ? (
                      <p className="text-xs text-neutral-500 py-3 text-center bg-neutral-950 rounded-xl border border-neutral-800">
                        No hay eventos próximos en tu calendario.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {calendarEvents.slice(0, 4).map((evt, idx) => {
                          const start = evt.start.dateTime || evt.start.date;
                          const formattedDate = start
                            ? new Date(start).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : 'Todo el día';

                          const colors = ['bg-rose-500', 'bg-indigo-500', 'bg-emerald-500', 'bg-amber-500'];
                          const barColor = colors[idx % colors.length];

                          return (
                            <div
                              key={evt.id}
                              className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 flex items-start gap-3"
                            >
                              <div className={`w-1 h-8 rounded-full ${barColor} shrink-0`} />
                              <div className="min-w-0 flex-1">
                                <h4 className="text-xs font-medium text-neutral-200 truncate">
                                  {evt.summary}
                                </h4>
                                <div className="text-[11px] text-neutral-500 flex items-center gap-1 mt-0.5 font-mono">
                                  <Clock className="w-3 h-3" />
                                  <span>{formattedDate}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <button
                      onClick={handleSyncAllTasks}
                      disabled={isSyncingCalendar}
                      className="w-full py-2 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-indigo-400 text-xs font-medium rounded-xl transition-colors text-center flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncingCalendar ? 'animate-spin' : ''}`} />
                      <span>{isSyncingCalendar ? 'Sincronizando...' : 'Sincronizar Eventos'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-4 bg-neutral-950 rounded-xl border border-neutral-800 text-center space-y-3">
                    <p className="text-xs text-neutral-400">
                      Sincroniza tus tareas con Google Calendar para ver eventos y recordatorios aquí.
                    </p>
                    <button
                      onClick={() => setIsCalendarModalOpen(true)}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-sm transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <CalendarIcon className="w-3.5 h-3.5" />
                      <span>Conectar Google Calendar</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Storage & Offline Status Card */}
              <div className="bg-neutral-900 rounded-2xl p-5 border border-neutral-800 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500 font-bold uppercase tracking-widest text-[11px]">
                    Almacenamiento Local
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium ${
                      isOnline
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}
                  >
                    {isOnline ? 'En línea' : 'Sin conexión'}
                  </span>
                </div>
                <p className="text-neutral-400 text-xs leading-relaxed">
                  Tus datos se guardan de forma segura e instantánea en tu navegador. Puedes crear copias de seguridad en JSON desde la barra lateral.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* --- Modals & Drawers --- */}

      {/* Task Creation & Edit Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        initialTask={editingTask}
        categories={categories}
        defaultCategoryId={activeCategoryId}
        isCalendarConnected={!!googleAuth?.accessToken}
      />

      {/* Category Creation & Edit Modal */}
      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => {
          setIsCategoryModalOpen(false);
          setEditingCategory(null);
        }}
        onSave={handleSaveCategory}
        onDelete={handleDeleteCategory}
        initialCategory={editingCategory}
      />

      {/* Google Calendar Sync Panel Modal */}
      <CalendarSyncModal
        isOpen={isCalendarModalOpen}
        onClose={() => setIsCalendarModalOpen(false)}
        googleAuth={googleAuth}
        onConnect={handleConnectCalendar}
        onDisconnect={handleDisconnectCalendar}
        onSyncAllTasks={handleSyncAllTasks}
        isSyncing={isSyncingCalendar}
        calendarEvents={calendarEvents}
        tasks={tasks}
      />

      {/* Productivity Stats Modal */}
      <StatsModal
        isOpen={isStatsModalOpen}
        onClose={() => setIsStatsModalOpen(false)}
        tasks={tasks}
        categories={categories}
      />

      {/* Notification Settings & Log Modal */}
      <NotificationSettingsModal
        isOpen={isNotifModalOpen}
        onClose={() => setIsNotifModalOpen(false)}
        permission={notifPermission}
        onRequestPermission={handleRequestNotifPermission}
        logs={notificationLogs}
        onClearLogs={() => {
          storageService.clearNotificationLogs();
          setNotificationLogs([]);
        }}
      />
    </div>
  );
}
