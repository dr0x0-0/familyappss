import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import type {
  ActivityCategory,
  DeveloperActivityItem,
  DeveloperNoteItem,
  DeveloperPreferencesDoc,
  NotePriority,
  SessionFocusArea,
} from '../types/commandCenter';
import { createDefaultPreferences } from '../data/commandCenterData';
import { BLUEPRINT_CONSTRAINTS } from '../utils/ownerPortal';
import { sanitizePlainText } from '../utils/validation';

const PREF_CACHE_PREFIX = 'fa_cmd_prefs_v2_';
const NOTES_CACHE_PREFIX = 'fa_cmd_notes_v2_';
const ACTIVITY_CACHE_PREFIX = 'fa_cmd_activity_v2_';

function toMillis(ts: unknown): number {
  if (!ts) return Date.now();
  if (typeof ts === 'number') return ts;
  if (typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return Date.now();
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
}

export function readCachedPreferences(ownerUid: string, displayName?: string | null): DeveloperPreferencesDoc {
  const defaults = createDefaultPreferences(ownerUid, displayName);
  try {
    const raw = window.localStorage.getItem(`${PREF_CACHE_PREFIX}${ownerUid}`);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<DeveloperPreferencesDoc>;
    return {
      ...defaults,
      ...parsed,
      id: ownerUid,
      ownerId: ownerUid,
      identity: { ...defaults.identity, ...(parsed.identity || {}) },
      welcome: { ...defaults.welcome, ...(parsed.welcome || {}) },
      appearance: { ...defaults.appearance, ...(parsed.appearance || {}) },
      motionStudio: { ...defaults.motionStudio, ...(parsed.motionStudio || {}) },
      customMotionProfiles: Array.isArray(parsed.customMotionProfiles)
        ? parsed.customMotionProfiles.slice(0, 12)
        : defaults.customMotionProfiles,
      layout: {
        ...defaults.layout,
        ...(parsed.layout || {}),
        widgets:
          Array.isArray(parsed.layout?.widgets) && parsed.layout.widgets.length > 0
            ? parsed.layout.widgets
            : defaults.layout.widgets,
        pinnedTools: Array.isArray(parsed.layout?.pinnedTools)
          ? parsed.layout.pinnedTools.slice(0, 10)
          : defaults.layout.pinnedTools,
        savedLayouts:
          Array.isArray(parsed.layout?.savedLayouts) && parsed.layout.savedLayouts.length > 0
            ? parsed.layout.savedLayouts.slice(0, 10)
            : defaults.layout.savedLayouts,
      },
    };
  } catch {
    return defaults;
  }
}

export function cachePreferencesLocally(prefs: DeveloperPreferencesDoc): void {
  try {
    window.localStorage.setItem(`${PREF_CACHE_PREFIX}${prefs.ownerId}`, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota restrictions
  }
}

export async function fetchDeveloperPreferences(
  ownerUid: string,
  displayName?: string | null
): Promise<DeveloperPreferencesDoc> {
  const path = `dev_preferences/${ownerUid}`;
  const defaults = createDefaultPreferences(ownerUid, displayName);
  try {
    const snap = await getDoc(doc(db, 'dev_preferences', ownerUid));
    if (!snap.exists()) {
      return readCachedPreferences(ownerUid, displayName);
    }
    const d = snap.data();
    const merged: DeveloperPreferencesDoc = {
      id: String(d.id || ownerUid),
      ownerId: String(d.ownerId || ownerUid),
      identity: { ...defaults.identity, ...(d.identity || {}) },
      welcome: { ...defaults.welcome, ...(d.welcome || {}) },
      appearance: { ...defaults.appearance, ...(d.appearance || {}) },
      motionStudio: { ...defaults.motionStudio, ...(d.motionStudio || {}) },
      customMotionProfiles: Array.isArray(d.customMotionProfiles)
        ? d.customMotionProfiles.slice(0, 12)
        : defaults.customMotionProfiles,
      layout: {
        ...defaults.layout,
        ...(d.layout || {}),
        widgets:
          Array.isArray(d.layout?.widgets) && d.layout.widgets.length > 0
            ? d.layout.widgets
            : defaults.layout.widgets,
        pinnedTools: Array.isArray(d.layout?.pinnedTools)
          ? d.layout.pinnedTools.slice(0, 10)
          : defaults.layout.pinnedTools,
        savedLayouts:
          Array.isArray(d.layout?.savedLayouts) && d.layout.savedLayouts.length > 0
            ? d.layout.savedLayouts.slice(0, 10)
            : defaults.layout.savedLayouts,
      },
      updatedAtMs: toMillis(d.updatedAt),
    };
    cachePreferencesLocally(merged);
    return merged;
  } catch (error) {
    // Throw structured FirestoreErrorInfo only on genuine permission errors; offline gracefully returns cache
    if (error instanceof Error && /permission|insufficient/i.test(error.message)) {
      handleFirestoreError(error, OperationType.GET, path);
    }
    return readCachedPreferences(ownerUid, displayName);
  }
}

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

function stripUndefinedDeep<T>(value: T): T {
  try {
    return JSON.parse(JSON.stringify(value)) as T;
  } catch {
    return value;
  }
}

export async function saveDeveloperPreferences(prefs: DeveloperPreferencesDoc): Promise<void> {
  const effectiveOwnerUid = auth.currentUser?.uid || prefs.ownerId;
  const cleanId = BLUEPRINT_CONSTRAINTS.idRegex.test(effectiveOwnerUid)
    ? effectiveOwnerUid
    : prefs.id;
  const path = `dev_preferences/${cleanId}`;
  const defaults = createDefaultPreferences(effectiveOwnerUid, prefs.identity.displayName);
  cachePreferencesLocally({ ...prefs, id: cleanId, ownerId: effectiveOwnerUid });
  try {
    const rawHex = String(prefs.appearance.customAccentHex || '').trim();
    const sanitizedHex = /^#[0-9a-fA-F]{6}$/.test(rawHex)
      ? rawHex.toUpperCase()
      : '#174D38';

    const cleanWidgets = Array.isArray(prefs.layout.widgets)
      ? prefs.layout.widgets
          .filter((w) => w && typeof w === 'object' && !Array.isArray(w))
          .slice(0, 12)
          .map((w) => stripUndefinedDeep(w))
      : [];
    const safeWidgets = cleanWidgets.length > 0 ? cleanWidgets : defaults.layout.widgets;

    const cleanPinnedTools = Array.isArray(prefs.layout.pinnedTools)
      ? prefs.layout.pinnedTools
          .filter((t): t is DeveloperPreferencesDoc['layout']['pinnedTools'][number] =>
            typeof t === 'string' && t.trim().length > 0
          )
          .slice(0, 10)
      : [];

    const cleanSavedLayouts = Array.isArray(prefs.layout.savedLayouts)
      ? prefs.layout.savedLayouts
          .filter((l) => l && typeof l === 'object' && !Array.isArray(l))
          .slice(0, 10)
          .map((l) => stripUndefinedDeep(l))
      : [];

    const cleanCustomProfiles = Array.isArray(prefs.customMotionProfiles)
      ? prefs.customMotionProfiles
          .filter((p) => p && typeof p === 'object' && !Array.isArray(p))
          .slice(0, 12)
          .map((p) => stripUndefinedDeep(p))
      : [];

    await setDoc(doc(db, 'dev_preferences', cleanId), {
      id: cleanId,
      ownerId: effectiveOwnerUid,
      identity: {
        displayName: sanitizePlainText(prefs.identity.displayName).slice(0, 60) || 'Developer',
        roleTitleEn: sanitizePlainText(prefs.identity.roleTitleEn).slice(0, 80),
        roleTitleAr: sanitizePlainText(prefs.identity.roleTitleAr).slice(0, 80),
        statusNoteEn: sanitizePlainText(prefs.identity.statusNoteEn).slice(0, 120),
        statusNoteAr: sanitizePlainText(prefs.identity.statusNoteAr).slice(0, 120),
        avatarInitials: sanitizePlainText(prefs.identity.avatarInitials).slice(0, 4) || 'ME',
        avatarTone: VALID_AVATAR_TONES.has(prefs.identity.avatarTone)
          ? prefs.identity.avatarTone
          : 'emerald',
        showIdentityCard: Boolean(prefs.identity.showIdentityCard),
        cardExpanded: Boolean(prefs.identity.cardExpanded),
      },
      welcome: {
        cadence: VALID_WELCOME_CADENCES.has(prefs.welcome.cadence)
          ? prefs.welcome.cadence
          : 'every_entry',
        showWelcomePanel: Boolean(prefs.welcome.showWelcomePanel),
        showExitSummary: Boolean(prefs.welcome.showExitSummary),
        sessionFocus: VALID_SESSION_FOCUSES.has(prefs.welcome.sessionFocus)
          ? prefs.welcome.sessionFocus
          : 'product_development',
      },
      appearance: {
        themeMode: VALID_THEME_MODES.has(prefs.appearance.themeMode)
          ? prefs.appearance.themeMode
          : 'light',
        accentKey: VALID_ACCENT_KEYS.has(prefs.appearance.accentKey)
          ? prefs.appearance.accentKey
          : 'emerald',
        customAccentHex: sanitizedHex,
        backgroundIntensity: Math.round(clampNum(prefs.appearance.backgroundIntensity, 0, 100, 70)),
        surfaceTransparency: Math.round(clampNum(prefs.appearance.surfaceTransparency, 60, 100, 94)),
        borderStrength: Math.round(clampNum(prefs.appearance.borderStrength, 5, 45, 14)),
        cardDepth: Math.round(clampNum(prefs.appearance.cardDepth, 0, 3, 1)),
        cornerRadiusPx: Math.round(clampNum(prefs.appearance.cornerRadiusPx, 6, 28, 16)),
        shadowIntensity: Math.round(clampNum(prefs.appearance.shadowIntensity, 0, 100, 32)),
        typographyScale: Math.round(clampNum(prefs.appearance.typographyScale, 85, 120, 100)),
        density: VALID_DENSITIES.has(prefs.appearance.density)
          ? prefs.appearance.density
          : 'spacious',
        navLayout: VALID_NAV_LAYOUTS.has(prefs.appearance.navLayout)
          ? prefs.appearance.navLayout
          : 'sidebar',
        performanceMode: VALID_PERF_MODES.has(prefs.appearance.performanceMode)
          ? prefs.appearance.performanceMode
          : 'balanced',
      },
      motionStudio: {
        presetId: VALID_MOTION_PRESET_IDS.has(prefs.motionStudio.presetId)
          ? prefs.motionStudio.presetId
          : 'emerald_atmosphere',
        intensity: Math.round(clampNum(prefs.motionStudio.intensity, 0, 100, 62)),
        speed: Number(clampNum(prefs.motionStudio.speed, 0.3, 2.0, 0.9).toFixed(2)),
        backgroundMovement: Math.round(clampNum(prefs.motionStudio.backgroundMovement, 0, 100, 60)),
        particleDensity: Math.round(clampNum(prefs.motionStudio.particleDensity, 0, 100, 45)),
        glowIntensity: Math.round(clampNum(prefs.motionStudio.glowIntensity, 0, 100, 55)),
        parallaxStrength: Math.round(clampNum(prefs.motionStudio.parallaxStrength, 0, 100, 35)),
        transitionDurationMs: Math.round(clampNum(prefs.motionStudio.transitionDurationMs, 60, 700, 260)),
        hoverStyle: VALID_HOVER_STYLES.has(prefs.motionStudio.hoverStyle)
          ? prefs.motionStudio.hoverStyle
          : 'lift',
        entranceAnimation: VALID_ENTRANCE_ANIMS.has(prefs.motionStudio.entranceAnimation)
          ? prefs.motionStudio.entranceAnimation
          : 'fade_rise',
        ambientEffects: Boolean(prefs.motionStudio.ambientEffects),
        cursorEffects: Boolean(prefs.motionStudio.cursorEffects),
        animatedBorders: Boolean(prefs.motionStudio.animatedBorders),
        cardMotion: VALID_CARD_MOTIONS.has(prefs.motionStudio.cardMotion)
          ? prefs.motionStudio.cardMotion
          : 'subtle',
        depthEffects: Boolean(prefs.motionStudio.depthEffects),
      },
      customMotionProfiles: cleanCustomProfiles,
      layout: {
        widgets: safeWidgets,
        pinnedTools: cleanPinnedTools,
        savedLayouts: cleanSavedLayouts,
        lastActiveTab: String(prefs.layout.lastActiveTab || 'home').slice(0, 32),
        lastEditedLabelEn: sanitizePlainText(prefs.layout.lastEditedLabelEn).slice(0, 140),
        lastEditedLabelAr: sanitizePlainText(prefs.layout.lastEditedLabelAr).slice(0, 140),
      },
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------------------------------------------------------------------------
// Private Developer Notes & Checklists (`dev_notes`)
// ---------------------------------------------------------------------------
export async function fetchDeveloperNotes(ownerUid: string): Promise<DeveloperNoteItem[]> {
  const path = 'dev_notes';
  try {
    const q = query(
      collection(db, 'dev_notes'),
      where('ownerId', '==', ownerUid),
      limit(60)
    );
    const snap = await getDocs(q);
    const notes: DeveloperNoteItem[] = snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: String(d.id || docSnap.id),
        ownerId: String(d.ownerId || ownerUid),
        title: String(d.title || ''),
        body: String(d.body || ''),
        pinned: Boolean(d.pinned),
        priority: (d.priority as NotePriority) || 'normal',
        focusArea: (d.focusArea as SessionFocusArea) || 'product_development',
        reminderLabel: String(d.reminderLabel || ''),
        checklist: Array.isArray(d.checklist) ? d.checklist : [],
        createdAtMs: toMillis(d.createdAt),
        updatedAtMs: toMillis(d.updatedAt),
      };
    });
    const sorted = notes.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAtMs - a.updatedAtMs;
    });
    try {
      window.localStorage.setItem(`${NOTES_CACHE_PREFIX}${ownerUid}`, JSON.stringify(sorted));
    } catch {
      // Ignore
    }
    return sorted;
  } catch (error) {
    if (error instanceof Error && /permission|insufficient/i.test(error.message)) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
    try {
      const raw = window.localStorage.getItem(`${NOTES_CACHE_PREFIX}${ownerUid}`);
      return raw ? (JSON.parse(raw) as DeveloperNoteItem[]) : [];
    } catch {
      return [];
    }
  }
}

export async function saveDeveloperNote(
  note: Omit<DeveloperNoteItem, 'id' | 'createdAtMs' | 'updatedAtMs'> & {
    id?: string;
    isNew?: boolean;
  }
): Promise<DeveloperNoteItem> {
  const cleanId =
    note.id && BLUEPRINT_CONSTRAINTS.idRegex.test(note.id) ? note.id : makeDocId('note');
  const path = `dev_notes/${cleanId}`;
  const isNew = note.isNew ?? !note.id;

  const cleanChecklist = note.checklist.slice(0, 25).map((item, idx) => ({
    id: item.id || `chk-${idx}-${Date.now().toString(36)}`,
    text: sanitizePlainText(item.text).slice(0, 160),
    done: Boolean(item.done),
  }));

  const cleanPayload = {
    title: sanitizePlainText(note.title).slice(0, 120) || 'Untitled Note',
    body: sanitizePlainText(note.body).slice(0, 3000),
    pinned: Boolean(note.pinned),
    priority: note.priority,
    focusArea: note.focusArea,
    reminderLabel: sanitizePlainText(note.reminderLabel).slice(0, 120),
    checklist: cleanChecklist,
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'dev_notes', cleanId), {
        id: cleanId,
        ownerId: note.ownerId,
        ...cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const ref = doc(db, 'dev_notes', cleanId);
      const existingSnap = await getDoc(ref);
      if (!existingSnap.exists()) {
        await setDoc(ref, {
          id: cleanId,
          ownerId: note.ownerId,
          ...cleanPayload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, {
          ...cleanPayload,
          updatedAt: serverTimestamp(),
        });
      }
    }

    const now = Date.now();
    return {
      id: cleanId,
      ownerId: note.ownerId,
      ...cleanPayload,
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteDeveloperNote(noteId: string): Promise<void> {
  const path = `dev_notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'dev_notes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------------------------
// Real Developer Activity Audit Trail (`dev_activity`)
// ---------------------------------------------------------------------------
export async function fetchDeveloperActivity(ownerUid: string): Promise<DeveloperActivityItem[]> {
  const path = 'dev_activity';
  try {
    const q = query(
      collection(db, 'dev_activity'),
      where('ownerId', '==', ownerUid),
      limit(60)
    );
    const snap = await getDocs(q);
    const rows: DeveloperActivityItem[] = snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          ownerId: String(d.ownerId || ownerUid),
          category: (d.category as ActivityCategory) || 'workspace',
          action: String(d.action || ''),
          targetId: String(d.targetId || ''),
          targetLabel: String(d.targetLabel || ''),
          details: String(d.details || ''),
          createdAtMs: toMillis(d.createdAt),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);

    try {
      window.localStorage.setItem(`${ACTIVITY_CACHE_PREFIX}${ownerUid}`, JSON.stringify(rows));
    } catch {
      // Ignore
    }
    return rows;
  } catch (error) {
    if (error instanceof Error && /permission|insufficient/i.test(error.message)) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
    try {
      const raw = window.localStorage.getItem(`${ACTIVITY_CACHE_PREFIX}${ownerUid}`);
      return raw ? (JSON.parse(raw) as DeveloperActivityItem[]) : [];
    } catch {
      return [];
    }
  }
}

export async function logDeveloperActivity(input: {
  ownerUid: string;
  category: ActivityCategory;
  action: string;
  targetId?: string;
  targetLabel?: string;
  details?: string;
}): Promise<DeveloperActivityItem> {
  const cleanId = makeDocId('act');
  const cleanAction = sanitizePlainText(input.action).slice(0, 80) || 'Action recorded';
  const cleanTargetId = sanitizePlainText(input.targetId || '').slice(0, 80);
  const cleanTargetLabel = sanitizePlainText(input.targetLabel || '').slice(0, 140);
  const cleanDetails = sanitizePlainText(input.details || '').slice(0, 400);

  const item: DeveloperActivityItem = {
    id: cleanId,
    ownerId: input.ownerUid,
    category: input.category,
    action: cleanAction,
    targetId: cleanTargetId,
    targetLabel: cleanTargetLabel,
    details: cleanDetails,
    createdAtMs: Date.now(),
  };

  try {
    await setDoc(doc(db, 'dev_activity', cleanId), {
      id: cleanId,
      ownerId: input.ownerUid,
      category: input.category,
      action: cleanAction,
      targetId: cleanTargetId,
      targetLabel: cleanTargetLabel,
      details: cleanDetails,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Passive audit write should never crash a primary admin operation
  }
  return item;
}
