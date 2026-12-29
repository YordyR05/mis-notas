import { useState } from 'react';
import {
  Bell,
  BellRing,
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  Download,
  Loader2,
  X,
} from 'lucide-react';
import type { MediaItem, PreventiveAlert } from '../types/media';
import {
  buildGoogleCalendarUrl,
  exportAlertsToICS,
  formatSpanishDate,
  pushEventToGoogleCalendarAPI,
  requestBrowserNotificationPermission,
  triggerBrowserNotification,
} from '../services/alertsService';

interface AlertsDrawerProps {
  open: boolean;
  onClose: () => void;
  alerts: PreventiveAlert[];
  items: MediaItem[];
  simulatedDate: string;
  onSimulatedDateChange: (date: string) => void;
  googleAccessToken: string | null;
  onMarkGoogleSynced: (mediaIds: string[]) => void;
}

export function AlertsDrawer({
  open,
  onClose,
  alerts,
  items,
  simulatedDate,
  onSimulatedDateChange,
  googleAccessToken,
  onMarkGoogleSynced,
}: AlertsDrawerProps) {
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);
  const [syncingGoogle, setSyncingGoogle] = useState(false);

  if (!open) return null;

  const handleTestPush = async () => {
    const perm = await requestBrowserNotificationPermission();
    const top = alerts[0];
    if (perm === 'granted') {
      const ok = triggerBrowserNotification(
        top ? top.headline : 'Mis Notas · Alerta preventiva',
        top
          ? top.body
          : 'Tus recordatorios preventivos (7 días y 1 día antes) están activos.'
      );
      setNotifFeedback(
        ok
          ? 'Notificación enviada al sistema.'
          : 'Permiso concedido, pero el navegador bloqueó el popup.'
      );
    } else if (perm === 'unsupported') {
      setNotifFeedback('Este navegador no soporta la API nativa de notificaciones.');
    } else {
      setNotifFeedback('Permiso de notificaciones denegado en el navegador.');
    }
  };

  const handleDownloadICS = () => {
    const ics = exportAlertsToICS(items);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mis-notas-estrenos.ics';
    a.click();
    URL.revokeObjectURL(url);
    setNotifFeedback(
      'Archivo .ics descargado con alertas automáticas de 7 días y 1 día antes. Impórtalo en Google Calendar.'
    );
  };

  const handleSyncAllGoogleCalendar = async () => {
    if (!googleAccessToken) return;
    setSyncingGoogle(true);
    setNotifFeedback(null);
    const synced: string[] = [];
    for (const item of items) {
      if (item.nextReleaseDate && item.alertEnabled) {
        try {
          const ok = await pushEventToGoogleCalendarAPI(googleAccessToken, item);
          if (ok) synced.push(item.id);
        } catch {
          // continue
        }
      }
    }
    if (synced.length > 0) {
      onMarkGoogleSynced(synced);
      setNotifFeedback(
        `Se sincronizaron ${synced.length} estreno(s) con recordatorios de 7 días y 1 día en tu Google Calendar.`
      );
    } else {
      setNotifFeedback('No se pudieron crear eventos. Verifica que tu sesión de Google esté activa.');
    }
    setSyncingGoogle(false);
  };

  const urgencyBadge = (urgency: PreventiveAlert['urgency'], days: number) => {
    if (urgency === 'today')
      return {
        label: 'HOY',
        style: { backgroundColor: 'rgba(244,63,94,0.16)', borderColor: 'rgba(244,63,94,0.4)', color: '#e11d48' },
      };
    if (urgency === 'tomorrow')
      return {
        label: 'MAÑANA (24h)',
        style: { backgroundColor: 'rgba(244,63,94,0.16)', borderColor: 'rgba(244,63,94,0.4)', color: '#e11d48' },
      };
    if (urgency === 'soon_3d')
      return {
        label: `EN ${days} DÍAS`,
        style: { backgroundColor: 'rgba(245,158,11,0.16)', borderColor: 'rgba(245,158,11,0.4)', color: '#d97706' },
      };
    if (urgency === 'week_7d')
      return {
        label: `AVISO 1 SEMANA (${days}d)`,
        style: { backgroundColor: 'rgba(245,158,11,0.16)', borderColor: 'rgba(245,158,11,0.4)', color: '#d97706' },
      };
    return {
      label: `EN ${days} DÍAS`,
      style: { backgroundColor: 'rgba(6,182,212,0.16)', borderColor: 'rgba(6,182,212,0.4)', color: '#0891b2' },
    };
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="surface-elevated flex h-full w-full max-w-lg flex-col border-l shadow-2xl">
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
              <BellRing className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-main">
                Alertas Preventivas & Estrenos
              </h2>
              <p className="text-xs text-muted">
                Avisos 7 días antes, 1 día antes y el día del estreno
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-muted transition hover:text-main"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Controls Bar */}
        <div
          className="surface-subtle space-y-3 border-b px-5 py-3.5"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs text-sub">
              <Clock className="h-3.5 w-3.5 text-cyan-500" />
              <span>Simular fecha actual:</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={simulatedDate}
                onChange={(e) => onSimulatedDateChange(e.target.value)}
                className="surface-input rounded-lg border px-2.5 py-1 text-xs focus:outline-none"
              />
              {simulatedDate && (
                <button
                  onClick={() => onSimulatedDateChange('')}
                  className="surface-card rounded-lg border px-2 py-1 text-[11px] font-semibold text-sub hover:text-main"
                >
                  Hoy real
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleTestPush}
              className="btn-accent inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition"
            >
              <Bell className="h-3.5 w-3.5" />
              Probar notificación Push
            </button>

            <button
              onClick={handleDownloadICS}
              className="surface-card inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold text-main transition hover:brightness-95"
              title="Exportar calendario .ics para Google Calendar o Apple Calendar"
            >
              <Download className="h-3.5 w-3.5 text-cyan-500" />
              Exportar .ICS
            </button>

            {googleAccessToken && (
              <button
                onClick={handleSyncAllGoogleCalendar}
                disabled={syncingGoogle}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-500/25 disabled:opacity-50"
              >
                {syncingGoogle ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Calendar className="h-3.5 w-3.5" />
                )}
                Sincronizar todos a mi Google Calendar
              </button>
            )}
          </div>

          {notifFeedback && (
            <p className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs text-main">
              {notifFeedback}
            </p>
          )}
        </div>

        {/* Alerts List */}
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {alerts.length === 0 ? (
            <div className="surface-subtle rounded-2xl border border-dashed p-8 text-center">
              <Bell className="mx-auto mb-2 h-8 w-8 text-muted" />
              <p className="text-sm font-medium text-main">No hay estrenos próximos</p>
              <p className="mt-1 text-xs text-muted">
                Agrega una fecha de estreno a cualquier serie o pulsa “Actualizar estrenos” en el
                encabezado.
              </p>
            </div>
          ) : (
            alerts.map((alert) => {
              const badge = urgencyBadge(alert.urgency, alert.daysUntil);
              const media = items.find((i) => i.id === alert.mediaId);
              return (
                <div
                  key={alert.id}
                  className="surface-card rounded-2xl border p-4 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wide"
                      style={badge.style}
                    >
                      {badge.label}
                    </span>
                    <span className="text-xs text-muted">
                      {formatSpanishDate(alert.releaseDate)}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-sm font-bold text-main">
                    {alert.headline}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-sub">{alert.body}</p>

                  <div
                    className="mt-3 flex items-center justify-between gap-2 border-t pt-2.5"
                    style={{ borderColor: 'var(--border-soft)' }}
                  >
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: 'var(--accent-1)' }}
                    >
                      {alert.progressContext}
                    </span>
                    {media && (
                      <div className="flex items-center gap-2">
                        {media.googleCalendarSynced && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                            <Check className="h-3 w-3" /> En Calendar
                          </span>
                        )}
                        <a
                          href={buildGoogleCalendarUrl(media)}
                          target="_blank"
                          rel="noreferrer"
                          className="surface-subtle inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold text-main transition hover:brightness-95"
                        >
                          <CalendarPlus className="h-3.5 w-3.5 text-cyan-500" />
                          Google Calendar
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
