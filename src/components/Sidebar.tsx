import React from 'react';
import {
  Inbox,
  Calendar,
  Clock,
  Star,
  CheckCircle2,
  FolderKanban,
  Plus,
  MoreVertical,
  Edit2,
  Trash2,
  Download,
  Upload,
  BarChart3,
  Search,
} from 'lucide-react';
import { Category, ViewFilter, Task } from '../types';
import { renderCategoryIcon, COLOR_CONFIG } from '../utils/themeAndIcons';

interface SidebarProps {
  categories: Category[];
  tasks: Task[];
  activeView: ViewFilter;
  activeCategoryId?: string;
  onSelectView: (view: ViewFilter, categoryId?: string) => void;
  onOpenNewCategory: () => void;
  onEditCategory: (category: Category) => void;
  onDeleteCategory: (categoryId: string) => void;
  onExportBackup: () => void;
  onImportBackup: () => void;
  onOpenStats: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  categories,
  tasks,
  activeView,
  activeCategoryId,
  onSelectView,
  onOpenNewCategory,
  onEditCategory,
  onDeleteCategory,
  onExportBackup,
  onImportBackup,
  onOpenStats,
  isOpenMobile,
  onCloseMobile,
  searchQuery,
  onSearchChange,
}) => {
  // Compute counts
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const allCount = tasks.filter((t) => !t.completed).length;
  const todayCount = tasks.filter((t) => !t.completed && t.dueDate === todayStr).length;
  const upcomingCount = tasks.filter((t) => !t.completed && t.dueDate && t.dueDate > todayStr).length;
  const starredCount = tasks.filter((t) => !t.completed && t.starred).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  const getCategoryTaskCount = (catId: string) => {
    return tasks.filter((t) => !t.completed && t.categoryId === catId).length;
  };

  const navItems = [
    { id: 'all', label: 'Todas las Tareas', icon: Inbox, count: allCount, color: 'text-zinc-400' },
    { id: 'today', label: 'Hoy', icon: Clock, count: todayCount, color: 'text-amber-400' },
    { id: 'upcoming', label: 'Próximas', icon: Calendar, count: upcomingCount, color: 'text-sky-400' },
    { id: 'starred', label: 'Destacadas', icon: Star, count: starredCount, color: 'text-yellow-400' },
    { id: 'completed', label: 'Completadas', icon: CheckCircle2, count: completedCount, color: 'text-emerald-400' },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F0F0F] p-4 border-r border-neutral-800 select-none">
      {/* Search Input */}
      <div className="relative mb-4">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
        <input
          id="sidebar-search-input"
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar tareas..."
          className="w-full bg-neutral-900 text-xs text-neutral-200 placeholder-neutral-500 pl-9 pr-3 py-2 rounded-lg border border-neutral-800 focus:outline-none focus:border-indigo-500 transition-colors"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-neutral-500 hover:text-neutral-300"
          >
            ×
          </button>
        )}
      </div>

      {/* Main Views Navigation */}
      <div className="space-y-1">
        <span className="text-xs font-semibold tracking-wider text-neutral-500 uppercase px-2 mb-2 block">
          Vistas
        </span>
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              id={`nav-view-${item.id}`}
              onClick={() => {
                onSelectView(item.id as ViewFilter);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'bg-neutral-800 text-white'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-neutral-400'}`} />
                <span>{item.label}</span>
              </div>
              <span
                className={`text-xs px-2 py-0.5 rounded font-mono ${
                  isActive ? 'bg-neutral-700 text-neutral-200' : 'bg-neutral-800 text-neutral-400'
                }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Separator */}
      <div className="my-4 border-t border-neutral-800" />

      {/* Categories / Projects Section */}
      <div className="flex-1 overflow-y-auto space-y-1 pr-1">
        <div className="flex items-center justify-between px-2 mb-2">
          <span className="text-xs font-semibold tracking-wider text-neutral-500 uppercase flex items-center gap-1.5">
            <FolderKanban className="w-3.5 h-3.5" />
            Categorías
          </span>
          <button
            id="sidebar-add-category-btn"
            onClick={onOpenNewCategory}
            className="p-1 rounded text-neutral-400 hover:text-indigo-400 hover:bg-neutral-800 transition-colors"
            title="Crear nueva categoría"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {categories.map((cat) => {
          const isActive = activeView === 'category' && activeCategoryId === cat.id;
          const count = getCategoryTaskCount(cat.id);
          const colorStyles = COLOR_CONFIG[cat.color] || COLOR_CONFIG.indigo;

          return (
            <div
              key={cat.id}
              className={`group flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'bg-neutral-800 text-white'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
              }`}
            >
              <button
                id={`cat-select-${cat.id}`}
                onClick={() => {
                  onSelectView('category', cat.id);
                  onCloseMobile();
                }}
                className="flex-1 flex items-center gap-2.5 text-left truncate cursor-pointer"
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${colorStyles.dot}`} />
                <span className="truncate">{cat.name}</span>
              </button>

              <div className="flex items-center gap-1">
                <span
                  className={`text-xs px-2 py-0.5 rounded font-mono ${
                    isActive ? 'bg-neutral-700 text-neutral-200' : 'bg-neutral-800 text-neutral-400'
                  }`}
                >
                  {count}
                </span>

                {/* Edit Action */}
                <button
                  id={`cat-edit-${cat.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditCategory(cat);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 text-neutral-500 hover:text-neutral-200 hover:bg-neutral-700 rounded transition-opacity"
                  title="Editar categoría"
                >
                  <Edit2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer / Offline status & Data Management */}
      <div className="pt-3 mt-auto border-t border-neutral-800 space-y-2">
        <div className="px-3 py-2 bg-neutral-900 rounded-lg border border-neutral-800 flex items-center justify-between text-xs text-neutral-400 font-medium">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="uppercase text-[11px] tracking-wider font-semibold">Offline Ready</span>
          </div>
          <span className="text-[10px] text-neutral-500 font-mono">PWA</span>
        </div>

        <div className="flex items-center gap-1.5 pt-1">
          <button
            id="sidebar-export-btn"
            onClick={onExportBackup}
            className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 text-xs text-neutral-400 hover:text-neutral-200 hover:bg-neutral-850 rounded-lg border border-neutral-800 transition-colors"
            title="Exportar respaldo JSON"
          >
            <Download className="w-3 h-3" />
            <span>Exportar</span>
          </button>
          <button
            id="sidebar-import-btn"
            onClick={onImportBackup}
            className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 text-xs text-neutral-400 hover:text-neutral-200 hover:bg-neutral-850 rounded-lg border border-neutral-800 transition-colors"
            title="Importar respaldo JSON"
          >
            <Upload className="w-3 h-3" />
            <span>Importar</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 lg:w-72 shrink-0 h-[calc(100vh-4rem)] sticky top-16">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative w-4/5 max-w-xs h-full bg-[#0F0F0F] shadow-2xl z-50 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
