import { useEffect, useState } from 'react';
import { Loader2, Search, Trash2, X } from 'lucide-react';
import { CATEGORY_LIST, type MediaItem, type MediaStatus, type MediaType } from '../types/media';
import { searchCatalogOnline, type EnrichedMetadata } from '../services/metadataService';

interface MediaModalProps {
  open: boolean;
  initialItem: MediaItem | null;
  defaultStatus: MediaStatus;
  tmdbApiKey: string;
  onClose: () => void;
  onSave: (item: MediaItem) => void;
  onDelete?: (id: string) => void;
}

export function MediaModal({
  open,
  initialItem,
  defaultStatus,
  tmdbApiKey,
  onClose,
  onSave,
  onDelete,
}: MediaModalProps) {
  const [title, setTitle] = useState('');
  const [spanishTitle, setSpanishTitle] = useState('');
  const [type, setType] = useState<MediaType>('anime');
  const [status, setStatus] = useState<MediaStatus>(defaultStatus);
  const [currentSeason, setCurrentSeason] = useState(1);
  const [currentEpisode, setCurrentEpisode] = useState(0);
  const [totalSeasons, setTotalSeasons] = useState<string>('');
  const [totalEpisodes, setTotalEpisodes] = useState<string>('');
  const [posterUrl, setPosterUrl] = useState('');
  const [nextReleaseDate, setNextReleaseDate] = useState('');
  const [nextReleaseLabel, setNextReleaseLabel] = useState('');
  const [notes, setNotes] = useState('');
  const [rating, setRating] = useState<number>(0);
  const [alertEnabled, setAlertEnabled] = useState(true);

  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<EnrichedMetadata[]>([]);

  useEffect(() => {
    if (!open) return;
    if (initialItem) {
      setTitle(initialItem.title);
      setSpanishTitle(initialItem.spanishTitle || '');
      setType(initialItem.type);
      setStatus(initialItem.status);
      setCurrentSeason(initialItem.currentSeason);
      setCurrentEpisode(initialItem.currentEpisode);
      setTotalSeasons(initialItem.totalSeasons ? String(initialItem.totalSeasons) : '');
      setTotalEpisodes(initialItem.totalEpisodes ? String(initialItem.totalEpisodes) : '');
      setPosterUrl(initialItem.posterUrl || '');
      setNextReleaseDate(initialItem.nextReleaseDate || '');
      setNextReleaseLabel(initialItem.nextReleaseLabel || '');
      setNotes(initialItem.notes || '');
      setRating(initialItem.rating || 0);
      setAlertEnabled(initialItem.alertEnabled);
    } else {
      setTitle('');
      setSpanishTitle('');
      setType('anime');
      setStatus(defaultStatus);
      setCurrentSeason(1);
      setCurrentEpisode(0);
      setTotalSeasons('');
      setTotalEpisodes('');
      setPosterUrl('');
      setNextReleaseDate('');
      setNextReleaseLabel('');
      setNotes('');
      setRating(0);
      setAlertEnabled(true);
    }
    setResults([]);
  }, [open, initialItem, defaultStatus]);

  if (!open) return null;

  const handleOnlineLookup = async () => {
    if (!title.trim()) return;
    setSearching(true);
    const list = await searchCatalogOnline(title, tmdbApiKey);
    setResults(list.slice(0, 6));
    setSearching(false);
  };

  const applyOnlineResult = (meta: EnrichedMetadata) => {
    setTitle(meta.title);
    if (meta.spanishTitle) setSpanishTitle(meta.spanishTitle);
    setType(meta.type);
    if (meta.posterUrl) setPosterUrl(meta.posterUrl);
    if (meta.totalSeasons) setTotalSeasons(String(meta.totalSeasons));
    if (meta.totalEpisodes) setTotalEpisodes(String(meta.totalEpisodes));
    if (meta.nextReleaseDate) setNextReleaseDate(meta.nextReleaseDate);
    if (meta.nextReleaseLabel) setNextReleaseLabel(meta.nextReleaseLabel);
    setResults([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const now = new Date().toISOString();
    const item: MediaItem = {
      id: initialItem?.id || `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim(),
      spanishTitle: spanishTitle.trim() || undefined,
      type,
      status,
      currentSeason: Math.max(1, Number(currentSeason) || 1),
      currentEpisode: Math.max(0, Number(currentEpisode) || 0),
      totalSeasons: totalSeasons ? Number(totalSeasons) : undefined,
      totalEpisodes: totalEpisodes ? Number(totalEpisodes) : undefined,
      posterUrl: posterUrl.trim() || undefined,
      accentColor: initialItem?.accentColor || (type === 'anime' ? '#8b5cf6' : '#06b6d4'),
      genres: initialItem?.genres,
      nextReleaseDate: nextReleaseDate || undefined,
      nextReleaseLabel: nextReleaseLabel.trim() || undefined,
      notes: notes.trim() || undefined,
      rating: rating > 0 ? rating : undefined,
      alertEnabled,
      source: initialItem?.source || 'manual',
      googleCalendarSynced: initialItem?.googleCalendarSynced,
      createdAt: initialItem?.createdAt || now,
      updatedAt: now,
    };
    onSave(item);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="surface-elevated max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border shadow-2xl">
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <h2 className="font-display text-lg font-bold text-main">
            {initialItem ? 'Editar nota' : 'Agregar Anime o Serie'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-muted hover:text-main"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {/* Title + Live Search */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-sub">
              Título (busca portada y fecha real automáticamente)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Demon Slayer, Stranger Things..."
                className="surface-input flex-1 rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={handleOnlineLookup}
                disabled={searching || !title.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-600 transition hover:bg-cyan-500/25 disabled:opacity-50"
              >
                {searching ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                Buscar
              </button>
            </div>

            {results.length > 0 && (
              <div className="surface-subtle mt-2 grid grid-cols-1 gap-1.5 rounded-2xl border p-2 sm:grid-cols-2">
                {results.map((r, i) => (
                  <button
                    key={`${r.title}-${i}`}
                    type="button"
                    onClick={() => applyOnlineResult(r)}
                    className="surface-card flex items-center gap-2.5 rounded-xl border p-1.5 text-left transition"
                  >
                    {r.posterUrl ? (
                      <img
                        src={r.posterUrl}
                        alt={r.title}
                        className="h-12 w-9 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="h-12 w-9 rounded-lg bg-slate-500/20" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-bold text-main">{r.title}</div>
                      <div className="text-[10px] uppercase text-muted">
                        {r.type} · {r.source}
                        {r.nextReleaseDate ? ` · Estreno ${r.nextReleaseDate}` : ''}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-sub">Tipo</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as MediaType)}
                className="surface-input w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none"
              >
                <option value="anime">Anime</option>
                <option value="series">Serie</option>
                <option value="movie">Película / Video</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-sub">
                Renglón / Categoría
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MediaStatus)}
                className="surface-input w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none"
              >
                {CATEGORY_LIST.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-sub">Temporada</label>
              <input
                type="number"
                min={1}
                value={currentSeason}
                onChange={(e) => setCurrentSeason(Number(e.target.value))}
                className="surface-input w-full rounded-xl border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-sub">Capítulo</label>
              <input
                type="number"
                min={0}
                value={currentEpisode}
                onChange={(e) => setCurrentEpisode(Number(e.target.value))}
                className="surface-input w-full rounded-xl border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-sub">Total caps</label>
              <input
                type="number"
                min={1}
                value={totalEpisodes}
                onChange={(e) => setTotalEpisodes(e.target.value)}
                placeholder="Ej. 24"
                className="surface-input w-full rounded-xl border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-sub">Nota (1-5)</label>
              <input
                type="number"
                min={0}
                max={5}
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="surface-input w-full rounded-xl border px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Next Release / Preventive Alerts */}
          <div className="space-y-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-600">
                Fecha de próximo estreno y alerta preventiva
              </span>
              <label className="flex items-center gap-2 text-xs text-sub">
                <input
                  type="checkbox"
                  checked={alertEnabled}
                  onChange={(e) => setAlertEnabled(e.target.checked)}
                  className="accent-violet-600"
                />
                Avisar antes
              </label>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="date"
                value={nextReleaseDate}
                onChange={(e) => setNextReleaseDate(e.target.value)}
                className="surface-input rounded-xl border px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={nextReleaseLabel}
                onChange={(e) => setNextReleaseLabel(e.target.value)}
                placeholder="Ej. Temporada 3 · 5 capítulos"
                className="surface-input rounded-xl border px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-sub">
              Nota personal (voz o texto)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. Me faltó ver la última temporada..."
              className="surface-input w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            {initialItem && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(initialItem.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-500/20"
              >
                <Trash2 className="h-4 w-4" />
                Eliminar
              </button>
            ) : (
              <div />
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="surface-subtle rounded-xl border px-4 py-2 text-xs font-semibold text-sub hover:text-main"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-accent rounded-xl px-5 py-2 text-xs font-bold shadow"
              >
                Guardar nota
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
