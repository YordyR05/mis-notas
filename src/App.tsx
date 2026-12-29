import { useEffect, useMemo, useState } from 'react';
import { BellRing, CalendarPlus, ChevronRight, Sparkles } from 'lucide-react';
import {
  CATEGORY_LIST,
  type AppliedChange,
  type AppSettings,
  type MediaItem,
  type MediaStatus,
  type MediaType,
} from './types/media';
import { INITIAL_CATALOG } from './data/initialCatalog';
import { enrichMediaTitle } from './services/metadataService';
import { analyzeVoiceNote } from './services/voiceAiService';
import { buildGoogleCalendarUrl, computePreventiveAlerts } from './services/alertsService';
import { applyThemeToDocument } from './services/themeService';
import { Header } from './components/Header';
import { CategoryRow } from './components/CategoryRow';
import { VoiceAssistantDock } from './components/VoiceAssistantDock';
import { AlertsDrawer } from './components/AlertsDrawer';
import { MediaModal } from './components/MediaModal';
import { SettingsModal } from './components/SettingsModal';
import { InstallModal } from './components/InstallModal';

const STORAGE_ITEMS_KEY = 'kiroku_voice_items_v1';
const STORAGE_SETTINGS_KEY = 'kiroku_voice_settings_v2';

const DEFAULT_SETTINGS: AppSettings = {
  geminiApiKey: '',
  tmdbApiKey: '',
  googleClientId: '',
  googleUser: null,
  googleAccessToken: null,
  notificationsEnabled: true,
  preventiveDays: [7, 3, 1, 0],
  simulatedDate: '',
  themeMode: 'light',
  accentTheme: 'violet',
};

function loadItems(): MediaItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_ITEMS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return INITIAL_CATALOG;
}

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return DEFAULT_SETTINGS;
}

export default function App() {
  const [items, setItems] = useState<MediaItem[]>(loadItems);
  const [previousSnapshot, setPreviousSnapshot] = useState<MediaItem[] | null>(null);
  const [settings, setSettings] = useState<AppSettings>(loadSettings);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | MediaType>('all');
  const [compactView, setCompactView] = useState(false);

  const [alertsOpen, setAlertsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<any>(null);
  const [isAppInstalled, setIsAppInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as any).standalone)
    );
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [defaultModalStatus, setDefaultModalStatus] = useState<MediaStatus>('pending');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceTriggerCount, setVoiceTriggerCount] = useState(0);
  const [isSyncingReleases, setIsSyncingReleases] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const [lastSummary, setLastSummary] = useState<string | null>(null);
  const [lastQueryAnswer, setLastQueryAnswer] = useState<string | null>(null);
  const [lastEngine, setLastEngine] = useState<'gemini' | 'local-nlp' | null>(null);
  const [lastChanges, setLastChanges] = useState<AppliedChange[]>([]);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const handleAppInstalled = () => {
      setIsAppInstalled(true);
      setDeferredInstallPrompt(null);
      setInstallModalOpen(false);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        const choice = await deferredInstallPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          setDeferredInstallPrompt(null);
        }
      } catch {
        // ignore
      }
      return;
    }
    setInstallModalOpen(true);
  };

  useEffect(() => {
    applyThemeToDocument({
      themeMode: settings.themeMode,
      customBgHex: settings.customBgHex,
      accentTheme: settings.accentTheme,
      customAccentHex: settings.customAccentHex,
    });
  }, [
    settings.themeMode,
    settings.customBgHex,
    settings.accentTheme,
    settings.customAccentHex,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  const preventiveAlerts = useMemo(
    () => computePreventiveAlerts(items, settings.simulatedDate),
    [items, settings.simulatedDate]
  );

  const urgentAlerts = useMemo(
    () => preventiveAlerts.filter((a) => a.daysUntil <= 7),
    [preventiveAlerts]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.spanishTitle && item.spanishTitle.toLowerCase().includes(q)) ||
        (item.notes && item.notes.toLowerCase().includes(q)) ||
        (item.genres && item.genres.some((g) => g.toLowerCase().includes(q)))
      );
    });
  }, [items, searchQuery, typeFilter]);

  const handleIncrementEpisode = (id: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextEp = item.currentEpisode + 1;
        const reachedEnd =
          item.totalEpisodes && nextEp >= item.totalEpisodes && item.status === 'in_progress';
        return {
          ...item,
          currentEpisode: nextEp,
          status: reachedEnd ? 'completed' : item.status,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const handleChangeStatus = (id: string, status: MediaStatus) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              currentEpisode:
                status === 'in_progress' && item.currentEpisode === 0 ? 1 : item.currentEpisode,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
  };

  const handleSaveModal = (saved: MediaItem) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [saved, ...prev];
    });
  };

  const handleDeleteItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleVoiceTranscript = async (transcript: string) => {
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeVoiceNote(transcript, items, settings.geminiApiKey);
      setLastEngine(analysis.engine);
      setLastSummary(analysis.summary);
      setLastQueryAnswer(analysis.queryAnswer || null);

      if (analysis.actions.length === 0) {
        setLastChanges([]);
        return;
      }

      setPreviousSnapshot(items);
      let working = [...items];
      const applied: AppliedChange[] = [];

      for (const act of analysis.actions) {
        const existingIdx = working.findIndex(
          (i) =>
            i.title.toLowerCase() === act.title.toLowerCase() ||
            (i.spanishTitle &&
              act.spanishTitle &&
              i.spanishTitle.toLowerCase() === act.spanishTitle.toLowerCase()) ||
            i.title.toLowerCase().includes(act.title.toLowerCase())
        );

        if (act.action === 'delete') {
          if (existingIdx >= 0) {
            const removed = working[existingIdx];
            working.splice(existingIdx, 1);
            applied.push({
              id: `ch-${removed.id}-${Date.now()}`,
              kind: 'removed',
              item: removed,
              detail: 'Eliminado de tu lista por comando de voz',
            });
          }
          continue;
        }

        const now = new Date().toISOString();

        if (existingIdx >= 0) {
          const prevItem = working[existingIdx];
          const nextStatus = act.status || prevItem.status;
          const updated: MediaItem = {
            ...prevItem,
            status: nextStatus,
            currentSeason: act.currentSeason ?? prevItem.currentSeason,
            currentEpisode: act.currentEpisode ?? prevItem.currentEpisode,
            notes: act.notes || prevItem.notes,
            nextReleaseDate: act.nextReleaseDate || prevItem.nextReleaseDate,
            nextReleaseLabel: act.nextReleaseLabel || prevItem.nextReleaseLabel,
            alertEnabled:
              Boolean(act.nextReleaseDate) ||
              nextStatus === 'waiting_season' ||
              nextStatus === 'waiting_episodes' ||
              prevItem.alertEnabled,
            updatedAt: now,
          };
          working[existingIdx] = updated;
          applied.push({
            id: `ch-${updated.id}-${Date.now()}-${Math.random()}`,
            kind: prevItem.status !== nextStatus ? 'moved' : 'updated',
            item: updated,
            previousStatus: prevItem.status,
            detail:
              act.currentSeason || act.currentEpisode
                ? `Actualizado a T${updated.currentSeason} · Cap. ${updated.currentEpisode}`
                : act.reason || 'Nota actualizada',
          });
        } else {
          const meta = await enrichMediaTitle(act.title, act.type, settings.tmdbApiKey);
          const finalStatus: MediaStatus = act.status || 'pending';
          const created: MediaItem = {
            id: `voice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            title: meta?.title || act.title,
            spanishTitle: act.spanishTitle || meta?.spanishTitle,
            type: meta?.type || act.type || 'anime',
            status: finalStatus,
            posterUrl: meta?.posterUrl,
            accentColor: meta?.accentColor || '#8b5cf6',
            genres: meta?.genres,
            currentSeason: act.currentSeason ?? 1,
            currentEpisode: act.currentEpisode ?? 0,
            totalSeasons: meta?.totalSeasons,
            totalEpisodes: meta?.totalEpisodes,
            nextReleaseDate: act.nextReleaseDate || meta?.nextReleaseDate,
            nextReleaseLabel: act.nextReleaseLabel || meta?.nextReleaseLabel,
            airingStatus: meta?.airingStatus,
            source: meta?.source || 'manual',
            externalId: meta?.externalId,
            notes: act.notes,
            alertEnabled:
              Boolean(act.nextReleaseDate || meta?.nextReleaseDate) ||
              finalStatus === 'waiting_season' ||
              finalStatus === 'waiting_episodes',
            createdAt: now,
            updatedAt: now,
          };
          working = [created, ...working];
          applied.push({
            id: `ch-${created.id}`,
            kind: 'added',
            item: created,
            detail:
              created.currentEpisode > 0
                ? `Agregado en T${created.currentSeason} · Cap. ${created.currentEpisode}`
                : created.nextReleaseDate
                  ? `Agregado con alerta para el ${created.nextReleaseDate}`
                  : act.reason || 'Agregado automáticamente',
          });
        }
      }

      setItems(working);
      setLastChanges(applied);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUndo = () => {
    if (!previousSnapshot) return;
    setItems(previousSnapshot);
    setPreviousSnapshot(null);
    setLastChanges([]);
    setLastSummary('Último cambio por voz deshecho.');
  };

  const handleSyncReleases = async () => {
    setIsSyncingReleases(true);
    setSyncNotice(null);
    let updatedCount = 0;

    const refreshed = await Promise.all(
      items.map(async (item) => {
        const meta = await enrichMediaTitle(item.title, item.type, settings.tmdbApiKey);
        if (!meta) return item;
        const hasNewPoster = meta.posterUrl && meta.posterUrl !== item.posterUrl;
        const hasLiveRelease = meta.nextReleaseDate && meta.nextReleaseDate !== item.nextReleaseDate;
        if (hasNewPoster || hasLiveRelease || (!item.totalEpisodes && meta.totalEpisodes)) {
          updatedCount += 1;
        }
        return {
          ...item,
          posterUrl: meta.posterUrl || item.posterUrl,
          genres: meta.genres?.length ? meta.genres : item.genres,
          totalEpisodes: meta.totalEpisodes || item.totalEpisodes,
          airingStatus: meta.airingStatus || item.airingStatus,
          nextReleaseDate: meta.nextReleaseDate || item.nextReleaseDate,
          nextReleaseLabel: meta.nextReleaseLabel || item.nextReleaseLabel,
          source: meta.source,
          updatedAt: new Date().toISOString(),
        };
      })
    );

    setItems(refreshed);
    setIsSyncingReleases(false);
    setSyncNotice(
      updatedCount > 0
        ? `Sincronización en tiempo real completada: ${updatedCount} título(s) actualizados con AniList / TVMaze.`
        : 'Todo tu catálogo ya está actualizado con AniList y TVMaze.'
    );
    setTimeout(() => setSyncNotice(null), 5000);
  };

  const handleChangeTheme = (themeMode: string, customHex?: string) => {
    setSettings((s) => ({
      ...s,
      themeMode,
      customBgHex: customHex ?? s.customBgHex,
    }));
  };

  const handleChangeAccent = (accentTheme: string, customHex?: string) => {
    setSettings((s) => ({
      ...s,
      accentTheme,
      customAccentHex: customHex ?? s.customAccentHex,
    }));
  };

  return (
    <div className="min-h-screen pb-24">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        compactView={compactView}
        onToggleCompact={() => setCompactView((v) => !v)}
        urgentAlertCount={urgentAlerts.length}
        totalAlertCount={preventiveAlerts.length}
        isSyncingReleases={isSyncingReleases}
        onSyncReleases={handleSyncReleases}
        onOpenAlerts={() => setAlertsOpen(true)}
        onOpenAdd={() => {
          setEditingItem(null);
          setDefaultModalStatus('pending');
          setModalOpen(true);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
        googleUser={settings.googleUser}
        themeMode={settings.themeMode}
        customBgHex={settings.customBgHex}
        accentTheme={settings.accentTheme}
        customAccentHex={settings.customAccentHex}
        onChangeTheme={handleChangeTheme}
        onChangeAccent={handleChangeAccent}
        isListening={isListening}
        onTriggerVoice={() => setVoiceTriggerCount((c) => c + 1)}
        isAppInstalled={isAppInstalled}
        onInstallClick={handleInstallClick}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-5 sm:px-6">
        {/* PROMINENT HERO MICROPHONE STUDIO AT THE VERY TOP */}
        <VoiceAssistantDock
          hasGeminiKey={Boolean(settings.geminiApiKey.trim())}
          isAnalyzing={isAnalyzing}
          lastSummary={lastSummary}
          lastQueryAnswer={lastQueryAnswer}
          lastEngine={lastEngine}
          lastChanges={lastChanges}
          canUndo={Boolean(previousSnapshot)}
          externalTriggerCount={voiceTriggerCount}
          onListeningChange={setIsListening}
          onSubmitTranscript={handleVoiceTranscript}
          onUndo={handleUndo}
          onDismissResult={() => {
            setLastSummary(null);
            setLastQueryAnswer(null);
            setLastChanges([]);
          }}
        />
        {/* Sync confirmation banner */}
        {syncNotice && (
          <div className="flex items-center gap-2 rounded-2xl border border-cyan-500/35 bg-cyan-500/15 px-4 py-2.5 text-xs font-semibold text-main">
            <Sparkles className="h-4 w-4 shrink-0 text-cyan-500" />
            <span>{syncNotice}</span>
          </div>
        )}

        {/* Top Summary + Urgent Preventive Alert Spotlight */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Quick Category Pills / Counters */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 lg:col-span-7">
            {CATEGORY_LIST.map((cat) => {
              const count = items.filter((i) => i.status === cat.id).length;
              return (
                <a
                  key={cat.id}
                  href={`#cat-${cat.id}`}
                  className="surface-card group flex flex-col justify-between rounded-2xl border p-3.5 transition hover:-translate-y-0.5"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: cat.accentHex,
                      boxShadow: `0 0 10px ${cat.accentHex}`,
                    }}
                  />
                  <div className="mt-3">
                    <div className="font-display text-2xl font-bold text-main">{count}</div>
                    <div className="text-[11px] font-semibold text-muted group-hover:text-main">
                      {cat.shortLabel}
                    </div>
                  </div>
                </a>
              );
            })}
          </div>

          {/* Preventive Notification Spotlight */}
          <div className="surface-spotlight flex flex-col justify-between rounded-2xl border p-4 lg:col-span-5">
            {urgentAlerts.length > 0 ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/20 text-amber-600">
                      <BellRing className="h-4 w-4" />
                    </span>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
                        Alerta preventiva activa
                      </span>
                      <h3 className="font-display text-sm font-bold text-main">
                        {urgentAlerts[0].headline}
                      </h3>
                    </div>
                  </div>
                  <button
                    onClick={() => setAlertsOpen(true)}
                    className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600 hover:underline"
                  >
                    Ver ({preventiveAlerts.length})
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-sub">
                  {urgentAlerts[0].body}
                </p>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-muted">
                    {urgentAlerts.length > 1
                      ? `+${urgentAlerts.length - 1} alerta(s) más esta semana`
                      : 'Recordatorio automático 7d y 24h antes'}
                  </span>
                  {(() => {
                    const topItem = items.find((i) => i.id === urgentAlerts[0].mediaId);
                    return topItem ? (
                      <a
                        href={buildGoogleCalendarUrl(topItem)}
                        target="_blank"
                        rel="noreferrer"
                        className="surface-card inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold text-main transition hover:brightness-95"
                      >
                        <CalendarPlus className="h-3.5 w-3.5 text-cyan-500" />
                        Agendar en Google
                      </a>
                    ) : null;
                  })()}
                </div>
              </>
            ) : (
              <div className="flex h-full items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-600">
                    Radar de estrenos IA
                  </span>
                  <p className="mt-1 text-xs text-sub">
                    Sin alertas urgentes esta semana. Abre el panel para simular fechas o programar
                    estrenos.
                  </p>
                </div>
                <button
                  onClick={() => setAlertsOpen(true)}
                  className="surface-card shrink-0 rounded-xl border px-3 py-2 text-xs font-semibold text-main"
                >
                  Abrir radar
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Distributed Category Rows (Renglones) */}
        <div className="space-y-5">
          {CATEGORY_LIST.map((cat) => (
            <div key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-36">
              <CategoryRow
                category={cat}
                items={filteredItems.filter((i) => i.status === cat.id)}
                compact={compactView}
                simulatedDate={settings.simulatedDate}
                onIncrementEpisode={handleIncrementEpisode}
                onChangeStatus={handleChangeStatus}
                onEdit={(item) => {
                  setEditingItem(item);
                  setModalOpen(true);
                }}
                onQuickAdd={(status) => {
                  setEditingItem(null);
                  setDefaultModalStatus(status);
                  setModalOpen(true);
                }}
              />
            </div>
          ))}
        </div>
      </main>

      {/* Drawers & Modals */}
      <AlertsDrawer
        open={alertsOpen}
        onClose={() => setAlertsOpen(false)}
        alerts={preventiveAlerts}
        items={items}
        simulatedDate={settings.simulatedDate}
        onSimulatedDateChange={(d) => setSettings((s) => ({ ...s, simulatedDate: d }))}
        googleAccessToken={settings.googleAccessToken}
        onMarkGoogleSynced={(ids) =>
          setItems((prev) =>
            prev.map((it) => (ids.includes(it.id) ? { ...it, googleCalendarSynced: true } : it))
          )
        }
      />

      <MediaModal
        open={modalOpen}
        initialItem={editingItem}
        defaultStatus={defaultModalStatus}
        tmdbApiKey={settings.tmdbApiKey}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveModal}
        onDelete={handleDeleteItem}
      />

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        items={items}
        onClose={() => setSettingsOpen(false)}
        onSaveSettings={setSettings}
        onImportCatalog={(imported) => setItems(imported)}
        onResetDemo={() => setItems(INITIAL_CATALOG)}
      />

      <InstallModal
        open={installModalOpen}
        isInstalled={isAppInstalled}
        canPromptNative={Boolean(deferredInstallPrompt)}
        onTriggerNativeInstall={handleInstallClick}
        onClose={() => setInstallModalOpen(false)}
      />
    </div>
  );
}
