import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import type { ApplicationItem, Language } from '../types/ecosystem';
import type { MotionConfig } from '../types/studio';
import { useResolvedCopy, useSiteOverrides } from '../context/SiteLiveContentContext';
import { pickBilingualOverride } from '../utils/siteOverrides';
import { AppIcon } from './AppIcon';
import { SITE_BACKGROUNDS } from '../data/brandBackgrounds';
import { GeometricLogo } from './GeometricLogo';
import { sortApplicationsForShowcase } from '../utils/catalog';

interface HeroCanvasProps {
  lang: Language;
  sanctuaryMode: boolean;
  onToggleSanctuary: () => void;
  onOpenStudio: () => void;
  isOwner?: boolean;
  announcement?: { enabled: boolean; text: string };
  heroMedia?: {
    imageUrl?: string;
    videoUrl?: string;
    slogan?: string;
  };
  motionConfig: MotionConfig;
  replaySeed: number;
  reducedMotion: boolean;
  applications?: ApplicationItem[];
  onInspectApp?: (app: ApplicationItem) => void;
  onOpenSpotlight?: () => void;
  onNavigateSection?: (href: string) => void;
}

export const HeroCanvas: React.FC<HeroCanvasProps> = ({
  lang,
  sanctuaryMode,
  announcement,
  heroMedia,
  reducedMotion,
  applications = [],
  onInspectApp,
  onNavigateSection,
}) => {
  const t = useResolvedCopy(lang);
  const overrides = useSiteOverrides();
  const isAr = lang === 'ar';
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;
  const CornerArrow = isAr ? ArrowUpLeft : ArrowUpRight;

  const welcomeBadge = pickBilingualOverride(
    lang,
    overrides?.hero.welcomeBadgeEn,
    overrides?.hero.welcomeBadgeAr,
    ''
  );
  const customHeroSlogan = heroMedia?.slogan?.trim() || '';

  const publishedApps = applications.filter((a) => a.status === 'published');
  const publishedCount = publishedApps.length;
  const inDevCount = applications.filter((a) => a.status === 'in_development').length;
  const quickList =
    publishedApps.length > 0
      ? sortApplicationsForShowcase(publishedApps).slice(0, 5)
      : sortApplicationsForShowcase(applications).slice(0, 4);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigateSection) {
      e.preventDefault();
      onNavigateSection(href);
    }
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] transition-colors duration-200"
    >
      {/* Standalone Hero Ecosystem Backdrop (cropped cleanly from website board) */}
      <img
        src={SITE_BACKGROUNDS.heroEcosystem.src}
        alt=""
        aria-hidden="true"
        width={SITE_BACKGROUNDS.heroEcosystem.width}
        height={SITE_BACKGROUNDS.heroEcosystem.height}
        loading="eager"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55 dark:opacity-38 select-none"
      />
      {/* Directional Cream / Deep-Emerald Readability Veil + Soft Gold Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ltr:bg-gradient-to-r rtl:bg-gradient-to-l from-[var(--fa-bg)]/94 via-[var(--fa-bg)]/78 to-[var(--fa-bg)]/34"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[var(--fa-bg)]/55 via-transparent to-[var(--fa-bg)]/92"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 45% at 75% 18%, rgba(184, 147, 72, 0.16), transparent 72%), radial-gradient(48% 42% at 18% 85%, rgba(20, 77, 54, 0.10), transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 pt-10 pb-12 sm:px-6 sm:pt-16 sm:pb-20 lg:px-8 lg:pt-20 lg:pb-24">
        {/* Optional Official Notice Bar */}
        {announcement?.enabled && announcement.text.trim() && (
          <div className="mb-8 flex items-center gap-3 rounded-xl border border-[var(--fa-border-strong)]/60 bg-[var(--fa-surface)]/85 px-4 py-2.5 text-xs backdrop-blur-md">
            <span className="font-semibold text-[var(--fa-primary)] shrink-0">
              {isAr ? 'تحديث' : 'Notice'}
            </span>
            <span aria-hidden="true" className="text-[var(--fa-border)]">
              |
            </span>
            <span className="text-[var(--fa-muted)] truncate">{announcement.text}</span>
          </div>
        )}

        {/* Two-Column Editorial Hero with Frosted Index Panel */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Primary Editorial Statement */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between gap-8 lg:col-span-7 py-2"
          >
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[var(--fa-accent)]">
                <GeometricLogo size={26} variant="icon" darkSurface={sanctuaryMode} animateLogo label="Family Apps" />
                <span>{t.hero.kicker}</span>
                <span aria-hidden="true" className="text-[var(--fa-muted)]">
                  ·
                </span>
                <a
                  href="/wird"
                  onClick={(e) => handleLink(e, '/wird')}
                  className="text-[var(--fa-primary)] hover:text-[var(--fa-accent)] transition-colors"
                >
                  {isAr ? 'إصدار وِرد 4.0 الرسمي متاح الآن' : 'WIRD v4.0 Official Release Live'}
                </a>
                {welcomeBadge && (
                  <>
                    <span aria-hidden="true" className="text-[var(--fa-muted)]">
                      ·
                    </span>
                    <span className="text-[var(--fa-muted)]">{welcomeBadge}</span>
                  </>
                )}
                {customHeroSlogan && (
                  <>
                    <span aria-hidden="true" className="text-[var(--fa-muted)]">
                      ·
                    </span>
                    <span className="text-[var(--fa-muted)]">{customHeroSlogan}</span>
                  </>
                )}
              </div>

              <h1
                className="font-display font-semibold leading-[1.13] tracking-tight text-[var(--fa-text)]"
                style={{
                  fontSize: 'clamp(2.2rem, 4.7vw, 3.9rem)',
                  textWrap: 'balance',
                }}
              >
                {t.hero.headline}
              </h1>

              <p className="max-w-xl text-[15px] sm:text-base leading-[1.85] text-[var(--fa-text)]/80">
                {t.hero.subheadline}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 pt-1">
                <a
                  href="#applications"
                  onClick={(e) => handleLink(e, '#applications')}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[var(--fa-primary)] px-6 text-sm font-semibold text-[var(--fa-on-primary)] shadow-[0_12px_28px_-12px_rgba(20,77,54,0.52)] transition-all hover:bg-[var(--fa-primary-deep)] whitespace-nowrap"
                >
                  <span>{t.hero.primaryCta}</span>
                  <ForwardArrow size={16} aria-hidden="true" />
                </a>

                <a
                  href="/wird"
                  onClick={(e) => handleLink(e, '/wird')}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[var(--fa-border-strong)]/70 bg-[var(--fa-surface)]/80 px-6 text-sm font-semibold text-[var(--fa-text)] backdrop-blur-md transition-colors hover:border-[var(--fa-accent)] hover:bg-[var(--fa-surface)] whitespace-nowrap"
                >
                  <span>{isAr ? 'صفحة تطبيق وِرد' : 'Visit WIRD Hub'}</span>
                  <CornerArrow size={15} aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Clean Bottom KPI Strip */}
            <div className="grid grid-cols-3 gap-6 border-t border-[var(--fa-border)] pt-6 max-w-lg">
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold tabular-nums text-[var(--fa-text)]">
                  {String(applications.length).padStart(2, '0')}
                </p>
                <p className="mt-1 text-xs text-[var(--fa-muted)]">
                  {isAr ? 'مشاريع المنظومة' : 'Total Projects'}
                </p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold tabular-nums text-[var(--fa-primary)]">
                  {String(publishedCount).padStart(2, '0')}
                </p>
                <p className="mt-1 text-xs text-[var(--fa-muted)]">
                  {isAr ? 'منشورة رسميًا' : 'Published'}
                </p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold tabular-nums text-[var(--fa-accent)]">
                  {String(inDevCount).padStart(2, '0')}
                </p>
                <p className="mt-1 text-xs text-[var(--fa-muted)]">
                  {isAr ? 'قيد التطوير' : 'In Development'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Frosted-Glass Live Applications Index Panel */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col"
          >
            <div className="flex flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-[var(--fa-border-strong)]/55 border-t-2 border-t-[var(--fa-accent)] bg-[var(--fa-surface)]/82 backdrop-blur-[14px] shadow-[0_20px_50px_-28px_rgba(11,40,29,0.30)]">
              <div className="flex items-center justify-between border-b border-[var(--fa-border)] px-5 py-3.5 text-xs">
                <span className="font-semibold text-[var(--fa-text)]">
                  {isAr ? 'الإصدارات المنشورة' : 'Published Releases'}
                </span>
                <a
                  href="#applications"
                  onClick={(e) => handleLink(e, '#applications')}
                  className="font-medium text-[var(--fa-primary)] hover:underline whitespace-nowrap"
                >
                  {isAr ? 'كل التطبيقات' : 'View all'}
                </a>
              </div>

              <div className="divide-y divide-[var(--fa-border)] flex-1">
                {quickList.map((app, index) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => onInspectApp?.(app)}
                    className="group flex w-full items-center justify-between gap-4 px-5 py-3.5 text-start transition-colors hover:bg-[var(--fa-bg)] cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="tabular-nums text-[11px] font-medium text-[var(--fa-muted)] shrink-0">
                        0{index + 1}
                      </span>
                      <AppIcon app={app} size={36} />
                      <div className="min-w-0">
                        <strong className="flex items-center gap-2 truncate text-sm font-semibold text-[var(--fa-text)] group-hover:text-[var(--fa-primary)] transition-colors">
                          <span className="truncate">{app.name[lang]}</span>
                          {app.slug === 'wird' && (
                            <span className="tabular-nums text-[11px] font-medium text-[var(--fa-accent)] shrink-0">
                              v4.0
                            </span>
                          )}
                          {app.slug === 'flash' && (
                            <span className="tabular-nums text-[11px] font-medium text-[var(--fa-accent)] shrink-0">
                              v1.0
                            </span>
                          )}
                        </strong>
                        <span className="block truncate text-xs text-[var(--fa-muted)]">
                          {t.catalog.categoryLabels[app.category]} · {t.catalog.statusLabels[app.status]}
                        </span>
                      </div>
                    </div>

                    <CornerArrow
                      size={15}
                      aria-hidden="true"
                      className="shrink-0 text-[var(--fa-muted)] transition-all duration-150 group-hover:text-[var(--fa-primary)]"
                    />
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/50 px-5 py-3 text-[11px] text-[var(--fa-muted)]">
                <span>
                  {isAr ? 'تأسست في يناير 2026' : 'Founded January 2026'}
                </span>
                <span className="font-medium text-[var(--fa-text)]">
                  {t.brandName}
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Clean 3-Column Trust / Architecture Principles Strip */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 gap-6 border-t border-[var(--fa-border)] pt-7 sm:grid-cols-3 sm:gap-8 text-xs">
          <div className="space-y-1">
            <p className="font-semibold text-[var(--fa-text)]">
              {isAr ? 'إصدارات موثّقة ومباشرة' : 'Verified Direct Releases'}
            </p>
            <p className="leading-relaxed text-[var(--fa-muted)]">
              {isAr
                ? 'تُعرض روابط التحميل الرسمية فقط بعد اكتمال الاعتماد.'
                : 'Official download links appear only once approved.'}
            </p>
          </div>
          <div className="space-y-1 sm:border-s sm:border-[var(--fa-border)] sm:ps-8">
            <p className="font-semibold text-[var(--fa-text)]">
              {isAr ? 'تغطية عربية وإنجليزية كاملة' : 'Full Arabic & English Parity'}
            </p>
            <p className="leading-relaxed text-[var(--fa-muted)]">
              {isAr
                ? 'تجربة مصمّمة بدءًا بالعربية الفصحى واتجاه RTL.'
                : 'Engineered Arabic-first with complete English support.'}
            </p>
          </div>
          <div className="space-y-1 sm:border-s sm:border-[var(--fa-border)] sm:ps-8">
            <p className="font-semibold text-[var(--fa-text)]">
              {isAr ? 'شفافية الحالة والخصوصية' : 'Clear Status & Privacy'}
            </p>
            <p className="leading-relaxed text-[var(--fa-muted)]">
              {isAr
                ? 'فصل صريح بين المشاريع المنشورة وقيد التطوير والخطط.'
                : 'Honest separation of published, active, and planned apps.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
