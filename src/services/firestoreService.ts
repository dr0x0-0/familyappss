import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type QueryDocumentSnapshot,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { APPLICATIONS_CATALOG } from '../data/applications';
import {
  normalizeDownloadButtonSettings,
  type ApplicationItem,
  type AppMediaImage,
  type AppMediaVideo,
  type AppPlatform,
  type ContactFormInput,
  type Language,
} from '../types/ecosystem';
import type {
  EntranceStyle,
  MotionConfig,
  MotionIntensity,
  SavedStudioProfile,
  SurfaceStyleConfig,
  ThemePaletteTokens,
} from '../types/studio';
import {
  DEFAULT_DAY_PALETTE,
  DEFAULT_NIGHT_PALETTE,
  DEFAULT_SURFACE_CONFIG,
  MOTION_PRESETS,
  normalizeHex,
} from '../utils/studioTheme';
import {
  BLUEPRINT_CONSTRAINTS,
  getTodayDateKey,
  type ApplicationDraftInput,
  type DailyAnalyticsRow,
  type InquiryDoc,
  type InquiryStatus,
  type PublishedSiteConfig,
} from '../utils/ownerPortal';
import { sanitizePlainText } from '../utils/validation';

const SESSION_VIEW_TRACKED_KEY = 'fa_session_view_tracked_date';

function toMillis(ts: unknown): number {
  if (!ts) return Date.now();
  if (typeof ts === 'number') return ts;
  if (typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return Date.now();
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.slice(0, 60);
}

// ---------------------------------------------------------------------------
// 1. Global Site Config (Theme, Motion, Announcement, Sponsorship)
// ---------------------------------------------------------------------------
export async function fetchPublishedSiteConfig(): Promise<PublishedSiteConfig | null> {
  const path = 'site_config/published';
  try {
    const snap = await getDoc(doc(db, 'site_config', 'published'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: String(data.id || 'published'),
      defaultDarkMode: Boolean(data.defaultDarkMode),
      dayPalette: data.dayPalette,
      nightPalette: data.nightPalette,
      surface: data.surface,
      motion: data.motion,
      announcementEnabled: Boolean(data.announcementEnabled),
      announcementEn: String(data.announcementEn || ''),
      announcementAr: String(data.announcementAr || ''),
      sponsorshipEnabled: Boolean(data.sponsorshipEnabled),
      sponsorshipLabelEn: String(data.sponsorshipLabelEn || ''),
      sponsorshipLabelAr: String(data.sponsorshipLabelAr || ''),
      sponsorshipPartnerName: String(data.sponsorshipPartnerName || ''),
      sponsorshipPartnerUrl: String(data.sponsorshipPartnerUrl || ''),
      downloadButton: data.downloadButton
        ? normalizeDownloadButtonSettings(data.downloadButton)
        : undefined,
      heroImageUrl: data.heroImageUrl ? String(data.heroImageUrl) : undefined,
      heroVideoUrl: data.heroVideoUrl ? String(data.heroVideoUrl) : undefined,
      heroSloganEn: data.heroSloganEn ? String(data.heroSloganEn) : undefined,
      heroSloganAr: data.heroSloganAr ? String(data.heroSloganAr) : undefined,
      updatedBy: String(data.updatedBy || ''),
      updatedAtMs: toMillis(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizePaletteTokens(
  raw: Partial<ThemePaletteTokens> | undefined | null,
  fallback: ThemePaletteTokens
): ThemePaletteTokens {
  return {
    bg: normalizeHex(String(raw?.bg || ''), fallback.bg),
    bgAlt: normalizeHex(String(raw?.bgAlt || ''), fallback.bgAlt),
    surface: normalizeHex(String(raw?.surface || ''), fallback.surface),
    surfaceElevated: normalizeHex(String(raw?.surfaceElevated || ''), fallback.surfaceElevated),
    primary: normalizeHex(String(raw?.primary || ''), fallback.primary),
    accent: normalizeHex(String(raw?.accent || ''), fallback.accent),
    text: normalizeHex(String(raw?.text || ''), fallback.text),
    footerBg: normalizeHex(String(raw?.footerBg || ''), fallback.footerBg),
  };
}

function sanitizeSurfaceConfig(raw: Partial<SurfaceStyleConfig> | undefined | null): SurfaceStyleConfig {
  return {
    radiusPx: Math.round(clampNum(raw?.radiusPx, 6, 28, DEFAULT_SURFACE_CONFIG.radiusPx)),
    borderAlpha: Number(clampNum(raw?.borderAlpha, 0.08, 0.45, DEFAULT_SURFACE_CONFIG.borderAlpha).toFixed(3)),
    blurPx: Math.round(clampNum(raw?.blurPx, 0, 20, DEFAULT_SURFACE_CONFIG.blurPx)),
  };
}

const VALID_MOTION_INTENSITIES: ReadonlySet<MotionIntensity> = new Set([
  'calm',
  'balanced',
  'high',
  'kinetic',
]);
const VALID_ENTRANCE_STYLES: ReadonlySet<EntranceStyle> = new Set([
  'rise',
  'spring',
  'flip3d',
  'glide',
  'blur',
]);

function sanitizeMotionConfig(raw: Partial<MotionConfig> | undefined | null): MotionConfig {
  const base = MOTION_PRESETS.high;
  const intensity = raw?.intensity && VALID_MOTION_INTENSITIES.has(raw.intensity)
    ? raw.intensity
    : base.intensity;
  const entranceStyle = raw?.entranceStyle && VALID_ENTRANCE_STYLES.has(raw.entranceStyle)
    ? raw.entranceStyle
    : base.entranceStyle;
  return {
    intensity,
    entranceStyle,
    speed: Number(clampNum(raw?.speed, 0.4, 2.0, base.speed).toFixed(2)),
    stiffness: Math.round(clampNum(raw?.stiffness, 100, 450, base.stiffness)),
    damping: Math.round(clampNum(raw?.damping, 10, 40, base.damping)),
    particleCount: Math.round(clampNum(raw?.particleCount, 0, 45, base.particleCount)),
    parallaxDepth: Math.round(clampNum(raw?.parallaxDepth, 0, 32, base.parallaxDepth)),
    tiltAngle: Math.round(clampNum(raw?.tiltAngle, 0, 14, base.tiltAngle)),
    particlesEnabled: raw?.particlesEnabled !== undefined ? Boolean(raw.particlesEnabled) : base.particlesEnabled,
    orbitsEnabled: raw?.orbitsEnabled !== undefined ? Boolean(raw.orbitsEnabled) : base.orbitsEnabled,
    tiltEnabled: raw?.tiltEnabled !== undefined ? Boolean(raw.tiltEnabled) : base.tiltEnabled,
    emblemMotionEnabled: raw?.emblemMotionEnabled !== undefined ? Boolean(raw.emblemMotionEnabled) : base.emblemMotionEnabled,
    progressRibbonEnabled: raw?.progressRibbonEnabled !== undefined ? Boolean(raw.progressRibbonEnabled) : base.progressRibbonEnabled,
  };
}

export async function publishSiteConfig(
  payload: Omit<PublishedSiteConfig, 'id' | 'updatedBy' | 'updatedAtMs'>,
  ownerUid: string
): Promise<void> {
  const path = 'site_config/published';
  try {
    const docPayload: Record<string, unknown> = {
      id: 'published',
      defaultDarkMode: Boolean(payload.defaultDarkMode),
      dayPalette: sanitizePaletteTokens(payload.dayPalette, DEFAULT_DAY_PALETTE),
      nightPalette: sanitizePaletteTokens(payload.nightPalette, DEFAULT_NIGHT_PALETTE),
      surface: sanitizeSurfaceConfig(payload.surface),
      motion: sanitizeMotionConfig(payload.motion),
      announcementEnabled: Boolean(payload.announcementEnabled),
      announcementEn: sanitizePlainText(String(payload.announcementEn || '')).slice(0, BLUEPRINT_CONSTRAINTS.announcementMax),
      announcementAr: sanitizePlainText(String(payload.announcementAr || '')).slice(0, BLUEPRINT_CONSTRAINTS.announcementMax),
      sponsorshipEnabled: Boolean(payload.sponsorshipEnabled),
      sponsorshipLabelEn: sanitizePlainText(String(payload.sponsorshipLabelEn || '')).slice(0, 120),
      sponsorshipLabelAr: sanitizePlainText(String(payload.sponsorshipLabelAr || '')).slice(0, 120),
      sponsorshipPartnerName: sanitizePlainText(String(payload.sponsorshipPartnerName || '')).slice(0, BLUEPRINT_CONSTRAINTS.partnerNameMax),
      sponsorshipPartnerUrl: String(payload.sponsorshipPartnerUrl || '').trim().slice(0, 300),
      updatedBy: ownerUid,
      updatedAt: serverTimestamp(),
    };
    if (payload.downloadButton) {
      const nb = normalizeDownloadButtonSettings(payload.downloadButton);
      docPayload.downloadButton = {
        color: nb.color,
        animation: nb.animation,
        shape: nb.shape,
        size: nb.size,
        iconStyle: nb.iconStyle,
        showHash: nb.showHash,
        customTextEn: sanitizePlainText(String(nb.customTextEn || '')).slice(0, 80),
        customTextAr: sanitizePlainText(String(nb.customTextAr || '')).slice(0, 80),
        subLabelEn: sanitizePlainText(String(nb.subLabelEn || '')).slice(0, 80),
        subLabelAr: sanitizePlainText(String(nb.subLabelAr || '')).slice(0, 80),
        countdownEnabled: nb.countdownEnabled,
        countdownSeconds: nb.countdownSeconds,
        timerStyle: nb.timerStyle,
        layoutStyle: nb.layoutStyle,
        showSecurityStages: nb.showSecurityStages,
        showAssuranceCards: nb.showAssuranceCards,
        showSnakeGame: nb.showSnakeGame,
        autoStartDownload: nb.autoStartDownload,
        screenTitleEn: sanitizePlainText(String(nb.screenTitleEn || '')).slice(0, 140),
        screenTitleAr: sanitizePlainText(String(nb.screenTitleAr || '')).slice(0, 140),
        screenSubtitleEn: sanitizePlainText(String(nb.screenSubtitleEn || '')).slice(0, 300),
        screenSubtitleAr: sanitizePlainText(String(nb.screenSubtitleAr || '')).slice(0, 300),
        readyMessageEn: sanitizePlainText(String(nb.readyMessageEn || '')).slice(0, 240),
        readyMessageAr: sanitizePlainText(String(nb.readyMessageAr || '')).slice(0, 240),
      };
    }
    if (payload.heroImageUrl !== undefined && payload.heroImageUrl !== null) {
      docPayload.heroImageUrl = String(payload.heroImageUrl).trim().slice(0, 500);
    }
    if (payload.heroVideoUrl !== undefined && payload.heroVideoUrl !== null) {
      docPayload.heroVideoUrl = String(payload.heroVideoUrl).trim().slice(0, 500);
    }
    if (payload.heroSloganEn !== undefined && payload.heroSloganEn !== null) {
      docPayload.heroSloganEn = sanitizePlainText(String(payload.heroSloganEn)).slice(0, 160);
    }
    if (payload.heroSloganAr !== undefined && payload.heroSloganAr !== null) {
      docPayload.heroSloganAr = sanitizePlainText(String(payload.heroSloganAr)).slice(0, 160);
    }
    await setDoc(doc(db, 'site_config', 'published'), docPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------------------------------------------------------------------------
// 2. Ecosystem Applications Directory (Public Read, Owner CRUD)
// ---------------------------------------------------------------------------
function sanitizeMediaImages(raw: unknown): AppMediaImage[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 10)
    .map((item) => {
      const obj = (item || {}) as Record<string, unknown>;
      return {
        url: String(obj.url || '').trim().slice(0, 500),
        captionEn: sanitizePlainText(String(obj.captionEn || '')).slice(0, 140),
        captionAr: sanitizePlainText(String(obj.captionAr || '')).slice(0, 140),
      };
    })
    .filter((m) => m.url.length > 0);
}

function sanitizeMediaVideos(raw: unknown): AppMediaVideo[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 6)
    .map((item) => {
      const obj = (item || {}) as Record<string, unknown>;
      return {
        url: String(obj.url || '').trim().slice(0, 500),
        titleEn: sanitizePlainText(String(obj.titleEn || '')).slice(0, 140),
        titleAr: sanitizePlainText(String(obj.titleAr || '')).slice(0, 140),
        posterUrl: String(obj.posterUrl || '').trim().slice(0, 500),
      };
    })
    .filter((m) => m.url.length > 0);
}

function mapDocToApplication(docSnap: QueryDocumentSnapshot): ApplicationItem {
  const d = docSnap.data();
  const postEn = String(d.postContentEn || '');
  const postAr = String(d.postContentAr || '');
  return {
    id: String(d.id || docSnap.id),
    slug: String(d.slug || docSnap.id),
    name: { en: String(d.nameEn || ''), ar: String(d.nameAr || '') },
    tagline: { en: String(d.taglineEn || ''), ar: String(d.taglineAr || '') },
    description: { en: String(d.descriptionEn || ''), ar: String(d.descriptionAr || '') },
    category: d.category,
    status: d.status,
    platforms: Array.isArray(d.platforms) ? (d.platforms as AppPlatform[]) : ['web'],
    features: {
      en: Array.isArray(d.featuresEn) ? d.featuresEn.map(String) : ['Ready'],
      ar: Array.isArray(d.featuresAr) ? d.featuresAr.map(String) : ['جاهز'],
    },
    previewMode: d.previewMode || 'notes',
    imageUrl: d.imageUrl ? String(d.imageUrl) : undefined,
    mediaImages: sanitizeMediaImages(d.mediaImages),
    mediaVideos: sanitizeMediaVideos(d.mediaVideos),
    postContent: postEn || postAr ? { en: postEn, ar: postAr } : undefined,
    downloadUrl: d.downloadUrl ? String(d.downloadUrl) : null,
    isSampleEntry: Boolean(d.isSampleEntry),
    featured: Boolean(d.featured),
    accentTone: d.accentTone || 'emerald',
  };
}

export async function fetchCatalogApplications(): Promise<ApplicationItem[]> {
  const path = 'applications';
  try {
    const q = query(collection(db, 'applications'), limit(40));
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs.map(mapDocToApplication);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeCatalogApplications(
  onData: (apps: ApplicationItem[]) => void
): Unsubscribe {
  const path = 'applications';
  const q = query(collection(db, 'applications'), limit(40));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.empty ? [] : snap.docs.map(mapDocToApplication));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveApplicationRecord(
  draft: ApplicationDraftInput,
  ownerUid: string
): Promise<void> {
  const path = `applications/${draft.id}`;
  try {
    await setDoc(doc(db, 'applications', draft.id), {
      id: draft.id,
      slug: draft.slug.trim().toLowerCase().slice(0, 64),
      nameEn: sanitizePlainText(draft.nameEn).slice(0, 80),
      nameAr: sanitizePlainText(draft.nameAr).slice(0, 80),
      taglineEn: sanitizePlainText(draft.taglineEn).slice(0, 180),
      taglineAr: sanitizePlainText(draft.taglineAr).slice(0, 180),
      descriptionEn: sanitizePlainText(draft.descriptionEn).slice(0, 600),
      descriptionAr: sanitizePlainText(draft.descriptionAr).slice(0, 600),
      category: draft.category,
      status: draft.status,
      platforms: draft.platforms.slice(0, 5),
      featuresEn: draft.featuresEn.map((f) => sanitizePlainText(f).slice(0, 140)).slice(0, 6),
      featuresAr: draft.featuresAr.map((f) => sanitizePlainText(f).slice(0, 140)).slice(0, 6),
      previewMode: draft.previewMode,
      imageUrl: (draft.imageUrl || '').trim().slice(0, 500),
      downloadUrl: (draft.downloadUrl || '').trim().slice(0, 500),
      mediaImages: sanitizeMediaImages(draft.mediaImages),
      mediaVideos: sanitizeMediaVideos(draft.mediaVideos),
      postContentEn: sanitizePlainText(draft.postContentEn || '').slice(0, 2000),
      postContentAr: sanitizePlainText(draft.postContentAr || '').slice(0, 2000),
      isSampleEntry: Boolean(draft.isSampleEntry),
      featured: Boolean(draft.featured),
      accentTone: draft.accentTone,
      ownerId: ownerUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteApplicationRecord(appId: string): Promise<void> {
  const path = `applications/${appId}`;
  try {
    await deleteDoc(doc(db, 'applications', appId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncStarterCatalogToFirestore(ownerUid: string): Promise<void> {
  for (const app of APPLICATIONS_CATALOG) {
    await saveApplicationRecord(
      {
        id: app.id,
        slug: app.slug,
        nameEn: app.name.en,
        nameAr: app.name.ar,
        taglineEn: app.tagline.en,
        taglineAr: app.tagline.ar,
        descriptionEn: app.description.en,
        descriptionAr: app.description.ar,
        category: app.category,
        status: app.status,
        platforms: app.platforms,
        featuresEn: app.features.en,
        featuresAr: app.features.ar,
        previewMode: app.previewMode,
        imageUrl: app.imageUrl || '',
        downloadUrl: app.downloadUrl || '',
        mediaImages: app.mediaImages || [],
        mediaVideos: app.mediaVideos || [],
        postContentEn: app.postContent?.en || '',
        postContentAr: app.postContent?.ar || '',
        isSampleEntry: app.isSampleEntry,
        featured: Boolean(app.featured),
        accentTone: app.accentTone,
      },
      ownerUid
    );
  }
}

// ---------------------------------------------------------------------------
// 3. Visitor Inquiries (Public Create, Owner Inbox Management)
// ---------------------------------------------------------------------------
export async function submitVisitorInquiry(
  input: ContactFormInput,
  lang: Language
): Promise<string> {
  const id = generateId('inq');
  const path = `inquiries/${id}`;
  try {
    await setDoc(doc(db, 'inquiries', id), {
      id,
      name: sanitizePlainText(input.name).slice(0, BLUEPRINT_CONSTRAINTS.inquiryNameMax),
      email: input.email.trim().toLowerCase().slice(0, BLUEPRINT_CONSTRAINTS.inquiryEmailMax),
      topic: input.topic,
      message: sanitizePlainText(input.message).slice(0, BLUEPRINT_CONSTRAINTS.inquiryMessageMax),
      status: 'new',
      lang,
      createdAt: serverTimestamp(),
    });
    void trackDailyEngagement('inquiry', { lang });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchOwnerInquiries(): Promise<InquiryDoc[]> {
  const path = 'inquiries';
  try {
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: String(d.id || docSnap.id),
        name: String(d.name || ''),
        email: String(d.email || ''),
        topic: d.topic || 'general',
        message: String(d.message || ''),
        status: (d.status as InquiryStatus) || 'new',
        lang: d.lang === 'ar' ? 'ar' : 'en',
        createdAtMs: toMillis(d.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryStatus(id: string, status: InquiryStatus): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryRecord(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------------------------
// 4. Real Daily Analytics Telemetry (Bounded Writes, Owner-Only Reads)
// ---------------------------------------------------------------------------
export function formatCloudError(error: unknown, isAr: boolean): string {
  const err = error as { code?: string; message?: string } | null;
  const rawCode = String(err?.code || '').trim();
  const rawMessage = String(err?.message || '').trim();
  if (rawCode === 'permission-denied' || rawMessage.includes('permission-denied')) {
    return isAr
      ? 'تم رفض الصلاحية (permission-denied) — تحقق من تسجيل الدخول بحساب المالك وقواعد قاعدة البيانات.'
      : 'Permission denied — verify you are signed in with the owner account and rules are deployed.';
  }
  if (rawCode === 'unavailable' || rawMessage.toLowerCase().includes('offline')) {
    return isAr
      ? 'لا يوجد اتصال بقاعدة البيانات حالياً — تحقق من الشبكة ثم أعد المحاولة.'
      : 'Database unavailable — check your network connection and retry.';
  }
  if (rawCode === 'failed-precondition' || rawMessage.toLowerCase().includes('index')) {
    return isAr
      ? 'يتطلب هذا الاستعلام فهرساً غير متوفر في قاعدة البيانات (failed-precondition).'
      : 'This query requires a missing Firestore index (failed-precondition).';
  }
  if (rawCode) {
    return isAr ? `خطأ في قاعدة البيانات (${rawCode}).` : `Database error (${rawCode}).`;
  }
  if (rawMessage) {
    return rawMessage.slice(0, 180);
  }
  return isAr ? 'تعذر إتمام العملية الآن.' : 'Operation failed.';
}

export async function trackDailyEngagement(
  kind: 'pageView' | 'appView' | 'gamePlay' | 'inquiry',
  meta?: { lang?: Language; isDark?: boolean }
): Promise<void> {
  const dateKey = getTodayDateKey();
  if (kind === 'pageView') {
    try {
      const seenToday = window.sessionStorage.getItem(SESSION_VIEW_TRACKED_KEY);
      if (seenToday === dateKey) return;
    } catch {
      // Proceed cleanly if sessionStorage blocked
    }
  }

  const markViewSeen = () => {
    if (kind !== 'pageView') return;
    try {
      window.sessionStorage.setItem(SESSION_VIEW_TRACKED_KEY, dateKey);
    } catch {
      // ignore
    }
  };

  const ref = doc(db, 'analytics_daily', dateKey);
  const updatePayload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (kind === 'pageView') {
    updatePayload.pageViews = increment(1);
    if (meta?.lang === 'ar') updatePayload.arViews = increment(1);
    else updatePayload.enViews = increment(1);
    if (meta?.isDark) updatePayload.nightViews = increment(1);
  } else if (kind === 'appView') {
    updatePayload.appViews = increment(1);
  } else if (kind === 'gamePlay') {
    updatePayload.gamePlays = increment(1);
  } else if (kind === 'inquiry') {
    updatePayload.inquiriesCount = increment(1);
  }

  try {
    await updateDoc(ref, updatePayload);
    markViewSeen();
  } catch (err) {
    const code = (err as { code?: string } | null)?.code;
    // Note: Because allow get on analytics_daily is strictly owner-only, non-owner visitors
    // receive 'permission-denied' when calling updateDoc on a document that does not yet exist.
    if (code === 'not-found' || code === 'permission-denied') {
      try {
        await setDoc(ref, {
          dateKey,
          pageViews: kind === 'pageView' ? 1 : 0,
          appViews: kind === 'appView' ? 1 : 0,
          gamePlays: kind === 'gamePlay' ? 1 : 0,
          inquiriesCount: kind === 'inquiry' ? 1 : 0,
          arViews: kind === 'pageView' && meta?.lang === 'ar' ? 1 : 0,
          enViews: kind === 'pageView' && meta?.lang !== 'ar' ? 1 : 0,
          nightViews: kind === 'pageView' && meta?.isDark ? 1 : 0,
          updatedAt: serverTimestamp(),
        });
        markViewSeen();
      } catch (createErr) {
        console.warn('[analytics_daily] create fallback failed:', createErr);
      }
    } else {
      console.warn('[analytics_daily] update failed:', err);
    }
  }
}

export async function fetchDailyAnalytics(daysLimit = 30): Promise<DailyAnalyticsRow[]> {
  const path = 'analytics_daily';
  try {
    const q = query(
      collection(db, 'analytics_daily'),
      orderBy('dateKey', 'desc'),
      limit(daysLimit)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          dateKey: String(d.dateKey || docSnap.id),
          pageViews: Number(d.pageViews || 0),
          appViews: Number(d.appViews || 0),
          gamePlays: Number(d.gamePlays || 0),
          inquiriesCount: Number(d.inquiriesCount || 0),
          arViews: Number(d.arViews || 0),
          enViews: Number(d.enViews || 0),
          nightViews: Number(d.nightViews || 0),
          updatedAtMs: toMillis(d.updatedAt),
        };
      })
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---------------------------------------------------------------------------
// 5. Private Owner Studio Profiles in Cloud
// ---------------------------------------------------------------------------
export async function fetchOwnerProfiles(ownerUid: string): Promise<SavedStudioProfile[]> {
  const path = 'owner_profiles';
  try {
    const q = query(
      collection(db, 'owner_profiles'),
      where('ownerId', '==', ownerUid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: String(d.id || docSnap.id),
        name: String(d.name || 'Saved Look'),
        createdAt: toMillis(d.createdAt),
        isDark: Boolean(d.isDark),
        palette: d.palette,
        surface: d.surface,
        motion: d.motion,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveOwnerProfileCloud(
  profile: SavedStudioProfile,
  ownerUid: string
): Promise<void> {
  const cleanId = BLUEPRINT_CONSTRAINTS.idRegex.test(profile.id)
    ? profile.id
    : generateId('prof');
  const path = `owner_profiles/${cleanId}`;
  try {
    await setDoc(doc(db, 'owner_profiles', cleanId), {
      id: cleanId,
      ownerId: ownerUid,
      name: sanitizePlainText(profile.name).slice(0, 50) || 'Custom Theme',
      isDark: Boolean(profile.isDark),
      palette: profile.palette,
      surface: profile.surface,
      motion: profile.motion,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteOwnerProfileCloud(id: string): Promise<void> {
  const path = `owner_profiles/${id}`;
  try {
    await deleteDoc(doc(db, 'owner_profiles', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
