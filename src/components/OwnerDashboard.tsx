import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { signOut, type User } from 'firebase/auth';
import {
  Activity,
  AlertTriangle,
  AppWindow,
  BarChart3,
  BookOpen,
  Check,
  Compass,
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
  Redo2,
  RefreshCw,
  Save,
  Send,
  Settings2,
  Shield,
  ShieldCheck,
  Sparkles,
  StickyNote,
  Sun,
  Terminal,
  Undo2,
  Users,
  X,
} from 'lucide-react';
import {
  normalizeDownloadButtonSettings,
  type ApplicationItem,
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
} from '../types/commandCenter';
import { auth } from '../firebase';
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
  cachePreferencesLocally,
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
import { OverviewCommandPanel } from './command-center/OverviewCommandPanel';
import { AnalyticsDashboardPanel } from './command-center/AnalyticsDashboardPanel';
import { ApplicationsCatalogPanel } from './command-center/ApplicationsCatalogPanel';
import { InquiriesListPanel } from './command-center/InquiriesListPanel';
import { SitePublishSettingsPanel } from './command-center/SitePublishSettingsPanel';
import { AppearanceLayoutLab } from './command-center/AppearanceLayoutLab';
import { DeveloperNotesWorkspace } from './command-center/DeveloperNotesWorkspace';
import { DeveloperActivityTimeline } from './command-center/DeveloperActivityTimeline';
import { DeveloperToolbox } from './command-center/DeveloperToolbox';
import { ColorLabPanel } from './command-center/ColorLabPanel';
import { VisualStudioPanel } from './command-center/VisualStudioPanel';
import { CreativeProfilesHub } from './command-center/CreativeProfilesHub';
import { PromotionsManagerPanel } from './command-center/PromotionsManagerPanel';
import { LiveSiteEditorPanel } from './command-center/LiveSiteEditorPanel';
import { VisitorsManagementPanel } from './command-center/VisitorsManagementPanel';
import { SubscribersManagementPanel } from './command-center/SubscribersManagementPanel';
import { SupportTicketsPanel } from './command-center/SupportTicketsPanel';
import { DashboardTabErrorBoundary } from './command-center/DashboardTabErrorBoundary';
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

interface NavGroupConfig {
  id: string;
  labelAr: string;
  labelEn: string;
  items: Array<{
    id: CommandTabId;
    label: string;
    Icon: React.ComponentType<{ size?: number; className?: string }>;
    badge?: number;
  }>;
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

  // Command Center Preferences + Creative Studio State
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
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  // Welcome & Focus Mode State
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

  // Operational Ecosystem Data States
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

  // Catalog & Blob Picker State
  const [editingApp, setEditingApp] = useState<ApplicationDraftInput | null>(null);
  const [appFormError, setAppFormError] = useState<string | null>(null);
  const [savingApp, setSavingApp] = useState(false);
  const [syncingCatalog, setSyncingCatalog] = useState(false);
  const [confirmDeleteAppId, setConfirmDeleteAppId] = useState<string | null>(null);
  const [deletingAppId, setDeletingAppId] = useState<string | null>(null);
  const [confirmDeleteInquiryId, setConfirmDeleteInquiryId] = useState<string | null>(null);
  const [deletingInquiryId, setDeletingInquiryId] = useState<string | null>(null);
  const [downloadBlobPickerOpen, setDownloadBlobPickerOpen] = useState(false);
  const [downloadBlobLoading, setDownloadBlobLoading] = useState(false);
  const [downloadBlobConfigured, setDownloadBlobConfigured] = useState(true);
  const [downloadBlobReason, setDownloadBlobReason] =
    useState<BlobUnconfiguredReason>('missing_token');
  const [downloadBlobItems, setDownloadBlobItems] = useState<BlobWarehouseItem[]>([]);
  const [downloadBlobError, setDownloadBlobError] = useState<string | null>(null);

  // Published Config & Hero Media State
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
  const [publishing, setPublishing] = useState(false);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const configDirtyRef = useRef(false);

  const [copiedLink, setCopiedLink] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const prefsSaveTimerRef = useRef<number | null>(null);
  const copiedLinkTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 4200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (prefsSaveTimerRef.current !== null) window.clearTimeout(prefsSaveTimerRef.current);
      if (copiedLinkTimerRef.current !== null) window.clearTimeout(copiedLinkTimerRef.current);
    };
  }, []);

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

  useEffect(() => {
    const darkMq = window.matchMedia('(prefers-color-scheme: dark)');
    const onDark = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    darkMq.addEventListener('change', onDark);
    return () => darkMq.removeEventListener('change', onDark);
  }, []);

  useEffect(() => {
    if (!focusModeActive) {
      setFocusElapsedSec(0);
      return;
    }
    const id = window.setInterval(() => setFocusElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [focusModeActive]);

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

  const commitPrefs = useCallback(
    (next: DeveloperPreferencesDoc, options?: { silentError?: boolean }) => {
      const stamped = { ...next, updatedAtMs: Date.now() };
      setPrefs(stamped);
      cachePreferencesLocally(stamped);
      if (prefsSaveTimerRef.current !== null) window.clearTimeout(prefsSaveTimerRef.current);
      prefsSaveTimerRef.current = window.setTimeout(() => {
        prefsSaveTimerRef.current = null;
        void saveDeveloperPreferences(stamped).catch((err) => {
          if (!options?.silentError) showToast(formatCloudError(err, isAr));
        });
      }, 600);
    },
    [isAr, showToast]
  );

  const getOwnerAuthToken = useCallback(() => user.getIdToken(), [user]);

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

      if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        void persistStudioNow(stamped);
      }, 1300);

      if (note) void recordRealAction('design', note, stamped.motionExtreme.ambientId);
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
      if (saveState === 'unsaved' || saveState === 'saving') e.preventDefault();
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
          colorLab: { ...studio.colorLab, tokens: { ...prof.colors } },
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

      if (blobRes.status === 'fulfilled') {
        if (blobRes.value.configured) {
          const bytes = blobRes.value.blobs.reduce((acc, item) => acc + (Number(item.size) || 0), 0);
          setBlobTotalBytes(bytes);
          setBlobObjectCount(blobRes.value.blobs.length);
        } else {
          setBlobTotalBytes(null);
          setBlobObjectCount(null);
          if (blobRes.value.reason === 'invalid_token') {
            nextErrors.push(
              isAr
                ? 'مستودع Blob: رمز الوصول مرفوض أو يخص مخزناً مختلفاً.'
                : 'Blob Warehouse: access token rejected or mismatched store.'
            );
          }
        }
      } else {
        setBlobTotalBytes(null);
        setBlobObjectCount(null);
        nextErrors.push(`${isAr ? 'مستودع Blob' : 'Blob Warehouse'}: ${formatCloudError(blobRes.reason, isAr)}`);
      }

      if (nextErrors.length > 0) setLoadErrors(nextErrors);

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

  const openTicketsCount = useMemo(
    () => supportTickets.filter((t) => t.status !== 'resolved').length,
    [supportTickets]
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

  const handleSelectTab = useCallback(
    (nextTab: CommandTabId) => {
      setActiveTab(nextTab);
      setMobileDrawerOpen(false);
      const meta = COMMAND_TAB_METADATA[nextTab];
      if (nextTab !== 'home' && meta) {
        commitPrefs(
          {
            ...prefs,
            layout: {
              ...prefs.layout,
              lastActiveTab: nextTab,
              lastEditedLabelEn: meta.labelEn,
              lastEditedLabelAr: meta.labelAr,
            },
          },
          { silentError: true }
        );
      }
    },
    [commitPrefs, prefs]
  );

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
    setDeletingInquiryId(id);
    try {
      await deleteInquiryRecord(id);
      setConfirmDeleteInquiryId(null);
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      void recordRealAction('inquiries', 'Deleted inquiry', id, id);
      showToast(isAr ? 'تم حذف الرسالة' : 'Inquiry deleted');
    } catch (err) {
      showToast(formatCloudError(err, isAr));
    } finally {
      setDeletingInquiryId(null);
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
    setDeletingAppId(app.id);
    try {
      await deleteApplicationRecord(app.id);
      setConfirmDeleteAppId(null);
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
    } finally {
      setDeletingAppId(null);
    }
  };

  const handleSyncStarterCatalog = async () => {
    setSyncingCatalog(true);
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
    } finally {
      setSyncingCatalog(false);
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
      throw err;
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
      throw err;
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
      const msg = formatCloudError(err, isAr);
      showToast(msg);
      throw new Error(msg);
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
      const msg = formatCloudError(err, isAr);
      showToast(msg);
      throw new Error(msg);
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
      const msg = formatCloudError(err, isAr);
      showToast(msg);
      throw new Error(msg);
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
      const msg = formatCloudError(err, isAr);
      showToast(msg);
      throw new Error(msg);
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
      showToast(isAr ? 'تم حذف الملاحظة' : 'Developer note deleted');
    } catch (err) {
      const msg = formatCloudError(err, isAr);
      showToast(msg);
      throw new Error(msg);
    }
  };

  const handleCopyPrivateUrl = async () => {
    try {
      await navigator.clipboard.writeText(privateUrl);
      setCopiedLink(true);
      if (copiedLinkTimerRef.current !== null) window.clearTimeout(copiedLinkTimerRef.current);
      copiedLinkTimerRef.current = window.setTimeout(() => {
        setCopiedLink(false);
        copiedLinkTimerRef.current = null;
      }, 1800);
      showToast(isAr ? 'تم نسخ رابط بوابة المالك' : 'Private portal link copied');
    } catch {
      // Ignore restricted clipboard
    }
  };

  const handleAttemptExitSite = () => {
    if (prefs.welcome.showExitSummary) setExitSummaryOpen(true);
    else onViewPublicSite();
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      onViewPublicSite();
    } catch (err) {
      showToast(formatCloudError(err, isAr));
    }
  };

  // Grouped Clean SaaS Navigation (All functional capabilities accessible)
  const navGroups: NavGroupConfig[] = useMemo(
    () => [
      {
        id: 'command',
        labelAr: 'القيادة والتحليلات',
        labelEn: 'Command & Analytics',
        items: [
          { id: 'home', label: isAr ? 'نظرة عامة' : 'Overview', Icon: Home },
          { id: 'analytics', label: isAr ? 'التحليلات' : 'Analytics', Icon: BarChart3 },
        ],
      },
      {
        id: 'website',
        labelAr: 'الموقع والمحتوى',
        labelEn: 'Website & Content',
        items: [
          { id: 'site_editor', label: isAr ? 'محرر الموقع' : 'Website Editor', Icon: Globe },
          {
            id: 'catalog',
            label: isAr ? 'التطبيقات' : 'Applications',
            Icon: AppWindow,
            badge: cloudApplications.length,
          },
          { id: 'cms', label: isAr ? 'المقالات والتقييمات' : 'Articles & Reviews', Icon: BookOpen },
          {
            id: 'promotions',
            label: isAr ? 'لوحة التحديثات' : 'Updates & Promos',
            Icon: Sparkles,
            badge: promotionsList.length || undefined,
          },
          { id: 'blob', label: isAr ? 'مستودع الملفات' : 'Blob Storage', Icon: HardDrive },
          { id: 'settings', label: isAr ? 'إعدادات النشر' : 'Site Settings', Icon: Settings2 },
        ],
      },
      {
        id: 'audience',
        labelAr: 'الجمهور والدخل',
        labelEn: 'Audience & Revenue',
        items: [
          {
            id: 'support',
            label: isAr ? 'الدعم والرسائل' : 'Support & Inbox',
            Icon: LifeBuoy,
            badge: openTicketsCount + newInquiriesCount || undefined,
          },
          {
            id: 'subscribers',
            label: isAr ? 'المشتركون' : 'Subscribers',
            Icon: Mail,
            badge: subscribers.length || undefined,
          },
          {
            id: 'visitors',
            label: isAr ? 'الزوار' : 'Visitors',
            Icon: Users,
            badge: visitors.length || undefined,
          },
          { id: 'ads', label: isAr ? 'شبكة الإعلانات' : 'Ad Network', Icon: Megaphone },
        ],
      },
      {
        id: 'studio',
        labelAr: 'الاستوديو والنظام',
        labelEn: 'Studio & System',
        items: [
          { id: 'color_lab', label: isAr ? 'الألوان ونشر الثيم' : 'Color Lab', Icon: Palette },
          { id: 'visual_studio', label: isAr ? 'الاستوديو البصري' : 'Visual Studio', Icon: LayoutTemplate },
          { id: 'appearance', label: isAr ? 'المظهر والتخطيط' : 'Appearance', Icon: LayoutGrid },
          { id: 'profiles_hub', label: isAr ? 'الملفات المحفوظة' : 'Profiles Hub', Icon: Layers },
          { id: 'notes', label: isAr ? 'الملاحظات' : 'Notes', Icon: StickyNote },
          { id: 'activity', label: isAr ? 'سجل النشاط' : 'Activity Log', Icon: Activity },
        ],
      },
    ],
    [
      cloudApplications.length,
      isAr,
      newInquiriesCount,
      openTicketsCount,
      promotionsList.length,
      subscribers.length,
      visitors.length,
    ]
  );

  const flatNavItems = useMemo(() => navGroups.flatMap((g) => g.items), [navGroups]);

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
      {/* Optional Welcome Overlay */}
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

      {/* Optional Exit Summary */}
      {exitSummaryOpen && (
        <SessionExitReflectionModal
          lang={lang}
          sessionActions={sessionActions}
          sessionStartedAtMs={sessionStartedAtRef.current}
          onConfirmExit={onViewPublicSite}
          onCancel={() => setExitSummaryOpen(false)}
        />
      )}

      {/* Draft Recovery Bar */}
      {recoveredDraft && (
        <div
          role="region"
          aria-label="Draft recovery"
          className="relative z-40 border-b border-[var(--cmd-accent)] bg-[var(--cmd-surface)] px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2"
        >
          <span className="font-semibold">
            {isAr
              ? 'تم العثور على تعديلات غير محفوظة سحابياً من الجلسة السابقة.'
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

      {/* Slim Top Command Header Bar */}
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
            <button
              type="button"
              onClick={() => void persistStudioNow(studio)}
              title={isAr ? 'حالة الحفظ السحابي' : 'Studio cloud persistence state'}
              className="hidden md:inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
            >
              <Save
                size={12}
                className={saveState === 'error' ? 'text-red-500' : 'text-[var(--cmd-primary)]'}
              />
              <span>
                {saveState === 'saving'
                  ? isAr
                    ? 'جارٍ الحفظ...'
                    : 'Saving...'
                  : saveState === 'unsaved'
                  ? isAr
                    ? 'حفظ التغييرات'
                    : 'Unsaved'
                  : saveState === 'error'
                  ? isAr
                    ? 'فشل · إعادة'
                    : 'Retry'
                  : isAr
                  ? 'محفوظ'
                  : 'Saved'}
              </span>
            </button>

            {(undoStack.length > 0 || redoStack.length > 0) && (
              <div className="hidden sm:inline-flex items-center gap-1">
                <button
                  type="button"
                  disabled={undoStack.length === 0}
                  onClick={handleUndoStudio}
                  title={isAr ? 'تراجع (Ctrl+Z)' : 'Undo (Ctrl+Z)'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] disabled:opacity-35 cursor-pointer"
                >
                  <Undo2 size={13} />
                </button>
                <button
                  type="button"
                  disabled={redoStack.length === 0}
                  onClick={handleRedoStudio}
                  title={isAr ? 'إعادة (Ctrl+Shift+Z)' : 'Redo (Ctrl+Shift+Z)'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] disabled:opacity-35 cursor-pointer"
                >
                  <Redo2 size={13} />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setFocusModeActive((v) => !v)}
              className={`hidden sm:inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                focusModeActive
                  ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                  : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)] hover:border-[var(--cmd-accent)]'
              }`}
            >
              <Focus size={13} />
              {focusModeActive && <span className="tabular-nums">{formatTimer(focusElapsedSec)}</span>}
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
                        if (
                          parsed &&
                          typeof parsed.background === 'string' &&
                          typeof parsed.primary === 'string'
                        ) {
                          restoredTokens = parsed;
                        }
                      }
                    } catch {
                      // Ignore storage restrictions
                    }
                    commitPrefs({
                      ...prefs,
                      appearance: { ...prefs.appearance, themeMode: nextMode },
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
                  title={isAr ? 'تبديل الوضع الليلي/النهاري' : 'Toggle Theme'}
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
                  onClick={() => void handlePublishGlobalConfig()}
                  className="hidden sm:inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-3.5 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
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
                  onClick={() => void handleSignOut()}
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
              {flatNavItems.map(({ id, label, Icon, badge }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectTab(id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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

      {/* Mobile Slide-Over Grouped Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 w-76 max-w-[85vw] bg-[var(--cmd-surface)] border-e border-[var(--cmd-border)] p-4 flex flex-col justify-between overflow-y-auto">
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
              <nav className="space-y-4">
                {navGroups.map((group) => (
                  <div key={group.id} className="space-y-1">
                    <div className="px-3 text-[10px] font-semibold uppercase tracking-wider text-[var(--cmd-muted)]">
                      {isAr ? group.labelAr : group.labelEn}
                    </div>
                    {group.items.map(({ id, label, Icon, badge }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleSelectTab(id)}
                        className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer ${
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
                  </div>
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

      {/* Main Restructured Shell */}
      <div
        className={`relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 ${
          isCompact ? 'py-4' : 'py-6 sm:py-8'
        } pb-20 lg:pb-10 grid grid-cols-1 ${
          showSidebarDesktop ? 'lg:grid-cols-[260px_1fr] gap-6' : 'gap-6'
        }`}
      >
        {/* Grouped Desktop Sidebar */}
        {showSidebarDesktop && (
          <aside className="hidden lg:block space-y-4">
            {/* Compact Identity Box */}
            <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 space-y-2">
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

            {/* Grouped Navigation */}
            <nav
              aria-label="Command sections sidebar"
              className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-3 space-y-4"
            >
              {navGroups.map((group, groupIdx) => (
                <div
                  key={group.id}
                  className={groupIdx > 0 ? 'pt-3 border-t border-[var(--cmd-border)] space-y-1' : 'space-y-1'}
                >
                  <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--cmd-muted)]">
                    {isAr ? group.labelAr : group.labelEn}
                  </div>
                  {group.items.map(({ id, label, Icon, badge }) => {
                    const active = activeTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleSelectTab(id)}
                        className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                            : 'text-[var(--cmd-text)] hover:bg-[var(--cmd-bg)]'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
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
                </div>
              ))}
            </nav>

            {/* Direct Live Website Editor Action */}
            <button
              type="button"
              onClick={() => {
                if (onOpenLiveEditOnSite) onOpenLiveEditOnSite();
                else onOpenVisualStudioOnSite();
              }}
              className="w-full flex items-center justify-center gap-2 rounded-[var(--cmd-radius)] border border-[var(--cmd-accent)] bg-[var(--cmd-surface)] px-3 py-2.5 text-xs font-semibold hover:bg-[var(--cmd-primary)] hover:text-[var(--cmd-on-primary)] transition-colors cursor-pointer"
            >
              <Globe size={14} className="shrink-0" />
              <span>{isAr ? 'فتح المحرر المباشر للموقع' : 'Edit Live Site Directly'}</span>
            </button>
          </aside>
        )}

        {/* Active Workspace Viewport */}
        <main key={activeTab} className="min-w-0 space-y-6 transition-opacity duration-150">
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
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void loadDashboardData()}
                    className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-red-500/40 bg-[var(--cmd-surface)] px-3 font-semibold text-[var(--cmd-text)] cursor-pointer"
                  >
                    <RefreshCw size={12} />
                    <span>{isAr ? 'إعادة المحاولة' : 'Retry'}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={isAr ? 'إخفاء التنبيه' : 'Dismiss warning'}
                    onClick={() => setLoadErrors([])}
                    className="inline-flex h-[32px] w-[32px] items-center justify-center rounded-lg border border-red-500/40 bg-[var(--cmd-surface)] text-[var(--cmd-text)] cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>
              <ul className="list-disc ps-5 space-y-0.5">
                {loadErrors.map((errText, idx) => (
                  <li key={idx}>{errText}</li>
                ))}
              </ul>
            </div>
          )}

          <DashboardTabErrorBoundary
            lang={lang}
            resetKey={activeTab}
            onGoHome={() => handleSelectTab('home')}
          >
            {activeTab === 'home' && (
              <OverviewCommandPanel
                lang={lang}
                prefs={prefs}
                greeting={greeting}
                applications={cloudApplications}
                analyticsRows={analyticsRows}
                downloadEvents={downloadEvents}
                supportTickets={supportTickets}
                inquiries={inquiries}
                subscribers={subscribers}
                visitors={visitors}
                notes={notes}
                activities={activities}
                blobTotalBytes={blobTotalBytes}
                blobObjectCount={blobObjectCount}
                publishedConfigAtMs={publishedConfig?.updatedAtMs ?? null}
                loadingData={loadingAnalytics}
                publishingConfig={publishing}
                syncingCatalog={syncingCatalog}
                onSelectTab={handleSelectTab}
                onRefreshData={() => void loadDashboardData()}
                onSyncStarterCatalog={handleSyncStarterCatalog}
                onPublishGlobalConfig={handlePublishGlobalConfig}
                onOpenLiveEditOnSite={onOpenLiveEditOnSite}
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

            {activeTab === 'analytics' && (
              <AnalyticsDashboardPanel
                lang={lang}
                sanctuaryMode={sanctuaryMode}
                analyticsRows={analyticsRows}
                downloadEvents={downloadEvents}
                applications={cloudApplications}
                visitors={visitors}
                subscribers={subscribers}
                supportTickets={supportTickets}
                inquiries={inquiries}
                articlesCount={articles.length}
                reviewsCount={reviews.length}
                blobTotalBytes={blobTotalBytes}
                blobObjectCount={blobObjectCount}
                loading={loadingAnalytics}
                onRefresh={loadDashboardData}
                onToast={showToast}
              />
            )}

            {activeTab === 'site_editor' && (
              <LiveSiteEditorPanel
                lang={lang}
                ownerUid={user.uid}
                initialOverrides={siteOverrides}
                onRefreshPublicData={onRefreshPublicData}
                onOpenLiveEditOnSite={() => {
                  if (onOpenLiveEditOnSite) onOpenLiveEditOnSite();
                  else onViewPublicSite();
                }}
                onJumpToTab={handleSelectTab}
                onNotify={showToast}
                onRecordAction={(action, target) => {
                  void recordRealAction('cms', action, target);
                }}
              />
            )}

            {activeTab === 'catalog' && (
              <ApplicationsCatalogPanel
                lang={lang}
                cloudApplications={cloudApplications}
                downloadEvents={downloadEvents}
                promotionsCount={promotionsList.length}
                copy={copy}
                siteCopy={siteCopy}
                editingApp={editingApp}
                setEditingApp={setEditingApp}
                savingApp={savingApp}
                appFormError={appFormError}
                setAppFormError={setAppFormError}
                confirmDeleteAppId={confirmDeleteAppId}
                setConfirmDeleteAppId={setConfirmDeleteAppId}
                deletingAppId={deletingAppId}
                syncingCatalog={syncingCatalog}
                createEmptyAppDraft={createEmptyAppDraft}
                onSelectTab={handleSelectTab}
                onViewPublicSite={onViewPublicSite}
                onSyncStarterCatalog={handleSyncStarterCatalog}
                onSaveApplication={handleSaveApplication}
                onDeleteApp={handleDeleteApp}
                onOpenDownloadBlobPicker={openDownloadBlobPicker}
              />
            )}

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

            {activeTab === 'ads' && (
              <AdNetworkPanel
                lang={lang}
                ownerUid={user.uid}
                onConfigSaved={() => void onRefreshPublicData()}
                onToast={showToast}
                onRecordAction={(action, target) => void recordRealAction('settings', action, target)}
              />
            )}

            {activeTab === 'support' && (
              <SupportTicketsPanel
                lang={lang}
                tickets={supportTickets}
                loading={loadingTickets}
                legacyInquiriesCount={inquiries.length}
                onRefresh={() => void loadDashboardData()}
                onNotify={showToast}
                renderLegacyInquiries={() => (
                  <InquiriesListPanel
                    lang={lang}
                    loading={loadingInquiries}
                    inquiries={filteredInquiries}
                    copy={copy}
                    inquirySearch={inquirySearch}
                    setInquirySearch={setInquirySearch}
                    inquiryFilter={inquiryFilter}
                    setInquiryFilter={setInquiryFilter}
                    confirmDeleteInquiryId={confirmDeleteInquiryId}
                    setConfirmDeleteInquiryId={setConfirmDeleteInquiryId}
                    deletingInquiryId={deletingInquiryId}
                    onInquiryStatus={handleInquiryStatus}
                    onDeleteInquiry={handleDeleteInquiry}
                  />
                )}
              />
            )}

            {activeTab === 'inquiries' && (
              <InquiriesListPanel
                lang={lang}
                loading={loadingInquiries}
                inquiries={filteredInquiries}
                copy={copy}
                inquirySearch={inquirySearch}
                setInquirySearch={setInquirySearch}
                inquiryFilter={inquiryFilter}
                setInquiryFilter={setInquiryFilter}
                confirmDeleteInquiryId={confirmDeleteInquiryId}
                setConfirmDeleteInquiryId={setConfirmDeleteInquiryId}
                deletingInquiryId={deletingInquiryId}
                onInquiryStatus={handleInquiryStatus}
                onDeleteInquiry={handleDeleteInquiry}
                showHeader
              />
            )}

            {activeTab === 'visitors' && (
              <VisitorsManagementPanel
                lang={lang}
                visitors={visitors}
                loading={loadingVisitors}
                onRefresh={() => void loadDashboardData()}
              />
            )}

            {activeTab === 'subscribers' && (
              <SubscribersManagementPanel
                lang={lang}
                subscribers={subscribers}
                loading={loadingSubscribers}
                getAuthToken={getOwnerAuthToken}
                onRefresh={() => void loadDashboardData()}
                onNotify={showToast}
              />
            )}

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
                onUpdatePersonalization={(nextPers, note) =>
                  commitStudio({ ...studio, personalization: nextPers }, note)
                }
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

            {activeTab === 'settings' && (
              <SitePublishSettingsPanel
                lang={lang}
                ownerUid={user.uid}
                copy={copy}
                prefs={prefs}
                onUpdatePrefs={commitPrefs}
                defaultDarkMode={defaultDarkMode}
                setDefaultDarkMode={setDefaultDarkMode}
                dayPalette={dayPalette}
                nightPalette={nightPalette}
                cloudProfiles={cloudProfiles}
                onApplyCloudProfile={onApplyCloudProfile}
                btnSettings={btnSettings}
                onChangeBtnSettings={(updated) => {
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
                publishing={publishing}
                onPublishGlobalConfig={handlePublishGlobalConfig}
                announcementEnabled={announcementEnabled}
                setAnnouncementEnabled={setAnnouncementEnabled}
                announcementEn={announcementEn}
                setAnnouncementEn={setAnnouncementEn}
                announcementAr={announcementAr}
                setAnnouncementAr={setAnnouncementAr}
                sponsorshipEnabled={sponsorshipEnabled}
                setSponsorshipEnabled={setSponsorshipEnabled}
                sponsorshipPartnerName={sponsorshipPartnerName}
                setSponsorshipPartnerName={setSponsorshipPartnerName}
                sponsorshipPartnerUrl={sponsorshipPartnerUrl}
                setSponsorshipPartnerUrl={setSponsorshipPartnerUrl}
                sponsorshipLabelEn={sponsorshipLabelEn}
                setSponsorshipLabelEn={setSponsorshipLabelEn}
                sponsorshipLabelAr={sponsorshipLabelAr}
                setSponsorshipLabelAr={setSponsorshipLabelAr}
                privateUrl={privateUrl}
                copiedLink={copiedLink}
                onCopyPrivateUrl={handleCopyPrivateUrl}
                markConfigDirty={() => {
                  configDirtyRef.current = true;
                }}
                onSelectTab={handleSelectTab}
                onRecordWirdUpdate={(versionName) => {
                  void recordRealAction(
                    'settings',
                    isAr
                      ? `تحديث ملف إصدار وِرد إلى v${versionName}`
                      : `Updated WIRD release manifest to v${versionName}`,
                    'app_updates/wird',
                    'wird'
                  );
                }}
              />
            )}
          </DashboardTabErrorBoundary>
        </main>
      </div>

      {/* Mobile Quick Navigation Bar */}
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

      {/* Blob APK/Release Picker Modal */}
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
                      ? 'تم العثور على BLOB_READ_WRITE_TOKEN لكن Vercel رفض الصلاحية. افتح تبويب المستودع للمراجعة.'
                      : 'BLOB_READ_WRITE_TOKEN was rejected by Vercel Blob. Open the Blob Storage tab for details.'
                    : downloadBlobReason === 'api_unavailable'
                    ? isAr
                      ? 'تعذر الوصول إلى مسار ‎/api/blob/list‎ في هذه البيئة. يمكنك لصق رابط التحميل مباشرة.'
                      : 'Could not reach /api/blob/list in this environment. You can paste a direct URL.'
                    : isAr
                    ? 'المستودع غير مفعّل في هذه البيئة (بانتظار BLOB_READ_WRITE_TOKEN).'
                    : 'Blob storage is not configured here (missing BLOB_READ_WRITE_TOKEN).'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDownloadBlobPickerOpen(false);
                    handleSelectTab('blob');
                  }}
                  className="inline-flex min-h-[34px] items-center rounded-lg border border-[var(--cmd-border)] px-3 font-semibold text-[var(--cmd-text)] cursor-pointer"
                >
                  {isAr ? 'فتح صفحة المستودع' : 'Open Blob Storage'}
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
