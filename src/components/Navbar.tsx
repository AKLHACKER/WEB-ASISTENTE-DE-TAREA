import React from 'react';
import {
  CheckSquare,
  Calendar,
  Moon,
  Sun,
  Bell,
  BellRing,
  Wifi,
  WifiOff,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  FolderKanban,
  Sparkles,
} from 'lucide-react';
import { GoogleAuthUser } from '../types';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  isOnline: boolean;
  googleAuth: GoogleAuthUser | null;
  onOpenCalendarModal: () => void;
  onOpenNewTask: () => void;
  onOpenStats: () => void;
  onOpenNotifModal: () => void;
  notificationPermission: NotificationPermission;
  onToggleMobileSidebar: () => void;
  isSyncingCalendar: boolean;
  totalTasks: number;
  completedTasks: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  theme,
  onToggleTheme,
  isOnline,
  googleAuth,
  onOpenCalendarModal,
  onOpenNewTask,
  onOpenStats,
  onOpenNotifModal,
  notificationPermission,
  onToggleMobileSidebar,
  isSyncingCalendar,
  totalTasks,
  completedTasks,
}) => {
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Format today's date in Spanish with elegant styling
  const todayDateFormatted = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  const formattedDateCapitalized =
    todayDateFormatted.charAt(0).toUpperCase() + todayDateFormatted.slice(1);

  // User initials
  const userInitials = googleAuth?.userName
    ? googleAuth.userName
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'JD';

  return (
    <header
      id="app-navbar"
      className="sticky top-0 z-30 w-full bg-[#0F0F0F] border-b border-neutral-800 backdrop-blur-md transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile Toggle & Brand */}
        <div className="flex items-center gap-3">
          <button
            id="mobile-sidebar-toggle"
            onClick={onToggleMobileSidebar}
            aria-label="Abrir menú de categorías"
            className="md:hidden p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <FolderKanban className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white shadow-sm text-sm">
              T
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold tracking-tight text-neutral-100">
                TaskSync
              </span>
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-neutral-800 text-neutral-400 border border-neutral-700">
                PRO
              </span>
            </div>
          </div>
        </div>

        {/* Center: Current Date & Sync Status (Desktop) */}
        <div className="hidden md:flex items-center gap-4">
          <h2 className="text-sm font-medium text-neutral-300">
            {formattedDateCapitalized}
          </h2>

          <div className="flex items-center gap-2 text-neutral-400 text-xs px-3 py-1 bg-neutral-900 rounded-lg border border-neutral-800">
            <svg className="w-3.5 h-3.5 text-indigo-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12.545 11.033v4.444h3.957c-.326 1.517-1.745 2.585-3.957 2.585-2.673 0-4.835-2.181-4.835-4.873s2.162-4.873 4.835-4.873c1.233 0 2.345.422 3.218 1.222l3.243-3.243C17.02 4.417 14.945 3.5 12.545 3.5 7.643 3.5 3.652 7.502 3.652 12.428c0 4.925 3.991 8.928 8.893 8.928 4.757 0 8.441-3.336 8.441-8.31 0-.616-.063-1.134-.173-1.633h-8.268z" />
            </svg>
            <span className="border-l border-neutral-700 pl-2 text-[11px] font-medium">
              {googleAuth?.accessToken ? 'Calendar Sincronizado' : 'Offline Ready'}
            </span>
          </div>
        </div>

        {/* Right: Actions & Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Google Calendar Connection Status Button */}
          <button
            id="navbar-calendar-btn"
            onClick={onOpenCalendarModal}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              googleAuth?.accessToken
                ? 'bg-neutral-800 text-neutral-200 border-neutral-700 hover:bg-neutral-700'
                : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-400 border-neutral-800'
            }`}
            title={googleAuth ? `Conectado: ${googleAuth.userEmail || 'Google Calendar'}` : 'Conectar Google Calendar'}
          >
            {isSyncingCalendar ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
            ) : (
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            )}
            <span className="hidden sm:inline">
              {googleAuth?.accessToken ? 'Calendar' : 'Sincronizar'}
            </span>
          </button>

          {/* Notifications Status Button */}
          <button
            id="navbar-notif-btn"
            onClick={onOpenNotifModal}
            aria-label="Configuración de notificaciones"
            className={`p-2 rounded-lg text-xs border transition-colors ${
              notificationPermission === 'granted'
                ? 'bg-neutral-900 text-neutral-300 hover:text-white border-neutral-800 hover:bg-neutral-800'
                : 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20'
            }`}
            title={
              notificationPermission === 'granted'
                ? 'Notificaciones push activadas'
                : 'Habilitar notificaciones y recordatorios'
            }
          >
            {notificationPermission === 'granted' ? (
              <Bell className="w-4 h-4 text-neutral-400" />
            ) : (
              <BellRing className="w-4 h-4 text-amber-400 animate-bounce" />
            )}
          </button>

          {/* Stats Button */}
          <button
            id="navbar-stats-btn"
            onClick={onOpenStats}
            aria-label="Ver estadísticas"
            className="p-2 rounded-lg bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-800 border border-neutral-800 transition-colors"
            title="Resumen de Productividad"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          {/* Quick Add Task Button */}
          <button
            id="navbar-add-task-btn"
            onClick={onOpenNewTask}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs sm:text-sm font-medium transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden xs:inline">Nueva Tarea</span>
          </button>

          {/* Profile Badge */}
          {googleAuth?.avatarUrl ? (
            <img
              src={googleAuth.avatarUrl}
              alt="Avatar"
              onClick={onOpenCalendarModal}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full border border-neutral-700 cursor-pointer object-cover hover:border-indigo-500 transition-colors"
              title={googleAuth.userName || googleAuth.userEmail || 'Perfil'}
            />
          ) : (
            <div
              onClick={onOpenCalendarModal}
              className="w-8 h-8 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center text-xs font-bold text-neutral-200 cursor-pointer hover:border-neutral-500 transition-colors"
              title="Cuenta / Perfil"
            >
              {userInitials}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
