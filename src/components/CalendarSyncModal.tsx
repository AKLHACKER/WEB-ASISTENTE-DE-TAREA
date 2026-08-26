import React, { useState } from 'react';
import {
  X,
  Calendar,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  LogOut,
  Sparkles,
  ArrowDownToLine,
  ArrowUpFromLine,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { GoogleAuthUser, GoogleCalendarEvent, Task } from '../types';

interface CalendarSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  googleAuth: GoogleAuthUser | null;
  onConnect: () => Promise<void>;
  onDisconnect: () => void;
  onSyncAllTasks: () => Promise<{ synced: number; imported: number }>;
  isSyncing: boolean;
  calendarEvents: GoogleCalendarEvent[];
  tasks: Task[];
}

export const CalendarSyncModal: React.FC<CalendarSyncModalProps> = ({
  isOpen,
  onClose,
  googleAuth,
  onConnect,
  onDisconnect,
  onSyncAllTasks,
  isSyncing,
  calendarEvents,
  tasks,
}) => {
  const [syncResult, setSyncResult] = useState<{ synced: number; imported: number } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  if (!isOpen) return null;

  const handleConnectClick = async () => {
    setErrorMsg(null);
    setIsConnecting(true);
    try {
      await onConnect();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Error al conectar con Google Calendar');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSyncClick = async () => {
    setErrorMsg(null);
    setSyncResult(null);
    try {
      const result = await onSyncAllTasks();
      setSyncResult(result);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Error durante la sincronización');
    }
  };

  const tasksWithDates = tasks.filter((t) => !t.completed && t.dueDate);
  const syncedTasksCount = tasks.filter((t) => t.googleCalendarSynced).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-[#0F0F0F] border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-900/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-neutral-100">
                Sincronización con Google Calendar
              </h2>
              <p className="text-xs text-neutral-400">
                Sincroniza tus tareas, recordatorios y eventos de calendario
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

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Error Message if any */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Sync Success Message */}
          {syncResult && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
              <div>
                <p className="font-semibold">¡Sincronización completada con éxito!</p>
                <p className="text-[11px] text-emerald-400/90 mt-0.5">
                  • {syncResult.synced} tareas exportadas/actualizadas en tu calendario.
                  <br />
                  • {syncResult.imported} eventos importados a tus tareas.
                </p>
              </div>
            </div>
          )}

          {/* Account Status Card */}
          {googleAuth?.accessToken ? (
            <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {googleAuth.avatarUrl ? (
                    <img
                      src={googleAuth.avatarUrl}
                      alt="Avatar"
                      className="w-10 h-10 rounded-full border border-neutral-700 object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold text-sm border border-indigo-500/30">
                      {googleAuth.userName?.[0] || 'G'}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-neutral-100">
                        {googleAuth.userName || 'Usuario de Google'}
                      </span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        <ShieldCheck className="w-2.5 h-2.5" />
                        Conectado
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400">{googleAuth.userEmail}</p>
                  </div>
                </div>

                <button
                  onClick={onDisconnect}
                  className="p-1.5 text-xs text-neutral-500 hover:text-rose-400 hover:bg-neutral-800 rounded-lg transition-colors flex items-center gap-1"
                  title="Desconectar cuenta"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Desconectar</span>
                </button>
              </div>

              {/* Sync Statistics */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-neutral-800 text-xs">
                <div className="p-2 rounded-lg bg-neutral-950 border border-neutral-800">
                  <div className="text-neutral-500 text-[11px]">Tareas sincronizadas</div>
                  <div className="text-sm font-bold text-neutral-200 mt-0.5">
                    {syncedTasksCount} / {tasksWithDates.length}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-neutral-950 border border-neutral-800">
                  <div className="text-neutral-500 text-[11px]">Eventos en calendario</div>
                  <div className="text-sm font-bold text-neutral-200 mt-0.5">
                    {calendarEvents.length} eventos
                  </div>
                </div>
              </div>

              {/* One-Click Sync Button */}
              <button
                id="sync-all-tasks-btn"
                onClick={handleSyncClick}
                disabled={isSyncing}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Sincronizando con Google Calendar...' : 'Sincronizar Todo Ahora'}</span>
              </button>
            </div>
          ) : (
            /* Disconnected State */
            <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-neutral-100">
                  Conecta tu cuenta de Google Calendar
                </h3>
                <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
                  Sincroniza tus tareas pendientes como eventos con recordatorios y trae tus compromisos a tu lista diaria.
                </p>
              </div>

              <button
                id="connect-google-calendar-btn"
                onClick={handleConnectClick}
                disabled={isConnecting}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
              >
                {isConnecting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Calendar className="w-4 h-4" />
                )}
                <span>{isConnecting ? 'Iniciando conexión...' : 'Conectar con Google'}</span>
              </button>

              <p className="text-[11px] text-neutral-500">
                Tus datos se mantienen en tu dispositivo y se sincronizan directamente con la API oficial de Google.
              </p>
            </div>
          )}

          {/* Feature Highlights */}
          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              ¿Cómo funciona la sincronización?
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-neutral-400">
              <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 flex items-start gap-2">
                <ArrowUpFromLine className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-neutral-300">Exportación a Calendar:</span>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    Las tareas con fecha se guardan en tu calendario principal con sus recordatorios.
                  </p>
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 flex items-start gap-2">
                <ArrowDownToLine className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-neutral-300">Importación Inteligente:</span>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    Tus eventos próximos de Google Calendar se añaden a tu lista de tareas pendientes.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Calendar Events Preview */}
          {calendarEvents.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-neutral-800">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-neutral-400">
                  Eventos Próximos en Google Calendar ({calendarEvents.length})
                </h4>
                <a
                  href="https://calendar.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <span>Abrir Google Calendar</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                {calendarEvents.slice(0, 8).map((evt) => {
                  const eventDate = evt.start.dateTime || evt.start.date || '';
                  const formatted = eventDate.includes('T')
                    ? new Date(eventDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : 'Todo el día';
                  return (
                    <div
                      key={evt.id}
                      className="flex items-center justify-between p-2 rounded-lg bg-neutral-900 text-xs border border-neutral-800"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
                        <span className="font-medium text-neutral-200 truncate">{evt.summary}</span>
                      </div>
                      <span className="text-[10px] font-mono text-neutral-500 shrink-0 ml-2">
                        {formatted}
                      </span>
                    </div>
                  );
                })}
              </div>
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
