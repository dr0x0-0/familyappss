import React from 'react';
import { motion } from 'motion/react';
import { Search, ArrowUpRight, ArrowUpLeft, Info, Scale } from 'lucide-react';
import type {
  AppCategory,
  ApplicationItem,
  AppStatus,
  DownloadButtonSettings,
  Language,
} from '../types/ecosystem';
import type { MotionConfig } from '../types/studio';
import { useResolvedCopy } from '../context/SiteLiveContentContext';
import { filterApplications, sortApplicationsForShowcase } from '../utils/catalog';
import { AppArtwork } from './AppArtwork';
import { AppIcon } from './AppIcon';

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
  onOpenComparison,
}) => {
  const t = useResolvedCopy(lang);
  const isRtl = lang === 'ar';

  const filtered = sortApplicationsForShowcase(
    filterApplications(applications, {
      category: selectedCategory,
      status: selectedStatus,
      query: searchQuery,
    })
  );

  const clearAll = () => {
    onCategoryChange('all');
    onStatusChange('all');
    onSearchChange('');
  };

  return (
    <section
      id="applications"
      className="border-b border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20 space-y-6 sm:space-y-10">
        {/* Heading + Transparent Availability Note */}
        <motion.div
          key={`catalog-head-${replaySeed}`}
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end"
        >
          <div className="space-y-2.5 lg:col-span-7">
            <p className="text-xs font-semibold text-[var(--fa-primary)]">
              {t.catalog.kicker}
            </p>
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {t.catalog.title}
            </h2>
            <p className="max-w-2xl text-sm sm:text-base text-[var(--fa-muted)]">
              {t.catalog.subtitle}
            </p>
          </div>

          <div className="lg:col-span-5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/65 p-4 text-xs leading-relaxed text-[var(--fa-text)]">
            <div className="flex items-center gap-2 font-semibold mb-1 text-[var(--fa-primary)]">
              <Info size={14} aria-hidden="true" />
              <span>{t.catalog.sampleNoticeTitle}</span>
            </div>
            <p className="text-[var(--fa-muted)]">{t.catalog.sampleNoticeBody}</p>
          </div>
        </motion.div>

        {/* Search & Filter Controls */}
        <div className="space-y-3 sm:space-y-4 border-y border-[var(--fa-border)] py-4 sm:py-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Search Input */}
            <div className="relative flex-1 md:max-w-md">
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
                className="min-h-[46px] w-full rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] ps-10 pe-4 text-sm text-[var(--fa-text)] placeholder:text-[var(--fa-muted)] transition-colors"
              />
            </div>

            {/* Stage Filter Segmented Control + Result Count */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <div
                role="group"
                aria-label={lang === 'ar' ? 'تصفية حسب المرحلة' : 'Filter by stage'}
                className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1 rounded-xl bg-[var(--fa-bg-alt)] p-1"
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
                      className={`min-h-[40px] sm:min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

              <div className="flex items-center justify-between gap-3 sm:justify-start">
                <span className="tabular-nums text-xs font-medium whitespace-nowrap text-[var(--fa-muted)]">
                  {t.catalog.countLabel(filtered.length)}
                </span>

                {onOpenComparison && (
                  <button
                    type="button"
                    onClick={onOpenComparison}
                    className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] px-3.5 text-xs font-semibold text-[var(--fa-primary)] hover:border-[var(--fa-accent)] cursor-pointer shrink-0"
                  >
                    <Scale size={13} />
                    <span>{t.universe.compareBtn}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Category Filter Row (single-row scroll on mobile) */}
          <div
            role="group"
            aria-label={lang === 'ar' ? 'تصفية حسب المسار' : 'Filter by discipline'}
            className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 pb-0.5"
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
                  className={`min-h-[40px] sm:min-h-[36px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

              return (
                <article
                  key={app.id}
                  className={`group flex flex-col justify-between overflow-hidden rounded-xl border transition-colors duration-200 ${
                    isLeadFeature
                      ? 'md:col-span-2 border-[var(--fa-border)] bg-[var(--fa-surface)] hover:border-[var(--fa-primary)]'
                      : 'border-[var(--fa-border)] bg-[var(--fa-surface)] hover:border-[var(--fa-primary)]'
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
                      className={`flex flex-col justify-between p-4 sm:p-6 ${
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

                      <div className="mt-5 sm:mt-6 pt-3.5 sm:pt-4 border-t border-[var(--fa-border)]">
                        <button
                          type="button"
                          data-testid={`open-app-page-${app.slug}`}
                          onClick={() => onInspectApp(app)}
                          className="inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] px-4 py-2 text-xs font-semibold text-[var(--fa-primary)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] transition-colors cursor-pointer"
                        >
                          <span className="truncate">{t.catalog.inspectBtn}</span>
                          {isRtl ? (
                            <ArrowUpLeft size={14} aria-hidden="true" className="shrink-0" />
                          ) : (
                            <ArrowUpRight size={14} aria-hidden="true" className="shrink-0" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
