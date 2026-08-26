import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  Bell,
  Tag,
  CheckCircle2,
  Plus,
  Trash2,
  AlertTriangle,
  FolderKanban,
  Check,
} from 'lucide-react';
import { Task, Category, Priority, Subtask } from '../types';
import { renderCategoryIcon, COLOR_CONFIG } from '../utils/themeAndIcons';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (taskData: Partial<Task>) => void;
  initialTask?: Task | null;
  categories: Category[];
  defaultCategoryId?: string;
  isCalendarConnected: boolean;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialTask,
  categories,
  defaultCategoryId,
  isCalendarConnected,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(defaultCategoryId || categories[0]?.id || 'cat-work');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [reminderMinutesBefore, setReminderMinutesBefore] = useState<number | undefined>(15);
  const [syncWithGoogle, setSyncWithGoogle] = useState(false);
  const [estimatedMinutes, setEstimatedMinutes] = useState<number | undefined>(30);
  const [tagsInput, setTagsInput] = useState('');
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [starred, setStarred] = useState(false);

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description || '');
      setCategoryId(initialTask.categoryId);
      setPriority(initialTask.priority);
      setDueDate(initialTask.dueDate || '');
      setDueTime(initialTask.dueTime || '');
      setReminderMinutesBefore(initialTask.reminderMinutesBefore);
      setSyncWithGoogle(!!initialTask.googleCalendarSynced);
      setEstimatedMinutes(initialTask.estimatedMinutes || 30);
      setTagsInput(initialTask.tags?.join(', ') || '');
      setSubtasks(initialTask.subtasks || []);
      setStarred(!!initialTask.starred);
    } else {
      // Defaults for new task
      setTitle('');
      setDescription('');
      setCategoryId(defaultCategoryId && defaultCategoryId !== 'all' ? defaultCategoryId : categories[0]?.id || 'cat-work');
      setPriority('medium');
      setDueDate('');
      setDueTime('');
      setReminderMinutesBefore(15);
      setSyncWithGoogle(isCalendarConnected);
      setEstimatedMinutes(30);
      setTagsInput('');
      setSubtasks([]);
      setStarred(false);
    }
  }, [initialTask, isOpen, defaultCategoryId, categories, isCalendarConnected]);

  if (!isOpen) return null;

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    const newSub: Subtask = {
      id: 'sub-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      title: newSubtaskTitle.trim(),
      completed: false,
    };
    setSubtasks([...subtasks, newSub]);
    setNewSubtaskTitle('');
  };

  const handleToggleSubtask = (id: string) => {
    setSubtasks(
      subtasks.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s))
    );
  };

  const handleDeleteSubtask = (id: string) => {
    setSubtasks(subtasks.filter((s) => s.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);

    onSave({
      id: initialTask?.id,
      title: title.trim(),
      description: description.trim() || undefined,
      categoryId,
      priority,
      dueDate: dueDate || undefined,
      dueTime: dueTime || undefined,
      reminderMinutesBefore: dueDate ? reminderMinutesBefore : undefined,
      googleCalendarSynced: syncWithGoogle,
      estimatedMinutes: estimatedMinutes || undefined,
      tags,
      subtasks,
      starred,
    });

    onClose();
  };

  const selectedCategory = categories.find((c) => c.id === categoryId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-xl bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80 bg-zinc-900/40">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <FolderKanban className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-100">
                {initialTask ? 'Editar Tarea' : 'Nueva Tarea'}
              </h2>
              <p className="text-xs text-zinc-400">
                Completa los detalles, recordatorios y sincronización
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Title input */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Título de la Tarea <span className="text-rose-400">*</span>
            </label>
            <input
              id="task-title-input"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Revisar informe trimestral y enviar métricas"
              className="w-full bg-zinc-900 text-sm text-zinc-100 placeholder-zinc-500 px-3.5 py-2.5 rounded-xl border border-zinc-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Descripción / Notas Adicionales
            </label>
            <textarea
              id="task-desc-input"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalles, enlaces o requerimientos específicos..."
              className="w-full bg-zinc-900 text-xs text-zinc-100 placeholder-zinc-500 p-3 rounded-xl border border-zinc-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>

          {/* Category & Priority Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Category selection */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Categoría / Proyecto
              </label>
              <div className="relative">
                <select
                  id="task-category-select"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-zinc-900 text-xs text-zinc-200 pl-9 pr-3 py-2.5 rounded-xl border border-zinc-800 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-400 pointer-events-none">
                  {selectedCategory && renderCategoryIcon(selectedCategory.icon, 'w-4 h-4')}
                </div>
              </div>
            </div>

            {/* Priority selection */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Prioridad
              </label>
              <div className="grid grid-cols-4 gap-1 bg-zinc-900 p-1 rounded-xl border border-zinc-800">
                {(['low', 'medium', 'high', 'urgent'] as Priority[]).map((p) => {
                  const labels: Record<Priority, string> = {
                    low: 'Baja',
                    medium: 'Media',
                    high: 'Alta',
                    urgent: 'Urgente',
                  };
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`py-1.5 text-[11px] font-medium rounded-lg transition-all ${
                        priority === p
                          ? p === 'urgent'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold'
                            : p === 'high'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                            : p === 'medium'
                            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 font-bold'
                            : 'bg-zinc-800 text-zinc-100 border border-zinc-700 font-bold'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {labels[p]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Date, Time & Estimated Minutes */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                Fecha Límite
              </label>
              <input
                id="task-due-date-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-zinc-900 text-xs text-zinc-200 px-3 py-2 rounded-xl border border-zinc-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                Hora
              </label>
              <input
                id="task-due-time-input"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full bg-zinc-900 text-xs text-zinc-200 px-3 py-2 rounded-xl border border-zinc-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Duración Estimada
              </label>
              <select
                value={estimatedMinutes || 30}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="w-full bg-zinc-900 text-xs text-zinc-200 px-3 py-2 rounded-xl border border-zinc-800 focus:outline-none focus:border-indigo-500"
              >
                <option value={15}>15 minutos</option>
                <option value={30}>30 minutos</option>
                <option value={45}>45 minutos</option>
                <option value={60}>1 hora</option>
                <option value={90}>1.5 horas</option>
                <option value={120}>2 horas</option>
              </select>
            </div>
          </div>

          {/* Reminder Selection */}
          {dueDate && (
            <div className="bg-zinc-900/60 p-3.5 rounded-xl border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-indigo-400" />
                  Notificación Push / Recordatorio
                </label>
                <span className="text-[11px] text-zinc-500">Alerta sonora + banner</span>
              </div>
              <select
                id="task-reminder-select"
                value={reminderMinutesBefore !== undefined ? reminderMinutesBefore : -1}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setReminderMinutesBefore(val === -1 ? undefined : val);
                }}
                className="w-full bg-zinc-950 text-xs text-zinc-200 px-3 py-2 rounded-lg border border-zinc-800 focus:outline-none focus:border-indigo-500"
              >
                <option value={-1}>Sin recordatorio</option>
                <option value={0}>Al momento exacto de la hora</option>
                <option value={5}>5 minutos antes</option>
                <option value={15}>15 minutos antes</option>
                <option value={30}>30 minutos antes</option>
                <option value={60}>1 hora antes</option>
                <option value={1440}>1 día antes</option>
              </select>
            </div>
          )}

          {/* Google Calendar Sync Checkbox */}
          {dueDate && (
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-indigo-950/20 border border-indigo-500/30">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-zinc-200">
                    Sincronizar con Google Calendar
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    {isCalendarConnected
                      ? 'Crea un evento en tu calendario de Google automáticamente'
                      : 'Requiere conectar tu cuenta de Google Calendar'}
                  </div>
                </div>
              </div>
              <input
                id="task-sync-calendar-checkbox"
                type="checkbox"
                checked={syncWithGoogle}
                onChange={(e) => setSyncWithGoogle(e.target.checked)}
                className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-indigo-600 focus:ring-0 cursor-pointer"
              />
            </div>
          )}

          {/* Subtasks Builder */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2 flex items-center justify-between">
              <span>Subtareas ({subtasks.length})</span>
              <span className="text-[11px] text-zinc-500 font-normal">Divide la tarea en pasos</span>
            </label>

            {/* List of subtasks */}
            {subtasks.length > 0 && (
              <div className="space-y-1.5 mb-2.5">
                {subtasks.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900 border border-zinc-800/80 text-xs text-zinc-200"
                  >
                    <input
                      type="checkbox"
                      checked={sub.completed}
                      onChange={() => handleToggleSubtask(sub.id)}
                      className="w-3.5 h-3.5 rounded border-zinc-700 bg-zinc-950 text-indigo-600 focus:ring-0 cursor-pointer"
                    />
                    <span className={`flex-1 ${sub.completed ? 'line-through text-zinc-500' : ''}`}>
                      {sub.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteSubtask(sub.id)}
                      className="text-zinc-500 hover:text-rose-400 p-1 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add subtask input */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask(e);
                  }
                }}
                placeholder="Añadir paso o subtarea..."
                className="flex-1 bg-zinc-900 text-xs text-zinc-200 placeholder-zinc-500 px-3 py-2 rounded-xl border border-zinc-800 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                disabled={!newSubtaskTitle.trim()}
                className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-zinc-200 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Paso</span>
              </button>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-zinc-500" />
              Etiquetas (separadas por coma)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="ej: urgente, finanzas, sprint-1"
              className="w-full bg-zinc-900 text-xs text-zinc-200 placeholder-zinc-500 px-3 py-2 rounded-xl border border-zinc-800 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              id="task-modal-save-btn"
              type="submit"
              disabled={!title.trim()}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/30 transition-all flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{initialTask ? 'Guardar Cambios' : 'Crear Tarea'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
