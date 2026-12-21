export interface ThemePaletteTokens {
  bg: string;
  bgAlt: string;
  surface: string;
  surfaceElevated: string;
  primary: string;
  accent: string;
  text: string;
  footerBg: string;
}

export interface SurfaceStyleConfig {
  radiusPx: number;
  borderAlpha: number;
  blurPx: number;
}

export type EntranceStyle = 'rise' | 'spring' | 'flip3d' | 'glide' | 'blur';

export type MotionIntensity = 'calm' | 'balanced' | 'high' | 'kinetic';

export interface MotionConfig {
  intensity: MotionIntensity;
  entranceStyle: EntranceStyle;
  speed: number; // 0.4 to 2.0
  stiffness: number; // 100 to 450
  damping: number; // 10 to 40
  particleCount: number; // 0 to 45
  parallaxDepth: number; // 0 to 32
  tiltAngle: number; // 0 to 14
  particlesEnabled: boolean;
  orbitsEnabled: boolean;
  tiltEnabled: boolean;
  emblemMotionEnabled: boolean;
  progressRibbonEnabled: boolean;
}

export interface StudioThemePreset {
  id: string;
  name: {
    en: string;
    ar: string;
  };
  isDark: boolean;
  palette: ThemePaletteTokens;
  surface: SurfaceStyleConfig;
}

export interface SavedStudioProfile {
  id: string;
  name: string;
  createdAt: number;
  isDark: boolean;
  palette: ThemePaletteTokens;
  surface: SurfaceStyleConfig;
  motion: MotionConfig;
}
