import { useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Pause,
  Play,
  Smartphone,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type { WirdPromoCardSlot, WirdSubRoute } from '../../data/wirdHqData';

/**
 * Geometric, crescent-free brand emblem for WIRD | وِرد.
 * Inspired by serene symmetry and layered book pages (representing a daily wird).
 */
export function WirdBrandEmblem({
  size = 36,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="40" height="40" rx="11" fill="var(--wird-emerald)" />
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="9.5"
        stroke="var(--wird-gold)"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      <rect
        x="12"
        y="12"
        width="16"
        height="16"
        rx="3"
        transform="rotate(45 20 20)"
        stroke="var(--wird-gold)"
        strokeWidth="1.5"
      />
      <rect
        x="13.5"
        y="13.5"
        width="13"
        height="13"
        rx="2"
        stroke="#F6F2E8"
        strokeOpacity="0.92"
        strokeWidth="1.4"
      />
      <path
        d="M20 14.2V25.8M14.2 20H25.8"
        stroke="#F6F2E8"
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20" r="2.2" fill="var(--wird-gold)" />
    </svg>
  );
}

/**
 * Gentle scroll-reveal wrapper using compositor-only transform and opacity.
 */
export function WirdReveal({
  children,
  delay = 0,
  className = '',
  reducedMotion = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  reducedMotion?: boolean;
}) {
  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Reserved media container designed explicitly to wait for official WIRD imagery.
 * Never renders fabricated/random/stock imagery.
 */
export function WirdReservedMediaSlot({
  imageUrl,
  alt,
  labelAr,
  labelEn,
  recommendedSize,
  lang,
  variant = 'banner',
  aspectClass = 'aspect-[16/9]',
  className = '',
}: {
  imageUrl: string | null;
  alt: string;
  labelAr: string;
  labelEn: string;
  recommendedSize: string;
  lang: Language;
  variant?: 'hero' | 'phone' | 'banner' | 'card';
  aspectClass?: string;
  className?: string;
}) {
  const isAr = lang === 'ar';

  if (imageUrl) {
    return (
      <div className={`relative overflow-hidden rounded-2xl bg-[var(--wird-bg-soft)] ${aspectClass} ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={isAr ? labelAr : labelEn}
      className={`relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[var(--wird-border-gold)] bg-[var(--wird-surface)] text-center ${aspectClass} ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,var(--wird-gold-soft),transparent_55%),radial-gradient(circle_at_75%_85%,var(--wird-emerald-soft),transparent_60%)]"
      />
      <div className="relative z-10 flex flex-col items-center gap-3 px-6 py-5">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]">
          {variant === 'phone' ? (
            <Smartphone className="h-5 w-5" strokeWidth={1.6} />
          ) : (
            <ImagePlus className="h-5 w-5" strokeWidth={1.6} />
          )}
        </span>
        <div className="space-y-1 max-w-[260px]">
          <p className="text-sm font-semibold text-[var(--wird-ink)] leading-snug">
            {isAr ? labelAr : labelEn}
          </p>
          <p className="text-xs text-[var(--wird-muted)] leading-relaxed">
            {isAr
              ? 'مساحة محجوزة للصورة الرسمية — بانتظار استلام الملف'
              : 'Reserved slot — awaiting official artwork'}
          </p>
        </div>
        <span className="text-[11px] font-medium text-[var(--wird-muted)] tabular-nums" dir="ltr">
          {recommendedSize}
        </span>
      </div>
    </div>
  );
}

/**
 * Calm, controllable horizontal promotional strip.
 * Supports pause/play toggle, manual scroll buttons, touch swipe, and reduced motion.
 */
export function WirdPromoStrip({
  slots,
  lang,
  onNavigate,
  reducedMotion = false,
}: {
  slots: WirdPromoCardSlot[];
  lang: Language;
  onNavigate: (route: WirdSubRoute) => void;
  reducedMotion?: boolean;
}) {
  const isAr = lang === 'ar';
  const [paused, setPaused] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const nudgeScroll = (direction: 'prev' | 'next') => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = 360;
    const sign = direction === 'next' ? 1 : -1;
    el.scrollBy({ left: isAr ? -sign * distance : sign * distance, behavior: 'smooth' });
  };

  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-[var(--wird-ink)]">
            {isAr ? 'شريط الإعلانات والمحتوى الترويجي' : 'Promotional Highlights Strip'}
          </h3>
          <p className="text-xs text-[var(--wird-muted)]">
            {isAr
              ? 'مساحات عرض هادئة قابلة للإيقاف والتنقل اليدوي — جاهزة لاستقبال التصاميم الرسمية.'
              : 'Calm, controllable slots ready to display official campaign artwork.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? (isAr ? 'تشغيل الحركة' : 'Resume motion') : (isAr ? 'إيقاف الحركة' : 'Pause motion')}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] px-3.5 text-xs font-medium text-[var(--wird-ink)] transition-colors hover:border-[var(--wird-border-gold)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span>{paused ? (isAr ? 'تشغيل' : 'Play') : (isAr ? 'إيقاف' : 'Pause')}</span>
          </button>
          <button
            type="button"
            onClick={() => nudgeScroll('prev')}
            aria-label={isAr ? 'السابق' : 'Previous'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] text-[var(--wird-ink)] transition-colors hover:border-[var(--wird-border-gold)] cursor-pointer"
          >
            {isAr ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => nudgeScroll('next')}
            aria-label={isAr ? 'التالي' : 'Next'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] text-[var(--wird-ink)] transition-colors hover:border-[var(--wird-border-gold)] cursor-pointer"
          >
            {isAr ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="relative overflow-x-auto pb-2 [scrollbar-width:thin]"
      >
        <div
          dir="ltr"
          data-paused={paused || reducedMotion ? 'true' : 'false'}
          className={reducedMotion ? 'flex gap-4' : 'wird-strip-track gap-4'}
        >
          {(reducedMotion ? slots : [...slots, ...slots]).map((slot, idx) => (
            <article
              key={`${slot.id}-${idx}`}
              dir={isAr ? 'rtl' : 'ltr'}
              className="w-[330px] sm:w-[400px] shrink-0 rounded-2xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-4 transition-transform duration-200 hover:-translate-y-0.5"
            >
              {slot.imageUrl ? (
                <div className="flex items-center gap-4">
                  <div className="w-[96px] shrink-0 overflow-hidden rounded-[18px] border border-[var(--wird-border)] bg-[var(--wird-bg-soft)] p-1">
                    <div className="aspect-[720/1560] w-full overflow-hidden rounded-[14px]">
                      <img
                        src={slot.imageUrl}
                        alt={isAr ? slot.titleAr : slot.titleEn}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <p className="text-[11px] font-medium text-[var(--wird-gold)]">
                      {isAr ? 'لقطة رسمية' : 'Official Screen'}
                    </p>
                    <h4 className="text-sm font-semibold text-[var(--wird-ink)] leading-snug">
                      {isAr ? slot.titleAr : slot.titleEn}
                    </h4>
                    <p className="text-xs leading-relaxed text-[var(--wird-muted)] line-clamp-3">
                      {isAr ? slot.descriptionAr : slot.descriptionEn}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate(slot.targetRoute)}
                      className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-[var(--wird-emerald)] dark:text-[var(--wird-gold)] hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{isAr ? slot.ctaLabelAr : slot.ctaLabelEn}</span>
                      <ForwardArrow className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <WirdReservedMediaSlot
                    imageUrl={slot.imageUrl}
                    alt={isAr ? slot.titleAr : slot.titleEn}
                    labelAr={slot.titleAr}
                    labelEn={slot.titleEn}
                    recommendedSize={slot.recommendedSize}
                    lang={lang}
                    variant="card"
                    aspectClass="aspect-[16/9]"
                  />
                  <div className="mt-4 space-y-2">
                    <h4 className="text-sm font-semibold text-[var(--wird-ink)] line-clamp-1">
                      {isAr ? slot.titleAr : slot.titleEn}
                    </h4>
                    <p className="text-xs leading-relaxed text-[var(--wird-muted)] line-clamp-2">
                      {isAr ? slot.descriptionAr : slot.descriptionEn}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate(slot.targetRoute)}
                      className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-[var(--wird-emerald)] dark:text-[var(--wird-gold)] hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{isAr ? slot.ctaLabelAr : slot.ctaLabelEn}</span>
                      <ForwardArrow className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
