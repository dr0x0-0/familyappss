import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpLeft, ArrowUpRight, Scale, Search, X } from 'lucide-react';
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
import { AppIcon } from './AppIcon';
import { SITE_BACKGROUNDS } from '../data/brandBackgrounds';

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
  onNavigateSection?: (href: string) => void;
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
  onNavigateSection,
}) => {
  const t = useResolvedCopy(lang);
  const isRtl = lang === 'ar';
  const CornerArrow = isRtl ? ArrowUpLeft : ArrowUpRight;

  const filtered = sortApplicationsForShowcase(
    filterApplications(applications, {
      category: selectedCategory,
      status: selectedStatus,
      query: searchQuery,
    })
  );

  const leadApp = filtered.length > 0 ? filtered[0] : null;
  const secondaryApps = filtered.length > 1 ? filtered.slice(1) : [];

  const clearAll = () => {
    onCategoryChange('all');
    onStatusChange('all');
    onSearchChange('');
  };

  return (
    <section
      id="applications"
      className="relative overflow-hidden border-b border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] transition-colors duration-200"
    >
      {/* Standalone Glass Cards Backdrop */}
      <img
        src={SITE_BACKGROUNDS.glassCardsShowcase.src}
        alt=""
        aria-hidden="true"
        width={SITE_BACKGROUNDS.glassCardsShowcase.width}
        height={SITE_BACKGROUNDS.glassCardsShowcase.height}
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-38 dark:opacity-26 select-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[var(--fa-bg)]/94 via-[var(--fa-bg)]/82 to-[var(--fa-bg)]/95"
      />
      <div className="relative z-10 mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24 space-y-10">
        {/* Clean Editorial Heading */}
        <motion.div
          key={`catalog-head-${replaySeed}`}
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.25 }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end"
        >
          <div className="space-y-2.5 lg:col-span-7">
            <p className="text-xs font-semibold text-[var(--fa-primary)]">
              <span className="tabular-nums">01</span>
              <span aria-hidden="true" className="mx-2 text-[var(--fa-muted)]">
                /
              </span>
              {t.catalog.kicker}
            </p>
            <h2
              className="font-display font-semibold tracking-tight leading-[1.18]"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)', textWrap: 'balance' }}
            >
              {t.catalog.title}
            </h2>
            <p className="max-w-2xl text-sm sm:text-base leading-[1.8] text-[var(--fa-muted)]">
              {t.catalog.subtitle}
            </p>
          </div>

          <div className="lg:col-span-5 lg:border-s lg:border-[var(--fa-border)] lg:ps-6 space-y-1 text-xs leading-relaxed">
            <p className="font-semibold text-[var(--fa-text)]">{t.catalog.sampleNoticeTitle}</p>
            <p className="text-[var(--fa-muted)]">{t.catalog.sampleNoticeBody}</p>
          </div>
        </motion.div>

        {/* Precision Filter & Search Bar */}
        <div className="space-y-4 border-y border-[var(--fa-border)] py-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-sm">
              <label htmlFor="catalog-search" className="sr-only">
                {t.catalog.searchLabel}
              </label>
              <Search
                size={15}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 start-3.5 -translate-y-1/2 text-[var(--fa-muted)]"
              />
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.catalog.searchPlaceholder}
                className="min-h-[42px] w-full rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] ps-10 pe-9 text-sm text-[var(--fa-text)] placeholder:text-[var(--fa-muted)] focus:border-[var(--fa-primary)] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label={isRtl ? 'مسح البحث' : 'Clear search'}
                  className="absolute top-1/2 end-2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded text-[var(--fa-muted)] hover:text-[var(--fa-text)] cursor-pointer"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label={isRtl ? 'تصفية حسب المرحلة' : 'Filter by stage'}
                className="flex flex-nowrap overflow-x-auto no-scrollbar items-center gap-1 rounded-lg bg-[var(--fa-bg-alt)] p-1"
              >
                {STATUSES.map((status) => {
                  const active = selectedStatus === status;
                  const label =
                    status === 'all' ? t.catalog.statusAll : t.catalog.statusLabels[status];
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => onStatusChange(status)}
                      aria-pressed={active}
                      className={`min-h-[34px] rounded-md px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

              <span className="tabular-nums text-xs text-[var(--fa-muted)] whitespace-nowrap">
                {t.catalog.countLabel(filtered.length)}
              </span>

              {onOpenComparison && (
                <button
                  type="button"
                  onClick={onOpenComparison}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3 text-xs font-medium text-[var(--fa-text)] hover:border-[var(--fa-primary)] hover:text-[var(--fa-primary)] transition-colors cursor-pointer shrink-0"
                >
                  <Scale size={13} aria-hidden="true" />
                  <span>{t.universe.compareBtn}</span>
                </button>
              )}
            </div>
          </div>

          <div
            role="group"
            aria-label={isRtl ? 'تصفية حسب المسار' : 'Filter by discipline'}
            className="flex flex-nowrap overflow-x-auto no-scrollbar items-center gap-5 pt-1"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              const label =
                cat === 'all' ? t.catalog.categoryAll : t.catalog.categoryLabels[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onCategoryChange(cat)}
                  aria-pressed={active}
                  className={`relative min-h-[34px] pb-1 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'font-semibold text-[var(--fa-primary)]'
                      : 'font-medium text-[var(--fa-muted)] hover:text-[var(--fa-text)]'
                  }`}
                >
                  <span>{label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-[2px] bg-[var(--fa-primary)] transition-transform duration-150 ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty State */}
        {!leadApp ? (
          <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] py-14 px-6 text-center space-y-3">
            <h3 className="font-display text-xl font-semibold">{t.catalog.emptyTitle}</h3>
            <p className="text-sm text-[var(--fa-muted)]">{t.catalog.emptyBody}</p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-2 inline-flex min-h-[40px] items-center rounded-lg bg-[var(--fa-primary)] px-5 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer hover:bg-[var(--fa-primary-deep)] transition-colors"
            >
              {t.catalog.clearFilters}
            </button>
          </div>
        ) : (
          <div data-testid="application-grid" className="space-y-6">
            {/* FEATURED FLAGSHIP GLASS ROW */}
            <motion.article
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-2xl border border-[var(--fa-border-strong)]/50 border-t-2 border-t-[var(--fa-accent)] bg-[var(--fa-surface)]/86 backdrop-blur-[12px] shadow-[0_14px_40px_-24px_rgba(11,40,29,0.24)] transition-all hover:shadow-[0_18px_46px_-24px_rgba(20,77,54,0.32)]"
            >
              <div className="lg:col-span-7 flex flex-col justify-between gap-6 p-6 sm:p-8 lg:p-10">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--fa-muted)]">
                    <span className="font-semibold text-[var(--fa-primary)]">
                      {t.catalog.categoryLabels[leadApp.category]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.catalog.statusLabels[leadApp.status]}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {leadApp.platforms.map((p) => t.catalog.platformLabels[p]).join(' / ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <AppIcon app={leadApp} size={44} />
                    <h3
                      className="font-display font-semibold tracking-tight leading-tight text-[var(--fa-text)]"
                      style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.15rem)' }}
                    >
                      <button
                        type="button"
                        onClick={() => onInspectApp(leadApp)}
                        className="text-start hover:text-[var(--fa-primary)] transition-colors cursor-pointer"
                      >
                        {leadApp.name[lang]}
                      </button>
                    </h3>
                  </div>

                  <p className="max-w-xl text-sm sm:text-[15px] leading-[1.85] text-[var(--fa-muted)]">
                    {leadApp.tagline[lang]}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    data-testid={`open-app-page-${leadApp.slug}`}
                    onClick={() => onInspectApp(leadApp)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--fa-primary)] px-5 text-xs font-semibold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] transition-colors cursor-pointer"
                  >
                    <span>{t.catalog.inspectBtn}</span>
                    <CornerArrow size={14} aria-hidden="true" />
                  </button>
                  {leadApp.slug === 'wird' && (
                    <a
                      href="/wird/screenshots"
                      onClick={(e) => {
                        if (onNavigateSection) {
                          e.preventDefault();
                          onNavigateSection('/wird/screenshots');
                        }
                      }}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-5 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] hover:text-[var(--fa-accent)] transition-colors"
                    >
                      <span>{isRtl ? 'معرض لقطات وِرد (21)' : 'WIRD Screenshots (21)'}</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-s border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/45 p-6 sm:p-8 flex flex-col justify-between gap-4">
                <p className="text-xs font-semibold text-[var(--fa-text)]">
                  {isRtl ? 'أبرز الخصائص الموثقة' : 'Documented Capabilities'}
                </p>
                <ul className="divide-y divide-[var(--fa-border)] flex-1 flex flex-col justify-center">
                  {leadApp.features[lang].slice(0, 4).map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-3 py-3 text-sm text-[var(--fa-text)]/90">
                      <span
                        aria-hidden="true"
                        className="tabular-nums text-xs font-semibold text-[var(--fa-accent)] pt-0.5 shrink-0"
                      >
                        0{fIdx + 1}
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>

            {/* UNIFORM PRECISION 3-COLUMN DIRECTORY GRID (ZERO PHOTOS) */}
            {secondaryApps.length > 0 && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {secondaryApps.map((app, idx) => {
                  const platformsText = app.platforms
                    .map((p) => t.catalog.platformLabels[p])
                    .join(' / ');

                  return (
                    <motion.article
                      key={app.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{
                        duration: 0.22,
                        delay: reducedMotion ? 0 : Math.min(idx * 0.04, 0.16),
                      }}
                      className="group flex flex-col justify-between rounded-2xl border border-[var(--fa-border)] bg-[var(--fa-surface)]/86 backdrop-blur-[12px] p-5 sm:p-6 shadow-[0_6px_20px_-14px_rgba(11,40,29,0.16)] transition-all hover:border-[var(--fa-accent)] hover:shadow-[0_14px_34px_-20px_rgba(20,77,54,0.28)]"
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <AppIcon app={app} size={40} />
                          <span className="tabular-nums text-[11px] font-medium text-[var(--fa-muted)]">
                            {String(idx + 2).padStart(2, '0')}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--fa-muted)]">
                            <span className="font-medium text-[var(--fa-primary)]">
                              {t.catalog.categoryLabels[app.category]}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{t.catalog.statusLabels[app.status]}</span>
                          </div>

                          <h3 className="font-display text-lg font-semibold tracking-tight text-[var(--fa-text)]">
                            <button
                              type="button"
                              onClick={() => onInspectApp(app)}
                              className="text-start hover:text-[var(--fa-primary)] transition-colors cursor-pointer"
                            >
                              {app.name[lang]}
                            </button>
                          </h3>
                        </div>

                        <p className="text-sm leading-[1.75] text-[var(--fa-muted)] line-clamp-2">
                          {app.tagline[lang]}
                        </p>

                        <ul className="space-y-1.5 border-t border-[var(--fa-border)] pt-3 text-xs text-[var(--fa-text)]/85">
                          {app.features[lang].slice(0, 2).map((feat, fIdx) => (
                            <li key={fIdx} className="flex items-start gap-2">
                              <span aria-hidden="true" className="text-[var(--fa-accent)] font-semibold">
                                —
                              </span>
                              <span className="line-clamp-1">{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--fa-border)] pt-4">
                        <span className="text-[11px] text-[var(--fa-muted)] truncate">
                          {platformsText}
                        </span>
                        <button
                          type="button"
                          data-testid={`open-app-page-${app.slug}`}
                          onClick={() => onInspectApp(app)}
                          className="inline-flex min-h-[34px] items-center gap-1 text-xs font-semibold text-[var(--fa-primary)] hover:text-[var(--fa-accent)] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          <span>{t.catalog.inspectBtn}</span>
                          <CornerArrow size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
