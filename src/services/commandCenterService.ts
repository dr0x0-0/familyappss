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
import { auth, db, handleFirestoreError, isVerifiedOwner, OperationType } from '../firebase';
import type {
  ActivityCategory,
  DeveloperActivityItem,
  DeveloperNoteItem,
  DeveloperPreferencesDoc,
  NotePriority,
  SessionFocusArea,
} from '../types/commandCenter';
import { createDefaultPreferences } from '../data/commandCenterData';
import { buildDeveloperPreferencesWritePayload, resolveDeveloperPrefDocId } from '../utils/commandCenterPrefs';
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

export async function saveDeveloperPreferences(prefs: DeveloperPreferencesDoc): Promise<void> {
  const effectiveOwnerUid = auth.currentUser?.uid || prefs.ownerId;
  const cleanId = resolveDeveloperPrefDocId(prefs, effectiveOwnerUid);
  const path = `dev_preferences/${cleanId}`;
  cachePreferencesLocally({ ...prefs, id: cleanId, ownerId: effectiveOwnerUid });

  if (!auth.currentUser || !isVerifiedOwner(auth.currentUser)) {
    return;
  }

  try {
    const payload = buildDeveloperPreferencesWritePayload(prefs, effectiveOwnerUid);
    await setDoc(doc(db, 'dev_preferences', cleanId), {
      ...payload,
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
