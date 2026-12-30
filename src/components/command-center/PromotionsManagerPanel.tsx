import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  CloudUpload,
  Edit3,
  Eye,
  EyeOff,
  Film,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  Megaphone,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { ApplicationItem, Language } from '../../types/ecosystem';
import {
  TYPOGRAPHIC_POSTER_STYLES,
  type HeroMediaConfig,
  type PromotionBoardItem,
  type PromotionDraftInput,
  type PromotionMediaKind,
  type PromotionReelTheme,
  type PromotionType,
} from '../../types/promotions';
import { PROMOTIONS_STARTER_ITEMS } from '../../data/promotionsStarter';
import {
  listBlobWarehouse,
  uploadFileToBlobWarehouse,
  type BlobWarehouseItem,
} from '../../services/blobService';
import { LivePromoReel } from '../LivePromoReel';
import { TypographicPoster } from '../TypographicPoster';
import { parseVideoUrl } from '../../utils/mediaParser';

interface PromotionsManagerPanelProps {
  lang: Language;
  promotions: PromotionBoardItem[];
  applications: ApplicationItem[];
  heroMedia: HeroMediaConfig;
  publishingHero: boolean;
  onPublishHeroMedia: (nextHero: HeroMediaConfig) => Promise<void>;
  onSavePromotion: (draft: PromotionDraftInput) => Promise<void>;
  onDeletePromotion: (id: string) => Promise<void>;
  onSyncStarterPromotions: () => Promise<void>;
}

const TYPE_OPTIONS: Array<{
  id: PromotionType;
  en: string;
  ar: string;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
}> = [
  { id: 'ad', en: 'Ad & Slogans', ar: 'إعلان وشعارات', Icon: Megaphone },
  { id: 'app_update', en: 'App Update', ar: 'تحديث تطبيق', Icon: RefreshCw },
  { id: 'changelog', en: 'Platform Changes', ar: 'تغييرات المنظومة', Icon: Layers },
  { id: 'occasion', en: 'Occasion / Event', ar: 'مناسبة / فعالية', Icon: Calendar },
];

const REEL_THEMES: Array<{ id: PromotionReelTheme; en: string; ar: string }> = [
  { id: 'emerald_crest', en: 'Emerald Crest Orbit', ar: 'مدارات الزمرد والذهب' },
  { id: 'suite_showcase', en: 'Connected Apps Constellation', ar: 'شبكة التطبيقات المترابطة' },
  { id: 'release_pulse', en: 'Release Pulse Waves', ar: 'موجات الإصدار والتحديث' },
  { id: 'golden_occasion', en: 'Golden Occasion Pavilion', ar: 'قوس المناسبات الذهبي' },
];

function createEmptyDraft(displayOrder: number): PromotionDraftInput {
  const stamp = Date.now().toString(36);
  return {
    id: `promo-${stamp}`,
    type: 'ad',
    titleEn: '',
    titleAr: '',
    sloganEn: '',
    sloganAr: '',
    summaryEn: '',
    summaryAr: '',
    badgeLabelEn: '',
    badgeLabelAr: '',
    appId: 'ecosystem',
    mediaKind: 'live_reel',
    imageUrl: '',
    videoUrl: '',
    reelTheme: 'emerald_crest',
    ctaLabelEn: 'Explore Ecosystem',
    ctaLabelAr: 'استكشف المنظومة',
    ctaUrl: '#applications',
    eventDateLabel: '',
    pinned: false,
    active: true,
    displayOrder,
  };
}

export const PromotionsManagerPanel: React.FC<PromotionsManagerPanelProps> = ({
  lang,
  promotions,
  applications,
  heroMedia,
  publishingHero,
  onPublishHeroMedia,
  onSavePromotion,
  onDeletePromotion,
  onSyncStarterPromotions,
}) => {
  const isAr = lang === 'ar';

  // Section 1: Homepage Hero Media Editor State
  const [heroDraft, setHeroDraft] = useState<HeroMediaConfig>(heroMedia);
  useEffect(() => {
    setHeroDraft(heroMedia);
  }, [heroMedia]);

  // Section 2: Promotions CRUD State
  const [filterType, setFilterType] = useState<'all' | PromotionType>('all');
  const [editing, setEditing] = useState<PromotionDraftInput | null>(null);
  const [savingItem, setSavingItem] = useState(false);
  const [syncingStarter, setSyncingStarter] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Shared Upload & Blob Warehouse Modal
  const heroImgInputRef = useRef<HTMLInputElement | null>(null);
  const heroVidInputRef = useRef<HTMLInputElement | null>(null);
  const promoImgInputRef = useRef<HTMLInputElement | null>(null);
  const promoVidInputRef = useRef<HTMLInputElement | null>(null);

  const [uploadPct, setUploadPct] = useState<number>(0);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [blobPicker, setBlobPicker] = useState<{
    target: 'hero_img' | 'hero_vid' | 'promo_img' | 'promo_vid';
    kind: 'image' | 'video';
  } | null>(null);
  const [blobLoading, setBlobLoading] = useState(false);
  const [blobConfigured, setBlobConfigured] = useState(true);
  const [blobItems, setBlobItems] = useState<BlobWarehouseItem[]>([]);

  const isCloudSynced = promotions.length > 0;
  const displayedItems = useMemo(() => {
    const source = isCloudSynced ? promotions : PROMOTIONS_STARTER_ITEMS;
    if (filterType === 'all') return source;
    return source.filter((item) => item.type === filterType);
  }, [filterType, isCloudSynced, promotions]);

  const handleUploadAsset = async (
    file: File | undefined,
    target: 'hero_img' | 'hero_vid' | 'promo_img' | 'promo_vid'
  ) => {
    if (!file) return;
    setUploadError(null);
    setUploadingField(target);
    setUploadPct(0);
    try {
      const uploaded = await uploadFileToBlobWarehouse(file, 'promotions', (pct) => {
        setUploadPct(pct);
      });
      if (target === 'hero_img') {
        setHeroDraft((prev) => ({ ...prev, imageUrl: uploaded.url }));
      } else if (target === 'hero_vid') {
        setHeroDraft((prev) => ({ ...prev, videoUrl: uploaded.url }));
      } else if (target === 'promo_img') {
        setEditing((prev) => (prev ? { ...prev, imageUrl: uploaded.url } : prev));
      } else if (target === 'promo_vid') {
        setEditing((prev) =>
          prev ? { ...prev, videoUrl: uploaded.url, mediaKind: 'video' } : prev
        );
      }
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : isAr
          ? 'تعذر رفع الملف إلى Blob — يمكنك لصق الرابط المباشر مباشرة.'
          : 'Upload failed — you can paste a direct HTTPS URL instead.'
      );
    } finally {
      setUploadingField(null);
      setUploadPct(0);
    }
  };

  const openWarehousePicker = async (
    target: 'hero_img' | 'hero_vid' | 'promo_img' | 'promo_vid',
    kind: 'image' | 'video'
  ) => {
    setBlobPicker({ target, kind });
    setBlobLoading(true);
    setUploadError(null);
    try {
      const res = await listBlobWarehouse({ limit: 80 });
      setBlobConfigured(res.configured);
      setBlobItems(res.blobs.filter((b) => b.kind === kind));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : String(err));
    } finally {
      setBlobLoading(false);
    }
  };

  const handleApplyBlobSelection = (url: string) => {
    if (!blobPicker) return;
    if (blobPicker.target === 'hero_img') {
      setHeroDraft((prev) => ({ ...prev, imageUrl: url }));
    } else if (blobPicker.target === 'hero_vid') {
      setHeroDraft((prev) => ({ ...prev, videoUrl: url }));
    } else if (blobPicker.target === 'promo_img') {
      setEditing((prev) => (prev ? { ...prev, imageUrl: url } : prev));
    } else if (blobPicker.target === 'promo_vid') {
      setEditing((prev) => (prev ? { ...prev, videoUrl: url, mediaKind: 'video' } : prev));
    }
    setBlobPicker(null);
  };

  const handleSubmitEditing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.titleEn.trim().length < 2 || editing.titleAr.trim().length < 2) {
      setFormError(
        isAr
          ? 'يرجى إدخال العنوان بالعربية والإنجليزية (حرفان على الأقل).'
          : 'Please provide both Arabic and English titles (min 2 characters).'
      );
      return;
    }
    setFormError(null);
    setSavingItem(true);
    try {
      await onSavePromotion(editing);
      setEditing(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
    } finally {
      setSavingItem(false);
    }
  };

  const handleQuickToggle = async (
    item: PromotionBoardItem,
    patch: Partial<Pick<PromotionBoardItem, 'pinned' | 'active'>>
  ) => {
    setActionError(null);
    try {
      await onSavePromotion({
        ...item,
        ...patch,
      });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    }
  };

  const handlePublishHero = async () => {
    setActionError(null);
    try {
      await onPublishHeroMedia(heroDraft);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : isAr
          ? 'تعذر نشر واجهة البداية.'
          : 'Failed to publish hero media.'
      );
    }
  };

  const handleDelete = async (promoId: string) => {
    setActionError(null);
    setDeletingId(promoId);
    try {
      await onDeletePromotion(promoId);
      setConfirmDeleteId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setDeletingId(null);
    }
  };

  const handleSyncStarter = async () => {
    setActionError(null);
    setSyncingStarter(true);
    try {
      await onSyncStarterPromotions();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setSyncingStarter(false);
    }
  };

  const previewParsedVideo =
    editing?.mediaKind === 'video' && editing.videoUrl.trim()
      ? parseVideoUrl(editing.videoUrl)
      : null;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-xl sm:text-2xl font-semibold">
            {isAr
              ? 'إدارة الإعلانات، الفيديوهات، التحديثات والمناسبات'
              : 'Ads, Live Videos, App Updates & Occasions Board'}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
            {isAr
              ? 'تحكم كامل في صورة وفيديو الصفحة الرئيسية، ونشر الإعلانات والشعارات وأخبار التطبيقات والمناسبات المستقبلية.'
              : 'Customize the homepage hero showcase and publish promotional videos, banners, app updates, changelogs, and occasions.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={syncingStarter}
            onClick={() => void handleSyncStarter()}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3.5 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer disabled:opacity-50"
          >
            <CloudUpload size={14} />
            <span>
              {syncingStarter
                ? isAr
                  ? 'جارٍ المزامنة...'
                  : 'Syncing...'
                : isAr
                ? 'استيراد الحملات الجاهزة للسحابة'
                : 'Sync Starter Campaigns'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setEditing(createEmptyDraft((promotions.length || 5) + 1));
            }}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[var(--cmd-primary)] px-4 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
          >
            <Plus size={14} />
            <span>{isAr ? 'إضافة إعلان أو خبر جديد' : 'Add Ad / Update / Occasion'}</span>
          </button>
        </div>
      </div>

      {(uploadError || actionError) && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-xs text-amber-600 dark:text-amber-300"
        >
          <span>{actionError || uploadError}</span>
          <button
            type="button"
            onClick={() => {
              setUploadError(null);
              setActionError(null);
            }}
            className="cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* =================================================================== */}
      {/* SECTION 1: HOMEPAGE HERO VISUAL, LIVE VIDEO & SLOGAN CUSTOMIZER     */}
      {/* =================================================================== */}
      <section className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cmd-border)] pb-3">
          <div className="space-y-0.5">
            <h2 className="font-display text-base font-semibold">
              {isAr
                ? 'بطاقة الترحيب الرئيسية والشعار النصي'
                : 'Homepage Welcome Card & Slogan'}
            </h2>
            <p className="text-[var(--cmd-muted)]">
              {isAr
                ? 'تعرض الصفحة الرئيسية بطاقة الشعار الترحيبية للمنظومة، مع إمكانية رفع صورة أو فيديو مخصص اختيارياً.'
                : 'Homepage hero displays the Family Apps welcome crest card by default, or your custom cover media below.'}
            </p>
          </div>

          <button
            type="button"
            disabled={publishingHero}
            onClick={() => void handlePublishHero()}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[var(--cmd-accent)] px-4 font-semibold text-[#0B1612] cursor-pointer disabled:opacity-50"
          >
            <Save size={14} />
            <span>
              {publishingHero
                ? isAr
                  ? 'جارٍ النشر...'
                  : 'Publishing...'
                : isAr
                ? 'حفظ ونشر واجهة البداية'
                : 'Publish Hero Media'}
            </span>
          </button>
        </div>

        <div className="rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60 p-3.5 text-[11px] text-[var(--cmd-muted)] leading-relaxed">
          {isAr
            ? 'افتراضياً: تعرض واجهة البداية بطاقة شعار Family Apps الترحيبية مع العبارة المعتمدة أدناه. يمكنك إضافة رابط صورة أو فيديو مخصص متى رغبت بتحديثها.'
            : 'Default behavior: Hero shows the Family Apps emblem card with your slogan below. Add a custom image or video URL whenever you want to replace it.'}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
          {/* Optional Hero Custom Image URL (advanced override) */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-semibold">
                {isAr ? 'رابط غلاف مخصص (اختياري جداً)' : 'Custom Cover Image URL (Optional)'}
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  ref={heroImgInputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    void handleUploadAsset(f, 'hero_img');
                  }}
                />
                <button
                  type="button"
                  onClick={() => heroImgInputRef.current?.click()}
                  disabled={uploadingField !== null}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 py-1 text-[11px] font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
                >
                  <Upload size={11} />
                  <span>{uploadingField === 'hero_img' ? `${uploadPct}%` : isAr ? 'رفع' : 'Upload'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void openWarehousePicker('hero_img', 'image')}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 py-1 text-[11px] font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
                >
                  <FolderOpen size={11} />
                  <span>{isAr ? 'المستودع' : 'Blob'}</span>
                </button>
              </div>
            </div>
            <input
              dir="ltr"
              type="text"
              maxLength={500}
              value={heroDraft.imageUrl}
              onChange={(e) => setHeroDraft((prev) => ({ ...prev, imageUrl: e.target.value }))}
              placeholder={isAr ? 'اتركه فارغاً لاستخدام البطاقة الترحيبية الافتراضية' : 'Leave blank for default welcome crest card'}
              className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
            />
          </div>

          {/* Hero Live Video URL */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-semibold">
                {isAr
                  ? 'رابط فيديو البداية الحي (MP4 / YouTube - اختياري)'
                  : 'Hero Live Promo Video URL (MP4 / YouTube - optional)'}
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  ref={heroVidInputRef}
                  type="file"
                  accept="video/*"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    void handleUploadAsset(f, 'hero_vid');
                  }}
                />
                <button
                  type="button"
                  onClick={() => heroVidInputRef.current?.click()}
                  disabled={uploadingField !== null}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 py-1 text-[11px] font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
                >
                  <Upload size={11} />
                  <span>{uploadingField === 'hero_vid' ? `${uploadPct}%` : isAr ? 'رفع فيديو' : 'Upload'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void openWarehousePicker('hero_vid', 'video')}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 py-1 text-[11px] font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
                >
                  <FolderOpen size={11} />
                  <span>{isAr ? 'المستودع' : 'Blob'}</span>
                </button>
              </div>
            </div>
            <input
              dir="ltr"
              type="text"
              inputMode="url"
              maxLength={500}
              value={heroDraft.videoUrl}
              onChange={(e) => setHeroDraft((prev) => ({ ...prev, videoUrl: e.target.value }))}
              placeholder={
                isAr
                  ? 'اتركه فارغاً لعرض الفيلم الحركي التفاعلي للمنظومة أو ألصق رابط MP4'
                  : 'Leave blank for built-in Live Ecosystem Reel or paste MP4/YouTube URL'
              }
              className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold">
              {isAr ? 'شعار البداية بالإنجليزية (Hero Slogan EN)' : 'Hero Slogan (English)'}
            </label>
            <input
              dir="ltr"
              type="text"
              maxLength={160}
              value={heroDraft.sloganEn}
              onChange={(e) => setHeroDraft((prev) => ({ ...prev, sloganEn: e.target.value }))}
              placeholder="Connected suite of calm apps — crafted in emerald & warm stone."
              className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold">
              {isAr ? 'شعار البداية بالعربية (Hero Slogan AR)' : 'Hero Slogan (Arabic)'}
            </label>
            <input
              dir="rtl"
              type="text"
              maxLength={160}
              value={heroDraft.sloganAr}
              onChange={(e) => setHeroDraft((prev) => ({ ...prev, sloganAr: e.target.value }))}
              placeholder="منظومة تطبيقات مترابطة بهوية واحدة — هدوء في التصميم وقوة في الإنجاز"
              className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
            />
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION 2: CAMPAIGN / AD / UPDATE / OCCASION EDITOR FORM            */}
      {/* =================================================================== */}
      {editing && (
        <form
          onSubmit={(e) => void handleSubmitEditing(e)}
          className="rounded-[var(--cmd-radius)] border-2 border-[var(--cmd-accent)] bg-[var(--cmd-surface)] p-5 space-y-5 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cmd-border)] pb-3">
            <strong className="font-display text-base">
              {isAr ? 'تحرير عنصر في لوحة الإعلانات والتحديثات' : 'Edit Promotions Board Entry'}
            </strong>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] cursor-pointer"
              aria-label="Close editor"
            >
              <X size={14} />
            </button>
          </div>

          {formError && (
            <p className="rounded-lg border border-red-400/50 bg-red-500/10 p-3 text-red-500 font-semibold">
              {formError}
            </p>
          )}

          {/* Type + Media Kind + Linked App + Reel Theme */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'التصنيف' : 'Entry Type'}</span>
              <select
                value={editing.type}
                onChange={(e) =>
                  setEditing({ ...editing, type: e.target.value as PromotionType })
                }
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              >
                {TYPE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {isAr ? opt.ar : opt.en}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'نوع العرض البصري' : 'Media Mode'}</span>
              <select
                value={editing.mediaKind}
                onChange={(e) =>
                  setEditing({ ...editing, mediaKind: e.target.value as PromotionMediaKind })
                }
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              >
                <option value="live_reel">
                  {isAr ? 'عرض فيديو نصي متحرك تلقائياً' : 'Auto-Playing Motion Typography Reel'}
                </option>
                <option value="video">
                  {isAr ? 'فيديو مرفق (MP4 / YouTube)' : 'Direct Video (MP4 / YouTube)'}
                </option>
                <option value="image">
                  {isAr ? 'ملصق إعلاني نصي أو صورة' : 'Typographic Ad Poster / Image'}
                </option>
              </select>
            </label>

            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'ثيم الفيلم الحي' : 'Live Reel Theme'}</span>
              <select
                value={editing.reelTheme}
                onChange={(e) =>
                  setEditing({ ...editing, reelTheme: e.target.value as PromotionReelTheme })
                }
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              >
                {REEL_THEMES.map((th) => (
                  <option key={th.id} value={th.id}>
                    {isAr ? th.ar : th.en}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'التطبيق المرتبط' : 'Linked Application'}</span>
              <select
                value={editing.appId}
                onChange={(e) => setEditing({ ...editing, appId: e.target.value })}
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              >
                <option value="ecosystem">
                  {isAr ? 'منظومة Family Apps كاملة' : 'Full Family Apps Ecosystem'}
                </option>
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.name[lang]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Bilingual Titles & Slogans */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'العنوان بالعربية *' : 'Title (Arabic) *'}</span>
              <input
                dir="rtl"
                type="text"
                maxLength={140}
                required
                value={editing.titleAr}
                onChange={(e) => setEditing({ ...editing, titleAr: e.target.value })}
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </label>
            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'العنوان بالإنجليزية *' : 'Title (English) *'}</span>
              <input
                dir="ltr"
                type="text"
                maxLength={140}
                required
                value={editing.titleEn}
                onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })}
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </label>

            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'الشعار الترويجي (عربي)' : 'Slogan (Arabic)'}</span>
              <input
                dir="rtl"
                type="text"
                maxLength={180}
                value={editing.sloganAr}
                onChange={(e) => setEditing({ ...editing, sloganAr: e.target.value })}
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </label>
            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'الشعار الترويجي (إنجليزي)' : 'Slogan (English)'}</span>
              <input
                dir="ltr"
                type="text"
                maxLength={180}
                value={editing.sloganEn}
                onChange={(e) => setEditing({ ...editing, sloganEn: e.target.value })}
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </label>
          </div>

          {/* Summaries */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'التفاصيل بالعربية' : 'Details (Arabic)'}</span>
              <textarea
                dir="rtl"
                rows={3}
                maxLength={1200}
                value={editing.summaryAr}
                onChange={(e) => setEditing({ ...editing, summaryAr: e.target.value })}
                className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3"
              />
            </label>
            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'التفاصيل بالإنجليزية' : 'Details (English)'}</span>
              <textarea
                dir="ltr"
                rows={3}
                maxLength={1200}
                value={editing.summaryEn}
                onChange={(e) => setEditing({ ...editing, summaryEn: e.target.value })}
                className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3"
              />
            </label>
          </div>

          {/* Typographic Poster & Video Style Swatches + Custom Media URLs */}
          <div className="space-y-3 rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/55 p-3.5">
            <span className="block font-semibold">
              {isAr
                ? 'تصميم وألوان البوستر النصي / شاشة الفيديو التلقائية:'
                : 'Typographic Poster & Kinetic Billboard Style:'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {TYPOGRAPHIC_POSTER_STYLES.map((styleOpt) => {
                const selected = editing.reelTheme === styleOpt.id;
                return (
                  <button
                    key={styleOpt.id}
                    type="button"
                    onClick={() => setEditing({ ...editing, reelTheme: styleOpt.id })}
                    className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-start cursor-pointer transition-all ${
                      selected
                        ? 'border-[var(--cmd-primary)] ring-1 ring-[var(--cmd-primary)] bg-[var(--cmd-surface)]'
                        : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)]/70 hover:border-[var(--cmd-accent)]'
                    }`}
                  >
                    <span
                      className="h-7 w-7 rounded-lg border border-black/15 shrink-0 flex items-center justify-center font-display font-bold text-xs"
                      style={{ backgroundColor: styleOpt.bgHex, color: styleOpt.accentHex }}
                    >
                      F
                    </span>
                    <div className="min-w-0">
                      <span className="block truncate font-semibold text-[11px]">
                        {isAr ? styleOpt.labelAr : styleOpt.labelEn}
                      </span>
                      <span className="block truncate text-[10px] text-[var(--cmd-muted)]">
                        {isAr ? styleOpt.descAr : styleOpt.descEn}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">
                    {isAr ? 'رابط الصورة الإعلانية / الغلاف' : 'Poster / Image URL'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={promoImgInputRef}
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        void handleUploadAsset(f, 'promo_img');
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => promoImgInputRef.current?.click()}
                      disabled={uploadingField !== null}
                      className="inline-flex items-center gap-1 rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2 py-0.5 text-[11px] font-semibold cursor-pointer"
                    >
                      <Upload size={11} />
                      <span>{uploadingField === 'promo_img' ? `${uploadPct}%` : isAr ? 'رفع صورة' : 'Upload'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void openWarehousePicker('promo_img', 'image')}
                      className="inline-flex items-center gap-1 rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2 py-0.5 text-[11px] font-semibold cursor-pointer"
                    >
                      <FolderOpen size={11} />
                      <span>{isAr ? 'المستودع' : 'Blob'}</span>
                    </button>
                  </div>
                </div>
                <input
                  dir="ltr"
                  type="text"
                  maxLength={500}
                  value={editing.imageUrl}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                  className="min-h-[36px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">
                    {isAr ? 'رابط الفيديو الترويجي (MP4 / YouTube / Blob)' : 'Video URL (MP4 / YouTube / Blob)'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={promoVidInputRef}
                      type="file"
                      accept="video/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        void handleUploadAsset(f, 'promo_vid');
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => promoVidInputRef.current?.click()}
                      disabled={uploadingField !== null}
                      className="inline-flex items-center gap-1 rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2 py-0.5 text-[11px] font-semibold cursor-pointer"
                    >
                      <Upload size={11} />
                      <span>{uploadingField === 'promo_vid' ? `${uploadPct}%` : isAr ? 'رفع فيديو' : 'Upload'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void openWarehousePicker('promo_vid', 'video')}
                      className="inline-flex items-center gap-1 rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2 py-0.5 text-[11px] font-semibold cursor-pointer"
                    >
                      <FolderOpen size={11} />
                      <span>{isAr ? 'المستودع' : 'Blob'}</span>
                    </button>
                  </div>
                </div>
                <input
                  dir="ltr"
                  type="text"
                  inputMode="url"
                  maxLength={500}
                  value={editing.videoUrl}
                  onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })}
                  placeholder="https://... or /api/blob/file?..."
                  className="min-h-[36px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Badges, CTAs, Date & Ordering */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'وسم الحملة (عربي)' : 'Badge Label (Arabic)'}</span>
              <input
                dir="rtl"
                type="text"
                maxLength={60}
                value={editing.badgeLabelAr}
                onChange={(e) => setEditing({ ...editing, badgeLabelAr: e.target.value })}
                className="min-h-[36px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </label>
            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'وسم الحملة (إنجليزي)' : 'Badge Label (English)'}</span>
              <input
                dir="ltr"
                type="text"
                maxLength={60}
                value={editing.badgeLabelEn}
                onChange={(e) => setEditing({ ...editing, badgeLabelEn: e.target.value })}
                className="min-h-[36px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </label>
            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'تاريخ المناسبة / رقم الإصدار' : 'Date / Version Label'}</span>
              <input
                type="text"
                maxLength={60}
                value={editing.eventDateLabel}
                onChange={(e) => setEditing({ ...editing, eventDateLabel: e.target.value })}
                placeholder="v2.5 · Ramadan 2026"
                className="min-h-[36px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </label>

            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'نص الزر (عربي)' : 'CTA Label (Arabic)'}</span>
              <input
                dir="rtl"
                type="text"
                maxLength={60}
                value={editing.ctaLabelAr}
                onChange={(e) => setEditing({ ...editing, ctaLabelAr: e.target.value })}
                className="min-h-[36px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </label>
            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'نص الزر (إنجليزي)' : 'CTA Label (English)'}</span>
              <input
                dir="ltr"
                type="text"
                maxLength={60}
                value={editing.ctaLabelEn}
                onChange={(e) => setEditing({ ...editing, ctaLabelEn: e.target.value })}
                className="min-h-[36px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </label>
            <label className="space-y-1 block">
              <span className="font-semibold">{isAr ? 'وجهة الرابط (# أو https://)' : 'Action URL / Anchor'}</span>
              <input
                dir="ltr"
                type="text"
                maxLength={500}
                value={editing.ctaUrl}
                onChange={(e) => setEditing({ ...editing, ctaUrl: e.target.value })}
                placeholder="#applications"
                className="min-h-[36px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--cmd-border)] pt-3">
            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.pinned}
                  onChange={(e) => setEditing({ ...editing, pinned: e.target.checked })}
                />
                <span>{isAr ? 'تثبيت في الصدارة' : 'Pin to Top Stage'}</span>
              </label>

              <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                />
                <span>{isAr ? 'نشط وظاهر للزوار' : 'Active & Visible'}</span>
              </label>

              <label className="inline-flex items-center gap-2 font-semibold">
                <span>{isAr ? 'الترتيب:' : 'Order:'}</span>
                <input
                  type="number"
                  min={0}
                  max={9999}
                  value={editing.displayOrder}
                  onChange={(e) =>
                    setEditing({ ...editing, displayOrder: Number(e.target.value) || 0 })
                  }
                  className="w-20 min-h-[32px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 font-mono"
                />
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="min-h-[38px] rounded-lg border border-[var(--cmd-border)] px-4 font-semibold cursor-pointer"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={savingItem}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[var(--cmd-primary)] px-5 font-semibold text-[var(--cmd-on-primary)] cursor-pointer disabled:opacity-50"
              >
                <Check size={14} />
                <span>
                  {savingItem
                    ? isAr
                      ? 'جارٍ الحفظ...'
                      : 'Saving...'
                    : isAr
                    ? 'حفظ ونشر في السحابة'
                    : 'Save & Publish'}
                </span>
              </button>
            </div>
          </div>

          {/* Live Editor Preview */}
          <div className="rounded-xl border border-[var(--cmd-border)] overflow-hidden aspect-[16/8] min-h-[220px] bg-[#061B14]">
            {editing.mediaKind === 'video' && previewParsedVideo ? (
              previewParsedVideo.kind === 'youtube' || previewParsedVideo.kind === 'vimeo' ? (
                <iframe
                  src={previewParsedVideo.embedUrl}
                  title="Preview"
                  className="h-full w-full border-0"
                />
              ) : (
                <video
                  src={previewParsedVideo.src}
                  controls
                  autoPlay
                  muted
                  loop
                  className="h-full w-full object-cover"
                />
              )
            ) : editing.mediaKind === 'live_reel' ? (
              <LivePromoReel
                lang={lang}
                theme={editing.reelTheme}
                title={(isAr ? editing.titleAr : editing.titleEn) || (isAr ? 'معاينة الإعلان' : 'Campaign Preview')}
                slogan={isAr ? editing.sloganAr : editing.sloganEn}
                summary={isAr ? editing.summaryAr : editing.summaryEn}
                badgeLabel={isAr ? editing.badgeLabelAr : editing.badgeLabelEn}
                compact
              />
            ) : (
              <TypographicPoster
                lang={lang}
                theme={editing.reelTheme}
                title={(isAr ? editing.titleAr : editing.titleEn) || (isAr ? 'معاينة البوستر النصي' : 'Typographic Poster Preview')}
                slogan={isAr ? editing.sloganAr : editing.sloganEn}
                summary={isAr ? editing.summaryAr : editing.summaryEn}
                badgeLabel={isAr ? editing.badgeLabelAr : editing.badgeLabelEn}
                footerLabel={editing.eventDateLabel || 'FAMILY APPS'}
                customImageUrl={editing.imageUrl}
                compact
              />
            )}
          </div>
        </form>
      )}

      {/* =================================================================== */}
      {/* SECTION 3: LIST OF ALL ADS, UPDATES, CHANGELOGS & OCCASIONS         */}
      {/* =================================================================== */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`min-h-[34px] rounded-lg px-3 font-semibold cursor-pointer ${
                filterType === 'all'
                  ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                  : 'border border-[var(--cmd-border)] bg-[var(--cmd-surface)]'
              }`}
            >
              {isAr ? 'الكل' : 'All'}
            </button>
            {TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilterType(opt.id)}
                className={`min-h-[34px] rounded-lg px-3 font-semibold cursor-pointer ${
                  filterType === opt.id
                    ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                    : 'border border-[var(--cmd-border)] bg-[var(--cmd-surface)]'
                }`}
              >
                {isAr ? opt.ar : opt.en}
              </button>
            ))}
          </div>

          <span className="text-xs text-[var(--cmd-muted)]">
            {isCloudSynced
              ? isAr
                ? `${promotions.length} منشور محفوظ سحابياً`
                : `${promotions.length} cloud entries`
              : isAr
              ? 'تعرض الحملات الافتراضية — اضغط "استيراد الحملات الجاهزة" للتعديل السحابي'
              : 'Showing starter campaigns — sync or add new entries to customize in Firestore'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedItems.map((item) => {
            const typeMeta = TYPE_OPTIONS.find((t) => t.id === item.type) ?? TYPE_OPTIONS[0];
            const TypeIcon = typeMeta.Icon;
            return (
              <div
                key={item.id}
                className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] overflow-hidden flex flex-col justify-between"
              >
                <div className="flex flex-col sm:flex-row">
                  <div className="relative sm:w-48 aspect-video sm:aspect-auto shrink-0 overflow-hidden bg-[#061B14]">
                    {item.mediaKind === 'live_reel' ? (
                      <LivePromoReel
                        lang={lang}
                        theme={item.reelTheme}
                        title={isAr ? item.titleAr : item.titleEn}
                        slogan={isAr ? item.sloganAr : item.sloganEn}
                        badgeLabel={isAr ? item.badgeLabelAr : item.badgeLabelEn}
                        compact
                      />
                    ) : (
                      <TypographicPoster
                        lang={lang}
                        theme={item.reelTheme}
                        title={isAr ? item.titleAr : item.titleEn}
                        slogan={isAr ? item.sloganAr : item.sloganEn}
                        badgeLabel={isAr ? item.badgeLabelAr : item.badgeLabelEn}
                        customImageUrl={item.imageUrl}
                        compact
                      />
                    )}
                    <span className="absolute top-1.5 end-1.5 z-20 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200 inline-flex items-center gap-1">
                      {item.mediaKind === 'live_reel' ? (
                        <>
                          <Sparkles size={10} />
                          <span>{isAr ? 'عرض متحرك' : 'Motion Reel'}</span>
                        </>
                      ) : item.mediaKind === 'video' ? (
                        <>
                          <Film size={10} />
                          <span>{isAr ? 'فيديو' : 'Video'}</span>
                        </>
                      ) : (
                        <>
                          <ImageIcon size={10} />
                          <span>{isAr ? 'بوستر نصي' : 'Text Poster'}</span>
                        </>
                      )}
                    </span>
                  </div>

                  <div className="p-4 flex-1 min-w-0 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--cmd-muted)]">
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--cmd-accent)]">
                        <TypeIcon size={12} />
                        <span>{isAr ? typeMeta.ar : typeMeta.en}</span>
                      </span>
                      <span className="font-mono">#{item.displayOrder}</span>
                    </div>

                    <strong className="block font-display text-sm font-semibold truncate">
                      {isAr ? item.titleAr : item.titleEn}
                    </strong>

                    {(isAr ? item.sloganAr : item.sloganEn) && (
                      <p className="text-[11px] font-medium text-[var(--cmd-primary)] line-clamp-1">
                        {isAr ? item.sloganAr : item.sloganEn}
                      </p>
                    )}

                    <p className="text-[11px] text-[var(--cmd-muted)] line-clamp-2">
                      {isAr ? item.summaryAr : item.summaryEn}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[var(--cmd-border)] bg-[var(--cmd-bg)]/45 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleQuickToggle(item, { pinned: !item.pinned })}
                      className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold cursor-pointer ${
                        item.pinned
                          ? 'border-[var(--cmd-accent)] bg-[var(--cmd-accent)]/15 text-[var(--cmd-accent)]'
                          : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)]'
                      }`}
                    >
                      {item.pinned ? <PinOff size={12} /> : <Pin size={12} />}
                      <span>{item.pinned ? (isAr ? 'مثبّت' : 'Pinned') : isAr ? 'تثبيت' : 'Pin'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleQuickToggle(item, { active: !item.active })}
                      className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold cursor-pointer ${
                        item.active
                          ? 'border-[var(--cmd-border)] bg-[var(--cmd-surface)]'
                          : 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300'
                      }`}
                    >
                      {item.active ? <Eye size={12} /> : <EyeOff size={12} />}
                      <span>{item.active ? (isAr ? 'نشط' : 'Visible') : isAr ? 'مخفي' : 'Hidden'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setFormError(null);
                        setEditing({ ...item });
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--cmd-primary)] px-3 text-[11px] font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
                    >
                      <Edit3 size={12} />
                      <span>{isAr ? 'تعديل' : 'Edit'}</span>
                    </button>

                    {isCloudSynced &&
                      (confirmDeleteId === item.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={deletingId === item.id}
                            onClick={() => void handleDelete(item.id)}
                            className="inline-flex h-8 items-center rounded-lg bg-red-600 px-2.5 text-[11px] font-semibold text-white cursor-pointer disabled:opacity-60"
                          >
                            {deletingId === item.id
                              ? isAr
                                ? '...'
                                : '...'
                              : isAr
                              ? 'تأكيد'
                              : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="inline-flex h-8 items-center rounded-lg border border-[var(--cmd-border)] px-2 text-[11px] font-semibold cursor-pointer"
                          >
                            {isAr ? 'إلغاء' : 'Cancel'}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={isAr ? 'حذف العنصر' : 'Delete promotion'}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] text-red-500 hover:bg-red-500/10 cursor-pointer"
                        >
                          <Trash2 size={12} />
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Blob Warehouse Picker Modal */}
      {blobPicker && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setBlobPicker(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[var(--cmd-border)] pb-3">
              <strong className="font-display text-sm">
                {blobPicker.kind === 'video'
                  ? isAr
                    ? 'اختيار فيديو من مستودع Blob'
                    : 'Pick Video from Blob Warehouse'
                  : isAr
                  ? 'اختيار صورة من مستودع Blob'
                  : 'Pick Image from Blob Warehouse'}
              </strong>
              <button
                type="button"
                onClick={() => setBlobPicker(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            {blobLoading ? (
              <div className="py-8 text-center text-[var(--cmd-muted)]">
                <RefreshCw size={18} className="mx-auto mb-2 animate-spin" />
                <span>{isAr ? 'جارٍ تحميل المستودع...' : 'Loading warehouse...'}</span>
              </div>
            ) : !blobConfigured ? (
              <p className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-4 text-[var(--cmd-muted)]">
                {isAr
                  ? 'مستودع Blob غير مفعّل — يمكنك لصق أي رابط صورة أو فيديو HTTPS مباشرة.'
                  : 'Blob warehouse is not configured — paste any HTTPS URL directly.'}
              </p>
            ) : blobItems.length === 0 ? (
              <p className="py-6 text-center text-[var(--cmd-muted)]">
                {isAr
                  ? 'لا توجد ملفات مطابقة في المستودع حالياً.'
                  : 'No matching files in Blob warehouse yet.'}
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {blobItems.map((item) => (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => handleApplyBlobSelection(item.url)}
                    className="overflow-hidden rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)] text-start hover:border-[var(--cmd-accent)] cursor-pointer"
                  >
                    {item.kind === 'image' ? (
                      <img
                        src={item.url}
                        alt={item.fileName}
                        referrerPolicy="no-referrer"
                        className="aspect-video w-full object-cover"
                      />
                    ) : (
                      <div className="aspect-video w-full bg-black flex items-center justify-center text-amber-400">
                        <Film size={24} />
                      </div>
                    )}
                    <div className="p-2 truncate font-mono text-[10px]">{item.fileName}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
