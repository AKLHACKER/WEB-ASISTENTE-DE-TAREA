import React, { useState } from 'react';
import { Plus, Calendar, Clock, Sparkles, Tag, Sliders, ChevronDown } from 'lucide-react';
import { Category, Priority } from '../types';
import { renderCategoryIcon, COLOR_CONFIG } from '../utils/themeAndIcons';

interface QuickAddTaskProps {
  categories: Category[];
  activeCategoryId?: string;
  onAddTask: (taskData: {
    title: string;
    categoryId: string;
    priority: Priority;
    dueDate?: string;
    dueTime?: string;
  }) => void;
  onOpenFullModal: () => void;
}

export const QuickAddTask: React.FC<QuickAddTaskProps> = ({
  categories,
  activeCategoryId,
  onAddTask,
  onOpenFullModal,
}) => {
  const [title, setTitle] = useState('');
  const [selectedCatId, setSelectedCatId] = useState(
    activeCategoryId && activeCategoryId !== 'all' ? activeCategoryId : categories[0]?.id || 'cat-work'
  );
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState<string>('');
  const [showOptions, setShowOptions] = useState(false);

  const getTodayString = (offset = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddTask({
      title: title.trim(),
      categoryId: selectedCatId,
      priority,
      dueDate: dueDate || undefined,
    });

    setTitle('');
    setShowOptions(false);
  };

  const selectedCategory = categories.find((c) => c.id === selectedCatId) || categories[0];
  const catColor = selectedCategory ? COLOR_CONFIG[selectedCategory.color] || COLOR_CONFIG.indigo : COLOR_CONFIG.zinc;

  return (
    <div className="mb-6 bg-neutral-900 border border-neutral-800 rounded-xl p-3 shadow-sm hover:border-neutral-700 transition-colors">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
            <Plus className="w-4 h-4" />
          </div>
          <input
            id="quick-add-task-input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onFocus={() => setShowOptions(true)}
            placeholder="Añadir una nueva tarea rápida... (Presiona Enter)"
            className="flex-1 bg-transparent text-sm text-neutral-200 placeholder-neutral-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onOpenFullModal}
            aria-label="Abrir formulario detallado"
            className="p-1.5 text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800 rounded-lg text-xs flex items-center gap-1 transition-colors"
            title="Formulario completo con subtareas y recordatorios"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Detalles</span>
          </button>
          <button
            id="quick-add-submit-btn"
            type="submit"
            disabled={!title.trim()}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-lg text-xs font-medium shadow-sm transition-all"
          >
            Añadir
          </button>
        </div>

        {/* Quick configuration chips */}
        {showOptions && (
          <div className="pt-2.5 border-t border-neutral-800 flex flex-wrap items-center gap-2 text-xs">
            {/* Category Select */}
            <div className="relative">
              <select
                id="quick-add-category-select"
                value={selectedCatId}
                onChange={(e) => setSelectedCatId(e.target.value)}
                className={`text-xs appearance-none pl-7 pr-6 py-1 rounded-md border font-medium bg-neutral-950 ${catColor.border} ${catColor.text} focus:outline-none cursor-pointer`}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none">
                {selectedCategory && renderCategoryIcon(selectedCategory.icon, 'w-3 h-3')}
              </div>
              <ChevronDown className="w-3 h-3 absolute right-1.5 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none" />
            </div>

            {/* Priority Select */}
            <div className="flex items-center gap-1 bg-neutral-950 p-0.5 rounded-md border border-neutral-800">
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
                    className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                      priority === p
                        ? 'bg-neutral-800 text-neutral-200 font-semibold'
                        : 'text-neutral-500 hover:text-neutral-300'
                    }`}
                  >
                    {labels[p]}
                  </button>
                );
              })}
            </div>

            {/* Quick Due Dates */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setDueDate(getTodayString(0))}
                className={`px-2 py-1 rounded text-[11px] border transition-colors ${
                  dueDate === getTodayString(0)
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30 font-medium'
                    : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:bg-neutral-800'
                }`}
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => setDueDate(getTodayString(1))}
                className={`px-2 py-1 rounded text-[11px] border transition-colors ${
                  dueDate === getTodayString(1)
                    ? 'bg-sky-500/15 text-sky-300 border-sky-500/30 font-medium'
                    : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:bg-neutral-800'
                }`}
              >
                Mañana
              </button>
              <input
                id="quick-add-custom-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="bg-neutral-950 text-neutral-300 text-[11px] px-2 py-0.5 rounded border border-neutral-800 focus:outline-none focus:border-indigo-500/50"
              />
              {dueDate && (
                <button
                  type="button"
                  onClick={() => setDueDate('')}
                  className="text-[10px] text-neutral-500 hover:text-neutral-300"
                >
                  Limpiar fecha
                </button>
              )}
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
