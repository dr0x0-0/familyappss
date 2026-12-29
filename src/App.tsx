import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AnimatePresence,
  motion,
  MotionConfig as FramerMotionConfig,
  useScroll,
  useSpring,
} from 'motion/react';
import {
  DEFAULT_DOWNLOAD_BUTTON_SETTINGS,
  normalizeDownloadButtonSettings,
  type AppCategory,
  type ApplicationItem,
  type AppStatus,
  type DownloadButtonSettings,
  type Language,
} from './types/ecosystem';
import type {
  MotionConfig,
  SavedStudioProfile,
  StudioThemePreset,
  SurfaceStyleConfig,
  ThemePaletteTokens,
} from './types/studio';
import {
  DEFAULT_DAY_PALETTE,
  DEFAULT_NIGHT_PALETTE,
  DEFAULT_SURFACE_CONFIG,
  MOTION_PRESETS,
  deriveThemeVariables,
} from './utils/studioTheme';
import {
  isOwnerPortalUrl,
  isVerifiedOwnerAccount,
  type PublishedSiteConfig,
} from './utils/ownerPortal';
import { auth } from './firebase';
import {
  deleteOwnerProfileCloud,
  fetchCatalogApplications,
  fetchPublishedSiteConfig,
  publishSiteConfig,
  saveOwnerProfileCloud,
  subscribeCatalogApplications,
  trackDailyEngagement,
} from './services/firestoreService';
import { APPLICATIONS_CATALOG, LEGACY_EXPERIMENTAL_IDS } from './data/applications';
import {
  fetchPromotionsBoard,
  subscribePromotionsBoard,
} from './services/promotionsService';
import type { PromotionBoardItem } from './types/promotions';
import {
  fetchLiveSiteOverrides,
  subscribeLiveSiteOverrides,
  subscribePublishedSiteConfig,
} from './services/siteOverridesService';
import { subscribeWirdUpdateManifest } from './services/appUpdatesService';
import {
  DEFAULT_WIRD_UPDATE_MANIFEST,
  type WirdUpdateManifest,
} from './utils/wirdUpdate';
import type { HomepageSectionId, SiteOverridesDoc } from './types/siteOverrides';
import type { CommandTabId } from './types/commandCenter';
import {
  normalizeSectionOrder,
  pickBilingualOverride,
} from './utils/siteOverrides';
import { SiteLiveContentProvider } from './context/SiteLiveContentContext';
import { CustomBlocksSection } from './components/CustomBlocksSection';
import {
  OwnerLiveQuickBar,
  SectionLiveEditWrapper,
} from './components/OwnerLiveQuickBar';
import { TopNav } from './components/TopNav';
import { HeroCanvas } from './components/HeroCanvas';
import { PromotionsShowcaseBoard } from './components/PromotionsShowcaseBoard';
import { FamilyUniverse } from './components/FamilyUniverse';
import { ProductLaunchTheater } from './components/ProductLaunchTheater';
import { ProductComparison } from './components/ProductComparison';
import { ApplicationShowcase } from './components/ApplicationShowcase';
import { ApplicationPage } from './components/ApplicationPage';
import { EcosystemSection } from './components/EcosystemSection';
import { EcosystemFeaturesGrid } from './components/EcosystemFeaturesGrid';
import { EcosystemRoadmap } from './components/EcosystemRoadmap';
import { EcosystemMatchmaker } from './components/EcosystemMatchmaker';
import { CommandSpotlight } from './components/CommandSpotlight';
import { OfflineIndicator } from './components/PWAInstallButton';
import { Footer } from './components/Footer';
import { SponsoredAdSlot } from './components/SponsoredAdSlot';
import { LegalModal, type LegalTopic } from './components/LegalModal';
import { ThemeMotionStudio } from './components/ThemeMotionStudio';
import { OwnerLoginGate } from './components/OwnerLoginGate';
import { OwnerDashboard } from './components/OwnerDashboard';
import { AboutEcosystemPage } from './components/AboutEcosystemPage';
import { PrivacySecurityPage } from './components/PrivacySecurityPage';
import { TermsOfServicePage } from './components/TermsOfServicePage';
import { ConsentBanner } from './components/ConsentBanner';
import {
  readStoredLegalConsent,
  saveLegalConsent,
  type ConsentDecision,
  type ConsentStatus,
} from './utils/legalConsent';
import { DownloadPortal } from './components/DownloadPortal';
import { WirdHqShell } from './components/wird/WirdHqShell';
import {
  parseWirdSubRoute,
  WIRD_ROUTES,
  type WirdSubRoute,
} from './data/wirdHqData';
import {
  applyRouteSeoMeta,
  buildAppPageSchema,
  DEFAULT_OG_IMAGE,
  resolveCanonicalUrl,
} from './utils/seoMeta';

const THEME_STORAGE_KEY = 'fa_sanctuary_mode';
const STUDIO_PALETTE_KEY = 'fa_studio_palettes_v3';
const STUDIO_SURFACE_KEY = 'fa_studio_surface_v3';
const STUDIO_MOTION_KEY = 'fa_studio_motion_v1';
const STUDIO_SAVED_KEY = 'fa_studio_saved_profiles_v1';

function readInitialTheme(): boolean {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  } catch {
    return false;
  }
}

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function isLegacyDefaultPalette(p: ThemePaletteTokens | undefined): boolean {
  if (!p) return false;
  const bg = p.bg?.toUpperCase();
  const primary = p.primary?.toUpperCase();
  const accent = p.accent?.toUpperCase();
  const isLegacyV1Emerald =
    (bg === '#FAF9F6' || bg === '#F7F3E9') &&
    (primary === '#143F30' || primary === '#174D38');
  const isLegacyV2Cobalt =
    (bg === '#F8FAFC' && primary === '#0F172A' && accent === '#2563EB') ||
    (bg === '#090D16' && accent === '#3B82F6');
  return isLegacyV1Emerald || isLegacyV2Cobalt;
}

export type SiteRoute =
  | 'home'
  | 'app'
  | 'wird'
  | 'universe'
  | 'theater'
  | 'exhibition'
  | 'compare'
  | 'download'
  | 'about'
  | 'privacy'
  | 'terms';

function getInitialRoute(
  search: string,
  hash: string,
  pathname = ''
): { route: SiteRoute; appSlug: string | null; wirdSubRoute: WirdSubRoute } {
  const wirdParsed = parseWirdSubRoute(pathname, hash, search);
  if (wirdParsed.isWird) {
    return { route: 'wird', appSlug: 'wird', wirdSubRoute: wirdParsed.subRoute };
  }

  try {
    const params = new URLSearchParams(search);
    const pageParam = params.get('page')?.trim().toLowerCase();
    if (pageParam === 'universe') return { route: 'universe', appSlug: null, wirdSubRoute: 'home' };
    if (pageParam === 'exhibition') return { route: 'exhibition', appSlug: params.get('app')?.trim() || null, wirdSubRoute: 'home' };
    if (pageParam === 'theater') return { route: 'theater', appSlug: params.get('app')?.trim() || null, wirdSubRoute: 'home' };
    if (pageParam === 'compare') return { route: 'compare', appSlug: null, wirdSubRoute: 'home' };
    if (pageParam === 'about') return { route: 'about', appSlug: null, wirdSubRoute: 'home' };
    if (pageParam === 'privacy') return { route: 'privacy', appSlug: null, wirdSubRoute: 'home' };
    if (pageParam === 'terms') return { route: 'terms', appSlug: null, wirdSubRoute: 'home' };
    if (pageParam === 'download') return { route: 'download', appSlug: params.get('app')?.trim() || null, wirdSubRoute: 'home' };
    if (params.get('app')?.trim()) return { route: 'app', appSlug: params.get('app')?.trim() || null, wirdSubRoute: 'home' };
  } catch {
    // Ignore malformed query string
  }

  const normalizedHash = hash.trim().toLowerCase();
  if (normalizedHash === '#/universe' || normalizedHash === '#universe') {
    return { route: 'universe', appSlug: null, wirdSubRoute: 'home' };
  }
  if (normalizedHash === '#/compare' || normalizedHash === '#compare-page') {
    return { route: 'compare', appSlug: null, wirdSubRoute: 'home' };
  }
  if (normalizedHash.startsWith('#/exhibition') || normalizedHash.startsWith('#exhibition')) {
    const raw = hash.trim();
    const slug = raw.replace(/^#\/?exhibition\/?/, '').split('?')[0]?.trim();
    return { route: 'exhibition', appSlug: slug ? decodeURIComponent(slug) : null, wirdSubRoute: 'home' };
  }
  if (normalizedHash.startsWith('#/theater') || normalizedHash.startsWith('#theater')) {
    const raw = hash.trim();
    const slug = raw.replace(/^#\/?theater\/?/, '').split('?')[0]?.trim();
    return { route: 'theater', appSlug: slug ? decodeURIComponent(slug) : null, wirdSubRoute: 'home' };
  }
  if (normalizedHash === '#/about' || normalizedHash === '#about') return { route: 'about', appSlug: null, wirdSubRoute: 'home' };
  if (normalizedHash === '#/privacy' || normalizedHash === '#privacy') return { route: 'privacy', appSlug: null, wirdSubRoute: 'home' };
  if (normalizedHash === '#/terms' || normalizedHash === '#terms') return { route: 'terms', appSlug: null, wirdSubRoute: 'home' };
  if (normalizedHash.startsWith('#/download') || normalizedHash.startsWith('#download')) {
    const raw = hash.trim();
    const slug = raw.replace(/^#\/?download\/?/, '').split('?')[0]?.trim();
    return { route: 'download', appSlug: slug ? decodeURIComponent(slug) : null, wirdSubRoute: 'home' };
  }
  if (normalizedHash.startsWith('#/app/')) {
    const raw = hash.trim();
    const slug = raw.slice('#/app/'.length).split('?')[0]?.trim();
    if (slug) return { route: 'app', appSlug: decodeURIComponent(slug), wirdSubRoute: 'home' };
  }
  return { route: 'home', appSlug: null, wirdSubRoute: 'home' };
}

export default function App() {
  const [initialRouteData] = useState(() =>
    getInitialRoute(window.location.search, window.location.hash, window.location.pathname)
  );
  const [lang, setLang] = useState<Language>('ar');
  const [sanctuaryMode, setSanctuaryMode] = useState<boolean>(readInitialTheme);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Firebase Owner Authentication & Private Portal State
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [portalOpen, setPortalOpen] = useState<boolean>(() =>
    isOwnerPortalUrl(window.location.search, window.location.hash)
  );
  const isOwner = useMemo(() => isVerifiedOwnerAccount(user), [user]);

  // Published Global Site Config, Promotions, Live Overrides & Cloud Catalog
  const [publishedConfig, setPublishedConfig] = useState<PublishedSiteConfig | null>(null);
  const [siteOverrides, setSiteOverrides] = useState<SiteOverridesDoc | null>(null);
  const [cloudApplications, setCloudApplications] = useState<ApplicationItem[]>([]);
  const [promotions, setPromotions] = useState<PromotionBoardItem[]>([]);
  const [publishingStudio, setPublishingStudio] = useState(false);
  const [initialOwnerTab, setInitialOwnerTab] = useState<CommandTabId>('home');
  const [liveEditMode, setLiveEditMode] = useState(false);
  const [editingLiveSection, setEditingLiveSection] = useState<HomepageSectionId | null>(null);

  const [palettesByMode, setPalettesByMode] = useState<{
    day: ThemePaletteTokens;
    night: ThemePaletteTokens;
  }>(() =>
    readJsonStorage(STUDIO_PALETTE_KEY, {
      day: DEFAULT_DAY_PALETTE,
      night: DEFAULT_NIGHT_PALETTE,
    })
  );

  const [surface, setSurface] = useState<SurfaceStyleConfig>(() =>
    readJsonStorage(STUDIO_SURFACE_KEY, DEFAULT_SURFACE_CONFIG)
  );

  const [motionConfig, setMotionConfig] = useState<MotionConfig>(() =>
    readJsonStorage(STUDIO_MOTION_KEY, MOTION_PRESETS.calm)
  );

  const [savedProfiles, setSavedProfiles] = useState<SavedStudioProfile[]>(() =>
    readJsonStorage(STUDIO_SAVED_KEY, [])
  );

  const [studioOpen, setStudioOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [consentStatus, setConsentStatus] = useState<ConsentStatus>(() => {
    const stored = readStoredLegalConsent();
    return stored ? stored.status : 'unset';
  });
  const [consentBannerOpen, setConsentBannerOpen] = useState(false);

  const handleLegalConsent = useCallback((decision: ConsentDecision) => {
    saveLegalConsent(decision);
    setConsentStatus(decision);
    setConsentBannerOpen(false);
  }, []);
  const [replaySeed, setReplaySeed] = useState(0);

  const [selectedCategory, setSelectedCategory] = useState<AppCategory | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<AppStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [currentRoute, setCurrentRoute] = useState<SiteRoute>(initialRouteData.route);
  const [activeAppSlug, setActiveAppSlug] = useState<string | null>(initialRouteData.appSlug);
  const [wirdSubRoute, setWirdSubRoute] = useState<WirdSubRoute>(initialRouteData.wirdSubRoute);
  const [wirdUpdate, setWirdUpdate] = useState<WirdUpdateManifest>(DEFAULT_WIRD_UPDATE_MANIFEST);

  const [downloadButtonSettings, setDownloadButtonSettings] = useState<DownloadButtonSettings>(() =>
    normalizeDownloadButtonSettings(
      readJsonStorage('fa_download_button_settings', DEFAULT_DOWNLOAD_BUTTON_SETTINGS)
    )
  );

  const [activeLegal, setActiveLegal] = useState<LegalTopic | null>(null);

  const appliedInitialCloudThemeRef = useRef(false);

  const activePalette = sanctuaryMode ? palettesByMode.night : palettesByMode.day;
  const derivedVars = useMemo(
    () => deriveThemeVariables(activePalette, surface, motionConfig),
    [activePalette, surface, motionConfig]
  );

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: motionConfig.stiffness,
    damping: motionConfig.damping,
    restDelta: 0.001,
  });

  // Subscribe to Firebase Auth changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Global Ctrl+K / Cmd+K Quick Command Spotlight shortcut
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, []);

  // Refresh public published site config, overrides, promotions board & live catalog
  const refreshPublicData = useCallback(async (forceApplyTheme = false) => {
    try {
      const [config, overrides, apps, promos] = await Promise.all([
        fetchPublishedSiteConfig().catch(() => null),
        fetchLiveSiteOverrides().catch(() => null),
        fetchCatalogApplications().catch(() => []),
        fetchPromotionsBoard().catch(() => []),
      ]);

      if (overrides !== undefined) {
        setSiteOverrides(overrides);
      }

      if (config) {
        setPublishedConfig(config);
        if (!appliedInitialCloudThemeRef.current || forceApplyTheme) {
          appliedInitialCloudThemeRef.current = true;
          if (
            config.dayPalette &&
            config.nightPalette &&
            !isLegacyDefaultPalette(config.dayPalette)
          ) {
            setPalettesByMode({
              day: config.dayPalette,
              night: config.nightPalette,
            });
          }
          if (config.surface) setSurface(config.surface);
          if (config.motion) setMotionConfig(config.motion);
          if (config.downloadButton) {
            setDownloadButtonSettings(normalizeDownloadButtonSettings(config.downloadButton));
          }
          try {
            if (!window.localStorage.getItem(THEME_STORAGE_KEY)) {
              setSanctuaryMode(Boolean(config.defaultDarkMode));
            }
          } catch {
            setSanctuaryMode(Boolean(config.defaultDarkMode));
          }
        }
      }

      if (apps.length > 0) {
        setCloudApplications(apps);
      } else {
        setCloudApplications([]);
      }

      setPromotions(promos);
    } catch {
      // Fallback smoothly to bundled initial data if offline
    }
  }, []);

  // Real-time cloud listeners so published edits (brand, texts, layout, theme, apps, promos) reach all visitors live
  useEffect(() => {
    const unsubOverrides = subscribeLiveSiteOverrides((nextOverrides) => {
      setSiteOverrides(nextOverrides);
    });
    const unsubConfig = subscribePublishedSiteConfig((nextConfig) => {
      if (!nextConfig) return;
      setPublishedConfig(nextConfig);
      if (
        nextConfig.dayPalette &&
        nextConfig.nightPalette &&
        !isLegacyDefaultPalette(nextConfig.dayPalette)
      ) {
        setPalettesByMode({
          day: nextConfig.dayPalette,
          night: nextConfig.nightPalette,
        });
      }
      if (nextConfig.surface) setSurface(nextConfig.surface);
      if (nextConfig.motion) setMotionConfig(nextConfig.motion);
      if (nextConfig.downloadButton) {
        setDownloadButtonSettings(normalizeDownloadButtonSettings(nextConfig.downloadButton));
      }
      if (!appliedInitialCloudThemeRef.current) {
        appliedInitialCloudThemeRef.current = true;
        try {
          if (!window.localStorage.getItem(THEME_STORAGE_KEY)) {
            setSanctuaryMode(Boolean(nextConfig.defaultDarkMode));
          }
        } catch {
          setSanctuaryMode(Boolean(nextConfig.defaultDarkMode));
        }
      }
    });
    const unsubApps = subscribeCatalogApplications((nextApps) => {
      setCloudApplications(nextApps);
    });
    const unsubPromos = subscribePromotionsBoard((nextPromos) => {
      setPromotions(nextPromos);
    });
    const unsubWirdUpdate = subscribeWirdUpdateManifest((nextManifest) => {
      setWirdUpdate(nextManifest);
    });
    return () => {
      unsubOverrides();
      unsubConfig();
      unsubApps();
      unsubPromos();
      unsubWirdUpdate();
    };
  }, []);

  // Passive real session page-view & direct app-view telemetry (skipped when directly entering private owner portal)
  useEffect(() => {
    if (!portalOpen) {
      void trackDailyEngagement('pageView', { lang, isDark: sanctuaryMode });
      if (currentRoute === 'wird' || currentRoute === 'app') {
        void trackDailyEngagement('appView', { lang });
      }
    }
    // Intentionally recorded once per initial public load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Listen for private Owner Portal & Application Page URL changes or hidden Ctrl+Shift+O shortcut
  useEffect(() => {
    const syncUrl = () => {
      setPortalOpen(isOwnerPortalUrl(window.location.search, window.location.hash));
      const parsed = getInitialRoute(
        window.location.search,
        window.location.hash,
        window.location.pathname
      );
      setCurrentRoute(parsed.route);
      setActiveAppSlug(parsed.appSlug);
      setWirdSubRoute(parsed.wirdSubRoute);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        setPortalOpen(true);
        try {
          window.history.replaceState({}, '', '?portal=owner');
        } catch {
          // Ignore restricted history API
        }
      }
    };

    window.addEventListener('popstate', syncUrl);
    window.addEventListener('hashchange', syncUrl);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('popstate', syncUrl);
      window.removeEventListener('hashchange', syncUrl);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const openOwnerPortal = useCallback((tab: CommandTabId = 'home') => {
    setInitialOwnerTab(tab);
    setStudioOpen(false);
    setLiveEditMode(false);
    setEditingLiveSection(null);
    setPortalOpen(true);
    try {
      window.history.replaceState({}, '', '?portal=owner');
    } catch {
      // Ignore history restriction
    }
  }, []);

  const exitOwnerPortal = useCallback(() => {
    setPortalOpen(false);
    try {
      window.history.replaceState({}, '', import.meta.env.BASE_URL || '/');
    } catch {
      // Ignore history restriction
    }
  }, []);

  // Sync CSS custom properties synchronously to root <html>
  useLayoutEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('dark', sanctuaryMode);
    html.setAttribute('data-entrance', motionConfig.entranceStyle);
    html.setAttribute('data-motion-intensity', motionConfig.intensity);
    for (const [prop, val] of Object.entries(derivedVars)) {
      html.style.setProperty(prop, val);
    }
  }, [derivedVars, sanctuaryMode, motionConfig.entranceStyle, motionConfig.intensity]);

  // Persist Studio Settings & Theme Mode locally for instant preview responsiveness
  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, sanctuaryMode ? 'dark' : 'light');
      window.localStorage.setItem(STUDIO_PALETTE_KEY, JSON.stringify(palettesByMode));
      window.localStorage.setItem(STUDIO_SURFACE_KEY, JSON.stringify(surface));
      window.localStorage.setItem(STUDIO_MOTION_KEY, JSON.stringify(motionConfig));
      window.localStorage.setItem(STUDIO_SAVED_KEY, JSON.stringify(savedProfiles));
    } catch {
      // Ignore storage restrictions
    }
  }, [sanctuaryMode, palettesByMode, surface, motionConfig, savedProfiles]);

  // Sync <html> lang and dir attributes dynamically for proper RTL/LTR rendering
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Browser tab <title>, canonical URL, and SEO meta sync is handled below activePageApp resolution.

  // Respect operating system reduced-motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);
    const handler = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  };

  const toggleSanctuary = () => {
    setSanctuaryMode((prev) => !prev);
  };

  const handleChangePalette = (nextPalette: ThemePaletteTokens) => {
    setPalettesByMode((prev) =>
      sanctuaryMode ? { ...prev, night: nextPalette } : { ...prev, day: nextPalette }
    );
  };

  const handleApplyPreset = (preset: StudioThemePreset) => {
    setSanctuaryMode(preset.isDark);
    setPalettesByMode((prev) =>
      preset.isDark ? { ...prev, night: preset.palette } : { ...prev, day: preset.palette }
    );
    setSurface(preset.surface);
  };

  const handleSaveProfile = (name: string) => {
    const entry: SavedStudioProfile = {
      id: `prof-${Date.now().toString(36)}`,
      name,
      createdAt: Date.now(),
      isDark: sanctuaryMode,
      palette: activePalette,
      surface,
      motion: motionConfig,
    };
    setSavedProfiles((prev) => [entry, ...prev].slice(0, 12));
    if (isOwner && user) {
      void saveOwnerProfileCloud(entry, user.uid);
    }
  };

  const handleApplyProfile = (profile: SavedStudioProfile) => {
    setSanctuaryMode(profile.isDark);
    setPalettesByMode((prev) =>
      profile.isDark
        ? { ...prev, night: profile.palette }
        : { ...prev, day: profile.palette }
    );
    setSurface(profile.surface);
    setMotionConfig(profile.motion);
    setReplaySeed((s) => s + 1);
  };

  const handleDeleteProfile = (id: string) => {
    setSavedProfiles((prev) => prev.filter((p) => p.id !== id));
    if (isOwner && user) {
      void deleteOwnerProfileCloud(id);
    }
  };

  const handleResetAll = () => {
    setSanctuaryMode(false);
    setPalettesByMode({
      day: DEFAULT_DAY_PALETTE,
      night: DEFAULT_NIGHT_PALETTE,
    });
    setSurface(DEFAULT_SURFACE_CONFIG);
    setMotionConfig(MOTION_PRESETS.calm);
    setReplaySeed((s) => s + 1);
  };

  const handlePublishDesignFromStudio = useCallback(async () => {
    if (!isOwner || !user) return;
    setPublishingStudio(true);
    try {
      await publishSiteConfig(
        {
          defaultDarkMode: sanctuaryMode,
          dayPalette: palettesByMode.day,
          nightPalette: palettesByMode.night,
          surface,
          motion: motionConfig,
          announcementEnabled: publishedConfig?.announcementEnabled ?? false,
          announcementEn: publishedConfig?.announcementEn ?? '',
          announcementAr: publishedConfig?.announcementAr ?? '',
          sponsorshipEnabled: publishedConfig?.sponsorshipEnabled ?? false,
          sponsorshipLabelEn: publishedConfig?.sponsorshipLabelEn ?? '',
          sponsorshipLabelAr: publishedConfig?.sponsorshipLabelAr ?? '',
          sponsorshipPartnerName: publishedConfig?.sponsorshipPartnerName ?? '',
          sponsorshipPartnerUrl: publishedConfig?.sponsorshipPartnerUrl ?? '',
          downloadButton: downloadButtonSettings,
          heroImageUrl: publishedConfig?.heroImageUrl,
          heroVideoUrl: publishedConfig?.heroVideoUrl,
          heroSloganEn: publishedConfig?.heroSloganEn,
          heroSloganAr: publishedConfig?.heroSloganAr,
        },
        user.uid
      );
      await refreshPublicData(true);
    } finally {
      setPublishingStudio(false);
    }
  }, [
    isOwner,
    user,
    sanctuaryMode,
    palettesByMode,
    surface,
    motionConfig,
    publishedConfig,
    downloadButtonSettings,
    refreshPublicData,
  ]);

  const activeApplications = useMemo(() => {
    const validCloudApps = cloudApplications.filter(
      (item) =>
        !LEGACY_EXPERIMENTAL_IDS.has(item.id) &&
        !LEGACY_EXPERIMENTAL_IDS.has(item.slug)
    );

    if (validCloudApps.length === 0) {
      return APPLICATIONS_CATALOG;
    }

    const cloudByKey = new Map<string, ApplicationItem>();
    for (const item of validCloudApps) {
      cloudByKey.set(item.slug, item);
      cloudByKey.set(item.id, item);
    }

    const mergedBase = APPLICATIONS_CATALOG.map((baseItem) => {
      const cloudMatch = cloudByKey.get(baseItem.slug) ?? cloudByKey.get(baseItem.id);
      if (!cloudMatch) return baseItem;
      const cloudDownload = cloudMatch.downloadUrl?.trim() || '';
      const isKnownBrokenLegacyUrl =
        cloudDownload.includes('/uploads/%D8%A2%D9%84%D8%A9') ||
        cloudDownload.includes('/uploads/آلة حاسبة حديثة1.apk') ||
        cloudDownload.includes('vercel-blob-valid-until=');
      const resolvedDownloadUrl =
        cloudDownload && !isKnownBrokenLegacyUrl ? cloudDownload : baseItem.downloadUrl;
      let resolvedStatus = cloudMatch.status || baseItem.status;
      let resolvedFeatured = cloudMatch.featured !== undefined ? cloudMatch.featured : baseItem.featured;
      if (baseItem.id === 'letter-challenge' || baseItem.slug === 'letter-challenge') {
        resolvedStatus = 'in_development';
        resolvedFeatured = false;
      }
      if (baseItem.id === 'flash' || baseItem.slug === 'flash') {
        resolvedStatus = 'published';
        resolvedFeatured = true;
      }
      return {
        ...baseItem,
        ...cloudMatch,
        status: resolvedStatus,
        featured: resolvedFeatured,
        downloadUrl: resolvedDownloadUrl,
        imageUrl: cloudMatch.imageUrl || baseItem.imageUrl,
        imageAlt: cloudMatch.imageAlt || baseItem.imageAlt,
        installLabel: resolvedDownloadUrl
          ? cloudMatch.installLabel || baseItem.installLabel
          : baseItem.installLabel || cloudMatch.installLabel,
        implementedCapabilities:
          cloudMatch.implementedCapabilities || baseItem.implementedCapabilities,
        plannedCapabilities:
          cloudMatch.plannedCapabilities || baseItem.plannedCapabilities,
        visualPresentationType:
          cloudMatch.visualPresentationType || baseItem.visualPresentationType,
        brandSignature: cloudMatch.brandSignature || baseItem.brandSignature,
      };
    });

    const knownKeys = new Set(APPLICATIONS_CATALOG.flatMap((a) => [a.id, a.slug]));
    const customCloudApps = validCloudApps.filter(
      (c) => !knownKeys.has(c.id) && !knownKeys.has(c.slug)
    );

    return [...mergedBase, ...customCloudApps];
  }, [cloudApplications]);

  const activePageApp = useMemo(() => {
    if (!activeAppSlug) return null;
    return (
      activeApplications.find(
        (item) => item.slug === activeAppSlug || item.id === activeAppSlug
      ) ?? null
    );
  }, [activeApplications, activeAppSlug]);

  // Dynamically sync per-route title, description, canonical URL, OpenGraph, and JSON-LD schema
  useEffect(() => {
    if (currentRoute === 'wird') return;

    const canonicalUrl = resolveCanonicalUrl({
      route: currentRoute,
      appSlug: activePageApp?.slug ?? activeAppSlug,
      wirdSubRoute,
    });

    if ((currentRoute === 'app' || currentRoute === 'download') && activePageApp) {
      const appName = lang === 'ar' ? activePageApp.name.ar : activePageApp.name.en;
      const appTitle =
        currentRoute === 'download'
          ? lang === 'ar'
            ? `تحميل ${appName} — تطبيقات العائلة | Family Apps`
            : `Download ${appName} — Family Apps`
          : lang === 'ar'
          ? `${appName} — تطبيقات العائلة | Family Apps`
          : `${appName} — Family Apps`;
      const appDesc =
        lang === 'ar' ? activePageApp.description.ar : activePageApp.description.en;

      applyRouteSeoMeta({
        title: appTitle,
        description: appDesc,
        canonicalUrl,
        imageUrl: activePageApp.imageUrl || DEFAULT_OG_IMAGE,
        schema: buildAppPageSchema(activePageApp, lang, canonicalUrl),
      });
      return;
    }

    const routeDefaults: Record<string, { titleAr: string; titleEn: string; descAr: string; descEn: string }> = {
      about: {
        titleAr: 'عن منظومة تطبيقات العائلة | Family Apps',
        titleEn: 'About Family Apps Ecosystem',
        descAr: 'تعرّف على منظومة تطبيقات العائلة Family Apps، رؤيتها ومعاييرها في بناء تطبيقات عربية وعالمية موثوقة.',
        descEn: 'Learn about the Family Apps independent software platform, founding principles, and quality standards.',
      },
      privacy: {
        titleAr: 'سياسة الخصوصية — تطبيقات العائلة | Family Apps',
        titleEn: 'Privacy Policy — Family Apps',
        descAr: 'سياسة الخصوصية وحماية البيانات الرسمية لمنظومة تطبيقات العائلة Family Apps.',
        descEn: 'Official Privacy and Data Protection Policy for Family Apps.',
      },
      terms: {
        titleAr: 'شروط الاستخدام — تطبيقات العائلة | Family Apps',
        titleEn: 'Terms of Use — Family Apps',
        descAr: 'شروط الاستخدام الرسمية لمنظومة تطبيقات العائلة Family Apps ومنتجاتها.',
        descEn: 'Official Terms of Use governing Family Apps platform and applications.',
      },
      compare: {
        titleAr: 'مقارنة التطبيقات — تطبيقات العائلة | Family Apps',
        titleEn: 'Compare Products — Family Apps',
        descAr: 'مقارنة شاملة بين تطبيق وِرد وتطبيق العائلة وأدوات منظومة Family Apps.',
        descEn: 'Compare Family Apps products side by side across capabilities, stages, and platforms.',
      },
    };

    const routeMeta = routeDefaults[currentRoute];
    if (routeMeta) {
      applyRouteSeoMeta({
        title: lang === 'ar' ? routeMeta.titleAr : routeMeta.titleEn,
        description: lang === 'ar' ? routeMeta.descAr : routeMeta.descEn,
        canonicalUrl,
        imageUrl: DEFAULT_OG_IMAGE,
        schema: null,
      });
      return;
    }

    const defaultTitle =
      lang === 'ar'
        ? 'Family Apps | تطبيقات العائلة — المنصة الرسمية وتطبيق وِرد'
        : 'Family Apps — Official Ecosystem & WIRD Companion';
    const defaultDesc =
      lang === 'ar'
        ? 'الموقع الرسمي لمنظومة تطبيقات العائلة Family Apps: تضم تطبيق وِرد (القرآن الكريم، مواقيت الصلاة، الأذان، القبلة والأذكار) وتطبيق العائلة وتطبيقات الإنتاجية والتعليم لنظام أندرويد.'
        : 'Official Family Apps ecosystem featuring WIRD (Quran, Prayer Times, Adhan, Qibla, Adhkar), Family App, productivity, and educational apps for Android.';

    const nextTitle = pickBilingualOverride(
      lang,
      siteOverrides?.brand.seoTitleEn,
      siteOverrides?.brand.seoTitleAr,
      defaultTitle
    );
    const nextDesc = pickBilingualOverride(
      lang,
      siteOverrides?.brand.seoDescriptionEn,
      siteOverrides?.brand.seoDescriptionAr,
      defaultDesc
    );

    applyRouteSeoMeta({
      title: nextTitle,
      description: nextDesc,
      canonicalUrl,
      imageUrl: DEFAULT_OG_IMAGE,
      schema: null,
    });
  }, [activeAppSlug, activePageApp, currentRoute, lang, siteOverrides, wirdSubRoute]);

  const handleSelectCategoryFromAtlas = (category: AppCategory) => {
    setSelectedCategory(category);
    setSelectedStatus('all');
    const target = document.getElementById('applications');
    if (target) {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleNavigateWird = useCallback(
    (sub: WirdSubRoute) => {
      const targetSub = sub === 'not-found' ? 'home' : sub;
      setActiveAppSlug('wird');
      setCurrentRoute('wird');
      setWirdSubRoute(targetSub);
      try {
        window.history.pushState({}, '', WIRD_ROUTES[targetSub]);
      } catch {
        // Ignore restricted history API
      }
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      void trackDailyEngagement('appView', { lang });
    },
    [lang, reducedMotion]
  );

  const handleInspectApp = useCallback(
    (app: ApplicationItem) => {
      if (app.slug === 'wird' || app.id === 'wird') {
        handleNavigateWird('home');
        return;
      }
      setActiveAppSlug(app.slug);
      setCurrentRoute('app');
      try {
        window.history.pushState({}, '', `?app=${encodeURIComponent(app.slug)}`);
      } catch {
        // Ignore restricted history API
      }
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      void trackDailyEngagement('appView', { lang });
    },
    [handleNavigateWird, lang, reducedMotion]
  );

  const handleCloseAppPage = useCallback(() => {
    setActiveAppSlug(null);
    setCurrentRoute('home');
    try {
      window.history.pushState({}, '', import.meta.env.BASE_URL || '/');
    } catch {
      // Ignore restricted history API
    }
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        const target = document.getElementById('applications');
        if (target) {
          target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        }
      }, 60);
    });
  }, [reducedMotion]);

  const handleLaunchTheater = useCallback(
    (app: ApplicationItem, mode: 'theater' | 'exhibition' = 'theater') => {
      setActiveAppSlug(app.slug);
      setCurrentRoute(mode);
      window.location.hash =
        mode === 'exhibition'
          ? `#/exhibition/${encodeURIComponent(app.slug)}`
          : `#/theater/${encodeURIComponent(app.slug)}`;
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      void trackDailyEngagement('appView', { lang });
    },
    [lang, reducedMotion]
  );

  const handleOpenUniversePage = useCallback(() => {
    setActiveAppSlug(null);
    setCurrentRoute('universe');
    window.location.hash = '#/universe';
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion]);

  const handleOpenComparePage = useCallback(() => {
    setActiveAppSlug(null);
    setCurrentRoute('compare');
    window.location.hash = '#/compare';
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion]);

  const handleNavigateSection = useCallback(
    (href: string) => {
      if (href === '/wird' || href === '/wird/') {
        handleNavigateWird('home');
        return;
      }
      if (href === '/wird/screenshots') {
        handleNavigateWird('screenshots');
        return;
      }
      if (href === '/wird/features') {
        handleNavigateWird('features');
        return;
      }
      if (href === '#/universe' || href === '#universe') {
        handleOpenUniversePage();
        return;
      }
      if (href === '#/compare') {
        handleOpenComparePage();
        return;
      }
      if (href === '#/exhibition') {
        const featured =
          activeApplications.find((a) => a.featured) ?? activeApplications[0];
        if (featured) handleLaunchTheater(featured, 'exhibition');
        return;
      }
      if (href === '#/download' || href === '#download') {
        setCurrentRoute('download');
        window.location.hash = '#/download';
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        return;
      }
      if (href === '#/about' || href === '#about') {
        setCurrentRoute('about');
        window.location.hash = '#/about';
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        return;
      }
      if (href === '#/privacy' || href === '#privacy') {
        setCurrentRoute('privacy');
        window.location.hash = '#/privacy';
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        return;
      }
      if (href === '#/terms' || href === '#terms') {
        setCurrentRoute('terms');
        window.location.hash = '#/terms';
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        return;
      }

      const targetId = href.replace(/^#/, '');
      const scrollToTarget = () => {
        if (!targetId || targetId === 'top') {
          window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
          return;
        }
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        }
      };

      if (currentRoute !== 'home' || activeAppSlug) {
        setCurrentRoute('home');
        setActiveAppSlug(null);
        try {
          window.history.pushState({}, '', import.meta.env.BASE_URL || '/');
        } catch {
          // Ignore restricted history API
        }
        window.requestAnimationFrame(() => {
          window.setTimeout(scrollToTarget, 60);
        });
      } else {
        scrollToTarget();
      }
    },
    [
      activeAppSlug,
      activeApplications,
      currentRoute,
      handleLaunchTheater,
      handleOpenComparePage,
      handleOpenUniversePage,
      reducedMotion,
    ]
  );

  const activeAnnouncement = publishedConfig?.announcementEnabled
    ? {
        enabled: true,
        text:
          lang === 'ar'
            ? publishedConfig.announcementAr || publishedConfig.announcementEn
            : publishedConfig.announcementEn || publishedConfig.announcementAr,
      }
    : undefined;

  const activeSponsorship = publishedConfig?.sponsorshipEnabled
    ? {
        enabled: true,
        label:
          lang === 'ar'
            ? publishedConfig.sponsorshipLabelAr || publishedConfig.sponsorshipLabelEn
            : publishedConfig.sponsorshipLabelEn || publishedConfig.sponsorshipLabelAr,
        partnerName: publishedConfig.sponsorshipPartnerName,
        partnerUrl: publishedConfig.sponsorshipPartnerUrl,
      }
    : undefined;

  const orderedHomepageSections = useMemo(
    () => normalizeSectionOrder(siteOverrides?.sectionOrder),
    [siteOverrides?.sectionOrder]
  );
  const hiddenSectionsSet = useMemo(
    () => new Set(siteOverrides?.hiddenSections ?? []),
    [siteOverrides?.hiddenSections]
  );
  const customBlocks = siteOverrides?.customBlocks ?? [];

  // Render Private Owner Login Gate when portal link opened without verified owner auth
  if (portalOpen && !isOwner) {
    return (
      <SiteLiveContentProvider overrides={siteOverrides}>
        <FramerMotionConfig reducedMotion="user">
          <OwnerLoginGate
            lang={lang}
            onToggleLanguage={toggleLanguage}
            authReady={authReady}
            user={user}
            onBackToSite={exitOwnerPortal}
          />
        </FramerMotionConfig>
      </SiteLiveContentProvider>
    );
  }

  // Render Complete Owner Administration Dashboard when verified owner is in portal
  if (portalOpen && isOwner && user) {
    return (
      <SiteLiveContentProvider overrides={siteOverrides}>
        <FramerMotionConfig reducedMotion="user">
          <OwnerDashboard
            lang={lang}
            onToggleLanguage={toggleLanguage}
            user={user}
            sanctuaryMode={sanctuaryMode}
            dayPalette={palettesByMode.day}
            nightPalette={palettesByMode.night}
            surface={surface}
            motionConfig={motionConfig}
            publishedConfig={publishedConfig}
            cloudApplications={cloudApplications}
            siteOverrides={siteOverrides}
            initialTab={initialOwnerTab}
            downloadSettings={downloadButtonSettings}
            onUpdateDownloadSettings={setDownloadButtonSettings}
            onRefreshPublicData={() => refreshPublicData(true)}
            onOpenVisualStudioOnSite={() => {
              exitOwnerPortal();
              setStudioOpen(true);
            }}
            onOpenLiveEditOnSite={() => {
              setActiveAppSlug(null);
              setCurrentRoute('home');
              setWirdSubRoute('home');
              exitOwnerPortal();
              setLiveEditMode(true);
              window.requestAnimationFrame(() => {
                window.scrollTo({ top: 0, behavior: 'auto' });
              });
            }}
            onViewPublicSite={exitOwnerPortal}
            onApplyCloudProfile={handleApplyProfile}
          />
        </FramerMotionConfig>
      </SiteLiveContentProvider>
    );
  }

  // Render Independent Upper Floor: WIRD | وِرد Official Digital Headquarters
  if (currentRoute === 'wird') {
    const wirdApp =
      activeApplications.find((a) => a.slug === 'wird' || a.id === 'wird') ?? null;
    return (
      <SiteLiveContentProvider overrides={siteOverrides}>
        <FramerMotionConfig reducedMotion="user">
          <WirdHqShell
            subRoute={wirdSubRoute}
            lang={lang}
            sanctuaryMode={sanctuaryMode}
            wirdUpdate={wirdUpdate}
            wirdApp={wirdApp}
            reducedMotion={reducedMotion}
            onToggleLanguage={toggleLanguage}
            onToggleSanctuary={toggleSanctuary}
            onNavigate={handleNavigateWird}
            onBackToFamilyApps={() => {
              setActiveAppSlug(null);
              setCurrentRoute('home');
              setWirdSubRoute('home');
              try {
                window.history.pushState({}, '', import.meta.env.BASE_URL || '/');
              } catch {
                // Ignore restricted history API
              }
              window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
            }}
          />
          <OfflineIndicator lang={lang} />
        </FramerMotionConfig>
      </SiteLiveContentProvider>
    );
  }

  return (
    <SiteLiveContentProvider overrides={siteOverrides}>
    <FramerMotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[var(--fa-bg)] text-[var(--fa-text)] transition-colors duration-300">
        {/* Top Scroll Progress Ribbon */}
        {!reducedMotion && motionConfig.progressRibbonEnabled && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress, transformOrigin: lang === 'ar' ? '100%' : '0%' }}
            className="fixed top-0 inset-x-0 z-50 h-[3px] bg-[var(--fa-accent)]"
          />
        )}

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-50 focus:rounded-lg focus:bg-[var(--fa-primary)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--fa-on-primary)]"
        >
          {lang === 'ar' ? 'تخطي إلى المحتوى الرئيسي' : 'Skip to main content'}
        </a>

        <TopNav
          lang={lang}
          onToggleLanguage={toggleLanguage}
          sanctuaryMode={sanctuaryMode}
          onToggleSanctuary={toggleSanctuary}
          animateLogo={motionConfig.emblemMotionEnabled}
          onNavigateSection={handleNavigateSection}
        />

        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          <AnimatePresence mode="wait">
            {currentRoute === 'download' ? (
              <motion.div
                key="download-portal"
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <DownloadPortal
                  app={activePageApp}
                  allApplications={activeApplications}
                  lang={lang}
                  sanctuaryMode={sanctuaryMode}
                  downloadSettings={downloadButtonSettings}
                  onSelectApp={(sel) => {
                    setActiveAppSlug(sel.slug);
                    window.location.hash = `#/download/${sel.slug}`;
                  }}
                  onBackToHome={() => {
                    setCurrentRoute('home');
                    setActiveAppSlug(null);
                    window.location.hash = '';
                  }}
                  onOpenPrivacy={() => {
                    setCurrentRoute('privacy');
                    window.location.hash = '#/privacy';
                  }}
                  onOpenTerms={() => {
                    setCurrentRoute('terms');
                    window.location.hash = '#/terms';
                  }}
                />
              </motion.div>
            ) : currentRoute === 'about' ? (
              <motion.div
                key="about-ecosystem-page"
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <AboutEcosystemPage
                  lang={lang}
                  motionConfig={motionConfig}
                  reducedMotion={reducedMotion}
                  onBackToHome={() => {
                    setCurrentRoute('home');
                    window.location.hash = '';
                  }}
                  onOpenPrivacy={() => {
                    setCurrentRoute('privacy');
                    window.location.hash = '#/privacy';
                  }}
                  onOpenTerms={() => {
                    setCurrentRoute('terms');
                    window.location.hash = '#/terms';
                  }}
                />
              </motion.div>
            ) : currentRoute === 'privacy' ? (
              <motion.div
                key="privacy-security-page"
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <PrivacySecurityPage
                  lang={lang}
                  onBackToHome={() => {
                    setCurrentRoute('home');
                    window.location.hash = '';
                  }}
                  onOpenTerms={() => {
                    setCurrentRoute('terms');
                    window.location.hash = '#/terms';
                  }}
                  onOpenAbout={() => {
                    setCurrentRoute('about');
                    window.location.hash = '#/about';
                  }}
                  onOpenConsent={() => setConsentBannerOpen(true)}
                />
              </motion.div>
            ) : currentRoute === 'terms' ? (
              <motion.div
                key="terms-of-service-page"
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <TermsOfServicePage
                  lang={lang}
                  onBackToHome={() => {
                    setCurrentRoute('home');
                    window.location.hash = '';
                  }}
                  onOpenPrivacy={() => {
                    setCurrentRoute('privacy');
                    window.location.hash = '#/privacy';
                  }}
                  onOpenAbout={() => {
                    setCurrentRoute('about');
                    window.location.hash = '#/about';
                  }}
                  onOpenConsent={() => setConsentBannerOpen(true)}
                />
              </motion.div>
            ) : currentRoute === 'universe' ? (
              <motion.div
                key="universe-fullpage"
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.24 }}
              >
                <FamilyUniverse
                  lang={lang}
                  sanctuaryMode={sanctuaryMode}
                  motionConfig={motionConfig}
                  reducedMotion={reducedMotion}
                  applications={activeApplications}
                  downloadSettings={downloadButtonSettings}
                  isFullPage
                  onExitFullUniverse={() => {
                    setCurrentRoute('home');
                    window.location.hash = '';
                  }}
                  onInspectApp={handleInspectApp}
                  onLaunchTheater={(app) => handleLaunchTheater(app, 'theater')}
                  onOpenExhibition={(app) => {
                    const target = app ?? activeApplications.find((a) => a.featured) ?? activeApplications[0];
                    if (target) handleLaunchTheater(target, 'exhibition');
                  }}
                  onOpenComparison={handleOpenComparePage}
                  onNavigateToDownload={(app) => {
                    setActiveAppSlug(app.slug);
                    setCurrentRoute('download');
                    window.location.hash = `#/download/${app.slug}`;
                  }}
                />
              </motion.div>
            ) : currentRoute === 'theater' || currentRoute === 'exhibition' ? (
              <motion.div
                key={`theater-${currentRoute}-${activePageApp?.id ?? 'first'}`}
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.24 }}
              >
                <ProductLaunchTheater
                  app={
                    activePageApp ??
                    activeApplications.find((a) => a.featured) ??
                    activeApplications[0]
                  }
                  allApplications={activeApplications}
                  lang={lang}
                  sanctuaryMode={sanctuaryMode}
                  motionConfig={motionConfig}
                  reducedMotion={reducedMotion}
                  downloadSettings={downloadButtonSettings}
                  mode={currentRoute === 'exhibition' ? 'exhibition' : 'theater'}
                  onChangeMode={(nextMode) => {
                    const target =
                      activePageApp ??
                      activeApplications.find((a) => a.featured) ??
                      activeApplications[0];
                    if (target) handleLaunchTheater(target, nextMode);
                  }}
                  onSelectApp={(sel) =>
                    handleLaunchTheater(
                      sel,
                      currentRoute === 'exhibition' ? 'exhibition' : 'theater'
                    )
                  }
                  onExit={() => {
                    setCurrentRoute('home');
                    setActiveAppSlug(null);
                    window.location.hash = '';
                  }}
                  onOpenFullPage={handleInspectApp}
                  onOpenComparison={handleOpenComparePage}
                  onNavigateToDownload={(app) => {
                    setActiveAppSlug(app.slug);
                    setCurrentRoute('download');
                    window.location.hash = `#/download/${app.slug}`;
                  }}
                />
              </motion.div>
            ) : currentRoute === 'compare' ? (
              <motion.div
                key="compare-fullpage"
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
              >
                <ProductComparison
                  lang={lang}
                  applications={activeApplications}
                  onInspectApp={handleInspectApp}
                  onLaunchTheater={(app) => handleLaunchTheater(app, 'theater')}
                  isStandalonePage
                  onBackHome={() => {
                    setCurrentRoute('home');
                    window.location.hash = '';
                  }}
                />
              </motion.div>
            ) : (currentRoute === 'app' || activePageApp) && activePageApp ? (
              <motion.div
                key={`app-page-${activePageApp.id}`}
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <ApplicationPage
                  app={activePageApp}
                  allApplications={activeApplications}
                  lang={lang}
                  sanctuaryMode={sanctuaryMode}
                  motionConfig={motionConfig}
                  replaySeed={replaySeed}
                  reducedMotion={reducedMotion}
                  downloadSettings={downloadButtonSettings}
                  releaseUpdate={
                    activePageApp.slug === 'wird' || activePageApp.id === 'wird'
                      ? wirdUpdate
                      : null
                  }
                  onSelectApp={handleInspectApp}
                  onBackToCatalog={handleCloseAppPage}
                  onEnterLaunchTheater={(app) => handleLaunchTheater(app, 'theater')}
                  onNavigateToDownload={(app) => {
                    setActiveAppSlug(app.slug);
                    setCurrentRoute('download');
                    window.location.hash = `#/download/${app.slug}`;
                  }}
                />
              </motion.div>
            ) : (
              <motion.div
                key="homepage-flow"
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.24 }}
              >
                {orderedHomepageSections.map((sectionId, idx) => {
                  const isHidden = sectionId !== 'hero' && hiddenSectionsSet.has(sectionId);
                  if (isHidden && !(isOwner && liveEditMode)) {
                    return null;
                  }

                  let sectionNode: React.ReactNode = null;
                  switch (sectionId) {
                    case 'hero':
                      sectionNode = (
                        <>
                          <HeroCanvas
                            lang={lang}
                            sanctuaryMode={sanctuaryMode}
                            onToggleSanctuary={toggleSanctuary}
                            onOpenStudio={() => setStudioOpen(true)}
                            isOwner={isOwner}
                            announcement={activeAnnouncement}
                            heroMedia={{
                              imageUrl: publishedConfig?.heroImageUrl,
                              videoUrl: publishedConfig?.heroVideoUrl,
                              slogan:
                                lang === 'ar'
                                  ? publishedConfig?.heroSloganAr || publishedConfig?.heroSloganEn
                                  : publishedConfig?.heroSloganEn || publishedConfig?.heroSloganAr,
                            }}
                            motionConfig={motionConfig}
                            replaySeed={replaySeed}
                            reducedMotion={reducedMotion}
                            applications={activeApplications}
                            onInspectApp={handleInspectApp}
                            onOpenSpotlight={() => setSpotlightOpen(true)}
                            onNavigateSection={handleNavigateSection}
                          />
                          <CustomBlocksSection
                            lang={lang}
                            blocks={customBlocks}
                            placementFilter="top"
                            onNavigateSection={handleNavigateSection}
                          />
                        </>
                      );
                      break;
                    case 'promotions':
                      sectionNode = (
                        <PromotionsShowcaseBoard
                          lang={lang}
                          promotions={promotions}
                          applications={activeApplications}
                          reducedMotion={reducedMotion}
                          onInspectApp={handleInspectApp}
                          onNavigateSection={handleNavigateSection}
                        />
                      );
                      break;
                    case 'universe':
                      sectionNode = (
                        <FamilyUniverse
                          lang={lang}
                          sanctuaryMode={sanctuaryMode}
                          motionConfig={motionConfig}
                          reducedMotion={reducedMotion}
                          applications={activeApplications}
                          downloadSettings={downloadButtonSettings}
                          onExpandUniverse={handleOpenUniversePage}
                          onInspectApp={handleInspectApp}
                          onLaunchTheater={(app) => handleLaunchTheater(app, 'theater')}
                          onOpenExhibition={(app) => {
                            const target =
                              app ?? activeApplications.find((a) => a.featured) ?? activeApplications[0];
                            if (target) handleLaunchTheater(target, 'exhibition');
                          }}
                          onOpenComparison={() => handleNavigateSection('#compare')}
                          onNavigateToDownload={(app) => {
                            setActiveAppSlug(app.slug);
                            setCurrentRoute('download');
                            window.location.hash = `#/download/${app.slug}`;
                          }}
                          onFilterCatalogCategory={handleSelectCategoryFromAtlas}
                        />
                      );
                      break;
                    case 'catalog':
                      sectionNode = (
                        <ApplicationShowcase
                          lang={lang}
                          sanctuaryMode={sanctuaryMode}
                          motionConfig={motionConfig}
                          replaySeed={replaySeed}
                          reducedMotion={reducedMotion}
                          applications={activeApplications}
                          selectedCategory={selectedCategory}
                          selectedStatus={selectedStatus}
                          searchQuery={searchQuery}
                          onCategoryChange={setSelectedCategory}
                          onStatusChange={setSelectedStatus}
                          onSearchChange={setSearchQuery}
                          onInspectApp={handleInspectApp}
                          onLaunchTheater={(app) => handleLaunchTheater(app, 'theater')}
                          onOpenComparison={() => handleNavigateSection('#compare')}
                          onNavigateToDownload={(app) => {
                            setActiveAppSlug(app.slug);
                            setCurrentRoute('download');
                            window.location.hash = `#/download/${app.slug}`;
                          }}
                          downloadSettings={downloadButtonSettings}
                          onNavigateSection={handleNavigateSection}
                        />
                      );
                      break;
                    case 'compare':
                      sectionNode = (
                        <ProductComparison
                          lang={lang}
                          applications={activeApplications}
                          onInspectApp={handleInspectApp}
                          onLaunchTheater={(app) => handleLaunchTheater(app, 'theater')}
                        />
                      );
                      break;
                    case 'matchmaker':
                      sectionNode = (
                        <EcosystemMatchmaker
                          lang={lang}
                          applications={activeApplications}
                          onInspectApp={handleInspectApp}
                          onLaunchTheater={(app) => handleLaunchTheater(app, 'theater')}
                          onNavigateToDownload={(app) => {
                            setActiveAppSlug(app.slug);
                            setCurrentRoute('download');
                            window.location.hash = `#/download/${app.slug}`;
                            window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
                          }}
                        />
                      );
                      break;
                    case 'features':
                      sectionNode = (
                        <EcosystemFeaturesGrid
                          lang={lang}
                          onOpenDownload={() => {
                            const target = activeApplications[0];
                            if (target) {
                              setActiveAppSlug(target.slug);
                              setCurrentRoute('download');
                              window.location.hash = `#/download/${target.slug}`;
                              window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
                            }
                          }}
                          onOpenPrivacy={() => handleNavigateSection('#/privacy')}
                          onOpenTerms={() => handleNavigateSection('#/terms')}
                          onOpenAbout={() => handleNavigateSection('#/about')}
                          onOpenContact={() => handleNavigateSection('#contact')}
                        />
                      );
                      break;
                    case 'roadmap':
                      sectionNode = <EcosystemRoadmap lang={lang} />;
                      break;
                    case 'ecosystem':
                      sectionNode = (
                        <EcosystemSection
                          lang={lang}
                          motionConfig={motionConfig}
                          replaySeed={replaySeed}
                          reducedMotion={reducedMotion}
                          sponsorship={activeSponsorship}
                          showPhilosophy
                          showContact={false}
                        />
                      );
                      break;
                    case 'contact':
                      sectionNode = (
                        <EcosystemSection
                          lang={lang}
                          motionConfig={motionConfig}
                          replaySeed={replaySeed}
                          reducedMotion={reducedMotion}
                          sponsorship={activeSponsorship}
                          showPhilosophy={false}
                          showContact
                        />
                      );
                      break;
                    case 'custom_blocks':
                      sectionNode = (
                        <CustomBlocksSection
                          lang={lang}
                          blocks={customBlocks}
                          placementFilter="middle"
                          onNavigateSection={handleNavigateSection}
                        />
                      );
                      break;
                  }

                  if (isOwner && user && liveEditMode) {
                    return (
                      <SectionLiveEditWrapper
                        key={sectionId}
                        sectionId={sectionId}
                        lang={lang}
                        active
                        index={idx}
                        total={orderedHomepageSections.length}
                        isHidden={isHidden}
                        overrides={siteOverrides}
                        ownerUid={user.uid}
                        onEditTexts={(sec) => setEditingLiveSection(sec)}
                        onOverridesUpdated={(next) => setSiteOverrides(next)}
                      >
                        {sectionNode}
                      </SectionLiveEditWrapper>
                    );
                  }

                  return <Fragment key={sectionId}>{sectionNode}</Fragment>;
                })}

                <CustomBlocksSection
                  lang={lang}
                  blocks={customBlocks}
                  placementFilter="bottom"
                  onNavigateSection={handleNavigateSection}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Dedicated public advertisement placement (strictly consent-gated) */}
          <SponsoredAdSlot
            lang={lang}
            consentStatus={consentStatus}
            onOpenConsent={() => setConsentBannerOpen(true)}
          />
        </main>

        <Footer
          lang={lang}
          sanctuaryMode={sanctuaryMode}
          onToggleLanguage={toggleLanguage}
          onToggleSanctuary={toggleSanctuary}
          onOpenStudio={() => setStudioOpen(true)}
          isOwner={isOwner}
          onOpenLegal={setActiveLegal}
          onOpenConsent={() => setConsentBannerOpen(true)}
          onNavigateSection={handleNavigateSection}
        />

        {/* Owner-Only Floating Live Quick Bar & Inline Text Editor (Invisible to visitors) */}
        {isOwner && user && (
          <OwnerLiveQuickBar
            lang={lang}
            ownerUid={user.uid}
            overrides={siteOverrides}
            liveEditMode={liveEditMode}
            editingSection={editingLiveSection}
            onToggleLiveEditMode={() => setLiveEditMode((v) => !v)}
            onCloseEditingSection={() => setEditingLiveSection(null)}
            onOpenFullSiteEditor={() => openOwnerPortal('site_editor')}
            onOpenStudio={() => setStudioOpen(true)}
            onOverridesSaved={(next) => setSiteOverrides(next)}
          />
        )}

        {/* Color, Motion & Live Publishing Studio — hidden completely unless verified owner */}
        <ThemeMotionStudio
          lang={lang}
          isOpen={studioOpen}
          onOpenChange={setStudioOpen}
          sanctuaryMode={sanctuaryMode}
          onSetSanctuaryMode={setSanctuaryMode}
          palette={activePalette}
          onChangePalette={handleChangePalette}
          surface={surface}
          onChangeSurface={setSurface}
          motionConfig={motionConfig}
          onChangeMotion={setMotionConfig}
          derivedVars={derivedVars}
          savedProfiles={savedProfiles}
          onSaveProfile={handleSaveProfile}
          onApplyProfile={handleApplyProfile}
          onDeleteProfile={handleDeleteProfile}
          onApplyPreset={handleApplyPreset}
          onReplayAnimations={() => setReplaySeed((s) => s + 1)}
          onResetAll={handleResetAll}
          reducedMotion={reducedMotion}
          isOwner={isOwner}
          publishingToSite={publishingStudio}
          onPublishToVisitors={handlePublishDesignFromStudio}
          onOpenOwnerConsole={() => openOwnerPortal('home')}
        />

        <LegalModal
          topic={activeLegal}
          lang={lang}
          sanctuaryMode={sanctuaryMode}
          onClose={() => setActiveLegal(null)}
        />

        <CommandSpotlight
          isOpen={spotlightOpen}
          onClose={() => setSpotlightOpen(false)}
          lang={lang}
          sanctuaryMode={sanctuaryMode}
          applications={activeApplications}
          onToggleLanguage={toggleLanguage}
          onToggleSanctuary={toggleSanctuary}
          onInspectApp={handleInspectApp}
          onLaunchTheater={(app) => handleLaunchTheater(app, 'theater')}
          onNavigateToDownload={(app) => {
            setActiveAppSlug(app.slug);
            setCurrentRoute('download');
            window.location.hash = `#/download/${app.slug}`;
            window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
          }}
          onNavigateRoute={(route) => {
            if (route === 'compare') handleOpenComparePage();
            else handleNavigateSection(`#/${route}`);
          }}
        />
        <OfflineIndicator lang={lang} />

        <ConsentBanner
          lang={lang}
          visible={consentStatus === 'unset' || consentBannerOpen}
          currentStatus={consentStatus}
          canClose={consentStatus !== 'unset'}
          onAccept={() => handleLegalConsent('accepted')}
          onDecline={() => handleLegalConsent('declined')}
          onClose={() => setConsentBannerOpen(false)}
          onOpenPrivacy={() => {
            setConsentBannerOpen(false);
            setCurrentRoute('privacy');
            window.location.hash = '#/privacy';
            window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
          }}
          onOpenTerms={() => {
            setConsentBannerOpen(false);
            setCurrentRoute('terms');
            window.location.hash = '#/terms';
            window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
          }}
        />
      </div>
    </FramerMotionConfig>
    </SiteLiveContentProvider>
  );
}
