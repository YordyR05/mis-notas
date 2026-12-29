import { useEffect, useRef, useState } from 'react';
import { Check, Palette, Pipette } from 'lucide-react';
import { ACCENT_PRESETS, BACKGROUND_PRESETS } from '../services/themeService';

interface ThemePopoverProps {
  themeMode: string;
  customBgHex?: string;
  accentTheme: string;
  customAccentHex?: string;
  onChangeTheme: (mode: string, customHex?: string) => void;
  onChangeAccent: (accent: string, customHex?: string) => void;
}

export function ThemePopover({
  themeMode,
  customBgHex,
  accentTheme,
  customAccentHex,
  onChangeTheme,
  onChangeAccent,
}: ThemePopoverProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const currentBgColor =
    themeMode === 'custom' && customBgHex
      ? customBgHex
      : BACKGROUND_PRESETS.find((b) => b.id === themeMode)?.pageHex || '#f6f8fc';

  const currentAccentColor =
    accentTheme === 'custom' && customAccentHex
      ? customAccentHex
      : ACCENT_PRESETS.find((a) => a.id === accentTheme)?.hex1 || '#7c3aed';

  return (
    <div ref={wrapRef} className="relative">
      {/* Compact icon-only trigger */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="surface-subtle flex h-9 w-9 items-center justify-center rounded-xl border transition hover:brightness-95"
        title="Colores de fondo e iconos"
        aria-label="Cambiar colores de fondo e iconos"
      >
        <Palette className="h-4 w-4 icon-accent" />
      </button>

      {/* Compact Color Swatch Popover */}
      {open && (
        <div className="surface-elevated absolute right-0 mt-2 w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl border p-3.5 shadow-2xl z-50 space-y-3.5">
          {/* Page Background Swatches */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                Fondo
              </span>
              <label
                className="surface-subtle inline-flex cursor-pointer items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold text-main hover:brightness-95"
                title="Elegir color personalizado de fondo"
              >
                <Pipette className="h-3 w-3 icon-accent" />
                <input
                  type="color"
                  value={currentBgColor}
                  onChange={(e) => onChangeTheme('custom', e.target.value)}
                  className="h-3.5 w-3.5 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {BACKGROUND_PRESETS.map((bg) => {
                const active = themeMode === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => onChangeTheme(bg.id)}
                    title={bg.label}
                    className="group flex flex-col items-center gap-1"
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full border border-black/20 shadow-sm transition ${
                        active ? 'scale-110 ring-2 ring-offset-2 ring-slate-400' : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: bg.pageHex }}
                    >
                      {active && (
                        <Check
                          className="h-4 w-4"
                          style={{ color: bg.isDark ? '#ffffff' : '#0f172a' }}
                        />
                      )}
                    </span>
                    <span className="max-w-full truncate text-[9px] font-semibold text-muted group-hover:text-main">
                      {bg.label.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Icon / Accent Swatches */}
          <div className="border-t pt-3" style={{ borderColor: 'var(--border-soft)' }}>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                Iconos
              </span>
              <label
                className="surface-subtle inline-flex cursor-pointer items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold text-main hover:brightness-95"
                title="Elegir color personalizado de iconos"
              >
                <Pipette className="h-3 w-3 icon-accent" />
                <input
                  type="color"
                  value={currentAccentColor}
                  onChange={(e) => onChangeAccent('custom', e.target.value)}
                  className="h-3.5 w-3.5 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {ACCENT_PRESETS.map((a) => {
                const active = accentTheme === a.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => onChangeAccent(a.id)}
                    title={a.label}
                    className="flex items-center justify-center"
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full shadow-sm transition ${
                        active ? 'scale-110 ring-2 ring-offset-2 ring-slate-400' : 'hover:scale-105'
                      }`}
                      style={{
                        background: `linear-gradient(135deg, ${a.hex1}, ${a.hex2})`,
                      }}
                    >
                      {active && <Check className="h-3.5 w-3.5 text-white" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
