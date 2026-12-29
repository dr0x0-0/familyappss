import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Maximize2,
  X,
} from 'lucide-react';
import type { ApplicationItem, Language } from '../../types/ecosystem';
import { isSafeExternalUrl } from '../../utils/validation';
import type { WirdUpdateManifest } from '../../utils/wirdUpdate';
import {
  WIRD_FEATURES,
  WIRD_SCREENSHOT_CATEGORIES,
  WIRD_SCREENSHOT_SLOTS,
  WIRD_VERIFIED_ASSETS,
  type WirdMediaSlot,
  type WirdScreenshotCategory,
  type WirdSubRoute,
} from '../../data/wirdHqData';
import { WirdFeatureIcon } from './WirdFeatureIcon';
import { WirdBrandEmblem, WirdReservedMediaSlot } from './WirdVisualSlots';

export function WirdHomePage({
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
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  // All 21 authentic verified screenshots captured directly from the app
  const allVerifiedShots = WIRD_SCREENSHOT_SLOTS.filter((s) => s.verified && s.imageUrl !== null);
  const [selectedCategory, setSelectedCategory] = useState<WirdScreenshotCategory>('home');
  const verifiedShots =
    selectedCategory === 'all'
      ? allVerifiedShots
      : allVerifiedShots.filter((s) => s.category === selectedCategory);
  const [selectedShotIdx, setSelectedShotIdx] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const safeShotIdx = selectedShotIdx < verifiedShots.length ? selectedShotIdx : 0;
  const currentShot = verifiedShots[safeShotIdx] ?? verifiedShots[0];

  // Resolve real direct APK URL strictly for the bottom-of-page download section
  const manifestUrl = wirdUpdate.downloadUrl?.trim() || '';
  const manifestIsDirectInstaller =
    isSafeExternalUrl(manifestUrl) && !/\/wird\/download\/?$/i.test(manifestUrl);
  const catalogUrl = wirdApp?.downloadUrl?.trim() || '';
  const resolvedApkUrl = manifestIsDirectInstaller
    ? manifestUrl
    : isSafeExternalUrl(catalogUrl)
    ? catalogUrl
    : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev + (isAr ? -1 : 1) + verifiedShots.length) % verifiedShots.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev + (isAr ? 1 : -1) + verifiedShots.length) % verifiedShots.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAr, lightboxIndex, verifiedShots.length]);

  const activeLightboxShot: WirdMediaSlot | null =
    lightboxIndex !== null ? verifiedShots[lightboxIndex] ?? null : null;

  return (
    <div>
      {/* 1. CLEAN OFFICIAL HERO (No install button here — download sits strictly at bottom of page) */}
      <section className="border-b border-[var(--wird-border)] bg-[var(--wird-bg)]">
        <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-16 lg:py-20 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Official Text Column */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5 lg:col-span-7"
            >
              <div className="flex items-center gap-3">
                <WirdBrandEmblem size={40} />
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-[var(--wird-muted)]">
                    By Family Apps
                  </p>
                  <p className="text-xs font-semibold text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]">
                    {isAr ? 'الصفحة الرسمية لتطبيق وِرد' : 'Official WIRD Product Page'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <h1 className="text-[clamp(1.9rem,4vw,3.4rem)] font-bold leading-[1.15] tracking-tight text-[var(--wird-ink)]">
                  WIRD | وِرد
                </h1>
                <p className="text-base sm:text-xl font-medium leading-relaxed text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]">
                  {isAr
                    ? 'تطبيق عربي متكامل للقرآن الكريم ومواقيت الصلاة والأذكار اليومية'
                    : 'An Arabic-first application for the Holy Quran, prayer times, and daily Adhkar'}
                </p>
              </div>

              <p className="max-w-xl text-sm sm:text-base leading-[1.85] text-[var(--wird-muted)]">
                {isAr
                  ? 'يجمع تطبيق وِرد المصحف الشريف، والتلاوات الصوتية، ومواقيت الصلاة، واتجاه القبلة، ومكتبة الأذكار اليومية، والمسبحة الإلكترونية ضمن واجهة واضحة ومنظمة تخلو من التشويش.'
                  : 'WIRD brings the Holy Quran, audio recitations, prayer times, Qibla direction, daily Adhkar, and a digital tasbih together in a clear, uncluttered interface.'}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('features')}
                  className="inline-flex min-h-[48px] sm:min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--wird-emerald)] px-6 text-sm font-semibold text-[var(--wird-on-emerald)] transition-colors hover:bg-[var(--wird-emerald-deep)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{isAr ? 'استعراض المميزات' : 'View Features'}</span>
                  <ForwardArrow className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('screenshots')}
                  className="inline-flex min-h-[48px] sm:min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] px-5 text-sm font-medium text-[var(--wird-ink)] transition-colors hover:border-[var(--wird-emerald)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{isAr ? 'لقطات التطبيق الرسمية' : 'Official Screenshots'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-[var(--wird-border)] pt-5 text-xs text-[var(--wird-muted)]">
                <span className="tabular-nums">
                  {isAr
                    ? `الإصدار الحالي ${wirdUpdate.versionName}`
                    : `Current version ${wirdUpdate.versionName}`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{wirdUpdate.publishedAt}</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onNavigate('updates')}
                  className="font-medium text-[var(--wird-emerald)] dark:text-[var(--wird-gold)] hover:underline cursor-pointer"
                >
                  {isAr ? 'سجل التحديثات' : 'Release Notes'}
                </button>
              </div>
            </motion.div>

            {/* Single Straight Authentic Screenshot Frame */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center lg:col-span-5"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="w-full max-w-[225px] sm:max-w-[270px] rounded-[22px] border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-2 transition-colors hover:border-[var(--wird-emerald)] cursor-pointer"
                aria-label={isAr ? 'عرض اللقطة الرئيسية بحجم أكبر' : 'View home screenshot full size'}
              >
                <div className="aspect-[720/1560] w-full overflow-hidden rounded-[16px] bg-[#0f3d2e]">
                  <img
                    src={WIRD_VERIFIED_ASSETS.homeDashboard}
                    alt={
                      isAr
                        ? 'الواجهة الرئيسية الرسمية لتطبيق وِرد تعرض التاريخ الهجري ومواقيت الصلاة'
                        : 'Official WIRD home dashboard showing Hijri date and prayer times'
                    }
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                </div>
              </button>
              <p className="mt-3 text-center text-xs text-[var(--wird-muted)]">
                {isAr
                  ? 'لقطة رسمية من الواجهة الرئيسية لتطبيق وِرد'
                  : 'Official screenshot of the WIRD home screen'}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. CONCISE OFFICIAL OVERVIEW */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-2 lg:col-span-4">
            <p className="text-xs font-semibold text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]">
              {isAr ? 'التعريف بالتطبيق' : 'Overview'}
            </p>
            <h2 className="text-2xl font-bold text-[var(--wird-ink)]">
              {isAr
                ? 'أدوات العبادة اليومية في واجهة موحدة'
                : 'Daily worship tools in one organized interface'}
            </h2>
          </div>

          <div className="space-y-4 text-sm sm:text-base leading-[1.85] text-[var(--wird-muted)] lg:col-span-8">
            <p>
              {isAr
                ? 'صُمّم تطبيق WIRD | وِرد لتسهيل الوصول إلى القرآن الكريم والأذكار اليومية ومواقيت الصلاة والأدوات المرتبطة بها ضمن بنية واضحة ومباشرة دون إعلانات مزعجة أو تشتيت.'
                : 'WIRD is structured to provide direct access to the Holy Quran, daily Adhkar, prayer times, and related tools without clutter or unnecessary distractions.'}
            </p>
            <div className="grid gap-6 border-t border-[var(--wird-border)] pt-6 sm:grid-cols-3 text-sm">
              <div className="space-y-1">
                <p className="font-semibold text-[var(--wird-ink)]">
                  {isAr ? 'دعم اللغة العربية' : 'Arabic-First Design'}
                </p>
                <p className="text-xs leading-relaxed text-[var(--wird-muted)]">
                  {isAr ? 'واجهة RTL واضحة وخط عربي مريح للقراءة.' : 'Clear RTL layout with readable typography.'}
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-[var(--wird-ink)]">
                  {isAr ? 'لقطات رسمية موثقة' : 'Authentic Captures'}
                </p>
                <p className="text-xs leading-relaxed text-[var(--wird-muted)]">
                  {isAr ? 'جميع الصور المعروضة مأخوذة مباشرة من التطبيق.' : 'Every displayed screenshot comes directly from the app.'}
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-[var(--wird-ink)]">
                  {isAr ? 'المحتوى الأساسي مجاني' : 'Core Content Free'}
                </p>
                <p className="text-xs leading-relaxed text-[var(--wird-muted)]">
                  {isAr ? 'القرآن والأذكار والمواقيت متاحة مجاناً للجميع.' : 'Quran, Adhkar, and prayer times remain free.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ALL 14 FEATURES — FLAT OFFICIAL GRID */}
      <section className="border-y border-[var(--wird-border)] bg-[var(--wird-surface)]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]">
                {isAr ? 'قائمة المميزات' : 'Capabilities'}
              </p>
              <h2 className="text-2xl font-bold text-[var(--wird-ink)]">
                {isAr ? 'المزايا والأقسام المتوفرة في التطبيق' : 'Features and sections inside WIRD'}
              </h2>
              <p className="text-sm text-[var(--wird-muted)]">
                {isAr
                  ? 'تُحدَّث هذه القائمة بما يطابق الوظائف الفعلية المعتمدة في الإصدارات المنشورة.'
                  : 'This list reflects the actual capabilities documented for published releases.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('features')}
              className="inline-flex h-10 items-center gap-2 self-start sm:self-auto rounded-lg border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] px-4 text-xs font-semibold text-[var(--wird-ink)] transition-colors hover:border-[var(--wird-emerald)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{isAr ? 'عرض صفحة المميزات' : 'Open Features Page'}</span>
              <ForwardArrow className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {WIRD_FEATURES.map((feat) => (
              <article
                key={feat.id}
                className="flex h-full flex-col rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--wird-emerald-soft)] text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]">
                    <WirdFeatureIcon icon={feat.icon} className="h-4.5 w-4.5" />
                  </span>
                  <span className="text-xs font-mono tabular-nums text-[var(--wird-muted)]">
                    {feat.index}
                  </span>
                </div>
                <h3 className="mt-4 text-sm font-semibold text-[var(--wird-ink)]">
                  {isAr ? feat.titleAr : feat.titleEn}
                </h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--wird-muted)]">
                  {isAr ? feat.summaryAr : feat.summaryEn}
                </p>
                {feat.availabilityNoteAr && (
                  <p className="mt-3 border-t border-[var(--wird-border)] pt-2.5 text-[11px] text-[var(--wird-muted)]">
                    {isAr ? feat.availabilityNoteAr : feat.availabilityNoteEn}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. AUTHENTIC SCREENSHOT VIEWER (All 21 Real Captures Organized by Section) */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]">
              {isAr ? 'معرض اللقطات الرسمية' : 'Official Screenshots'}
            </p>
            <h2 className="text-2xl font-bold text-[var(--wird-ink)]">
              {isAr ? 'لقطات حقيقية من واجهات تطبيق وِرد' : 'Verified screenshots from WIRD'}
            </h2>
            <p className="text-sm text-[var(--wird-muted)]">
              {isAr
                ? `جميع اللقطات (${allVerifiedShots.length} شاشة رسمية) مصنّفة حسب أقسام التطبيق ومعروضة بنسبها الأصلية دون قص.`
                : `All ${allVerifiedShots.length} official captures organized by section and displayed at native proportions without cropping.`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('screenshots')}
            className="inline-flex h-10 items-center gap-2 self-start sm:self-auto rounded-lg border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] px-4 text-xs font-semibold text-[var(--wird-ink)] transition-colors hover:border-[var(--wird-emerald)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{isAr ? `المعرض الكامل (${allVerifiedShots.length})` : `Full Gallery (${allVerifiedShots.length})`}</span>
            <ForwardArrow className="h-3.5 w-3.5" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label={isAr ? 'تصنيف لقطات تطبيق وِرد' : 'Filter WIRD screenshots by category'}
          className="mt-6 flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-0.5 sm:pb-0"
        >
          {WIRD_SCREENSHOT_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
            const count = allVerifiedShots.filter((s) => s.category === cat.id).length;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setSelectedShotIdx(0);
                  setLightboxIndex(null);
                }}
                className={`inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1.5 rounded-lg px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

        {currentShot && (
          <div className="mt-4 sm:mt-5 rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-4 sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentShot.id}
                initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8"
              >
                <div className="flex justify-center lg:col-span-5">
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(safeShotIdx)}
                    aria-label={isAr ? 'تكبير اللقطة' : 'Enlarge screenshot'}
                    className="group relative w-full max-w-[215px] sm:max-w-[250px] rounded-[20px] border border-[var(--wird-border)] bg-[var(--wird-bg-soft)] p-1.5 cursor-pointer"
                  >
                    <div className="aspect-[720/1560] w-full overflow-hidden rounded-[17px] bg-[#0f3d2e]">
                      <img
                        src={currentShot.imageUrl ?? ''}
                        alt={isAr ? currentShot.titleAr : currentShot.titleEn}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <span className="absolute bottom-3 end-3 flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] text-[var(--wird-ink)]">
                      <Maximize2 className="h-3.5 w-3.5" />
                    </span>
                  </button>
                </div>

                <div className="space-y-5 lg:col-span-7">
                  <div className="space-y-2">
                    <p className="text-xs font-mono tabular-nums text-[var(--wird-muted)]">
                      {String(safeShotIdx + 1).padStart(2, '0')} / {String(verifiedShots.length).padStart(2, '0')} · {isAr ? currentShot.sectionLabelAr : currentShot.sectionLabelEn}
                    </p>
                    <h3 className="text-xl sm:text-2xl font-bold text-[var(--wird-ink)]">
                      {isAr ? currentShot.titleAr : currentShot.titleEn}
                    </h3>
                    <p className="text-sm leading-[1.85] text-[var(--wird-muted)]">
                      {isAr ? currentShot.captionAr : currentShot.captionEn}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {verifiedShots.map((shot, idx) => {
                      const active = idx === safeShotIdx;
                      return (
                        <button
                          key={shot.id}
                          type="button"
                          onClick={() => setSelectedShotIdx(idx)}
                          aria-label={isAr ? shot.titleAr : shot.titleEn}
                          className={`w-[58px] sm:w-[68px] overflow-hidden rounded-lg border p-0.5 transition-all cursor-pointer ${
                            active
                              ? 'border-[var(--wird-emerald)] ring-1 ring-[var(--wird-emerald)] opacity-100'
                              : 'border-[var(--wird-border)] opacity-60 hover:opacity-100'
                          }`}
                        >
                          <div className="aspect-[720/1560] w-full overflow-hidden rounded-[6px] bg-[#0f3d2e]">
                            <img
                              src={shot.imageUrl ?? ''}
                              alt=""
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-contain"
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(safeShotIdx)}
                      className="inline-flex min-h-[44px] sm:min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[var(--wird-emerald)] px-4 text-xs font-semibold text-[var(--wird-on-emerald)] hover:bg-[var(--wird-emerald-deep)] cursor-pointer"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>{isAr ? 'عرض بالحجم الكامل' : 'View Full Size'}</span>
                    </button>
                    {verifiedShots.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedShotIdx((safeShotIdx + 1) % verifiedShots.length)
                        }
                        className="inline-flex min-h-[44px] sm:min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[var(--wird-border)] bg-[var(--wird-surface)] px-4 text-xs font-medium text-[var(--wird-ink)] hover:border-[var(--wird-emerald)] cursor-pointer"
                      >
                        <span>{isAr ? 'اللقطة التالية' : 'Next'}</span>
                        <ForwardArrow className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* 5. RELATED PAGES + OFFICIAL BOTTOM DOWNLOAD SECTION */}
      <section className="border-t border-[var(--wird-border)] bg-[var(--wird-surface)]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16 space-y-9 sm:space-y-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                route: 'rating' as WirdSubRoute,
                titleAr: 'تقييم التطبيق',
                titleEn: 'Rate WIRD',
                descAr: 'أرسل تقييمك وملاحظاتك عبر النموذج الرسمي.',
                descEn: 'Submit your rating and feedback.',
              },
              {
                route: 'reviews' as WirdSubRoute,
                titleAr: 'آراء المستخدمين',
                titleEn: 'User Reviews',
                descAr: 'تُعرض التقييمات الحقيقية بعد المراجعة والاعتماد.',
                descEn: 'Verified feedback displayed after review.',
              },
              {
                route: 'plus' as WirdSubRoute,
                titleAr: 'WIRD Plus',
                titleEn: 'WIRD Plus',
                descAr: 'تفاصيل المزايا الإضافية المقترحة مع بقاء الأساسيات مجانية.',
                descEn: 'Proposed optional features; core remains free.',
              },
              {
                route: 'support' as WirdSubRoute,
                titleAr: 'مركز الدعم',
                titleEn: 'Support Center',
                descAr: 'للإبلاغ عن المشكلات الفنية والاطلاع على الأسئلة الشائعة.',
                descEn: 'Report issues and read common questions.',
              },
            ].map((tile) => (
              <button
                key={tile.route}
                type="button"
                onClick={() => onNavigate(tile.route)}
                className="flex flex-col items-start justify-between rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-5 text-start transition-colors hover:border-[var(--wird-emerald)] cursor-pointer"
              >
                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-[var(--wird-ink)]">
                    {isAr ? tile.titleAr : tile.titleEn}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--wird-muted)]">
                    {isAr ? tile.descAr : tile.descEn}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]">
                  <span>{isAr ? 'فتح الصفحة' : 'Open'}</span>
                  <ForwardArrow className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </div>

          {/* Official Download & Install Section — Strictly at Bottom of Page */}
          <div
            id="wird-download-section"
            className="rounded-xl border border-[var(--wird-emerald)] bg-[var(--wird-emerald)] px-5 py-8 sm:px-10 sm:py-12 text-[#f6f2e8]"
          >
            <div className="grid items-center gap-7 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <p className="text-xs font-medium text-[#e4cf9b] tabular-nums">
                  {isAr
                    ? `الإصدار الرسمي ${wirdUpdate.versionName} (#${wirdUpdate.versionCode}) · ${wirdUpdate.publishedAt}`
                    : `Official release v${wirdUpdate.versionName} (#${wirdUpdate.versionCode}) · ${wirdUpdate.publishedAt}`}
                </p>

                <h2 className="text-xl sm:text-3xl font-bold leading-snug">
                  {isAr
                    ? 'تحميل وتثبيت تطبيق وِرد الرسمي'
                    : 'Download and Install WIRD'}
                </h2>

                <p className="max-w-xl text-sm sm:text-base leading-[1.85] text-[#f6f2e8]/85">
                  {isAr
                    ? 'يمكنك تنزيل أحدث حزمة رسمية لنظام أندرويد مباشرة من هنا، أو زيارة صفحة التحميل للاطلاع على ملاحظات الإصدار ومتطلبات التثبيت.'
                    : 'Download the latest official Android package directly, or visit the download page for full release notes and requirements.'}
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 sm:gap-4 pt-1">
                  {resolvedApkUrl ? (
                    <a
                      href={resolvedApkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] sm:min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#f6f2e8] px-6 text-sm font-semibold text-[#134a36] transition-opacity hover:opacity-95 whitespace-nowrap shrink-0"
                    >
                      <Download className="h-4 w-4" />
                      <span>{isAr ? 'تحميل التطبيق (APK)' : 'Download App (APK)'}</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigate('download')}
                      className="inline-flex min-h-[48px] sm:min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#f6f2e8] px-6 text-sm font-semibold text-[#134a36] transition-opacity hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      <span>{isAr ? 'الانتقال لصفحة التحميل' : 'Open Download Page'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onNavigate('updates')}
                    className="inline-flex min-h-[40px] items-center justify-center sm:justify-start gap-1.5 text-sm font-medium text-[#e4cf9b] underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{isAr ? 'سجل التحديثات ومتطلبات التشغيل' : 'Release notes & requirements'}</span>
                  </button>
                </div>
              </div>

              <div className="hidden lg:flex lg:col-span-4 justify-center">
                <div className="w-[164px] rounded-[20px] border border-white/25 bg-[#0b2f23] p-1.5">
                  <div className="aspect-[720/1560] w-full overflow-hidden rounded-[15px]">
                    <img
                      src={WIRD_VERIFIED_ASSETS.welcomeOnboarding}
                      alt={isAr ? 'شاشة الترحيب الرسمية لتطبيق وِرد' : 'Official WIRD welcome screen'}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal for Screenshot Preview */}
      <AnimatePresence>
        {activeLightboxShot && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? activeLightboxShot.titleAr : activeLightboxShot.titleEn}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          >
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-xl border border-[var(--wird-border)] bg-[var(--wird-bg)] p-5 shadow-xl"
            >
              <div className="flex items-center justify-between pb-3">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--wird-ink)]">
                    {isAr ? activeLightboxShot.titleAr : activeLightboxShot.titleEn}
                  </h3>
                  <p className="text-xs text-[var(--wird-muted)] tabular-nums">
                    {lightboxIndex + 1} / {verifiedShots.length}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label={isAr ? 'إغلاق' : 'Close'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--wird-border)] text-[var(--wird-ink)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <WirdReservedMediaSlot
                imageUrl={activeLightboxShot.imageUrl}
                alt={isAr ? activeLightboxShot.titleAr : activeLightboxShot.titleEn}
                labelAr={activeLightboxShot.titleAr}
                labelEn={activeLightboxShot.titleEn}
                recommendedSize={activeLightboxShot.recommendedSize}
                lang={lang}
                variant="phone"
                aspectClass="aspect-[720/1560]"
                className="max-h-[66vh] mx-auto"
              />

              <p className="mt-3 text-center text-xs text-[var(--wird-muted)]">
                {isAr ? activeLightboxShot.captionAr : activeLightboxShot.captionEn}
              </p>

              <div className="mt-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex - 1 + verifiedShots.length) % verifiedShots.length)
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--wird-border)] px-3.5 text-xs font-medium text-[var(--wird-ink)] cursor-pointer"
                >
                  {isAr ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                  <span>{isAr ? 'السابق' : 'Prev'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % verifiedShots.length)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--wird-border)] px-3.5 text-xs font-medium text-[var(--wird-ink)] cursor-pointer"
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
