import {
  Bell,
  Download,
  LayoutGrid,
  List,
  Mic,
  NotebookPen,
  Plus,
  RefreshCw,
  Search,
  Settings,
} from 'lucide-react';
import type { GoogleUserProfile, MediaType } from '../types/media';
import { ThemePopover } from './ThemePopover';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  typeFilter: 'all' | MediaType;
  onTypeFilterChange: (t: 'all' | MediaType) => void;
  compactView: boolean;
  onToggleCompact: () => void;
  urgentAlertCount: number;
  totalAlertCount: number;
  isSyncingReleases: boolean;
  onSyncReleases: () => void;
  onOpenAlerts: () => void;
  onOpenAdd: () => void;
  onOpenSettings: () => void;
  googleUser: GoogleUserProfile | null;
  themeMode: string;
  customBgHex?: string;
  accentTheme: string;
  customAccentHex?: string;
  onChangeTheme: (mode: string, customHex?: string) => void;
  onChangeAccent: (accent: string, customHex?: string) => void;
  isListening: boolean;
  onTriggerVoice: () => void;
  isAppInstalled: boolean;
  onInstallClick: () => void;
}

export function Header({
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  compactView,
  onToggleCompact,
  urgentAlertCount,
  totalAlertCount,
  isSyncingReleases,
  onSyncReleases,
  onOpenAlerts,
  onOpenAdd,
  onOpenSettings,
  googleUser,
  themeMode,
  customBgHex,
  accentTheme,
  customAccentHex,
  onChangeTheme,
  onChangeAccent,
  isListening,
  onTriggerVoice,
  isAppInstalled,
  onInstallClick,
}: HeaderProps) {
  return (
    <header className="surface-header sticky top-0 z-30 border-b backdrop-blur-xl transition-colors">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Brand — Strictly "Mis Notas" with Notebook icon */}
          <div className="flex items-center gap-3">
            <div className="btn-accent flex h-10 w-10 items-center justify-center rounded-2xl shadow-md">
              <NotebookPen className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight text-main leading-tight">
                Mis Notas
              </h1>
              <p className="text-xs text-muted">
                Organizador inteligente con dictado por voz y alertas
              </p>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <ThemePopover
              themeMode={themeMode}
              customBgHex={customBgHex}
              accentTheme={accentTheme}
              customAccentHex={customAccentHex}
              onChangeTheme={onChangeTheme}
              onChangeAccent={onChangeAccent}
            />

            <button
              onClick={onSyncReleases}
              disabled={isSyncingReleases}
              className="surface-subtle inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold text-main transition hover:brightness-95 disabled:opacity-60"
              title="Consultar fechas y portadas en tiempo real"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 icon-accent ${isSyncingReleases ? 'animate-spin' : ''}`}
              />
              <span className="hidden md:inline">
                {isSyncingReleases ? 'Sincronizando...' : 'Actualizar estrenos'}
              </span>
            </button>

            <button
              onClick={onOpenAlerts}
              className="surface-subtle relative inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold text-main transition hover:brightness-95"
              title="Centro de notificaciones preventivas"
            >
              <Bell className="h-4 w-4 icon-accent" />
              <span className="hidden sm:inline">Alertas</span>
              {totalAlertCount > 0 && (
                <span
                  className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
                    urgentAlertCount > 0
                      ? 'bg-rose-500 text-white'
                      : 'bg-amber-500/20 text-amber-700'
                  }`}
                >
                  {totalAlertCount}
                </span>
              )}
            </button>

            <button
              onClick={onTriggerVoice}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-md transition ${
                isListening ? 'animate-mic-glow bg-rose-600' : 'btn-accent'
              }`}
              title="Activar micrófono asistente IA"
            >
              <Mic className="h-4 w-4" />
              <span>{isListening ? 'Escuchando' : 'Dictar voz'}</span>
            </button>

            <button
              onClick={onOpenAdd}
              className="surface-subtle inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold text-main transition hover:brightness-95"
            >
              <Plus className="h-4 w-4 icon-accent" />
              <span className="hidden sm:inline">Manual</span>
            </button>

            <button
              onClick={onOpenSettings}
              className="surface-subtle inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold text-main transition hover:brightness-95"
              title="Cuenta de Google, Gemini AI y Preferencias"
            >
              {googleUser ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="hidden lg:inline max-w-[110px] truncate">{googleUser.name}</span>
                </>
              ) : (
                <span className="hidden lg:inline text-sub">Google & IA</span>
              )}
              <Settings className="h-4 w-4 icon-accent" />
            </button>

            <button
              type="button"
              onClick={onInstallClick}
              className="btn-accent inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold shadow-md transition"
              title="Instalar Mis Notas en este dispositivo"
            >
              <Download className="h-4 w-4" />
              <span>{isAppInstalled ? 'Instalada' : 'Descargar'}</span>
            </button>
          </div>
        </div>

        {/* Search + Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 icon-accent" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar en tus notas por título, nota o género..."
              className="surface-input w-full rounded-xl border py-2 pl-10 pr-4 text-sm focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="surface-subtle flex rounded-xl border p-1">
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'anime', label: 'Anime' },
                  { id: 'series', label: 'Series' },
                  { id: 'movie', label: 'Pelis' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => onTypeFilterChange(tab.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    typeFilter === tab.id
                      ? 'btn-accent shadow-sm'
                      : 'text-muted hover:text-main'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              onClick={onToggleCompact}
              className="surface-subtle inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold text-sub transition hover:text-main"
              title="Cambiar entre tarjetas visuales y vista de notas compacta"
            >
              {compactView ? (
                <LayoutGrid className="h-4 w-4 icon-accent" />
              ) : (
                <List className="h-4 w-4 icon-accent" />
              )}
              <span className="hidden sm:inline">{compactView ? 'Tarjetas' : 'Lista'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
