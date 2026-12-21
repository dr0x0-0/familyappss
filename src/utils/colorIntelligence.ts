import type { MotionPresetId } from '../types/commandCenter';
import type {
  FullColorTokens,
  InteractiveEffectId,
  InterfaceTransitionId,
} from '../types/creativeStudio';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number; // 0 - 360
  s: number; // 0 - 100
  l: number; // 0 - 100
}

export function normalizeHex(hex: string, fallback = '#174D38'): string {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean}`.toUpperCase();
  }
  return fallback;
}

export function hexToRgb(hex: string): RgbColor {
  const clean = normalizeHex(hex).slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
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

export function hexToHsl(hex: string): HslColor {
  const { r: rRaw, g: gRaw, b: bRaw } = hexToRgb(hex);
  const r = rRaw / 255;
  const g = gRaw / 255;
  const b = bRaw / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lig = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;

  if (hue < 60) [r1, g1, b1] = [c, x, 0];
  else if (hue < 120) [r1, g1, b1] = [x, c, 0];
  else if (hue < 180) [r1, g1, b1] = [0, c, x];
  else if (hue < 240) [r1, g1, b1] = [0, x, c];
  else if (hue < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];

  return rgbToHex((r1 + m) * 255, (g1 + m) * 255, (b1 + m) * 255);
}

export function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha)).toFixed(2)})`;
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const conv = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * conv(r) + 0.7152 * conv(g) + 0.0722 * conv(b);
}

export function computeContrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function pickAccessibleForeground(bgHex: string): string {
  const whiteContrast = computeContrastRatio(bgHex, '#FFFFFF');
  const darkContrast = computeContrastRatio(bgHex, '#0B1612');
  return whiteContrast >= darkContrast ? '#FFFFFF' : '#0B1612';
}

export interface ColorHarmonySet {
  complementary: string[];
  analogous: string[];
  triadic: string[];
  splitComplementary: string[];
  monochromatic: string[];
}

export function generateColorHarmonies(seedHex: string): ColorHarmonySet {
  const { h, s, l } = hexToHsl(seedHex);
  const baseSat = Math.max(24, s);
  return {
    complementary: [normalizeHex(seedHex), hslToHex(h + 180, baseSat, l)],
    analogous: [
      hslToHex(h - 30, baseSat, l),
      normalizeHex(seedHex),
      hslToHex(h + 30, baseSat, l),
    ],
    triadic: [
      normalizeHex(seedHex),
      hslToHex(h + 120, baseSat, l),
      hslToHex(h + 240, baseSat, l),
    ],
    splitComplementary: [
      normalizeHex(seedHex),
      hslToHex(h + 150, baseSat, l),
      hslToHex(h + 210, baseSat, l),
    ],
    monochromatic: [
      hslToHex(h, Math.max(15, s - 12), Math.max(16, l - 22)),
      hslToHex(h, s, Math.max(20, l - 10)),
      normalizeHex(seedHex),
      hslToHex(h, Math.min(95, s + 6), Math.min(82, l + 14)),
      hslToHex(h, Math.max(12, s - 14), Math.min(92, l + 26)),
    ],
  };
}

export function createDefaultLightColorTokens(): FullColorTokens {
  return {
    primary: '#174D38',
    secondary: '#10382A',
    tertiary: '#2B6E52',
    accent: '#C6A96A',
    background: '#F7F3E9',
    surface: '#FFFFFF',
    surfaceElevated: '#FBF8F1',
    card: '#FFFFFF',
    sidebar: '#FBF8F1',
    navigation: '#F7F3E9',
    border: '#D5D1C4',
    text: '#16211B',
    textSecondary: '#2C3D34',
    textMuted: '#57625C',
    shadow: '#0E2019',
    glow: '#C6A96A',
    focus: '#C6A96A',
    selection: '#174D38',
    hover: '#EFE8D6',
    active: '#174D38',
    success: '#16A34A',
    warning: '#D97706',
    error: '#DC2626',
    info: '#0284C7',
    gradientStart: '#174D38',
    gradientEnd: '#C6A96A',
  };
}

export function createDefaultDarkColorTokens(): FullColorTokens {
  return {
    primary: '#2A9D6F',
    secondary: '#174D38',
    tertiary: '#38B886',
    accent: '#D4B778',
    background: '#07110D',
    surface: '#0D1D17',
    surfaceElevated: '#132820',
    card: '#0D1D17',
    sidebar: '#0A1712',
    navigation: '#091510',
    border: '#253D33',
    text: '#EFE9D9',
    textSecondary: '#D2CCB8',
    textMuted: '#9FB1A8',
    shadow: '#000000',
    glow: '#2A9D6F',
    focus: '#D4B778',
    selection: '#2A9D6F',
    hover: '#163026',
    active: '#2A9D6F',
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#38BDF8',
    gradientStart: '#10382A',
    gradientEnd: '#D4B778',
  };
}

/**
 * Generates a harmonious 26-token palette from any accent/primary seed hex
 * while guaranteeing AA+ readable surface/text contrast.
 */
export function generateCohesivePaletteFromAccent(
  accentSeedHex: string,
  isDark: boolean
): FullColorTokens {
  const { h, s } = hexToHsl(accentSeedHex);
  const safeSat = Math.max(28, Math.min(78, s));
  const compHue = (h + 38) % 360;

  if (isDark) {
    const bg = hslToHex(h, Math.min(26, Math.round(safeSat * 0.38)), 6);
    const surface = hslToHex(h, Math.min(28, Math.round(safeSat * 0.42)), 10);
    const elevated = hslToHex(h, Math.min(30, Math.round(safeSat * 0.44)), 14);
    const primary = hslToHex(h, Math.max(46, safeSat), 48);
    const accent = hslToHex(compHue, Math.max(42, Math.round(safeSat * 0.8)), 62);
    return {
      primary,
      secondary: hslToHex(h, safeSat, 32),
      tertiary: hslToHex((h + 18) % 360, safeSat, 54),
      accent,
      background: bg,
      surface,
      surfaceElevated: elevated,
      card: surface,
      sidebar: hslToHex(h, Math.min(28, Math.round(safeSat * 0.4)), 8),
      navigation: bg,
      border: hslToHex(h, 20, 24),
      text: '#F2EFE7',
      textSecondary: '#D1D7D3',
      textMuted: '#99A8A1',
      shadow: '#000000',
      glow: primary,
      focus: accent,
      selection: primary,
      hover: hslToHex(h, 24, 18),
      active: primary,
      success: '#22C55E',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#38BDF8',
      gradientStart: primary,
      gradientEnd: accent,
    };
  }

  const bg = hslToHex(h, Math.min(18, Math.round(safeSat * 0.25)), 96);
  const surface = '#FFFFFF';
  const elevated = hslToHex(h, Math.min(20, Math.round(safeSat * 0.28)), 98);
  const primary = hslToHex(h, Math.max(45, safeSat), 27);
  const accent = hslToHex(compHue, Math.max(40, Math.round(safeSat * 0.78)), 52);

  return {
    primary,
    secondary: hslToHex(h, safeSat, 20),
    tertiary: hslToHex((h + 18) % 360, safeSat, 38),
    accent,
    background: bg,
    surface,
    surfaceElevated: elevated,
    card: surface,
    sidebar: elevated,
    navigation: bg,
    border: hslToHex(h, 14, 82),
    text: '#131C18',
    textSecondary: '#2B3A33',
    textMuted: '#53615A',
    shadow: hslToHex(h, 25, 14),
    glow: accent,
    focus: accent,
    selection: primary,
    hover: hslToHex(h, 16, 91),
    active: primary,
    success: '#16A34A',
    warning: '#D97706',
    error: '#DC2626',
    info: '#0284C7',
    gradientStart: primary,
    gradientEnd: accent,
  };
}

export interface ContrastAuditIssue {
  id: string;
  pairLabelEn: string;
  pairLabelAr: string;
  fgHex: string;
  bgHex: string;
  ratio: number;
  requiredRatio: number;
  passed: boolean;
  suggestedFgHex: string;
  targetToken: keyof FullColorTokens;
}

export function auditPaletteAccessibility(tokens: FullColorTokens): ContrastAuditIssue[] {
  const pairs: Array<{
    id: string;
    pairLabelEn: string;
    pairLabelAr: string;
    fg: keyof FullColorTokens;
    bg: keyof FullColorTokens;
    requiredRatio: number;
  }> = [
    {
      id: 'text-on-bg',
      pairLabelEn: 'Body Text on Background',
      pairLabelAr: 'النص الأساسي فوق الخلفية',
      fg: 'text',
      bg: 'background',
      requiredRatio: 4.5,
    },
    {
      id: 'text-on-card',
      pairLabelEn: 'Body Text on Card Surface',
      pairLabelAr: 'النص الأساسي فوق البطاقة',
      fg: 'text',
      bg: 'card',
      requiredRatio: 4.5,
    },
    {
      id: 'muted-on-card',
      pairLabelEn: 'Muted Text on Card Surface',
      pairLabelAr: 'النص الثانوي فوق البطاقة',
      fg: 'textMuted',
      bg: 'card',
      requiredRatio: 3.5,
    },
    {
      id: 'primary-on-surface',
      pairLabelEn: 'Primary Color on Surface',
      pairLabelAr: 'اللون الأساسي فوق السطح',
      fg: 'primary',
      bg: 'surface',
      requiredRatio: 3.0,
    },
  ];

  return pairs.map((p) => {
    const fgHex = tokens[p.fg];
    const bgHex = tokens[p.bg];
    const ratio = computeContrastRatio(fgHex, bgHex);
    const bgLum = relativeLuminance(bgHex);
    const suggestedFgHex =
      bgLum > 0.45
        ? p.fg === 'textMuted'
          ? '#434E48'
          : p.fg === 'primary'
          ? hslToHex(hexToHsl(fgHex).h, Math.max(45, hexToHsl(fgHex).s), 26)
          : '#111815'
        : p.fg === 'textMuted'
        ? '#B3C0B9'
        : p.fg === 'primary'
        ? hslToHex(hexToHsl(fgHex).h, Math.max(45, hexToHsl(fgHex).s), 58)
        : '#F4F1EA';

    return {
      id: p.id,
      pairLabelEn: p.pairLabelEn,
      pairLabelAr: p.pairLabelAr,
      fgHex,
      bgHex,
      ratio,
      requiredRatio: p.requiredRatio,
      passed: ratio >= p.requiredRatio,
      suggestedFgHex,
      targetToken: p.fg,
    };
  });
}

// ---------------------------------------------------------------------------
// Deterministic "Surprise Me" & "Creative Variation Generator"
// ---------------------------------------------------------------------------
const SURPRISE_SEEDS: Array<{
  titleEn: string;
  titleAr: string;
  accentHex: string;
  ambientId: MotionPresetId;
  transitionId: InterfaceTransitionId;
  effects: InteractiveEffectId[];
  radiusPx: number;
  shadowIntensity: number;
}> = [
  {
    titleEn: 'Royal Botanical Sanctuary',
    titleAr: 'واحة الزمرد والذهب الملكي',
    accentHex: '#1B5E43',
    ambientId: 'emerald_atmosphere',
    transitionId: 'cinematic_fade',
    effects: ['cursor_spotlight', 'hover_lift', 'focus_halo'],
    radiusPx: 16,
    shadowIntensity: 32,
  },
  {
    titleEn: 'Nordic Aurora Lab',
    titleAr: 'مختبر الشفق القطبي الهادئ',
    accentHex: '#0F766E',
    ambientId: 'aurora_flow',
    transitionId: 'blur_transition',
    effects: ['interactive_glow', 'highlight_sweep', 'depth_parallax'],
    radiusPx: 18,
    shadowIntensity: 40,
  },
  {
    titleEn: 'Architectural Sapphire',
    titleAr: 'الياقوت المعماري المنضبط',
    accentHex: '#1E40AF',
    ambientId: 'spatial_grid',
    transitionId: 'smooth_slide',
    effects: ['animated_border', 'hover_lift', 'focus_halo'],
    radiusPx: 12,
    shadowIntensity: 24,
  },
  {
    titleEn: 'Warm Amber Atelier',
    titleAr: 'محترف العنبر الدافئ',
    accentHex: '#B45309',
    ambientId: 'forest_light',
    transitionId: 'soft_expansion',
    effects: ['soft_reflection', 'card_tilt', 'cursor_spotlight'],
    radiusPx: 20,
    shadowIntensity: 36,
  },
  {
    titleEn: 'Celestial Constellation',
    titleAr: 'كوكبة النجوم الرقمية',
    accentHex: '#0E7490',
    ambientId: 'digital_constellation',
    transitionId: 'perspective_reveal',
    effects: ['interactive_particles', 'magnetic_hover', 'interactive_glow'],
    radiusPx: 16,
    shadowIntensity: 44,
  },
  {
    titleEn: 'Precision Neural Slate',
    titleAr: 'الشبكة العصبية الدقيقة',
    accentHex: '#047857',
    ambientId: 'neural_network',
    transitionId: 'staggered_reveal',
    effects: ['animated_border', 'ripple', 'focus_halo'],
    radiusPx: 10,
    shadowIntensity: 22,
  },
  {
    titleEn: 'Liquid Glass Mirage',
    titleAr: 'مرآة الزجاج الانسيابي',
    accentHex: '#334155',
    ambientId: 'liquid_motion',
    transitionId: 'morph_transition',
    effects: ['perspective_surface', 'soft_reflection', 'liquid_cursor_trail'],
    radiusPx: 22,
    shadowIntensity: 38,
  },
  {
    titleEn: 'Burgundy Editorial Ink',
    titleAr: 'حبر العنّاب التحريري',
    accentHex: '#881337',
    ambientId: 'flowing_silk',
    transitionId: 'scale_reveal',
    effects: ['hover_lift', 'highlight_sweep', 'focus_halo'],
    radiusPx: 14,
    shadowIntensity: 28,
  },
];

export interface GeneratedSurpriseConfig {
  titleEn: string;
  titleAr: string;
  colors: FullColorTokens;
  ambientId: MotionPresetId;
  transitionId: InterfaceTransitionId;
  interactiveEffects: InteractiveEffectId[];
  cornerRadiusPx: number;
  shadowIntensity: number;
}

export function generateSurpriseConfiguration(
  seedIndex: number,
  isDark: boolean
): GeneratedSurpriseConfig {
  const chosen = SURPRISE_SEEDS[Math.abs(seedIndex) % SURPRISE_SEEDS.length];
  return {
    titleEn: chosen.titleEn,
    titleAr: chosen.titleAr,
    colors: generateCohesivePaletteFromAccent(chosen.accentHex, isDark),
    ambientId: chosen.ambientId,
    transitionId: chosen.transitionId,
    interactiveEffects: [...chosen.effects],
    cornerRadiusPx: chosen.radiusPx,
    shadowIntensity: chosen.shadowIntensity,
  };
}

export interface CreativeVariationOption {
  styleKey:
    | 'elegant'
    | 'futuristic'
    | 'minimal'
    | 'cinematic'
    | 'atmospheric'
    | 'colorful'
    | 'professional'
    | 'experimental';
  labelEn: string;
  labelAr: string;
  palette: Partial<FullColorTokens>;
  atmosphereId: MotionPresetId;
  transitionId: InterfaceTransitionId;
  cardStyle: 'elevated' | 'bordered' | 'glass' | 'flat';
  shadowIntensity: number;
}

export function generateCreativeVariations(
  baseTokens: FullColorTokens,
  isDark: boolean
): CreativeVariationOption[] {
  const { h } = hexToHsl(baseTokens.primary);
  const compHex = hslToHex((h + 180) % 360, 56, isDark ? 50 : 34);
  const triadHex = hslToHex((h + 120) % 360, 62, isDark ? 52 : 34);
  const analogHex = hslToHex((h + 34) % 360, 54, isDark ? 52 : 32);

  return [
    {
      styleKey: 'elegant',
      labelEn: 'Elegant Signature',
      labelAr: 'أنيق متزن',
      palette: generateCohesivePaletteFromAccent('#174D38', isDark),
      atmosphereId: 'emerald_atmosphere',
      transitionId: 'cinematic_fade',
      cardStyle: 'bordered',
      shadowIntensity: 26,
    },
    {
      styleKey: 'futuristic',
      labelEn: 'Futuristic Vector',
      labelAr: 'مستقبلي هندسي',
      palette: generateCohesivePaletteFromAccent('#0284C7', isDark),
      atmosphereId: 'neural_network',
      transitionId: 'perspective_reveal',
      cardStyle: 'glass',
      shadowIntensity: 48,
    },
    {
      styleKey: 'minimal',
      labelEn: 'Minimal Studio',
      labelAr: 'بسيط مركز',
      palette: generateCohesivePaletteFromAccent('#334155', isDark),
      atmosphereId: 'minimal_ambient',
      transitionId: 'focus_transition',
      cardStyle: 'flat',
      shadowIntensity: 8,
    },
    {
      styleKey: 'cinematic',
      labelEn: 'Cinematic Depth',
      labelAr: 'سينمائي عميق',
      palette: generateCohesivePaletteFromAccent('#854D0E', isDark),
      atmosphereId: 'deep_space',
      transitionId: 'depth_shift',
      cardStyle: 'elevated',
      shadowIntensity: 62,
    },
    {
      styleKey: 'atmospheric',
      labelEn: 'Atmospheric Nebula',
      labelAr: 'ضبابي محيطي',
      palette: generateCohesivePaletteFromAccent(analogHex, isDark),
      atmosphereId: 'soft_nebula',
      transitionId: 'blur_transition',
      cardStyle: 'glass',
      shadowIntensity: 40,
    },
    {
      styleKey: 'colorful',
      labelEn: 'Chromatic Vibrant',
      labelAr: 'لوني حيوي',
      palette: generateCohesivePaletteFromAccent(triadHex, isDark),
      atmosphereId: 'chromatic_waves',
      transitionId: 'elastic_motion',
      cardStyle: 'elevated',
      shadowIntensity: 45,
    },
    {
      styleKey: 'professional',
      labelEn: 'Executive Slate',
      labelAr: 'تنفيذي رسمي',
      palette: generateCohesivePaletteFromAccent('#1E3A5F', isDark),
      atmosphereId: 'spatial_grid',
      transitionId: 'smooth_slide',
      cardStyle: 'bordered',
      shadowIntensity: 20,
    },
    {
      styleKey: 'experimental',
      labelEn: 'Dynamic Mesh Lab',
      labelAr: 'تجريبي حركي',
      palette: generateCohesivePaletteFromAccent(compHex, isDark),
      atmosphereId: 'dynamic_mesh',
      transitionId: 'morph_transition',
      cardStyle: 'glass',
      shadowIntensity: 54,
    },
  ];
}
