import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { signOut, type User } from 'firebase/auth';
import {
  Activity,
  AlertTriangle,
  AppWindow,
  BarChart3,
  BookOpen,
  Check,
  CloudUpload,
  Compass,
  Copy,
  ExternalLink,
  Focus,
  Gem,
  Globe,
  HardDrive,
  Home,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  LifeBuoy,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  Moon,
  Palette,
  Plus,
  Redo2,
  RefreshCw,
  Save,
  Send,
  Settings2,
  Shield,
  ShieldCheck,
  StickyNote,
  Sun,
  Terminal,
  Trash2,
  Undo2,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  normalizeDownloadButtonSettings,
  type AppCategory,
  type ApplicationItem,
  type AppPlatform,
  type AppPreviewMode,
  type AppStatus,
  type DownloadButtonSettings,
  type Language,
} from '../types/ecosystem';
import type {
  MotionConfig,
  SavedStudioProfile,
  SurfaceStyleConfig,
  ThemePaletteTokens,
} from '../types/studio';
import type { AppReviewItem, SiteArticleItem } from '../types/cms';
import type {
  ActivityCategory,
  CommandAppearanceSettings,
  CommandIdentityProfile,
  CommandLayoutSettings,
  CommandTabId,
  DeveloperActivityItem,
  DeveloperNoteItem,
  DeveloperPreferencesDoc,
  SessionActionSummaryItem,
  SessionFocusArea,
  WelcomeCadence,
} from '../types/commandCenter';
import { auth, FIREBASE_RUNTIME_META } from '../firebase';
import {
  deleteApplicationRecord,
  deleteInquiryRecord,
  fetchDailyAnalytics,
  fetchOwnerInquiries,
  fetchOwnerProfiles,
  formatCloudError,
  publishSiteConfig,
  saveApplicationRecord,
  syncStarterCatalogToFirestore,
  updateInquiryStatus,
} from '../services/firestoreService';
import { fetchAllArticles, fetchAllReviews } from '../services/cmsService';
import {
  deletePromotionItem,
  fetchPromotionsBoard,
  savePromotionItem,
  syncStarterPromotionsToFirestore,
} from '../services/promotionsService';
import type {
  HeroMediaConfig,
  PromotionBoardItem,
  PromotionDraftInput,
} from '../types/promotions';
import {
  deleteDeveloperNote,
  fetchDeveloperActivity,
  fetchDeveloperNotes,
  fetchDeveloperPreferences,
  logDeveloperActivity,
  readCachedPreferences,
  saveDeveloperNote,
  saveDeveloperPreferences,
} from '../services/commandCenterService';
import { getOwnerCopy } from '../data/ownerTranslations';
import { COPY } from '../data/translations';
import {
  COMMAND_TAB_METADATA,
  createDefaultPreferences,
  DEFAULT_APPEARANCE_SETTINGS,
  generateDynamicGreeting,
  shouldDisplayWelcomeOnEntry,
} from '../data/commandCenterData';
import {
  getTodayDateKey,
  summarizeAnalytics,
  validateApplicationDraft,
  type ApplicationDraftInput,
  type DailyAnalyticsRow,
  type InquiryDoc,
  type InquiryStatus,
  type PublishedSiteConfig,
} from '../utils/ownerPortal';
import { GeometricLogo } from './GeometricLogo';
import { OwnerBlobWarehouse } from './OwnerBlobWarehouse';
import { ExecutiveCms } from './ExecutiveCms';
import {
  listBlobWarehouse,
  type BlobUnconfiguredReason,
  type BlobWarehouseItem,
} from '../services/blobService';
import {
  fetchOwnerDownloadEvents,
  fetchOwnerVisitors,
  type DownloadEventDoc,
  type VisitorProfileDoc,
} from '../services/analyticsService';
import {
  fetchOwnerSubscribers,
  fetchOwnerSupportTickets,
  type EmailSubscriberDoc,
  type SupportTicketDoc,
} from '../services/subscribersService';
import {
  DeveloperWelcomeOverlay,
  SessionExitReflectionModal,
} from './command-center/DeveloperWelcomeOverlay';
import { CommandHome } from './command-center/CommandHome';
import { AppearanceLayoutLab } from './command-center/AppearanceLayoutLab';
import { DeveloperNotesWorkspace } from './command-center/DeveloperNotesWorkspace';
import { DeveloperActivityTimeline } from './command-center/DeveloperActivityTimeline';
import { DeveloperToolbox } from './command-center/DeveloperToolbox';
import { ColorLabPanel } from './command-center/ColorLabPanel';
import { VisualStudioPanel } from './command-center/VisualStudioPanel';
import { CreativeProfilesHub } from './command-center/CreativeProfilesHub';
import { MediaGalleryEditor } from './command-center/MediaGalleryEditor';
import { DownloadStudioPanel } from './command-center/DownloadStudioPanel';
import { WirdUpdateSettingsPanel } from './command-center/WirdUpdateSettingsPanel';
import { PromotionsManagerPanel } from './command-center/PromotionsManagerPanel';
import { LiveSiteEditorPanel } from './command-center/LiveSiteEditorPanel';
import { VisitorsManagementPanel } from './command-center/VisitorsManagementPanel';
import { SubscribersManagementPanel } from './command-center/SubscribersManagementPanel';
import { SupportTicketsPanel } from './command-center/SupportTicketsPanel';
import { AdNetworkPanel } from './command-center/AdNetworkPanel';
import type { SiteOverridesDoc } from '../types/siteOverrides';
import type {
  CreativeStudioDocument,
  CreativeWorkspaceProfile,
  DesignExperimentItem,
  FavoriteKind,
  FullColorTokens,
} from '../types/creativeStudio';
import { createDefaultCreativeStudio } from '../data/creativeStudioData';
import {
  clearUnsavedCreativeStudioDraft,
  fetchCreativeStudio,
  readCachedCreativeStudio,
  readUnsavedCreativeStudioDraft,
  saveCreativeStudio,
  saveUnsavedCreativeStudioDraft,
} from '../services/creativeStudioService';
import {
  createDefaultDarkColorTokens,
  createDefaultLightColorTokens,
  pickAccessibleForeground,
} from '../utils/colorIntelligence';
import {
  resolveComponentVisuals,
  resolvePageVisuals,
} from '../utils/studioHierarchy';

interface OwnerDashboardProps {
  lang: Language;
  onToggleLanguage: () => void;
  user: User;
  sanctuaryMode: boolean;
  dayPalette: ThemePaletteTokens;
  nightPalette: ThemePaletteTokens;
  surface: SurfaceStyleConfig;
  motionConfig: MotionConfig;
  publishedConfig: PublishedSiteConfig | null;
  cloudApplications: ApplicationItem[];
  siteOverrides?: SiteOverridesDoc | null;
  initialTab?: CommandTabId;
  downloadSettings?: DownloadButtonSettings;
  onUpdateDownloadSettings?: (s: DownloadButtonSettings) => void;
  onRefreshPublicData: () => Promise<void>;
  onOpenVisualStudioOnSite: () => void;
  onOpenLiveEditOnSite?: () => void;
  onViewPublicSite: () => void;
  onApplyCloudProfile: (profile: SavedStudioProfile) => void;
}

const WELCOME_DAY_STORAGE_KEY = 'fa_cmd_welcome_last_day_v2';
const WELCOME_SESSION_KEY = 'fa_cmd_welcome_shown_session_v2';

function createEmptyAppDraft(): ApplicationDraftInput {
  const stamp = Date.now().toString(36);
  return {
    id: `app-${stamp}`,
    slug: `app-${stamp}`,
    nameEn: '',
    nameAr: '',
    taglineEn: '',
    taglineAr: '',
    descriptionEn: '',
    descriptionAr: '',
    category: 'productivity',
    status: 'in_development',
    platforms: ['web'],
    featuresEn: ['Fast focused workflow'],
    featuresAr: ['تجربة عملية هادئة'],
    previewMode: 'notes',
    imageUrl: '',
    downloadUrl: '',
    isSampleEntry: false,
    featured: false,
    accentTone: 'emerald',
    mediaImages: [],
    mediaVideos: [],
    postContentEn: '',
    postContentAr: '',
  };
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  lang,
  onToggleLanguage,
  user,
  sanctuaryMode,
  dayPalette,
  nightPalette,
  surface,
  motionConfig,
  publishedConfig,
  cloudApplications,
  siteOverrides = null,
  initialTab,
  downloadSettings,
  onUpdateDownloadSettings,
  onRefreshPublicData,
  onOpenVisualStudioOnSite,
  onOpenLiveEditOnSite,
  onViewPublicSite,
  onApplyCloudProfile,
}) => {
  const isAr = lang === 'ar';
  const copy = getOwnerCopy(lang).console;
  const siteCopy = COPY[lang];

  // Command Center 2.0 + Creative Studio Persistent State
  const [prefs, setPrefs] = useState<DeveloperPreferencesDoc>(() =>
    readCachedPreferences(user.uid, user.displayName)
  );
  const [studio, setStudio] = useState<CreativeStudioDocument>(() =>
    readCachedCreativeStudio(user.uid)
  );
  const [undoStack, setUndoStack] = useState<CreativeStudioDocument[]>([]);
  const [redoStack, setRedoStack] = useState<CreativeStudioDocument[]>([]);
  const [previewProfile, setPreviewProfile] = useState<CreativeWorkspaceProfile | null>(null);
  const [previewExperiment, setPreviewExperiment] = useState<DesignExperimentItem | null>(null);
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'unsaved' | 'error'>('saved');
  const [recoveredDraft, setRecoveredDraft] = useState<CreativeStudioDocument | null>(() =>
    readUnsavedCreativeStudioDraft(user.uid)
  );
  const saveTimerRef = useRef<number | null>(null);
  const studioRef = useRef<CreativeStudioDocument>(studio);
  const undoStackRef = useRef<CreativeStudioDocument[]>(undoStack);
  const redoStackRef = useRef<CreativeStudioDocument[]>(redoStack);
  useEffect(() => {
    studioRef.current = studio;
  }, [studio]);
  useEffect(() => {
    undoStackRef.current = undoStack;
  }, [undoStack]);
  useEffect(() => {
    redoStackRef.current = redoStack;
  }, [redoStack]);
  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, []);
  const [activeTab, setActiveTab] = useState<CommandTabId>(initialTab ?? 'home');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Welcome, Focus Mode & Session State
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );
  const [greetingSeedOffset, setGreetingSeedOffset] = useState(0);
  const [welcomeModalOpen, setWelcomeModalOpen] = useState(false);
  const welcomeDismissedRef = useRef(false);
  const [focusModeActive, setFocusModeActive] = useState(false);
  const [focusElapsedSec, setFocusElapsedSec] = useState(0);
  const [exitSummaryOpen, setExitSummaryOpen] = useState(false);
  const sessionStartedAtRef = useRef<number>(Date.now());
  const [sessionActions, setSessionActions] = useState<SessionActionSummaryItem[]>([]);

  // Operational Ecosystem Data States (Preserved 100%)
  const [analyticsRows, setAnalyticsRows] = useState<DailyAnalyticsRow[]>([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [inquiries, setInquiries] = useState<InquiryDoc[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(true);
  const [cloudProfiles, setCloudProfiles] = useState<SavedStudioProfile[]>([]);
  const [reviews, setReviews] = useState<AppReviewItem[]>([]);
  const [articles, setArticles] = useState<SiteArticleItem[]>([]);
  const [notes, setNotes] = useState<DeveloperNoteItem[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [activities, setActivities] = useState<DeveloperActivityItem[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [visitors, setVisitors] = useState<VisitorProfileDoc[]>([]);
  const [loadingVisitors, setLoadingVisitors] = useState(true);
  const [downloadEvents, setDownloadEvents] = useState<DownloadEventDoc[]>([]);
  const [subscribers, setSubscribers] = useState<EmailSubscriberDoc[]>([]);
  const [loadingSubscribers, setLoadingSubscribers] = useState(true);
  const [supportTickets, setSupportTickets] = useState<SupportTicketDoc[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [blobTotalBytes, setBlobTotalBytes] = useState<number | null>(null);
  const [blobObjectCount, setBlobObjectCount] = useState<number | null>(null);

  const [inquiryFilter, setInquiryFilter] = useState<'all' | InquiryStatus>('all');
  const [inquirySearch, setInquirySearch] = useState('');

  // Catalog CRUD state
  const [editingApp, setEditingApp] = useState<ApplicationDraftInput | null>(null);
  const [appFormError, setAppFormError] = useState<string | null>(null);
  const [savingApp, setSavingApp] = useState(false);
  const [downloadBlobPickerOpen, setDownloadBlobPickerOpen] = useState(false);
  const [downloadBlobLoading, setDownloadBlobLoading] = useState(false);
  const [downloadBlobConfigured, setDownloadBlobConfigured] = useState(true);
  const [downloadBlobReason, setDownloadBlobReason] =
    useState<BlobUnconfiguredReason>('missing_token');
  const [downloadBlobItems, setDownloadBlobItems] = useState<BlobWarehouseItem[]>([]);
  const [downloadBlobError, setDownloadBlobError] = useState<string | null>(null);

  const openDownloadBlobPicker = useCallback(async () => {
    setDownloadBlobPickerOpen(true);
    setDownloadBlobLoading(true);
    setDownloadBlobError(null);
    try {
      const res = await listBlobWarehouse({ limit: 120 });
      setDownloadBlobConfigured(res.configured);
      setDownloadBlobReason(res.reason || 'missing_token');
      setDownloadBlobItems(
        res.blobs.filter(
          (item) => item.kind === 'package' || item.kind === 'archive' || item.kind === 'document'
        )
      );
    } catch (err) {
      setDownloadBlobError(err instanceof Error ? err.message : String(err));
    } finally {
      setDownloadBlobLoading(false);
    }
  }, []);

  // Site Config Banner & Sponsorship state
  const [announcementEnabled, setAnnouncementEnabled] = useState(
    publishedConfig?.announcementEnabled ?? false
  );
  const [announcementEn, setAnnouncementEn] = useState(publishedConfig?.announcementEn ?? '');
  const [announcementAr, setAnnouncementAr] = useState(publishedConfig?.announcementAr ?? '');
  const [sponsorshipEnabled, setSponsorshipEnabled] = useState(
    publishedConfig?.sponsorshipEnabled ?? false
  );
  const [sponsorshipPartnerName, setSponsorshipPartnerName] = useState(
    publishedConfig?.sponsorshipPartnerName ?? ''
  );
  const [sponsorshipPartnerUrl, setSponsorshipPartnerUrl] = useState(
    publishedConfig?.sponsorshipPartnerUrl ?? ''
  );
  const [sponsorshipLabelEn, setSponsorshipLabelEn] = useState(
    publishedConfig?.sponsorshipLabelEn ?? ''
  );
  const [sponsorshipLabelAr, setSponsorshipLabelAr] = useState(
    publishedConfig?.sponsorshipLabelAr ?? ''
  );
  const [defaultDarkMode, setDefaultDarkMode] = useState(
    publishedConfig?.defaultDarkMode ?? sanctuaryMode
  );
  const [btnSettings, setBtnSettings] = useState<DownloadButtonSettings>(() =>
    normalizeDownloadButtonSettings(downloadSettings ?? publishedConfig?.downloadButton)
  );
  const [heroMediaConfig, setHeroMediaConfig] = useState<HeroMediaConfig>({
    imageUrl: publishedConfig?.heroImageUrl ?? '',
    videoUrl: publishedConfig?.heroVideoUrl ?? '',
    sloganEn: publishedConfig?.heroSloganEn ?? '',
    sloganAr: publishedConfig?.heroSloganAr ?? '',
  });
  const [promotionsList, setPromotionsList] = useState<PromotionBoardItem[]>([]);
  const [publishingHero, setPublishingHero] = useState(false);
  const [publishingPalette, setPublishingPalette] = useState(false);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const configDirtyRef = useRef(false);

  const [publishing, setPublishing] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 4200);
  }, []);

  // Keep settings form synchronized with live Firestore publishedConfig when user has no unsaved edits
  useEffect(() => {
    if (!publishedConfig || configDirtyRef.current) return;
    setAnnouncementEnabled(Boolean(publishedConfig.announcementEnabled));
    setAnnouncementEn(publishedConfig.announcementEn ?? '');
    setAnnouncementAr(publishedConfig.announcementAr ?? '');
    setSponsorshipEnabled(Boolean(publishedConfig.sponsorshipEnabled));
    setSponsorshipPartnerName(publishedConfig.sponsorshipPartnerName ?? '');
    setSponsorshipPartnerUrl(publishedConfig.sponsorshipPartnerUrl ?? '');
    setSponsorshipLabelEn(publishedConfig.sponsorshipLabelEn ?? '');
    setSponsorshipLabelAr(publishedConfig.sponsorshipLabelAr ?? '');
    setDefaultDarkMode(Boolean(publishedConfig.defaultDarkMode));
    if (publishedConfig.downloadButton || downloadSettings) {
      setBtnSettings(
        normalizeDownloadButtonSettings(downloadSettings ?? publishedConfig.downloadButton)
      );
    }
    setHeroMediaConfig({
      imageUrl: publishedConfig.heroImageUrl ?? '',
      videoUrl: publishedConfig.heroVideoUrl ?? '',
      sloganEn: publishedConfig.heroSloganEn ?? '',
      sloganAr: publishedConfig.heroSloganAr ?? '',
    });
  }, [publishedConfig, downloadSettings]);

  // OS Media Listeners
  useEffect(() => {
    const darkMq = window.matchMedia('(prefers-color-scheme: dark)');
    const onDark = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    darkMq.addEventListener('change', onDark);
    return () => {
      darkMq.removeEventListener('change', onDark);
    };
  }, []);

  // Focus Mode Timer
  useEffect(() => {
    if (!focusModeActive) {
      setFocusElapsedSec(0);
      return;
    }
    const id = window.setInterval(() => setFocusElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [focusModeActive]);

  // Helper to log real developer actions in Firestore + live state + session exit summary
  const recordRealAction = useCallback(
    async (
      category: ActivityCategory,
      action: string,
      targetLabel: string,
      targetId = '',
      details = ''
    ) => {
      setSessionActions((prev) => [
        {
          id: `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          category,
          label: targetLabel ? `${action}: ${targetLabel}` : action,
          timestampMs: Date.now(),
        },
        ...prev,
      ]);

      const entry = await logDeveloperActivity({
        ownerUid: user.uid,
        category,
        action,
        targetId,
        targetLabel,
        details,
      });
      setActivities((prev) => [entry, ...prev].slice(0, 60));
    },
    [user.uid]
  );

  // Debounced/immediate persist helper for Command Center preferences
  const commitPrefs = useCallback(
    (next: DeveloperPreferencesDoc) => {
      const stamped = { ...next, updatedAtMs: Date.now() };
      setPrefs(stamped);
      void saveDeveloperPreferences(stamped).catch((err) => {
        showToast(formatCloudError(err, isAr));
      });
    },
    [isAr, showToast]
  );

  // Persist Creative Studio document cleanly with Undo/Redo & debounced cloud sync
  const persistStudioNow = useCallback(
    async (docToSave: CreativeStudioDocument) => {
      setSaveState('saving');
      try {
        await saveCreativeStudio(docToSave);
        setSaveState('saved');
      } catch (err) {
        setSaveState('error');
        showToast(formatCloudError(err, isAr));
      }
    },
    [isAr, showToast]
  );

  const commitStudio = useCallback(
    (next: CreativeStudioDocument, note?: string, pushHistory = true) => {
      const current = studioRef.current;
      const stamped = { ...next, updatedAtMs: Date.now() };
      if (pushHistory) {
        setUndoStack((prev) => [...prev.slice(-39), current]);
        setRedoStack([]);
      }
      studioRef.current = stamped;
      setStudio(stamped);
      saveUnsavedCreativeStudioDraft(stamped);
      setSaveState('unsaved');

      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = window.setTimeout(() => {
        void persistStudioNow(stamped);
      }, 1300);

      if (note) {
        void recordRealAction('design', note, stamped.motionExtreme.ambientId);
      }
    },
    [persistStudioNow, recordRealAction]
  );

  const handleUndoStudio = useCallback(() => {
    const stack = undoStackRef.current;
    if (stack.length === 0) return;
    const current = studioRef.current;
    const prevDoc = stack[stack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [current, ...r.slice(0, 39)]);
    studioRef.current = prevDoc;
    setStudio(prevDoc);
    saveUnsavedCreativeStudioDraft(prevDoc);
    setSaveState('unsaved');
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => void persistStudioNow(prevDoc), 1300);
  }, [persistStudioNow]);

  const handleRedoStudio = useCallback(() => {
    const stack = redoStackRef.current;
    if (stack.length === 0) return;
    const current = studioRef.current;
    const nextDoc = stack[0];
    setRedoStack((r) => r.slice(1));
    setUndoStack((u) => [...u.slice(-39), current]);
    studioRef.current = nextDoc;
    setStudio(nextDoc);
    saveUnsavedCreativeStudioDraft(nextDoc);
    setSaveState('unsaved');
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => void persistStudioNow(nextDoc), 1300);
  }, [persistStudioNow]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      e.preventDefault();
      if (e.shiftKey) handleRedoStudio();
      else handleUndoStudio();
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saveState === 'unsaved' || saveState === 'saving') {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [handleRedoStudio, handleUndoStudio, saveState]);

  const handleAddFavorite = useCallback(
    (kind: FavoriteKind, label: string, payload: unknown) => {
      const fav = {
        id: `fav-${Date.now().toString(36)}`,
        kind,
        collectionName: 'General',
        label,
        payloadJson: JSON.stringify(payload),
        createdAtMs: Date.now(),
      };
      commitStudio({ ...studio, favorites: [fav, ...studio.favorites].slice(0, 60) });
      showToast(isAr ? `أضيف إلى المفضلة: ${label}` : `Added to favorites: ${label}`);
    },
    [commitStudio, isAr, showToast, studio]
  );

  const handleApplyWorkspaceProfile = useCallback(
    (prof: CreativeWorkspaceProfile) => {
      commitPrefs({
        ...prefs,
        appearance: {
          ...prefs.appearance,
          themeMode: prof.themeMode,
          navLayout: prof.navLayout,
          density: prof.density,
          performanceMode: prof.performanceMode,
          cornerRadiusPx: prof.cornerRadiusPx,
          surfaceTransparency: prof.surfaceTransparency,
          shadowIntensity: prof.shadowIntensity,
          typographyScale: prof.typographyScale,
        },
        motionStudio: {
          ...prefs.motionStudio,
          presetId: prof.motionExtreme.ambientId,
        },
      });
      commitStudio(
        {
          ...studio,
          colorLab: {
            ...studio.colorLab,
            tokens: { ...prof.colors },
          },
          motionExtreme: {
            ...studio.motionExtreme,
            ambientId: prof.motionExtreme.ambientId,
            transitionId: prof.motionExtreme.transitionId,
            interactiveEffects: [...prof.motionExtreme.interactiveEffects],
          },
          pageOverrides: { ...prof.pageOverrides },
          sectionOverrides: { ...prof.sectionOverrides },
          componentOverrides: { ...prof.componentOverrides },
        },
        isAr ? `تطبيق ملف المساحة: ${prof.name}` : `Applied profile: ${prof.name}`
      );
      showToast(isAr ? `تم تطبيق الملف: ${prof.name}` : `Applied profile: ${prof.name}`);
    },
    [commitPrefs, commitStudio, isAr, prefs, showToast, studio]
  );

  // Load CMS (merges errors cleanly without clobbering unrelated dashboard errors)
  const reloadCms = useCallback(async () => {
    const revPrefix = isAr ? 'التقييمات:' : 'Reviews:';
    const artPrefix = isAr ? 'المقالات:' : 'Articles:';
    const [revsRes, artsRes] = await Promise.allSettled([
      fetchAllReviews(),
      fetchAllArticles(),
    ]);
    const cmsErrs: string[] = [];
    if (revsRes.status === 'fulfilled') setReviews(revsRes.value);
    else cmsErrs.push(`${revPrefix} ${formatCloudError(revsRes.reason, isAr)}`);
    if (artsRes.status === 'fulfilled') setArticles(artsRes.value);
    else cmsErrs.push(`${artPrefix} ${formatCloudError(artsRes.reason, isAr)}`);
    setLoadErrors((prev) => [
      ...prev.filter((e) => !e.startsWith(revPrefix) && !e.startsWith(artPrefix)),
      ...cmsErrs,
    ]);
  }, [isAr]);

  // Initial Dashboard Hydration (Parallel Firestore Loads with honest error reporting)
  const loadDashboardData = useCallback(async () => {
    setLoadingAnalytics(true);
    setLoadingInquiries(true);
    setLoadingNotes(true);
    setLoadingActivities(true);
    setLoadingVisitors(true);
    setLoadingSubscribers(true);
    setLoadingTickets(true);
    setLoadErrors([]);

    try {
      const results = await Promise.allSettled([
        fetchDailyAnalytics(30),
        fetchOwnerInquiries(),
        fetchOwnerProfiles(user.uid),
        fetchAllReviews(),
        fetchAllArticles(),
        fetchDeveloperPreferences(user.uid, user.displayName),
        fetchCreativeStudio(user.uid),
        fetchDeveloperNotes(user.uid),
        fetchDeveloperActivity(user.uid),
        fetchPromotionsBoard(),
        fetchOwnerVisitors(120),
        fetchOwnerDownloadEvents(200),
        fetchOwnerSubscribers(150),
        fetchOwnerSupportTickets(150),
        listBlobWarehouse({ limit: 200 }),
      ]);

      const nextErrors: string[] = [];
      const [
        rowsRes,
        inqsRes,
        profsRes,
        revsRes,
        artsRes,
        prefsRes,
        studioRes,
        notesRes,
        activityRes,
        promosRes,
        visitorsRes,
        dlEventsRes,
        subsRes,
        ticketsRes,
        blobRes,
      ] = results;

      if (rowsRes.status === 'fulfilled') setAnalyticsRows(rowsRes.value);
      else nextErrors.push(`${isAr ? 'الإحصائيات' : 'Analytics'}: ${formatCloudError(rowsRes.reason, isAr)}`);

      if (inqsRes.status === 'fulfilled') setInquiries(inqsRes.value);
      else nextErrors.push(`${isAr ? 'الرسائل' : 'Inquiries'}: ${formatCloudError(inqsRes.reason, isAr)}`);

      if (profsRes.status === 'fulfilled') setCloudProfiles(profsRes.value);
      else nextErrors.push(`${isAr ? 'الملفات المحفوظة' : 'Saved Profiles'}: ${formatCloudError(profsRes.reason, isAr)}`);

      if (revsRes.status === 'fulfilled') setReviews(revsRes.value);
      else nextErrors.push(`${isAr ? 'التقييمات' : 'Reviews'}: ${formatCloudError(revsRes.reason, isAr)}`);

      if (artsRes.status === 'fulfilled') setArticles(artsRes.value);
      else nextErrors.push(`${isAr ? 'المقالات' : 'Articles'}: ${formatCloudError(artsRes.reason, isAr)}`);

      const fetchedPrefs =
        prefsRes.status === 'fulfilled'
          ? prefsRes.value
          : readCachedPreferences(user.uid, user.displayName);
      setPrefs(fetchedPrefs);
      if (prefsRes.status === 'rejected') {
        nextErrors.push(`${isAr ? 'تفضيلات لوحة المطور' : 'Preferences'}: ${formatCloudError(prefsRes.reason, isAr)}`);
      }

      if (studioRes.status === 'fulfilled') {
        setStudio(studioRes.value);
      } else {
        setStudio(readCachedCreativeStudio(user.uid));
        nextErrors.push(`${isAr ? 'الاستوديو البصري' : 'Creative Studio'}: ${formatCloudError(studioRes.reason, isAr)}`);
      }

      if (notesRes.status === 'fulfilled') setNotes(notesRes.value);
      else nextErrors.push(`${isAr ? 'الملاحظات' : 'Notes'}: ${formatCloudError(notesRes.reason, isAr)}`);

      if (activityRes.status === 'fulfilled') setActivities(activityRes.value);
      else nextErrors.push(`${isAr ? 'سجل النشاط' : 'Activity'}: ${formatCloudError(activityRes.reason, isAr)}`);

      if (promosRes.status === 'fulfilled') setPromotionsList(promosRes.value);
      else nextErrors.push(`${isAr ? 'الإعلانات' : 'Promotions'}: ${formatCloudError(promosRes.reason, isAr)}`);

      if (visitorsRes.status === 'fulfilled') setVisitors(visitorsRes.value);
      else nextErrors.push(`${isAr ? 'الزوار' : 'Visitors'}: ${formatCloudError(visitorsRes.reason, isAr)}`);

      if (dlEventsRes.status === 'fulfilled') setDownloadEvents(dlEventsRes.value);
      else nextErrors.push(`${isAr ? 'أحداث التحميل' : 'Download Events'}: ${formatCloudError(dlEventsRes.reason, isAr)}`);

      if (subsRes.status === 'fulfilled') setSubscribers(subsRes.value);
      else nextErrors.push(`${isAr ? 'المشتركون' : 'Subscribers'}: ${formatCloudError(subsRes.reason, isAr)}`);

      if (ticketsRes.status === 'fulfilled') setSupportTickets(ticketsRes.value);
      else nextErrors.push(`${isAr ? 'تذاكر الدعم' : 'Support Tickets'}: ${formatCloudError(ticketsRes.reason, isAr)}`);
      if (blobRes.status === 'fulfilled' && blobRes.value.configured) {
        const bytes = blobRes.value.blobs.reduce((acc, item) => acc + (Number(item.size) || 0), 0);
        setBlobTotalBytes(bytes);
        setBlobObjectCount(blobRes.value.blobs.length);
      } else {
        setBlobTotalBytes(null);
        setBlobObjectCount(null);
      }

      if (nextErrors.length > 0) {
        setLoadErrors(nextErrors);
      }

      // Evaluate Dynamic Welcome Overlay strictly per cadence rules (never re-triggering on reloads)
      const todayKey = getTodayDateKey();
      let lastSeenDay: string | null = null;
      let shownThisSession = false;
      try {
        lastSeenDay = window.localStorage.getItem(WELCOME_DAY_STORAGE_KEY);
        shownThisSession = window.sessionStorage.getItem(WELCOME_SESSION_KEY) === '1';
      } catch {
        // Ignore storage restrictions
      }
      if (
        shouldDisplayWelcomeOnEntry(
          fetchedPrefs.welcome.cadence,
          welcomeDismissedRef.current,
          todayKey,
          lastSeenDay,
          shownThisSession
        )
      ) {
        setWelcomeModalOpen(true);
        try {
          window.localStorage.setItem(WELCOME_DAY_STORAGE_KEY, todayKey);
          window.sessionStorage.setItem(WELCOME_SESSION_KEY, '1');
        } catch {
          // Ignore
        }
      }
    } finally {
      setLoadingAnalytics(false);
      setLoadingInquiries(false);
      setLoadingNotes(false);
      setLoadingActivities(false);
      setLoadingVisitors(false);
      setLoadingSubscribers(false);
      setLoadingTickets(false);
    }
  }, [isAr, user.displayName, user.uid]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  // Effective previewable studio & appearance (non-destructive profile/experiment sandboxing)
  const effectiveStudio = useMemo<CreativeStudioDocument>(() => {
    if (previewProfile) {
      return {
        ...studio,
        colorLab: { ...studio.colorLab, tokens: previewProfile.colors },
        motionExtreme: {
          ...studio.motionExtreme,
          ambientId: previewProfile.motionExtreme.ambientId,
          transitionId: previewProfile.motionExtreme.transitionId,
          interactiveEffects: previewProfile.motionExtreme.interactiveEffects,
        },
        pageOverrides: previewProfile.pageOverrides,
        sectionOverrides: previewProfile.sectionOverrides,
        componentOverrides: previewProfile.componentOverrides,
      };
    }
    if (previewExperiment) {
      return {
        ...studio,
        colorLab: { ...studio.colorLab, tokens: previewExperiment.colors },
        motionExtreme: {
          ...studio.motionExtreme,
          ambientId: previewExperiment.ambientId,
          transitionId: previewExperiment.transitionId,
          interactiveEffects: previewExperiment.interactiveEffects,
        },
      };
    }
    return studio;
  }, [previewExperiment, previewProfile, studio]);

  const effectiveAppearance = useMemo<CommandAppearanceSettings>(() => {
    if (previewProfile) {
      return {
        ...prefs.appearance,
        themeMode: previewProfile.themeMode,
        navLayout: previewProfile.navLayout,
        density: previewProfile.density,
        performanceMode: previewProfile.performanceMode,
        cornerRadiusPx: previewProfile.cornerRadiusPx,
        surfaceTransparency: previewProfile.surfaceTransparency,
        shadowIntensity: previewProfile.shadowIntensity,
        typographyScale: previewProfile.typographyScale,
      };
    }
    if (previewExperiment) {
      return {
        ...prefs.appearance,
        cornerRadiusPx: previewExperiment.cornerRadiusPx,
        shadowIntensity: previewExperiment.shadowIntensity,
      };
    }
    return prefs.appearance;
  }, [prefs.appearance, previewExperiment, previewProfile]);

  // Derived Theme Tokens for `.fa-command-center`
  const resolvedDark =
    effectiveAppearance.themeMode === 'dark'
      ? true
      : effectiveAppearance.themeMode === 'light'
      ? false
      : systemPrefersDark;

  const resolvedActivePage = useMemo(
    () =>
      resolvePageVisuals(
        effectiveStudio,
        effectiveAppearance,
        prefs.motionStudio,
        activeTab
      ),
    [activeTab, effectiveAppearance, effectiveStudio, prefs.motionStudio]
  );

  const resolvedCardComponent = useMemo(
    () =>
      resolveComponentVisuals(
        resolvedActivePage,
        effectiveAppearance,
        effectiveStudio.componentOverrides.card
      ),
    [effectiveAppearance, effectiveStudio.componentOverrides.card, resolvedActivePage]
  );

  const cmdCssVars = useMemo(() => {
    const a = effectiveAppearance;
    const c = resolvedActivePage.colors;
    const onPrimary = pickAccessibleForeground(c.primary);
    const radiusPx = effectiveStudio.componentOverrides.card?.radiusPx ?? a.cornerRadiusPx;

    return {
      '--cmd-bg': c.background,
      '--cmd-bg-alt': c.surfaceElevated,
      '--cmd-surface': c.surface,
      '--cmd-sidebar': resolvedActivePage.sidebarTint,
      '--cmd-nav': resolvedActivePage.headerTint,
      '--cmd-text': c.text,
      '--cmd-muted': c.textMuted,
      '--cmd-primary': c.primary,
      '--cmd-on-primary': onPrimary,
      '--cmd-accent': c.accent,
      '--cmd-glow': c.glow,
      '--cmd-border': c.border,
      '--cmd-radius': `${radiusPx}px`,
      '--cmd-shadow':
        resolvedActivePage.shadowIntensity <= 5
          ? 'none'
          : `0 10px 30px -12px rgba(0, 0, 0, ${(resolvedActivePage.shadowIntensity / 100) * (resolvedDark ? 0.55 : 0.16)})`,
      '--comp-card-bg': resolvedCardComponent.surfaceBg,
      '--comp-card-border': resolvedCardComponent.borderColor,
      '--comp-card-radius': `${resolvedCardComponent.radiusPx}px`,
      // Scoped compatibility variables for embedded components (`ExecutiveCms`, `OwnerBlobWarehouse`)
      '--fa-bg': c.background,
      '--fa-bg-alt': c.surfaceElevated,
      '--fa-surface': c.surface,
      '--fa-text': c.text,
      '--fa-muted': c.textMuted,
      '--fa-primary': c.primary,
      '--fa-primary-deep': c.secondary,
      '--fa-on-primary': onPrimary,
      '--fa-accent': c.accent,
      '--fa-on-accent': pickAccessibleForeground(c.accent),
      '--fa-border': c.border,
      '--fa-border-strong': c.accent,
      '--fa-radius': `${radiusPx}px`,
      fontSize: `${resolvedActivePage.typographyScale}%`,
    } as React.CSSProperties;
  }, [
    effectiveAppearance,
    effectiveStudio.componentOverrides.card,
    resolvedActivePage,
    resolvedCardComponent,
    resolvedDark,
  ]);

  // Derived Dynamic Greeting
  const visitStatus = useMemo(() => {
    const todayKey = getTodayDateKey();
    try {
      const last = window.localStorage.getItem(WELCOME_DAY_STORAGE_KEY);
      return {
        isFirstVisitToday: last !== todayKey,
        isReturningSameDay: last === todayKey,
      };
    } catch {
      return { isFirstVisitToday: true, isReturningSameDay: false };
    }
  }, []);

  const newInquiriesCount = useMemo(
    () => inquiries.filter((i) => i.status === 'new').length,
    [inquiries]
  );

  const greeting = useMemo(
    () =>
      generateDynamicGreeting({
        lang,
        displayName: prefs.identity.displayName,
        now: new Date(),
        isFirstVisitToday: visitStatus.isFirstVisitToday,
        isReturningSameDay: visitStatus.isReturningSameDay,
        sessionFocus: prefs.welcome.sessionFocus,
        appsCount: cloudApplications.length,
        newInquiriesCount,
        pinnedNotesCount: notes.filter((n) => n.pinned).length,
        recentActivityCount: activities.length,
        seedOffset: greetingSeedOffset,
      }),
    [
      activities.length,
      cloudApplications.length,
      greetingSeedOffset,
      lang,
      newInquiriesCount,
      notes,
      prefs.identity.displayName,
      prefs.welcome.sessionFocus,
      visitStatus.isFirstVisitToday,
      visitStatus.isReturningSameDay,
    ]
  );

  // Analytics & Inquiries Memos
  const stats = useMemo(() => summarizeAnalytics(analyticsRows), [analyticsRows]);
  const last14 = useMemo(() => analyticsRows.slice(-14), [analyticsRows]);
  const maxBar = useMemo(
    () => Math.max(1, ...last14.map((r) => Math.max(r.pageViews, r.appViews))),
    [last14]
  );

  const filteredInquiries = useMemo(() => {
    return inquiries.filter((item) => {
      if (inquiryFilter !== 'all' && item.status !== inquiryFilter) return false;
      if (inquirySearch.trim()) {
        const q = inquirySearch.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.message.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [inquiries, inquiryFilter, inquirySearch]);

  const privateUrl = useMemo(() => {
    if (typeof window === 'undefined') return '?portal=owner';
    return `${window.location.origin}/?portal=owner`;
  }, []);

  // Navigation Helper updating recent work state
  const handleSelectTab = useCallback(
    (nextTab: CommandTabId) => {
      setActiveTab(nextTab);
      setMobileDrawerOpen(false);
      const meta = COMMAND_TAB_METADATA[nextTab];
      if (nextTab !== 'home' && meta) {
        commitPrefs({
          ...prefs,
          layout: {
            ...prefs.layout,
            lastActiveTab: nextTab,
            lastEditedLabelEn: meta.labelEn,
            lastEditedLabelAr: meta.labelAr,
          },
        });
      }
    },
    [commitPrefs, prefs]
  );

  // Operational Handlers wired with Real Activity Audit Logs & honest error reporting
  const handleInquiryStatus = async (id: string, status: InquiryStatus) => {
    try {
      await updateInquiryStatus(id, status);
      setInquiries((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
      void recordRealAction('inquiries', `Marked inquiry ${status}`, id, id);
    } catch (err) {
      showToast(formatCloudError(err, isAr));
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      await deleteInquiryRecord(id);
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      void recordRealAction('inquiries', 'Deleted inquiry', id, id);
    } catch (err) {
      showToast(formatCloudError(err, isAr));
    }
  };

  const handleSaveApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingApp) return;
    const validationErr = validateApplicationDraft(editingApp);
    if (validationErr) {
      setAppFormError(validationErr);
      return;
    }
    setAppFormError(null);
    setSavingApp(true);
    try {
      await saveApplicationRecord(editingApp, user.uid);
      await onRefreshPublicData();
      void recordRealAction(
        'catalog',
        isAr ? 'حفظ تطبيق في الدليل' : 'Saved application record',
        isAr ? editingApp.nameAr : editingApp.nameEn,
        editingApp.id,
        `Stage: ${editingApp.status} · Category: ${editingApp.category}`
      );
      setEditingApp(null);
      showToast(isAr ? 'تم حفظ التطبيق وتحديث الموقع مباشرة' : 'Application saved live');
    } catch (err) {
      const msg = formatCloudError(err, isAr);
      setAppFormError(msg);
      showToast(msg);
    } finally {
      setSavingApp(false);
    }
  };

  const handleDeleteApp = async (app: ApplicationItem) => {
    try {
      await deleteApplicationRecord(app.id);
      await onRefreshPublicData();
      void recordRealAction(
        'catalog',
        isAr ? 'حذف تطبيق من الدليل' : 'Deleted application',
        app.name[lang],
        app.id
      );
      showToast(isAr ? 'تم حذف التطبيق من السحابة' : 'Application deleted');
    } catch (err) {
      showToast(formatCloudError(err, isAr));
    }
  };

  const handleSyncStarterCatalog = async () => {
    try {
      await syncStarterCatalogToFirestore(user.uid);
      await onRefreshPublicData();
      void recordRealAction(
        'catalog',
        isAr ? 'استيراد الكتالوج الأساسي للسحابة' : 'Synced starter catalog to Firestore',
        'starter-catalog'
      );
      showToast(isAr ? 'تم استيراد التطبيقات الأساسية بنجاح' : 'Starter catalog synced');
    } catch (err) {
      showToast(formatCloudError(err, isAr));
    }
  };

  const handlePublishGlobalConfig = async () => {
    setPublishing(true);
    try {
      await publishSiteConfig(
        {
          defaultDarkMode,
          dayPalette,
          nightPalette,
          surface,
          motion: motionConfig,
          announcementEnabled,
          announcementEn,
          announcementAr,
          sponsorshipEnabled,
          sponsorshipLabelEn,
          sponsorshipLabelAr,
          sponsorshipPartnerName,
          sponsorshipPartnerUrl,
          downloadButton: btnSettings,
          heroImageUrl: heroMediaConfig.imageUrl,
          heroVideoUrl: heroMediaConfig.videoUrl,
          heroSloganEn: heroMediaConfig.sloganEn,
          heroSloganAr: heroMediaConfig.sloganAr,
        },
        user.uid
      );
      configDirtyRef.current = false;
      await onRefreshPublicData();
      void recordRealAction(
        'design',
        isAr ? 'نشر الإعدادات والتصميم العام للزوار' : 'Published global config & theme live',
        'site_config/published',
        'published'
      );
      showToast(copy.publishedToast);
    } catch (err) {
      showToast(formatCloudError(err, isAr));
    } finally {
      setPublishing(false);
    }
  };

  const handlePublishColorLabToSite = async (tokens: FullColorTokens, targetDark: boolean) => {
    setPublishingPalette(true);
    try {
      const mappedPalette: ThemePaletteTokens = {
        bg: tokens.background,
        bgAlt: tokens.navigation || tokens.card || tokens.surface,
        surface: tokens.surface,
        surfaceElevated: tokens.surfaceElevated || tokens.surface,
        primary: tokens.primary,
        accent: tokens.accent,
        text: tokens.text,
        footerBg: tokens.sidebar || tokens.surfaceElevated || tokens.background,
      };
      await publishSiteConfig(
        {
          defaultDarkMode,
          dayPalette: targetDark ? dayPalette : mappedPalette,
          nightPalette: targetDark ? mappedPalette : nightPalette,
          surface,
          motion: motionConfig,
          announcementEnabled,
          announcementEn,
          announcementAr,
          sponsorshipEnabled,
          sponsorshipLabelEn,
          sponsorshipLabelAr,
          sponsorshipPartnerName,
          sponsorshipPartnerUrl,
          downloadButton: btnSettings,
          heroImageUrl: heroMediaConfig.imageUrl,
          heroVideoUrl: heroMediaConfig.videoUrl,
          heroSloganEn: heroMediaConfig.sloganEn,
          heroSloganAr: heroMediaConfig.sloganAr,
        },
        user.uid
      );
      await onRefreshPublicData();
      void recordRealAction(
        'design',
        isAr
          ? `نشر ألوان مختبر الألوان (${targetDark ? 'الوضع الليلي' : 'الوضع النهاري'}) للموقع العام`
          : `Published Color Lab palette (${targetDark ? 'Dark' : 'Light'}) to public site`,
        'site_config/published',
        'published'
      );
      showToast(
        isAr
          ? targetDark
            ? 'تم نشر الألوان على الوضع الليلي في الموقع العام بنجاح'
            : 'تم نشر الألوان على الوضع النهاري في الموقع العام بنجاح'
          : targetDark
          ? 'Dark palette published to public site'
          : 'Light palette published to public site'
      );
    } catch (err) {
      showToast(formatCloudError(err, isAr));
    } finally {
      setPublishingPalette(false);
    }
  };

  const handlePublishHeroMedia = async (nextHero: HeroMediaConfig) => {
    setPublishingHero(true);
    setHeroMediaConfig(nextHero);
    try {
      await publishSiteConfig(
        {
          defaultDarkMode,
          dayPalette,
          nightPalette,
          surface,
          motion: motionConfig,
          announcementEnabled,
          announcementEn,
          announcementAr,
          sponsorshipEnabled,
          sponsorshipLabelEn,
          sponsorshipLabelAr,
          sponsorshipPartnerName,
          sponsorshipPartnerUrl,
          downloadButton: btnSettings,
          heroImageUrl: nextHero.imageUrl,
          heroVideoUrl: nextHero.videoUrl,
          heroSloganEn: nextHero.sloganEn,
          heroSloganAr: nextHero.sloganAr,
        },
        user.uid
      );
      configDirtyRef.current = false;
      await onRefreshPublicData();
      void recordRealAction(
        'design',
        isAr ? 'تحديث صورة وفيديو البداية بالرئيسية' : 'Published Hero Showcase visual & slogan',
        'hero-showcase'
      );
      showToast(isAr ? 'تم نشر واجهة البداية للزوار' : 'Hero visual & slogan published');
    } catch (err) {
      showToast(formatCloudError(err, isAr));
    } finally {
      setPublishingHero(false);
    }
  };

  const handleSavePromotion = async (draft: PromotionDraftInput) => {
    try {
      await savePromotionItem(draft, user.uid);
      const updated = await fetchPromotionsBoard();
      setPromotionsList(updated);
      await onRefreshPublicData();
      void recordRealAction(
        'cms',
        isAr ? 'حفظ إعلان / تحديث في اللوحة' : 'Saved promotion board entry',
        isAr ? draft.titleAr : draft.titleEn,
        draft.id
      );
      showToast(isAr ? 'تم حفظ الإعلان ونشره في الصفحة الرئيسية' : 'Promotion entry published');
    } catch (err) {
      showToast(formatCloudError(err, isAr));
    }
  };

  const handleDeletePromotion = async (promoId: string) => {
    try {
      await deletePromotionItem(promoId);
      setPromotionsList((prev) => prev.filter((p) => p.id !== promoId));
      await onRefreshPublicData();
      void recordRealAction(
        'cms',
        isAr ? 'حذف عنصر من لوحة الإعلانات' : 'Deleted promotion entry',
        promoId,
        promoId
      );
      showToast(isAr ? 'تم حذف العنصر' : 'Promotion deleted');
    } catch (err) {
      showToast(formatCloudError(err, isAr));
    }
  };

  const handleSyncStarterPromotions = async () => {
    try {
      await syncStarterPromotionsToFirestore(user.uid);
      const updated = await fetchPromotionsBoard();
      setPromotionsList(updated);
      await onRefreshPublicData();
      void recordRealAction(
        'cms',
        isAr ? 'استيراد حملات الإعلانات الجاهزة للسحابة' : 'Synced starter promotion campaigns',
        'promotions_board'
      );
      showToast(isAr ? 'تم استيراد جميع الحملات الجاهزة إلى السحابة' : 'Starter campaigns synced');
    } catch (err) {
      showToast(formatCloudError(err, isAr));
    }
  };

  const handleSaveNote = async (
    draft: Omit<DeveloperNoteItem, 'id' | 'createdAtMs' | 'updatedAtMs'> & {
      id?: string;
      isNew?: boolean;
    }
  ) => {
    try {
      const saved = await saveDeveloperNote(draft);
      setNotes((prev) => {
        const filtered = prev.filter((n) => n.id !== saved.id);
        return [saved, ...filtered].sort((a, b) => {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          return b.updatedAtMs - a.updatedAtMs;
        });
      });
      void recordRealAction(
        'notes',
        draft.isNew
          ? isAr
            ? 'إضافة ملاحظة مطور'
            : 'Created developer note'
          : isAr
          ? 'تحديث ملاحظة مطور'
          : 'Updated developer note',
        saved.title,
        saved.id
      );
      showToast(isAr ? 'تم حفظ الملاحظة' : 'Developer note saved');
    } catch (err) {
      showToast(formatCloudError(err, isAr));
    }
  };

  const handleDeleteNote = async (id: string) => {
    const existing = notes.find((n) => n.id === id);
    try {
      await deleteDeveloperNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      void recordRealAction(
        'notes',
        isAr ? 'حذف ملاحظة مطور' : 'Deleted developer note',
        existing?.title || id,
        id
      );
    } catch (err) {
      showToast(formatCloudError(err, isAr));
    }
  };

  const handleCopyPrivateUrl = async () => {
    try {
      await navigator.clipboard.writeText(privateUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
      showToast(isAr ? 'تم نسخ رابط بوابة المالك' : 'Private portal link copied');
    } catch {
      // Ignore restricted clipboard
    }
  };

  const handleAttemptExitSite = () => {
    if (prefs.welcome.showExitSummary) {
      setExitSummaryOpen(true);
    } else {
      onViewPublicSite();
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    onViewPublicSite();
  };

  // Simplified 10-Section Owner Dashboard Navigation
  const openTicketsCount = useMemo(
    () => supportTickets.filter((t) => t.status !== 'resolved').length,
    [supportTickets]
  );

  const navItems: Array<{
    id: CommandTabId;
    label: string;
    Icon: React.ComponentType<{ size?: number; className?: string }>;
    badge?: number;
  }> = [
    { id: 'home', label: isAr ? 'نظرة عامة' : 'Overview', Icon: Home },
    { id: 'site_editor', label: isAr ? 'محرر الموقع' : 'Website Editor', Icon: Globe },
    { id: 'color_lab', label: isAr ? 'إدارة الألوان' : 'Colors', Icon: Palette },
    { id: 'blob', label: isAr ? 'مستودع التطبيقات' : 'Repository', Icon: HardDrive },
    {
      id: 'catalog',
      label: isAr ? 'إدارة التطبيقات' : 'Applications',
      Icon: AppWindow,
      badge: cloudApplications.length,
    },
    { id: 'analytics', label: isAr ? 'التحليلات' : 'Analytics', Icon: BarChart3 },
    { id: 'ads', label: isAr ? 'إدارة الإعلانات' : 'Ad Network', Icon: Megaphone },
    {
      id: 'visitors',
      label: isAr ? 'الزوار' : 'Visitors',
      Icon: Users,
      badge: visitors.length || undefined,
    },
    {
      id: 'subscribers',
      label: isAr ? 'المشتركون' : 'Subscribers',
      Icon: Mail,
      badge: subscribers.length || undefined,
    },
    {
      id: 'support',
      label: isAr ? 'الدعم الفني' : 'Support',
      Icon: LifeBuoy,
      badge: openTicketsCount + newInquiriesCount || undefined,
    },
    { id: 'settings', label: isAr ? 'إعدادات النظام' : 'Settings', Icon: Settings2 },
  ];

  const isCompact = effectiveAppearance.density === 'compact';
  const showSidebarDesktop = !focusModeActive && effectiveAppearance.navLayout === 'sidebar';
  const showTopDockDesktop = !focusModeActive && effectiveAppearance.navLayout === 'top';
  const activeTabMeta = COMMAND_TAB_METADATA[activeTab] ?? COMMAND_TAB_METADATA.home;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const WorkspaceEmblemIcon =
    effectiveStudio.personalization.workspaceIcon === 'compass'
      ? Compass
      : effectiveStudio.personalization.workspaceIcon === 'terminal'
      ? Terminal
      : effectiveStudio.personalization.workspaceIcon === 'layers'
      ? Layers
      : effectiveStudio.personalization.workspaceIcon === 'shield'
      ? Shield
      : effectiveStudio.personalization.workspaceIcon === 'gem'
      ? Gem
      : null;

  return (
    <div
      data-testid="owner-dashboard"
      data-command-theme={resolvedDark ? 'dark' : 'light'}
      style={cmdCssVars}
      className={`fa-command-center relative min-h-screen flex flex-col bg-[var(--cmd-bg)] text-[var(--cmd-text)] ${
        resolvedDark ? 'dark' : ''
      }`}
    >

      {/* Entry Welcome Overlay */}
      {welcomeModalOpen && (
        <DeveloperWelcomeOverlay
          lang={lang}
          greeting={greeting}
          identity={prefs.identity}
          sessionFocus={prefs.welcome.sessionFocus}
          cadence={prefs.welcome.cadence}
          lastActiveTab={prefs.layout.lastActiveTab}
          lastEditedLabel={
            isAr ? prefs.layout.lastEditedLabelAr : prefs.layout.lastEditedLabelEn
          }
          personalization={effectiveStudio.personalization}
          onDismiss={() => {
            welcomeDismissedRef.current = true;
            setWelcomeModalOpen(false);
          }}
          onCycleGreeting={() => setGreetingSeedOffset((n) => n + 1)}
          onChangeFocus={(focus) =>
            commitPrefs({ ...prefs, welcome: { ...prefs.welcome, sessionFocus: focus } })
          }
          onJumpToTab={handleSelectTab}
          onToggleFocusMode={() => setFocusModeActive(true)}
        />
      )}

      {/* Optional Exit Reflection Modal */}
      {exitSummaryOpen && (
        <SessionExitReflectionModal
          lang={lang}
          sessionActions={sessionActions}
          sessionStartedAtMs={sessionStartedAtRef.current}
          onConfirmExit={onViewPublicSite}
          onCancel={() => setExitSummaryOpen(false)}
        />
      )}

      {/* Interrupted Draft Recovery Bar */}
      {recoveredDraft && (
        <div
          role="region"
          aria-label="Draft recovery"
          className="relative z-40 border-b border-[var(--cmd-accent)] bg-[var(--cmd-surface)] px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2"
        >
          <span className="font-semibold">
            {isAr
              ? 'تم العثور على تعديلات إبداعية غير محفوظة سحابياً من الجلسة السابقة.'
              : 'Recovered unsaved Creative Studio changes from an interrupted session.'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setStudio(recoveredDraft);
                setRecoveredDraft(null);
                void persistStudioNow(recoveredDraft);
              }}
              className="rounded bg-[var(--cmd-primary)] px-3 py-1 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
            >
              {isAr ? 'استعادة وحفظ' : 'Restore & Sync'}
            </button>
            <button
              type="button"
              onClick={() => {
                clearUnsavedCreativeStudioDraft(user.uid);
                setRecoveredDraft(null);
              }}
              className="rounded border border-[var(--cmd-border)] px-3 py-1 font-semibold cursor-pointer"
            >
              {isAr ? 'تجاهل' : 'Discard'}
            </button>
          </div>
        </div>
      )}

      {/* Top Command Header Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--cmd-border)] bg-[var(--cmd-nav,var(--cmd-surface))] backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {!focusModeActive && (
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] cursor-pointer shrink-0"
              >
                <Menu size={16} />
              </button>
            )}

            <button
              type="button"
              onClick={() => handleSelectTab('home')}
              className="flex items-center gap-2.5 text-start cursor-pointer min-w-0"
            >
              {WorkspaceEmblemIcon ? (
                <div className="h-[34px] w-[34px] rounded-lg bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)] flex items-center justify-center shrink-0">
                  <WorkspaceEmblemIcon size={17} />
                </div>
              ) : (
                <GeometricLogo
                  size={34}
                  darkSurface={resolvedDark}
                  animateLogo={resolvedActivePage.atmosphereId !== 'minimal_ambient'}
                />
              )}
              <div className="min-w-0">
                <span className="font-display text-sm sm:text-base font-semibold block truncate">
                  {effectiveStudio.personalization.workspaceName || 'Family Apps · Command Center'}
                </span>
                <span className="text-[11px] text-[var(--cmd-muted)] hidden sm:block truncate">
                  {isAr ? activeTabMeta.labelAr : activeTabMeta.labelEn}
                </span>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Explicit Save State Indicator */}
            <button
              type="button"
              onClick={() => void persistStudioNow(studio)}
              title={isAr ? 'حالة الحفظ السحابي' : 'Studio cloud persistence state'}
              className="hidden md:inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
            >
              <Save size={12} className={saveState === 'error' ? 'text-red-500' : 'text-[var(--cmd-primary)]'} />
              <span>
                {saveState === 'saving'
                  ? isAr
                    ? 'جاري الحفظ...'
                    : 'Saving...'
                  : saveState === 'unsaved'
                  ? isAr
                    ? 'حفظ التغييرات'
                    : 'Unsaved · Save'
                  : saveState === 'error'
                  ? isAr
                    ? 'فشل · إعادة'
                    : 'Retry Save'
                  : isAr
                  ? 'محفوظ'
                  : 'Saved'}
              </span>
            </button>

            <button
              type="button"
              disabled={undoStack.length === 0}
              onClick={handleUndoStudio}
              title={isAr ? 'تراجع (Ctrl+Z)' : 'Undo (Ctrl+Z)'}
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] disabled:opacity-35 cursor-pointer"
            >
              <Undo2 size={13} />
            </button>
            <button
              type="button"
              disabled={redoStack.length === 0}
              onClick={handleRedoStudio}
              title={isAr ? 'إعادة (Ctrl+Shift+Z)' : 'Redo (Ctrl+Shift+Z)'}
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] disabled:opacity-35 cursor-pointer"
            >
              <Redo2 size={13} />
            </button>

            {/* Focus Mode Button / Active Timer */}
            <button
              type="button"
              onClick={() => setFocusModeActive((v) => !v)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                focusModeActive
                  ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                  : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)] hover:border-[var(--cmd-accent)]'
              }`}
            >
              <Focus size={13} />
              <span>
                {focusModeActive
                  ? `${isAr ? 'خروج من التركيز' : 'Exit Focus'} (${formatTimer(focusElapsedSec)})`
                  : isAr
                  ? 'وضع التركيز'
                  : 'Focus'}
              </span>
            </button>

            {!focusModeActive && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const currentMode = resolvedDark ? 'dark' : 'light';
                    const nextDark = !resolvedDark;
                    const nextMode = nextDark ? 'dark' : 'light';
                    let restoredTokens: FullColorTokens | null = null;
                    try {
                      window.localStorage.setItem(
                        `fa_cmd_mode_tokens_${user.uid}_${currentMode}`,
                        JSON.stringify(studio.colorLab.tokens)
                      );
                      const savedRaw = window.localStorage.getItem(
                        `fa_cmd_mode_tokens_${user.uid}_${nextMode}`
                      );
                      if (savedRaw) {
                        const parsed = JSON.parse(savedRaw) as FullColorTokens;
                        if (parsed && typeof parsed.background === 'string' && typeof parsed.primary === 'string') {
                          restoredTokens = parsed;
                        }
                      }
                    } catch {
                      // Ignore storage restrictions
                    }
                    commitPrefs({
                      ...prefs,
                      appearance: {
                        ...prefs.appearance,
                        themeMode: nextMode,
                      },
                    });
                    commitStudio({
                      ...studio,
                      colorLab: {
                        ...studio.colorLab,
                        tokens:
                          restoredTokens ||
                          (nextDark
                            ? createDefaultDarkColorTokens()
                            : createDefaultLightColorTokens()),
                      },
                    });
                  }}
                  title={isAr ? 'تبديل الوضع الليلي/النهاري' : 'Toggle Light/Dark Command Theme'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] hover:border-[var(--cmd-accent)] cursor-pointer shrink-0"
                >
                  {resolvedDark ? <Sun size={15} /> : <Moon size={15} />}
                </button>

                <button
                  type="button"
                  onClick={onToggleLanguage}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  {isAr ? 'EN' : 'العربية'}
                </button>

                <button
                  type="button"
                  disabled={publishing}
                  onClick={handlePublishGlobalConfig}
                  className="hidden sm:inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-3.5 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Send size={13} />
                  <span>{publishing ? copy.publishing : copy.publishBannerBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleAttemptExitSite}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ExternalLink size={13} />
                  <span className="hidden md:inline">{copy.viewPublicSite}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  title={copy.signOut}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--cmd-border)] text-red-500 hover:border-red-400 cursor-pointer shrink-0"
                >
                  <LogOut size={14} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Optional Desktop Top Dock Nav */}
        {showTopDockDesktop && (
          <nav
            aria-label="Command sections top navigation"
            className="hidden lg:block border-t border-[var(--cmd-border)] bg-[var(--cmd-surface)]/95"
          >
            <div className="mx-auto max-w-[1440px] px-6 py-2 flex items-center gap-1 overflow-x-auto">
              {navItems.map(({ id, label, Icon, badge }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectTab(id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                        : 'text-[var(--cmd-text)] hover:bg-[var(--cmd-bg)]'
                    }`}
                  >
                    <Icon size={13} />
                    <span>{label}</span>
                    {badge !== undefined && badge > 0 && (
                      <span className="font-mono text-[10px] opacity-80 tabular-nums">
                        ({badge})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[var(--cmd-surface)] border-e border-[var(--cmd-border)] p-4 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--cmd-border)] pb-3">
                <strong className="font-display text-sm font-semibold">
                  {prefs.identity.displayName}
                </strong>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 rounded-lg border border-[var(--cmd-border)] cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
              <nav className="space-y-1">
                {navItems.map(({ id, label, Icon, badge }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectTab(id)}
                    className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold cursor-pointer ${
                      activeTab === id
                        ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                        : 'hover:bg-[var(--cmd-bg)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon size={14} />
                      <span>{label}</span>
                    </span>
                    {badge !== undefined && badge > 0 && (
                      <span className="font-mono text-[11px] tabular-nums">{badge}</span>
                    )}
                  </button>
                ))}
              </nav>
            </div>
          </aside>
        </div>
      )}

      {/* Floating Toast */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-16 sm:bottom-5 end-5 z-50 rounded-xl border border-[var(--cmd-accent)] bg-[var(--cmd-surface)] px-4 py-3 text-xs font-semibold shadow-xl flex items-center gap-2"
        >
          <Check size={14} className="text-[var(--cmd-primary)] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Main Command Center Shell */}
      <div
        className={`relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 ${
          isCompact ? 'py-4' : 'py-6 sm:py-8'
        } pb-20 lg:pb-10 grid grid-cols-1 ${
          showSidebarDesktop ? 'lg:grid-cols-[252px_1fr] gap-6' : 'gap-6'
        }`}
      >
        {/* Desktop Sidebar */}
        {showSidebarDesktop && (
          <aside className="hidden lg:block space-y-4">
            {/* Compact Identity Card in Sidebar */}
            <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 space-y-2.5">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)] flex items-center justify-center font-display text-xs font-bold shrink-0">
                  {prefs.identity.avatarInitials}
                </div>
                <div className="min-w-0">
                  <strong className="block text-xs font-semibold truncate">
                    {prefs.identity.displayName}
                  </strong>
                  <span className="block text-[11px] text-[var(--cmd-muted)] truncate">
                    {isAr ? prefs.identity.roleTitleAr : prefs.identity.roleTitleEn}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--cmd-primary)] font-medium">
                <ShieldCheck size={12} className="shrink-0" />
                <span className="truncate">{user.email}</span>
              </div>
            </div>

            {/* Sidebar Navigation List */}
            <nav
              aria-label="Command sections sidebar"
              className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-2 space-y-0.5"
            >
              {navItems.map(({ id, label, Icon, badge }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectTab(id)}
                    className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                        : 'text-[var(--cmd-text)] hover:bg-[var(--cmd-bg)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon size={14} className="shrink-0" />
                      <span className="truncate">{label}</span>
                    </span>
                    {badge !== undefined && badge > 0 && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          active ? 'opacity-90' : 'text-[var(--cmd-muted)]'
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={onOpenVisualStudioOnSite}
              className="w-full flex items-center justify-center gap-2 rounded-[var(--cmd-radius)] border border-[var(--cmd-accent)]/60 bg-[var(--cmd-surface)] px-3 py-2.5 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
            >
              <Palette size={14} className="text-[var(--cmd-accent)]" />
              <span>{copy.openVisualStudio}</span>
            </button>
          </aside>
        )}

        {/* Active Workspace Viewport */}
        <main
          key={activeTab}
          className="min-w-0 space-y-6 transition-opacity duration-150"
        >
          {loadErrors.length > 0 && (
            <div
              role="alert"
              className="rounded-[var(--cmd-radius)] border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-700 dark:text-red-300 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold">
                  <AlertTriangle size={15} className="shrink-0" />
                  <span>
                    {isAr
                      ? 'تعذر تحميل بعض البيانات الفعلية من قاعدة البيانات:'
                      : 'Some real-time database queries failed:'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void loadDashboardData()}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-red-500/40 bg-[var(--cmd-surface)] px-3 font-semibold text-[var(--cmd-text)] cursor-pointer"
                >
                  <RefreshCw size={12} />
                  <span>{isAr ? 'إعادة المحاولة' : 'Retry'}</span>
                </button>
              </div>
              <ul className="list-disc ps-5 space-y-0.5">
                {loadErrors.map((errText, idx) => (
                  <li key={idx}>{errText}</li>
                ))}
              </ul>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 1: COMMAND HOME                                            */}
          {/* ============================================================== */}
          {activeTab === 'home' && (
            <CommandHome
              lang={lang}
              prefs={prefs}
              studio={effectiveStudio}
              personalization={effectiveStudio.personalization}
              greeting={greeting}
              applications={cloudApplications}
              newInquiriesCount={newInquiriesCount}
              notes={notes}
              activities={activities}
              focusModeActive={focusModeActive}
              publishedConfigAtMs={publishedConfig?.updatedAtMs ?? null}
              onSelectTab={handleSelectTab}
              onToggleFocusMode={() => setFocusModeActive((v) => !v)}
              onCycleGreeting={() => setGreetingSeedOffset((n) => n + 1)}
              onUpdateIdentity={(nextIdentity: CommandIdentityProfile) => {
                commitPrefs({ ...prefs, identity: nextIdentity });
                void recordRealAction(
                  'workspace',
                  isAr ? 'تحديث هوية المطور' : 'Updated developer identity',
                  nextIdentity.displayName
                );
                showToast(isAr ? 'تم تحديث ملف المطور' : 'Developer identity saved');
              }}
              onChangeSessionFocus={(focus: SessionFocusArea) => {
                commitPrefs({
                  ...prefs,
                  welcome: { ...prefs.welcome, sessionFocus: focus },
                });
              }}
            />
          )}

          {/* ============================================================== */}
          {/* LIVE SITE EDITOR (POST-PUBLISH WEBSITE CMS)                    */}
          {/* ============================================================== */}
          {activeTab === 'site_editor' && (
            <LiveSiteEditorPanel
              lang={lang}
              ownerUid={user.uid}
              initialOverrides={siteOverrides}
              onRefreshPublicData={onRefreshPublicData}
              onOpenLiveEditOnSite={() => {
                if (onOpenLiveEditOnSite) {
                  onOpenLiveEditOnSite();
                } else {
                  onViewPublicSite();
                }
              }}
              onJumpToTab={handleSelectTab}
              onNotify={showToast}
              onRecordAction={(action, target) => {
                void recordRealAction('cms', action, target);
              }}
            />
          )}

          {/* ============================================================== */}
          {/* VISUAL STUDIO (PAGES / SECTIONS / COMPONENTS / STYLE TRANSFER) */}
          {/* ============================================================== */}
          {activeTab === 'visual_studio' && (
            <VisualStudioPanel
              lang={lang}
              studio={effectiveStudio}
              appearance={effectiveAppearance}
              motionConfig={prefs.motionStudio}
              canUndo={undoStack.length > 0}
              canRedo={redoStack.length > 0}
              onUndo={handleUndoStudio}
              onRedo={handleRedoStudio}
              onUpdateStudio={(nextStudio, note) => commitStudio(nextStudio, note)}
              onAddFavorite={handleAddFavorite}
            />
          )}

          {/* ============================================================== */}
          {/* COLOR LAB PRO (26 TOKENS + HARMONIES + ACCESSIBILITY AUDIT)     */}
          {/* ============================================================== */}
          {activeTab === 'color_lab' && (
            <ColorLabPanel
              lang={lang}
              colorLab={effectiveStudio.colorLab}
              isDark={resolvedDark}
              publishingToSite={publishingPalette}
              onUpdateColorLab={(nextLab, note) =>
                commitStudio({ ...studio, colorLab: nextLab }, note)
              }
              onFavoritePalette={(name, tokens) => handleAddFavorite('palette', name, tokens)}
              onPublishToPublicSite={handlePublishColorLabToSite}
            />
          )}

          {/* ============================================================== */}
          {/* PROFILES HUB (10 PROFILES, SURPRISE ME, 8 VARIATIONS, SANDBOX) */}
          {/* ============================================================== */}
          {activeTab === 'profiles_hub' && (
            <CreativeProfilesHub
              lang={lang}
              studio={effectiveStudio}
              appearance={effectiveAppearance}
              isDark={resolvedDark}
              previewProfile={previewProfile}
              previewExperiment={previewExperiment}
              onStartPreviewProfile={(p) => {
                setPreviewExperiment(null);
                setPreviewProfile(p);
              }}
              onApplyProfile={handleApplyWorkspaceProfile}
              onStartPreviewExperiment={(exp) => {
                setPreviewProfile(null);
                setPreviewExperiment(exp);
              }}
              onPromoteExperiment={(exp) => {
                commitStudio(
                  {
                    ...studio,
                    colorLab: { ...studio.colorLab, tokens: { ...exp.colors } },
                    motionExtreme: {
                      ...studio.motionExtreme,
                      ambientId: exp.ambientId,
                      transitionId: exp.transitionId,
                      interactiveEffects: [...exp.interactiveEffects],
                    },
                  },
                  isAr ? `ترقية التجربة للحي: ${exp.name}` : `Promoted experiment: ${exp.name}`
                );
                showToast(isAr ? 'تم اعتماد التجربة بنجاح' : 'Experiment promoted to live');
              }}
              onUpdateStudio={(nextStudio, note) => commitStudio(nextStudio, note)}
              onApplySurpriseConfig={(cfg) => {
                commitPrefs({
                  ...prefs,
                  appearance: {
                    ...prefs.appearance,
                    cornerRadiusPx: cfg.cornerRadiusPx,
                    shadowIntensity: cfg.shadowIntensity,
                  },
                  motionStudio: {
                    ...prefs.motionStudio,
                    presetId: cfg.ambientId,
                  },
                });
                commitStudio(
                  {
                    ...studio,
                    colorLab: { ...studio.colorLab, tokens: { ...cfg.colors } },
                    motionExtreme: {
                      ...studio.motionExtreme,
                      ambientId: cfg.ambientId,
                      transitionId: cfg.transitionId,
                      interactiveEffects: [...cfg.interactiveEffects],
                    },
                  },
                  `Applied Surprise Me: ${cfg.titleEn}`
                );
                showToast(isAr ? `تم تطبيق: ${cfg.titleAr}` : `Applied: ${cfg.titleEn}`);
              }}
              onAddFavorite={handleAddFavorite}
            />
          )}

          {/* ============================================================== */}
          {/* TAB 2: APPLICATIONS DIRECTORY CRUD                             */}
          {/* ============================================================== */}
          {activeTab === 'catalog' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-2 border-b border-[var(--cmd-border)] pb-3 text-xs">
                <button
                  type="button"
                  onClick={() => handleSelectTab('catalog')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-3.5 py-2 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
                >
                  <AppWindow size={14} />
                  <span>{isAr ? 'دليل التطبيقات' : 'Applications Directory'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectTab('cms')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3.5 py-2 font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
                >
                  <BookOpen size={14} />
                  <span>{isAr ? 'المقالات والتقييمات (CMS)' : 'Articles & Reviews (CMS)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectTab('promotions')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3.5 py-2 font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
                >
                  <Megaphone size={14} />
                  <span>
                    {isAr
                      ? `الإعلانات والتحديثات (${promotionsList.length})`
                      : `Ads & Updates (${promotionsList.length})`}
                  </span>
                </button>
              </div>
              <div className="flex flex-wrap items-end justify-between gap-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
                <div className="space-y-1">
                  <h1 className="font-display text-xl sm:text-2xl font-semibold">
                    {copy.catalog.heading}
                  </h1>
                  <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
                    {copy.catalog.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSyncStarterCatalog()}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3.5 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer whitespace-nowrap"
                  >
                    <CloudUpload size={14} />
                    <span>{copy.catalog.syncStarterBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAppFormError(null);
                      setEditingApp(createEmptyAppDraft());
                    }}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[var(--cmd-primary)] px-4 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer whitespace-nowrap"
                  >
                    <Plus size={14} />
                    <span>{copy.catalog.addNewBtn}</span>
                  </button>
                </div>
              </div>

              {editingApp && (
                <form
                  onSubmit={handleSaveApplication}
                  className="rounded-[var(--cmd-radius)] border border-[var(--cmd-accent)] bg-[var(--cmd-surface)] p-5 sm:p-6 space-y-4"
                >
                  <h2 className="font-display text-lg font-semibold">
                    {cloudApplications.some((a) => a.id === editingApp.id)
                      ? copy.catalog.editingTitle
                      : copy.catalog.creatingTitle}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <label className="space-y-1">
                      <span className="font-semibold">{copy.catalog.fields.id}</span>
                      <input
                        dir="ltr"
                        type="text"
                        value={editingApp.id}
                        onChange={(e) => setEditingApp({ ...editingApp, id: e.target.value })}
                        className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">{copy.catalog.fields.slug}</span>
                      <input
                        dir="ltr"
                        type="text"
                        value={editingApp.slug}
                        onChange={(e) => setEditingApp({ ...editingApp, slug: e.target.value })}
                        className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">{copy.catalog.fields.nameEn}</span>
                      <input
                        dir="ltr"
                        type="text"
                        value={editingApp.nameEn}
                        onChange={(e) => setEditingApp({ ...editingApp, nameEn: e.target.value })}
                        className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">{copy.catalog.fields.nameAr}</span>
                      <input
                        dir="rtl"
                        type="text"
                        value={editingApp.nameAr}
                        onChange={(e) => setEditingApp({ ...editingApp, nameAr: e.target.value })}
                        className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">{copy.catalog.fields.taglineEn}</span>
                      <input
                        dir="ltr"
                        type="text"
                        value={editingApp.taglineEn}
                        onChange={(e) =>
                          setEditingApp({ ...editingApp, taglineEn: e.target.value })
                        }
                        className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">{copy.catalog.fields.taglineAr}</span>
                      <input
                        dir="rtl"
                        type="text"
                        value={editingApp.taglineAr}
                        onChange={(e) =>
                          setEditingApp({ ...editingApp, taglineAr: e.target.value })
                        }
                        className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">{copy.catalog.fields.descriptionEn}</span>
                      <textarea
                        dir="ltr"
                        rows={2}
                        value={editingApp.descriptionEn}
                        onChange={(e) =>
                          setEditingApp({ ...editingApp, descriptionEn: e.target.value })
                        }
                        className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">{copy.catalog.fields.descriptionAr}</span>
                      <textarea
                        dir="rtl"
                        rows={2}
                        value={editingApp.descriptionAr}
                        onChange={(e) =>
                          setEditingApp({ ...editingApp, descriptionAr: e.target.value })
                        }
                        className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">{copy.catalog.fields.category}</span>
                      <select
                        value={editingApp.category}
                        onChange={(e) =>
                          setEditingApp({
                            ...editingApp,
                            category: e.target.value as AppCategory,
                          })
                        }
                        className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                      >
                        {(
                          [
                            'productivity',
                            'utility',
                            'creative',
                            'education',
                            'entertainment',
                            'lifestyle',
                          ] as AppCategory[]
                        ).map((cat) => (
                          <option key={cat} value={cat}>
                            {siteCopy.catalog.categoryLabels[cat]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">{copy.catalog.fields.status}</span>
                      <select
                        value={editingApp.status}
                        onChange={(e) =>
                          setEditingApp({ ...editingApp, status: e.target.value as AppStatus })
                        }
                        className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                      >
                        <option value="published">{siteCopy.catalog.statusLabels.published}</option>
                        <option value="in_development">
                          {siteCopy.catalog.statusLabels.in_development}
                        </option>
                        <option value="planned">{siteCopy.catalog.statusLabels.planned}</option>
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">{copy.catalog.fields.previewMode}</span>
                      <select
                        value={editingApp.previewMode}
                        onChange={(e) =>
                          setEditingApp({
                            ...editingApp,
                            previewMode: e.target.value as AppPreviewMode,
                          })
                        }
                        className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                      >
                        {(
                          ['notes', 'solar', 'grid', 'orbit', 'tiles', 'acoustic'] as AppPreviewMode[]
                        ).map((mode) => (
                          <option key={mode} value={mode}>
                            {mode}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{copy.catalog.fields.downloadUrl}</span>
                        <button
                          type="button"
                          onClick={() => void openDownloadBlobPicker()}
                          className="text-[11px] font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
                        >
                          {copy.catalog.pickFromBlob}
                        </button>
                      </div>
                      <input
                        dir="ltr"
                        type="text"
                        inputMode="url"
                        value={editingApp.downloadUrl}
                        onChange={(e) =>
                          setEditingApp({ ...editingApp, downloadUrl: e.target.value })
                        }
                        placeholder="https://... or /api/blob/file?pathname=..."
                        className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">{copy.catalog.fields.featuresEn}</span>
                      <textarea
                        dir="ltr"
                        rows={2}
                        value={editingApp.featuresEn.join('\n')}
                        onChange={(e) =>
                          setEditingApp({
                            ...editingApp,
                            featuresEn: e.target.value.split('\n').filter(Boolean),
                          })
                        }
                        className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">{copy.catalog.fields.featuresAr}</span>
                      <textarea
                        dir="rtl"
                        rows={2}
                        value={editingApp.featuresAr.join('\n')}
                        onChange={(e) =>
                          setEditingApp({
                            ...editingApp,
                            featuresAr: e.target.value.split('\n').filter(Boolean),
                          })
                        }
                        className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5"
                      />
                    </label>
                  </div>

                  {/* Application Post / Rich Editorial Content */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <label className="space-y-1">
                      <span className="font-semibold">
                        {isAr ? 'منشور وتفاصيل التطبيق (عربي)' : 'App Post & Update Story (Arabic)'}
                      </span>
                      <textarea
                        dir="rtl"
                        rows={4}
                        value={editingApp.postContentAr || ''}
                        onChange={(e) =>
                          setEditingApp({ ...editingApp, postContentAr: e.target.value })
                        }
                        placeholder={
                          isAr
                            ? 'اكتب منشوراً أو قصة الإصدار لعرضها داخل صفحة التطبيق...'
                            : 'Write an Arabic story or update post for this app...'
                        }
                        className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">
                        {isAr ? 'منشور وتفاصيل التطبيق (إنجليزي)' : 'App Post & Update Story (English)'}
                      </span>
                      <textarea
                        dir="ltr"
                        rows={4}
                        value={editingApp.postContentEn || ''}
                        onChange={(e) =>
                          setEditingApp({ ...editingApp, postContentEn: e.target.value })
                        }
                        placeholder="Write release stories, walkthrough notes, or highlights shown on the app page..."
                        className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5"
                      />
                    </label>
                  </div>

                  {/* Cover Photo + Multi-Photo Gallery + Video Showcase Studio */}
                  <MediaGalleryEditor
                    lang={lang}
                    coverImageUrl={editingApp.imageUrl}
                    onChangeCoverImageUrl={(url) =>
                      setEditingApp({ ...editingApp, imageUrl: url })
                    }
                    images={editingApp.mediaImages || []}
                    onChangeImages={(mediaImages) =>
                      setEditingApp({ ...editingApp, mediaImages })
                    }
                    videos={editingApp.mediaVideos || []}
                    onChangeVideos={(mediaVideos) =>
                      setEditingApp({ ...editingApp, mediaVideos })
                    }
                    folderHint={`apps/${editingApp.slug || 'app'}`}
                  />

                  <div className="flex flex-wrap items-center gap-6 text-xs pt-1">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingApp.featured}
                        onChange={(e) =>
                          setEditingApp({ ...editingApp, featured: e.target.checked })
                        }
                      />
                      <span>{copy.catalog.fields.featured}</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingApp.isSampleEntry}
                        onChange={(e) =>
                          setEditingApp({ ...editingApp, isSampleEntry: e.target.checked })
                        }
                      />
                      <span>{copy.catalog.fields.isSampleEntry}</span>
                    </label>
                  </div>

                  {appFormError && (
                    <p role="alert" className="text-xs font-medium text-red-500">
                      {appFormError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={savingApp}
                      className="min-h-[38px] rounded-lg bg-[var(--cmd-primary)] px-5 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
                    >
                      {copy.catalog.saveAppBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingApp(null)}
                      className="min-h-[38px] rounded-lg border border-[var(--cmd-border)] px-4 text-xs font-semibold cursor-pointer"
                    >
                      {copy.catalog.cancelBtn}
                    </button>
                  </div>
                </form>
              )}

              {cloudApplications.length === 0 ? (
                <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-6 text-xs text-[var(--cmd-muted)]">
                  {copy.catalog.emptyCloud}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {cloudApplications.map((app) => (
                    <div
                      key={app.id}
                      className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-[11px] text-[var(--cmd-muted)]">
                          <span>{siteCopy.catalog.categoryLabels[app.category]}</span>
                          <span>·</span>
                          <span className="font-semibold text-[var(--cmd-accent)]">
                            {siteCopy.catalog.statusLabels[app.status]}
                          </span>
                          {app.featured && (
                            <>
                              <span>·</span>
                              <span>{isAr ? 'مميز' : 'Featured'}</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-display text-lg font-semibold">{app.name[lang]}</h3>
                        <p className="text-xs text-[var(--cmd-muted)]">{app.tagline[lang]}</p>
                        {((app.mediaImages?.length || 0) > 0 || (app.mediaVideos?.length || 0) > 0 || Boolean(app.postContent?.[lang])) && (
                          <p className="text-[11px] text-[var(--cmd-accent)] pt-0.5">
                            {isAr
                              ? `الوسائط: ${app.mediaImages?.length || 0} صور · ${app.mediaVideos?.length || 0} فيديو`
                              : `Media: ${app.mediaImages?.length || 0} photos · ${app.mediaVideos?.length || 0} videos`}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--cmd-border)] pt-3">
                        <button
                          type="button"
                          onClick={() => handleSelectTab('cms')}
                          className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-3 text-xs font-semibold cursor-pointer hover:border-[var(--cmd-accent)]"
                        >
                          {isAr ? 'المنشورات' : 'Posts'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            window.location.hash = `#/theater/${encodeURIComponent(app.slug)}`;
                            onViewPublicSite();
                          }}
                          className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-3 text-xs font-semibold text-[var(--cmd-accent)] cursor-pointer hover:border-[var(--cmd-accent)]"
                        >
                          {siteCopy.universe.inspector.launchTheaterBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingApp({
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
                              platforms: app.platforms as AppPlatform[],
                              featuresEn: app.features.en,
                              featuresAr: app.features.ar,
                              previewMode: app.previewMode,
                              imageUrl: app.imageUrl || '',
                              downloadUrl: app.downloadUrl || '',
                              isSampleEntry: app.isSampleEntry,
                              featured: Boolean(app.featured),
                              accentTone: app.accentTone,
                              mediaImages: app.mediaImages || [],
                              mediaVideos: app.mediaVideos || [],
                              postContentEn: app.postContent?.en || '',
                              postContentAr: app.postContent?.ar || '',
                            })
                          }
                          className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-3 text-xs font-semibold cursor-pointer hover:border-[var(--cmd-accent)]"
                        >
                          {copy.catalog.editBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteApp(app)}
                          className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-3 text-xs font-semibold text-red-500 cursor-pointer"
                        >
                          {copy.catalog.deleteBtn}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 3: BLOB WAREHOUSE                                          */}
          {/* ============================================================== */}
          {activeTab === 'blob' && (
            <OwnerBlobWarehouse
              lang={lang}
              ownerUid={user.uid}
              onCreateAppDraft={(draft) => {
                setAppFormError(null);
                setEditingApp(draft);
                handleSelectTab('catalog');
              }}
              onAfterBatchImport={async () => {
                await onRefreshPublicData();
                void recordRealAction('blob', 'Batch imported Blob artifacts to catalog', 'blob-import');
              }}
              onToast={showToast}
            />
          )}

          {/* ============================================================== */}
          {/* TAB 4: EXECUTIVE CMS                                           */}
          {/* ============================================================== */}
          {activeTab === 'cms' && (
            <ExecutiveCms
              lang={lang}
              reviews={reviews}
              articles={articles}
              applications={cloudApplications}
              onReloadCms={async () => {
                await reloadCms();
                void recordRealAction('cms', isAr ? 'تحديث محتوى CMS' : 'Updated CMS content', 'cms');
              }}
              onToast={showToast}
            />
          )}

          {/* ============================================================== */}
          {/* TAB 4B: PROMOTIONS, LIVE VIDEOS, UPDATES & OCCASIONS BOARD     */}
          {/* ============================================================== */}
          {activeTab === 'promotions' && (
            <PromotionsManagerPanel
              lang={lang}
              promotions={promotionsList}
              applications={cloudApplications}
              heroMedia={heroMediaConfig}
              publishingHero={publishingHero}
              onPublishHeroMedia={handlePublishHeroMedia}
              onSavePromotion={handleSavePromotion}
              onDeletePromotion={handleDeletePromotion}
              onSyncStarterPromotions={handleSyncStarterPromotions}
            />
          )}

          {/* ============================================================== */}
          {/* REAL ADVERTISING NETWORK CONTROL PANEL (ADSTERRA)              */}
          {/* ============================================================== */}
          {activeTab === 'ads' && (
            <AdNetworkPanel
              lang={lang}
              ownerUid={user.uid}
              onConfigSaved={() => {
                void onRefreshPublicData();
              }}
              onToast={showToast}
              onRecordAction={(action, target) => {
                void recordRealAction('settings', action, target);
              }}
            />
          )}

          {/* ============================================================== */}
          {/* TAB 5: INQUIRIES INBOX                                         */}
          {/* ============================================================== */}
          {activeTab === 'inquiries' && (
            <div className="space-y-5">
              <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-1">
                <h1 className="font-display text-xl sm:text-2xl font-semibold">
                  {copy.inquiries.heading}
                </h1>
                <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
                  {copy.inquiries.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-3.5 text-xs">
                <input
                  type="search"
                  value={inquirySearch}
                  onChange={(e) => setInquirySearch(e.target.value)}
                  placeholder={copy.inquiries.searchPlaceholder}
                  className="min-h-[38px] flex-1 min-w-[200px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                />
                <div className="flex flex-wrap gap-1.5">
                  {(['all', 'new', 'reviewed', 'archived'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setInquiryFilter(status)}
                      className={`min-h-[34px] rounded-lg px-3 font-semibold cursor-pointer ${
                        inquiryFilter === status
                          ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                          : 'bg-[var(--cmd-bg)] text-[var(--cmd-text)]'
                      }`}
                    >
                      {copy.inquiries.filters[status]}
                    </button>
                  ))}
                </div>
              </div>

              {loadingInquiries ? (
                <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-8 text-center text-xs text-[var(--cmd-muted)]">
                  {copy.analytics.loading}
                </div>
              ) : filteredInquiries.length === 0 ? (
                <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-8 text-center text-sm text-[var(--cmd-muted)]">
                  {copy.inquiries.empty}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredInquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <strong>{inq.name}</strong>
                            <span dir="ltr" className="font-mono text-xs text-[var(--cmd-muted)]">
                              {inq.email}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-[var(--cmd-muted)] mt-0.5 tabular-nums">
                            <span>{copy.inquiries.topics[inq.topic]}</span>
                            <span>·</span>
                            <span>{new Date(inq.createdAtMs).toLocaleString()}</span>
                          </div>
                        </div>

                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--cmd-accent)]">
                          {copy.inquiries.filters[inq.status]}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm leading-relaxed">{inq.message}</p>

                      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                        <a
                          href={`mailto:${encodeURIComponent(inq.email)}?subject=Family%20Apps`}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-3 font-semibold text-[var(--cmd-on-primary)]"
                        >
                          <Mail size={13} />
                          <span>{copy.inquiries.replyEmail}</span>
                        </a>
                        {inq.status !== 'reviewed' && (
                          <button
                            type="button"
                            onClick={() => void handleInquiryStatus(inq.id, 'reviewed')}
                            className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-3 font-semibold cursor-pointer"
                          >
                            {copy.inquiries.markReviewed}
                          </button>
                        )}
                        {inq.status !== 'archived' && (
                          <button
                            type="button"
                            onClick={() => void handleInquiryStatus(inq.id, 'archived')}
                            className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-3 font-semibold cursor-pointer"
                          >
                            {copy.inquiries.markArchived}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleDeleteInquiry(inq.id)}
                          aria-label={copy.inquiries.deleteBtn}
                          className="min-h-[34px] inline-flex items-center gap-1 rounded-lg border border-[var(--cmd-border)] px-3 text-red-500 cursor-pointer ms-auto"
                        >
                          <Trash2 size={13} />
                          <span>{copy.inquiries.deleteBtn}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 6: REAL ANALYTICS                                          */}
          {/* ============================================================== */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
                <div className="space-y-1">
                  <h1 className="font-display text-xl sm:text-2xl font-semibold">
                    {copy.analytics.heading}
                  </h1>
                  <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
                    {copy.analytics.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void loadDashboardData()}
                  disabled={loadingAnalytics}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-4 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
                >
                  <RefreshCw size={14} className={loadingAnalytics ? 'animate-spin' : ''} />
                  <span>{copy.analytics.refreshBtn}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: copy.analytics.kpis.visits,
                    val: analyticsRows.length > 0 ? stats.totalPageViews : '—',
                  },
                  {
                    label: copy.analytics.kpis.appViews,
                    val: analyticsRows.length > 0 ? stats.totalAppViews : '—',
                  },
                  {
                    label: isAr ? 'نقرات التحميل' : 'Download Clicks',
                    val: downloadEvents.filter((e) => e.eventType === 'download_click').length,
                  },
                  {
                    label: isAr ? 'طلبات التحميل الفعلية' : 'Download Requests',
                    val: downloadEvents.filter((e) => e.eventType === 'download_request').length,
                  },
                  {
                    label: isAr ? 'التطبيقات المنشورة' : 'Published Apps',
                    val: cloudApplications.filter((a) => a.status === 'published').length,
                  },
                  {
                    label: isAr ? 'الزوار الموافقون' : 'Consented Visitors',
                    val: visitors.length > 0 ? visitors.length : '—',
                  },
                  {
                    label: isAr ? 'المشتركون المؤكدون' : 'Verified Subscribers',
                    val: subscribers.filter((s) => s.status === 'verified').length,
                  },
                  {
                    label: isAr ? 'تذاكر الدعم والرسائل' : 'Tickets & Inquiries',
                    val: supportTickets.length + inquiries.length,
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4.5"
                  >
                    <span className="block text-xs text-[var(--cmd-muted)]">{kpi.label}</span>
                    <strong className="font-display text-3xl font-semibold tabular-nums mt-1 block">
                      {kpi.val}
                    </strong>
                  </div>
                ))}
              </div>

              {/* Honest Real Blob Storage Usage Summary */}
              <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-[var(--cmd-muted)]">
                    {isAr ? 'استخدام مستودع التخزين (Vercel Blob)' : 'Repository Storage Usage (Vercel Blob)'}
                  </div>
                  <div className="font-display text-2xl font-semibold mt-1 tabular-nums">
                    {blobTotalBytes !== null
                      ? `${(blobTotalBytes / (1024 * 1024)).toFixed(2)} MB`
                      : isAr
                      ? 'لا توجد بيانات متاحة'
                      : 'No data available.'}
                  </div>
                </div>
                <div className="text-xs text-[var(--cmd-muted)]">
                  {blobObjectCount !== null
                    ? isAr
                      ? `عدد الملفات الفعلي: ${blobObjectCount}`
                      : `Live objects counted: ${blobObjectCount}`
                    : isAr
                    ? 'اربط BLOB_READ_WRITE_TOKEN في الخادم لقراءة الحجم الفعلي.'
                    : 'Configure BLOB_READ_WRITE_TOKEN on the server to display real usage.'}
                </div>
              </div>

              {last14.length === 0 && !loadingAnalytics ? (
                <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-8 text-center space-y-2">
                  <h2 className="font-display text-lg font-semibold">
                    {copy.analytics.emptyTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--cmd-muted)] max-w-md mx-auto">
                    {copy.analytics.emptyBody}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  <div className="lg:col-span-2 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <h2 className="font-display text-base font-semibold">
                        {copy.analytics.chartTitle}
                      </h2>
                      <div className="flex items-center gap-4 text-[var(--cmd-muted)]">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-sm bg-[var(--cmd-primary)]" />
                          {copy.analytics.chartVisits}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-sm bg-[var(--cmd-accent)]" />
                          {copy.analytics.chartEngagement}
                        </span>
                      </div>
                    </div>

                    <div className="h-52 flex items-end gap-2 pt-4">
                      {last14.map((row) => {
                        const visitsH = Math.round((row.pageViews / maxBar) * 100);
                        const engH = Math.round((row.appViews / maxBar) * 100);
                        return (
                          <div
                            key={row.dateKey}
                            className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                            title={`${row.dateKey}: ${row.pageViews} visits`}
                          >
                            <div className="w-full flex items-end justify-center gap-0.5 h-full">
                              <div
                                className="w-2.5 sm:w-3 rounded-t bg-[var(--cmd-primary)] transition-all"
                                style={{ height: `${Math.max(4, visitsH)}%` }}
                              />
                              <div
                                className="w-2.5 sm:w-3 rounded-t bg-[var(--cmd-accent)] transition-all"
                                style={{ height: `${Math.max(4, engH)}%` }}
                              />
                            </div>
                            <span dir="ltr" className="font-mono text-[10px] text-[var(--cmd-muted)] tabular-nums">
                              {row.dateKey.slice(5)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
                    <h2 className="font-display text-base font-semibold">
                      {copy.analytics.audienceTitle}
                    </h2>
                    <div className="space-y-3 text-xs">
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span className="text-[var(--cmd-muted)]">{copy.analytics.arabicShare}</span>
                          <strong className="tabular-nums">{stats.arPercentage}%</strong>
                        </div>
                        <div className="h-2 rounded-full bg-[var(--cmd-bg-alt)] overflow-hidden">
                          <div
                            className="h-full bg-[var(--cmd-primary)]"
                            style={{ width: `${stats.arPercentage}%` }}
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span className="text-[var(--cmd-muted)]">{copy.analytics.nightShare}</span>
                          <strong className="tabular-nums">{stats.nightPercentage}%</strong>
                        </div>
                        <div className="h-2 rounded-full bg-[var(--cmd-bg-alt)] overflow-hidden">
                          <div
                            className="h-full bg-[var(--cmd-accent)]"
                            style={{ width: `${stats.nightPercentage}%` }}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--cmd-border)]">
                        <div>
                          <span className="block text-[11px] text-[var(--cmd-muted)]">
                            {copy.analytics.avgDaily}
                          </span>
                          <strong className="text-base tabular-nums">{stats.avgDailyViews}</strong>
                        </div>
                        <div>
                          <span className="block text-[11px] text-[var(--cmd-muted)]">
                            {copy.analytics.peakDay}
                          </span>
                          <strong dir="ltr" className="font-mono text-xs tabular-nums">
                            {stats.peakDateKey || copy.analytics.noPeak}
                          </strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 7: PRIVATE DEVELOPER NOTES                                 */}
          {/* ============================================================== */}
          {activeTab === 'notes' && (
            <DeveloperNotesWorkspace
              lang={lang}
              ownerUid={user.uid}
              notes={notes}
              loading={loadingNotes}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {/* ============================================================== */}
          {/* TAB 8: DEVELOPER ACTIVITY TIMELINE                             */}
          {/* ============================================================== */}
          {activeTab === 'activity' && (
            <DeveloperActivityTimeline
              lang={lang}
              events={activities}
              loading={loadingActivities}
              onRefresh={async () => {
                setLoadingActivities(true);
                try {
                  const rows = await fetchDeveloperActivity(user.uid);
                  setActivities(rows);
                } finally {
                  setLoadingActivities(false);
                }
              }}
            />
          )}

          {/* ============================================================== */}
          {/* TAB: VISITORS MANAGEMENT                                       */}
          {/* ============================================================== */}
          {activeTab === 'visitors' && (
            <VisitorsManagementPanel
              lang={lang}
              visitors={visitors}
              loading={loadingVisitors}
              onRefresh={() => void loadDashboardData()}
            />
          )}

          {/* ============================================================== */}
          {/* TAB: EMAIL SUBSCRIBERS                                         */}
          {/* ============================================================== */}
          {activeTab === 'subscribers' && (
            <SubscribersManagementPanel
              lang={lang}
              subscribers={subscribers}
              loading={loadingSubscribers}
              getAuthToken={() => user.getIdToken()}
              onRefresh={() => void loadDashboardData()}
              onNotify={showToast}
            />
          )}

          {/* ============================================================== */}
          {/* TAB: TECHNICAL SUPPORT & LEGACY INBOX                          */}
          {/* ============================================================== */}
          {activeTab === 'support' && (
            <SupportTicketsPanel
              lang={lang}
              tickets={supportTickets}
              loading={loadingTickets}
              legacyInquiriesCount={inquiries.length}
              onRefresh={() => void loadDashboardData()}
              onNotify={showToast}
              renderLegacyInquiries={() => (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-3.5 text-xs">
                    <input
                      type="search"
                      value={inquirySearch}
                      onChange={(e) => setInquirySearch(e.target.value)}
                      placeholder={copy.inquiries.searchPlaceholder}
                      className="min-h-[38px] flex-1 min-w-[200px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {(['all', 'new', 'reviewed', 'archived'] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setInquiryFilter(status)}
                          className={`min-h-[34px] rounded-lg px-3 font-semibold cursor-pointer ${
                            inquiryFilter === status
                              ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                              : 'bg-[var(--cmd-bg)] text-[var(--cmd-text)]'
                          }`}
                        >
                          {copy.inquiries.filters[status]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {loadingInquiries ? (
                    <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-8 text-center text-xs text-[var(--cmd-muted)]">
                      {copy.analytics.loading}
                    </div>
                  ) : filteredInquiries.length === 0 ? (
                    <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-8 text-center text-sm text-[var(--cmd-muted)]">
                      {copy.inquiries.empty}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredInquiries.map((inq) => (
                        <div
                          key={inq.id}
                          className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-sm">
                                <strong>{inq.name}</strong>
                                <span dir="ltr" className="font-mono text-xs text-[var(--cmd-muted)]">
                                  {inq.email}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-[11px] text-[var(--cmd-muted)] mt-0.5 tabular-nums">
                                <span>{copy.inquiries.topics[inq.topic]}</span>
                                <span>·</span>
                                <span>{new Date(inq.createdAtMs).toLocaleString()}</span>
                              </div>
                            </div>
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--cmd-accent)]">
                              {copy.inquiries.filters[inq.status]}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm leading-relaxed">{inq.message}</p>
                          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                            <a
                              href={`mailto:${encodeURIComponent(inq.email)}?subject=Family%20Apps`}
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-3 font-semibold text-[var(--cmd-on-primary)]"
                            >
                              <Mail size={13} />
                              <span>{copy.inquiries.replyEmail}</span>
                            </a>
                            {inq.status !== 'reviewed' && (
                              <button
                                type="button"
                                onClick={() => void handleInquiryStatus(inq.id, 'reviewed')}
                                className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-3 font-semibold cursor-pointer"
                              >
                                {copy.inquiries.markReviewed}
                              </button>
                            )}
                            {inq.status !== 'archived' && (
                              <button
                                type="button"
                                onClick={() => void handleInquiryStatus(inq.id, 'archived')}
                                className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-3 font-semibold cursor-pointer"
                              >
                                {copy.inquiries.markArchived}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void handleDeleteInquiry(inq.id)}
                              aria-label={copy.inquiries.deleteBtn}
                              className="min-h-[34px] inline-flex items-center gap-1 rounded-lg border border-[var(--cmd-border)] px-3 text-red-500 cursor-pointer ms-auto"
                            >
                              <Trash2 size={13} />
                              <span>{copy.inquiries.deleteBtn}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            />
          )}

          {/* ============================================================== */}
          {/* TAB 10: APPEARANCE, LAYOUT & PERSONALIZATION LAB               */}
          {/* ============================================================== */}
          {activeTab === 'appearance' && (
            <AppearanceLayoutLab
              lang={lang}
              appearance={effectiveAppearance}
              layout={prefs.layout}
              personalization={effectiveStudio.personalization}
              resolvedDark={resolvedDark}
              onUpdateAppearance={(nextApp: CommandAppearanceSettings, note?: string) => {
                commitPrefs({ ...prefs, appearance: nextApp });
                if (note) void recordRealAction('workspace', note, 'appearance');
              }}
              onUpdateLayout={(nextLayout: CommandLayoutSettings, note?: string) => {
                commitPrefs({ ...prefs, layout: nextLayout });
                if (note) void recordRealAction('workspace', note, 'layout');
              }}
              onUpdatePersonalization={(nextPers, note) => {
                commitStudio({ ...studio, personalization: nextPers }, note);
              }}
              onRestoreOfficialIdentity={() => {
                const reset = createDefaultPreferences(user.uid, user.displayName);
                const resetStudio = createDefaultCreativeStudio(user.uid);
                commitPrefs({
                  ...prefs,
                  appearance: DEFAULT_APPEARANCE_SETTINGS,
                  motionStudio: reset.motionStudio,
                });
                commitStudio({
                  ...studio,
                  colorLab: resetStudio.colorLab,
                  motionExtreme: resetStudio.motionExtreme,
                  pageOverrides: {},
                  sectionOverrides: {},
                  componentOverrides: {},
                });
                showToast(
                  isAr ? 'تمت استعادة هوية Family Apps الرسمية' : 'Family Apps identity restored'
                );
              }}
            />
          )}

          {/* ============================================================== */}
          {/* TAB 11: DEVELOPER TOOLBOX                                      */}
          {/* ============================================================== */}
          {activeTab === 'toolbox' && (
            <DeveloperToolbox
              lang={lang}
              appsCount={cloudApplications.length}
              newInquiriesCount={newInquiriesCount}
              notesCount={notes.length}
              onSelectTab={handleSelectTab}
              onOpenVisualStudioOnSite={onOpenVisualStudioOnSite}
              onSyncStarterCatalog={handleSyncStarterCatalog}
              onCopyPrivatePortalUrl={() => void handleCopyPrivateUrl()}
            />
          )}

          {/* ============================================================== */}
          {/* TAB 12: GLOBAL SITE PUBLISHER, WELCOME CADENCE & SETTINGS      */}
          {/* ============================================================== */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-1">
                <h1 className="font-display text-xl sm:text-2xl font-semibold">
                  {copy.settings.heading}
                </h1>
                <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
                  {copy.settings.subtitle}
                </p>
              </div>

              {/* Quick Access to Preserved Workspace Modules */}
              <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3 text-xs">
                <h2 className="font-display text-base font-semibold">
                  {isAr ? 'أدوات مساحة العمل المحفوظة' : 'Additional Workspace Tools'}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'appearance', ar: 'المظهر والتخطيط', en: 'Appearance & Layout', Icon: LayoutGrid },
                      { id: 'visual_studio', ar: 'الاستوديو البصري', en: 'Visual Studio', Icon: LayoutTemplate },
                      { id: 'profiles_hub', ar: 'الملفات المحفوظة', en: 'Profiles Hub', Icon: Layers },
                      { id: 'notes', ar: 'الملاحظات الخاصة', en: 'Developer Notes', Icon: StickyNote },
                      { id: 'activity', ar: 'سجل النشاط', en: 'Activity Log', Icon: Activity },
                      { id: 'toolbox', ar: 'صندوق الأدوات', en: 'Toolbox', Icon: Wrench },
                    ] as const
                  ).map(({ id, ar, en, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelectTab(id)}
                      className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3.5 font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
                    >
                      <Icon size={14} className="text-[var(--cmd-primary)]" />
                      <span>{isAr ? ar : en}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Welcome & Session Experience Settings */}
              <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4 text-xs">
                <h2 className="font-display text-base font-semibold">
                  {isAr ? 'إعدادات الترحيب الديناميكي وتجربة الجلسة' : 'Dynamic Welcome & Session Settings'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'every_entry', en: 'Every Dashboard Entry', ar: 'عند كل دخول' },
                      { id: 'once_per_day', en: 'Once Per Day', ar: 'مرة واحدة يومياً' },
                      { id: 'first_login', en: 'First Login in Session', ar: 'أول تسجيل دخول' },
                      { id: 'disabled', en: 'Disabled Overlay', ar: 'تعطيل النافذة' },
                    ] as Array<{ id: WelcomeCadence; en: string; ar: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        commitPrefs({
                          ...prefs,
                          welcome: { ...prefs.welcome, cadence: opt.id },
                        })
                      }
                      className={`min-h-[38px] rounded-lg border px-3 font-semibold cursor-pointer ${
                        prefs.welcome.cadence === opt.id
                          ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                          : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]'
                      }`}
                    >
                      {isAr ? opt.ar : opt.en}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-6 pt-1">
                  <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={prefs.welcome.showWelcomePanel}
                      onChange={(e) =>
                        commitPrefs({
                          ...prefs,
                          welcome: { ...prefs.welcome, showWelcomePanel: e.target.checked },
                        })
                      }
                    />
                    <span>{isAr ? 'إظهار لوحة الترحيب في الرئيسية' : 'Show Welcome Panel on Home'}</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={prefs.welcome.showExitSummary}
                      onChange={(e) =>
                        commitPrefs({
                          ...prefs,
                          welcome: { ...prefs.welcome, showExitSummary: e.target.checked },
                        })
                      }
                    />
                    <span>{isAr ? 'عرض ملخص الجلسة عند المغادرة' : 'Show Session Summary on Exit'}</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={prefs.identity.showIdentityCard}
                      onChange={(e) =>
                        commitPrefs({
                          ...prefs,
                          identity: { ...prefs.identity, showIdentityCard: e.target.checked },
                        })
                      }
                    />
                    <span>{isAr ? 'إظهار بطاقة هوية المطور' : 'Show Developer Identity Card'}</span>
                  </label>
                </div>
              </div>

              {/* Public Site Design Publisher & Cloud Profiles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
                  <h2 className="font-display text-base font-semibold">{copy.design.heading}</h2>
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className="h-8 w-8 rounded-lg border border-black/15"
                      style={{ backgroundColor: dayPalette.bg }}
                    />
                    <span
                      className="h-8 w-8 rounded-lg border border-black/15"
                      style={{ backgroundColor: dayPalette.primary }}
                    />
                    <span
                      className="h-8 w-8 rounded-lg border border-black/15"
                      style={{ backgroundColor: dayPalette.accent }}
                    />
                    <span
                      className="h-8 w-8 rounded-lg border border-white/15"
                      style={{ backgroundColor: nightPalette.bg }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        configDirtyRef.current = true;
                        setDefaultDarkMode(false);
                      }}
                      className={`min-h-[36px] rounded-lg border font-semibold cursor-pointer ${
                        !defaultDarkMode
                          ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                          : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]'
                      }`}
                    >
                      {copy.design.dayDefault}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        configDirtyRef.current = true;
                        setDefaultDarkMode(true);
                      }}
                      className={`min-h-[36px] rounded-lg border font-semibold cursor-pointer ${
                        defaultDarkMode
                          ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                          : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]'
                      }`}
                    >
                      {copy.design.nightDefault}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={onOpenVisualStudioOnSite}
                    className="w-full flex min-h-[38px] items-center justify-center gap-2 rounded-lg bg-[var(--cmd-accent)] text-[#0B1612] px-4 text-xs font-semibold cursor-pointer"
                  >
                    <Palette size={14} />
                    <span>{copy.design.openStudioBtn}</span>
                  </button>
                </div>

                <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3">
                  <h2 className="font-display text-base font-semibold">
                    {copy.design.savedProfilesTitle}
                  </h2>
                  {cloudProfiles.length === 0 ? (
                    <p className="text-xs text-[var(--cmd-muted)]">{copy.design.noCloudProfiles}</p>
                  ) : (
                    <ul className="space-y-2">
                      {cloudProfiles.map((prof) => (
                        <li
                          key={prof.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="h-5 w-5 rounded border border-black/15 shrink-0"
                              style={{ backgroundColor: prof.palette.primary }}
                            />
                            <span className="truncate font-semibold">{prof.name}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onApplyCloudProfile(prof)}
                            className="rounded-lg bg-[var(--cmd-primary)] px-3 py-1 text-[11px] font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
                          >
                            {copy.design.applyBtn}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Download Button & Countdown Screen Studio */}
              <DownloadStudioPanel
                lang={lang}
                settings={btnSettings}
                publishing={publishing}
                onChange={(updated) => {
                  configDirtyRef.current = true;
                  setBtnSettings(updated);
                  try {
                    window.localStorage.setItem(
                      'fa_download_button_settings',
                      JSON.stringify(updated)
                    );
                  } catch {
                    // Ignore storage restrictions
                  }
                  onUpdateDownloadSettings?.(updated);
                }}
                onPublishNow={handlePublishGlobalConfig}
              />

              {/* WIRD App Update Manifest (version.json) Manager */}
              <WirdUpdateSettingsPanel
                lang={lang}
                ownerUid={user.uid}
                onSaved={(manifest) => {
                  void recordRealAction(
                    'settings',
                    isAr
                      ? `تحديث ملف إصدار وِرد إلى v${manifest.versionName}`
                      : `Updated WIRD release manifest to v${manifest.versionName}`,
                    'app_updates/wird',
                    'wird'
                  );
                }}
              />

              {/* Private URL + Announcements + Sponsorship */}
              <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3 text-xs">
                <span className="block font-semibold">{copy.settings.privateLinkLabel}</span>
                <div className="flex flex-wrap gap-2">
                  <input
                    dir="ltr"
                    type="text"
                    readOnly
                    value={privateUrl}
                    className="min-h-[38px] flex-1 min-w-[220px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopyPrivateUrl()}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[var(--cmd-primary)] px-4 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
                  >
                    {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedLink ? copy.settings.copied : copy.settings.copyLinkBtn}</span>
                  </button>
                </div>
                <p className="text-[var(--cmd-muted)]">{copy.settings.shortcutTip}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3">
                  <h2 className="font-display text-base font-semibold">
                    {copy.settings.announcementHeading}
                  </h2>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={announcementEnabled}
                      onChange={(e) => {
                        configDirtyRef.current = true;
                        setAnnouncementEnabled(e.target.checked);
                      }}
                    />
                    <span className="font-medium">{copy.settings.announcementEnable}</span>
                  </label>
                  <input
                    dir="ltr"
                    type="text"
                    maxLength={180}
                    value={announcementEn}
                    onChange={(e) => {
                      configDirtyRef.current = true;
                      setAnnouncementEn(e.target.value);
                    }}
                    placeholder={copy.settings.announcementEn}
                    className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                  />
                  <input
                    dir="rtl"
                    type="text"
                    maxLength={180}
                    value={announcementAr}
                    onChange={(e) => {
                      configDirtyRef.current = true;
                      setAnnouncementAr(e.target.value);
                    }}
                    placeholder={copy.settings.announcementAr}
                    className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                  />
                </div>

                <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-base font-semibold">
                      {copy.settings.sponsorshipHeading}
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('ads')}
                      className="text-[11px] font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
                    >
                      {isAr ? 'إدارة إعلانات Adsterra الحقيقية ←' : 'Open Real Ad Network Panel →'}
                    </button>
                  </div>
                  <p className="text-[11px] text-[var(--cmd-muted)] leading-relaxed">
                    {isAr
                      ? 'هذه الخانة مخصصة فقط لشراكة رسمية مباشرة مع رابط موثق. لإدارة شبكة الإعلانات الحقيقية (Adsterra) والتقارير والأمان العائلي، استخدم تبويب «إدارة الإعلانات».'
                      : 'This field is reserved strictly for a real direct sponsor link. Use the Ad Network tab to manage genuine Adsterra placements, API reporting, and brand safety.'}
                  </p>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sponsorshipEnabled}
                      onChange={(e) => {
                        configDirtyRef.current = true;
                        setSponsorshipEnabled(e.target.checked);
                      }}
                    />
                    <span className="font-medium">{copy.settings.sponsorshipEnable}</span>
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={sponsorshipPartnerName}
                    onChange={(e) => {
                      configDirtyRef.current = true;
                      setSponsorshipPartnerName(e.target.value);
                    }}
                    placeholder={copy.settings.sponsorshipPartnerName}
                    className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                  />
                  <input
                    dir="ltr"
                    type="url"
                    maxLength={300}
                    value={sponsorshipPartnerUrl}
                    onChange={(e) => {
                      configDirtyRef.current = true;
                      setSponsorshipPartnerUrl(e.target.value);
                    }}
                    placeholder={copy.settings.sponsorshipPartnerUrl}
                    className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      dir="ltr"
                      type="text"
                      value={sponsorshipLabelEn}
                      onChange={(e) => {
                        configDirtyRef.current = true;
                        setSponsorshipLabelEn(e.target.value);
                      }}
                      placeholder={copy.settings.sponsorshipLabelEn}
                      className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                    />
                    <input
                      dir="rtl"
                      type="text"
                      value={sponsorshipLabelAr}
                      onChange={(e) => {
                        configDirtyRef.current = true;
                        setSponsorshipLabelAr(e.target.value);
                      }}
                      placeholder={copy.settings.sponsorshipLabelAr}
                      className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
                <div className="text-xs text-[var(--cmd-muted)] space-y-0.5">
                  <span className="block font-semibold text-[var(--cmd-text)]">
                    {copy.settings.runtimeInfoHeading}
                  </span>
                  <span dir="ltr" className="block font-mono">
                    {FIREBASE_RUNTIME_META.projectId} · {FIREBASE_RUNTIME_META.databaseId}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={publishing}
                  onClick={() => void handlePublishGlobalConfig()}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--cmd-primary)] px-6 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
                >
                  <Send size={14} />
                  <span>{publishing ? copy.publishing : copy.settings.saveSettingsBtn}</span>
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Dock (Clean, non-crowded 4 quick destinations + drawer trigger) */}
      {!focusModeActive && (
        <nav
          aria-label="Mobile quick navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--cmd-border)] bg-[var(--cmd-surface)] backdrop-blur-md px-2 py-1.5 grid grid-cols-5 gap-1 text-[11px] font-semibold"
        >
          {(
            [
              { id: 'home' as CommandTabId, label: isAr ? 'الرئيسية' : 'Home', Icon: Home },
              { id: 'catalog' as CommandTabId, label: isAr ? 'التطبيقات' : 'Apps', Icon: AppWindow },
              { id: 'analytics' as CommandTabId, label: isAr ? 'التحليلات' : 'Analytics', Icon: BarChart3 },
              { id: 'support' as CommandTabId, label: isAr ? 'الدعم' : 'Support', Icon: LifeBuoy },
            ]
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectTab(id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1 cursor-pointer ${
                activeTab === id ? 'text-[var(--cmd-primary)]' : 'text-[var(--cmd-muted)]'
              }`}
            >
              <Icon size={15} />
              <span className="truncate">{label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 rounded-lg py-1 text-[var(--cmd-muted)] cursor-pointer"
          >
            <Menu size={15} />
            <span>{isAr ? 'المزيد' : 'More'}</span>
          </button>
        </nav>
      )}
      {downloadBlobPickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setDownloadBlobPickerOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold">
                {isAr ? 'اختيار ملف تحميل من مستودع Blob' : 'Pick download file from Blob'}
              </h3>
              <button
                type="button"
                aria-label={isAr ? 'إغلاق' : 'Close'}
                onClick={() => setDownloadBlobPickerOpen(false)}
                className="rounded-lg p-1 text-[var(--cmd-muted)] hover:text-[var(--cmd-text)] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            {downloadBlobError && (
              <p className="rounded-lg border border-red-400/50 bg-red-500/10 p-2.5 text-xs text-red-500">
                {downloadBlobError}
              </p>
            )}
            {downloadBlobLoading ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-[var(--cmd-muted)]">
                <RefreshCw size={15} className="animate-spin" />
                <span>{isAr ? 'جارٍ تحميل الملفات...' : 'Loading files...'}</span>
              </div>
            ) : !downloadBlobConfigured ? (
              <div className="space-y-3 py-2 text-xs text-[var(--cmd-muted)] leading-relaxed">
                <p>
                  {downloadBlobReason === 'invalid_token'
                    ? isAr
                      ? 'تم العثور على BLOB_READ_WRITE_TOKEN لكن Vercel رفض الصلاحية أو يخص مخزناً مختلفاً. افتح تبويب المستودع لمعرفة التفاصيل وتحديث التوكن.'
                      : 'BLOB_READ_WRITE_TOKEN was rejected by Vercel Blob or belongs to a different store. Open the Blob Warehouse tab for details.'
                    : downloadBlobReason === 'api_unavailable'
                      ? isAr
                        ? 'تعذر الوصول إلى مسار ‎/api/blob/list‎ في هذه البيئة. تأكد من نشر ملفات ‎api/blob/*‎ إلى Vercel أو ألصق رابط التحميل مباشرة.'
                        : 'Could not reach /api/blob/list in this environment. Deploy api/blob/* to Vercel or paste the download URL directly.'
                      : isAr
                        ? 'المستودع غير مفعّل في هذه البيئة (بانتظار BLOB_READ_WRITE_TOKEN). يمكنك لصق رابط Blob مباشرة.'
                        : 'Blob storage is not configured here (missing BLOB_READ_WRITE_TOKEN). You can paste the direct URL instead.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDownloadBlobPickerOpen(false);
                    handleSelectTab('blob');
                  }}
                  className="inline-flex min-h-[34px] items-center rounded-lg border border-[var(--cmd-border)] px-3 font-semibold text-[var(--cmd-text)] cursor-pointer"
                >
                  {isAr ? 'فتح صفحة المستودع' : 'Open Blob Warehouse'}
                </button>
              </div>
            ) : downloadBlobItems.length === 0 ? (
              <p className="py-4 text-xs text-[var(--cmd-muted)]">
                {isAr
                  ? 'لا توجد حزم تطبيقات أو ملفات مضغوطة في المستودع بعد.'
                  : 'No packages or archives found in Blob storage.'}
              </p>
            ) : (
              <div className="max-h-72 space-y-2 overflow-y-auto">
                {downloadBlobItems.map((item) => (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => {
                      setEditingApp((prev) =>
                        prev ? { ...prev, downloadUrl: item.downloadUrl || item.url } : prev
                      );
                      setDownloadBlobPickerOpen(false);
                      showToast(
                        isAr ? `تم ربط ${item.fileName} برابط التحميل` : `Linked ${item.fileName}`
                      );
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 py-2.5 text-start text-xs hover:border-[var(--cmd-primary)] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span dir="ltr" className="block truncate font-mono font-semibold">
                        {item.fileName}
                      </span>
                      <span dir="ltr" className="block truncate text-[11px] text-[var(--cmd-muted)]">
                        {item.pathname}
                      </span>
                    </div>
                    <span className="shrink-0 text-[11px] font-semibold uppercase text-[var(--cmd-primary)]">
                      {item.extension || item.kind}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
