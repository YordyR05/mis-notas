export type MediaType = 'anime' | 'series' | 'movie';

export type MediaStatus =
  | 'in_progress'
  | 'waiting_season'
  | 'waiting_episodes'
  | 'pending'
  | 'completed';

export interface MediaItem {
  id: string;
  title: string;
  spanishTitle?: string;
  type: MediaType;
  status: MediaStatus;
  posterUrl?: string;
  accentColor?: string;
  genres?: string[];
  currentSeason: number;
  currentEpisode: number;
  totalSeasons?: number;
  totalEpisodes?: number;
  nextReleaseDate?: string; // YYYY-MM-DD
  nextReleaseLabel?: string; // e.g. "Temporada 3 · 5 capítulos" or "Episodio 14"
  nextReleaseCount?: number;
  notes?: string;
  rating?: number; // 1-5
  source?: 'anilist' | 'tvmaze' | 'tmdb' | 'manual';
  externalId?: string;
  airingStatus?: string;
  alertEnabled: boolean;
  googleCalendarSynced?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryMeta {
  id: MediaStatus;
  label: string;
  shortLabel: string;
  description: string;
  accentHex: string;
  badgeClass: string;
  borderClass: string;
  glowClass: string;
}

export const CATEGORY_LIST: CategoryMeta[] = [
  {
    id: 'in_progress',
    label: 'En progreso e inconclusos',
    shortLabel: 'En progreso',
    description: 'Series y animes que estás viendo o dejaste a medias',
    accentHex: '#8b5cf6',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    borderClass: 'border-violet-500/30',
    glowClass: 'from-violet-500/15 via-transparent to-transparent',
  },
  {
    id: 'waiting_episodes',
    label: 'Esperando nuevos capítulos',
    shortLabel: 'Nuevos caps',
    description: 'En emisión semanal o con capítulos anunciados próximamente',
    accentHex: '#06b6d4',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    borderClass: 'border-cyan-500/30',
    glowClass: 'from-cyan-500/15 via-transparent to-transparent',
  },
  {
    id: 'waiting_season',
    label: 'Esperando nueva temporada',
    shortLabel: 'Nueva temp.',
    description: 'Al día por ahora, pendientes de anuncio o fecha de estreno',
    accentHex: '#f59e0b',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    borderClass: 'border-amber-500/30',
    glowClass: 'from-amber-500/15 via-transparent to-transparent',
  },
  {
    id: 'pending',
    label: 'Pendientes por ver',
    shortLabel: 'Pendientes',
    description: 'Tu lista de espera para empezar cuando quieras',
    accentHex: '#ec4899',
    badgeClass: 'bg-pink-500/15 text-pink-300 border-pink-500/30',
    borderClass: 'border-pink-500/30',
    glowClass: 'from-pink-500/15 via-transparent to-transparent',
  },
  {
    id: 'completed',
    label: 'Vistos completos',
    shortLabel: 'Completos',
    description: 'Obras que ya terminaste de principio a fin',
    accentHex: '#10b981',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    borderClass: 'border-emerald-500/30',
    glowClass: 'from-emerald-500/15 via-transparent to-transparent',
  },
];

export interface VoiceParsedAction {
  action: 'upsert' | 'delete' | 'query';
  title: string;
  spanishTitle?: string;
  type?: MediaType;
  status?: MediaStatus;
  currentSeason?: number;
  currentEpisode?: number;
  notes?: string;
  nextReleaseDate?: string;
  nextReleaseLabel?: string;
  rating?: number;
  reason?: string;
}

export interface VoiceAnalysisResult {
  transcript: string;
  engine: 'gemini' | 'local-nlp';
  summary: string;
  actions: VoiceParsedAction[];
  queryAnswer?: string;
}

export interface AppliedChange {
  id: string;
  kind: 'added' | 'updated' | 'moved' | 'removed';
  item: MediaItem;
  previousStatus?: MediaStatus;
  detail: string;
}

export type AlertUrgency = 'today' | 'tomorrow' | 'soon_3d' | 'week_7d' | 'upcoming';

export interface PreventiveAlert {
  id: string;
  mediaId: string;
  title: string;
  posterUrl?: string;
  mediaType: MediaType;
  releaseDate: string;
  releaseLabel: string;
  daysUntil: number;
  urgency: AlertUrgency;
  headline: string;
  body: string;
  progressContext: string;
}

export interface GoogleUserProfile {
  name: string;
  email: string;
  picture?: string;
}

export type ThemeMode = string;
export type AccentTheme = string;

export interface AppSettings {
  geminiApiKey: string;
  tmdbApiKey: string;
  googleClientId: string;
  googleUser: GoogleUserProfile | null;
  googleAccessToken: string | null;
  notificationsEnabled: boolean;
  preventiveDays: number[];
  simulatedDate: string; // '' means real today
  themeMode: ThemeMode;
  customBgHex?: string;
  accentTheme: AccentTheme;
  customAccentHex?: string;
}
