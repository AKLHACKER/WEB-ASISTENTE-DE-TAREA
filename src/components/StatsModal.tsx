import React from 'react';
import {
  X,
  BarChart3,
  CheckCircle2,
  Clock,
  Flame,
  AlertCircle,
  FolderKanban,
  Target,
} from 'lucide-react';
import { Task, Category } from '../types';
import { renderCategoryIcon, COLOR_CONFIG } from '../utils/themeAndIcons';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  categories: Category[];
}

export const StatsModal: React.FC<StatsModalProps> = ({
  isOpen,
  onClose,
  tasks,
  categories,
}) => {
  if (!isOpen) return null;

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const urgentTasks = tasks.filter((t) => !t.completed && t.priority === 'urgent').length;
  const highTasks = tasks.filter((t) => !t.completed && t.priority === 'high').length;

  const totalEstMinutes = tasks
    .filter((t) => !t.completed && t.estimatedMinutes)
    .reduce((acc, curr) => acc + (curr.estimatedMinutes || 0), 0);

  const hours = Math.floor(totalEstMinutes / 60);
  const minutes = totalEstMinutes % 60;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-[#0F0F0F] border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-900/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-neutral-100">
                Resumen de Productividad
              </h2>
              <p className="text-xs text-neutral-400">
                Análisis de rendimiento, categorías y tiempos
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-center">
              <span className="text-[11px] text-neutral-500 font-medium">Tasa de Éxito</span>
              <div className="text-xl font-bold text-indigo-400 mt-1">{completionRate}%</div>
            </div>
            <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-center">
              <span className="text-[11px] text-neutral-500 font-medium">Completadas</span>
              <div className="text-xl font-bold text-emerald-400 mt-1">{completedTasks}</div>
            </div>
            <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-center">
              <span className="text-[11px] text-neutral-500 font-medium">Pendientes</span>
              <div className="text-xl font-bold text-amber-400 mt-1">{pendingTasks}</div>
            </div>
            <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-center">
              <span className="text-[11px] text-neutral-500 font-medium">Tiempo Est.</span>
              <div className="text-base font-bold text-sky-400 mt-1.5">
                {hours > 0 ? `${hours}h ` : ''}
                {minutes}m
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-neutral-300">Progreso Total</span>
              <span className="font-mono text-neutral-400">
                {completedTasks} de {totalTasks} tareas
              </span>
            </div>
            <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>

          {/* Breakdown by Category */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
              <FolderKanban className="w-3.5 h-3.5" />
              Distribución por Categorías
            </h4>

            <div className="space-y-2">
              {categories.map((cat) => {
                const catTasks = tasks.filter((t) => t.categoryId === cat.id);
                const catCompleted = catTasks.filter((t) => t.completed).length;
                const catTotal = catTasks.length;
                const catPercentage = catTotal > 0 ? Math.round((catCompleted / catTotal) * 100) : 0;
                const colorStyle = COLOR_CONFIG[cat.color] || COLOR_CONFIG.indigo;

                return (
                  <div
                    key={cat.id}
                    className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className={`p-1 rounded ${colorStyle.bg} ${colorStyle.text}`}>
                          {renderCategoryIcon(cat.icon, 'w-3.5 h-3.5')}
                        </div>
                        <span className="font-medium text-neutral-200">{cat.name}</span>
                      </div>
                      <span className="text-[11px] text-neutral-400 font-mono">
                        {catCompleted}/{catTotal} ({catPercentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${colorStyle.dot}`}
                        style={{ width: `${catPercentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Urgent Alert if applicable */}
          {urgentTasks > 0 && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>
                Tienes <strong>{urgentTasks} tarea(s) con prioridad urgente</strong> pendientes por atender.
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-neutral-800 bg-neutral-900/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-neutral-300 hover:text-white bg-neutral-800 hover:bg-neutral-700 rounded-xl transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
