import React, { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  Maximize2,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Video,
  X,
} from 'lucide-react';
import type { ApplicationItem, Language } from '../types/ecosystem';
import type { AppReviewItem } from '../types/cms';
import {
  FLAGSHIP_APPS_DATA,
  FLASH_DEMO_CATEGORIES,
  getFlagshipSubNavItems,
  MOTIVATION_PREVIEW_QUOTES,
  type FlagshipAppSlug,
  type FlagshipFeatureIconName,
  type FlagshipScreenshotSlot,
} from '../data/flagshipAppsData';
import { getAppBackground } from '../data/brandBackgrounds';
import { AppArtwork } from './AppArtwork';
import { AppIcon } from './AppIcon';
import { ProductTimelineReleases } from './ProductTimelineReleases';
import { submitVisitorInquiry } from '../services/firestoreService';
import { BLUEPRINT_CONSTRAINTS } from '../utils/ownerPortal';
import { isSafeExternalUrl } from '../utils/validation';

interface FlagshipAppHqProps {
  app: ApplicationItem;
  slug: FlagshipAppSlug;
  allApplications: ApplicationItem[];
  lang: Language;
  sanctuaryMode: boolean;
  reducedMotion: boolean;
  appReviews: AppReviewItem[];
  onSelectApp: (app: ApplicationItem) => void;
  onBackToCatalog: () => void;
  onNavigateToDownload?: (app: ApplicationItem) => void;
}

const FEATURE_ICON_MAP: Record<
  FlagshipFeatureIconName,
  React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
> = {
  layers: Layers,
  shield: ShieldCheck,
  sparkles: Sparkles,
  smartphone: Smartphone,
  folder: FolderOpen,
  calculator: Calculator,
  sun: Sun,
  bookmark: Bookmark,
  check: CheckCircle2,
  image: ImageIcon,
  video: Video,
  clock: Clock,
  sliders: SlidersHorizontal,
  download: Download,
};

const RATING_CATEGORIES = [
  { id: 'suggestion', labelAr: 'اقتراح تحسين', labelEn: 'Suggestion' },
  { id: 'bug', labelAr: 'مشكلة تقنية', labelEn: 'Technical Issue' },
  { id: 'ux', labelAr: 'تجربة الاستخدام', labelEn: 'User Experience' },
  { id: 'general', labelAr: 'انطباع عام', labelEn: 'General Note' },
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ------------------------------------------------------------------------- */
/* Live Interactive Mini Previews (Honest UI Demonstrations per Product)     */
/* ------------------------------------------------------------------------- */
function CalculatorLivePreview({ isAr }: { isAr: boolean }) {
  const [expr, setExpr] = useState('1250 + 340');
  const [display, setDisplay] = useState('1590');

  const evaluateSafe = (raw: string): string => {
    const normalized = raw.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    if (!/^[0-9+\-*/.%()\s]+$/.test(normalized)) return display;
    try {
      // Safe deterministic evaluator without eval using sanitized math tokens
      const tokens = normalized.match(/(\d+(?:\.\d+)?|\+|\-|\*|\/|%)/g);
      if (!tokens || tokens.length === 0) return '0';
      let current = parseFloat(tokens[0]);
      if (!Number.isFinite(current)) return '0';
      for (let i = 1; i < tokens.length; i += 2) {
        const op = tokens[i];
        const nextStr = tokens[i + 1];
        if (!nextStr) break;
        const nextVal = parseFloat(nextStr);
        if (!Number.isFinite(nextVal)) break;
        if (op === '+') current += nextVal;
        else if (op === '-') current -= nextVal;
        else if (op === '*') current *= nextVal;
        else if (op === '/') current = nextVal === 0 ? NaN : current / nextVal;
        else if (op === '%') current = (current * nextVal) / 100;
      }
      if (!Number.isFinite(current)) return isAr ? 'غير معرّف' : 'Undefined';
      return Number.isInteger(current) ? String(current) : String(Number(current.toFixed(6)));
    } catch {
      return display;
    }
  };

  const handlePress = (key: string) => {
    if (key === 'C') {
      setExpr('0');
      setDisplay('0');
      return;
    }
    if (key === '⌫') {
      const nextExpr = expr.length > 1 ? expr.slice(0, -1).trimEnd() : '0';
      setExpr(nextExpr || '0');
      setDisplay(evaluateSafe(nextExpr || '0'));
      return;
    }
    if (key === '=') {
      const res = evaluateSafe(expr);
      setDisplay(res);
      setExpr(res);
      return;
    }
    const isOp = ['+', '−', '×', '÷', '%'].includes(key);
    const nextExpr =
      expr === '0' && !isOp
        ? key
        : isOp
          ? `${expr} ${key} `
          : `${expr}${key}`;
    setExpr(nextExpr);
    if (!isOp) {
      setDisplay(evaluateSafe(nextExpr));
    }
  };

  const keys = [
    ['C', '÷', '×', '⌫'],
    ['7', '8', '9', '−'],
    ['4', '5', '6', '+'],
    ['1', '2', '3', '%'],
    ['0', '.', '='],
  ];

  return (
    <div
      dir="ltr"
      className="mx-auto max-w-[330px] rounded-2xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] p-4 shadow-sm space-y-3"
    >
      <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-4 text-right space-y-1">
        <p className="font-mono text-xs text-[var(--fa-muted)] truncate">{expr}</p>
        <p
          data-testid="calc-preview-display"
          className="font-display text-3xl font-bold tabular-nums text-[var(--fa-text)] truncate"
        >
          {display}
        </p>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {keys.flat().map((key) => {
          const isEq = key === '=';
          const isOp = ['÷', '×', '−', '+', '%', 'C', '⌫'].includes(key);
          return (
            <button
              key={key}
              type="button"
              onClick={() => handlePress(key)}
              className={`min-h-[44px] rounded-lg font-mono text-sm font-semibold transition-colors cursor-pointer ${
                isEq
                  ? 'col-span-2 bg-[var(--fa-primary)] text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)]'
                  : isOp
                    ? 'border border-[var(--fa-border-strong)] bg-[var(--fa-bg-alt)] text-[var(--fa-primary)] dark:text-[var(--fa-accent)] hover:border-[var(--fa-accent)]'
                    : 'border border-[var(--fa-border)] bg-[var(--fa-surface)] text-[var(--fa-text)] hover:border-[var(--fa-accent)]'
              }`}
            >
              {key}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MotivationLivePreview({ isAr }: { isAr: boolean }) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [savedIds, setSavedIds] = useState<string[]>(['mq-1']);
  const current = MOTIVATION_PREVIEW_QUOTES[quoteIdx] ?? MOTIVATION_PREVIEW_QUOTES[0];
  const isSaved = savedIds.includes(current.id);

  const toggleSave = () => {
    setSavedIds((prev) =>
      prev.includes(current.id) ? prev.filter((id) => id !== current.id) : [...prev, current.id]
    );
  };

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-6 sm:p-8 space-y-6">
      <div className="flex items-center justify-between gap-2 text-xs text-[var(--fa-muted)]">
        <span className="font-semibold text-[var(--fa-accent)]">
          {isAr ? current.categoryAr : current.categoryEn}
        </span>
        <span className="font-mono tabular-nums">
          {quoteIdx + 1} / {MOTIVATION_PREVIEW_QUOTES.length}
        </span>
      </div>

      <blockquote className="font-display text-lg sm:text-2xl font-medium leading-[1.7] text-[var(--fa-text)]">
        «{isAr ? current.quoteAr : current.quoteEn}»
      </blockquote>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--fa-border)] pt-4">
        <button
          type="button"
          onClick={toggleSave}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            isSaved
              ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
              : 'border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] hover:border-[var(--fa-accent)]'
          }`}
        >
          <Bookmark size={14} aria-hidden="true" />
          <span>
            {isSaved
              ? isAr
                ? `محفوظة (${savedIds.length})`
                : `Saved (${savedIds.length})`
              : isAr
                ? 'حفظ في المفضلة'
                : 'Save Quote'}
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setQuoteIdx(
                (prev) =>
                  (prev - 1 + MOTIVATION_PREVIEW_QUOTES.length) %
                  MOTIVATION_PREVIEW_QUOTES.length
              )
            }
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3.5 text-xs font-medium text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer"
          >
            {isAr ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            <span>{isAr ? 'السابق' : 'Prev'}</span>
          </button>
          <button
            type="button"
            onClick={() => setQuoteIdx((prev) => (prev + 1) % MOTIVATION_PREVIEW_QUOTES.length)}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3.5 text-xs font-medium text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer"
          >
            <span>{isAr ? 'التالية' : 'Next'}</span>
            {isAr ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
          </button>
        </div>
      </div>
    </div>
  );
}

function MyStoriesLivePreview({ isAr }: { isAr: boolean }) {
  const [sourceTab, setSourceTab] = useState<'wa' | 'business'>('wa');
  const [mediaTab, setMediaTab] = useState<'images' | 'videos' | 'saved'>('images');

  const items = [
    {
      id: 'st-1',
      titleAr: 'حالة صورة · مناسبة عائلية',
      titleEn: 'Photo Status · Family Moment',
      metaAr: 'جاهز للحفظ المحلي',
      metaEn: 'Ready to save locally',
    },
    {
      id: 'st-2',
      titleAr: 'لقطة مصوّرة · تحديث عمل',
      titleEn: 'Media Frame · Project Snapshot',
      metaAr: 'دقة أصلية',
      metaEn: 'Original clarity',
    },
    {
      id: 'st-3',
      titleAr: 'ملصق ترحيبي · حالة محفوظة',
      titleEn: 'Greeting Card · Local Copy',
      metaAr: 'في معرض الجهاز',
      metaEn: 'Stored on device',
    },
  ];

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-5 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--fa-border)] pb-4">
        <div className="flex items-center gap-1.5 rounded-lg bg-[var(--fa-bg-alt)] p-1">
          {(
            [
              { id: 'wa', ar: 'واتساب العادي', en: 'WhatsApp' },
              { id: 'business', ar: 'واتساب للأعمال', en: 'WA Business' },
            ] as const
          ).map((src) => (
            <button
              key={src.id}
              type="button"
              onClick={() => setSourceTab(src.id)}
              className={`min-h-[34px] rounded-md px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                sourceTab === src.id
                  ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                  : 'text-[var(--fa-muted)] hover:text-[var(--fa-text)]'
              }`}
            >
              {isAr ? src.ar : src.en}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          {(
            [
              { id: 'images', ar: 'الصور', en: 'Images' },
              { id: 'videos', ar: 'الفيديو', en: 'Videos' },
              { id: 'saved', ar: 'المحفوظات', en: 'Saved' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMediaTab(tab.id)}
              className={`min-h-[34px] rounded-md border px-3 text-xs font-medium cursor-pointer whitespace-nowrap ${
                mediaTab === tab.id
                  ? 'border-[var(--fa-accent)] text-[var(--fa-primary)] dark:text-[var(--fa-accent)] bg-[var(--fa-bg)]'
                  : 'border-[var(--fa-border)] text-[var(--fa-muted)]'
              }`}
            >
              {isAr ? tab.ar : tab.en}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between text-[11px] text-[var(--fa-muted)]">
              <span className="font-mono">0{idx + 1}</span>
              <span>{sourceTab === 'wa' ? 'WA' : 'WA Biz'}</span>
            </div>
            <p className="text-xs font-semibold text-[var(--fa-text)] leading-relaxed">
              {isAr ? item.titleAr : item.titleEn}
            </p>
            <p className="text-[11px] text-[var(--fa-accent)]">
              {mediaTab === 'videos'
                ? isAr
                  ? 'تبويب المقاطع'
                  : 'Video tab preview'
                : isAr
                  ? item.metaAr
                  : item.metaEn}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function FlashLivePreview({ isAr }: { isAr: boolean }) {
  const [selectedIds, setSelectedIds] = useState<string[]>(['temp']);

  const toggleItem = (id: string, safeReviewable: boolean) => {
    if (!safeReviewable) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedTotal = FLASH_DEMO_CATEGORIES.filter((c) => selectedIds.includes(c.id)).reduce(
    (sum, c) => sum + c.sizeGb,
    0
  );

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-5 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--fa-border)] pb-3 text-xs">
        <span className="font-semibold text-[var(--fa-text)]">
          {isAr ? 'مثال توضيحي لمراجعة فئات المساحة' : 'Illustrative Storage Review Breakdown'}
        </span>
        <span className="font-mono text-[var(--fa-accent)]">
          {isAr
            ? `محدد للمراجعة: ${selectedTotal.toFixed(1)} GB`
            : `Selected for review: ${selectedTotal.toFixed(1)} GB`}
        </span>
      </div>

      <div className="space-y-2.5">
        {FLASH_DEMO_CATEGORIES.map((cat) => {
          const checked = selectedIds.includes(cat.id);
          return (
            <button
              key={cat.id}
              type="button"
              disabled={!cat.safeReviewable}
              onClick={() => toggleItem(cat.id, cat.safeReviewable)}
              className={`w-full flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-start transition-colors ${
                cat.safeReviewable
                  ? checked
                    ? 'border-[var(--fa-primary)] bg-[var(--fa-bg)] cursor-pointer'
                    : 'border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/40 hover:border-[var(--fa-accent)] cursor-pointer'
                  : 'border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/25 opacity-70 cursor-not-allowed'
              }`}
            >
              <div className="min-w-0 space-y-0.5">
                <span className="block text-sm font-medium text-[var(--fa-text)]">
                  {isAr ? cat.labelAr : cat.labelEn}
                </span>
                <span className="block text-[11px] text-[var(--fa-muted)]">
                  {cat.safeReviewable
                    ? isAr
                      ? 'متاح للمراجعة اليدوية قبل أي حذف'
                      : 'Reviewable manually before deletion'
                    : isAr
                      ? 'محمي تلقائياً ولا يُلمس'
                      : 'Protected automatically'}
                </span>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-[var(--fa-primary)] dark:text-[var(--fa-accent)] shrink-0">
                {cat.sizeGb.toFixed(1)} GB
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* Flagship Product Headquarters Component                                   */
/* ------------------------------------------------------------------------- */
export const FlagshipAppHq: React.FC<FlagshipAppHqProps> = ({
  app,
  slug,
  allApplications,
  lang,
  sanctuaryMode,
  reducedMotion,
  appReviews,
  onSelectApp,
  onBackToCatalog,
  onNavigateToDownload,
}) => {
  const isAr = lang === 'ar';
  const profile = FLAGSHIP_APPS_DATA[slug];
  const appBg = getAppBackground(app.slug);
  const subNavItems = getFlagshipSubNavItems(lang);
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const [featureGroup, setFeatureGroup] = useState<'all' | 'core' | 'workflow' | 'privacy'>('all');
  const [openFaqId, setOpenFaqId] = useState<string | null>(profile.faqs[0]?.id ?? null);
  const [selectedShotIdx, setSelectedShotIdx] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedShotUrls, setFailedShotUrls] = useState<Record<string, boolean>>({});
  const markShotFailed = (url: string | null) => {
    if (!url) return;
    setFailedShotUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  // Interactive rating & inquiry state (identical to WirdRatingPage)
  const [stars, setStars] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [noteType, setNoteType] =
    useState<(typeof RATING_CATEGORIES)[number]['id']>('suggestion');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackBusy, setFeedbackBusy] = useState(false);
  const [feedbackResult, setFeedbackResult] = useState<'cloud_sent' | 'validated_only' | null>(null);

  // Combine owner-uploaded CMS screenshots with curated flagship profile metadata
  const gallerySlots: FlagshipScreenshotSlot[] = useMemo(() => {
    const ownerShots = (app.mediaImages ?? []).filter((m) => isSafeExternalUrl(m.url));
    if (ownerShots.length > 0) {
      const profileByUrl = new Map(
        profile.screenshotSlots
          .filter((slot) => Boolean(slot.imageUrl))
          .map((slot) => [slot.imageUrl!, slot])
      );
      return ownerShots.map((shot, i) => {
        const matched = profileByUrl.get(shot.url);
        const indexLabel = String(i + 1).padStart(2, '0');
        if (matched) {
          return {
            ...matched,
            index: indexLabel,
            imageUrl: shot.url,
          };
        }
        return {
          id: `${slug}-cms-${i}`,
          index: indexLabel,
          sectionAr: 'لقطة رسمية',
          sectionEn: 'Official Screenshot',
          titleAr: shot.captionAr || `${app.name.ar} — لقطة ${i + 1}`,
          titleEn: shot.captionEn || `${app.name.en} — Screen ${i + 1}`,
          captionAr: shot.captionAr || `لقطة رسمية من واجهة تطبيق ${app.name.ar}.`,
          captionEn: shot.captionEn || `Official interface capture of ${app.name.en}.`,
          recommendedSize: '720 × 1560 px',
          imageUrl: shot.url,
        };
      });
    }
    return profile.screenshotSlots;
  }, [app.mediaImages, app.name.ar, app.name.en, profile.screenshotSlots, slug]);

  const activeShot = gallerySlots[selectedShotIdx] ?? gallerySlots[0];
  const hasRealScreenshots = gallerySlots.some(
    (s) => Boolean(s.imageUrl) && !failedShotUrls[s.imageUrl!]
  );

  useEffect(() => {
    setSelectedShotIdx(0);
    setLightboxIndex(null);
    setFeatureGroup('all');
    setOpenFaqId(profile.faqs[0]?.id ?? null);
    setFeedbackResult(null);
    setFeedbackError(null);
  }, [profile.faqs, slug]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + (isAr ? -1 : 1) + gallerySlots.length) % gallerySlots.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + (isAr ? 1 : -1) + gallerySlots.length) % gallerySlots.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [gallerySlots.length, isAr, lightboxIndex]);

  const visibleFeatures =
    featureGroup === 'all'
      ? profile.features
      : profile.features.filter((f) => f.group === featureGroup);

  const implementedList = app.implementedCapabilities?.[lang] ?? app.features[lang];
  const plannedList = app.plannedCapabilities?.[lang] ?? [];
  const hasOfficialPackage = isSafeExternalUrl(app.downloadUrl);

  const relatedApps = useMemo(
    () => allApplications.filter((a) => a.id !== app.id).slice(0, 3),
    [allApplications, app.id]
  );

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(`flagship-${slug}-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleFeedbackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedbackError(null);

    if (stars < 1 || stars > 5) {
      setFeedbackError(
        isAr ? 'يرجى اختيار التقييم بالنجوم (من 1 إلى 5).' : 'Please select 1 to 5 stars.'
      );
      return;
    }
    const cleanMsg = feedbackMsg.trim();
    if (cleanMsg.length < 10) {
      setFeedbackError(
        isAr
          ? 'يرجى كتابة ملاحظة أو رأي لا يقل عن 10 أحرف.'
          : 'Please enter at least 10 characters.'
      );
      return;
    }
    const cleanEmail = email.trim();
    if (cleanEmail && !EMAIL_PATTERN.test(cleanEmail)) {
      setFeedbackError(
        isAr
          ? 'يرجى إدخال بريد إلكتروني صحيح أو تركه فارغاً.'
          : 'Enter a valid email address or leave blank.'
      );
      return;
    }

    setFeedbackBusy(true);
    try {
      const cat = RATING_CATEGORIES.find((c) => c.id === noteType);
      const composed = `[${app.name.en} Rating: ${stars}/5 | ${cat?.labelEn ?? noteType}]\n${cleanMsg}`.slice(
        0,
        BLUEPRINT_CONSTRAINTS.inquiryMessageMax
      );
      if (cleanEmail) {
        await submitVisitorInquiry(
          {
            name: (displayName.trim() || `${app.name.en} User`).slice(
              0,
              BLUEPRINT_CONSTRAINTS.inquiryNameMax
            ),
            email: cleanEmail,
            topic: 'application',
            message: composed,
          },
          lang
        );
        setFeedbackResult('cloud_sent');
      } else {
        setFeedbackResult('validated_only');
      }
      setFeedbackMsg('');
      setStars(0);
    } catch {
      setFeedbackError(
        isAr
          ? 'تعذّر إرسال الملاحظة حالياً، يرجى المحاولة بعد قليل.'
          : 'Could not submit feedback right now. Please try again shortly.'
      );
    } finally {
      setFeedbackBusy(false);
    }
  };

  return (
    <motion.div
      key={app.id}
      data-testid="application-page"
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="bg-[var(--fa-bg)] text-[var(--fa-text)] transition-colors duration-300"
    >
      {/* Top Bar: Back to Family Apps + Quick In-Page Section Jump Nav */}
      <div className="sticky top-14 sm:top-16 z-20 border-b border-[var(--fa-border)] bg-[var(--fa-bg)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <button
            type="button"
            data-testid="app-page-back-btn"
            onClick={onBackToCatalog}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer whitespace-nowrap shrink-0"
          >
            {isAr ? <ArrowRight size={13} aria-hidden="true" /> : <ArrowLeft size={13} aria-hidden="true" />}
            <span>{isAr ? 'دليل التطبيقات' : 'Catalog'}</span>
          </button>

          <nav
            aria-label={isAr ? 'أقسام صفحة التطبيق' : 'App sections'}
            className="flex flex-nowrap overflow-x-auto no-scrollbar items-center gap-1.5"
          >
            {subNavItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`min-h-[36px] rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  item.id === 'download'
                    ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)] font-semibold hover:bg-[var(--fa-primary-deep)]'
                    : 'text-[var(--fa-muted)] hover:bg-[var(--fa-surface)] hover:text-[var(--fa-text)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* 1. HERO SECTION (Matching WIRD HQ Structure — Clean Focal Anchor, Bottom Download) */}
      <section className="relative overflow-hidden border-b border-[var(--fa-border)] bg-[var(--fa-bg)]">
        <img
          src={appBg.src}
          alt=""
          aria-hidden="true"
          width={appBg.width}
          height={appBg.height}
          loading="eager"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-42 dark:opacity-28 select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 ltr:bg-gradient-to-r rtl:bg-gradient-to-l from-[var(--fa-bg)]/95 via-[var(--fa-bg)]/82 to-[var(--fa-bg)]/55"
        />
        <div className="relative z-10 mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="flex items-center gap-3.5">
                <AppIcon app={app} size={48} />
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-[var(--fa-muted)]">By Family Apps</p>
                  <p className="text-xs font-semibold text-[var(--fa-primary)] dark:text-[var(--fa-accent)]">
                    {isAr ? profile.heroBadgeAr : profile.heroBadgeEn}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <h1 className="font-display text-[clamp(1.9rem,4vw,3.3rem)] font-bold leading-[1.15] tracking-tight text-[var(--fa-text)]">
                  {app.name[lang]}
                </h1>
                <p className="text-base sm:text-xl font-medium leading-relaxed text-[var(--fa-primary)] dark:text-[var(--fa-accent)]">
                  {isAr ? profile.heroHeadlineAr : profile.heroHeadlineEn}
                </p>
              </div>

              <p className="max-w-xl text-sm sm:text-base leading-[1.85] text-[var(--fa-muted)]">
                {app.description[lang]}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="inline-flex min-h-[48px] sm:min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--fa-primary)] px-6 text-sm font-semibold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{isAr ? 'استعراض المميزات' : 'Explore Features'}</span>
                  <ForwardArrow className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('screenshots')}
                  className="inline-flex min-h-[48px] sm:min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] px-5 text-sm font-medium text-[var(--fa-text)] hover:border-[var(--fa-accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{isAr ? 'معرض اللقطات' : 'Screenshots Gallery'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-[var(--fa-border)] pt-5 text-xs text-[var(--fa-muted)]">
                <span className="tabular-nums">
                  {isAr
                    ? `الإصدار الحالي ${profile.release.versionName}`
                    : `Version ${profile.release.versionName}`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{profile.release.publishedAt}</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => scrollToSection('updates')}
                  className="font-medium text-[var(--fa-primary)] dark:text-[var(--fa-accent)] hover:underline cursor-pointer"
                >
                  {isAr ? 'ملاحظات الإصدار' : 'Release Notes'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[var(--fa-border-strong)]/50 bg-[var(--fa-surface)]/90 backdrop-blur-md p-3 shadow-[0_18px_46px_-26px_rgba(11,40,29,0.28)]">
                {gallerySlots[0]?.imageUrl &&
                gallerySlots[0].imageUrl !== profile.screenshotSlots[0]?.imageUrl ? (
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(0)}
                    aria-label={isAr ? 'تكبير معاينة التطبيق' : 'Expand app preview'}
                    className="group relative block w-full aspect-[4/3] overflow-hidden rounded-xl bg-[#0b231a] p-4 cursor-pointer"
                  >
                    <img
                      src={gallerySlots[0].imageUrl}
                      alt={isAr ? gallerySlots[0].titleAr : gallerySlots[0].titleEn}
                      referrerPolicy="no-referrer"
                      className="mx-auto h-full w-auto max-w-full rounded-xl object-contain shadow-lg"
                    />
                    <span className="absolute bottom-3 end-3 flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-black/45 text-white backdrop-blur-sm transition-transform group-hover:scale-105">
                      <Maximize2 size={14} />
                    </span>
                  </button>
                ) : gallerySlots[0]?.imageUrl ? (
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(0)}
                    aria-label={isAr ? 'تكبير معاينة التطبيق' : 'Expand app preview'}
                    className="group relative block w-full overflow-hidden rounded-xl cursor-pointer text-start"
                  >
                    <AppArtwork
                      app={app}
                      lang={lang}
                      sanctuaryMode={sanctuaryMode}
                      showIconBadge
                      className="aspect-[4/3] w-full rounded-xl border border-[var(--fa-border)]"
                    />
                    <span className="absolute bottom-3 end-3 z-20 flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-black/45 text-white backdrop-blur-sm transition-transform group-hover:scale-105">
                      <Maximize2 size={14} />
                    </span>
                  </button>
                ) : (
                  <AppArtwork
                    app={app}
                    lang={lang}
                    sanctuaryMode={sanctuaryMode}
                    showIconBadge
                    className="aspect-[4/3] w-full rounded-xl border border-[var(--fa-border)]"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT & 3 PILLARS OVERVIEW (Matching WIRD Section 2) */}
      <section
        id={`flagship-${slug}-overview`}
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-2 lg:col-span-4">
            <p className="text-xs font-semibold text-[var(--fa-primary)] dark:text-[var(--fa-accent)]">
              {isAr ? 'عن التطبيق' : 'About the App'}
            </p>
            <h2 className="font-display text-2xl font-bold text-[var(--fa-text)] leading-snug">
              {isAr ? profile.overviewHeadingAr : profile.overviewHeadingEn}
            </h2>
          </div>

          <div className="space-y-6 text-sm sm:text-base leading-[1.85] text-[var(--fa-muted)] lg:col-span-8">
            <p>{isAr ? profile.overviewLeadAr : profile.overviewLeadEn}</p>
            <div className="grid gap-6 border-t border-[var(--fa-border)] pt-6 sm:grid-cols-3 text-sm">
              {profile.pillars.map((pillar, idx) => (
                <div key={idx} className="space-y-1.5">
                  <p className="font-semibold text-[var(--fa-text)]">
                    {isAr ? pillar.titleAr : pillar.titleEn}
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                    {isAr ? pillar.descAr : pillar.descEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURES & CAPABILITIES GRID (Matching WIRD Features Grid + Scope Integrity) */}
      <section
        id={`flagship-${slug}-features`}
        className="border-y border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/55"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[var(--fa-primary)] dark:text-[var(--fa-accent)]">
                {isAr ? 'المزايا الموثقة' : 'Documented Capabilities'}
              </p>
              <h2 className="font-display text-2xl font-bold text-[var(--fa-text)]">
                {isAr ? `كل ما يقدّمه تطبيق ${app.name.ar}` : `Everything inside ${app.name.en}`}
              </h2>
            </div>

            <div
              role="tablist"
              aria-label={isAr ? 'تصنيف المميزات' : 'Filter capabilities'}
              className="flex flex-nowrap overflow-x-auto no-scrollbar items-center gap-1.5"
            >
              {(
                [
                  { id: 'all', ar: `الكل (${profile.features.length})`, en: `All (${profile.features.length})` },
                  { id: 'core', ar: 'الأساسية', en: 'Core' },
                  { id: 'workflow', ar: 'سير العمل', en: 'Workflow' },
                  { id: 'privacy', ar: 'الخصوصية والشفافية', en: 'Privacy' },
                ] as const
              ).map((tab) => {
                const active = featureGroup === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFeatureGroup(tab.id)}
                    className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                        : 'border border-[var(--fa-border)] bg-[var(--fa-surface)] text-[var(--fa-muted)] hover:text-[var(--fa-text)]'
                    }`}
                  >
                    {isAr ? tab.ar : tab.en}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleFeatures.map((feat) => {
              const IconComp = FEATURE_ICON_MAP[feat.icon] ?? Layers;
              return (
                <article
                  key={feat.id}
                  className="flex h-full flex-col rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 transition-colors hover:border-[var(--fa-accent)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--fa-primary)]/10 text-[var(--fa-primary)] dark:text-[var(--fa-accent)]">
                      <IconComp className="h-4.5 w-4.5" aria-hidden={true} />
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[var(--fa-muted)]">
                      {feat.index}
                    </span>
                  </div>
                  <h3 className="mt-4 text-sm sm:text-base font-semibold text-[var(--fa-text)]">
                    {isAr ? feat.titleAr : feat.titleEn}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs sm:text-sm leading-relaxed text-[var(--fa-muted)]">
                    {isAr ? feat.summaryAr : feat.summaryEn}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Honest Implemented vs Planned Scope Distinction */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--fa-primary)] uppercase">
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>{isAr ? 'النطاق المتوفر حالياً' : 'Currently Shipped Scope'}</span>
              </div>
              <ul className="space-y-2 text-sm text-[var(--fa-text)]">
                {implementedList.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[var(--fa-accent)] font-bold">·</span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {plannedList.length > 0 && (
              <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)]/70 p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--fa-accent)] uppercase">
                  <Layers size={15} aria-hidden="true" />
                  <span>{isAr ? 'التحسينات القادمة المخطط لها' : 'Planned Roadmap Items'}</span>
                </div>
                <ul className="space-y-2 text-sm text-[var(--fa-muted)]">
                  {plannedList.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[var(--fa-accent)] font-bold">·</span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE LIVE PREVIEW MODULE */}
      <section
        id={`flagship-${slug}-interactive`}
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-8"
      >
        <div className="space-y-2 text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold text-[var(--fa-accent)]">
            {isAr ? 'تجربة فورية داخل الصفحة' : 'Live In-Page Preview'}
          </p>
          <h2 className="font-display text-2xl font-bold text-[var(--fa-text)]">
            {isAr ? `جرّب فكرة عمل ${app.name.ar} مباشرة` : `Try ${app.name.en} Concept Live`}
          </h2>
        </div>

        {slug === 'modern-calculator' && <CalculatorLivePreview isAr={isAr} />}
        {slug === 'motivation-dose' && <MotivationLivePreview isAr={isAr} />}
        {slug === 'my-stories' && <MyStoriesLivePreview isAr={isAr} />}
        {slug === 'flash' && <FlashLivePreview isAr={isAr} />}
      </section>

      {/* 5. SCREENSHOTS GALLERY & PRE-WIRED SLOTS (Ready for User Screenshots Upload) */}
      <section
        id={`flagship-${slug}-screenshots`}
        className="border-y border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/55"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[var(--fa-primary)] dark:text-[var(--fa-accent)]">
                {isAr ? 'معرض لقطات التطبيق' : 'Screenshots & Interface'}
              </p>
              <h2 className="font-display text-2xl font-bold text-[var(--fa-text)]">
                {hasRealScreenshots
                  ? isAr
                    ? `لقطات رسمية من واجهات ${app.name.ar}`
                    : `Official captures from ${app.name.en}`
                  : isAr
                    ? `معرض شاشات ${app.name.ar} (مهيّأ لاستقبال اللقطات)`
                    : `${app.name.en} Screenshot Showcase (Ready for Captures)`}
              </h2>
              <p className="text-sm text-[var(--fa-muted)]">
                {hasRealScreenshots
                  ? isAr
                    ? 'جميع اللقطات معروضة بأبعادها الطبيعية مع إمكانية التكبير الكامل.'
                    : 'All official captures displayed in native proportions with zoom preview.'
                  : isAr
                    ? 'تم تجهيز جميع الإطارات الرسمية لعرض لقطات التطبيق فور تزويدنا بالصور دون قص أو تشويه.'
                    : 'Structured phone display frames are pre-configured and ready to showcase uploaded app captures cleanly.'}
              </p>
            </div>
          </div>

          {activeShot && (
            <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 sm:p-8">
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="flex justify-center lg:col-span-5">
                  <div className="w-full max-w-[230px] rounded-[22px] border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] p-2 shadow-sm">
                    <div className="aspect-[720/1560] w-full overflow-hidden rounded-[16px] border border-[var(--fa-border)] bg-[var(--fa-bg-alt)] flex flex-col justify-between p-4">
                      {activeShot.imageUrl && !failedShotUrls[activeShot.imageUrl] ? (
                        <button
                          type="button"
                          onClick={() => setLightboxIndex(selectedShotIdx)}
                          className="relative h-full w-full cursor-pointer group"
                          aria-label={isAr ? 'تكبير اللقطة' : 'Zoom screenshot'}
                        >
                          <img
                            src={activeShot.imageUrl}
                            alt={isAr ? activeShot.titleAr : activeShot.titleEn}
                            referrerPolicy="no-referrer"
                            onError={() => markShotFailed(activeShot.imageUrl)}
                            className="h-full w-full object-contain"
                          />
                          <span className="absolute bottom-2 end-2 flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] text-[var(--fa-text)]">
                            <Maximize2 size={14} />
                          </span>
                        </button>
                      ) : (
                        <>
                          <div className="flex items-center justify-between text-[10px] font-mono text-[var(--fa-muted)]">
                            <span>{activeShot.index}</span>
                            <span>{activeShot.recommendedSize}</span>
                          </div>
                          <div className="my-auto flex flex-col items-center text-center gap-3 px-2">
                            <AppIcon app={app} size={48} />
                            <p className="text-xs font-semibold text-[var(--fa-text)]">
                              {isAr ? activeShot.titleAr : activeShot.titleEn}
                            </p>
                            <p className="text-[11px] leading-relaxed text-[var(--fa-muted)]">
                              {isAr
                                ? 'مساحة جاهزة لصورة الشاشة الرسمية'
                                : 'Ready for official screenshot'}
                            </p>
                          </div>
                          <div className="border-t border-[var(--fa-border)] pt-2 text-center text-[10px] text-[var(--fa-accent)] font-medium">
                            {isAr ? activeShot.sectionAr : activeShot.sectionEn}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-5 lg:col-span-7">
                  <div className="space-y-2">
                    <p className="font-mono text-xs tabular-nums text-[var(--fa-muted)]">
                      {String(selectedShotIdx + 1).padStart(2, '0')} /{' '}
                      {String(gallerySlots.length).padStart(2, '0')} ·{' '}
                      {isAr ? activeShot.sectionAr : activeShot.sectionEn}
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--fa-text)]">
                      {isAr ? activeShot.titleAr : activeShot.titleEn}
                    </h3>
                    <p className="text-sm leading-[1.85] text-[var(--fa-muted)]">
                      {isAr ? activeShot.captionAr : activeShot.captionEn}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {gallerySlots.map((slot, idx) => {
                      const active = idx === selectedShotIdx;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setSelectedShotIdx(idx)}
                          className={`flex items-center gap-2.5 rounded-lg border p-2 text-start transition-colors cursor-pointer ${
                            active
                              ? 'border-[var(--fa-primary)] bg-[var(--fa-bg)] ring-1 ring-[var(--fa-primary)]'
                              : 'border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/40 hover:border-[var(--fa-accent)]'
                          }`}
                        >
                          {slot.imageUrl && !failedShotUrls[slot.imageUrl] && (
                            <span className="h-12 w-7 shrink-0 overflow-hidden rounded border border-[var(--fa-border)] bg-[var(--fa-surface)]">
                              <img
                                src={slot.imageUrl}
                                alt=""
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                onError={() => markShotFailed(slot.imageUrl)}
                                className="h-full w-full object-cover object-top"
                              />
                            </span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block font-mono text-[10px] text-[var(--fa-accent)]">
                              {slot.index}
                            </span>
                            <span className="mt-0.5 block truncate text-xs font-medium text-[var(--fa-text)]">
                              {isAr ? slot.sectionAr : slot.sectionEn}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 6. UPDATES, CHANGELOG & TIMELINE */}
      <section
        id={`flagship-${slug}-updates`}
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-8"
      >
        <div className="rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--fa-border)] pb-4">
            <div>
              <p className="text-xs font-semibold text-[var(--fa-accent)]">
                {isAr ? 'سجل الإصدار والتحديثات' : 'Release Notes'}
              </p>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[var(--fa-text)]">
                {isAr ? profile.release.titleAr : profile.release.titleEn}
              </h2>
            </div>
            <span dir="ltr" className="font-mono text-xs tabular-nums text-[var(--fa-muted)]">
              v{profile.release.versionName} (#{profile.release.versionCode}) ·{' '}
              {profile.release.publishedAt}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-[var(--fa-muted)]">
            {isAr ? profile.release.summaryAr : profile.release.summaryEn}
          </p>

          <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {(isAr ? profile.release.highlightsAr : profile.release.highlightsEn).map((hl, i) => (
              <li
                key={i}
                className="flex items-start gap-2 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3 text-xs text-[var(--fa-text)]"
              >
                <CheckCircle2
                  size={14}
                  className="mt-0.5 shrink-0 text-[var(--fa-accent)]"
                  aria-hidden="true"
                />
                <span className="leading-relaxed">{hl}</span>
              </li>
            ))}
          </ul>

          <p className="text-xs text-[var(--fa-muted)] border-t border-[var(--fa-border)] pt-3">
            <strong className="text-[var(--fa-text)]">
              {isAr ? 'متطلبات التشغيل: ' : 'Requirements: '}
            </strong>
            {isAr ? profile.release.requirementsAr : profile.release.requirementsEn}
          </p>
        </div>

        <ProductTimelineReleases lang={lang} app={app} showCmsReleases />
      </section>

      {/* 7. FAQ + MODERATED REVIEWS + SUBMIT FEEDBACK */}
      <section
        id={`flagship-${slug}-feedback`}
        className="border-t border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/55"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-12">
          {/* Approved CMS Reviews if available */}
          {appReviews.length > 0 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-bold flex items-center gap-2 text-[var(--fa-text)]">
                  <Star className="w-6 h-6 text-amber-500 fill-amber-400" />
                  <span>{isAr ? `آراء مستخدمي ${app.name.ar}` : `${app.name.en} User Reviews`}</span>
                </h2>
                <div className="flex items-center gap-2 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3 py-1.5 text-xs">
                  <span className="font-bold text-amber-500">
                    {(appReviews.reduce((s, r) => s + r.rating, 0) / appReviews.length).toFixed(1)}
                  </span>
                  <span className="text-[var(--fa-muted)]">({appReviews.length})</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {appReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--fa-text)]">
                        {rev.authorName}
                      </span>
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating ? 'fill-amber-400 text-amber-500' : 'text-stone-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                      {isAr ? rev.commentAr || rev.commentEn : rev.commentEn || rev.commentAr}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FAQ + Rating Form Grid */}
          <div className="grid gap-8 lg:grid-cols-12">
            {/* FAQ Column */}
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-semibold text-[var(--fa-accent)]">
                {isAr ? 'الأسئلة الشائعة والدعم' : 'FAQ & Support'}
              </p>
              <h2 className="font-display text-2xl font-bold text-[var(--fa-text)]">
                {isAr ? 'استفسارات حول الاستخدام والتثبيت' : 'Usage & Install Questions'}
              </h2>
              <div className="space-y-3 pt-1">
                {profile.faqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div
                      key={faq.id}
                      className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] overflow-hidden"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        className="w-full flex items-center justify-between gap-3 p-4 text-start text-sm font-semibold text-[var(--fa-text)] cursor-pointer"
                      >
                        <span>{isAr ? faq.questionAr : faq.questionEn}</span>
                        <ChevronDown
                          size={16}
                          className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-[var(--fa-border)] px-4 py-3.5 text-xs sm:text-sm leading-relaxed text-[var(--fa-muted)]">
                          {isAr ? faq.answerAr : faq.answerEn}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive Rating & Feedback Form */}
            <div className="lg:col-span-6">
              <div className="rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-5 sm:p-7 space-y-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[var(--fa-accent)]">
                    {isAr ? 'تقييم وملاحظات الزوار' : 'Rate & Feedback'}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[var(--fa-text)]">
                    {isAr ? `أرسل تقييمك لتطبيق ${app.name.ar}` : `Rate ${app.name.en}`}
                  </h3>
                </div>

                {feedbackResult ? (
                  <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-5 text-center space-y-3">
                    <CheckCircle2 className="mx-auto h-9 w-9 text-[var(--fa-primary)]" />
                    <p className="text-sm font-semibold text-[var(--fa-text)]">
                      {feedbackResult === 'cloud_sent'
                        ? isAr
                          ? 'تم إرسال تقييمك وملاحظتك للمراجعة بنجاح.'
                          : 'Your rating and note were sent for moderation.'
                        : isAr
                          ? 'تم التحقق من التقييم بنجاح. أضف بريدك الإلكتروني لإيصاله مباشرة لصندوق المالك.'
                          : 'Form validated. Include your email address to send directly to the owner.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setFeedbackResult(null)}
                      className="min-h-[38px] rounded-lg border border-[var(--fa-border)] px-4 text-xs font-semibold text-[var(--fa-text)] cursor-pointer"
                    >
                      {isAr ? 'إرسال ملاحظة أخرى' : 'Send another note'}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((n) => {
                        const active = (hoveredStar || stars) >= n;
                        return (
                          <button
                            key={n}
                            type="button"
                            onMouseEnter={() => setHoveredStar(n)}
                            onMouseLeave={() => setHoveredStar(0)}
                            onClick={() => setStars(n)}
                            aria-label={isAr ? `تقييم ${n} من 5` : `Rate ${n} out of 5`}
                            className="p-1 cursor-pointer"
                          >
                            <Star
                              className={`h-6 w-6 transition-colors ${
                                active ? 'fill-amber-400 text-amber-500' : 'text-[var(--fa-border-strong)]'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {RATING_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setNoteType(cat.id)}
                          className={`min-h-[34px] rounded-lg px-3 text-xs font-medium cursor-pointer ${
                            noteType === cat.id
                              ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                              : 'border border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-muted)]'
                          }`}
                        >
                          {isAr ? cat.labelAr : cat.labelEn}
                        </button>
                      ))}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder={isAr ? 'الاسم (اختياري)' : 'Your name (optional)'}
                        className="min-h-[40px] rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3 text-xs text-[var(--fa-text)] placeholder:text-[var(--fa-muted)]"
                      />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={isAr ? 'البريد الإلكتروني (للإرسال المباشر)' : 'Email (for direct submission)'}
                        className="min-h-[40px] rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3 text-xs text-[var(--fa-text)] placeholder:text-[var(--fa-muted)]"
                      />
                    </div>

                    <textarea
                      rows={3}
                      value={feedbackMsg}
                      onChange={(e) => setFeedbackMsg(e.target.value)}
                      placeholder={
                        isAr
                          ? 'شاركنا رأيك أو اقتراحك لتطوير التطبيق...'
                          : 'Share your thoughts or feedback...'
                      }
                      className="w-full rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3 text-xs text-[var(--fa-text)] placeholder:text-[var(--fa-muted)]"
                    />

                    {feedbackError && (
                      <p className="text-xs font-medium text-red-600 dark:text-red-400">
                        {feedbackError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={feedbackBusy}
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[var(--fa-primary)] px-5 text-xs font-semibold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] disabled:opacity-60 cursor-pointer"
                    >
                      <Send size={14} aria-hidden="true" />
                      <span>
                        {feedbackBusy
                          ? isAr
                            ? 'جارٍ الإرسال...'
                            : 'Sending...'
                          : isAr
                            ? 'إرسال التقييم والملاحظة'
                            : 'Submit Rating & Note'}
                      </span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. OFFICIAL BOTTOM DOWNLOAD BAND + RELATED APPS (Matching #wird-download-section) */}
      <section
        id={`flagship-${slug}-download`}
        className="border-t border-[var(--fa-border)] bg-[var(--fa-bg)]"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-12">
          <div className="rounded-xl border border-[#143F30] bg-[#143F30] px-5 py-8 sm:px-10 sm:py-12 text-[#f6f2e8]">
            <div className="grid items-center gap-7 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <p className="font-mono text-xs font-medium text-[#e4cf9b] tabular-nums">
                  {isAr
                    ? `الإصدار الرسمي v${profile.release.versionName} (#${profile.release.versionCode}) · Android APK`
                    : `Official Release v${profile.release.versionName} (#${profile.release.versionCode}) · Android APK`}
                </p>

                <h2 className="font-display text-xl sm:text-3xl font-bold leading-snug">
                  {isAr ? profile.downloadHeadingAr : profile.downloadHeadingEn}
                </h2>

                <p className="max-w-xl text-sm sm:text-base leading-[1.85] text-[#f6f2e8]/85">
                  {isAr ? profile.downloadSubtextAr : profile.downloadSubtextEn}
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 pt-1">
                  {hasOfficialPackage && onNavigateToDownload && (
                    <button
                      type="button"
                      data-testid={`product-install-btn-${app.slug}`}
                      onClick={() => onNavigateToDownload(app)}
                      className="inline-flex min-h-[48px] sm:min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#f6f2e8] px-6 text-sm font-semibold text-[#134a36] transition-opacity hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>{isAr ? 'الانتقال إلى صفحة التنزيل (APK)' : 'Open Download Page (APK)'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => scrollToSection('updates')}
                    className="inline-flex min-h-[40px] items-center justify-center sm:justify-start gap-1.5 text-sm font-medium text-[#e4cf9b] underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isAr ? 'ملاحظات الإصدار ومتطلبات التثبيت' : 'Release notes & requirements'}</span>
                  </button>
                </div>
              </div>

              <div className="hidden lg:flex lg:col-span-4 justify-center">
                <div className="rounded-2xl border border-[#e4cf9b]/35 bg-[#0c281e] p-6 flex flex-col items-center gap-3 text-center">
                  <AppIcon app={app} size={64} />
                  <p className="text-sm font-semibold text-[#f6f2e8]">{app.name[lang]}</p>
                  <p className="text-xs text-[#e4cf9b]">{app.versionLabel || 'Android APK'}</p>
                </div>
              </div>
            </div>
          </div>

          {relatedApps.length > 0 && (
            <div className="space-y-6 border-t border-[var(--fa-border)] pt-10">
              <h2 className="font-display text-2xl font-semibold text-[var(--fa-text)]">
                {isAr ? 'تطبيقات أخرى في منظومة Family Apps' : 'More from Family Apps'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {relatedApps.map((other) => (
                  <button
                    key={other.id}
                    type="button"
                    onClick={() => onSelectApp(other)}
                    className="group rounded-xl text-start border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 hover:border-[var(--fa-accent)] transition-colors cursor-pointer space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <AppIcon app={other} size={36} />
                      <h3 className="font-display text-lg font-semibold group-hover:text-[var(--fa-primary)] transition-colors">
                        {other.name[lang]}
                      </h3>
                    </div>
                    <p className="text-xs text-[var(--fa-muted)] line-clamp-2 leading-relaxed">
                      {other.tagline[lang]}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal when Real Screenshots Exist */}
      <AnimatePresence>
        {lightboxIndex !== null && gallerySlots[lightboxIndex]?.imageUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <p className="font-mono text-[11px] tabular-nums text-[var(--fa-accent)]">
                    {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                    {String(gallerySlots.length).padStart(2, '0')} ·{' '}
                    {isAr
                      ? gallerySlots[lightboxIndex].sectionAr
                      : gallerySlots[lightboxIndex].sectionEn}
                  </p>
                  <h3 className="text-sm font-semibold text-[var(--fa-text)] truncate">
                    {isAr
                      ? gallerySlots[lightboxIndex].titleAr
                      : gallerySlots[lightboxIndex].titleEn}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label={isAr ? 'إغلاق' : 'Close'}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--fa-border)] text-[var(--fa-text)] cursor-pointer hover:border-[var(--fa-accent)]"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="aspect-[720/1560] max-h-[60vh] mx-auto overflow-hidden rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)]">
                {gallerySlots[lightboxIndex].imageUrl &&
                !failedShotUrls[gallerySlots[lightboxIndex].imageUrl!] ? (
                  <img
                    src={gallerySlots[lightboxIndex].imageUrl ?? ''}
                    alt={
                      isAr
                        ? gallerySlots[lightboxIndex].titleAr
                        : gallerySlots[lightboxIndex].titleEn
                    }
                    referrerPolicy="no-referrer"
                    onError={() => markShotFailed(gallerySlots[lightboxIndex].imageUrl)}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-4 text-center">
                    <AppIcon app={app} size={48} />
                    <p className="text-xs text-[var(--fa-muted)]">
                      {isAr ? 'الصورة غير متوفرة حالياً' : 'Image currently unavailable'}
                    </p>
                  </div>
                )}
              </div>
              <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                {isAr
                  ? gallerySlots[lightboxIndex].captionAr
                  : gallerySlots[lightboxIndex].captionEn}
              </p>
              {gallerySlots.length > 1 && (
                <div className="flex items-center justify-between gap-3 border-t border-[var(--fa-border)] pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      const prev =
                        (lightboxIndex - 1 + gallerySlots.length) % gallerySlots.length;
                      setLightboxIndex(prev);
                      setSelectedShotIdx(prev);
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3 text-xs font-medium text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer"
                  >
                    {isAr ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                    <span>{isAr ? 'السابقة' : 'Previous'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = (lightboxIndex + 1) % gallerySlots.length;
                      setLightboxIndex(next);
                      setSelectedShotIdx(next);
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3 text-xs font-medium text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer"
                  >
                    <span>{isAr ? 'التالية' : 'Next'}</span>
                    {isAr ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
