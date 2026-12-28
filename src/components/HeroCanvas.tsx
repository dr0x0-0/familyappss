import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, FileText, ShieldCheck } from 'lucide-react';
import type { ApplicationItem, Language } from '../types/ecosystem';
import type { MotionConfig } from '../types/studio';
import { useResolvedCopy, useSiteOverrides } from '../context/SiteLiveContentContext';
import { pickBilingualOverride } from '../utils/siteOverrides';
import { GeometricLogo } from './GeometricLogo';
import { AppIcon } from './AppIcon';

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
  const welcomeBadge = pickBilingualOverride(
    lang,
    overrides?.hero.welcomeBadgeEn,
    overrides?.hero.welcomeBadgeAr,
    ''
  );
  const customHeroImage = heroMedia?.imageUrl?.trim() || '';
  const customHeroVideo = heroMedia?.videoUrl?.trim() || '';
  const customHeroSlogan = heroMedia?.slogan?.trim() || '';

  const publishedCount = applications.filter((a) => a.status === 'published').length;
  const inDevCount = applications.filter((a) => a.status === 'in_development').length;
  const wirdApp = applications.find((a) => a.slug === 'wird' || a.id === 'wird');

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigateSection) {
      e.preventDefault();
      onNavigateSection(href);
    }
  };

  return (
    <section
      id="top"
      className="border-b border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-9 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
        {announcement?.enabled && announcement.text.trim() && (
          <div className="mb-6 sm:mb-10 flex items-center gap-2.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3.5 py-2.5 text-xs">
            <span className="font-semibold text-[var(--fa-primary)] shrink-0">
              {isAr ? 'إشعار رسمي' : 'Official Notice'}
            </span>
            <span className="text-[var(--fa-muted)] truncate">{announcement.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Primary Official Statement */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5 sm:space-y-6 lg:col-span-7"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="text-xs font-semibold tracking-wide text-[var(--fa-primary)]">
                {t.hero.kicker}
              </p>
              {welcomeBadge && (
                <span className="rounded border border-[var(--fa-border)] bg-[var(--fa-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--fa-muted)]">
                  {welcomeBadge}
                </span>
              )}
            </div>

            <h1
              className="font-display font-semibold leading-[1.22] tracking-tight text-[var(--fa-text)]"
              style={{ fontSize: 'clamp(1.7rem, 3.6vw, 3rem)', textWrap: 'balance' }}
            >
              {t.hero.headline}
            </h1>

            <p className="max-w-2xl text-[15px] sm:text-base leading-[1.85] text-[var(--fa-muted)]">
              {t.hero.subheadline}
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
              <a
                href="#applications"
                onClick={(e) => handleLink(e, '#applications')}
                className="inline-flex min-h-[48px] sm:min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[var(--fa-primary)] px-6 text-sm font-semibold text-[var(--fa-on-primary)] transition-colors hover:bg-[var(--fa-primary-deep)]"
              >
                <span>{t.hero.primaryCta}</span>
                <ForwardArrow size={16} aria-hidden="true" />
              </a>

              <a
                href="#/about"
                onClick={(e) => handleLink(e, '#/about')}
                className="inline-flex min-h-[48px] sm:min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-5 text-sm font-medium text-[var(--fa-text)] transition-colors hover:border-[var(--fa-primary)]"
              >
                <FileText size={15} aria-hidden="true" className="text-[var(--fa-muted)]" />
                <span>{t.hero.secondaryCta}</span>
              </a>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-6 border-t border-[var(--fa-border)] pt-5 sm:pt-7 max-w-lg">
              <div>
                <p className="font-display text-xl sm:text-2xl font-semibold tabular-nums text-[var(--fa-text)]">
                  {applications.length}
                </p>
                <p className="mt-1 text-[11px] sm:text-xs text-[var(--fa-muted)]">
                  {isAr ? 'إجمالي المشاريع' : 'Total Projects'}
                </p>
              </div>
              <div>
                <p className="font-display text-xl sm:text-2xl font-semibold tabular-nums text-[var(--fa-text)]">
                  {publishedCount}
                </p>
                <p className="mt-1 text-[11px] sm:text-xs text-[var(--fa-muted)]">
                  {isAr ? 'إصدارات منشورة' : 'Published'}
                </p>
              </div>
              <div>
                <p className="font-display text-xl sm:text-2xl font-semibold tabular-nums text-[var(--fa-text)]">
                  {inDevCount}
                </p>
                <p className="mt-1 text-[11px] sm:text-xs text-[var(--fa-muted)]">
                  {isAr ? 'قيد التطوير' : 'In Development'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Clean Institutional Overview Card */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-4 sm:p-7 space-y-5 sm:space-y-6">
              <div className="flex items-center gap-3 border-b border-[var(--fa-border)] pb-4 sm:pb-5">
                <GeometricLogo
                  size={36}
                  darkSurface={sanctuaryMode}
                  animateLogo={false}
                  label={t.logoPlaceholderNote}
                />
                <div className="min-w-0">
                  <h2 className="font-display text-base sm:text-lg font-semibold text-[var(--fa-text)]">
                    {t.brandName}
                  </h2>
                  <p className="text-[11px] sm:text-xs text-[var(--fa-muted)]">
                    {customHeroSlogan ||
                      (isAr
                        ? 'تأسست في يناير 2026 · بإشراف Mohammed Elsir'
                        : 'Founded January 2026 · Led by Mohammed Elsir')}
                  </p>
                </div>
              </div>

              {(customHeroVideo || customHeroImage) && (
                <div className="overflow-hidden rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)]">
                  {customHeroVideo ? (
                    <video
                      src={customHeroVideo}
                      poster={customHeroImage || undefined}
                      controls
                      muted
                      playsInline
                      className="aspect-video w-full object-cover"
                    />
                  ) : (
                    <img
                      src={customHeroImage}
                      alt={customHeroSlogan || t.brandName}
                      className="aspect-video w-full object-cover"
                      loading="eager"
                    />
                  )}
                </div>
              )}

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[var(--fa-primary)]" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-semibold text-[var(--fa-text)]">
                      {isAr ? 'نشر موثق وشفاف' : 'Documented Publishing'}
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                      {isAr
                        ? 'تُعرض بيانات كل تطبيق وروابط تحميله الفعلية فقط عند اكتمال المراجعة والاعتماد الرسمي.'
                        : 'Each product displays accurate status details and official download links once approved.'}
                    </p>
                  </div>
                </div>

                {wirdApp && onInspectApp && (
                  <div className="rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3.5 sm:p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <AppIcon app={wirdApp} size={38} />
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-[var(--fa-muted)]">
                            {isAr ? 'أبرز تطبيقات المنصة' : 'Featured Application'}
                          </p>
                          <p className="truncate font-display text-sm font-semibold text-[var(--fa-text)]">
                            {wirdApp.name[lang]}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onInspectApp(wirdApp)}
                        className="inline-flex min-h-[44px] sm:min-h-[38px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-4 text-xs font-semibold text-[var(--fa-primary)] transition-colors hover:border-[var(--fa-primary)] cursor-pointer shrink-0"
                      >
                        <span>{isAr ? 'فتح الصفحة' : 'Open'}</span>
                        <ForwardArrow size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[var(--fa-border)] pt-3 text-xs text-[var(--fa-muted)]">
                <a
                  href="#/privacy"
                  onClick={(e) => handleLink(e, '#/privacy')}
                  className="inline-flex min-h-[38px] items-center hover:text-[var(--fa-primary)] transition-colors"
                >
                  {isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}
                </a>
                <a
                  href="#/terms"
                  onClick={(e) => handleLink(e, '#/terms')}
                  className="inline-flex min-h-[38px] items-center hover:text-[var(--fa-primary)] transition-colors"
                >
                  {isAr ? 'شروط الاستخدام' : 'Terms of Use'}
                </a>
                <a
                  href="#contact"
                  onClick={(e) => handleLink(e, '#contact')}
                  className="inline-flex min-h-[38px] items-center hover:text-[var(--fa-primary)] transition-colors"
                >
                  {isAr ? 'المراسلة الرسمية' : 'Contact'}
                </a>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Horizontal Directory Shortcut Strip (scrollable on mobile, grid on desktop) */}
        {applications.length > 0 && onInspectApp && (
          <div className="mt-10 sm:mt-14 border-t border-[var(--fa-border)] pt-6 sm:pt-8">
            <div className="mb-3.5 flex items-center justify-between gap-3">
              <h2 className="text-xs font-semibold text-[var(--fa-muted)]">
                {isAr ? 'وصول مباشر إلى تطبيقات المنصة' : 'Direct Access to Applications'}
              </h2>
              <a
                href="#applications"
                onClick={(e) => handleLink(e, '#applications')}
                className="text-xs font-medium text-[var(--fa-primary)] hover:underline whitespace-nowrap"
              >
                {isAr ? 'الدليل الكامل' : 'Full directory'}
              </a>
            </div>
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 sm:grid sm:grid-cols-2 lg:grid-cols-5 sm:gap-3 sm:overflow-visible">
              {applications.slice(0, 5).map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => onInspectApp(app)}
                  className="flex min-h-[56px] min-w-[205px] shrink-0 sm:min-w-0 items-center gap-3 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] p-3 text-start transition-colors hover:border-[var(--fa-primary)] cursor-pointer"
                >
                  <AppIcon app={app} size={34} />
                  <div className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-[var(--fa-text)]">
                      {app.name[lang]}
                    </span>
                    <span className="block truncate text-[11px] text-[var(--fa-muted)]">
                      {t.catalog.statusLabels[app.status]}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
