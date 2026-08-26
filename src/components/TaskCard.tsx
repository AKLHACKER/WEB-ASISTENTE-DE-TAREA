import React, { useState } from 'react';
import {
  Check,
  Calendar,
  Clock,
  Bell,
  Star,
  MoreHorizontal,
  Edit3,
  Trash2,
  Share2,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Plus,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Task, Category, Priority } from '../types';
import { renderCategoryIcon, COLOR_CONFIG, formatDueDateSpanish } from '../utils/themeAndIcons';
import { notificationService } from '../services/notificationService';

interface TaskCardProps {
  task: Task;
  category?: Category;
  onToggleComplete: (taskId: string) => void;
  onToggleStar: (taskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onAddSubtask: (taskId: string, title: string) => void;
  onSyncGoogleCalendar: (task: Task) => void;
  isCalendarConnected: boolean;
}

const PRIORITY_BADGES: Record<Priority, { label: string; bg: string; text: string; dot: string }> = {
  urgent: {
    label: 'Urgente',
    bg: 'bg-rose-500/10 border-rose-500/30',
    text: 'text-rose-400',
    dot: 'bg-rose-500',
  },
  high: {
    label: 'Alta',
    bg: 'bg-amber-500/10 border-amber-500/30',
    text: 'text-amber-400',
    dot: 'bg-amber-500',
  },
  medium: {
    label: 'Media',
    bg: 'bg-indigo-500/10 border-indigo-500/30',
    text: 'text-indigo-400',
    dot: 'bg-indigo-500',
  },
  low: {
    label: 'Baja',
    bg: 'bg-neutral-800 border-neutral-700',
    text: 'text-neutral-400',
    dot: 'bg-neutral-500',
  },
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  category,
  onToggleComplete,
  onToggleStar,
  onEdit,
  onDelete,
  onToggleSubtask,
  onAddSubtask,
  onSyncGoogleCalendar,
  isCalendarConnected,
}) => {
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [showMenu, setShowMenu] = useState(false);

  const categoryColor = category ? COLOR_CONFIG[category.color] || COLOR_CONFIG.indigo : COLOR_CONFIG.zinc;
  const priorityInfo = PRIORITY_BADGES[task.priority] || PRIORITY_BADGES.medium;
  const dueDateInfo = formatDueDateSpanish(task.dueDate, task.dueTime);

  const subtasksCount = task.subtasks?.length || 0;
  const completedSubtasks = task.subtasks?.filter((s) => s.completed).length || 0;
  const subtaskProgress = subtasksCount > 0 ? (completedSubtasks / subtasksCount) * 100 : 0;

  const handleCompleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!task.completed) {
      notificationService.playChime('success');
      // Subtle confetti blast from checkbox location
      try {
        const rect = (e.target as HTMLElement).getBoundingClientRect();
        const x = (rect.left + rect.width / 2) / window.innerWidth;
        const y = (rect.top + rect.height / 2) / window.innerHeight;
        confetti({
          particleCount: 35,
          spread: 60,
          origin: { x, y },
          colors: ['#6366f1', '#10b981', '#f59e0b', '#38bdf8'],
          disableForReducedMotion: true,
        });
      } catch {
        // Safe fallback
      }
    }
    onToggleComplete(task.id);
  };

  const handleAddSubtaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    onAddSubtask(task.id, newSubtaskTitle.trim());
    setNewSubtaskTitle('');
  };

  return (
    <div
      id={`task-card-${task.id}`}
      className={`group relative rounded-xl border transition-all duration-200 ${
        task.completed
          ? 'bg-neutral-900/40 border-neutral-800/60 opacity-65'
          : 'bg-neutral-900 hover:bg-neutral-900/90 border-neutral-800 hover:border-neutral-700 shadow-sm'
      }`}
    >
      <div className="p-4 sm:p-4.5 flex items-start gap-3.5">
        {/* Custom Checkbox */}
        <button
          id={`task-checkbox-${task.id}`}
          onClick={handleCompleteClick}
          aria-label={task.completed ? 'Marcar tarea como pendiente' : 'Marcar tarea como completada'}
          className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border transition-all duration-200 shrink-0 ${
            task.completed
              ? 'bg-indigo-600 border-indigo-600 text-white'
              : 'border-neutral-700 hover:border-indigo-500 bg-neutral-950/60 group-hover:bg-neutral-950'
          }`}
        >
          {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </button>

        {/* Task Main Content */}
        <div className="flex-1 min-w-0">
          {/* Header row: Category & Priority */}
          <div className="flex flex-wrap items-center gap-1.5 mb-1.5 text-[11px]">
            {category && (
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium border ${categoryColor.bg} ${categoryColor.text} ${categoryColor.border}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${categoryColor.dot}`} />
                <span className="truncate max-w-[120px]">{category.name}</span>
              </span>
            )}

            <span
              className="px-2.5 py-0.5 bg-neutral-800 text-neutral-400 text-[10px] rounded uppercase font-bold tracking-widest border border-neutral-700/50"
            >
              {priorityInfo.label}
            </span>

            {/* Google Calendar Sync Indicator */}
            {task.googleCalendarSynced && (
              <span
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-neutral-800 text-indigo-400 border border-neutral-700"
                title="Sincronizado con Google Calendar"
              >
                <Calendar className="w-2.5 h-2.5" />
                <span>Calendar</span>
              </span>
            )}
          </div>

          {/* Title */}
          <h3
            onClick={() => onEdit(task)}
            className={`text-sm sm:text-base font-medium tracking-tight cursor-pointer hover:text-white transition-colors ${
              task.completed ? 'line-through text-neutral-500' : 'text-neutral-200'
            }`}
          >
            {task.title}
          </h3>

          {/* Description */}
          {task.description && (
            <p className="mt-1 text-xs text-neutral-400 leading-relaxed line-clamp-2">
              {task.description}
            </p>
          )}

          {/* Meta bar: Due date, Reminder, Subtasks count */}
          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-neutral-400">
            {/* Due Date */}
            {task.dueDate && (
              <div
                className={`flex items-center gap-1 text-[11px] font-medium ${
                  dueDateInfo.isOverdue
                    ? 'text-rose-400 font-semibold'
                    : dueDateInfo.isToday
                    ? 'text-amber-400'
                    : 'text-neutral-400'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{dueDateInfo.label}</span>
              </div>
            )}

            {/* Reminder pill */}
            {task.reminderMinutesBefore !== undefined && task.reminderMinutesBefore >= 0 && (
              <div className="flex items-center gap-1 text-[11px] text-neutral-400" title="Recordatorio programado">
                <Bell className="w-3 h-3 text-indigo-400" />
                <span>
                  {task.reminderMinutesBefore === 0
                    ? 'Al momento'
                    : `${task.reminderMinutesBefore}m antes`}
                </span>
              </div>
            )}

            {/* Subtasks button */}
            {subtasksCount > 0 && (
              <button
                onClick={() => setShowSubtasks(!showSubtasks)}
                className="flex items-center gap-1 text-[11px] text-neutral-400 hover:text-neutral-200 transition-colors"
              >
                <CheckCircle className="w-3 h-3 text-emerald-400" />
                <span>
                  {completedSubtasks}/{subtasksCount}
                </span>
                {showSubtasks ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
            )}

            {/* Estimated time */}
            {task.estimatedMinutes && (
              <span className="text-[11px] text-neutral-500 font-mono">
                ⏳ {task.estimatedMinutes} min
              </span>
            )}
          </div>

          {/* Subtasks Progress Bar (when collapsed) */}
          {subtasksCount > 0 && !showSubtasks && (
            <div className="mt-2 w-full bg-neutral-800 h-1 rounded-full overflow-hidden">
              <div
                className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${subtaskProgress}%` }}
              />
            </div>
          )}

          {/* Subtasks Expanded Checklist */}
          {showSubtasks && (
            <div className="mt-3 pt-3 border-t border-neutral-800 space-y-2">
              <div className="space-y-1.5">
                {task.subtasks.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center gap-2 text-xs text-neutral-300 pl-1"
                  >
                    <input
                      type="checkbox"
                      checked={sub.completed}
                      onChange={() => onToggleSubtask(task.id, sub.id)}
                      className="w-3.5 h-3.5 rounded border-neutral-700 bg-neutral-950 text-indigo-600 focus:ring-0 cursor-pointer"
                    />
                    <span className={sub.completed ? 'line-through text-neutral-500' : ''}>
                      {sub.title}
                    </span>
                  </div>
                ))}
              </div>

              {/* Add subtask inline input */}
              <form onSubmit={handleAddSubtaskSubmit} className="flex items-center gap-2 mt-2">
                <input
                  type="text"
                  placeholder="Agregar subtarea..."
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  className="flex-1 bg-neutral-950 text-xs text-neutral-200 placeholder-neutral-500 px-2.5 py-1.5 rounded-lg border border-neutral-800 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!newSubtaskTitle.trim()}
                  className="p-1 text-neutral-400 hover:text-neutral-100 disabled:opacity-30"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right Actions: Star & Menu */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            id={`task-star-${task.id}`}
            onClick={() => onToggleStar(task.id)}
            aria-label={task.starred ? 'Quitar de destacadas' : 'Marcar como destacada'}
            className={`p-1.5 rounded-lg transition-colors ${
              task.starred
                ? 'text-yellow-400 hover:bg-yellow-400/10'
                : 'text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800'
            }`}
          >
            <Star className={`w-4 h-4 ${task.starred ? 'fill-yellow-400' : ''}`} />
          </button>

          {/* Quick sync to Google Calendar if not synced */}
          {isCalendarConnected && task.dueDate && !task.googleCalendarSynced && (
            <button
              onClick={() => onSyncGoogleCalendar(task)}
              className="p-1.5 rounded-lg text-neutral-500 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors"
              title="Sincronizar a Google Calendar"
            >
              <Calendar className="w-4 h-4" />
            </button>
          )}

          {/* Dropdown Menu */}
          <div className="relative">
            <button
              id={`task-menu-btn-${task.id}`}
              onClick={() => setShowMenu(!showMenu)}
              aria-label="Opciones de tarea"
              className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-200 hover:bg-neutral-800 transition-colors"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 top-full mt-1 w-44 rounded-lg bg-neutral-900 border border-neutral-800 shadow-xl z-30 py-1 text-xs text-neutral-300">
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onEdit(task);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-neutral-800 hover:text-white text-left transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Editar detalles</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowMenu(false);
                      setShowSubtasks(!showSubtasks);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-neutral-800 hover:text-white text-left transition-colors"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>{showSubtasks ? 'Ocultar subtareas' : 'Ver subtareas'}</span>
                  </button>

                  {task.dueDate && (
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        onSyncGoogleCalendar(task);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 hover:bg-neutral-800 hover:text-indigo-300 text-left transition-colors"
                    >
                      <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                      <span>
                        {task.googleCalendarSynced
                          ? 'Re-sincronizar Calendar'
                          : 'Exportar a Calendar'}
                      </span>
                    </button>
                  )}

                  <div className="my-1 border-t border-neutral-800" />

                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onDelete(task.id);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-rose-500/10 text-rose-400 text-left transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Eliminar tarea</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
