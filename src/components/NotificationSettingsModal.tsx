import React from 'react';
import {
  X,
  Bell,
  BellRing,
  Volume2,
  CheckCircle2,
  AlertTriangle,
  History,
  Trash2,
  ShieldCheck,
} from 'lucide-react';
import { NotificationLog } from '../types';
import { notificationService } from '../services/notificationService';

interface NotificationSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  permission: NotificationPermission;
  onRequestPermission: () => Promise<void>;
  logs: NotificationLog[];
  onClearLogs: () => void;
}

export const NotificationSettingsModal: React.FC<NotificationSettingsModalProps> = ({
  isOpen,
  onClose,
  permission,
  onRequestPermission,
  logs,
  onClearLogs,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80 bg-zinc-900/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-100">
                Notificaciones y Recordatorios
              </h2>
              <p className="text-xs text-zinc-400">
                Alertas sonoras y notificaciones personalizadas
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

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Permission Status Box */}
          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Permiso en el Navegador
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                  permission === 'granted'
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : permission === 'denied'
                    ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                    : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                }`}
              >
                {permission === 'granted' && <CheckCircle2 className="w-3 h-3" />}
                {permission === 'denied' && <AlertTriangle className="w-3 h-3" />}
                {permission === 'granted'
                  ? 'Permitidas'
                  : permission === 'denied'
                  ? 'Bloqueadas'
                  : 'Pendiente'}
              </span>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed">
              Las notificaciones te alertan antes de que venza cada tarea programada, incluso si estás en otra pestaña.
            </p>

            {permission !== 'granted' && (
              <button
                id="request-notif-perm-btn"
                onClick={onRequestPermission}
                className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
              >
                <BellRing className="w-4 h-4" />
                <span>Habilitar Notificaciones Push</span>
              </button>
            )}
          </div>

          {/* Sound Testing Controls */}
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 block">
              Prueba de Sonidos Sintetizados
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => notificationService.playChime('reminder')}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-850 text-zinc-300 hover:text-white transition-all text-xs"
              >
                <Volume2 className="w-4 h-4 text-indigo-400" />
                <span className="font-medium">Recordatorio</span>
              </button>
              <button
                type="button"
                onClick={() => notificationService.playChime('success')}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-850 text-zinc-300 hover:text-white transition-all text-xs"
              >
                <Volume2 className="w-4 h-4 text-emerald-400" />
                <span className="font-medium">Éxito / Tarea</span>
              </button>
              <button
                type="button"
                onClick={() => notificationService.playChime('alert')}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-850 text-zinc-300 hover:text-white transition-all text-xs"
              >
                <Volume2 className="w-4 h-4 text-amber-400" />
                <span className="font-medium">Alerta</span>
              </button>
            </div>
          </div>

          {/* Notification History Log */}
          <div className="space-y-2 pt-2 border-t border-zinc-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" />
                Historial de Alertas Recientes
              </span>
              {logs.length > 0 && (
                <button
                  onClick={onClearLogs}
                  className="text-[11px] text-zinc-500 hover:text-rose-400 transition-colors flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Limpiar</span>
                </button>
              )}
            </div>

            {logs.length === 0 ? (
              <p className="text-xs text-zinc-600 text-center py-4 bg-zinc-900/40 rounded-xl border border-zinc-800/60">
                Aún no hay recordatorios activados.
              </p>
            ) : (
              <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                {logs.map((l) => (
                  <div
                    key={l.id}
                    className="p-2 rounded-lg bg-zinc-900 text-xs border border-zinc-800 flex items-start justify-between gap-2"
                  >
                    <div>
                      <div className="font-semibold text-zinc-200">{l.taskTitle}</div>
                      <div className="text-[11px] text-zinc-400">{l.message}</div>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500 shrink-0">
                      {new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-zinc-800/80 bg-zinc-900/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white bg-zinc-800 hover:bg-zinc-700 rounded-xl transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
