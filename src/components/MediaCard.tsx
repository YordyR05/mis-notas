import { useState } from 'react';
import {
  Bell,
  CalendarPlus,
  CheckCircle2,
  Edit3,
  Film,
  Play,
  Plus,
  Sparkles,
  Star,
  Tv,
} from 'lucide-react';
import type { MediaItem, MediaStatus } from '../types/media';
import { buildGoogleCalendarUrl, formatSpanishDate, getReferenceDate } from '../services/alertsService';

interface MediaCardProps {
  item: MediaItem;
  compact?: boolean;
  simulatedDate?: string;
  onIncrementEpisode: (id: string) => void;
  onChangeStatus: (id: string, status: MediaStatus) => void;
  onEdit: (item: MediaItem) => void;
}

function getDaysUntil(isoDate: string, simulatedDate?: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  const target = new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
  const ref = getReferenceDate(simulatedDate);
  return Math.round((target.getTime() - ref.getTime()) / (1000 * 60 * 60 * 24));
}

export function MediaCard({
  item,
  compact = false,
  simulatedDate,
  onIncrementEpisode,
  onChangeStatus,
  onEdit,
}: MediaCardProps) {
  const [imgError, setImgError] = useState(false);

  const progressPct =
    item.totalEpisodes && item.totalEpisodes > 0
      ? Math.min(100, Math.round((item.currentEpisode / item.totalEpisodes) * 100))
      : item.status === 'completed'
        ? 100
        : item.currentEpisode > 0
          ? 45
          : 0;

  const daysUntil = item.nextReleaseDate
    ? getDaysUntil(item.nextReleaseDate, simulatedDate)
    : null;

  const releasePillText =
    daysUntil === null
      ? null
      : daysUntil <= 0
        ? '¡Hoy se estrena!'
        : daysUntil === 1
          ? '¡Sale mañana!'
          : daysUntil <= 7
            ? `En ${daysUntil} días`
            : formatSpanishDate(item.nextReleaseDate!);

  const releaseTone =
    daysUntil !== null && daysUntil <= 1
      ? { bg: 'rgba(244, 63, 94, 0.14)', border: 'rgba(244, 63, 94, 0.38)', color: '#e11d48' }
      : daysUntil !== null && daysUntil <= 7
        ? { bg: 'rgba(245, 158, 11, 0.16)', border: 'rgba(245, 158, 11, 0.42)', color: '#d97706' }
        : { bg: 'rgba(6, 182, 212, 0.14)', border: 'rgba(6, 182, 212, 0.36)', color: '#0891b2' };

  const TypeIcon = item.type === 'anime' ? Sparkles : item.type === 'movie' ? Film : Tv;
  const typeLabel = item.type === 'anime' ? 'Anime' : item.type === 'movie' ? 'Película' : 'Serie';

  if (compact) {
    return (
      <div className="surface-card group flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="relative h-12 w-9 shrink-0 overflow-hidden rounded-lg border border-black/10 bg-slate-200">
            {item.posterUrl && !imgError ? (
              <img
                src={item.posterUrl}
                alt={item.title}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className="flex h-full w-full items-center justify-center text-xs font-bold text-white"
                style={{
                  background: `linear-gradient(135deg, ${item.accentColor || '#6366f1'}, #334155)`,
                }}
              >
                {item.title.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h4 className="truncate font-display text-sm font-semibold text-main">
                {item.title}
              </h4>
              <span className="surface-subtle inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold text-sub">
                <TypeIcon className="h-2.5 w-2.5" />
                {typeLabel}
              </span>
            </div>
            <p className="truncate text-xs text-muted">
              {item.notes ||
                (item.spanishTitle && item.spanishTitle !== item.title
                  ? item.spanishTitle
                  : 'Sin notas adicionales')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="surface-subtle rounded-lg border px-2.5 py-1 text-xs font-semibold text-main">
            T{item.currentSeason} · Cap {item.currentEpisode}
            {item.totalEpisodes ? `/${item.totalEpisodes}` : ''}
          </span>

          {releasePillText && (
            <span
              className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold"
              style={{
                backgroundColor: releaseTone.bg,
                borderColor: releaseTone.border,
                color: releaseTone.color,
              }}
            >
              <Bell className="h-3 w-3" />
              {releasePillText}
            </span>
          )}

          {item.status !== 'completed' && (
            <button
              onClick={() => onIncrementEpisode(item.id)}
              className="btn-accent inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition"
              title="Sumar 1 capítulo visto"
            >
              <Plus className="h-3.5 w-3.5" />1
            </button>
          )}

          <button
            onClick={() => onEdit(item)}
            className="surface-subtle rounded-lg border p-1.5 text-muted transition hover:text-main"
            title="Editar nota"
          >
            <Edit3 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <article className="surface-card group relative flex flex-col overflow-hidden rounded-2xl border transition duration-200 hover:-translate-y-0.5">
      {/* Top Poster & Badges */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-800">
        {item.posterUrl && !imgError ? (
          <img
            src={item.posterUrl}
            alt={item.title}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className="flex h-full w-full flex-col items-center justify-center p-4 text-center"
            style={{
              background: `linear-gradient(135deg, ${item.accentColor || '#6366f1'}, #1e293b 90%)`,
            }}
          >
            <TypeIcon className="mb-2 h-8 w-8 text-white/85" />
            <span className="font-display text-base font-bold text-white line-clamp-2">
              {item.title}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />

        {/* Type pill */}
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-slate-950/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            <TypeIcon className="h-3 w-3 text-cyan-300" />
            {typeLabel}
          </span>
          {item.rating && item.rating > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/40 bg-slate-950/65 px-2 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur-md">
              <Star className="h-3 w-3 fill-amber-300" />
              {item.rating}
            </span>
          )}
        </div>

        {/* Edit button */}
        <button
          onClick={() => onEdit(item)}
          className="absolute right-3 top-3 rounded-full border border-white/25 bg-slate-950/65 p-2 text-white backdrop-blur-md transition hover:bg-slate-900"
          title="Editar detalles y alertas"
        >
          <Edit3 className="h-3.5 w-3.5" />
        </button>

        {/* Title overlay at bottom of poster */}
        <div className="absolute bottom-2.5 left-3 right-3">
          <h4 className="font-display text-base font-bold leading-tight text-white drop-shadow line-clamp-1">
            {item.title}
          </h4>
          {item.spanishTitle && item.spanishTitle.toLowerCase() !== item.title.toLowerCase() && (
            <p className="text-[11px] font-medium text-slate-200/90 line-clamp-1">
              {item.spanishTitle}
            </p>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
        <div className="space-y-2.5">
          {/* Progress row */}
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-main">
              {item.status === 'pending' && item.currentEpisode === 0
                ? 'Sin empezar'
                : `Temporada ${item.currentSeason} · Cap. ${item.currentEpisode}`}
            </span>
            {item.totalEpisodes ? (
              <span className="text-muted">{item.totalEpisodes} caps</span>
            ) : item.totalSeasons ? (
              <span className="text-muted">{item.totalSeasons} temps</span>
            ) : null}
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-500/20">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progressPct}%`,
                background:
                  item.status === 'completed'
                    ? 'linear-gradient(90deg, #10b981, #34d399)'
                    : 'linear-gradient(90deg, var(--accent-1), var(--accent-2))',
              }}
            />
          </div>

          {/* Upcoming release alert banner */}
          {releasePillText && (
            <div
              className="flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-xs"
              style={{
                backgroundColor: releaseTone.bg,
                borderColor: releaseTone.border,
                color: releaseTone.color,
              }}
            >
              <div className="flex min-w-0 items-center gap-1.5">
                <Bell className="h-3.5 w-3.5 shrink-0" />
                <div className="min-w-0">
                  <div className="font-bold leading-tight">{releasePillText}</div>
                  {item.nextReleaseLabel && (
                    <div className="truncate text-[11px] opacity-90">{item.nextReleaseLabel}</div>
                  )}
                </div>
              </div>
              <a
                href={buildGoogleCalendarUrl(item)}
                target="_blank"
                rel="noreferrer"
                className="shrink-0 rounded-lg bg-black/10 p-1.5 transition hover:bg-black/20"
                title="Añadir recordatorio a Google Calendar"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
              </a>
            </div>
          )}

          {/* Notes */}
          {item.notes && (
            <p className="surface-subtle rounded-xl border px-2.5 py-2 text-xs leading-relaxed text-sub line-clamp-2">
              “{item.notes}”
            </p>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-2 pt-1">
          {item.status === 'pending' ? (
            <button
              onClick={() => onChangeStatus(item.id, 'in_progress')}
              className="btn-accent flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Empezar a ver
            </button>
          ) : item.status === 'completed' ? (
            <div className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-600">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Completado
            </div>
          ) : (
            <>
              <button
                onClick={() => onIncrementEpisode(item.id)}
                className="btn-accent flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition"
              >
                <Plus className="h-3.5 w-3.5" />
                +1 Capítulo
              </button>
              <button
                onClick={() => onChangeStatus(item.id, 'completed')}
                className="rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-2 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-500/25"
                title="Marcar como visto completo"
              >
                <CheckCircle2 className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
