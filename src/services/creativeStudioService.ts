import { doc, getDoc, serverTimestamp, setDoc, type Timestamp } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import type { CreativeStudioDocument } from '../types/creativeStudio';
import { createDefaultCreativeStudio } from '../data/creativeStudioData';
import { BLUEPRINT_CONSTRAINTS } from '../utils/ownerPortal';
import { sanitizePlainText } from '../utils/validation';

const STUDIO_CACHE_PREFIX = 'fa_cmd_studio_v3_';
const STUDIO_UNSAVED_PREFIX = 'fa_cmd_studio_unsaved_v3_';

function toMillis(ts: unknown): number {
  if (!ts) return Date.now();
  if (typeof ts === 'number') return ts;
  if (typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return Date.now();
}

export function readCachedCreativeStudio(ownerUid: string): CreativeStudioDocument {
  const defaults = createDefaultCreativeStudio(ownerUid);
  try {
    const raw = window.localStorage.getItem(`${STUDIO_CACHE_PREFIX}${ownerUid}`);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<CreativeStudioDocument>;
    return mergeStudioWithDefaults(defaults, parsed, ownerUid);
  } catch {
    return defaults;
  }
}

export function readUnsavedCreativeStudioDraft(ownerUid: string): CreativeStudioDocument | null {
  try {
    const raw = window.localStorage.getItem(`${STUDIO_UNSAVED_PREFIX}${ownerUid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CreativeStudioDocument>;
    return mergeStudioWithDefaults(createDefaultCreativeStudio(ownerUid), parsed, ownerUid);
  } catch {
    return null;
  }
}

export function saveUnsavedCreativeStudioDraft(studio: CreativeStudioDocument): void {
  try {
    window.localStorage.setItem(`${STUDIO_UNSAVED_PREFIX}${studio.ownerId}`, JSON.stringify(studio));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearUnsavedCreativeStudioDraft(ownerUid: string): void {
  try {
    window.localStorage.removeItem(`${STUDIO_UNSAVED_PREFIX}${ownerUid}`);
  } catch {
    // Ignore
  }
}

export function cacheCreativeStudioLocally(studio: CreativeStudioDocument): void {
  try {
    window.localStorage.setItem(`${STUDIO_CACHE_PREFIX}${studio.ownerId}`, JSON.stringify(studio));
  } catch {
    // Ignore storage restrictions
  }
}

function mergeStudioWithDefaults(
  defaults: CreativeStudioDocument,
  raw: Partial<CreativeStudioDocument>,
  ownerUid: string
): CreativeStudioDocument {
  return {
    ...defaults,
    ...raw,
    id: ownerUid,
    ownerId: ownerUid,
    colorLab: {
      ...defaults.colorLab,
      ...(raw.colorLab || {}),
      tokens: {
        ...defaults.colorLab.tokens,
        ...(raw.colorLab?.tokens || {}),
      },
      recentColors: Array.isArray(raw.colorLab?.recentColors)
        ? raw.colorLab.recentColors.slice(0, 30)
        : defaults.colorLab.recentColors,
      favoriteColors: Array.isArray(raw.colorLab?.favoriteColors)
        ? raw.colorLab.favoriteColors.slice(0, 40)
        : defaults.colorLab.favoriteColors,
      customSwatches: Array.isArray(raw.colorLab?.customSwatches)
        ? raw.colorLab.customSwatches.slice(0, 40)
        : defaults.colorLab.customSwatches,
      customColors: Array.isArray(raw.colorLab?.customColors)
        ? raw.colorLab.customColors.slice(0, 24)
        : [],
      savedPalettes:
        Array.isArray(raw.colorLab?.savedPalettes) && raw.colorLab.savedPalettes.length > 0
          ? raw.colorLab.savedPalettes.slice(0, 24)
          : defaults.colorLab.savedPalettes,
    },
    motionExtreme: {
      ...defaults.motionExtreme,
      ...(raw.motionExtreme || {}),
      interactiveEffects: Array.isArray(raw.motionExtreme?.interactiveEffects)
        ? raw.motionExtreme.interactiveEffects.slice(0, 20)
        : defaults.motionExtreme.interactiveEffects,
      layers:
        Array.isArray(raw.motionExtreme?.layers) && raw.motionExtreme.layers.length > 0
          ? raw.motionExtreme.layers.slice(0, 20)
          : defaults.motionExtreme.layers,
      timelineTracks:
        Array.isArray(raw.motionExtreme?.timelineTracks) && raw.motionExtreme.timelineTracks.length > 0
          ? raw.motionExtreme.timelineTracks.slice(0, 12)
          : defaults.motionExtreme.timelineTracks,
      savedCompositions: Array.isArray(raw.motionExtreme?.savedCompositions)
        ? raw.motionExtreme.savedCompositions.slice(0, 20)
        : defaults.motionExtreme.savedCompositions,
    },
    pageOverrides: raw.pageOverrides && typeof raw.pageOverrides === 'object' ? raw.pageOverrides : {},
    sectionOverrides:
      raw.sectionOverrides && typeof raw.sectionOverrides === 'object' ? raw.sectionOverrides : {},
    componentOverrides:
      raw.componentOverrides && typeof raw.componentOverrides === 'object'
        ? raw.componentOverrides
        : {},
    profiles:
      Array.isArray(raw.profiles) && raw.profiles.length > 0
        ? raw.profiles.slice(0, 24)
        : defaults.profiles,
    favorites: Array.isArray(raw.favorites) ? raw.favorites.slice(0, 60) : defaults.favorites,
    experiments: Array.isArray(raw.experiments) ? raw.experiments.slice(0, 20) : defaults.experiments,
    historyCheckpoints: Array.isArray(raw.historyCheckpoints)
      ? raw.historyCheckpoints.slice(0, 25)
      : defaults.historyCheckpoints,
    personalization: {
      ...defaults.personalization,
      ...(raw.personalization || {}),
      customGreetingMessages: Array.isArray(raw.personalization?.customGreetingMessages)
        ? raw.personalization.customGreetingMessages.slice(0, 20)
        : defaults.personalization.customGreetingMessages,
    },
    updatedAtMs: typeof raw.updatedAtMs === 'number' ? raw.updatedAtMs : Date.now(),
  };
}

export async function fetchCreativeStudio(ownerUid: string): Promise<CreativeStudioDocument> {
  const path = `dev_studio/${ownerUid}`;
  const defaults = createDefaultCreativeStudio(ownerUid);
  try {
    const snap = await getDoc(doc(db, 'dev_studio', ownerUid));
    if (!snap.exists()) {
      return readCachedCreativeStudio(ownerUid);
    }
    const d = snap.data() as Record<string, unknown>;
    const merged = mergeStudioWithDefaults(
      defaults,
      {
        ...(d as Partial<CreativeStudioDocument>),
        updatedAtMs: toMillis(d.updatedAt),
      },
      ownerUid
    );
    cacheCreativeStudioLocally(merged);
    return merged;
  } catch (error) {
    if (error instanceof Error && /permission|insufficient/i.test(error.message)) {
      handleFirestoreError(error, OperationType.GET, path);
    }
    return readCachedCreativeStudio(ownerUid);
  }
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

const ALLOWED_WELCOME_STYLES = new Set([
  'elegant',
  'cinematic',
  'technical',
  'minimal',
  'playful',
  'motivational',
]);

export async function saveCreativeStudio(studio: CreativeStudioDocument): Promise<void> {
  const effectiveOwnerId = auth.currentUser?.uid || studio.ownerId;
  const cleanId = BLUEPRINT_CONSTRAINTS.idRegex.test(effectiveOwnerId)
    ? effectiveOwnerId
    : studio.id;
  const path = `dev_studio/${cleanId}`;
  cacheCreativeStudioLocally({ ...studio, id: cleanId, ownerId: effectiveOwnerId });

  try {
    const rawStyle = studio.personalization.welcomeStyle;
    const safeWelcomeStyle = ALLOWED_WELCOME_STYLES.has(rawStyle) ? rawStyle : 'elegant';
    const cleanPersonalization = stripUndefinedDeep({
      ...studio.personalization,
      welcomeStyle: safeWelcomeStyle,
      workspaceName:
        sanitizePlainText(studio.personalization.workspaceName).slice(0, 80) ||
        'Family Apps · Command Center',
      personalSignature: sanitizePlainText(studio.personalization.personalSignature).slice(0, 140),
      customGreetingMessages: studio.personalization.customGreetingMessages
        .map((m) => sanitizePlainText(m).slice(0, 160))
        .filter(Boolean)
        .slice(0, 20),
    });

    await setDoc(doc(db, 'dev_studio', cleanId), {
      id: cleanId,
      ownerId: effectiveOwnerId,
      colorLab: stripUndefinedDeep({
        tokens: studio.colorLab.tokens,
        recentColors: studio.colorLab.recentColors.slice(0, 30),
        favoriteColors: studio.colorLab.favoriteColors.slice(0, 40),
        customSwatches: studio.colorLab.customSwatches.slice(0, 40),
        customColors: Array.isArray(studio.colorLab.customColors)
          ? studio.colorLab.customColors.slice(0, 24)
          : [],
        savedPalettes: studio.colorLab.savedPalettes.slice(0, 24),
      }),
      motionExtreme: stripUndefinedDeep({
        ambientId: String(studio.motionExtreme.ambientId).slice(0, 40),
        transitionId: String(studio.motionExtreme.transitionId).slice(0, 40),
        interactiveEffects: studio.motionExtreme.interactiveEffects.slice(0, 20),
        layers: studio.motionExtreme.layers.slice(0, 20),
        timelineTracks: studio.motionExtreme.timelineTracks.slice(0, 12),
        timelineEditorMode:
          studio.motionExtreme.timelineEditorMode === 'advanced' ? 'advanced' : 'simple',
        savedCompositions: studio.motionExtreme.savedCompositions.slice(0, 20),
      }),
      pageOverrides: stripUndefinedDeep(studio.pageOverrides || {}),
      sectionOverrides: stripUndefinedDeep(studio.sectionOverrides || {}),
      componentOverrides: stripUndefinedDeep(studio.componentOverrides || {}),
      profiles: stripUndefinedDeep(studio.profiles.slice(0, 24)),
      favorites: stripUndefinedDeep(studio.favorites.slice(0, 60)),
      experiments: stripUndefinedDeep(studio.experiments.slice(0, 20)),
      historyCheckpoints: stripUndefinedDeep(studio.historyCheckpoints.slice(0, 25)),
      personalization: cleanPersonalization,
      updatedAt: serverTimestamp(),
    });
    clearUnsavedCreativeStudioDraft(effectiveOwnerId);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
