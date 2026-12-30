import { createDefaultPreferences } from '../data/commandCenterData';
import type { DeveloperPreferencesDoc } from '../types/commandCenter';
import { BLUEPRINT_CONSTRAINTS } from './ownerPortal';
import { sanitizePlainText } from './validation';

const VALID_AVATAR_TONES = new Set(['emerald', 'gold', 'slate']);
const VALID_WELCOME_CADENCES = new Set(['every_entry', 'once_per_day', 'first_login', 'disabled']);
const VALID_SESSION_FOCUSES = new Set([
  'product_development',
  'website_improvements',
  'application_management',
  'visual_design',
  'content_preparation',
  'maintenance',
]);
const VALID_THEME_MODES = new Set(['light', 'dark', 'system']);
const VALID_ACCENT_KEYS = new Set(['emerald', 'gold', 'neutral', 'custom']);
const VALID_DENSITIES = new Set(['compact', 'spacious']);
const VALID_NAV_LAYOUTS = new Set(['sidebar', 'top']);
const VALID_PERF_MODES = new Set(['premium', 'balanced', 'efficient', 'reduced']);
const VALID_MOTION_PRESET_IDS = new Set([
  'emerald_atmosphere',
  'aurora_flow',
  'particle_universe',
  'neural_network',
  'organic_drift',
  'floating_geometry',
  'liquid_motion',
  'ambient_shimmer',
  'light_waves',
  'soft_nebula',
  'digital_constellation',
  'flowing_silk',
  'atmospheric_fog',
  'abstract_rings',
  'spatial_grid',
  'chromatic_waves',
  'minimal_ambient',
  'deep_space',
  'forest_light',
  'dynamic_mesh',
  'geometric_motion',
  'liquid_glass',
  'cinematic_depth',
  'minimal_motion',
  'developer_matrix',
  'ambient_nature',
]);
const VALID_HOVER_STYLES = new Set(['lift', 'glow', 'scale', 'border', 'none']);
const VALID_ENTRANCE_ANIMS = new Set(['fade_rise', 'spring_pop', 'slide_crisp', 'instant']);
const VALID_CARD_MOTIONS = new Set(['responsive', 'subtle', 'static']);

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function safeText(value: unknown, maxLen: number): string {
  return sanitizePlainText(String(value ?? '')).slice(0, maxLen);
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (isPlainRecord(value)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

export function resolveDeveloperPrefDocId(prefs: DeveloperPreferencesDoc, effectiveOwnerUid: string): string {
  if (BLUEPRINT_CONSTRAINTS.idRegex.test(effectiveOwnerUid)) {
    return effectiveOwnerUid;
  }
  if (BLUEPRINT_CONSTRAINTS.idRegex.test(String(prefs.id ?? ''))) {
    return String(prefs.id);
  }
  return 'owner';
}

export function buildDeveloperPreferencesWritePayload(
  prefs: DeveloperPreferencesDoc,
  effectiveOwnerUid: string
) {
  const cleanId = resolveDeveloperPrefDocId(prefs, effectiveOwnerUid);
  const identity: Record<string, unknown> = isPlainRecord(prefs.identity) ? prefs.identity : {};
  const welcome: Record<string, unknown> = isPlainRecord(prefs.welcome) ? prefs.welcome : {};
  const appearance: Record<string, unknown> = isPlainRecord(prefs.appearance) ? prefs.appearance : {};
  const motionStudio: Record<string, unknown> = isPlainRecord(prefs.motionStudio) ? prefs.motionStudio : {};
  const layout: Record<string, unknown> = isPlainRecord(prefs.layout) ? prefs.layout : {};

  const displayName = safeText(identity.displayName, 60) || 'Developer';
  const defaults = createDefaultPreferences(effectiveOwnerUid, displayName);

  const rawHex = String(appearance.customAccentHex ?? '').trim();
  const sanitizedHex = /^#[0-9a-fA-F]{6}$/.test(rawHex)
    ? rawHex.toUpperCase()
    : '#174D38';

  const cleanWidgets = Array.isArray(layout.widgets)
    ? layout.widgets
        .filter((w): w is Record<string, unknown> => isPlainRecord(w))
        .slice(0, 12)
        .map((w) => stripUndefinedDeep(w))
        .filter((w): w is Record<string, unknown> => isPlainRecord(w))
    : [];
  const safeWidgets = cleanWidgets.length > 0 ? cleanWidgets : defaults.layout.widgets;

  const cleanPinnedTools = Array.isArray(layout.pinnedTools)
    ? layout.pinnedTools
        .filter((t): t is DeveloperPreferencesDoc['layout']['pinnedTools'][number] =>
          typeof t === 'string' && t.trim().length > 0 && t.trim().length <= 32
        )
        .map((t) => t.trim())
        .slice(0, 10)
    : [];

  const cleanSavedLayouts = Array.isArray(layout.savedLayouts)
    ? layout.savedLayouts
        .filter((l): l is Record<string, unknown> => isPlainRecord(l))
        .slice(0, 10)
        .map((l) => stripUndefinedDeep(l))
        .filter((l): l is Record<string, unknown> => isPlainRecord(l))
    : [];

  const cleanCustomProfiles = Array.isArray(prefs.customMotionProfiles)
    ? prefs.customMotionProfiles
        .filter((p) => isPlainRecord(p))
        .slice(0, 12)
        .map((p) => stripUndefinedDeep(p))
        .filter((p) => isPlainRecord(p))
    : [];

  const avatarTone = VALID_AVATAR_TONES.has(String(identity.avatarTone ?? ''))
    ? (identity.avatarTone as DeveloperPreferencesDoc['identity']['avatarTone'])
    : 'emerald';

  const cadence = VALID_WELCOME_CADENCES.has(String(welcome.cadence ?? ''))
    ? (welcome.cadence as DeveloperPreferencesDoc['welcome']['cadence'])
    : 'every_entry';

  const sessionFocus = VALID_SESSION_FOCUSES.has(String(welcome.sessionFocus ?? ''))
    ? (welcome.sessionFocus as DeveloperPreferencesDoc['welcome']['sessionFocus'])
    : 'product_development';

  const themeMode = VALID_THEME_MODES.has(String(appearance.themeMode ?? ''))
    ? (appearance.themeMode as DeveloperPreferencesDoc['appearance']['themeMode'])
    : 'light';

  const accentKey = VALID_ACCENT_KEYS.has(String(appearance.accentKey ?? ''))
    ? (appearance.accentKey as DeveloperPreferencesDoc['appearance']['accentKey'])
    : 'emerald';

  const density = VALID_DENSITIES.has(String(appearance.density ?? ''))
    ? (appearance.density as DeveloperPreferencesDoc['appearance']['density'])
    : 'spacious';

  const navLayout = VALID_NAV_LAYOUTS.has(String(appearance.navLayout ?? ''))
    ? (appearance.navLayout as DeveloperPreferencesDoc['appearance']['navLayout'])
    : 'sidebar';

  const performanceMode = VALID_PERF_MODES.has(String(appearance.performanceMode ?? ''))
    ? (appearance.performanceMode as DeveloperPreferencesDoc['appearance']['performanceMode'])
    : 'balanced';

  const presetId = VALID_MOTION_PRESET_IDS.has(String(motionStudio.presetId ?? ''))
    ? (motionStudio.presetId as DeveloperPreferencesDoc['motionStudio']['presetId'])
    : 'emerald_atmosphere';

  const hoverStyle = VALID_HOVER_STYLES.has(String(motionStudio.hoverStyle ?? ''))
    ? (motionStudio.hoverStyle as DeveloperPreferencesDoc['motionStudio']['hoverStyle'])
    : 'lift';

  const entranceAnimation = VALID_ENTRANCE_ANIMS.has(String(motionStudio.entranceAnimation ?? ''))
    ? (motionStudio.entranceAnimation as DeveloperPreferencesDoc['motionStudio']['entranceAnimation'])
    : 'fade_rise';

  const cardMotion = VALID_CARD_MOTIONS.has(String(motionStudio.cardMotion ?? ''))
    ? (motionStudio.cardMotion as DeveloperPreferencesDoc['motionStudio']['cardMotion'])
    : 'subtle';

  const rawLastTab = String(layout.lastActiveTab ?? 'home').trim();
  const lastActiveTab = (rawLastTab || 'home').slice(0, 32);

  return {
    id: cleanId,
    ownerId: effectiveOwnerUid,
    identity: {
      displayName,
      roleTitleEn: safeText(identity.roleTitleEn, 80),
      roleTitleAr: safeText(identity.roleTitleAr, 80),
      statusNoteEn: safeText(identity.statusNoteEn, 120),
      statusNoteAr: safeText(identity.statusNoteAr, 120),
      avatarInitials: safeText(identity.avatarInitials, 4) || 'ME',
      avatarTone,
      showIdentityCard: Boolean(identity.showIdentityCard),
      cardExpanded: Boolean(identity.cardExpanded),
    },
    welcome: {
      cadence,
      showWelcomePanel: Boolean(welcome.showWelcomePanel),
      showExitSummary: Boolean(welcome.showExitSummary),
      sessionFocus,
    },
    appearance: {
      themeMode,
      accentKey,
      customAccentHex: sanitizedHex,
      backgroundIntensity: Math.round(clampNum(appearance.backgroundIntensity, 0, 100, 70)),
      surfaceTransparency: Math.round(clampNum(appearance.surfaceTransparency, 60, 100, 94)),
      borderStrength: Math.round(clampNum(appearance.borderStrength, 5, 45, 14)),
      cardDepth: Math.round(clampNum(appearance.cardDepth, 0, 3, 1)),
      cornerRadiusPx: Math.round(clampNum(appearance.cornerRadiusPx, 6, 28, 16)),
      shadowIntensity: Math.round(clampNum(appearance.shadowIntensity, 0, 100, 32)),
      typographyScale: Math.round(clampNum(appearance.typographyScale, 85, 120, 100)),
      density,
      navLayout,
      performanceMode,
    },
    motionStudio: {
      presetId,
      intensity: Math.round(clampNum(motionStudio.intensity, 0, 100, 62)),
      speed: Number(clampNum(motionStudio.speed, 0.3, 2.0, 0.9).toFixed(2)),
      backgroundMovement: Math.round(clampNum(motionStudio.backgroundMovement, 0, 100, 60)),
      particleDensity: Math.round(clampNum(motionStudio.particleDensity, 0, 100, 45)),
      glowIntensity: Math.round(clampNum(motionStudio.glowIntensity, 0, 100, 55)),
      parallaxStrength: Math.round(clampNum(motionStudio.parallaxStrength, 0, 100, 35)),
      transitionDurationMs: Math.round(clampNum(motionStudio.transitionDurationMs, 60, 700, 260)),
      hoverStyle,
      entranceAnimation,
      ambientEffects: Boolean(motionStudio.ambientEffects),
      cursorEffects: Boolean(motionStudio.cursorEffects),
      animatedBorders: Boolean(motionStudio.animatedBorders),
      cardMotion,
      depthEffects: Boolean(motionStudio.depthEffects),
    },
    customMotionProfiles: cleanCustomProfiles,
    layout: {
      widgets: safeWidgets,
      pinnedTools: cleanPinnedTools,
      savedLayouts: cleanSavedLayouts,
      lastActiveTab,
      lastEditedLabelEn: safeText(layout.lastEditedLabelEn, 140),
      lastEditedLabelAr: safeText(layout.lastEditedLabelAr, 140),
    },
  };
}
