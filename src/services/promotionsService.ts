import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  type QueryDocumentSnapshot,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { PROMOTIONS_STARTER_ITEMS } from '../data/promotionsStarter';
import {
  VALID_PROMOTION_MEDIA_KINDS,
  VALID_PROMOTION_REEL_THEMES,
  VALID_PROMOTION_TYPES,
  type PromotionBoardItem,
  type PromotionDraftInput,
  type PromotionMediaKind,
  type PromotionReelTheme,
  type PromotionType,
} from '../types/promotions';
import { BLUEPRINT_CONSTRAINTS } from '../utils/ownerPortal';
import { sanitizePlainText } from '../utils/validation';

function toMillis(ts: unknown): number {
  if (!ts) return Date.now();
  if (typeof ts === 'number') return ts;
  if (typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return Date.now();
}

function normalizePromoType(raw: unknown): PromotionType {
  const val = String(raw || 'ad') as PromotionType;
  return VALID_PROMOTION_TYPES.includes(val) ? val : 'ad';
}

function normalizeMediaKind(raw: unknown): PromotionMediaKind {
  const val = String(raw || 'live_reel') as PromotionMediaKind;
  return VALID_PROMOTION_MEDIA_KINDS.includes(val) ? val : 'live_reel';
}

function normalizeReelTheme(raw: unknown): PromotionReelTheme {
  const val = String(raw || 'emerald_crest') as PromotionReelTheme;
  return VALID_PROMOTION_REEL_THEMES.includes(val) ? val : 'emerald_crest';
}

export function sortPromotionsBoard(items: PromotionBoardItem[]): PromotionBoardItem[] {
  return [...items].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
    return (b.updatedAtMs ?? 0) - (a.updatedAtMs ?? 0);
  });
}

function mapDocToPromotion(docSnap: QueryDocumentSnapshot): PromotionBoardItem {
  const d = docSnap.data();
  return {
    id: String(d.id || docSnap.id),
    type: normalizePromoType(d.type),
    titleEn: String(d.titleEn || ''),
    titleAr: String(d.titleAr || ''),
    sloganEn: String(d.sloganEn || ''),
    sloganAr: String(d.sloganAr || ''),
    summaryEn: String(d.summaryEn || ''),
    summaryAr: String(d.summaryAr || ''),
    badgeLabelEn: String(d.badgeLabelEn || ''),
    badgeLabelAr: String(d.badgeLabelAr || ''),
    appId: String(d.appId || 'ecosystem'),
    mediaKind: normalizeMediaKind(d.mediaKind),
    imageUrl: String(d.imageUrl || ''),
    videoUrl: String(d.videoUrl || ''),
    reelTheme: normalizeReelTheme(d.reelTheme),
    ctaLabelEn: String(d.ctaLabelEn || ''),
    ctaLabelAr: String(d.ctaLabelAr || ''),
    ctaUrl: String(d.ctaUrl || ''),
    eventDateLabel: String(d.eventDateLabel || ''),
    pinned: Boolean(d.pinned),
    active: d.active !== undefined ? Boolean(d.active) : true,
    displayOrder: Number.isFinite(Number(d.displayOrder)) ? Number(d.displayOrder) : 0,
    ownerId: d.ownerId ? String(d.ownerId) : undefined,
    updatedAtMs: toMillis(d.updatedAt),
  } satisfies PromotionBoardItem;
}

export async function fetchPromotionsBoard(): Promise<PromotionBoardItem[]> {
  const path = 'promotions_board';
  try {
    const q = query(collection(db, 'promotions_board'), limit(40));
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return sortPromotionsBoard(snap.docs.map(mapDocToPromotion));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribePromotionsBoard(
  onData: (items: PromotionBoardItem[]) => void
): Unsubscribe {
  const path = 'promotions_board';
  const q = query(collection(db, 'promotions_board'), limit(40));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.empty ? [] : sortPromotionsBoard(snap.docs.map(mapDocToPromotion)));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function savePromotionItem(
  draft: PromotionDraftInput,
  ownerUid: string
): Promise<void> {
  const cleanId = BLUEPRINT_CONSTRAINTS.idRegex.test(draft.id.trim())
    ? draft.id.trim()
    : `promo-${Date.now().toString(36)}`.slice(0, 64);

  const path = `promotions_board/${cleanId}`;
  const cleanTitleEn = sanitizePlainText(draft.titleEn).trim().slice(0, 140);
  const cleanTitleAr = sanitizePlainText(draft.titleAr).trim().slice(0, 140);
  const orderNum = Math.max(0, Math.min(9999, Math.round(Number(draft.displayOrder) || 0)));

  try {
    await setDoc(doc(db, 'promotions_board', cleanId), {
      id: cleanId,
      type: normalizePromoType(draft.type),
      titleEn: cleanTitleEn.length >= 2 ? cleanTitleEn : 'Family Apps Announcement',
      titleAr: cleanTitleAr.length >= 2 ? cleanTitleAr : 'إعلان منظومة Family Apps',
      sloganEn: sanitizePlainText(draft.sloganEn).slice(0, 180),
      sloganAr: sanitizePlainText(draft.sloganAr).slice(0, 180),
      summaryEn: sanitizePlainText(draft.summaryEn).slice(0, 1200),
      summaryAr: sanitizePlainText(draft.summaryAr).slice(0, 1200),
      badgeLabelEn: sanitizePlainText(draft.badgeLabelEn).slice(0, 60),
      badgeLabelAr: sanitizePlainText(draft.badgeLabelAr).slice(0, 60),
      appId: sanitizePlainText(draft.appId || 'ecosystem').trim().slice(0, 64) || 'ecosystem',
      mediaKind: normalizeMediaKind(draft.mediaKind),
      imageUrl: (draft.imageUrl || '').trim().slice(0, 500),
      videoUrl: (draft.videoUrl || '').trim().slice(0, 500),
      reelTheme: normalizeReelTheme(draft.reelTheme),
      ctaLabelEn: sanitizePlainText(draft.ctaLabelEn).slice(0, 60),
      ctaLabelAr: sanitizePlainText(draft.ctaLabelAr).slice(0, 60),
      ctaUrl: (draft.ctaUrl || '').trim().slice(0, 500),
      eventDateLabel: sanitizePlainText(draft.eventDateLabel).slice(0, 60),
      pinned: Boolean(draft.pinned),
      active: Boolean(draft.active),
      displayOrder: orderNum,
      ownerId: ownerUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePromotionItem(promoId: string): Promise<void> {
  const path = `promotions_board/${promoId}`;
  try {
    await deleteDoc(doc(db, 'promotions_board', promoId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncStarterPromotionsToFirestore(ownerUid: string): Promise<void> {
  for (const item of PROMOTIONS_STARTER_ITEMS) {
    await savePromotionItem(
      {
        id: item.id,
        type: item.type,
        titleEn: item.titleEn,
        titleAr: item.titleAr,
        sloganEn: item.sloganEn,
        sloganAr: item.sloganAr,
        summaryEn: item.summaryEn,
        summaryAr: item.summaryAr,
        badgeLabelEn: item.badgeLabelEn,
        badgeLabelAr: item.badgeLabelAr,
        appId: item.appId,
        mediaKind: item.mediaKind,
        imageUrl: item.imageUrl,
        videoUrl: item.videoUrl,
        reelTheme: item.reelTheme,
        ctaLabelEn: item.ctaLabelEn,
        ctaLabelAr: item.ctaLabelAr,
        ctaUrl: item.ctaUrl,
        eventDateLabel: item.eventDateLabel,
        pinned: item.pinned,
        active: item.active,
        displayOrder: item.displayOrder,
      },
      ownerUid
    );
  }
}
