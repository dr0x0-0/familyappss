import type {
  MotionConfig,
  MotionIntensity,
  SavedStudioProfile,
  StudioThemePreset,
  SurfaceStyleConfig,
  ThemePaletteTokens,
} from '../types/studio';

export const DEFAULT_DAY_PALETTE: ThemePaletteTokens = {
  bg: '#FAF7F0',
  bgAlt: '#F1EBDD',
  surface: '#FFFFFF',
  surfaceElevated: '#FCF9F2',
  primary: '#144D36',
  accent: '#B89348',
  text: '#10241B',
  footerBg: '#0B281D',
};

export const DEFAULT_NIGHT_PALETTE: ThemePaletteTokens = {
  bg: '#071A13',
  bgAlt: '#0B241B',
  surface: '#0E291F',
  surfaceElevated: '#133428',
  primary: '#34A378',
  accent: '#D4B475',
  text: '#F5F1E8',
  footerBg: '#05130E',
};

export const DEFAULT_SURFACE_CONFIG: SurfaceStyleConfig = {
  radiusPx: 16,
  borderAlpha: 0.14,
  blurPx: 14,
};

export const MOTION_PRESETS: Record<MotionIntensity, MotionConfig> = {
  calm: {
    intensity: 'calm',
    entranceStyle: 'rise',
    speed: 0.85,
    stiffness: 180,
    damping: 28,
    particleCount: 0,
    parallaxDepth: 0,
    tiltAngle: 0,
    particlesEnabled: false,
    orbitsEnabled: false,
    tiltEnabled: false,
    emblemMotionEnabled: false,
    progressRibbonEnabled: false,
  },
  balanced: {
    intensity: 'balanced',
    entranceStyle: 'rise',
    speed: 1.0,
    stiffness: 200,
    damping: 26,
    particleCount: 0,
    parallaxDepth: 0,
    tiltAngle: 0,
    particlesEnabled: false,
    orbitsEnabled: false,
    tiltEnabled: false,
    emblemMotionEnabled: false,
    progressRibbonEnabled: false,
  },
  high: {
    intensity: 'high',
    entranceStyle: 'rise',
    speed: 1.05,
    stiffness: 220,
    damping: 26,
    particleCount: 0,
    parallaxDepth: 0,
    tiltAngle: 0,
    particlesEnabled: false,
    orbitsEnabled: false,
    tiltEnabled: false,
    emblemMotionEnabled: false,
    progressRibbonEnabled: false,
  },
  kinetic: {
    intensity: 'kinetic',
    entranceStyle: 'rise',
    speed: 1.15,
    stiffness: 240,
    damping: 24,
    particleCount: 0,
    parallaxDepth: 0,
    tiltAngle: 0,
    particlesEnabled: false,
    orbitsEnabled: false,
    tiltEnabled: false,
    emblemMotionEnabled: false,
    progressRibbonEnabled: false,
  },
};

export const THEME_PRESETS: StudioThemePreset[] = [
  {
    id: 'family-emerald-day',
    name: { en: 'Family Emerald', ar: 'الزمردي الكلاسيكي' },
    isDark: false,
    palette: DEFAULT_DAY_PALETTE,
    surface: { radiusPx: 16, borderAlpha: 0.14, blurPx: 8 },
  },
  {
    id: 'nocturnal-sanctuary',
    name: { en: 'Night Sanctuary', ar: 'الملاذ الليلي' },
    isDark: true,
    palette: DEFAULT_NIGHT_PALETTE,
    surface: { radiusPx: 16, borderAlpha: 0.18, blurPx: 10 },
  },
  {
    id: 'royal-sapphire',
    name: { en: 'Royal Sapphire', ar: 'اللازورد الملكي' },
    isDark: false,
    palette: {
      bg: '#F3F6FA',
      bgAlt: '#E2E9F2',
      surface: '#FFFFFF',
      surfaceElevated: '#F8FAFD',
      primary: '#163560',
      accent: '#C99B3B',
      text: '#0F1C2E',
      footerBg: '#0D213D',
    },
    surface: { radiusPx: 14, borderAlpha: 0.14, blurPx: 8 },
  },
  {
    id: 'obsidian-amber',
    name: { en: 'Obsidian Gold', ar: 'الأوبسيديان الذهبي' },
    isDark: true,
    palette: {
      bg: '#0E0D0B',
      bgAlt: '#171511',
      surface: '#1C1914',
      surfaceElevated: '#242019',
      primary: '#E6A84C',
      accent: '#F0C97D',
      text: '#F7F2E8',
      footerBg: '#070605',
    },
    surface: { radiusPx: 18, borderAlpha: 0.2, blurPx: 12 },
  },
  {
    id: 'desert-travertine',
    name: { en: 'Travertine Cedar', ar: 'الحجر الرملي والأرز' },
    isDark: false,
    palette: {
      bg: '#F5EFE6',
      bgAlt: '#E8DAC8',
      surface: '#FCF9F4',
      surfaceElevated: '#F2E7D8',
      primary: '#5C3D2E',
      accent: '#B97A3E',
      text: '#261C17',
      footerBg: '#3A251B',
    },
    surface: { radiusPx: 20, borderAlpha: 0.16, blurPx: 6 },
  },
  {
    id: 'nordic-midnight',
    name: { en: 'Nordic Cyan Slate', ar: 'السماوي الشمالي' },
    isDark: true,
    palette: {
      bg: '#0B1220',
      bgAlt: '#111B2E',
      surface: '#162238',
      surfaceElevated: '#1D2C47',
      primary: '#38BDF8',
      accent: '#F5B041',
      text: '#F1F5F9',
      footerBg: '#060A12',
    },
    surface: { radiusPx: 14, borderAlpha: 0.18, blurPx: 12 },
  },
  {
    id: 'burgundy-velvet',
    name: { en: 'Burgundy Gold', ar: 'العنابي والشمبانيا' },
    isDark: true,
    palette: {
      bg: '#1D0C14',
      bgAlt: '#29121D',
      surface: '#311522',
      surfaceElevated: '#3D1B2B',
      primary: '#E6B980',
      accent: '#F3D2A2',
      text: '#FAF2F5',
      footerBg: '#12060B',
    },
    surface: { radiusPx: 18, borderAlpha: 0.2, blurPx: 10 },
  },
  {
    id: 'botanical-sage',
    name: { en: 'Botanical Sage', ar: 'المريمية الهادئة' },
    isDark: false,
    palette: {
      bg: '#EFF4EE',
      bgAlt: '#DFEAE0',
      surface: '#F9FCF9',
      surfaceElevated: '#E7F0E7',
      primary: '#24523B',
      accent: '#B88946',
      text: '#16261E',
      footerBg: '#163526',
    },
    surface: { radiusPx: 22, borderAlpha: 0.14, blurPx: 8 },
  },
];

export function normalizeHex(hex: string, fallback = '#174D38'): string {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      '#' +
      cleaned
        .split('')
        .map((c) => c + c)
        .join('')
        .toUpperCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return '#' + cleaned.toUpperCase();
  }
  return fallback.toUpperCase();
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const safe = normalizeHex(hex, '#000000').slice(1);
  return {
    r: parseInt(safe.slice(0, 2), 16),
    g: parseInt(safe.slice(2, 4), 16),
    b: parseInt(safe.slice(4, 6), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((c) => c.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return rgbToHex(
    a.r * (1 - w) + b.r * w,
    a.g * (1 - w) + b.g * w,
    a.b * (1 - w) + b.b * w
  );
}

export function hexWithAlpha(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  const a = Math.max(0, Math.min(1, alpha));
  return `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(3))})`;
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const channel = (v: number) => {
    const srgb = v / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function getAccessibleForeground(bgHex: string, lightInk = '#F7F3E9', darkInk = '#0B1612'): string {
  const contrastWithLight = getContrastRatio(bgHex, lightInk);
  const contrastWithDark = getContrastRatio(bgHex, darkInk);
  return contrastWithLight >= contrastWithDark ? lightInk : darkInk;
}

export function isDarkColor(hex: string): boolean {
  return getRelativeLuminance(hex) < 0.22;
}

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = Math.max(0, Math.min(100, s)) / 100;
  const lNorm = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lNorm - c / 2;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  const hue = ((h % 360) + 360) % 360;
  if (hue < 60) {
    r1 = c; g1 = x; b1 = 0;
  } else if (hue < 120) {
    r1 = x; g1 = c; b1 = 0;
  } else if (hue < 180) {
    r1 = 0; g1 = c; b1 = x;
  } else if (hue < 240) {
    r1 = 0; g1 = x; b1 = c;
  } else if (hue < 300) {
    r1 = x; g1 = 0; b1 = c;
  } else {
    r1 = c; g1 = 0; b1 = x;
  }

  return rgbToHex((r1 + m) * 255, (g1 + m) * 255, (b1 + m) * 255);
}

/**
 * Generates an eye-pleasing, high-contrast harmonious palette seeded around a hue.
 */
export function generateHarmoniousPalette(
  darkMode: boolean,
  seedHue = Math.floor(Math.random() * 360)
): ThemePaletteTokens {
  const complementaryHue = (seedHue + 38) % 360;
  if (darkMode) {
    return {
      bg: hslToHex(seedHue, 34, 7),
      bgAlt: hslToHex(seedHue, 32, 11),
      surface: hslToHex(seedHue, 30, 12),
      surfaceElevated: hslToHex(seedHue, 28, 16),
      primary: hslToHex(seedHue, 62, 58),
      accent: hslToHex(complementaryHue, 68, 66),
      text: hslToHex(seedHue, 18, 95),
      footerBg: hslToHex(seedHue, 38, 4),
    };
  }
  return {
    bg: hslToHex(seedHue, 28, 95),
    bgAlt: hslToHex(seedHue, 26, 89),
    surface: '#FFFFFF',
    surfaceElevated: hslToHex(seedHue, 22, 97),
    primary: hslToHex(seedHue, 52, 26),
    accent: hslToHex(complementaryHue, 56, 52),
    text: hslToHex(seedHue, 24, 12),
    footerBg: hslToHex(seedHue, 48, 16),
  };
}

export function deriveThemeVariables(
  palette: ThemePaletteTokens,
  surface: SurfaceStyleConfig,
  motion: MotionConfig
): Record<string, string> {
  const darkBg = isDarkColor(palette.bg);
  const safeText =
    getContrastRatio(palette.bg, palette.text) >= 4.2
      ? palette.text
      : getAccessibleForeground(palette.bg, '#F7F3E9', '#111A16');

  const onPrimary = getAccessibleForeground(palette.primary, '#F7F3E9', '#0B1612');
  const onAccent = getAccessibleForeground(palette.accent, '#F7F3E9', '#0B1612');
  const footerText = getAccessibleForeground(palette.footerBg, '#E9DFC8', '#111A16');
  const primaryDeep = darkBg
    ? mixHex(palette.primary, '#000000', 0.35)
    : mixHex(palette.primary, '#000000', 0.25);

  const muted = mixHex(safeText, palette.bg, 0.32);
  const border = hexWithAlpha(safeText, surface.borderAlpha);
  const borderStrong = hexWithAlpha(palette.accent, Math.min(0.65, surface.borderAlpha + 0.22));
  const surfaceGlass = hexWithAlpha(palette.bg, 0.92);

  return {
    '--fa-bg': normalizeHex(palette.bg),
    '--fa-bg-alt': normalizeHex(palette.bgAlt),
    '--fa-surface': normalizeHex(palette.surface),
    '--fa-surface-2': normalizeHex(palette.surfaceElevated),
    '--fa-surface-glass': surfaceGlass,
    '--fa-primary': normalizeHex(palette.primary),
    '--fa-primary-deep': primaryDeep,
    '--fa-on-primary': onPrimary,
    '--fa-accent': normalizeHex(palette.accent),
    '--fa-on-accent': onAccent,
    '--fa-text': normalizeHex(safeText),
    '--fa-muted': muted,
    '--fa-border': border,
    '--fa-border-strong': borderStrong,
    '--fa-footer-bg': normalizeHex(palette.footerBg),
    '--fa-footer-text': footerText,
    '--fa-radius': `${Math.max(4, Math.min(32, surface.radiusPx))}px`,
    '--fa-blur': `${Math.max(0, Math.min(24, surface.blurPx))}px`,
    '--fa-motion-speed': `${Math.max(0.4, Math.min(2.0, motion.speed))}`,
  };
}

export function formatCssVariablesExport(vars: Record<string, string>): string {
  const lines = Object.entries(vars).map(([key, val]) => `  ${key}: ${val};`);
  return `:root {\n${lines.join('\n')}\n}`;
}

export function parseImportedProfileJson(raw: string): {
  valid: boolean;
  palette?: ThemePaletteTokens;
  surface?: SurfaceStyleConfig;
  motion?: MotionConfig;
  isDark?: boolean;
} {
  try {
    const parsed = JSON.parse(raw) as Partial<SavedStudioProfile>;
    if (!parsed || typeof parsed !== 'object' || !parsed.palette) {
      return { valid: false };
    }
    const p = parsed.palette;
    const isValidHex = (val: unknown): val is string =>
      typeof val === 'string' && /^#?[0-9a-fA-F]{3,6}$/.test(val.trim());

    if (
      !isValidHex(p.bg) ||
      !isValidHex(p.bgAlt) ||
      !isValidHex(p.surface) ||
      !isValidHex(p.surfaceElevated) ||
      !isValidHex(p.primary) ||
      !isValidHex(p.accent) ||
      !isValidHex(p.text) ||
      !isValidHex(p.footerBg)
    ) {
      return { valid: false };
    }

    const palette: ThemePaletteTokens = {
      bg: normalizeHex(p.bg),
      bgAlt: normalizeHex(p.bgAlt),
      surface: normalizeHex(p.surface),
      surfaceElevated: normalizeHex(p.surfaceElevated),
      primary: normalizeHex(p.primary),
      accent: normalizeHex(p.accent),
      text: normalizeHex(p.text),
      footerBg: normalizeHex(p.footerBg),
    };

    const surface: SurfaceStyleConfig = {
      radiusPx:
        typeof parsed.surface?.radiusPx === 'number'
          ? Math.max(4, Math.min(32, parsed.surface.radiusPx))
          : DEFAULT_SURFACE_CONFIG.radiusPx,
      borderAlpha:
        typeof parsed.surface?.borderAlpha === 'number'
          ? Math.max(0.06, Math.min(0.45, parsed.surface.borderAlpha))
          : DEFAULT_SURFACE_CONFIG.borderAlpha,
      blurPx:
        typeof parsed.surface?.blurPx === 'number'
          ? Math.max(0, Math.min(20, parsed.surface.blurPx))
          : DEFAULT_SURFACE_CONFIG.blurPx,
    };

    const motionBase = MOTION_PRESETS[parsed.motion?.intensity ?? 'high'] ?? MOTION_PRESETS.high;
    const motion: MotionConfig = {
      ...motionBase,
      ...(parsed.motion ?? {}),
      speed:
        typeof parsed.motion?.speed === 'number'
          ? Math.max(0.4, Math.min(2.0, parsed.motion.speed))
          : motionBase.speed,
      stiffness:
        typeof parsed.motion?.stiffness === 'number'
          ? Math.max(80, Math.min(500, parsed.motion.stiffness))
          : motionBase.stiffness,
      damping:
        typeof parsed.motion?.damping === 'number'
          ? Math.max(8, Math.min(45, parsed.motion.damping))
          : motionBase.damping,
      particleCount:
        typeof parsed.motion?.particleCount === 'number'
          ? Math.max(0, Math.min(50, parsed.motion.particleCount))
          : motionBase.particleCount,
    };

    return {
      valid: true,
      palette,
      surface,
      motion,
      isDark: typeof parsed.isDark === 'boolean' ? parsed.isDark : isDarkColor(palette.bg),
    };
  } catch {
    return { valid: false };
  }
}
