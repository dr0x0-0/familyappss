import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  DEFAULT_WIRD_UPDATE_MANIFEST,
  normalizeWirdUpdateManifest,
  type WirdUpdateManifest,
} from '../utils/wirdUpdate';

const WIRD_DOC_PATH = 'app_updates/wird';

export async function fetchWirdUpdateManifest(): Promise<WirdUpdateManifest> {
  try {
    const snap = await getDoc(doc(db, 'app_updates', 'wird'));
    if (!snap.exists()) return DEFAULT_WIRD_UPDATE_MANIFEST;
    return normalizeWirdUpdateManifest(snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, WIRD_DOC_PATH);
  }
}

export function subscribeWirdUpdateManifest(
  onData: (manifest: WirdUpdateManifest) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'app_updates', 'wird'),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_WIRD_UPDATE_MANIFEST);
        return;
      }
      onData(normalizeWirdUpdateManifest(snap.data() as Record<string, unknown>));
    },
    () => {
      // Fall back cleanly to static/default manifest if rules or network block read
      onData(DEFAULT_WIRD_UPDATE_MANIFEST);
    }
  );
}

export async function saveWirdUpdateManifest(
  draft: WirdUpdateManifest,
  ownerUid: string
): Promise<WirdUpdateManifest> {
  const clean = normalizeWirdUpdateManifest(draft);
  try {
    await setDoc(doc(db, 'app_updates', 'wird'), {
      id: 'wird',
      versionCode: clean.versionCode,
      versionName: clean.versionName,
      title: clean.title,
      updateMessage: clean.updateMessage,
      highlights: clean.highlights,
      websiteUrl: clean.websiteUrl,
      downloadUrl: clean.downloadUrl,
      publishedAt: clean.publishedAt,
      updatedBy: ownerUid,
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, WIRD_DOC_PATH);
  }
}
