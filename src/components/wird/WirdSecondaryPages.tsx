import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Maximize2,
  Minus,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import type { ApplicationItem, Language } from '../../types/ecosystem';
import { isSafeExternalUrl } from '../../utils/validation';
import type { WirdUpdateManifest } from '../../utils/wirdUpdate';
import { fetchAllArticles } from '../../services/cmsService';
import type { SiteArticleItem } from '../../types/cms';
import {
  WIRD_FEATURES,
  WIRD_PLUS_COMPARISON,
  WIRD_PLUS_FAQ,
  WIRD_PRIVACY_SECTIONS,
  WIRD_SCREENSHOT_CATEGORIES,
  WIRD_SCREENSHOT_SLOTS,
  WIRD_VERIFIED_ASSETS,
  type WirdFeatureGroup,
  type WirdMediaSlot,
  type WirdScreenshotCategory,
  type WirdSubRoute,
} from '../../data/wirdHqData';
import { WirdFeatureIcon } from './WirdFeatureIcon';
import { WirdReservedMediaSlot, WirdReveal } from './WirdVisualSlots';

function WirdPageHeader({
  kicker,
  title,
  subtitle,
}: {
  kicker: string;
  title: string;
  subtitle: string;
}) {
  return (
    <section className="wird-hq-hero-bg border-b border-[var(--wird-border)]">
      <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="max-w-3xl space-y-2.5 sm:space-y-3">
          <p className="text-xs font-semibold text-[var(--wird-gold)]">{kicker}</p>
          <h1 className="text-[clamp(1.65rem,3.6vw,2.75rem)] font-bold leading-[1.28] text-[var(--wird-ink)] [text-wrap:balance]">
            {title}
          </h1>
          <p className="text-sm sm:text-base leading-[1.8] text-[var(--wird-muted)]">{subtitle}</p>
        </div>
      </div>
    </section>
  );
}

/* ========================================================================= */
/* 1. /wird/features                                                         */
/* ========================================================================= */
export function WirdFeaturesPage({
  lang,
  onNavigate,
  reducedMotion,
}: {
  lang: Language;
  onNavigate: (route: WirdSubRoute) => void;
  reducedMotion: boolean;
}) {
  const isAr = lang === 'ar';
  const [group, setGroup] = useState<WirdFeatureGroup>('all');

  const tabs: { id: WirdFeatureGroup; labelAr: string; labelEn: string }[] = [
    { id: 'all', labelAr: 'الكل (14)', labelEn: 'All (14)' },
    { id: 'quran', labelAr: 'القرآن والصوتيات', labelEn: 'Quran & Audio' },
    { id: 'prayer', labelAr: 'الصلاة والقبلة', labelEn: 'Prayer & Qibla' },
    { id: 'adhkar', labelAr: 'الأذكار والأدعية', labelEn: 'Adhkar & Duas' },
    { id: 'experience', labelAr: 'التجربة والوصول', labelEn: 'Experience' },
  ];

  const visible =
    group === 'all' ? WIRD_FEATURES : WIRD_FEATURES.filter((item) => item.group === group);

  return (
    <div>
      <WirdPageHeader
        kicker={isAr ? 'مميزات تطبيق وِرد' : 'WIRD Features'}
        title={isAr ? 'أدوات متكاملة ليوم أكثر سكينة وتنظيماً' : 'Integrated tools for a calmer daily routine'}
        subtitle={
          isAr
            ? 'تعرض هذه الصفحة جميع المميزات الأساسية لـ WIRD | وِرد مع إبقاء تفاصيل التوفر قابلة للتحديث بما يطابق كل إصدار رسمي.'
            : 'This page lists all core WIRD features and keeps availability notes transparent across official releases.'
        }
      />

      <section className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-16 space-y-10 sm:space-y-14">
        {/* Authentic Core Pillars Visual Spotlight */}
        <WirdReveal reducedMotion={reducedMotion}>
          <div className="grid items-center gap-6 sm:gap-8 rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-4 sm:p-7 lg:grid-cols-12">
            <div className="lg:col-span-4 flex justify-center">
              <div className="w-full max-w-[205px] sm:max-w-[230px] rounded-2xl border border-[var(--wird-border)] bg-[var(--wird-bg-soft)] p-2">
                <div className="aspect-[720/1560] w-full overflow-hidden rounded-xl">
                  <img
                    src={WIRD_VERIFIED_ASSETS.corePillars}
                    alt={
                      isAr
                        ? 'شاشة الأركان الأساسية في تطبيق وِرد: القرآن بتلاوة الشيخ ياسر الدوسري، مركز المواقيت والإفطار والسحور، شبكة إشعارات الأذكار الذكية، والمسبحة ومخطط العبادات اليومي'
                        : 'WIRD core pillars screen showcasing Quran audio, prayer center, smart Adhkar alerts, and tasbih planner'
                    }
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            </div>
            <div className="space-y-3 sm:space-y-4 lg:col-span-8">
              <p className="text-xs font-semibold text-[var(--wird-gold)]">
                {isAr ? 'لقطة رسمية من داخل التطبيق — الأركان الأساسية' : 'Official In-App Capture — Core Pillars'}
              </p>
              <h2 className="text-xl sm:text-3xl font-bold text-[var(--wird-ink)] leading-snug">
                {isAr ? 'كل ما تحتاجه في مكان واحد' : 'Everything you need in one serene place'}
              </h2>
              <p className="text-sm leading-[1.85] text-[var(--wird-muted)]">
                {isAr
                  ? 'تعرض هذه اللقطة الرسمية الأركان الأربعة كما تظهر داخل تطبيق وِرد: القرآن الكريم وتلاوة الشيخ ياسر الدوسري (114 سورة برسم عثماني مع التحميل والاستماع بالخلفية)، مركز المواقيت والإفطار والسحور، شبكة إشعارات الأذكار الذكية، والمسبحة ومخطط العبادات اليومي.'
                  : 'This authentic screen presents the four pillars inside WIRD: 114-surah Uthmani Quran with Sheikh Yasser Al-Dosari recitation, prayer/Iftar/Suhoor hub, smart Adhkar alerts, and tasbih with a daily worship planner.'}
              </p>
            </div>
          </div>
        </WirdReveal>

        <div>
          <div
            role="tablist"
            aria-label={isAr ? 'تصنيف المميزات' : 'Filter features'}
            className="mb-7 sm:mb-10 flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0"
          >
            {tabs.map((tab) => {
              const active = group === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setGroup(tab.id)}
                  className={`inline-flex min-h-[40px] items-center rounded-xl px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[var(--wird-emerald)] text-[var(--wird-on-emerald)]'
                      : 'border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] text-[var(--wird-muted)] hover:text-[var(--wird-ink)]'
                  }`}
                >
                  {isAr ? tab.labelAr : tab.labelEn}
                </button>
              );
            })}
          </div>

          <div className="grid gap-3.5 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((feat, idx) => (
              <WirdReveal key={feat.id} delay={Math.min(idx * 0.03, 0.2)} reducedMotion={reducedMotion}>
                <article className="flex h-full flex-col rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-4 sm:p-6 transition-colors duration-200 hover:border-[var(--wird-border-gold)]">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-[var(--wird-emerald-soft)] text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]">
                      <WirdFeatureIcon icon={feat.icon} />
                    </span>
                    <span className="text-xs font-medium text-[var(--wird-muted)] tabular-nums">
                      {feat.index}
                    </span>
                  </div>
                  <h2 className="mt-3.5 sm:mt-4 text-base sm:text-lg font-semibold text-[var(--wird-ink)]">
                    {isAr ? feat.titleAr : feat.titleEn}
                  </h2>
                  <p className="mt-1.5 sm:mt-2 flex-1 text-sm leading-relaxed text-[var(--wird-muted)]">
                    {isAr ? feat.summaryAr : feat.summaryEn}
                  </p>
                  {feat.availabilityNoteAr && (
                    <p className="mt-3.5 sm:mt-4 border-t border-[var(--wird-border)] pt-3 text-xs text-[var(--wird-muted)]">
                      {isAr ? feat.availabilityNoteAr : feat.availabilityNoteEn}
                    </p>
                  )}
                </article>
              </WirdReveal>
            ))}
          </div>

          <div className="mt-9 sm:mt-12 flex flex-col gap-4 rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface)] p-4 sm:p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[var(--wird-ink)]">
                {isAr ? 'ملاحظة شفافية حول الإصدارات' : 'Release transparency note'}
              </p>
              <p className="text-xs leading-relaxed text-[var(--wird-muted)]">
                {isAr
                  ? 'لا يدّعي الموقع وجود أي ميزة قبل توفرها فعلياً في إصدار وِرد الرسمي. راجع سجل التحديثات لمتابعة كل إضافة جديدة.'
                  : 'This hub avoids claiming unshipped features. Check the updates timeline to track verified release additions.'}
              </p>
            </div>
            <div className="flex shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('updates')}
                className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] px-5 text-xs font-semibold text-[var(--wird-ink)] hover:border-[var(--wird-border-gold)] transition-colors cursor-pointer"
              >
                {isAr ? 'سجل التحديثات' : 'Updates'}
              </button>
            </div>
          </div>
        </div>

        {/* Verified Feature-Specific Screenshots Band */}
        <div className="space-y-6">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[var(--wird-gold)]">
              {isAr ? 'معاينة الأقسام الحقيقية' : 'Verified Section Previews'}
            </p>
            <h2 className="text-2xl font-bold text-[var(--wird-ink)]">
              {isAr ? 'صور رسمية مطابقة لكل قسم' : 'Official captures matched to their sections'}
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                img: WIRD_VERIFIED_ASSETS.quranAudioPlayer,
                sectionAr: 'القرآن والصوتيات',
                sectionEn: 'Quran & Audio',
                titleAr: 'مشغل التلاوة الحية والمزامنة',
                titleEn: 'Live Recitation & Ayah Sync',
                descAr:
                  'تلاوة 114 سورة بأصوات 4 قرّاء مع مزامنة دقيقة للآيات، التحكم بحجم الخط، مؤقت النوم، وسرعة التشغيل.',
                descEn:
                  '114 surahs across 4 reciters with live ayah synchronization, text sizing, sleep timer, and speed control.',
              },
              {
                img: WIRD_VERIFIED_ASSETS.adhkarLibrary,
                sectionAr: 'قسم الأذكار',
                sectionEn: 'Adhkar Library',
                titleAr: 'مكتبة الأذكار اليومية والصوتية',
                titleEn: 'Daily & Audio Adhkar Library',
                descAr:
                  'تصنيفات الصباح والمساء وبعد الصلاة والنوم، موسوعة الأذكار الكبرى (203 ذكراً مأثوراً مع بحث فوري)، ومكتبة الأذكار الصوتية.',
                descEn:
                  'Morning, evening, post-prayer, and sleep categories, a searchable 203-entry encyclopedia, and audio Adhkar.',
              },
              {
                img: WIRD_VERIFIED_ASSETS.digitalMisbaha,
                sectionAr: 'المسبحة الإلكترونية',
                sectionEn: 'Digital Misbaha',
                titleAr: 'سبحة الحلقات التفاعلية',
                titleEn: 'Interactive Ring Tasbih',
                descAr:
                  'تصميم زمرد الفردوس بحبات تفاعلية، تتبّع الجولة ونسبة الإنجاز والإجمالي الكلي والهدف (33) مع الصوت والاهتزاز.',
                descEn:
                  'Emerald bead counter tracking rounds, completion percentage, total count, and daily target (33).',
              },
              {
                img: WIRD_VERIFIED_ASSETS.khushuSanctuary,
                sectionAr: 'الخشوع والسكينة',
                sectionEn: 'Khushu Sanctuary',
                titleAr: 'محراب الخشوع والسكينة',
                titleEn: 'Khushu & Serenity Sanctuary',
                descAr:
                  'واحة الصفاء والتنفس وآيات السكينة وأدعية تفريج الهم مع 9 مشاهد واقعية حيّة وأصوات طبيعية مهدئة.',
                descEn:
                  'Breathing oasis, tranquility verses, and 9 live ambient soundscapes designed for calm focus.',
              },
              {
                img: WIRD_VERIFIED_ASSETS.prayerTimesAndAdhan,
                sectionAr: 'المواقيت والأذان',
                sectionEn: 'Prayer Times & Adhan',
                titleAr: 'المواقيت وطريقة الحساب والأذان',
                titleEn: 'Prayer Times, Calculation & Adhan',
                descAr:
                  'أوقات الضحى والأوابين ومنتصف الليل والثلث الأخير، مشغل الأذان الأول، اختيار الموقع بـ GPS أو المدينة، وطريقة أم القرى.',
                descEn:
                  'Duha, midnight, last third of the night, Adhan player, GPS/city selector, and Umm Al-Qura calculation.',
              },
              {
                img: WIRD_VERIFIED_ASSETS.ramadanCorner,
                sectionAr: 'ركن رمضان',
                sectionEn: 'Ramadan Corner',
                titleAr: 'ركن رمضان المبارك',
                titleEn: 'Blessed Ramadan Corner',
                descAr:
                  'العد التنازلي لرمضان ١٤٤٨ هـ، عداد الإفطار والسحور، جدول المواقيت، وملخص متابعة عبادة اليوم والختمة والتراويح.',
                descEn:
                  'Ramadan 1448 countdown, Iftar/Suhoor timers, prayer timetable, and daily worship, Khatma, and Taraweeh summary.',
              },
            ].map((item, idx) => (
              <WirdReveal key={item.sectionEn} delay={idx * 0.05} reducedMotion={reducedMotion}>
                <article className="flex h-full flex-col items-center rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-4 sm:p-5 text-center space-y-3.5 sm:space-y-4">
                  <div className="w-full max-w-[175px] sm:max-w-[190px] rounded-2xl border border-[var(--wird-border)] bg-[var(--wird-bg-soft)] p-1.5">
                    <div className="aspect-[720/1560] w-full overflow-hidden rounded-xl">
                      <img
                        src={item.img}
                        alt={isAr ? item.titleAr : item.titleEn}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-[var(--wird-gold)]">
                      {isAr ? item.sectionAr : item.sectionEn}
                    </p>
                    <h3 className="text-base font-semibold text-[var(--wird-ink)]">
                      {isAr ? item.titleAr : item.titleEn}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--wird-muted)]">
                      {isAr ? item.descAr : item.descEn}
                    </p>
                  </div>
                </article>
              </WirdReveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/* ========================================================================= */
/* 2. /wird/screenshots                                                      */
/* ========================================================================= */
export function WirdScreenshotsPage({
  lang,
  reducedMotion,
}: {
  lang: Language;
  reducedMotion: boolean;
}) {
  const isAr = lang === 'ar';
  const [category, setCategory] = useState<WirdScreenshotCategory>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visibleShots =
    category === 'all'
      ? WIRD_SCREENSHOT_SLOTS
      : WIRD_SCREENSHOT_SLOTS.filter((s) => s.category === category);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev + (isAr ? -1 : 1) + visibleShots.length) % visibleShots.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev + (isAr ? 1 : -1) + visibleShots.length) % visibleShots.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAr, lightboxIndex, visibleShots.length]);

  const activeShot: WirdMediaSlot | null =
    lightboxIndex !== null ? visibleShots[lightboxIndex] ?? null : null;

  return (
    <div>
      <WirdPageHeader
        kicker={isAr ? 'معرض الواجهات الرسمي' : 'Official Interface Gallery'}
        title={isAr ? 'لقطات تطبيق WIRD | وِرد' : 'WIRD App Screenshots'}
        subtitle={
          isAr
            ? `يعرض هذا المعرض ${WIRD_SCREENSHOT_SLOTS.length} لقطة رسمية حقيقية من داخل تطبيق وِرد، مرتّبة حسب الأقسام وبنسبها الأصلية مع إمكانية التكبير والتنقل السلس.`
            : `Displays ${WIRD_SCREENSHOT_SLOTS.length} authentic in-app screenshots organized cleanly by section at native proportions with full-size preview.`
        }
      />

      <section className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-16 space-y-7 sm:space-y-9">
        <div
          role="tablist"
          aria-label={isAr ? 'تصفية اللقطات حسب القسم' : 'Filter screenshots by section'}
          className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {WIRD_SCREENSHOT_CATEGORIES.map((cat) => {
            const count =
              cat.id === 'all'
                ? WIRD_SCREENSHOT_SLOTS.length
                : WIRD_SCREENSHOT_SLOTS.filter((s) => s.category === cat.id).length;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setCategory(cat.id);
                  setLightboxIndex(null);
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--wird-emerald)] text-[var(--wird-on-emerald)]'
                    : 'border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] text-[var(--wird-muted)] hover:text-[var(--wird-ink)]'
                }`}
              >
                <span>{isAr ? cat.labelAr : cat.labelEn}</span>
                <span className="tabular-nums opacity-75">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleShots.map((shot, idx) => (
            <WirdReveal key={shot.id} delay={Math.min(idx * 0.025, 0.2)} reducedMotion={reducedMotion}>
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group flex h-full w-full flex-col rounded-2xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-2.5 sm:p-3.5 text-start transition-colors duration-200 hover:border-[var(--wird-border-gold)] cursor-pointer"
              >
                <div className="relative w-full">
                  <WirdReservedMediaSlot
                    imageUrl={shot.imageUrl}
                    alt={isAr ? shot.titleAr : shot.titleEn}
                    labelAr={shot.titleAr}
                    labelEn={shot.titleEn}
                    recommendedSize={shot.recommendedSize}
                    lang={lang}
                    variant="phone"
                    aspectClass="aspect-[720/1560]"
                    className="rounded-xl"
                  />
                  <span className="absolute bottom-2.5 end-2.5 flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)]/95 text-[var(--wird-ink)]">
                    <Maximize2 className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-3.5 px-1 pb-1 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-medium text-[var(--wird-gold)]">
                      {isAr ? shot.sectionLabelAr : shot.sectionLabelEn}
                    </p>
                    <span className="text-[11px] text-[var(--wird-muted)] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h2 className="text-sm font-semibold text-[var(--wird-ink)] leading-snug">
                    {isAr ? shot.titleAr : shot.titleEn}
                  </h2>
                  <p className="text-xs leading-relaxed text-[var(--wird-muted)]">
                    {isAr ? shot.captionAr : shot.captionEn}
                  </p>
                </div>
              </button>
            </WirdReveal>
          ))}
        </div>
      </section>

      <AnimatePresence>
        {activeShot && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-xl border border-[var(--wird-border-gold)] bg-[var(--wird-bg)] p-4 sm:p-5"
            >
              <div className="flex items-center justify-between pb-3 gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-[var(--wird-ink)]">
                    {isAr ? activeShot.titleAr : activeShot.titleEn}
                  </h3>
                  <p className="text-xs text-[var(--wird-muted)] tabular-nums">
                    {lightboxIndex + 1} / {visibleShots.length}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label={isAr ? 'إغلاق' : 'Close'}
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[var(--wird-border)] text-[var(--wird-ink)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <WirdReservedMediaSlot
                imageUrl={activeShot.imageUrl}
                alt={isAr ? activeShot.titleAr : activeShot.titleEn}
                labelAr={activeShot.titleAr}
                labelEn={activeShot.titleEn}
                recommendedSize={activeShot.recommendedSize}
                lang={lang}
                variant="phone"
                aspectClass="aspect-[720/1560]"
                className="max-h-[60vh] mx-auto"
              />
              <p className="mt-3 text-center text-xs leading-relaxed text-[var(--wird-muted)]">
                {isAr ? activeShot.captionAr : activeShot.captionEn}
              </p>
              <div className="mt-4 flex items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + visibleShots.length) % visibleShots.length
                    )
                  }
                  className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl border border-[var(--wird-border)] px-4 text-xs font-medium text-[var(--wird-ink)] cursor-pointer"
                >
                  {isAr ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                  <span>{isAr ? 'السابق' : 'Prev'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % visibleShots.length)
                  }
                  className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl border border-[var(--wird-border)] px-4 text-xs font-medium text-[var(--wird-ink)] cursor-pointer"
                >
                  <span>{isAr ? 'التالي' : 'Next'}</span>
                  {isAr ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ========================================================================= */
/* 3. /wird/updates                                                          */
/* ========================================================================= */
export function WirdUpdatesPage({
  lang,
  wirdUpdate,
  onNavigate,
  reducedMotion,
}: {
  lang: Language;
  wirdUpdate: WirdUpdateManifest;
  onNavigate: (route: WirdSubRoute) => void;
  reducedMotion: boolean;
}) {
  const isAr = lang === 'ar';
  const [articles, setArticles] = useState<SiteArticleItem[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(true);

  useEffect(() => {
    let active = true;
    fetchAllArticles()
      .then((list) => {
        if (!active) return;
        setArticles(
          list.filter(
            (a) => a.published && (!a.appId || a.appId.toLowerCase() === 'wird')
          )
        );
      })
      .catch(() => {
        if (active) setArticles([]);
      })
      .finally(() => {
        if (active) setLoadingArticles(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <WirdPageHeader
        kicker={isAr ? 'الإصدارات والإعلانات الرسمية' : 'Official Releases & News'}
        title={isAr ? 'أخبار وتحديثات WIRD' : 'WIRD News & Updates'}
        subtitle={
          isAr
            ? 'سجل رسمي متجدد يعرض الإصدار الحالي الفعلي المرتبط بملف التحديثات في الموقع، بالإضافة إلى أي إعلانات رسمية منشورة لتطبيق وِرد.'
            : 'An authentic release timeline synced with the live WIRD update manifest and any published official announcements.'
        }
      />

      <section className="mx-auto max-w-4xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-16 space-y-10 sm:space-y-14">
        {/* Live Latest Release Card */}
        <WirdReveal reducedMotion={reducedMotion}>
          <div className="space-y-4">
            <p className="text-xs font-semibold text-[var(--wird-gold)]">
              {isAr ? 'الإصدار الحالي المسجّل' : 'Current Published Release'}
            </p>
            <article className="rounded-xl border border-[var(--wird-border-gold)] bg-[var(--wird-surface-elevated)] p-4 sm:p-7">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 border-b border-[var(--wird-border)] pb-4">
                <div className="space-y-1">
                  <h2 className="text-lg sm:text-2xl font-bold text-[var(--wird-ink)]">
                    {wirdUpdate.title}
                  </h2>
                  <p className="text-xs text-[var(--wird-muted)] tabular-nums">
                    {isAr
                      ? `الإصدار ${wirdUpdate.versionName} · رقم البناء ${wirdUpdate.versionCode} · ${wirdUpdate.publishedAt}`
                      : `Version ${wirdUpdate.versionName} · Build ${wirdUpdate.versionCode} · ${wirdUpdate.publishedAt}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('download')}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface)] px-4 text-xs font-semibold text-[var(--wird-ink)] hover:border-[var(--wird-border-gold)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{isAr ? 'الانتقال إلى صفحة الإصدار' : 'View Release Page'}</span>
                </button>
              </div>

              <div className="mt-5 grid gap-6 md:grid-cols-12 md:items-center">
                <div className="space-y-5 md:col-span-8">
                  <p className="text-sm leading-[1.85] text-[var(--wird-muted)]">
                    {wirdUpdate.updateMessage}
                  </p>

                  {wirdUpdate.highlights.length > 0 && (
                    <div className="space-y-2.5">
                      <h3 className="text-sm font-semibold text-[var(--wird-ink)]">
                        {isAr ? 'أبرز التغييرات والتحسينات' : 'Highlights'}
                      </h3>
                      <ul className="space-y-2 text-sm text-[var(--wird-muted)]">
                        {wirdUpdate.highlights.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <Check className="mt-1 h-4 w-4 shrink-0 text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="border-t border-[var(--wird-border)] pt-4 text-xs text-[var(--wird-muted)]">
                    <span>
                      {isAr ? 'رابط ملف التحديث المباشر للتطبيق: ' : 'Live update manifest URL: '}
                    </span>
                    <a
                      href="/wird/version.json"
                      target="_blank"
                      rel="noopener noreferrer"
                      dir="ltr"
                      className="font-mono text-[var(--wird-emerald)] dark:text-[var(--wird-gold)] hover:underline break-all"
                    >
                      /wird/version.json
                    </a>
                  </div>
                </div>

                <div className="flex justify-center md:col-span-4">
                  <div className="w-full max-w-[180px] rounded-2xl border border-[var(--wird-border)] bg-[var(--wird-bg-soft)] p-1.5">
                    <div className="aspect-[720/1560] w-full overflow-hidden rounded-xl">
                      <img
                        src={WIRD_VERIFIED_ASSETS.aboutWird}
                        alt={
                          isAr
                            ? 'شاشة عن تطبيق وِرد — الإصدار 4.0 (Build 4)'
                            : 'About WIRD screen — Version 4.0 (Build 4)'
                        }
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </WirdReveal>

        {/* Published News / Official Articles */}
        <WirdReveal delay={0.05} reducedMotion={reducedMotion}>
          <div className="space-y-5">
            <h2 className="text-xl font-bold text-[var(--wird-ink)]">
              {isAr ? 'الأخبار والإعلانات المنشورة' : 'Published News & Announcements'}
            </h2>

            {loadingArticles ? (
              <div className="rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface)] p-6 sm:p-8 text-center text-sm text-[var(--wird-muted)]">
                {isAr ? 'جارٍ تحميل الأخبار المنشورة...' : 'Loading published announcements...'}
              </div>
            ) : articles.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--wird-border-gold)] bg-[var(--wird-surface)] p-6 sm:p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-[var(--wird-ink)]">
                  {isAr
                    ? 'لا توجد مقالات أو إعلانات إضافية منشورة حالياً'
                    : 'No additional published announcements yet'}
                </p>
                <p className="text-xs leading-relaxed text-[var(--wird-muted)]">
                  {isAr
                    ? 'تظهر هنا التحديثات التاريخية والإعلانات الرسمية فور نشرها من لوحة المالك دون إضافة تواريخ أو إصدارات غير مؤكدة.'
                    : 'Historical releases and official news appear here as soon as they are published by the owner—no fabricated entries.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {articles.map((article) => (
                  <article
                    key={article.id}
                    className="rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-4 sm:p-6 space-y-2"
                  >
                    <p className="text-xs text-[var(--wird-muted)] tabular-nums">
                      {new Date(article.publishedAtMs).toLocaleDateString(isAr ? 'ar' : 'en', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                    <h3 className="text-lg font-semibold text-[var(--wird-ink)]">
                      {isAr ? article.titleAr || article.titleEn : article.titleEn || article.titleAr}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--wird-muted)]">
                      {isAr
                        ? article.excerptAr || article.contentAr
                        : article.excerptEn || article.contentEn}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </WirdReveal>
      </section>
    </div>
  );
}

/* ========================================================================= */
/* 4. /wird/plus                                                             */
/* ========================================================================= */
export function WirdPlusPage({
  lang,
  onNavigate,
  reducedMotion,
}: {
  lang: Language;
  onNavigate: (route: WirdSubRoute) => void;
  reducedMotion: boolean;
}) {
  const isAr = lang === 'ar';
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  return (
    <div>
      <WirdPageHeader
        kicker="WIRD Plus"
        title={isAr ? 'مزايا إضافية راقية مع بقاء العبادات الأساسية مجانية' : 'Refined extras while core worship stays free'}
        subtitle={
          isAr
            ? 'مساحة تعريفية بـ WIRD Plus تلتزم بالشفافية الكاملة: لا يوجد دفع وهمي أو سعر غير معتمد، والوظائف الأساسية للقرآن والأذكار والصلاة متاحة مجاناً دائماً.'
            : 'An honest overview of WIRD Plus: no mock checkout or unapproved pricing, and core Quran, Adhkar, and prayer tools remain permanently free.'
        }
      />

      <section className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-16 space-y-10 sm:space-y-14">
        {/* Highlight Cards */}
        <div className="grid gap-3.5 sm:gap-5 md:grid-cols-3">
          {[
            {
              titleAr: 'الأساسيات مجانية دائماً',
              titleEn: 'Core Worship Permanently Free',
              bodyAr: 'القرآن الكريم والأذكار اليومية ومواقيت الصلاة واتجاه القبلة والأدعية الأساسية دون قيود اشتراك.',
              bodyEn: 'Quran reading, daily Adhkar, prayer times, Qibla, and essential duas stay open to everyone.',
            },
            {
              titleAr: 'مزايا إضافية قيد الاعتماد',
              titleEn: 'Proposed Enhancements',
              bodyAr: 'تشمل خيارات التخصيص الإضافية والثيمات وإحصائيات المتابعة الشخصية عند اعتمادها وتنفيذها فعلياً.',
              bodyEn: 'Includes extra themes, customization, and personal progress tools as they are approved and shipped.',
            },
            {
              titleAr: 'جاهزة لنظام اشتراك آمن مستقبلاً',
              titleEn: 'Ready for Secure Billing',
              bodyAr: 'صُممت هذه الصفحة لتُربط مستقبلاً بنظام اشتراكات رسمي وآمن دون فرض أي عمليات دفع غير مفعّلة حالياً.',
              bodyEn: 'Prepared for official, secure subscription integration later—no fake payment flows today.',
            },
          ].map((card, idx) => (
            <WirdReveal key={idx} delay={idx * 0.05} reducedMotion={reducedMotion}>
              <div className="h-full rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-4 sm:p-6 space-y-2">
                <h2 className="text-base font-semibold text-[var(--wird-ink)]">
                  {isAr ? card.titleAr : card.titleEn}
                </h2>
                <p className="text-sm leading-relaxed text-[var(--wird-muted)]">
                  {isAr ? card.bodyAr : card.bodyEn}
                </p>
              </div>
            </WirdReveal>
          ))}
        </div>

        {/* Real Themes & Customization Preview */}
        <WirdReveal reducedMotion={reducedMotion}>
          <div className="grid items-center gap-6 rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-4 sm:p-7 md:grid-cols-12">
            <div className="flex justify-center md:col-span-4">
              <div className="w-full max-w-[185px] rounded-2xl border border-[var(--wird-border)] bg-[var(--wird-bg-soft)] p-1.5">
                <div className="aspect-[720/1560] w-full overflow-hidden rounded-xl">
                  <img
                    src={WIRD_VERIFIED_ASSETS.themesCustomization}
                    alt={
                      isAr
                        ? 'شاشة تخصيص وِرد والسمات البصرية ولوحات الزمرد والياقوت'
                        : 'WIRD themes and customization screen with Emerald and Sapphire palettes'
                    }
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            </div>
            <div className="space-y-3 md:col-span-8">
              <p className="text-xs font-semibold text-[var(--wird-gold)]">
                {isAr ? 'معاينة التخصيص والسمات' : 'Themes & Customization Preview'}
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--wird-ink)]">
                {isAr
                  ? 'لوحات ألوان متكاملة وأوضاع إضاءة مريحة'
                  : 'Curated palettes and comfortable lighting modes'}
              </h2>
              <p className="text-sm leading-[1.85] text-[var(--wird-muted)]">
                {isAr
                  ? 'لقطة رسمية من داخل التطبيق تعرض وضع الإضاءة (تلقائي، نهاري مشرق، ليلي هادئ) ومعاينة فورية للوحات الألوان مثل الزمرد الزاهي والياقوت الأزرق.'
                  : 'An authentic in-app capture showing Auto/Light/Dark lighting modes and live previews for Vivid Emerald and Royal Sapphire palettes.'}
              </p>
            </div>
          </div>
        </WirdReveal>

        {/* Comparison — Stacked Mobile Cards + Desktop Table */}
        <WirdReveal reducedMotion={reducedMotion}>
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--wird-ink)]">
              {isAr ? 'مقارنة النسخة المجانية و WIRD Plus' : 'Free vs. WIRD Plus Comparison'}
            </h2>

            {/* Mobile stacked cards */}
            <div className="space-y-3 md:hidden">
              {WIRD_PLUS_COMPARISON.map((row, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-4 space-y-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-semibold text-[var(--wird-ink)]">
                        {isAr ? row.titleAr : row.titleEn}
                      </span>
                      {row.statusNoteAr && (
                        <span className="text-[11px] font-medium text-[var(--wird-gold)]">
                          · {isAr ? row.statusNoteAr : row.statusNoteEn}
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--wird-muted)]">
                      {isAr ? row.descriptionAr : row.descriptionEn}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 border-t border-[var(--wird-border)] pt-3 text-xs">
                    <div className="flex items-center justify-between rounded-lg bg-[var(--wird-surface)] px-3 py-2">
                      <span className="font-medium text-[var(--wird-muted)]">
                        {isAr ? 'المجانية' : 'Free'}
                      </span>
                      {row.freeIncluded ? (
                        <Check className="h-4 w-4 text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]" />
                      ) : (
                        <Minus className="h-4 w-4 text-[var(--wird-muted)]/60" />
                      )}
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-[var(--wird-surface)] px-3 py-2">
                      <span className="font-medium text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]">
                        Plus
                      </span>
                      {row.plusIncluded ? (
                        <Check className="h-4 w-4 text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]" />
                      ) : (
                        <Minus className="h-4 w-4 text-[var(--wird-muted)]/60" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)]">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-[var(--wird-border)] bg-[var(--wird-surface)] text-start">
                    <th className="px-5 py-4 font-semibold text-[var(--wird-ink)] text-start">
                      {isAr ? 'الميزة' : 'Capability'}
                    </th>
                    <th className="px-5 py-4 font-semibold text-[var(--wird-ink)] text-center w-36">
                      {isAr ? 'المجانية' : 'Free'}
                    </th>
                    <th className="px-5 py-4 font-semibold text-[var(--wird-emerald)] dark:text-[var(--wird-gold)] text-center w-36">
                      WIRD Plus
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {WIRD_PLUS_COMPARISON.map((row, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-[var(--wird-border)] last:border-b-0"
                    >
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-[var(--wird-ink)]">
                            {isAr ? row.titleAr : row.titleEn}
                          </span>
                          {row.statusNoteAr && (
                            <span className="text-[11px] font-medium text-[var(--wird-gold)]">
                              · {isAr ? row.statusNoteAr : row.statusNoteEn}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[var(--wird-muted)]">
                          {isAr ? row.descriptionAr : row.descriptionEn}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-center">
                        {row.freeIncluded ? (
                          <Check className="mx-auto h-4 w-4 text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]" />
                        ) : (
                          <Minus className="mx-auto h-4 w-4 text-[var(--wird-muted)]/60" />
                        )}
                      </td>
                      <td className="px-5 py-4 text-center">
                        {row.plusIncluded ? (
                          <Check className="mx-auto h-4 w-4 text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]" />
                        ) : (
                          <Minus className="mx-auto h-4 w-4 text-[var(--wird-muted)]/60" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </WirdReveal>

        {/* FAQ */}
        <WirdReveal reducedMotion={reducedMotion}>
          <div className="max-w-3xl space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--wird-ink)]">
              {isAr ? 'الأسئلة الشائعة حول WIRD Plus' : 'Frequently Asked Questions'}
            </h2>
            <div className="divide-y divide-[var(--wird-border)] rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)]">
              {WIRD_PLUS_FAQ.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className="px-4 sm:px-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex min-h-[48px] w-full items-center justify-between gap-4 py-3.5 text-start text-sm font-semibold text-[var(--wird-ink)] cursor-pointer"
                    >
                      <span>{isAr ? item.qAr : item.qEn}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--wird-muted)] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={reducedMotion ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <p className="pb-4 text-sm leading-relaxed text-[var(--wird-muted)]">
                            {isAr ? item.aAr : item.aEn}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </WirdReveal>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-[var(--wird-border-gold)] bg-[var(--wird-surface)] p-4 sm:p-6">
          <p className="text-sm font-medium text-[var(--wird-ink)]">
            {isAr
              ? 'لديك استفسار أو مقترح حول مزايا WIRD Plus؟'
              : 'Have a question or idea for WIRD Plus?'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('support')}
            className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[var(--wird-emerald)] px-5 text-xs font-semibold text-[var(--wird-on-emerald)] cursor-pointer"
          >
            <span>{isAr ? 'تواصل عبر مركز الدعم' : 'Open Support Center'}</span>
            <ForwardArrow className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
}

/* ========================================================================= */
/* 5. /wird/download                                                         */
/* ========================================================================= */
export function WirdDownloadPage({
  lang,
  wirdUpdate,
  wirdApp,
  onNavigate,
  reducedMotion,
}: {
  lang: Language;
  wirdUpdate: WirdUpdateManifest;
  wirdApp: ApplicationItem | null;
  onNavigate: (route: WirdSubRoute) => void;
  reducedMotion: boolean;
}) {
  const isAr = lang === 'ar';

  // Resolve real direct installer URL (never self-link back to /wird/download)
  const manifestUrl = wirdUpdate.downloadUrl?.trim() || '';
  const manifestIsDirectInstaller =
    isSafeExternalUrl(manifestUrl) &&
    !/\/wird\/download\/?$/i.test(manifestUrl);
  const catalogUrl = wirdApp?.downloadUrl?.trim() || '';
  const resolvedApkUrl = manifestIsDirectInstaller
    ? manifestUrl
    : isSafeExternalUrl(catalogUrl)
    ? catalogUrl
    : null;

  return (
    <div>
      <WirdPageHeader
        kicker={isAr ? 'قناة التحميل الرسمية' : 'Official Download Channel'}
        title={isAr ? 'تحميل WIRD | وِرد' : 'Download WIRD'}
        subtitle={
          isAr
            ? 'يبقى هذا المقر القناة الرسمية الدائمة لتطبيق وِرد حتى بعد نشر التطبيق مستقبلاً على متجر Google Play.'
            : 'This website remains the permanent official hub for WIRD even after future publication on Google Play.'
        }
      />

      <section className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <div className="grid items-center gap-8 sm:gap-10 lg:grid-cols-12">
          <WirdReveal reducedMotion={reducedMotion} className="lg:col-span-6 space-y-5 sm:space-y-6">
            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--wird-ink)]">
                {isAr ? 'النسخة الرسمية لنظام أندرويد' : 'Official Android Release'}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--wird-muted)]">
                {isAr
                  ? 'يمكنك الاطلاع على رقم الإصدار الحالي وتاريخ آخر تحديث متزامن مباشرة مع ملف التحديثات الرسمي للتطبيق.'
                  : 'Check the live release version and publish date synced directly from the official WIRD update manifest.'}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3.5 sm:gap-4 rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-4 sm:p-5 text-sm">
              <div>
                <dt className="text-xs text-[var(--wird-muted)]">
                  {isAr ? 'الإصدار الحالي' : 'Current Version'}
                </dt>
                <dd className="mt-1 font-semibold text-[var(--wird-ink)] tabular-nums">
                  {wirdUpdate.versionName} (#{wirdUpdate.versionCode})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--wird-muted)]">
                  {isAr ? 'تاريخ آخر تحديث' : 'Published Date'}
                </dt>
                <dd className="mt-1 font-semibold text-[var(--wird-ink)] tabular-nums">
                  {wirdUpdate.publishedAt}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--wird-muted)]">
                  {isAr ? 'حجم التطبيق' : 'App Size'}
                </dt>
                <dd className="mt-1 font-medium text-[var(--wird-muted)]">
                  {isAr ? 'يُحدَّث عند توفيره رسمياً' : 'Listed when confirmed'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--wird-muted)]">
                  {isAr ? 'متطلبات التشغيل' : 'Platform'}
                </dt>
                <dd className="mt-1 font-medium text-[var(--wird-ink)]">
                  {isAr ? 'نظام Android' : 'Android OS'}
                </dd>
              </div>
            </dl>

            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
              {resolvedApkUrl ? (
                <a
                  href={resolvedApkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-[var(--wird-emerald)] px-6 text-sm font-semibold text-[var(--wird-on-emerald)] transition-colors hover:bg-[var(--wird-emerald-deep)] whitespace-nowrap shrink-0"
                >
                  <Download className="h-4 w-4" />
                  <span>{isAr ? 'تحميل ملف APK الرسمي' : 'Download Official APK'}</span>
                </a>
              ) : (
                <span className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--wird-border-gold)] bg-[var(--wird-surface)] px-5 text-xs font-semibold text-[var(--wird-muted)]">
                  {isAr ? 'رابط APK الرسمي قيد الإضافة' : 'Official APK link pending'}
                </span>
              )}

              {/* Google Play future-ready button slot */}
              <div className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] px-5 text-xs font-medium text-[var(--wird-muted)]">
                <Smartphone className="h-4 w-4" />
                <span>{isAr ? 'Google Play — قريباً' : 'Google Play — Coming Soon'}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--wird-muted)]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]" />
              <p>
                {isAr
                  ? 'لا تُنشر هنا إلا الروابط الرسمية المعتمدة من Family Apps. يمكنك أيضاً مراجعة تفاصيل الإصدار في صفحة التحديثات.'
                  : 'Only official links approved by Family Apps are published here. Review full changelog notes on the Updates page.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]">
              <button
                type="button"
                onClick={() => onNavigate('updates')}
                className="inline-flex min-h-[40px] items-center gap-1 hover:underline cursor-pointer"
              >
                <span>{isAr ? 'سجل التحديثات' : 'View Changelog'}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('support')}
                className="inline-flex min-h-[40px] items-center gap-1 hover:underline cursor-pointer"
              >
                <span>{isAr ? 'تواجه مشكلة في التحميل؟' : 'Need help downloading?'}</span>
              </button>
            </div>
          </WirdReveal>

          <WirdReveal delay={0.08} reducedMotion={reducedMotion} className="lg:col-span-6 flex flex-col items-center">
            <div className="w-full max-w-[225px] sm:max-w-[270px] rounded-2xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-2">
              <div className="aspect-[720/1560] w-full overflow-hidden rounded-xl bg-[#0f3d2e]">
                <img
                  src={WIRD_VERIFIED_ASSETS.welcomeOnboarding}
                  alt={
                    isAr
                      ? 'شاشة الترحيب الرسمية لتطبيق وِرد — إصدار رمضان ١٤٤٨ هـ مع شعار التطبيق وعبارة رفيقك الإيماني الهادئ في رمضان'
                      : 'Official WIRD welcome screen displaying the app emblem and Ramadan 1448 edition introduction'
                  }
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-[var(--wird-muted)]">
              {isAr
                ? 'شاشة الترحيب الرسمية لتطبيق وِرد — إصدار رمضان ١٤٤٨ هـ'
                : 'Official WIRD welcome screen — Ramadan 1448 Edition'}
            </p>
          </WirdReveal>
        </div>
      </section>
    </div>
  );
}

/* ========================================================================= */
/* 6. /wird/privacy                                                          */
/* ========================================================================= */
export function WirdPrivacyPage({
  lang,
  onNavigate,
  reducedMotion,
}: {
  lang: Language;
  onNavigate: (route: WirdSubRoute) => void;
  reducedMotion: boolean;
}) {
  const isAr = lang === 'ar';
  return (
    <div>
      <WirdPageHeader
        kicker={isAr ? 'الشفافية والخصوصية' : 'Transparency & Privacy'}
        title={isAr ? 'سياسة الخصوصية — WIRD | وِرد' : 'Privacy Policy — WIRD'}
        subtitle={
          isAr
            ? 'هيكل واضح ومهيّأ لاستقبال النص القانوني الرسمي المعتمد بعد مراجعته دون افتراض ممارسات غير موجودة.'
            : 'A clean, readable structure prepared to receive the final approved privacy policy without fabricating legal practices.'
        }
      />

      <section className="mx-auto max-w-4xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-16 space-y-4 sm:space-y-6">
        {WIRD_PRIVACY_SECTIONS.map((sec, idx) => (
          <WirdReveal key={sec.id} delay={Math.min(idx * 0.03, 0.2)} reducedMotion={reducedMotion}>
            <article className="rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-4 sm:p-6 space-y-2">
              <h2 className="text-base sm:text-lg font-semibold text-[var(--wird-ink)]">
                {isAr ? sec.titleAr : sec.titleEn}
              </h2>
              <p className="text-sm leading-[1.85] text-[var(--wird-muted)]">
                {isAr ? sec.bodyAr : sec.bodyEn}
              </p>
            </article>
          </WirdReveal>
        ))}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-[var(--wird-border-gold)] bg-[var(--wird-surface)] p-4 sm:p-6">
          <p className="text-xs leading-relaxed text-[var(--wird-muted)]">
            {isAr
              ? 'للاستفسارات المتعلقة بالخصوصية حتى نشر البريد الرسمي المعتمد، يرجى استخدام مركز الدعم.'
              : 'For privacy inquiries before the official privacy email is published, please use the Support Center.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('support')}
            className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center rounded-xl bg-[var(--wird-emerald)] px-5 text-xs font-semibold text-[var(--wird-on-emerald)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isAr ? 'مركز دعم WIRD' : 'WIRD Support'}
          </button>
        </div>
      </section>
    </div>
  );
}

/* ========================================================================= */
/* 7. /wird/* 404 Fallback                                                   */
/* ========================================================================= */
export function WirdNotFoundPage({
  lang,
  onNavigate,
  onBackToFamilyApps,
}: {
  lang: Language;
  onNavigate: (route: WirdSubRoute) => void;
  onBackToFamilyApps: () => void;
}) {
  const isAr = lang === 'ar';
  return (
    <section className="mx-auto max-w-2xl px-4 py-16 sm:py-24 text-center space-y-5">
      <p className="text-sm font-semibold text-[var(--wird-gold)] tabular-nums">404</p>
      <h1 className="text-2xl sm:text-3xl font-bold text-[var(--wird-ink)]">
        {isAr ? 'الصفحة المطلوبة غير موجودة' : 'Page not found'}
      </h1>
      <p className="text-sm leading-relaxed text-[var(--wird-muted)]">
        {isAr
          ? 'يمكنك العودة إلى الصفحة الرئيسية لمقر WIRD | وِرد أو الانتقال إلى الموقع الرئيسي لـ Family Apps.'
          : 'Return to the WIRD homepage or navigate back to the Family Apps main site.'}
      </p>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center rounded-xl bg-[var(--wird-emerald)] px-5 text-xs font-semibold text-[var(--wird-on-emerald)] cursor-pointer"
        >
          {isAr ? 'الرئيسية — WIRD' : 'WIRD Home'}
        </button>
        <button
          type="button"
          onClick={onBackToFamilyApps}
          className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center rounded-xl border border-[var(--wird-border)] px-5 text-xs font-semibold text-[var(--wird-ink)] cursor-pointer"
        >
          {isAr ? 'Family Apps' : 'Family Apps'}
        </button>
      </div>
    </section>
  );
}
