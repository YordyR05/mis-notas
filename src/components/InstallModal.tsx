import { useState } from 'react';
import { Check, Copy, Download, Share, Smartphone, X } from 'lucide-react';

interface InstallModalProps {
  open: boolean;
  isInstalled: boolean;
  canPromptNative: boolean;
  onTriggerNativeInstall: () => Promise<void>;
  onClose: () => void;
}

export function InstallModal({
  open,
  isInstalled,
  canPromptNative,
  onTriggerNativeInstall,
  onClose,
}: InstallModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const isIOS =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent);

  const shareUrl =
    typeof window !== 'undefined' && window.location.protocol === 'https:'
      ? window.location.href
      : 'https://yordyr05.github.io/mis-notas/';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
      <div className="surface-elevated w-full max-w-md rounded-3xl border p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="btn-accent flex h-9 w-9 items-center justify-center rounded-xl">
              <Download className="h-5 w-5 text-white" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-main">
                Descargar Mis Notas
              </h2>
              <p className="text-xs text-muted">
                Instala la app en tu móvil, iPad o PC
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-muted hover:text-main"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isInstalled ? (
          <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/15 p-4 text-center">
            <Check className="mx-auto mb-1.5 h-7 w-7 text-emerald-500" />
            <p className="text-sm font-bold text-main">¡Ya está instalada en este dispositivo!</p>
            <p className="mt-1 text-xs text-sub">
              Ábrela directo desde el ícono de Mis Notas en tu pantalla de inicio.
            </p>
          </div>
        ) : canPromptNative ? (
          <div className="space-y-3">
            <p className="text-xs leading-relaxed text-sub">
              Tu dispositivo permite instalación directa. Toca el botón de abajo para instalar{' '}
              <strong>Mis Notas</strong> en tu pantalla de inicio ahora mismo.
            </p>
            <button
              type="button"
              onClick={onTriggerNativeInstall}
              className="btn-accent flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold shadow-lg"
            >
              <Download className="h-4 w-4" />
              Instalar ahora en este dispositivo
            </button>
          </div>
        ) : (
          <div className="surface-subtle space-y-3 rounded-2xl border p-4 text-xs text-sub">
            {isIOS ? (
              <>
                <div className="flex items-center gap-2 font-bold text-main">
                  <Share className="h-4 w-4 icon-accent" />
                  Instalar en iPhone / iPad (Safari):
                </div>
                <ol className="list-decimal space-y-1.5 pl-4">
                  <li>
                    Toca el botón <strong>Compartir</strong> en la barra inferior de Safari.
                  </li>
                  <li>
                    Elige <strong>“Añadir a pantalla de inicio”</strong> y pulsa{' '}
                    <strong>Añadir</strong>.
                  </li>
                </ol>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 font-bold text-main">
                  <Smartphone className="h-4 w-4 icon-accent" />
                  Instalar en Android, Chrome o Edge:
                </div>
                <ol className="list-decimal space-y-1.5 pl-4">
                  <li>
                    Abre este enlace en <strong>Chrome</strong> o <strong>Edge</strong>.
                  </li>
                  <li>
                    Toca el menú <strong>(⋮)</strong> o el ícono de instalar en la barra de
                    direcciones y selecciona <strong>“Instalar aplicación”</strong>.
                  </li>
                </ol>
              </>
            )}
          </div>
        )}

        {/* Quick Copy Link for Mobile */}
        <div className="border-t pt-3" style={{ borderColor: 'var(--border-soft)' }}>
          <p className="mb-1.5 text-[11px] font-semibold text-muted">
            Enlace oficial para abrir en tu móvil:
          </p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="surface-input flex-1 truncate rounded-xl border px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="surface-subtle inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold text-main hover:brightness-95"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5 icon-accent" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
