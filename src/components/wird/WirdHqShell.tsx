import { useEffect } from 'react';
import type { ApplicationItem, Language } from '../../types/ecosystem';
import type { WirdUpdateManifest } from '../../utils/wirdUpdate';
import { WIRD_SEO_META, type WirdSubRoute } from '../../data/wirdHqData';
import {
  applyRouteSeoMeta,
  buildWirdRouteSchema,
  resolveCanonicalUrl,
  WIRD_OG_IMAGE,
} from '../../utils/seoMeta';
import { WirdLayout } from './WirdLayout';
import { WirdHomePage } from './WirdHomePage';
import {
  WirdDownloadPage,
  WirdFeaturesPage,
  WirdNotFoundPage,
  WirdPlusPage,
  WirdPrivacyPage,
  WirdScreenshotsPage,
  WirdUpdatesPage,
} from './WirdSecondaryPages';
import {
  WirdRatingPage,
  WirdReviewsPage,
  WirdSupportPage,
} from './WirdInteractivePages';

export function WirdHqShell({
  subRoute,
  lang,
  sanctuaryMode,
  wirdUpdate,
  wirdApp,
  reducedMotion,
  onToggleLanguage,
  onToggleSanctuary,
  onNavigate,
  onBackToFamilyApps,
}: {
  subRoute: WirdSubRoute;
  lang: Language;
  sanctuaryMode: boolean;
  wirdUpdate: WirdUpdateManifest;
  wirdApp: ApplicationItem | null;
  reducedMotion: boolean;
  onToggleLanguage: () => void;
  onToggleSanctuary: () => void;
  onNavigate: (route: WirdSubRoute) => void;
  onBackToFamilyApps: () => void;
}) {
  // Sync per-page SEO title, description, canonical URL, OpenGraph, and WIRD JSON-LD schema
  useEffect(() => {
    const meta = WIRD_SEO_META[subRoute];
    const title = lang === 'ar' ? meta.titleAr : meta.titleEn;
    const desc = lang === 'ar' ? meta.descAr : meta.descEn;
    const canonicalUrl = resolveCanonicalUrl({
      route: 'wird',
      wirdSubRoute: subRoute,
    });

    applyRouteSeoMeta({
      title,
      description: desc,
      canonicalUrl,
      imageUrl: WIRD_OG_IMAGE,
      schema: buildWirdRouteSchema(subRoute, lang, canonicalUrl),
    });
  }, [lang, subRoute]);

  const renderPage = () => {
    switch (subRoute) {
      case 'home':
        return (
          <WirdHomePage
            lang={lang}
            wirdUpdate={wirdUpdate}
            wirdApp={wirdApp}
            onNavigate={onNavigate}
            reducedMotion={reducedMotion}
          />
        );
      case 'features':
        return (
          <WirdFeaturesPage
            lang={lang}
            onNavigate={onNavigate}
            reducedMotion={reducedMotion}
          />
        );
      case 'screenshots':
        return (
          <WirdScreenshotsPage lang={lang} reducedMotion={reducedMotion} />
        );
      case 'rating':
        return (
          <WirdRatingPage
            lang={lang}
            onNavigate={onNavigate}
            reducedMotion={reducedMotion}
          />
        );
      case 'reviews':
        return (
          <WirdReviewsPage
            lang={lang}
            onNavigate={onNavigate}
            reducedMotion={reducedMotion}
          />
        );
      case 'updates':
        return (
          <WirdUpdatesPage
            lang={lang}
            wirdUpdate={wirdUpdate}
            onNavigate={onNavigate}
            reducedMotion={reducedMotion}
          />
        );
      case 'plus':
        return (
          <WirdPlusPage
            lang={lang}
            onNavigate={onNavigate}
            reducedMotion={reducedMotion}
          />
        );
      case 'support':
        return (
          <WirdSupportPage lang={lang} reducedMotion={reducedMotion} />
        );
      case 'download':
        return (
          <WirdDownloadPage
            lang={lang}
            wirdUpdate={wirdUpdate}
            wirdApp={wirdApp}
            onNavigate={onNavigate}
            reducedMotion={reducedMotion}
          />
        );
      case 'privacy':
        return (
          <WirdPrivacyPage
            lang={lang}
            onNavigate={onNavigate}
            reducedMotion={reducedMotion}
          />
        );
      default:
        return (
          <WirdNotFoundPage
            lang={lang}
            onNavigate={onNavigate}
            onBackToFamilyApps={onBackToFamilyApps}
          />
        );
    }
  };

  return (
    <WirdLayout
      activeRoute={subRoute}
      lang={lang}
      sanctuaryMode={sanctuaryMode}
      onToggleLanguage={onToggleLanguage}
      onToggleSanctuary={onToggleSanctuary}
      onNavigate={onNavigate}
      onBackToFamilyApps={onBackToFamilyApps}
      reducedMotion={reducedMotion}
    >
      {renderPage()}
    </WirdLayout>
  );
}
