import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Search, ArrowUpRight, ArrowUpLeft, Info, Sparkles, Scale } from 'lucide-react';
import type {
  AppCategory,
  ApplicationItem,
  AppStatus,
  DownloadButtonSettings,
  Language,
} from '../types/ecosystem';
import { DEFAULT_DOWNLOAD_BUTTON_SETTINGS } from '../types/ecosystem';
import type { MotionConfig } from '../types/studio';
import { useResolvedCopy } from '../context/SiteLiveContentContext';
import { filterApplications, sortApplicationsForShowcase } from '../utils/catalog';
import { isSafeExternalUrl } from '../utils/validation';
import { AppArtwork } from './AppArtwork';
import { AppIcon } from './AppIcon';
import { KineticBlock } from './KineticBlock';
import { ProductMotionPreview } from './ProductMotionPreview';
import { StyledDownloadButton } from './StyledDownloadButton';

interface ApplicationShowcaseProps {
  lang: Language;
  sanctuaryMode: boolean;
  motionConfig: MotionConfig;
  replaySeed: number;
  reducedMotion: boolean;
  applications: ApplicationItem[];
  selectedCategory: AppCategory | 'all';
  selectedStatus: AppStatus | 'all';
  searchQuery: string;
  onCategoryChange: (cat: AppCategory | 'all') => void;
  onStatusChange: (status: AppStatus | 'all') => void;
  onSearchChange: (q: string) => void;
  onInspectApp: (app: ApplicationItem) => void;
  onNavigateToDownload?: (app: ApplicationItem) => void;
  onLaunchTheater?: (app: ApplicationItem) => void;
  onOpenComparison?: () => void;
  downloadSettings?: DownloadButtonSettings;
  blueprintGridActive?: boolean;
}

const CATEGORIES: Array<AppCategory | 'all'> = [
  'all',
  'lifestyle',
  'utility',
  'entertainment',
  'productivity',
  'creative',
  'education',
];

const STATUSES: Array<AppStatus | 'all'> = [
  'all',
  'published',
  'in_development',
  'planned',
];

export const ApplicationShowcase: React.FC<ApplicationShowcaseProps> = ({
  lang,
  sanctuaryMode,
  motionConfig,
  replaySeed,
  reducedMotion,
  applications,
  selectedCategory,
  selectedStatus,
  searchQuery,
  onCategoryChange,
  onStatusChange,
  onSearchChange,
  onInspectApp,
  onNavigateToDownload,
  onLaunchTheater,
  onOpenComparison,
  downloadSettings = DEFAULT_DOWNLOAD_BUTTON_SETTINGS,
  blueprintGridActive = false,
}) => {
  const t = useResolvedCopy(lang);
  const isRtl = lang === 'ar';

  const featuredSlug = useMemo(
    () => applications.find((a) => a.featured)?.slug ?? applications[0]?.slug ?? 'wird',
    [applications]
  );
  const [spotlightSlug, setSpotlightSlug] = useState<string>(featuredSlug);
  const [unlinkedNoticeAppId, setUnlinkedNoticeAppId] = useState<string | null>(null);

  useEffect(() => {
    setSpotlightSlug(featuredSlug);
  }, [featuredSlug]);

  const filtered = sortApplicationsForShowcase(
    filterApplications(applications, {
      category: selectedCategory,
      status: selectedStatus,
      query: searchQuery,
    })
  );

  const spotlightApp = useMemo(() => {
    return (
      applications.find((a) => a.slug === spotlightSlug) ??
      applications[0] ??
      null
    );
  }, [applications, spotlightSlug]);

  const clearAll = () => {
    onCategoryChange('all');
    onStatusChange('all');
    onSearchChange('');
  };

  const handleInstallClick = (app: ApplicationItem) => {
    if (isSafeExternalUrl(app.downloadUrl) && onNavigateToDownload) {
      onNavigateToDownload(app);
      return;
    }
    setUnlinkedNoticeAppId((prev) => (prev === app.id ? null : app.id));
  };

  const marqueeItems = Object.values(t.catalog.categoryLabels);

  return (
    <section
      id="applications"
      className="border-b border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] transition-colors duration-300"
      style={
        blueprintGridActive
          ? {
              backgroundImage:
                'radial-gradient(var(--fa-border-strong) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }
          : undefined
      }
    >
      {/* Continuous Kinetic Ecosystem Discipline Ribbon */}
      {!reducedMotion && (
        <div
          dir="ltr"
          aria-hidden="true"
          className="overflow-hidden border-b border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/75 py-2.5 text-xs font-medium text-[var(--fa-muted)]"
        >
          <div className="fa-marquee-track items-center gap-8 px-4">
            {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((label, idx) => (
              <span key={`${label}-${idx}`} className="inline-flex items-center gap-6 whitespace-nowrap">
                <span className="text-[var(--fa-text)]">{label}</span>
                <span className="h-1.5 w-1.5 rotate-45 bg-[var(--fa-accent)]" />
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24 space-y-12">
        {/* Heading + Transparent Availability Note */}
        <motion.div
          key={`catalog-head-${replaySeed}`}
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.32 / Math.max(0.4, motionConfig.speed), ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end"
        >
          <div className="space-y-3 lg:col-span-7">
            <p className="text-xs font-semibold tracking-wider text-[var(--fa-accent)] uppercase">
              {t.catalog.kicker}
            </p>
            <h2
              className="font-display text-3xl font-semibold tracking-tight sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {t.catalog.title}
            </h2>
            <p className="max-w-2xl text-base text-[var(--fa-muted)]">
              {t.catalog.subtitle}
            </p>
          </div>

          <div
            style={{ borderRadius: 'var(--fa-radius)' }}
            className="lg:col-span-5 border border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/75 p-4 text-xs leading-relaxed text-[var(--fa-text)]"
          >
            <div className="flex items-center gap-2 font-semibold mb-1 text-[var(--fa-primary)]">
              <Info size={14} aria-hidden="true" />
              <span>{t.catalog.sampleNoticeTitle}</span>
            </div>
            <p className="text-[var(--fa-muted)]">{t.catalog.sampleNoticeBody}</p>
          </div>
        </motion.div>

        {/* Interactive Product Spotlight & Live Walkthrough Theater */}
        {spotlightApp && (
          <div
            style={{ borderRadius: 'var(--fa-radius)' }}
            className="border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-5 sm:p-8 space-y-6"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-[var(--fa-border)] pb-5">
              <div className="flex items-center gap-3.5">
                <AppIcon app={spotlightApp} size={48} />
                <div>
                  <span className="block text-[11px] font-semibold text-[var(--fa-accent)] uppercase">
                    {lang === 'ar'
                      ? 'المعاينة الحية التفاعلية للمنتج'
                      : 'Interactive Product Theater'}
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold">
                    {spotlightApp.name[lang]}
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {applications.map((item) => {
                  const active = item.slug === spotlightApp.slug;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSpotlightSlug(item.slug);
                        setUnlinkedNoticeAppId(null);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                          : 'border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] hover:border-[var(--fa-accent)]'
                      }`}
                    >
                      <span>{item.name[lang]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <ProductMotionPreview
              app={spotlightApp}
              lang={lang}
              reducedMotion={reducedMotion}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--fa-border)] pt-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onInspectApp(spotlightApp)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] px-5 py-2 text-xs font-semibold text-[var(--fa-primary)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] transition-colors cursor-pointer"
                >
                  <span>{t.catalog.inspectBtn}</span>
                  {isRtl ? <ArrowUpLeft size={14} /> : <ArrowUpRight size={14} />}
                </button>

                {onLaunchTheater && (
                  <button
                    type="button"
                    onClick={() => onLaunchTheater(spotlightApp)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--fa-accent)] bg-[var(--fa-accent)]/12 px-4 py-2 text-xs font-semibold text-[var(--fa-accent)] hover:bg-[var(--fa-accent)] hover:text-[var(--fa-on-accent)] transition-colors cursor-pointer"
                  >
                    <Sparkles size={14} />
                    <span>{t.universe.inspector.launchTheaterBtn}</span>
                  </button>
                )}
              </div>

              <div className="flex flex-col items-end gap-1.5">
                <StyledDownloadButton
                  lang={lang}
                  settings={downloadSettings}
                  sizeOverride="compact"
                  unlinked={!isSafeExternalUrl(spotlightApp.downloadUrl)}
                  label={
                    spotlightApp.installLabel?.[lang] ||
                    (lang === 'ar'
                      ? `تثبيت ${spotlightApp.name.ar}`
                      : `Install ${spotlightApp.name.en}`)
                  }
                  testId={`spotlight-install-${spotlightApp.slug}`}
                  onClick={() => handleInstallClick(spotlightApp)}
                />
                {unlinkedNoticeAppId === spotlightApp.id && (
                  <p className="text-[11px] text-[var(--fa-accent)] font-medium">
                    {t.catalog.installComingSoon} · {t.catalog.installUnlinkedNote}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Search & Filter Controls */}
        <div className="space-y-4 border-y border-[var(--fa-border)] py-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <label htmlFor="catalog-search" className="sr-only">
                {t.catalog.searchLabel}
              </label>
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 start-3.5 -translate-y-1/2 text-[var(--fa-muted)]"
              />
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.catalog.searchPlaceholder}
                className="min-h-[44px] w-full rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] ps-10 pe-4 text-sm text-[var(--fa-text)] placeholder:text-[var(--fa-muted)] transition-colors"
              />
            </div>

            {/* Stage Filter Segmented Control + Result Count */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label={lang === 'ar' ? 'تصفية حسب المرحلة' : 'Filter by stage'}
                className="flex flex-wrap items-center gap-1 rounded-xl bg-[var(--fa-bg-alt)] p-1"
              >
                {STATUSES.map((status) => {
                  const active = selectedStatus === status;
                  const label =
                    status === 'all'
                      ? t.catalog.statusAll
                      : t.catalog.statusLabels[status];
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => onStatusChange(status)}
                      aria-pressed={active}
                      className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                          : 'text-[var(--fa-text)]/80 hover:text-[var(--fa-text)]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <span className="tabular-nums text-xs font-medium whitespace-nowrap text-[var(--fa-muted)]">
                {t.catalog.countLabel(filtered.length)}
              </span>

              {onOpenComparison && (
                <button
                  type="button"
                  onClick={onOpenComparison}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] px-3 text-xs font-semibold text-[var(--fa-primary)] hover:border-[var(--fa-accent)] cursor-pointer"
                >
                  <Scale size={13} />
                  <span>{t.universe.compareBtn}</span>
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Row */}
          <div
            role="group"
            aria-label={lang === 'ar' ? 'تصفية حسب المسار' : 'Filter by discipline'}
            className="flex flex-wrap items-center gap-2"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              const label =
                cat === 'all'
                  ? t.catalog.categoryAll
                  : t.catalog.categoryLabels[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onCategoryChange(cat)}
                  aria-pressed={active}
                  className={`min-h-[36px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                      : 'border-[var(--fa-border)] bg-[var(--fa-surface)] text-[var(--fa-text)] hover:border-[var(--fa-accent)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Discovery Grid / Empty State */}
        {filtered.length === 0 ? (
          <div
            style={{ borderRadius: 'var(--fa-radius)' }}
            className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-10 text-center space-y-3"
          >
            <h3 className="font-display text-xl font-semibold">
              {t.catalog.emptyTitle}
            </h3>
            <p className="text-sm text-[var(--fa-muted)]">{t.catalog.emptyBody}</p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-2 inline-flex min-h-[42px] items-center rounded-xl bg-[var(--fa-primary)] px-5 py-2 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
            >
              {t.catalog.clearFilters}
            </button>
          </div>
        ) : (
          <div
            data-testid="application-grid"
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((app, index) => {
              const isLeadFeature = index === 0 && filtered.length > 2;
              const platformsText = app.platforms
                .map((p) => t.catalog.platformLabels[p])
                .join(' / ');
              const isShowingUnlinkedNotice = unlinkedNoticeAppId === app.id;

              return (
                <KineticBlock
                  key={app.id}
                  as="article"
                  motionConfig={motionConfig}
                  reducedMotion={reducedMotion}
                  replaySeed={replaySeed}
                  index={index}
                  isRtl={isRtl}
                  enableTilt
                  className={`group flex flex-col justify-between overflow-hidden border transition-colors duration-200 ${
                    isLeadFeature
                      ? 'md:col-span-2 border-[var(--fa-border-strong)] bg-[var(--fa-surface-2)] hover:border-[var(--fa-accent)]'
                      : 'border-[var(--fa-border)] bg-[var(--fa-surface)] hover:border-[var(--fa-accent)]'
                  }`}
                >
                  <div
                    className={
                      isLeadFeature
                        ? 'grid grid-cols-1 md:grid-cols-12 md:items-stretch h-full'
                        : 'flex flex-col h-full justify-between'
                    }
                  >
                    {/* Clickable Visual Slot with Bespoke App Icon Overlay */}
                    <button
                      type="button"
                      onClick={() => onInspectApp(app)}
                      aria-label={`${app.name[lang]} — ${t.catalog.inspectBtn}`}
                      className={`text-start cursor-pointer ${
                        isLeadFeature
                          ? 'md:col-span-6 p-3 pb-0 md:pb-3'
                          : 'p-3 pb-0 w-full'
                      }`}
                    >
                      <AppArtwork
                        app={app}
                        lang={lang}
                        sanctuaryMode={sanctuaryMode}
                        showIconBadge
                        className={`w-full rounded-xl border border-[var(--fa-border)] ${
                          isLeadFeature ? 'aspect-[4/3] md:h-full' : 'aspect-[16/10]'
                        }`}
                      />
                    </button>

                    {/* Content Slot — Zero Pill Metadata */}
                    <div
                      className={`flex flex-col justify-between p-5 sm:p-6 ${
                        isLeadFeature ? 'md:col-span-6' : 'flex-1'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--fa-muted)]">
                          <span className="font-semibold text-[var(--fa-accent)]">
                            {t.catalog.categoryLabels[app.category]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{t.catalog.statusLabels[app.status]}</span>
                          <span aria-hidden="true">·</span>
                          <span>{platformsText}</span>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <AppIcon app={app} size={32} />
                          <h3 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
                            <button
                              type="button"
                              onClick={() => onInspectApp(app)}
                              className="text-start hover:text-[var(--fa-primary)] transition-colors cursor-pointer"
                            >
                              {app.name[lang]}
                            </button>
                          </h3>
                        </div>

                        <p className="text-sm leading-relaxed text-[var(--fa-muted)]">
                          {app.tagline[lang]}
                        </p>

                        <ul className="space-y-1.5 pt-2 border-t border-[var(--fa-border)] text-xs text-[var(--fa-text)]/85">
                          {app.features[lang].slice(0, 2).map((feat, fIdx) => (
                            <li key={fIdx} className="flex items-start gap-2">
                              <span
                                aria-hidden="true"
                                className="tabular-nums text-[var(--fa-accent)] font-semibold"
                              >
                                —
                              </span>
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[var(--fa-border)] space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <button
                            type="button"
                            data-testid={`open-app-page-${app.slug}`}
                            onClick={() => onInspectApp(app)}
                            className="inline-flex min-h-[40px] items-center justify-between gap-2 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--fa-primary)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] transition-colors cursor-pointer"
                          >
                            <span className="truncate">{t.catalog.inspectBtn}</span>
                            {isRtl ? (
                              <ArrowUpLeft size={14} aria-hidden="true" className="shrink-0" />
                            ) : (
                              <ArrowUpRight size={14} aria-hidden="true" className="shrink-0" />
                            )}
                          </button>

                          <StyledDownloadButton
                            lang={lang}
                            settings={downloadSettings}
                            sizeOverride="compact"
                            fullWidth
                            unlinked={!isSafeExternalUrl(app.downloadUrl)}
                            label={
                              app.installLabel?.[lang] ||
                              (lang === 'ar'
                                ? `تثبيت ${app.name.ar}`
                                : `Install ${app.name.en}`)
                            }
                            testId={`card-install-${app.slug}`}
                            onClick={() => handleInstallClick(app)}
                          />
                        </div>

                        {isShowingUnlinkedNotice && (
                          <p
                            data-testid={`unlinked-notice-${app.slug}`}
                            className="rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg-alt)] px-3 py-2 text-[11px] leading-relaxed text-[var(--fa-muted)]"
                          >
                            <strong className="text-[var(--fa-accent)]">
                              {t.catalog.installComingSoon}:
                            </strong>{' '}
                            {t.catalog.installUnlinkedNote}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </KineticBlock>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
