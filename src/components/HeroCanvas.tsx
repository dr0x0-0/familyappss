import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDownLeft,
  ArrowDownRight,
  Film,
  Gamepad2,
  Layers,
  Moon,
  Palette,
  Search,
  Sun,
} from 'lucide-react';
import type { ApplicationItem, Language } from '../types/ecosystem';
import type { MotionConfig } from '../types/studio';
import { useResolvedCopy, useSiteOverrides } from '../context/SiteLiveContentContext';
import { GeometricLogo } from './GeometricLogo';
import { AmbientBackdrop } from './AmbientBackdrop';
import { AppIcon } from './AppIcon';
import { PWAInstallButton } from './PWAInstallButton';
import { parseVideoUrl, resolveCustomExternalImageUrl } from '../utils/mediaParser';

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
}

export const HeroCanvas: React.FC<HeroCanvasProps> = ({
  lang,
  sanctuaryMode,
  onToggleSanctuary,
  onOpenStudio,
  isOwner = false,
  announcement,
  heroMedia,
  motionConfig,
  replaySeed,
  reducedMotion,
  applications = [],
  onInspectApp,
  onOpenSpotlight,
}) => {
  const t = useResolvedCopy(lang);
  const overrides = useSiteOverrides();
  const isRtl = lang === 'ar';
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });
  const [customImageFailed, setCustomImageFailed] = useState(false);

  const customHeroImage = resolveCustomExternalImageUrl(heroMedia?.imageUrl);
  const activeHeroVideo = heroMedia?.videoUrl?.trim() || '';
  const parsedHeroVideo = activeHeroVideo
    ? parseVideoUrl(activeHeroVideo, { autoPlayMuted: true })
    : null;

  useEffect(() => {
    setCustomImageFailed(false);
  }, [customHeroImage]);

  const activeSlogan =
    heroMedia?.slogan?.trim() ||
    (isRtl
      ? 'التقنية بروح العائلة — تطبيقات مترابطة، تجربة هادئة، وإتقان يرافق يومك'
      : 'Technology with a Family Spirit — connected applications, calm craft, and everyday clarity.');

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || e.pointerType === 'touch' || motionConfig.parallaxDepth === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    const nextX = Math.round(relX * motionConfig.parallaxDepth);
    const nextY = Math.round(relY * motionConfig.parallaxDepth);
    setPointerOffset((prev) =>
      prev.x === nextX && prev.y === nextY ? prev : { x: nextX, y: nextY }
    );
  };

  const handlePointerLeave = () => {
    setPointerOffset({ x: 0, y: 0 });
  };

  const orbitDuration = Math.max(12, Math.round(60 / Math.max(0.4, motionConfig.speed)));
  const enterDuration = Number((0.46 / Math.max(0.4, motionConfig.speed)).toFixed(3));

  return (
    <section
      id="top"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden border-b border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] transition-colors duration-300"
    >
      {/* Subtle Architectural Accent Plane */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 end-0 w-full lg:w-[46%] bg-[var(--fa-bg-alt)]/70 transition-colors duration-300"
      />

      {/* Interactive 60fps Particle Constellation Layer */}
      <AmbientBackdrop
        enabled={motionConfig.particlesEnabled}
        particleCount={motionConfig.particleCount}
        speed={motionConfig.speed}
        reducedMotion={reducedMotion}
      />

      {/* Ambient slowly rotating astrolabe geometry */}
      {!reducedMotion && motionConfig.orbitsEnabled && (
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 420 420"
          fill="none"
          animate={{ rotate: 360 }}
          transition={{ duration: orbitDuration, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute -top-24 -end-20 h-[440px] w-[440px] opacity-25"
        >
          <circle
            cx="210"
            cy="210"
            r="190"
            stroke="var(--fa-primary)"
            strokeOpacity="0.3"
            strokeDasharray="6 10"
            strokeWidth="1.2"
          />
          <circle
            cx="210"
            cy="210"
            r="138"
            stroke="var(--fa-accent)"
            strokeOpacity="0.48"
            strokeWidth="1"
          />
          <circle cx="210" cy="20" r="4.5" fill="var(--fa-accent)" />
        </motion.svg>
      )}

      <div className="relative mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20 space-y-12">
        {announcement?.enabled && announcement.text.trim() && (
          <div className="rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] px-4 py-2.5 text-xs font-medium text-[var(--fa-text)] flex items-center justify-between gap-3">
            <span className="font-semibold text-[var(--fa-accent)]">
              {lang === 'ar' ? 'تحديث المنظومة' : 'Ecosystem Update'}
            </span>
            <span className="flex-1 truncate">{announcement.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Primary Typographic Column */}
          <motion.div
            key={`hero-text-${replaySeed}-${motionConfig.entranceStyle}`}
            initial={
              reducedMotion
                ? false
                : motionConfig.entranceStyle === 'glide'
                ? { opacity: 0, x: isRtl ? 28 : -28 }
                : motionConfig.entranceStyle === 'spring'
                ? { opacity: 0, scale: 0.94, y: 20 }
                : { opacity: 0, y: 18 }
            }
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            transition={
              motionConfig.entranceStyle === 'spring'
                ? { type: 'spring', stiffness: motionConfig.stiffness, damping: motionConfig.damping }
                : { duration: enterDuration, ease: [0.16, 1, 0.3, 1] }
            }
            className="flex flex-col justify-between gap-7 lg:col-span-6"
          >
            <div className="space-y-5">
              <p className="text-xs font-semibold tracking-wider text-[var(--fa-accent)] uppercase">
                {t.hero.kicker}
              </p>

              <h1
                className="font-display font-semibold leading-[1.12] tracking-tight max-w-xl"
                style={{
                  fontSize: 'clamp(2.2rem, 4vw, 3.4rem)',
                  textWrap: 'balance',
                }}
              >
                {t.hero.headline}
              </h1>

              <p className="max-w-xl text-base leading-relaxed sm:text-[17px] text-[var(--fa-muted)]">
                {t.hero.subheadline}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--fa-border)] text-xs leading-relaxed">
                <div className="space-y-1">
                  <strong className="block font-semibold text-[var(--fa-primary)]">
                    {isRtl ? '01 · هوية واحدة وتجارب مستقلة' : '01 · Unified Craft, Clear Roles'}
                  </strong>
                  <p className="text-[var(--fa-muted)]">
                    {isRtl
                      ? 'تجمع المنظومة بين الأذكار والتحفيز والأدوات والألعاب والكتابة والتعلّم دون تداخل مزعج أو ضوضاء.'
                      : 'Spiritual reflection, utilities, word games, writing tools, and structured study—all cleanly separated yet harmonised.'}
                  </p>
                </div>
                <div className="space-y-1">
                  <strong className="block font-semibold text-[var(--fa-primary)]">
                    {isRtl ? '02 · لغة عربية وإنجليزية متقنة' : '02 · Native Bilingual Engineering'}
                  </strong>
                  <p className="text-[var(--fa-muted)]">
                    {isRtl
                      ? 'كل شاشة وإعلان وتطبيق مصمم بعناية ليعمل بسلاسة كاملة بالاتجاهين مع وضع ليلي زمردي ونهاري عاجي.'
                      : 'Designed from the ground up for Arabic RTL and English LTR parity, paired with Daylight Ivory & Night Sanctuary lighting.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <motion.a
                href="#applications"
                whileHover={reducedMotion ? undefined : { y: -2, scale: 1.02 }}
                whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="inline-flex min-h-[44px] items-center gap-2 bg-[var(--fa-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>{t.hero.primaryCta}</span>
                {isRtl ? (
                  <ArrowDownLeft size={16} aria-hidden="true" />
                ) : (
                  <ArrowDownRight size={16} aria-hidden="true" />
                )}
              </motion.a>

              <motion.a
                href="#video-billboards"
                whileHover={reducedMotion ? undefined : { y: -2 }}
                whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2.5 text-sm font-medium border border-[var(--fa-border-strong)] bg-[var(--fa-surface)]/90 text-[var(--fa-text)] hover:border-[var(--fa-accent)] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <Film size={15} aria-hidden="true" className="text-[var(--fa-accent)]" />
                <span>{isRtl ? 'العروض الحية' : 'Video Reels'}</span>
              </motion.a>

              <motion.a
                href="#poster-ads"
                whileHover={reducedMotion ? undefined : { y: -2 }}
                whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2.5 text-sm font-medium border border-[var(--fa-border)] bg-[var(--fa-surface)]/90 text-[var(--fa-text)] hover:border-[var(--fa-accent)] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <Layers size={15} aria-hidden="true" className="text-[var(--fa-accent)]" />
                <span>{isRtl ? 'ملصقات الشعارات' : 'Ad Posters'}</span>
              </motion.a>

              <motion.a
                href="#games"
                whileHover={reducedMotion ? undefined : { y: -2 }}
                whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2.5 text-sm font-medium border border-[var(--fa-border-strong)] text-[var(--fa-accent)] hover:bg-[var(--fa-surface)] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <Gamepad2 size={15} aria-hidden="true" />
                <span>{t.hero.gamesCta}</span>
              </motion.a>

              {onOpenSpotlight && (
                <motion.button
                  type="button"
                  onClick={onOpenSpotlight}
                  whileHover={reducedMotion ? undefined : { y: -2 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                  style={{ borderRadius: 'var(--fa-radius)' }}
                  className="inline-flex min-h-[44px] items-center gap-2 px-3.5 py-2.5 text-sm font-medium border border-[var(--fa-border)] bg-[var(--fa-surface)]/80 text-[var(--fa-text)] hover:border-[var(--fa-primary)] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Search size={15} aria-hidden="true" />
                  <span>{isRtl ? 'بحث' : 'Search'}</span>
                  <span className="font-mono text-[11px] opacity-65">⌘K</span>
                </motion.button>
              )}

              <PWAInstallButton lang={lang} variant="hero" />

              {isOwner && (
                <motion.button
                  type="button"
                  data-testid="hero-studio-btn"
                  onClick={onOpenStudio}
                  whileHover={reducedMotion ? undefined : { y: -2 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                  style={{ borderRadius: 'var(--fa-radius)' }}
                  className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2.5 text-sm font-semibold border border-[var(--fa-border-strong)] bg-[var(--fa-accent)] text-[var(--fa-on-accent)] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Palette size={15} aria-hidden="true" />
                  <span>{t.hero.studioCta}</span>
                </motion.button>
              )}
            </div>
          </motion.div>

          {/* Pure Welcome Poster Visual: Ecosystem Emblem + Brand Mark + Adopted Slogan (Zero duplicate video reels) */}
          <motion.div
            key={`hero-welcome-${replaySeed}`}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              type: 'spring',
              stiffness: motionConfig.stiffness,
              damping: motionConfig.damping,
            }}
            className="relative flex flex-col justify-between gap-4 lg:col-span-6"
          >
            <div
              className="relative overflow-hidden border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] text-[var(--fa-text)] p-3 sm:p-4 transition-colors duration-300 lg:h-full flex flex-col justify-between gap-3"
              style={{
                borderRadius: 'var(--fa-radius)',
                transform: reducedMotion
                  ? undefined
                  : `translate3d(${pointerOffset.x * 0.25}px, ${pointerOffset.y * 0.25}px, 0)`,
                transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {/* Welcome Frame */}
              <div
                className="relative flex-1 min-h-[340px] sm:min-h-[380px] w-full overflow-hidden rounded-xl border border-[var(--fa-border)] flex flex-col items-center justify-center text-center p-6 sm:p-10"
                style={{
                  background: sanctuaryMode
                    ? 'linear-gradient(155deg, #102B21 0%, #163E2E 60%, #112A20 100%)'
                    : 'linear-gradient(155deg, #FCF9F2 0%, #F2EBDC 58%, #EAE1CE 100%)',
                }}
              >
                {parsedHeroVideo ? (
                  parsedHeroVideo.kind === 'youtube' || parsedHeroVideo.kind === 'vimeo' ? (
                    <iframe
                      src={parsedHeroVideo.embedUrl}
                      title={t.hero.imageCaption}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0 rounded-lg"
                    />
                  ) : (
                    <video
                      src={parsedHeroVideo.src}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="h-full w-full object-cover rounded-lg bg-black"
                    />
                  )
                ) : customHeroImage && !customImageFailed ? (
                  <img
                    src={customHeroImage}
                    alt={t.hero.imageCaption}
                    referrerPolicy="no-referrer"
                    onError={() => setCustomImageFailed(true)}
                    className="h-full w-full object-cover rounded-lg"
                  />
                ) : (
                  <>
                    {/* Delicate inner architectural seal border */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-3 sm:inset-4 rounded-lg border border-[var(--fa-accent)]/35"
                    />

                    {/* Corner geometric hairlines */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 400 280"
                      fill="none"
                      className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
                    >
                      <circle
                        cx="200"
                        cy="125"
                        r="96"
                        stroke="var(--fa-accent)"
                        strokeDasharray="4 7"
                        strokeWidth="1"
                      />
                      <circle
                        cx="200"
                        cy="125"
                        r="134"
                        stroke="var(--fa-primary)"
                        strokeOpacity="0.45"
                        strokeWidth="0.9"
                      />
                    </svg>

                    <div className="relative z-10 flex flex-col items-center gap-5 max-w-md">
                      {/* Prominent Redesigned Family Apps Emblem */}
                      <motion.div
                        animate={
                          reducedMotion || !motionConfig.emblemMotionEnabled
                            ? undefined
                            : { y: [0, -5, 0] }
                        }
                        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                      >
                        <GeometricLogo
                          size={88}
                          unfolded={sanctuaryMode}
                          darkSurface={sanctuaryMode}
                          animateLogo={motionConfig.emblemMotionEnabled}
                          label={t.logoPlaceholderNote}
                        />
                      </motion.div>

                      {/* Brand & Ecosystem Title */}
                      <div className="space-y-1.5">
                        <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--fa-accent)]">
                          {(isRtl
                            ? overrides?.hero.welcomeBadgeAr || overrides?.hero.welcomeBadgeEn
                            : overrides?.hero.welcomeBadgeEn || overrides?.hero.welcomeBadgeAr) ||
                            (isRtl ? 'مرحباً بكم في' : 'WELCOME TO')}
                        </span>
                        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--fa-text)]">
                          {t.brandName}
                        </h2>
                        <span className="block text-xs font-semibold text-[var(--fa-primary)]">
                          {t.logoPlaceholderNote}
                        </span>
                      </div>

                      <div className="h-[2px] w-14 bg-[var(--fa-accent)]/75" />

                      {/* Adopted Slogan / Advertising Statement */}
                      <p className="font-display text-sm sm:text-base font-medium leading-relaxed text-[var(--fa-text)]/90">
                        “{activeSlogan}”
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Clean Theme Lighting Toggle Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/85 px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-xs text-[var(--fa-muted)] min-w-0">
                  <GeometricLogo
                    size={22}
                    unfolded={sanctuaryMode}
                    darkSurface={sanctuaryMode}
                    animateLogo={false}
                    label={t.logoPlaceholderNote}
                  />
                  <span className="truncate font-medium">
                    {isRtl ? 'الهوية المعتمدة للمنظومة · 2026' : 'Official Ecosystem Identity · 2026'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onToggleSanctuary}
                  aria-pressed={sanctuaryMode}
                  aria-label={t.hero.crestHint}
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] transition-colors cursor-pointer shrink-0"
                >
                  {sanctuaryMode ? (
                    <Moon size={13} aria-hidden="true" className="text-[var(--fa-accent)]" />
                  ) : (
                    <Sun size={13} aria-hidden="true" className="text-[var(--fa-accent)]" />
                  )}
                  <span className="whitespace-nowrap">
                    {sanctuaryMode ? t.hero.sanctuaryActive : t.hero.daylightActive}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Unified Ecosystem Product Identity Quick Strip */}
        {applications.length > 0 && (
          <div className="border-t border-[var(--fa-border)] pt-7">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span className="text-xs font-semibold tracking-wider text-[var(--fa-accent)] uppercase">
                {lang === 'ar'
                  ? 'منتجات وتجارب منظومة Family Apps'
                  : 'Unified Ecosystem Suite'}
              </span>
              <span className="text-xs text-[var(--fa-muted)]">
                {lang === 'ar'
                  ? 'انقر على أي تطبيق لاستعراض صفحته ومعاينته الحية'
                  : 'Select any application to explore its profile and live preview'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-3">
              {applications.slice(0, 9).map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => onInspectApp?.(app)}
                  style={{ borderRadius: 'var(--fa-radius)' }}
                  className="group flex flex-col items-center gap-2 border border-[var(--fa-border)] bg-[var(--fa-surface)]/85 p-3 text-center hover:border-[var(--fa-accent)] hover:bg-[var(--fa-surface)] transition-all cursor-pointer"
                >
                  <div className="transition-transform duration-200 group-hover:scale-105">
                    <AppIcon app={app} size={42} />
                  </div>
                  <div className="min-w-0 w-full">
                    <span className="block truncate font-display text-xs font-semibold text-[var(--fa-text)] group-hover:text-[var(--fa-primary)]">
                      {app.name[lang]}
                    </span>
                    <span className="block truncate text-[10px] text-[var(--fa-muted)]">
                      {t.catalog.categoryLabels[app.category]}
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
