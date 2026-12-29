import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Layers,
  Star,
} from 'lucide-react';
import type {
  ApplicationItem,
  DownloadButtonSettings,
  Language,
} from '../types/ecosystem';
import type { MotionConfig } from '../types/studio';
import type { AppReviewItem } from '../types/cms';
import { fetchAllReviews } from '../services/cmsService';
import { getCopy } from '../data/translations';
import { isSafeExternalUrl } from '../utils/validation';
import { AppArtwork } from './AppArtwork';
import { AppIcon } from './AppIcon';
import { AppMediaGallery } from './AppMediaGallery';
import { ProductTimelineReleases } from './ProductTimelineReleases';
import type { WirdUpdateManifest } from '../utils/wirdUpdate';
import { getAppBackground } from '../data/brandBackgrounds';
import { isFlagshipAppSlug } from '../data/flagshipAppsData';
import { FlagshipAppHq } from './FlagshipAppHq';

interface ApplicationPageProps {
  app: ApplicationItem;
  allApplications: ApplicationItem[];
  lang: Language;
  sanctuaryMode: boolean;
  motionConfig: MotionConfig;
  replaySeed: number;
  reducedMotion: boolean;
  downloadSettings?: DownloadButtonSettings;
  releaseUpdate?: WirdUpdateManifest | null;
  onSelectApp: (app: ApplicationItem) => void;
  onBackToCatalog: () => void;
  onNavigateToDownload?: (app: ApplicationItem) => void;
  onEnterLaunchTheater?: (app: ApplicationItem) => void;
}

export const ApplicationPage: React.FC<ApplicationPageProps> = ({
  app,
  allApplications,
  lang,
  sanctuaryMode,
  motionConfig,
  reducedMotion,
  releaseUpdate = null,
  onSelectApp,
  onBackToCatalog,
  onNavigateToDownload,
}) => {
  const t = getCopy(lang);
  const isRtl = lang === 'ar';

  const currentIdx = allApplications.findIndex((a) => a.id === app.id);
  const prevApp =
    allApplications.length > 1
      ? allApplications[(currentIdx - 1 + allApplications.length) % allApplications.length]
      : null;
  const nextApp =
    allApplications.length > 1
      ? allApplications[(currentIdx + 1) % allApplications.length]
      : null;
  const relatedApps = useMemo(
    () => allApplications.filter((a) => a.id !== app.id).slice(0, 3),
    [allApplications, app.id]
  );

  const [appReviews, setAppReviews] = useState<AppReviewItem[]>([]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [app.id, reducedMotion]);

  useEffect(() => {
    let active = true;
    void fetchAllReviews()
      .then((all) => {
        if (active) {
          setAppReviews(all.filter((r) => r.appId === app.id || r.appId === app.slug));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [app.id, app.slug]);

  const platformsText = app.platforms.map((p) => t.catalog.platformLabels[p]).join(' · ');
  const hasOfficialPackage = isSafeExternalUrl(app.downloadUrl);

  const handleInstallAction = () => {
    if (hasOfficialPackage && onNavigateToDownload) {
      onNavigateToDownload(app);
    }
  };

  const implementedList = app.implementedCapabilities?.[lang] ?? app.features[lang];
  const plannedList = app.plannedCapabilities?.[lang] ?? [];
  const hasPostOrMedia =
    Boolean(app.postContent?.[lang]?.trim()) ||
    Boolean(app.mediaImages && app.mediaImages.length > 0) ||
    Boolean(app.mediaVideos && app.mediaVideos.length > 0);

  const appBg = getAppBackground(app.slug);

  if (isFlagshipAppSlug(app.slug)) {
    return (
      <FlagshipAppHq
        app={app}
        slug={app.slug}
        allApplications={allApplications}
        lang={lang}
        sanctuaryMode={sanctuaryMode}
        reducedMotion={reducedMotion}
        appReviews={appReviews}
        onSelectApp={onSelectApp}
        onBackToCatalog={onBackToCatalog}
        onNavigateToDownload={onNavigateToDownload}
      />
    );
  }

  return (
    <motion.div
      key={app.id}
      data-testid="application-page"
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 / Math.max(0.4, motionConfig.speed), ease: [0.16, 1, 0.3, 1] }}
      className="bg-[var(--fa-bg)] text-[var(--fa-text)] transition-colors duration-300"
    >
      {/* Breadcrumb & Prev/Next Application Navigation Strip */}
      <div className="border-b border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/70">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            data-testid="app-page-back-btn"
            onClick={onBackToCatalog}
            className="inline-flex min-h-[44px] sm:min-h-[40px] self-start items-center gap-2 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] px-4 py-1.5 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            {isRtl ? <ArrowRight size={14} aria-hidden="true" /> : <ArrowLeft size={14} aria-hidden="true" />}
            <span>{t.appPage.backToCatalog}</span>
          </button>

          <div className="flex flex-nowrap overflow-x-auto no-scrollbar items-center gap-2 pb-0.5 sm:pb-0">
            {prevApp && (
              <button
                type="button"
                onClick={() => onSelectApp(prevApp)}
                className="inline-flex min-h-[40px] sm:min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer whitespace-nowrap shrink-0"
              >
                {isRtl ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
                <span>{prevApp.name[lang]}</span>
              </button>
            )}
            {nextApp && (
              <button
                type="button"
                onClick={() => onSelectApp(nextApp)}
                className="inline-flex min-h-[40px] sm:min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{nextApp.name[lang]}</span>
                {isRtl ? <ArrowLeft size={13} /> : <ArrowRight size={13} />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Dedicated Application Hero with Isolated App Background */}
      <section className="relative overflow-hidden border-b border-[var(--fa-border)] bg-[var(--fa-bg)]">
        <img
          src={appBg.src}
          alt=""
          aria-hidden="true"
          width={appBg.width}
          height={appBg.height}
          loading="eager"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-48 dark:opacity-32 select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 ltr:bg-gradient-to-r rtl:bg-gradient-to-l from-[var(--fa-bg)]/94 via-[var(--fa-bg)]/78 to-[var(--fa-bg)]/48"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[var(--fa-bg)]/45 via-transparent to-[var(--fa-bg)]/88"
        />
        <div className="relative z-10 mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="space-y-4 sm:space-y-5 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--fa-muted)]">
                <span className="font-semibold text-[var(--fa-accent)]">
                  {t.catalog.categoryLabels[app.category]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{t.catalog.statusLabels[app.status]}</span>
                <span aria-hidden="true">·</span>
                <span>{platformsText}</span>
              </div>

              <div className="flex items-center gap-3.5 sm:gap-4">
                <AppIcon app={app} size={52} />
                <h1
                  className="font-display font-semibold leading-[1.16] tracking-tight"
                  style={{ fontSize: 'clamp(1.75rem, 3.8vw, 3.2rem)', textWrap: 'balance' }}
                >
                  {app.name[lang]}
                </h1>
              </div>

              <p className="text-base sm:text-lg font-medium text-[var(--fa-primary)]">{app.tagline[lang]}</p>

              <p className="text-sm sm:text-base leading-relaxed text-[var(--fa-muted)]">{app.description[lang]}</p>

              {/* Plain Status Note (No install button in hero — download lives calmly at page bottom when published) */}
              <div className="pt-3 border-t border-[var(--fa-border)]">
                <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                  {hasOfficialPackage
                    ? isRtl
                      ? 'الحالة: إصدار رسمي معتمد. تتوفر تفاصيل التنزيل أسفل هذه الصفحة.'
                      : 'Status: Approved official release. Download details are available at the bottom of this page.'
                    : app.status === 'published'
                    ? t.modal.samplePublishedNote
                    : app.status === 'in_development'
                    ? t.modal.inDevNote
                    : t.modal.plannedNote}
                </p>

                {releaseUpdate && (
                  <div
                    dir="rtl"
                    data-testid="wird-release-update-card"
                    className="mt-4 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-4 text-right space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fa-muted)]">
                      <span className="font-semibold text-[var(--fa-primary)]">
                        {releaseUpdate.title}
                      </span>
                      <span dir="ltr" className="font-mono tabular-nums">
                        v{releaseUpdate.versionName} (#{releaseUpdate.versionCode}) · {releaseUpdate.publishedAt}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--fa-text)]">
                      {releaseUpdate.updateMessage}
                    </p>
                    {releaseUpdate.highlights.length > 0 && (
                      <ul className="space-y-1 pt-0.5">
                        {releaseUpdate.highlights.map((item, idx) => (
                          <li
                            key={`${idx}-${item.slice(0, 16)}`}
                            className="flex items-start gap-2 text-xs text-[var(--fa-muted)]"
                          >
                            <CheckCircle2
                              size={13}
                              className="mt-0.5 shrink-0 text-[var(--fa-accent)]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[var(--fa-border-strong)]/50 bg-[var(--fa-surface)]/86 backdrop-blur-[12px] p-3 shadow-[0_18px_46px_-26px_rgba(11,40,29,0.28)]">
                <AppArtwork
                  app={app}
                  lang={lang}
                  sanctuaryMode={sanctuaryMode}
                  showIconBadge
                  className="aspect-[4/3] w-full rounded-lg border border-[var(--fa-border)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Developer App Post, Photo Gallery & Video Showcase (when added by Owner) */}
      {hasPostOrMedia && (
        <section className="border-b border-[var(--fa-border)] bg-[var(--fa-bg)]">
          <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16 space-y-8">
            {app.postContent?.[lang]?.trim() && (
              <div
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-6 sm:p-8 space-y-3"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--fa-accent)] uppercase">
                  <FileText size={15} />
                  <span>{lang === 'ar' ? 'منشور وتفاصيل التطبيق' : 'Application Editorial Post'}</span>
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-[var(--fa-text)] whitespace-pre-wrap">
                  {app.postContent[lang]}
                </p>
              </div>
            )}

            <AppMediaGallery
              lang={lang}
              images={app.mediaImages}
              videos={app.mediaVideos}
            />
          </div>
        </section>
      )}

      {/* Core Capabilities + Honest Implemented vs Planned Separation + Related Products */}
      <section className="border-b border-[var(--fa-border)] bg-[var(--fa-bg)]">
        <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20 space-y-10 sm:space-y-14">
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-semibold">{t.appPage.principlesHeading}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {app.features[lang].map((feat, idx) => (
                <div
                  key={idx}
                  style={{ borderRadius: 'var(--fa-radius)' }}
                  className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 space-y-2"
                >
                  <span className="tabular-nums font-display text-xl font-semibold text-[var(--fa-accent)]">
                    0{idx + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-[var(--fa-text)]">{feat}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Transparent Scope Distinction: Implemented vs Planned */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[var(--fa-border)] pt-12">
            <div
              style={{ borderRadius: 'var(--fa-radius)' }}
              className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--fa-primary)] uppercase">
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>
                  {lang === 'ar'
                    ? 'النطاق المحدد والمعروض حالياً'
                    : 'Defined & Presented Scope'}
                </span>
              </div>
              <ul className="space-y-2.5 text-sm text-[var(--fa-text)]">
                {implementedList.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-[var(--fa-accent)] font-bold">·</span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {plannedList.length > 0 && (
              <div
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="border border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/75 p-6 space-y-4"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--fa-accent)] uppercase">
                  <Layers size={15} aria-hidden="true" />
                  <span>
                    {lang === 'ar'
                      ? 'القدرات المخطط لتطويرها مستقبلاً'
                      : 'Planned Future Capabilities'}
                  </span>
                </div>
                <ul className="space-y-2.5 text-sm text-[var(--fa-muted)]">
                  {plannedList.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="text-[var(--fa-accent)] font-bold">·</span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Executive & User Reviews fetched from CMS if populated by admin */}
          {appReviews.length > 0 && (
            <div className="space-y-6 border-t border-[var(--fa-border)] pt-12">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
                    <Star className="w-6 h-6 text-amber-500 fill-amber-400" />
                    {lang === 'ar' ? 'تقييمات وملاحظات التطبيق' : 'Application Notes & Ratings'}
                  </h2>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--fa-surface)] border border-[var(--fa-border)]">
                  <span className="text-sm font-bold text-amber-500">
                    {(appReviews.reduce((sum, r) => sum + r.rating, 0) / appReviews.length).toFixed(1)}
                  </span>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.round(appReviews.reduce((sum, r) => sum + r.rating, 0) / appReviews.length)
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-stone-300 dark:text-stone-700'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-[var(--fa-muted)]">({appReviews.length})</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {appReviews.map((rev) => (
                  <div
                    key={rev.id}
                    style={{ borderRadius: 'var(--fa-radius)' }}
                    className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-[var(--fa-text)]">{rev.authorName}</span>
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-stone-300 dark:text-stone-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-[var(--fa-muted)] leading-relaxed">
                      {lang === 'ar' ? (rev.commentAr || rev.commentEn) : (rev.commentEn || rev.commentAr)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Product Development Timeline & Verified Releases */}
          <div className="border-t border-[var(--fa-border)] pt-12">
            <ProductTimelineReleases lang={lang} app={app} showCmsReleases />
          </div>

          {/* Calm Official Package Section — strictly at bottom & only for real verified packages */}
          {hasOfficialPackage && (
            <div className="rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg-alt)]/60 p-5 sm:p-8 flex flex-col gap-4 sm:gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5 max-w-xl">
                <h2 className="font-display text-lg font-semibold text-[var(--fa-text)]">
                  {isRtl ? `تنزيل ${app.name.ar}` : `Download ${app.name.en}`}
                </h2>
                <p className="text-xs sm:text-sm leading-relaxed text-[var(--fa-muted)]">
                  {isRtl
                    ? 'يمكنك الحصول على الحزمة الرسمية المعتمدة عبر صفحة التنزيل.'
                    : 'Access the approved official release package through the download page.'}
                </p>
              </div>
              <button
                type="button"
                data-testid={`product-install-btn-${app.slug}`}
                onClick={handleInstallAction}
                className="inline-flex min-h-[48px] sm:min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[var(--fa-primary)] px-6 text-sm font-semibold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] transition-colors cursor-pointer shrink-0"
              >
                <Download size={16} aria-hidden="true" />
                <span>{isRtl ? 'الانتقال إلى صفحة التنزيل' : 'Open Download Page'}</span>
              </button>
            </div>
          )}

          {relatedApps.length > 0 && (
            <div className="space-y-6 border-t border-[var(--fa-border)] pt-12">
              <h2 className="font-display text-2xl font-semibold">{t.appPage.relatedHeading}</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {relatedApps.map((other) => (
                  <button
                    key={other.id}
                    type="button"
                    onClick={() => onSelectApp(other)}
                    style={{ borderRadius: 'var(--fa-radius)' }}
                    className="group text-start border border-[var(--fa-border)] bg-[var(--fa-surface)] p-4 hover:border-[var(--fa-accent)] transition-colors cursor-pointer space-y-3"
                  >
                    <AppArtwork
                      app={other}
                      lang={lang}
                      sanctuaryMode={sanctuaryMode}
                      showIconBadge
                      className="aspect-[16/10] w-full rounded-xl border border-[var(--fa-border)]"
                    />
                    <div className="space-y-1">
                      <span className="block text-[11px] font-semibold text-[var(--fa-accent)]">
                        {t.catalog.categoryLabels[other.category]}
                      </span>
                      <div className="flex items-center gap-2">
                        <AppIcon app={other} size={24} />
                        <h3 className="font-display text-lg font-semibold group-hover:text-[var(--fa-primary)] transition-colors">
                          {other.name[lang]}
                        </h3>
                      </div>
                      <p className="text-xs text-[var(--fa-muted)] line-clamp-2">{other.tagline[lang]}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </motion.div>
  );
};
