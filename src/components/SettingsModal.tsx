import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Download,
  KeyRound,
  LogOut,
  RotateCcw,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { AppSettings, MediaItem } from '../types/media';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  items: MediaItem[];
  onClose: () => void;
  onSaveSettings: (next: AppSettings) => void;
  onImportCatalog: (items: MediaItem[]) => void;
  onResetDemo: () => void;
}

function loadGoogleIdentityScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as any).google?.accounts?.oauth2) {
      resolve();
      return;
    }
    const existing = document.getElementById('gis-script');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      return;
    }
    const script = document.createElement('script');
    script.id = 'gis-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('No se pudo cargar Google Identity Services'));
    document.head.appendChild(script);
  });
}

export function SettingsModal({
  open,
  settings,
  items,
  onClose,
  onSaveSettings,
  onImportCatalog,
  onResetDemo,
}: SettingsModalProps) {
  const [geminiApiKey, setGeminiApiKey] = useState(settings.geminiApiKey);
  const [tmdbApiKey, setTmdbApiKey] = useState(settings.tmdbApiKey);
  const [googleClientId, setGoogleClientId] = useState(settings.googleClientId);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleSaveKeys = () => {
    onSaveSettings({
      ...settings,
      geminiApiKey: geminiApiKey.trim(),
      tmdbApiKey: tmdbApiKey.trim(),
      googleClientId: googleClientId.trim(),
    });
    setStatusMsg('Configuración guardada localmente en este dispositivo.');
  };

  const handleConnectGoogle = async () => {
    if (!googleClientId.trim()) {
      setStatusMsg(
        'Primero pega tu Google OAuth Client ID (Web) de Google Cloud Console para activar el inicio de sesión real.'
      );
      return;
    }

    try {
      await loadGoogleIdentityScript();
      const tokenClient = (window as any).google.accounts.oauth2.initTokenClient({
        client_id: googleClientId.trim(),
        scope:
          'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/calendar.events',
        callback: async (resp: any) => {
          if (resp.error) {
            setStatusMsg(`Google OAuth cancelado o con error: ${resp.error}`);
            return;
          }
          const accessToken = resp.access_token as string;
          const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          const profile = profileRes.ok ? await profileRes.json() : null;
          onSaveSettings({
            ...settings,
            geminiApiKey: geminiApiKey.trim(),
            tmdbApiKey: tmdbApiKey.trim(),
            googleClientId: googleClientId.trim(),
            googleAccessToken: accessToken,
            googleUser: profile
              ? {
                  name: profile.name || 'Usuario Google',
                  email: profile.email || '',
                  picture: profile.picture,
                }
              : { name: 'Cuenta Google Conectada', email: '' },
          });
          setStatusMsg('¡Cuenta de Google conectada! Ya puedes sincronizar estrenos con Google Calendar.');
        },
      });
      tokenClient.requestAccessToken({ prompt: 'consent' });
    } catch (err: any) {
      setStatusMsg(err?.message || 'Error al iniciar sesión con Google.');
    }
  };

  const handleDisconnectGoogle = () => {
    onSaveSettings({
      ...settings,
      googleAccessToken: null,
      googleUser: null,
    });
    setStatusMsg('Sesión de Google desconectada.');
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mis-notas-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          onImportCatalog(parsed);
          setStatusMsg(`Respaldo importado con ${parsed.length} títulos.`);
        }
      } catch {
        setStatusMsg('El archivo JSON no tiene un formato válido.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="surface-elevated max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border shadow-2xl">
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5" style={{ color: 'var(--accent-1)' }} />
            <h2 className="font-display text-lg font-bold text-main">
              Conexiones IA, Google y Respaldo
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-muted hover:text-main"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {statusMsg && (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Gemini AI */}
          <div className="surface-subtle space-y-2.5 rounded-2xl border p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" style={{ color: 'var(--accent-1)' }} />
                <h3 className="font-display text-sm font-bold text-main">
                  Gemini API Key (Asistente conversacional avanzado)
                </h3>
              </div>
              <span className="surface-card rounded-full border px-2 py-0.5 text-[10px] font-semibold text-muted">
                Opcional
              </span>
            </div>
            <p className="text-xs text-muted">
              Sin clave funciona el motor NLP en español integrado. Con tu clave de Google AI
              Studio, Mis Notas usa <strong>Gemini 2.5 Flash</strong> para entender conversaciones
              complejas, correcciones y preguntas abiertas.
            </p>
            <input
              type="password"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="surface-input w-full rounded-xl border px-3.5 py-2 text-xs focus:outline-none"
            />
          </div>

          {/* TMDB */}
          <div className="surface-subtle space-y-2.5 rounded-2xl border p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-main">
                TMDB API Key (Series y películas en español)
              </h3>
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
                AniList + TVMaze activos gratis
              </span>
            </div>
            <input
              type="password"
              value={tmdbApiKey}
              onChange={(e) => setTmdbApiKey(e.target.value)}
              placeholder="Clave API v3 de themoviedb.org (opcional)"
              className="surface-input w-full rounded-xl border px-3.5 py-2 text-xs focus:outline-none"
            />
          </div>

          {/* Google Account & Calendar Sync */}
          <div className="surface-subtle space-y-3 rounded-2xl border p-4">
            <div className="flex items-center gap-2">
              <Cloud className="h-4 w-4 text-cyan-500" />
              <h3 className="font-display text-sm font-bold text-main">
                Cuenta de Google & Google Calendar
              </h3>
            </div>
            <p className="text-xs text-muted">
              Conecta tu cuenta de Google para crear eventos automáticos con alertas de 7 días y 1
              día antes directamente en tu Google Calendar. (También puedes usar los enlaces
              directos o .ICS sin configurar OAuth).
            </p>
            <input
              type="text"
              value={googleClientId}
              onChange={(e) => setGoogleClientId(e.target.value)}
              placeholder="xxxxxxxx.apps.googleusercontent.com (Google OAuth Client ID)"
              className="surface-input w-full rounded-xl border px-3.5 py-2 text-xs focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              {settings.googleUser ? (
                <div className="flex w-full items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-2">
                  <div className="text-xs">
                    <div className="font-bold text-emerald-700">{settings.googleUser.name}</div>
                    <div className="text-[11px] text-emerald-700/80">
                      {settings.googleUser.email}
                    </div>
                  </div>
                  <button
                    onClick={handleDisconnectGoogle}
                    className="surface-card inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold text-main"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Desconectar
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleConnectGoogle}
                  className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold shadow"
                >
                  Conectar cuenta de Google
                </button>
              )}
            </div>
          </div>

          <button
            onClick={handleSaveKeys}
            className="btn-accent w-full rounded-xl py-2.5 text-sm font-bold shadow"
          >
            Guardar configuración
          </button>

          {/* Backup & Demo Reset */}
          <div className="border-t pt-4" style={{ borderColor: 'var(--border-soft)' }}>
            <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted">
              Respaldo de tus notas
            </h4>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleExportJSON}
                className="surface-subtle inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold text-main hover:brightness-95"
              >
                <Download className="h-3.5 w-3.5" />
                Exportar JSON
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="surface-subtle inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold text-main hover:brightness-95"
              >
                <Upload className="h-3.5 w-3.5" />
                Importar JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={handleImportJSON}
              />
              <button
                onClick={() => {
                  onResetDemo();
                  setStatusMsg('Catálogo restaurado con los ejemplos iniciales.');
                }}
                className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-600 hover:bg-amber-500/25"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restaurar ejemplos
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
