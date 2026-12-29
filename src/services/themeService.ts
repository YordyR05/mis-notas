export interface BackgroundPreset {
  id: string;
  label: string;
  pageHex: string;
  isDark: boolean;
  cardBg: string;
  sectionBg: string;
  headerBg: string;
  elevatedBg: string;
  subtleBg: string;
  inputBg: string;
  dockBg: string;
  glow1: string;
  glow2: string;
  glow3: string;
}

export interface AccentPreset {
  id: string;
  label: string;
  hex1: string;
  hex2: string;
}

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: 'light',
    label: 'Blanco',
    pageHex: '#f6f8fc',
    isDark: false,
    cardBg: '#ffffff',
    sectionBg: 'rgba(255, 255, 255, 0.90)',
    headerBg: 'rgba(255, 255, 255, 0.94)',
    elevatedBg: '#ffffff',
    subtleBg: '#edf1f7',
    inputBg: '#f1f5f9',
    dockBg: 'rgba(255, 255, 255, 0.96)',
    glow1: 'rgba(99, 102, 241, 0.08)',
    glow2: 'rgba(6, 182, 212, 0.07)',
    glow3: 'rgba(236, 72, 153, 0.05)',
  },
  {
    id: 'cream',
    label: 'Crema Arena',
    pageHex: '#ead9c0',
    isDark: false,
    cardBg: '#f9f1e4',
    sectionBg: 'rgba(246, 234, 216, 0.88)',
    headerBg: 'rgba(242, 227, 205, 0.94)',
    elevatedBg: '#fbf5ea',
    subtleBg: '#e2ccb0',
    inputBg: '#f5ead8',
    dockBg: 'rgba(249, 241, 228, 0.96)',
    glow1: 'rgba(217, 119, 6, 0.16)',
    glow2: 'rgba(180, 83, 9, 0.10)',
    glow3: 'rgba(234, 88, 12, 0.08)',
  },
  {
    id: 'green',
    label: 'Verde Salvia',
    pageHex: '#c6e2cf',
    isDark: false,
    cardBg: '#edf7f0',
    sectionBg: 'rgba(222, 242, 229, 0.86)',
    headerBg: 'rgba(208, 234, 217, 0.94)',
    elevatedBg: '#f2faf5',
    subtleBg: '#b5d9c1',
    inputBg: '#e4f4ea',
    dockBg: 'rgba(237, 247, 240, 0.96)',
    glow1: 'rgba(16, 185, 129, 0.18)',
    glow2: 'rgba(5, 150, 105, 0.12)',
    glow3: 'rgba(20, 184, 166, 0.10)',
  },
  {
    id: 'blue',
    label: 'Azul Cielo',
    pageHex: '#c4dcf7',
    isDark: false,
    cardBg: '#edf5fe',
    sectionBg: 'rgba(219, 236, 253, 0.86)',
    headerBg: 'rgba(206, 228, 251, 0.94)',
    elevatedBg: '#f2f8ff',
    subtleBg: '#b0d1f5',
    inputBg: '#e2effd',
    dockBg: 'rgba(237, 245, 254, 0.96)',
    glow1: 'rgba(2, 132, 199, 0.18)',
    glow2: 'rgba(59, 130, 246, 0.14)',
    glow3: 'rgba(6, 182, 212, 0.10)',
  },
  {
    id: 'lavender',
    label: 'Lavanda',
    pageHex: '#d9cbf7',
    isDark: false,
    cardBg: '#f4effe',
    sectionBg: 'rgba(233, 224, 253, 0.86)',
    headerBg: 'rgba(223, 211, 250, 0.94)',
    elevatedBg: '#f7f3ff',
    subtleBg: '#cab8f3',
    inputBg: '#ece4fd',
    dockBg: 'rgba(244, 239, 254, 0.96)',
    glow1: 'rgba(124, 58, 237, 0.18)',
    glow2: 'rgba(192, 38, 211, 0.12)',
    glow3: 'rgba(99, 102, 241, 0.10)',
  },
  {
    id: 'dark',
    label: 'Oscuro',
    pageHex: '#0b0e17',
    isDark: true,
    cardBg: 'rgba(19, 25, 42, 0.94)',
    sectionBg: 'rgba(15, 20, 35, 0.82)',
    headerBg: 'rgba(11, 14, 23, 0.94)',
    elevatedBg: '#13192a',
    subtleBg: 'rgba(255, 255, 255, 0.08)',
    inputBg: 'rgba(15, 23, 42, 0.90)',
    dockBg: 'rgba(15, 20, 34, 0.96)',
    glow1: 'rgba(139, 92, 246, 0.15)',
    glow2: 'rgba(6, 182, 212, 0.11)',
    glow3: 'rgba(236, 72, 153, 0.07)',
  },
  {
    id: 'forest',
    label: 'Verde Oscuro',
    pageHex: '#0c231c',
    isDark: true,
    cardBg: 'rgba(18, 48, 39, 0.94)',
    sectionBg: 'rgba(15, 40, 33, 0.84)',
    headerBg: 'rgba(12, 35, 28, 0.94)',
    elevatedBg: '#133128',
    subtleBg: 'rgba(255, 255, 255, 0.08)',
    inputBg: 'rgba(9, 26, 21, 0.82)',
    dockBg: 'rgba(14, 38, 31, 0.96)',
    glow1: 'rgba(16, 185, 129, 0.22)',
    glow2: 'rgba(20, 184, 166, 0.14)',
    glow3: 'rgba(52, 211, 153, 0.10)',
  },
  {
    id: 'burgundy',
    label: 'Vino Oscuro',
    pageHex: '#24101a',
    isDark: true,
    cardBg: 'rgba(54, 24, 39, 0.92)',
    sectionBg: 'rgba(44, 19, 32, 0.84)',
    headerBg: 'rgba(36, 16, 26, 0.94)',
    elevatedBg: '#331725',
    subtleBg: 'rgba(255, 255, 255, 0.08)',
    inputBg: 'rgba(28, 12, 20, 0.82)',
    dockBg: 'rgba(42, 18, 30, 0.96)',
    glow1: 'rgba(225, 29, 72, 0.22)',
    glow2: 'rgba(236, 72, 153, 0.14)',
    glow3: 'rgba(245, 158, 11, 0.09)',
  },
];

export const ACCENT_PRESETS: AccentPreset[] = [
  { id: 'violet', label: 'Violeta', hex1: '#7c3aed', hex2: '#4f46e5' },
  { id: 'ocean', label: 'Azul', hex1: '#0284c7', hex2: '#06b6d4' },
  { id: 'emerald', label: 'Verde', hex1: '#059669', hex2: '#10b981' },
  { id: 'amber', label: 'Ámbar', hex1: '#d97706', hex2: '#f59e0b' },
  { id: 'orange', label: 'Naranja', hex1: '#ea580c', hex2: '#f97316' },
  { id: 'crimson', label: 'Rojo', hex1: '#dc2626', hex2: '#ef4444' },
  { id: 'rose', label: 'Rosa', hex1: '#e11d48', hex2: '#ec4899' },
  { id: 'fuchsia', label: 'Fucsia', hex1: '#c026d3', hex2: '#d946ef' },
  { id: 'teal', label: 'Turquesa', hex1: '#0d9488', hex2: '#14b8a6' },
  { id: 'slate', label: 'Grafito', hex1: '#334155', hex2: '#475569' },
];

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 124, g: 58, b: 237 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function shiftHex(hex: string, delta: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clamp = (v: number) => Math.max(0, Math.min(255, v + delta));
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')}`;
}

export function isHexDark(hex: string): boolean {
  const { r, g, b } = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

export function applyThemeToDocument(options: {
  themeMode: string;
  customBgHex?: string;
  accentTheme: string;
  customAccentHex?: string;
}) {
  const root = document.documentElement;
  const body = document.body;

  root.classList.remove('dark', 'light');
  body.classList.remove('bg-[#090b14]', 'text-slate-100');

  let bgPreset = BACKGROUND_PRESETS.find((p) => p.id === options.themeMode);
  if (options.themeMode === 'custom' && options.customBgHex) {
    const dark = isHexDark(options.customBgHex);
    const { r, g, b } = hexToRgb(options.customBgHex);
    bgPreset = {
      id: 'custom',
      label: 'Libre',
      pageHex: options.customBgHex,
      isDark: dark,
      cardBg: dark ? shiftHex(options.customBgHex, 18) : shiftHex(options.customBgHex, 24),
      sectionBg: dark
        ? `rgba(${Math.min(255, r + 14)}, ${Math.min(255, g + 14)}, ${Math.min(255, b + 14)}, 0.82)`
        : `rgba(${Math.min(255, r + 20)}, ${Math.min(255, g + 20)}, ${Math.min(255, b + 20)}, 0.84)`,
      headerBg: `rgba(${r}, ${g}, ${b}, 0.92)`,
      elevatedBg: dark ? shiftHex(options.customBgHex, 16) : '#ffffff',
      subtleBg: dark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(15, 23, 42, 0.08)',
      inputBg: dark ? 'rgba(0, 0, 0, 0.28)' : 'rgba(255, 255, 255, 0.78)',
      dockBg: dark ? shiftHex(options.customBgHex, 14) : 'rgba(255, 255, 255, 0.95)',
      glow1: 'rgba(124, 58, 237, 0.12)',
      glow2: 'rgba(6, 182, 212, 0.10)',
      glow3: 'rgba(236, 72, 153, 0.08)',
    };
  }

  const bg = bgPreset || BACKGROUND_PRESETS[0];

  let accent1 = '#7c3aed';
  let accent2 = '#4f46e5';
  if (options.accentTheme === 'custom' && options.customAccentHex) {
    accent1 = options.customAccentHex;
    accent2 = shiftHex(options.customAccentHex, 24);
  } else {
    const ap = ACCENT_PRESETS.find((a) => a.id === options.accentTheme) || ACCENT_PRESETS[0];
    accent1 = ap.hex1;
    accent2 = ap.hex2;
  }
  const acRgb = hexToRgb(accent1);

  root.setAttribute('data-theme', bg.isDark ? 'dark' : 'light');
  root.setAttribute('data-theme-id', bg.id);

  const vars: Record<string, string> = {
    '--bg-page': bg.pageHex,
    '--bg-glow-1': bg.glow1,
    '--bg-glow-2': bg.glow2,
    '--bg-glow-3': bg.glow3,
    '--bg-header': bg.headerBg,
    '--bg-section': bg.sectionBg,
    '--bg-card': bg.cardBg,
    '--bg-card-hover': bg.isDark ? bg.elevatedBg : '#ffffff',
    '--bg-elevated': bg.elevatedBg,
    '--bg-subtle': bg.subtleBg,
    '--bg-input': bg.inputBg,
    '--bg-dock': bg.dockBg,
    '--border-soft': bg.isDark ? 'rgba(255, 255, 255, 0.13)' : 'rgba(15, 23, 42, 0.13)',
    '--border-strong': bg.isDark ? 'rgba(255, 255, 255, 0.24)' : 'rgba(15, 23, 42, 0.22)',
    '--text-main': bg.isDark ? '#f8fafc' : '#0f172a',
    '--text-sub': bg.isDark ? '#cbd5e1' : '#334155',
    '--text-muted': bg.isDark ? '#94a3b8' : '#475569',
    '--shadow-card': bg.isDark
      ? '0 12px 28px -12px rgba(0, 0, 0, 0.5)'
      : '0 8px 24px -10px rgba(15, 23, 42, 0.12), 0 2px 6px -2px rgba(15, 23, 42, 0.06)',
    '--shadow-dock': bg.isDark
      ? '0 24px 55px -12px rgba(0, 0, 0, 0.72)'
      : '0 20px 45px -12px rgba(15, 23, 42, 0.20)',
    '--spotlight-bg': bg.isDark
      ? `linear-gradient(135deg, rgba(245, 158, 11, 0.15), ${bg.cardBg} 55%, rgba(244, 63, 94, 0.12))`
      : 'linear-gradient(135deg, rgba(254, 243, 199, 0.90), rgba(255, 255, 255, 0.92) 55%, rgba(255, 228, 230, 0.78))',
    '--spotlight-border': bg.isDark ? 'rgba(251, 191, 36, 0.34)' : 'rgba(245, 158, 11, 0.40)',
    '--accent-1': accent1,
    '--accent-2': accent2,
    '--accent-soft': `rgba(${acRgb.r}, ${acRgb.g}, ${acRgb.b}, 0.15)`,
    '--accent-border': `rgba(${acRgb.r}, ${acRgb.g}, ${acRgb.b}, 0.45)`,
  };

  for (const [k, v] of Object.entries(vars)) {
    root.style.setProperty(k, v);
  }

  body.style.backgroundColor = bg.pageHex;
  body.style.color = vars['--text-main'];
  body.style.backgroundImage = `
    radial-gradient(ellipse 80% 45% at 15% -10%, ${bg.glow1}, transparent 60%),
    radial-gradient(ellipse 65% 45% at 85% -5%, ${bg.glow2}, transparent 55%),
    radial-gradient(ellipse 70% 50% at 50% 105%, ${bg.glow3}, transparent 60%)
  `;

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', bg.pageHex);
  }
}
