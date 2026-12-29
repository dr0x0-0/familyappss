import React, { useMemo, useState } from 'react';
import {
  ArrowUpLeft,
  ArrowUpRight,
  Calendar,
  ExternalLink,
  Layers,
  Pin,
  RefreshCw,
  X,
} from 'lucide-react';
import type { ApplicationItem, Language } from '../types/ecosystem';
import type { PromotionBoardItem, PromotionType } from '../types/promotions';
import { PROMOTIONS_STARTER_ITEMS } from '../data/promotionsStarter';
import { LivePromoReel } from './LivePromoReel';
import { TypographicPoster } from './TypographicPoster';
import { parseVideoUrl } from '../utils/mediaParser';
import { isSafeExternalUrl } from '../utils/validation';

interface PromotionsShowcaseBoardProps {
  lang: Language;
  promotions: PromotionBoardItem[];
  applications: ApplicationItem[];
  reducedMotion?: boolean;
  onInspectApp: (app: ApplicationItem) => void;
  onNavigateSection: (href: string) => void;
}

const UPDATE_TYPE_META: Record<
  Exclude<PromotionType, 'ad'>,
  { en: string; ar: string; Icon: React.ComponentType<{ size?: number; className?: string }> }
> = {
  app_update: { en: 'App Updates', ar: 'تحديثات التطبيقات', Icon: RefreshCw },
  changelog: { en: 'Platform Changes', ar: 'تغييرات المنظومة', Icon: Layers },
  occasion: { en: 'Occasions & Events', ar: 'المناسبات والفعاليات', Icon: Calendar },
};

const EXTRA_VIDEO_SPOTS: PromotionBoardItem[] = [
  {
    id: 'spot-motivation-stories',
    type: 'ad',
    titleEn: 'Motivation Dose · Calm Words & Bookmarks',
    titleAr: 'جرعة تحفيز · عبارات متزنة تمنح يومك دفعة صافية',
    sloganEn: 'Honest daily encouragement with instant favorite saving.',
    sloganAr: 'رسائل تحفيزية قصيرة وتأملات إيجابية صافية بدون ضجيج.',
    summaryEn:
      'Crisp daily encouragement cards and personal favorites designed to bring calm steadiness to your routine.',
    summaryAr:
      'بطاقات قراءة مريحة للعين مع حفظ سريع للعبارات المفضلة وحزمة أندرويد مجانية.',
    badgeLabelEn: 'Motivation Dose',
    badgeLabelAr: 'جرعة تحفيز APK',
    appId: 'motivation-dose',
    mediaKind: 'live_reel',
    imageUrl: '',
    videoUrl: '',
    reelTheme: 'golden_occasion',
    ctaLabelEn: 'Inspect Motivation Dose',
    ctaLabelAr: 'افتح جرعة تحفيز',
    ctaUrl: '?app=motivation-dose',
    eventDateLabel: 'v1.3 Android',
    pinned: false,
    active: true,
    displayOrder: 21,
  },
  {
    id: 'spot-flash-storage',
    type: 'ad',
    titleEn: 'FLASH · Transparent Android Storage Overview',
    titleAr: 'فلاش (FLASH) · رؤية واضحة لمساحة تخزين الهاتف',
    sloganEn: 'Break down oversized folders and clean temporary clutter under your confirmation.',
    sloganAr: 'استعرض الملفات الكبيرة والمخلفات المؤقتة بموافقتك اليدوية المباشرة.',
    summaryEn:
      'Understand exactly what occupies device space and review cleanup candidates safely without inflated promises.',
    summaryAr:
      'أداة تخزين عملية تعرض الحجم الحقيقي لكل فئة وتمنحك القرار الكامل قبل الحذف.',
    badgeLabelEn: 'FLASH Utility',
    badgeLabelAr: 'فلاش · Android APK',
    appId: 'flash',
    mediaKind: 'live_reel',
    imageUrl: '',
    videoUrl: '',
    reelTheme: 'emerald_crest',
    ctaLabelEn: 'Open FLASH',
    ctaLabelAr: 'افتح صفحة فلاش',
    ctaUrl: '?app=flash',
    eventDateLabel: 'v1.0 Android',
    pinned: false,
    active: true,
    displayOrder: 22,
  },
  {
    id: 'spot-my-stories-calculator',
    type: 'ad',
    titleEn: 'My Stories & Modern Calculator · Everyday Utility Pair',
    titleAr: 'قصصي وآلة حاسبة حديثة · أدوات يومية عملية لنظام أندرويد',
    sloganEn: 'Local WhatsApp status organizing paired with sharp arithmetic precision.',
    sloganAr: 'حفظ حالات واتساب والأعمال محلياً بجانب حاسبة رقمية عصرية دقيقة.',
    summaryEn:
      'Two focused Android utilities engineered with high readability, zero unnecessary permissions, and instant startup.',
    summaryAr:
      'أداتان مكتملتان لنظام أندرويد بخطوط واضحة وسرعة استجابة عالية في المهام اليومية.',
    badgeLabelEn: 'Utilities Pair',
    badgeLabelAr: 'قصصي والحاسب الحديث',
    appId: 'my-stories',
    mediaKind: 'live_reel',
    imageUrl: '',
    videoUrl: '',
    reelTheme: 'suite_showcase',
    ctaLabelEn: 'Open My Stories',
    ctaLabelAr: 'افتح تطبيق قصصي',
    ctaUrl: '?app=my-stories',
    eventDateLabel: 'Android APK',
    pinned: false,
    active: true,
    displayOrder: 23,
  },
  {
    id: 'spot-modern-calculator-calc',
    type: 'ad',
    titleEn: 'Modern Calculator · Fast Daily Math Without Clutter',
    titleAr: 'آلة حاسبة حديثة · الحسابات اليومية بوضوح وسرعة فورية',
    sloganEn: 'Try the live interactive keypad directly inside the product page.',
    sloganAr: 'شاشة معادلات واضحة وتجربة حسابية حية مباشرة داخل صفحة التطبيق.',
    summaryEn:
      'Clean key spacing, instant percentage evaluation, and an official Android APK package ready to install.',
    summaryAr:
      'تصميم منظم يمنع الأخطاء الرقمية ويعمل بالكامل دون الحاجة للاتصال بالإنترنت.',
    badgeLabelEn: 'Modern Calculator',
    badgeLabelAr: 'آلة حاسبة حديثة APK',
    appId: 'modern-calculator',
    mediaKind: 'live_reel',
    imageUrl: '',
    videoUrl: '',
    reelTheme: 'release_pulse',
    ctaLabelEn: 'Open Calculator',
    ctaLabelAr: 'افتح الحاسب الحديث',
    ctaUrl: '?app=modern-calculator',
    eventDateLabel: 'v1.2 Android',
    pinned: false,
    active: true,
    displayOrder: 24,
  },
];

const EXTRA_TEXT_POSTERS: PromotionBoardItem[] = [
  {
    id: 'poster-family-space-circle',
    type: 'ad',
    titleEn: 'Family App · Warm Belonging Without Public Noise',
    titleAr: 'تطبيق العائلة · مساحة دافئة تجمع الأحبة بعيداً عن صخب الشبكات',
    sloganEn: 'Private milestones, clean shared albums, and respectful simplicity.',
    sloganAr: 'خصوصية تامة، ومشاركات عائلية منظمة بواجهة ناعمة وسهلة للجميع.',
    summaryEn:
      'A calm private home crafted for families who value direct warmth over endless public feeds.',
    summaryAr:
      'بيت رقمي هادئ يجمع تفاصيل العائلة ومناسباتها في بيئة آمنة وخالية من الفوضى.',
    badgeLabelEn: 'Family Circle',
    badgeLabelAr: 'تطبيق العائلة',
    appId: 'family-app',
    mediaKind: 'image',
    imageUrl: '',
    videoUrl: '',
    reelTheme: 'suite_showcase',
    ctaLabelEn: 'Open Family App',
    ctaLabelAr: 'افتح تطبيق العائلة',
    ctaUrl: '?app=family-app',
    eventDateLabel: 'Shared Space',
    pinned: false,
    active: true,
    displayOrder: 31,
  },
  {
    id: 'poster-motivation-clarity',
    type: 'ad',
    titleEn: 'Motivation Dose · Grounded Encouragement Every Day',
    titleAr: 'جرعة تحفيز · عبارة صادقة في وقتها تصنع فارقاً في يومك',
    sloganEn: 'Short readable cards built with care, zero exaggerated hype.',
    sloganAr: 'بطاقات قراءة مقتضبة ومتزنة ترافق صباحك ومساءك بدون مبالغة.',
    summaryEn:
      'Curated daily reflections formatted cleanly for effortless reading and personal bookmarking.',
    summaryAr:
      'مقتطفات تحفيزية منتقاة بعناية مع إمكانية الحفظ والمراجعة في واجهة واضحة.',
    badgeLabelEn: 'Daily Mindset',
    badgeLabelAr: 'جرعة تحفيز',
    appId: 'motivation-dose',
    mediaKind: 'image',
    imageUrl: '',
    videoUrl: '',
    reelTheme: 'golden_occasion',
    ctaLabelEn: 'Inspect Motivation',
    ctaLabelAr: 'تصفح جرعة تحفيز',
    ctaUrl: '?app=motivation-dose',
    eventDateLabel: 'Daily Notes',
    pinned: false,
    active: true,
    displayOrder: 32,
  },
  {
    id: 'poster-darna-future',
    type: 'ad',
    titleEn: 'Darna AI · Structured Study Guidance Centered Around Understanding',
    titleAr: 'دارنا AI · مساعدة تعليمية ذكية تركّز على الفهم العميق',
    sloganEn: 'Organized explanations crafted for students, researchers, and lifelong learners.',
    sloganAr: 'شروحات متدرجة ومسارات مذاكرة واضحة بالعربية والإنجليزية.',
    summaryEn:
      'Thoughtful educational assistance designed with structured outlines and distraction-free focus.',
    summaryAr:
      'مساعد دراسي منظم يساعدك على الفهم والترتيب دون تشتيت الانتباه.',
    badgeLabelEn: 'Education AI',
    badgeLabelAr: 'التعليم الذكي',
    appId: 'darna-ai',
    mediaKind: 'image',
    imageUrl: '',
    videoUrl: '',
    reelTheme: 'release_pulse',
    ctaLabelEn: 'Explore Darna AI',
    ctaLabelAr: 'اكتشف دارنا AI',
    ctaUrl: '?app=darna-ai',
    eventDateLabel: 'Education',
    pinned: false,
    active: true,
    displayOrder: 33,
  },
];

export const PromotionsShowcaseBoard: React.FC<PromotionsShowcaseBoardProps> = ({
  lang,
  promotions,
  applications,
  reducedMotion = false,
  onInspectApp,
  onNavigateSection,
}) => {
  const isAr = lang === 'ar';
  const [selectedPosterModal, setSelectedPosterModal] = useState<PromotionBoardItem | null>(null);
  const [updatesFilter, setUpdatesFilter] = useState<'all' | Exclude<PromotionType, 'ad'>>('all');

  const activeSource = useMemo(() => {
    const cloudActive = promotions.filter((p) => p.active);
    return cloudActive.length > 0 ? cloudActive : PROMOTIONS_STARTER_ITEMS;
  }, [promotions]);

  // 1) Video Reels (Separated section, auto-playing, varied themes)
  const videoChannels = useMemo(() => {
    const fromActive = activeSource.filter(
      (item) => item.mediaKind === 'live_reel' || item.mediaKind === 'video'
    );
    const seen = new Set(fromActive.map((i) => i.id));
    const merged = [...fromActive];
    for (const extra of PROMOTIONS_STARTER_ITEMS.filter(
      (i) => i.mediaKind === 'live_reel' || i.mediaKind === 'video'
    )) {
      if (!seen.has(extra.id) && merged.length < 4) {
        merged.push(extra);
        seen.add(extra.id);
      }
    }
    for (const extra of EXTRA_VIDEO_SPOTS) {
      if (!seen.has(extra.id)) {
        merged.push(extra);
        seen.add(extra.id);
      }
    }
    return merged;
  }, [activeSource]);

  const [featuredVideoId, setFeaturedVideoId] = useState<string>('');
  const featuredVideo = useMemo(() => {
    return (
      videoChannels.find((v) => v.id === featuredVideoId) ??
      videoChannels.find((v) => v.pinned) ??
      videoChannels[0]
    );
  }, [videoChannels, featuredVideoId]);

  const secondaryVideos = useMemo(
    () => videoChannels.filter((v) => v.id !== featuredVideo?.id),
    [videoChannels, featuredVideo?.id]
  );

  // 2) Typographic Posters (Separated section, rich variations)
  const typographicPosters = useMemo(() => {
    const fromActive = activeSource.filter((item) => item.mediaKind === 'image');
    const seen = new Set(fromActive.map((i) => i.id));
    const merged = [...fromActive];
    for (const extra of PROMOTIONS_STARTER_ITEMS.filter((i) => i.mediaKind === 'image')) {
      if (!seen.has(extra.id)) {
        merged.push(extra);
        seen.add(extra.id);
      }
    }
    for (const extra of EXTRA_TEXT_POSTERS) {
      if (!seen.has(extra.id)) {
        merged.push(extra);
        seen.add(extra.id);
      }
    }
    return merged;
  }, [activeSource]);

  // 3) Updates, Changelogs & Occasions
  const updatesAndOccasions = useMemo(() => {
    const fromActive = activeSource.filter((item) => item.type !== 'ad');
    const seen = new Set(fromActive.map((i) => i.id));
    const merged = [...fromActive];
    for (const extra of PROMOTIONS_STARTER_ITEMS.filter((i) => i.type !== 'ad')) {
      if (!seen.has(extra.id)) {
        merged.push(extra);
        seen.add(extra.id);
      }
    }
    return merged;
  }, [activeSource]);

  const filteredUpdates = useMemo(() => {
    if (updatesFilter === 'all') return updatesAndOccasions;
    return updatesAndOccasions.filter((item) => item.type === updatesFilter);
  }, [updatesAndOccasions, updatesFilter]);

  const handleAction = (item: PromotionBoardItem) => {
    const url = item.ctaUrl.trim();
    if ((url.startsWith('https://') || url.startsWith('/api/blob/')) && isSafeExternalUrl(url)) {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    if (url.startsWith('#')) {
      onNavigateSection(url);
      return;
    }
    if (url.startsWith('?app=')) {
      const slug = url.slice('?app='.length).trim();
      const target = applications.find((a) => a.slug === slug || a.id === slug);
      if (target) {
        onInspectApp(target);
        return;
      }
    }
    if (item.appId && item.appId !== 'ecosystem') {
      const target = applications.find((a) => a.id === item.appId || a.slug === item.appId);
      if (target) {
        onInspectApp(target);
        return;
      }
    }
    onNavigateSection('#applications');
  };

  const parsedFeaturedVideo =
    featuredVideo?.mediaKind === 'video' && featuredVideo.videoUrl.trim()
      ? parseVideoUrl(featuredVideo.videoUrl, { autoPlayMuted: true })
      : null;

  return (
    <>
      {/* ===================================================================== */}
      {/* SECTION 1: MOTION VIDEO SHOWCASE (Zero explanations, bright varied palettes) */}
      {/* ===================================================================== */}
      <section
        id="video-billboards"
        className="border-b border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/55 text-[var(--fa-text)] transition-colors duration-300"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8 space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--fa-accent)]">
                {isAr ? 'عروض مرئية حية' : 'LIVE MOTION SPOTLIGHTS'}
              </p>
              <h2
                className="font-display font-semibold tracking-tight leading-tight"
                style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)' }}
              >
                {isAr ? 'شاشات العرض المتجددة' : 'Product Motion Showcase'}
              </h2>
            </div>

            <a
              href="#poster-ads"
              style={{ borderRadius: 'var(--fa-radius)' }}
              className="inline-flex min-h-[40px] items-center gap-2 border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] px-4 py-2 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{isAr ? 'معرض الملصقات النصية' : 'Ad Posters Gallery'}</span>
              {isAr ? <ArrowUpLeft size={14} /> : <ArrowUpRight size={14} />}
            </a>
          </div>

          {/* Primary Wide Billboard */}
          {featuredVideo && (
            <div
              style={{ borderRadius: 'var(--fa-radius)' }}
              className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] shadow-xs"
            >
              <div className="relative aspect-[16/9] lg:aspect-auto lg:min-h-[390px] lg:col-span-8 overflow-hidden">
                {featuredVideo.mediaKind === 'video' && parsedFeaturedVideo ? (
                  parsedFeaturedVideo.kind === 'youtube' || parsedFeaturedVideo.kind === 'vimeo' ? (
                    <iframe
                      key={`${featuredVideo.id}-main-embed`}
                      src={parsedFeaturedVideo.embedUrl}
                      title={isAr ? featuredVideo.titleAr : featuredVideo.titleEn}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  ) : (
                    <video
                      key={`${featuredVideo.id}-main-mp4`}
                      src={parsedFeaturedVideo.src}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="h-full w-full object-cover bg-black"
                    />
                  )
                ) : (
                  <LivePromoReel
                    key={`${featuredVideo.id}-main-reel`}
                    lang={lang}
                    theme={featuredVideo.reelTheme}
                    title={isAr ? featuredVideo.titleAr : featuredVideo.titleEn}
                    slogan={isAr ? featuredVideo.sloganAr : featuredVideo.sloganEn}
                    summary={isAr ? featuredVideo.summaryAr : featuredVideo.summaryEn}
                    badgeLabel={isAr ? featuredVideo.badgeLabelAr : featuredVideo.badgeLabelEn}
                    ctaLabel={isAr ? featuredVideo.ctaLabelAr : featuredVideo.ctaLabelEn}
                    channelCode="01"
                    sceneDurationMs={3600}
                    reducedMotion={reducedMotion}
                  />
                )}
              </div>

              <div className="lg:col-span-4 p-6 sm:p-8 border-t lg:border-t-0 lg:border-s border-[var(--fa-border)] flex flex-col justify-between gap-6 bg-[var(--fa-surface)]">
                <div className="space-y-3">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--fa-accent)]">
                    {(isAr ? featuredVideo.badgeLabelAr : featuredVideo.badgeLabelEn) ||
                      (isAr ? 'العرض المختار' : 'FEATURED REEL')}
                  </span>
                  <h3 className="font-display text-xl font-semibold leading-snug text-[var(--fa-text)]">
                    {isAr ? featuredVideo.titleAr : featuredVideo.titleEn}
                  </h3>
                  <p className="text-sm font-medium text-[var(--fa-primary)] leading-relaxed">
                    {isAr ? featuredVideo.sloganAr : featuredVideo.sloganEn}
                  </p>
                  <p className="text-xs text-[var(--fa-muted)] leading-relaxed">
                    {isAr ? featuredVideo.summaryAr : featuredVideo.summaryEn}
                  </p>
                </div>

                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => handleAction(featuredVideo)}
                    style={{ borderRadius: 'var(--fa-radius)' }}
                    className="inline-flex min-h-[42px] items-center gap-2 bg-[var(--fa-primary)] px-5 py-2 text-xs font-semibold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] transition-colors cursor-pointer"
                  >
                    <span>
                      {(isAr ? featuredVideo.ctaLabelAr : featuredVideo.ctaLabelEn) ||
                        (isAr ? 'استعراض التطبيق' : 'Explore Now')}
                    </span>
                    {isAr ? <ArrowUpLeft size={14} /> : <ArrowUpRight size={14} />}
                  </button>

                  {videoChannels.length > 1 && (
                    <div className="border-t border-[var(--fa-border)] pt-3 flex flex-wrap gap-1.5">
                      {videoChannels.map((vid, idx) => {
                        const active = vid.id === featuredVideo.id;
                        return (
                          <button
                            key={vid.id}
                            type="button"
                            onClick={() => setFeaturedVideoId(vid.id)}
                            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                                : 'border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-muted)] hover:text-[var(--fa-text)]'
                            }`}
                          >
                            0{idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Generously Spaced 2-Column Video Cards — Distinct Themes & Topics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            {secondaryVideos.map((vid, idx) => {
              const title = isAr ? vid.titleAr : vid.titleEn;
              const slogan = isAr ? vid.sloganAr : vid.sloganEn;
              const summary = isAr ? vid.summaryAr : vid.summaryEn;
              const badge = (isAr ? vid.badgeLabelAr : vid.badgeLabelEn) || `0${idx + 2}`;
              const parsedCardVid =
                vid.mediaKind === 'video' && vid.videoUrl.trim()
                  ? parseVideoUrl(vid.videoUrl, { autoPlayMuted: true })
                  : null;

              return (
                <article
                  key={vid.id}
                  style={{ borderRadius: 'var(--fa-radius)' }}
                  className="overflow-hidden border border-[var(--fa-border)] bg-[var(--fa-surface)] flex flex-col justify-between hover:border-[var(--fa-accent)] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setFeaturedVideoId(vid.id)}
                    className="relative aspect-[16/10] w-full overflow-hidden text-start cursor-pointer block"
                    aria-label={title}
                  >
                    {parsedCardVid ? (
                      parsedCardVid.kind === 'youtube' || parsedCardVid.kind === 'vimeo' ? (
                        <iframe
                          src={parsedCardVid.embedUrl}
                          title={title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          className="h-full w-full border-0 pointer-events-none"
                        />
                      ) : (
                        <video
                          src={parsedCardVid.src}
                          autoPlay
                          muted
                          loop
                          playsInline
                          className="h-full w-full object-cover bg-black"
                        />
                      )
                    ) : (
                      <LivePromoReel
                        lang={lang}
                        theme={vid.reelTheme}
                        title={title}
                        slogan={slogan}
                        summary={summary}
                        badgeLabel={badge}
                        ctaLabel={isAr ? vid.ctaLabelAr : vid.ctaLabelEn}
                        channelCode={`0${idx + 2}`}
                        sceneDurationMs={3400 + (idx % 4) * 550}
                        reducedMotion={reducedMotion}
                        compact
                      />
                    )}
                  </button>

                  <div className="p-5 sm:p-6 flex items-center justify-between gap-4 border-t border-[var(--fa-border)]">
                    <div className="min-w-0 space-y-1">
                      <strong className="block truncate font-display text-base font-semibold text-[var(--fa-text)]">
                        {title}
                      </strong>
                      <p className="truncate text-xs text-[var(--fa-muted)]">{slogan}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAction(vid)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--fa-border-strong)] px-3.5 text-xs font-semibold text-[var(--fa-primary)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{(isAr ? vid.ctaLabelAr : vid.ctaLabelEn) || (isAr ? 'فتح' : 'Open')}</span>
                      {isAr ? <ArrowUpLeft size={13} /> : <ArrowUpRight size={13} />}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 2: TYPOGRAPHIC POSTERS GALLERY (6 Distinct Graphic Styles)    */}
      {/* ===================================================================== */}
      <section
        id="poster-ads"
        className="border-b border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] transition-colors duration-300"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8 space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--fa-accent)]">
                {isAr ? 'ملصقات وشعارات المنظومة' : 'EDITORIAL CAMPAIGNS'}
              </p>
              <h2
                className="font-display font-semibold tracking-tight leading-tight"
                style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)' }}
              >
                {isAr ? 'لوحة الشعارات والملصقات الإعلانية' : 'Slogans & Typographic Posters'}
              </h2>
            </div>

            <a
              href="#updates-occasions"
              style={{ borderRadius: 'var(--fa-radius)' }}
              className="inline-flex min-h-[40px] items-center gap-2 border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] px-4 py-2 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] transition-colors whitespace-nowrap shrink-0"
            >
              <Calendar size={14} aria-hidden="true" className="text-[var(--fa-accent)]" />
              <span>{isAr ? 'التحديثات والمناسبات' : 'Updates & Occasions'}</span>
            </a>
          </div>

          {/* Asymmetric Gallery Grid with Generous Gaps (Wide Hero Poster + 2-Column Editorial Posters) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            {typographicPosters.map((poster, idx) => {
              const title = isAr ? poster.titleAr : poster.titleEn;
              const slogan = isAr ? poster.sloganAr : poster.sloganEn;
              const summary = isAr ? poster.summaryAr : poster.summaryEn;
              const badge =
                (isAr ? poster.badgeLabelAr : poster.badgeLabelEn) ||
                (isAr ? 'ملصق إعلاني' : 'POSTER');
              const isLeadWide = idx === 0 && typographicPosters.length >= 3;

              return (
                <article
                  key={poster.id}
                  style={{ borderRadius: 'var(--fa-radius)' }}
                  className={`group overflow-hidden border border-[var(--fa-border)] bg-[var(--fa-surface)] flex flex-col justify-between hover:border-[var(--fa-accent)] transition-colors ${
                    isLeadWide ? 'md:col-span-2' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedPosterModal(poster)}
                    className={`w-full text-start cursor-pointer block ${
                      isLeadWide ? 'aspect-[21/9] min-h-[260px]' : 'aspect-[4/3]'
                    }`}
                  >
                    <TypographicPoster
                      lang={lang}
                      theme={poster.reelTheme}
                      variantIndex={idx}
                      title={title}
                      slogan={slogan}
                      summary={summary}
                      badgeLabel={badge}
                      footerLabel={poster.eventDateLabel || 'FAMILY APPS'}
                      indexLabel={String(idx + 1).padStart(2, '0')}
                      customImageUrl={poster.imageUrl}
                    />
                  </button>

                  <div className="p-5 sm:p-6 border-t border-[var(--fa-border)] flex items-center justify-between gap-4 text-xs bg-[var(--fa-surface)]">
                    <button
                      type="button"
                      onClick={() => setSelectedPosterModal(poster)}
                      className="font-semibold text-[var(--fa-primary)] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      {isAr ? 'عرض الملصق كاملاً' : 'Read Full Poster'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAction(poster)}
                      className="inline-flex items-center gap-1.5 font-medium text-[var(--fa-muted)] hover:text-[var(--fa-text)] cursor-pointer whitespace-nowrap"
                    >
                      <span>{(isAr ? poster.ctaLabelAr : poster.ctaLabelEn) || (isAr ? 'فتح' : 'Open')}</span>
                      {poster.ctaUrl.startsWith('http') ? (
                        <ExternalLink size={12} />
                      ) : isAr ? (
                        <ArrowUpLeft size={13} />
                      ) : (
                        <ArrowUpRight size={13} />
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 3: APP UPDATES, CHANGELOGS & OCCASIONS                        */}
      {/* ===================================================================== */}
      <section
        id="updates-occasions"
        className="border-b border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/65 text-[var(--fa-text)] transition-colors duration-300"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8 space-y-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--fa-accent)]">
                {isAr ? 'تحديثات ومناسبات' : 'RELEASES & CALENDAR'}
              </p>
              <h2
                className="font-display font-semibold tracking-tight leading-tight"
                style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
              >
                {isAr
                  ? 'أخبار التطبيقات، التغييرات، والمناسبات'
                  : 'App Updates, Platform Changes & Occasions'}
              </h2>
            </div>

            <div
              role="tablist"
              aria-label={isAr ? 'تصفية التحديثات والمناسبات' : 'Filter updates and occasions'}
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={updatesFilter === 'all'}
                onClick={() => setUpdatesFilter('all')}
                className={`min-h-[38px] rounded-lg border px-3.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  updatesFilter === 'all'
                    ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                    : 'border-[var(--fa-border)] bg-[var(--fa-surface)] text-[var(--fa-text)] hover:border-[var(--fa-accent)]'
                }`}
              >
                {isAr ? `الكل (${updatesAndOccasions.length})` : `All (${updatesAndOccasions.length})`}
              </button>
              {(Object.keys(UPDATE_TYPE_META) as Array<Exclude<PromotionType, 'ad'>>).map(
                (typeKey) => {
                  const meta = UPDATE_TYPE_META[typeKey];
                  const Icon = meta.Icon;
                  const count = updatesAndOccasions.filter((i) => i.type === typeKey).length;
                  return (
                    <button
                      key={typeKey}
                      type="button"
                      role="tab"
                      aria-selected={updatesFilter === typeKey}
                      onClick={() => setUpdatesFilter(typeKey)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        updatesFilter === typeKey
                          ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                          : 'border-[var(--fa-border)] bg-[var(--fa-surface)] text-[var(--fa-text)] hover:border-[var(--fa-accent)]'
                      }`}
                    >
                      <Icon size={13} aria-hidden="true" />
                      <span>{isAr ? meta.ar : meta.en}</span>
                      <span className="font-mono text-[11px] opacity-75">({count})</span>
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredUpdates.map((item) => {
              const title = isAr ? item.titleAr : item.titleEn;
              const slogan = isAr ? item.sloganAr : item.sloganEn;
              const summary = isAr ? item.summaryAr : item.summaryEn;
              const meta =
                item.type === 'ad'
                  ? { ar: 'إعلان', en: 'Announcement', Icon: Layers }
                  : UPDATE_TYPE_META[item.type];
              const MetaIcon = meta.Icon;
              const linkedApp =
                item.appId && item.appId !== 'ecosystem'
                  ? applications.find((a) => a.id === item.appId || a.slug === item.appId) ?? null
                  : null;

              return (
                <article
                  key={item.id}
                  style={{ borderRadius: 'var(--fa-radius)' }}
                  className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-6 sm:p-7 flex flex-col justify-between gap-5 hover:border-[var(--fa-accent)] transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--fa-muted)]">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--fa-accent)]">
                        <MetaIcon size={13} aria-hidden="true" />
                        <span>{isAr ? meta.ar : meta.en}</span>
                      </span>
                      <div className="flex items-center gap-2">
                        {item.eventDateLabel && (
                          <span className="font-mono text-[11px]">{item.eventDateLabel}</span>
                        )}
                        {item.pinned && <Pin size={12} className="text-[var(--fa-primary)]" />}
                      </div>
                    </div>

                    <h3 className="font-display text-lg font-semibold leading-snug text-[var(--fa-text)]">
                      {title}
                    </h3>

                    {slogan && (
                      <p className="text-xs font-semibold text-[var(--fa-primary)] leading-relaxed">
                        {slogan}
                      </p>
                    )}

                    <p className="text-sm text-[var(--fa-muted)] leading-relaxed">{summary}</p>
                  </div>

                  <div className="border-t border-[var(--fa-border)] pt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => handleAction(item)}
                      className="inline-flex items-center gap-1.5 font-semibold text-[var(--fa-primary)] hover:underline cursor-pointer"
                    >
                      <span>{(isAr ? item.ctaLabelAr : item.ctaLabelEn) || (isAr ? 'استعراض' : 'Explore')}</span>
                      {isAr ? <ArrowUpLeft size={13} /> : <ArrowUpRight size={13} />}
                    </button>

                    {linkedApp && (
                      <button
                        type="button"
                        onClick={() => onInspectApp(linkedApp)}
                        className="text-[11px] font-medium text-[var(--fa-muted)] hover:text-[var(--fa-text)] cursor-pointer"
                      >
                        {linkedApp.name[lang]}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Poster Modal */}
      {selectedPosterModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedPosterModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--fa-border)] px-5 py-3 text-xs">
              <strong className="font-display text-sm text-[var(--fa-text)]">
                {isAr ? selectedPosterModal.titleAr : selectedPosterModal.titleEn}
              </strong>
              <button
                type="button"
                onClick={() => setSelectedPosterModal(null)}
                aria-label="Close"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--fa-border)] text-[var(--fa-text)] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            <div className="min-h-[340px]">
              <TypographicPoster
                lang={lang}
                theme={selectedPosterModal.reelTheme}
                title={isAr ? selectedPosterModal.titleAr : selectedPosterModal.titleEn}
                slogan={isAr ? selectedPosterModal.sloganAr : selectedPosterModal.sloganEn}
                summary={isAr ? selectedPosterModal.summaryAr : selectedPosterModal.summaryEn}
                badgeLabel={
                  isAr
                    ? selectedPosterModal.badgeLabelAr
                    : selectedPosterModal.badgeLabelEn
                }
                footerLabel={selectedPosterModal.eventDateLabel || 'FAMILY APPS'}
                customImageUrl={selectedPosterModal.imageUrl}
              />
            </div>

            <div className="flex items-center justify-between border-t border-[var(--fa-border)] px-5 py-3.5 text-xs">
              <span className="text-[var(--fa-muted)]">
                {selectedPosterModal.eventDateLabel || 'Family Apps'}
              </span>
              <button
                type="button"
                onClick={() => {
                  const target = selectedPosterModal;
                  setSelectedPosterModal(null);
                  handleAction(target);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--fa-primary)] px-4 py-2 font-semibold text-[var(--fa-on-primary)] cursor-pointer"
              >
                <span>
                  {(isAr ? selectedPosterModal.ctaLabelAr : selectedPosterModal.ctaLabelEn) ||
                    (isAr ? 'استكشاف' : 'Explore')}
                </span>
                {isAr ? <ArrowUpLeft size={13} /> : <ArrowUpRight size={13} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
