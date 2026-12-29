import type { AlertUrgency, MediaItem, PreventiveAlert } from '../types/media';

function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function getReferenceDate(simulatedDate?: string): Date {
  if (simulatedDate && /^\d{4}-\d{2}-\d{2}$/.test(simulatedDate)) {
    return parseLocalDate(simulatedDate);
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0, 0);
}

export function formatSpanishDate(isoDate: string): string {
  const d = parseLocalDate(isoDate);
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function computePreventiveAlerts(
  items: MediaItem[],
  simulatedDate?: string
): PreventiveAlert[] {
  const ref = getReferenceDate(simulatedDate);
  const alerts: PreventiveAlert[] = [];

  for (const item of items) {
    if (!item.alertEnabled || !item.nextReleaseDate) continue;
    const release = parseLocalDate(item.nextReleaseDate);
    const diffMs = release.getTime() - ref.getTime();
    const daysUntil = Math.round(diffMs / (1000 * 60 * 60 * 24));

    if (daysUntil < -1) continue; // already passed more than a day ago

    let urgency: AlertUrgency = 'upcoming';
    let headline = '';

    if (daysUntil <= 0) {
      urgency = 'today';
      headline = `¡Hoy se estrena ${item.title}!`;
    } else if (daysUntil === 1) {
      urgency = 'tomorrow';
      headline = `¡Mañana sale ${item.title}!`;
    } else if (daysUntil <= 3) {
      urgency = 'soon_3d';
      headline = `En ${daysUntil} días llega ${item.title}`;
    } else if (daysUntil <= 7) {
      urgency = 'week_7d';
      headline = `Aviso preventivo (en ${daysUntil} días): ${item.title}`;
    } else {
      urgency = 'upcoming';
      headline = `Próximo estreno (${formatSpanishDate(item.nextReleaseDate)}): ${item.title}`;
    }

    const label = item.nextReleaseLabel || 'Nuevo lanzamiento';
    const progressContext =
      item.currentEpisode > 0
        ? `Te quedaste en T${item.currentSeason} · Cap. ${item.currentEpisode}`
        : `Aún sin empezar (Temporada ${item.currentSeason})`;

    const body =
      daysUntil <= 1
        ? `Recuerda que ${daysUntil === 0 ? 'hoy' : 'mañana'} sale: ${label}. ${progressContext}.`
        : `Programado para el ${formatSpanishDate(item.nextReleaseDate)} (${label}). ${progressContext}.`;

    alerts.push({
      id: `alert-${item.id}-${item.nextReleaseDate}`,
      mediaId: item.id,
      title: item.title,
      posterUrl: item.posterUrl,
      mediaType: item.type,
      releaseDate: item.nextReleaseDate,
      releaseLabel: label,
      daysUntil,
      urgency,
      headline,
      body,
      progressContext,
    });
  }

  return alerts.sort((a, b) => a.daysUntil - b.daysUntil);
}

export async function requestBrowserNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  return Notification.requestPermission();
}

export function triggerBrowserNotification(title: string, body: string): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;
  try {
    new Notification(title, {
      body,
      icon: '/icon.svg',
      badge: '/icon.svg',
    });
    return true;
  } catch {
    return false;
  }
}

export function buildGoogleCalendarUrl(item: MediaItem): string {
  if (!item.nextReleaseDate) return 'https://calendar.google.com/calendar/r';
  const ymd = item.nextReleaseDate.replace(/-/g, '');
  const nextDayDate = parseLocalDate(item.nextReleaseDate);
  nextDayDate.setDate(nextDayDate.getDate() + 1);
  const nextYmd = nextDayDate.toISOString().slice(0, 10).replace(/-/g, '');

  const label = item.nextReleaseLabel || 'Nuevo estreno';
  const progress =
    item.currentEpisode > 0
      ? `Te quedaste en Temporada ${item.currentSeason}, Capítulo ${item.currentEpisode}.`
      : 'Pendiente por comenzar.';

  const details = `${label}\n${progress}\n${item.notes ? `Nota: ${item.notes}\n` : ''}\nGestionado por Mis Notas.`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `🎬 Estreno: ${item.title} (${label})`,
    dates: `${ymd}/${nextYmd}`,
    details,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function exportAlertsToICS(items: MediaItem[]): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mis Notas//Estrenos Anime & Series//ES',
    'X-WR-CALNAME:Mis Notas - Estrenos',
  ];

  for (const item of items) {
    if (!item.nextReleaseDate) continue;
    const ymd = item.nextReleaseDate.replace(/-/g, '');
    const nextDay = parseLocalDate(item.nextReleaseDate);
    nextDay.setDate(nextDay.getDate() + 1);
    const nextYmd = nextDay.toISOString().slice(0, 10).replace(/-/g, '');
    const label = item.nextReleaseLabel || 'Nuevo estreno';
    const progress =
      item.currentEpisode > 0
        ? `Te quedaste en T${item.currentSeason} E${item.currentEpisode}.`
        : 'Listo para empezar.';

    lines.push(
      'BEGIN:VEVENT',
      `UID:mis-notas-${item.id}-${ymd}@misnotas.app`,
      `DTSTART;VALUE=DATE:${ymd}`,
      `DTEND;VALUE=DATE:${nextYmd}`,
      `SUMMARY:Estreno: ${item.title} - ${label}`,
      `DESCRIPTION:${progress} ${item.notes || ''}`.replace(/\n/g, ' '),
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:Falta 1 semana para ${item.title} (${label})`,
      'TRIGGER:-P7D',
      'END:VALARM',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:Mañana se estrena ${item.title} (${label}). ${progress}`,
      'TRIGGER:-P1D',
      'END:VALARM',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export async function pushEventToGoogleCalendarAPI(
  accessToken: string,
  item: MediaItem
): Promise<boolean> {
  if (!accessToken || !item.nextReleaseDate) return false;
  const nextDay = parseLocalDate(item.nextReleaseDate);
  nextDay.setDate(nextDay.getDate() + 1);
  const endDate = nextDay.toISOString().slice(0, 10);

  const label = item.nextReleaseLabel || 'Nuevo estreno';
  const progress =
    item.currentEpisode > 0
      ? `Te quedaste en Temporada ${item.currentSeason}, Capítulo ${item.currentEpisode}.`
      : 'Pendiente por comenzar.';

  const res = await fetch(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        summary: `🎬 Estreno: ${item.title} (${label})`,
        description: `${progress}\n${item.notes || ''}\n\nSincronizado desde Mis Notas.`,
        start: { date: item.nextReleaseDate },
        end: { date: endDate },
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'popup', minutes: 60 * 24 * 7 }, // 7 días antes
            { method: 'popup', minutes: 60 * 24 },     // 1 día antes
            { method: 'popup', minutes: 60 * 3 },      // 3 horas antes
          ],
        },
      }),
    }
  );
  return res.ok;
}
