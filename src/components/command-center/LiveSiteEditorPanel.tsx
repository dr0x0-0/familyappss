import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type {
  CustomBlockPlacement,
  CustomBlockTone,
  CustomLiveBlock,
  HomepageSectionId,
  SiteOverridesDoc,
  SiteSectionStyleOverride,
} from '../../types/siteOverrides';
import {
  createDefaultSiteOverrides,
  DEFAULT_SECTION_ORDER,
  moveSectionInOrder,
  SECTION_LABELS,
  toggleSectionVisibility,
} from '../../utils/siteOverrides';
import {
  discardSiteOverridesDraft,
  fetchSiteOverridesDraft,
  publishLiveSiteOverrides,
  resetLiveSiteOverrides,
  saveSiteOverridesDraft,
} from '../../services/siteOverridesService';
import { formatCloudError } from '../../services/firestoreService';
import type { CommandTabId } from '../../types/commandCenter';
import { isSafeExternalUrl } from '../../utils/validation';

type EditorSubTab = 'brand' | 'texts' | 'sections' | 'media_styles' | 'blocks' | 'legal' | 'history';

interface LiveSiteEditorPanelProps {
  lang: Language;
  ownerUid: string;
  initialOverrides: SiteOverridesDoc | null;
  onRefreshPublicData: () => Promise<void>;
  onOpenLiveEditOnSite: () => void;
  onJumpToTab: (tab: CommandTabId) => void;
  onNotify: (msg: string) => void;
  onRecordAction: (action: string, target: string) => void;
}

function createEmptyBlock(idx: number): CustomLiveBlock {
  return {
    id: `block-${Date.now().toString(36)}-${idx}`,
    titleEn: '',
    titleAr: '',
    bodyEn: '',
    bodyAr: '',
    badgeEn: 'Update',
    badgeAr: 'تحديث',
    ctaLabelEn: '',
    ctaLabelAr: '',
    ctaUrl: '',
    imageUrl: '',
    placement: 'middle',
    tone: 'emerald',
    active: true,
  };
}

export const LiveSiteEditorPanel: React.FC<LiveSiteEditorPanelProps> = ({
  lang,
  ownerUid,
  initialOverrides,
  onRefreshPublicData,
  onOpenLiveEditOnSite,
  onJumpToTab,
  onNotify,
  onRecordAction,
}) => {
  const isAr = lang === 'ar';
  const [subTab, setSubTab] = useState<EditorSubTab>('brand');
  const [draft, setDraftState] = useState<SiteOverridesDoc>(() =>
    initialOverrides ? structuredClone(initialOverrides) : createDefaultSiteOverrides()
  );
  const [isDirty, setIsDirty] = useState(false);
  const [hasSavedDraft, setHasSavedDraft] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [editingBlock, setEditingBlock] = useState<CustomLiveBlock | null>(null);
  const [blockFormError, setBlockFormError] = useState<string | null>(null);
  const [confirmDeleteBlockId, setConfirmDeleteBlockId] = useState<string | null>(null);
  const [past, setPast] = useState<SiteOverridesDoc[]>([]);
  const [future, setFuture] = useState<SiteOverridesDoc[]>([]);
  const [selectedStyleSection, setSelectedStyleSection] = useState<HomepageSectionId>('hero');

  const setDraft = (next: SiteOverridesDoc) => {
    setPast((prev) => [...prev.slice(-19), structuredClone(draft)]);
    setFuture([]);
    setIsDirty(true);
    setDraftState(next);
  };

  const handleUndo = () => {
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [structuredClone(draft), ...f.slice(0, 19)]);
    setDraftState(prev);
    setIsDirty(true);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p.slice(-19), structuredClone(draft)]);
    setDraftState(next);
    setIsDirty(true);
  };

  useEffect(() => {
    let active = true;
    void fetchSiteOverridesDraft().then((savedDraft) => {
      if (!active || !savedDraft) return;
      setHasSavedDraft(true);
      setDraftState(structuredClone(savedDraft));
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (initialOverrides && !isDirty && !hasSavedDraft) {
      setDraftState(structuredClone(initialOverrides));
    }
  }, [initialOverrides, isDirty, hasSavedDraft]);

  const handleSaveDraft = async () => {
    setSavingDraft(true);
    try {
      const saved = await saveSiteOverridesDraft(draft, ownerUid);
      setDraftState(saved);
      setIsDirty(false);
      setHasSavedDraft(true);
      onRecordAction(
        isAr ? 'حفظ مسودة الموقع المباشر' : 'Saved website editor draft',
        'site_overrides_drafts/current'
      );
      onNotify(
        isAr
          ? 'تم حفظ المسودة بأمان — لم يتأثر الموقع العام بعد.'
          : 'Draft saved safely — public site unchanged until published.'
      );
    } catch (err) {
      onNotify(formatCloudError(err, isAr));
    } finally {
      setSavingDraft(false);
    }
  };

  const handleDiscardDraft = async () => {
    try {
      await discardSiteOverridesDraft();
      setPast([]);
      setFuture([]);
      setIsDirty(false);
      setHasSavedDraft(false);
      setDraftState(
        initialOverrides ? structuredClone(initialOverrides) : createDefaultSiteOverrides()
      );
      onNotify(
        isAr ? 'تم إلغاء المسودة واستعادة النسخة المنشورة' : 'Draft discarded; restored published version'
      );
    } catch (err) {
      onNotify(formatCloudError(err, isAr));
    }
  };

  const handlePublishAll = async () => {
    setPublishing(true);
    try {
      const published = await publishLiveSiteOverrides(draft, ownerUid);
      setDraftState(published);
      setPast([]);
      setFuture([]);
      setIsDirty(false);
      setHasSavedDraft(false);
      await onRefreshPublicData();
      onRecordAction(
        isAr ? 'نشر تحديثات الموقع المباشرة' : 'Published live site content overrides',
        'site_overrides/live'
      );
      onNotify(
        isAr
          ? 'تم نشر كافة التعديلات على الموقع المباشر لجميع الزوار!'
          : 'All live site updates published to visitors!'
      );
    } catch (err) {
      onNotify(formatCloudError(err, isAr));
    } finally {
      setPublishing(false);
    }
  };

  const handleResetAll = async () => {
    setResetting(true);
    try {
      await resetLiveSiteOverrides();
      const fresh = createDefaultSiteOverrides();
      setPast([]);
      setFuture([]);
      setIsDirty(false);
      setHasSavedDraft(false);
      setDraftState(fresh);
      await onRefreshPublicData();
      onRecordAction(
        isAr ? 'استعادة النصوص والترتيب الافتراضي' : 'Reset live site overrides to defaults',
        'site_overrides/live'
      );
      onNotify(
        isAr ? 'تمت استعادة الإعدادات الافتراضية للموقع' : 'Default website content restored'
      );
    } catch (err) {
      onNotify(formatCloudError(err, isAr));
    } finally {
      setResetting(false);
    }
  };

  const handleSaveCustomBlock = () => {
    if (!editingBlock) return;
    if (editingBlock.titleEn.trim().length < 2 && editingBlock.titleAr.trim().length < 2) {
      setBlockFormError(
        isAr
          ? 'يرجى إدخال عنوان القسم بالعربية أو الإنجليزية (حرفان على الأقل).'
          : 'Please enter a block title in Arabic or English (minimum 2 characters).'
      );
      return;
    }
    const cleanCtaUrl = editingBlock.ctaUrl.trim();
    if (cleanCtaUrl && !cleanCtaUrl.startsWith('#') && !isSafeExternalUrl(cleanCtaUrl)) {
      setBlockFormError(
        isAr
          ? 'رابط الزر يجب أن يبدأ بـ https:// أو #section.'
          : 'CTA link must start with https:// or #section.'
      );
      return;
    }
    const cleanImageUrl = editingBlock.imageUrl.trim();
    if (cleanImageUrl && !isSafeExternalUrl(cleanImageUrl)) {
      setBlockFormError(
        isAr
          ? 'رابط صورة القسم يجب أن يكون رابط https:// آمن وصالِح.'
          : 'Section image URL must be a valid https:// URL.'
      );
      return;
    }
    setBlockFormError(null);
    const exists = draft.customBlocks.some((b) => b.id === editingBlock.id);
    const nextBlocks = exists
      ? draft.customBlocks.map((b) => (b.id === editingBlock.id ? editingBlock : b))
      : [...draft.customBlocks, editingBlock].slice(0, 10);
    setDraft({ ...draft, customBlocks: nextBlocks });
    setEditingBlock(null);
    onNotify(
      isAr
        ? 'تم تحديث القسم المخصص في المسودة — اضغط نشر لحفظه للزوار'
        : 'Block updated in draft — click Publish Live to sync'
    );
  };

  const updateSectionStyle = (
    sectionId: HomepageSectionId,
    patch: Partial<SiteSectionStyleOverride>
  ) => {
    const currentStyles = draft.sectionStyles ?? {};
    const existing = currentStyles[sectionId] ?? {};
    setDraft({
      ...draft,
      sectionStyles: {
        ...currentStyles,
        [sectionId]: { ...existing, ...patch },
      },
    });
  };

  const subTabs: Array<{
    id: EditorSubTab;
    labelEn: string;
    labelAr: string;
    Icon: React.ComponentType<{ size?: number }>;
  }> = [
    { id: 'brand', labelEn: 'Brand & SEO', labelAr: 'الهوية و SEO', Icon: Globe },
    { id: 'texts', labelEn: 'Texts & Buttons', labelAr: 'النصوص والأزرار', Icon: Edit3 },
    { id: 'sections', labelEn: 'Sections Order', labelAr: 'ترتيب وإخفاء الأقسام', Icon: Layers },
    { id: 'media_styles', labelEn: 'Media & Styles', labelAr: 'الصور والتنسيق', Icon: ImageIcon },
    { id: 'blocks', labelEn: 'Custom Sections', labelAr: 'أقسام مخصصة جديدة', Icon: Sparkles },
    { id: 'legal', labelEn: 'About & Legal', labelAr: 'عن المنظومة والخصوصية', Icon: FileText },
    { id: 'history', labelEn: 'History', labelAr: 'السجل', Icon: Clock },
  ];

  return (
    <div className="space-y-6">
      {/* Sticky Header & Live Publish Controls */}
      <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--cmd-primary)]">
              <ShieldCheck size={14} />
              <span>
                {isAr
                  ? 'تعديل الموقع بعد النشر · مزامنة فورية بدون إعادة رفع الكود'
                  : 'Post-Publish Live Website CMS · Zero-Redeploy Cloud Updates'}
              </span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-semibold">
              {isAr ? 'محرر الموقع المباشر بعد الإصدار' : 'Live Website Editor'}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
              {isAr
                ? 'عدّل نصوص الموقع، اسم المنظومة، عناوين الأقسام، ترتيبها وإخفائها، أو أضف أقساماً جديدة كلياً وستظهر للزوار مباشرة.'
                : 'Modify brand titles, SEO metadata, section copy, layout ordering & visibility, or custom blocks—live for all visitors immediately.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex min-h-[34px] items-center rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 text-[11px] font-semibold">
              {isDirty
                ? isAr
                  ? 'تغييرات غير محفوظة'
                  : 'Unsaved Draft'
                : hasSavedDraft
                ? isAr
                  ? 'مسودة محفوظة'
                  : 'Draft Saved'
                : isAr
                ? 'مطابق للمنشور'
                : 'Synced Live'}
            </span>

            <button
              type="button"
              onClick={handleUndo}
              disabled={past.length === 0}
              aria-label={isAr ? 'تراجع' : 'Undo'}
              className="inline-flex min-h-[38px] w-[38px] items-center justify-center rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] disabled:opacity-40 cursor-pointer"
            >
              <Undo2 size={14} />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              aria-label={isAr ? 'إعادة' : 'Redo'}
              className="inline-flex min-h-[38px] w-[38px] items-center justify-center rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] disabled:opacity-40 cursor-pointer"
            >
              <Redo2 size={14} />
            </button>

            <button
              type="button"
              onClick={onOpenLiveEditOnSite}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--cmd-accent)] bg-[var(--cmd-bg)] px-3 text-xs font-semibold hover:border-[var(--cmd-primary)] cursor-pointer"
            >
              <LayoutTemplate size={14} />
              <span>{isAr ? 'معاينة حية' : 'Live View'}</span>
            </button>

            <button
              type="button"
              disabled={savingDraft || !isDirty}
              onClick={() => void handleSaveDraft()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 text-xs font-semibold cursor-pointer disabled:opacity-45"
            >
              <Save size={13} />
              <span>{savingDraft ? (isAr ? 'جارٍ الحفظ...' : 'Saving...') : isAr ? 'حفظ مسودة' : 'Save Draft'}</span>
            </button>

            {(isDirty || hasSavedDraft) && (
              <button
                type="button"
                onClick={() => void handleDiscardDraft()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 text-xs font-semibold cursor-pointer"
              >
                <span>{isAr ? 'إلغاء المسودة' : 'Cancel'}</span>
              </button>
            )}

            <button
              type="button"
              disabled={resetting}
              onClick={() => void handleResetAll()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <RotateCcw size={13} />
              <span>{isAr ? 'افتراضي' : 'Reset'}</span>
            </button>

            <button
              type="button"
              disabled={publishing}
              onClick={() => void handlePublishAll()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-4 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer disabled:opacity-50"
            >
              <Send size={13} />
              <span>
                {publishing
                  ? isAr
                    ? 'جاري النشر...'
                    : 'Publishing...'
                  : isAr
                  ? 'نشر للموقع الآن'
                  : 'Publish Live'}
              </span>
            </button>
          </div>
        </div>

        {/* Quick Post-Publish Shortcuts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-[var(--cmd-border)] text-xs">
          <div className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3 space-y-1">
            <strong className="block font-semibold">
              {isAr ? '1) تعديل التطبيقات وروابط APK' : '1) Edit Apps & APK Links'}
            </strong>
            <p className="text-[11px] text-[var(--cmd-muted)]">
              {isAr
                ? 'لإضافة تطبيق جديد أو تحديث رابط تحميل أي تطبيق بعد النشر.'
                : 'Add new apps or update APK links anytime from Catalog.'}
            </p>
            <button
              type="button"
              onClick={() => onJumpToTab('catalog')}
              className="text-[11px] font-semibold text-[var(--cmd-primary)] underline cursor-pointer"
            >
              {isAr ? 'فتح إدارة التطبيقات ←' : 'Open Applications →'}
            </button>
          </div>
          <div className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3 space-y-1">
            <strong className="block font-semibold">
              {isAr ? '2) تعديل الإعلانات والفيديوهات' : '2) Edit Ads & Video Reels'}
            </strong>
            <p className="text-[11px] text-[var(--cmd-muted)]">
              {isAr
                ? 'لتحديث البطاقات الإعلانية أو الفيديوهات وأخبار الإصدارات.'
                : 'Update campaign cards, videos, and launch announcements.'}
            </p>
            <button
              type="button"
              onClick={() => onJumpToTab('promotions')}
              className="text-[11px] font-semibold text-[var(--cmd-primary)] underline cursor-pointer"
            >
              {isAr ? 'فتح لوحة الإعلانات ←' : 'Open Ads & Updates →'}
            </button>
          </div>
          <div className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3 space-y-1">
            <strong className="block font-semibold">
              {isAr ? '3) الدخول السريع بعد النشر' : '3) Fast Access After Launch'}
            </strong>
            <p className="text-[11px] text-[var(--cmd-muted)]">
              {isAr
                ? 'أضف ?portal=owner لرابط الموقع، أو اضغط Ctrl+Shift+O، أو انقر شعار F سبع مرات.'
                : 'Append ?portal=owner to the URL, press Ctrl+Shift+O, or tap the F emblem 7x.'}
            </p>
          </div>
        </div>
      </div>

      {/* Sub-Tabs Navigation */}
      <div className="flex flex-wrap gap-2">
        {subTabs.map(({ id, labelEn, labelAr, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-4 text-xs font-semibold cursor-pointer ${
              subTab === id
                ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)] hover:border-[var(--cmd-accent)]'
            }`}
          >
            <Icon size={14} />
            <span>{isAr ? labelAr : labelEn}</span>
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: BRAND & SEO */}
      {subTab === 'brand' && (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
          <h2 className="font-display text-base font-semibold">
            {isAr ? 'الهوية العامة وعنوان المتصفح (SEO) والتذييل' : 'Brand Identity, SEO & Footer'}
          </h2>
          <p className="text-xs text-[var(--cmd-muted)]">
            {isAr
              ? 'اترك أي حقل فارغاً للاحتفاظ بالنص الأساسي التلقائي.'
              : 'Leave any field blank to keep the built-in default value.'}
          </p>

          <BilingualRow
            isAr={isAr}
            labelEn="Brand Name"
            labelAr="اسم المنظومة"
            valEn={draft.brand.nameEn}
            valAr={draft.brand.nameAr}
            onEn={(v) => setDraft({ ...draft, brand: { ...draft.brand, nameEn: v } })}
            onAr={(v) => setDraft({ ...draft, brand: { ...draft.brand, nameAr: v } })}
          />
          <BilingualRow
            isAr={isAr}
            labelEn="Brand Slogan"
            labelAr="الشعار النصي"
            valEn={draft.brand.sloganEn}
            valAr={draft.brand.sloganAr}
            onEn={(v) => setDraft({ ...draft, brand: { ...draft.brand, sloganEn: v } })}
            onAr={(v) => setDraft({ ...draft, brand: { ...draft.brand, sloganAr: v } })}
          />
          <BilingualRow
            isAr={isAr}
            labelEn="Browser Tab Title (SEO)"
            labelAr="عنوان صفحة الموقع بالمتصفح"
            valEn={draft.brand.seoTitleEn}
            valAr={draft.brand.seoTitleAr}
            onEn={(v) => setDraft({ ...draft, brand: { ...draft.brand, seoTitleEn: v } })}
            onAr={(v) => setDraft({ ...draft, brand: { ...draft.brand, seoTitleAr: v } })}
          />
          <BilingualRow
            isAr={isAr}
            textarea
            labelEn="Search Engine Description (Meta)"
            labelAr="وصف الموقع لمحركات البحث"
            valEn={draft.brand.seoDescriptionEn}
            valAr={draft.brand.seoDescriptionAr}
            onEn={(v) => setDraft({ ...draft, brand: { ...draft.brand, seoDescriptionEn: v } })}
            onAr={(v) => setDraft({ ...draft, brand: { ...draft.brand, seoDescriptionAr: v } })}
          />
          <BilingualRow
            isAr={isAr}
            textarea
            labelEn="Footer Tagline"
            labelAr="نص الوصف في أسفل الموقع"
            valEn={draft.brand.footerTaglineEn}
            valAr={draft.brand.footerTaglineAr}
            onEn={(v) => setDraft({ ...draft, brand: { ...draft.brand, footerTaglineEn: v } })}
            onAr={(v) => setDraft({ ...draft, brand: { ...draft.brand, footerTaglineAr: v } })}
          />
          <BilingualRow
            isAr={isAr}
            labelEn="Copyright Notice"
            labelAr="سطر الحقوق بالأسفل"
            valEn={draft.brand.copyrightEn}
            valAr={draft.brand.copyrightAr}
            onEn={(v) => setDraft({ ...draft, brand: { ...draft.brand, copyrightEn: v } })}
            onAr={(v) => setDraft({ ...draft, brand: { ...draft.brand, copyrightAr: v } })}
          />
        </div>
      )}

      {/* SUB-TAB 2: TEXTS & BUTTONS */}
      {subTab === 'texts' && (
        <div className="space-y-5">
          <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
            <h2 className="font-display text-base font-semibold">
              {isAr ? 'نصوص الواجهة الرئيسية والأزرار' : 'Hero Banner Texts & CTAs'}
            </h2>
            <BilingualRow
              isAr={isAr}
              labelEn="Hero Kicker"
              labelAr="الوسم العلوي للواجهة"
              valEn={draft.hero.kickerEn}
              valAr={draft.hero.kickerAr}
              onEn={(v) => setDraft({ ...draft, hero: { ...draft.hero, kickerEn: v } })}
              onAr={(v) => setDraft({ ...draft, hero: { ...draft.hero, kickerAr: v } })}
            />
            <BilingualRow
              isAr={isAr}
              labelEn="Hero Headline"
              labelAr="العنوان الرئيسي الكبير"
              valEn={draft.hero.headlineEn}
              valAr={draft.hero.headlineAr}
              onEn={(v) => setDraft({ ...draft, hero: { ...draft.hero, headlineEn: v } })}
              onAr={(v) => setDraft({ ...draft, hero: { ...draft.hero, headlineAr: v } })}
            />
            <BilingualRow
              isAr={isAr}
              textarea
              labelEn="Hero Subheadline"
              labelAr="الوصف التعريفي بالواجهة"
              valEn={draft.hero.subheadlineEn}
              valAr={draft.hero.subheadlineAr}
              onEn={(v) => setDraft({ ...draft, hero: { ...draft.hero, subheadlineEn: v } })}
              onAr={(v) => setDraft({ ...draft, hero: { ...draft.hero, subheadlineAr: v } })}
            />
            <BilingualRow
              isAr={isAr}
              labelEn="Welcome Badge Text"
              labelAr="نص البطاقة الترحيبية"
              valEn={draft.hero.welcomeBadgeEn}
              valAr={draft.hero.welcomeBadgeAr}
              onEn={(v) => setDraft({ ...draft, hero: { ...draft.hero, welcomeBadgeEn: v } })}
              onAr={(v) => setDraft({ ...draft, hero: { ...draft.hero, welcomeBadgeAr: v } })}
            />
            <BilingualRow
              isAr={isAr}
              labelEn="Primary CTA Button"
              labelAr="نص الزر الأساسي"
              valEn={draft.hero.primaryCtaEn}
              valAr={draft.hero.primaryCtaAr}
              onEn={(v) => setDraft({ ...draft, hero: { ...draft.hero, primaryCtaEn: v } })}
              onAr={(v) => setDraft({ ...draft, hero: { ...draft.hero, primaryCtaAr: v } })}
            />
            <BilingualRow
              isAr={isAr}
              labelEn="Secondary CTA Button"
              labelAr="نص الزر الثانوي"
              valEn={draft.hero.secondaryCtaEn}
              valAr={draft.hero.secondaryCtaAr}
              onEn={(v) => setDraft({ ...draft, hero: { ...draft.hero, secondaryCtaEn: v } })}
              onAr={(v) => setDraft({ ...draft, hero: { ...draft.hero, secondaryCtaAr: v } })}
            />
          </div>

          <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
            <h2 className="font-display text-base font-semibold">
              {isAr ? 'عناوين أقسام الصفحة الرئيسية' : 'Homepage Section Headings'}
            </h2>

            <BilingualRow
              isAr={isAr}
              labelEn="Applications Section Title"
              labelAr="عنوان قسم التطبيقات"
              valEn={draft.sectionsMeta.catalogTitleEn}
              valAr={draft.sectionsMeta.catalogTitleAr}
              onEn={(v) =>
                setDraft({
                  ...draft,
                  sectionsMeta: { ...draft.sectionsMeta, catalogTitleEn: v },
                })
              }
              onAr={(v) =>
                setDraft({
                  ...draft,
                  sectionsMeta: { ...draft.sectionsMeta, catalogTitleAr: v },
                })
              }
            />
            <BilingualRow
              isAr={isAr}
              textarea
              labelEn="Applications Subtitle"
              labelAr="وصف قسم التطبيقات"
              valEn={draft.sectionsMeta.catalogSubtitleEn}
              valAr={draft.sectionsMeta.catalogSubtitleAr}
              onEn={(v) =>
                setDraft({
                  ...draft,
                  sectionsMeta: { ...draft.sectionsMeta, catalogSubtitleEn: v },
                })
              }
              onAr={(v) =>
                setDraft({
                  ...draft,
                  sectionsMeta: { ...draft.sectionsMeta, catalogSubtitleAr: v },
                })
              }
            />
            <BilingualRow
              isAr={isAr}
              labelEn="Universe Map Title"
              labelAr="عنوان خريطة عالم المنظومة"
              valEn={draft.sectionsMeta.universeTitleEn}
              valAr={draft.sectionsMeta.universeTitleAr}
              onEn={(v) =>
                setDraft({
                  ...draft,
                  sectionsMeta: { ...draft.sectionsMeta, universeTitleEn: v },
                })
              }
              onAr={(v) =>
                setDraft({
                  ...draft,
                  sectionsMeta: { ...draft.sectionsMeta, universeTitleAr: v },
                })
              }
            />
            <BilingualRow
              isAr={isAr}
              labelEn="Roadmap Section Title"
              labelAr="عنوان المسار الزمني"
              valEn={draft.sectionsMeta.roadmapTitleEn}
              valAr={draft.sectionsMeta.roadmapTitleAr}
              onEn={(v) =>
                setDraft({
                  ...draft,
                  sectionsMeta: { ...draft.sectionsMeta, roadmapTitleEn: v },
                })
              }
              onAr={(v) =>
                setDraft({
                  ...draft,
                  sectionsMeta: { ...draft.sectionsMeta, roadmapTitleAr: v },
                })
              }
            />
            <BilingualRow
              isAr={isAr}
              labelEn="Ecosystem Philosophy Heading"
              labelAr="عنوان قسم فلسفة المنظومة"
              valEn={draft.sectionsMeta.ecosystemTitleEn}
              valAr={draft.sectionsMeta.ecosystemTitleAr}
              onEn={(v) =>
                setDraft({
                  ...draft,
                  sectionsMeta: { ...draft.sectionsMeta, ecosystemTitleEn: v },
                })
              }
              onAr={(v) =>
                setDraft({
                  ...draft,
                  sectionsMeta: { ...draft.sectionsMeta, ecosystemTitleAr: v },
                })
              }
            />
            <BilingualRow
              isAr={isAr}
              labelEn="Contact Section Heading"
              labelAr="عنوان قسم التواصل"
              valEn={draft.sectionsMeta.contactTitleEn}
              valAr={draft.sectionsMeta.contactTitleAr}
              onEn={(v) =>
                setDraft({
                  ...draft,
                  sectionsMeta: { ...draft.sectionsMeta, contactTitleEn: v },
                })
              }
              onAr={(v) =>
                setDraft({
                  ...draft,
                  sectionsMeta: { ...draft.sectionsMeta, contactTitleAr: v },
                })
              }
            />
          </div>
        </div>
      )}

      {/* SUB-TAB 3: SECTION ORDER & VISIBILITY */}
      {subTab === 'sections' && (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold">
                {isAr ? 'ترتيب وإظهار/إخفاء أقسام الصفحة الرئيسية' : 'Homepage Sections Order & Visibility'}
              </h2>
              <p className="text-xs text-[var(--cmd-muted)]">
                {isAr
                  ? 'رتّب ظهور الأقسام بالأعلى أو الأسفل أو أخفِ ما لا تحتاج إليه مؤقتاً.'
                  : 'Move sections up or down or temporarily hide sections from visitors.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  sectionOrder: [...DEFAULT_SECTION_ORDER],
                  hiddenSections: [],
                })
              }
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>{isAr ? 'الترتيب الافتراضي' : 'Default Order'}</span>
            </button>
          </div>

          <ul className="space-y-2 text-xs">
            {draft.sectionOrder.map((secId, index) => {
              const hidden = draft.hiddenSections.includes(secId);
              const label = isAr ? SECTION_LABELS[secId].ar : SECTION_LABELS[secId].en;
              return (
                <li
                  key={secId}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 ${
                    hidden
                      ? 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50 opacity-65'
                      : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[var(--cmd-surface)] border border-[var(--cmd-border)] font-mono text-[11px]">
                      {index + 1}
                    </span>
                    <span className="font-semibold">{label}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          sectionOrder: moveSectionInOrder(draft.sectionOrder, secId, 'up'),
                        })
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      disabled={index >= draft.sectionOrder.length - 1}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          sectionOrder: moveSectionInOrder(draft.sectionOrder, secId, 'down'),
                        })
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown size={13} />
                    </button>
                    {secId !== 'hero' && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            hiddenSections: toggleSectionVisibility(draft.hiddenSections, secId),
                          })
                        }
                        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 font-semibold cursor-pointer ${
                          hidden
                            ? 'border-amber-400/50 bg-amber-500/10 text-amber-500'
                            : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)]'
                        }`}
                      >
                        {hidden ? <EyeOff size={13} /> : <Eye size={13} />}
                        <span>{hidden ? (isAr ? 'مخفي' : 'Hidden') : isAr ? 'ظاهر' : 'Visible'}</span>
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* SUB-TAB 4: CUSTOM BLOCKS BUILDER */}
      {subTab === 'blocks' && (
        <div className="space-y-5">
          <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold">
                {isAr ? 'بناء أقسام جديدة مخصصة بالموقع' : 'Custom Live Website Sections'}
              </h2>
              <p className="text-xs text-[var(--cmd-muted)]">
                {isAr
                  ? 'أضف إعلانات مميزة، رسائل ترحيب، تحديثات مخصصة، أو أقساماً تعريفية في أي موقع بالصفحة الرئيسية.'
                  : 'Create standalone feature banners, release announcements, or custom blocks directly on the public site.'}
              </p>
            </div>
            <button
              type="button"
              disabled={draft.customBlocks.length >= 10}
              onClick={() => {
                setBlockFormError(null);
                setEditingBlock(createEmptyBlock(draft.customBlocks.length + 1));
              }}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[var(--cmd-primary)] px-4 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer disabled:opacity-50"
            >
              <Plus size={14} />
              <span>{isAr ? 'إضافة قسم جديد' : 'Add Custom Section'}</span>
            </button>
          </div>

          {editingBlock && (
            <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-accent)] bg-[var(--cmd-surface)] p-5 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <strong className="font-display text-sm font-semibold">
                  {isAr ? 'تحرير القسم المخصص' : 'Edit Custom Block'}
                </strong>
                <button
                  type="button"
                  onClick={() => {
                    setBlockFormError(null);
                    setEditingBlock(null);
                  }}
                  className="text-[var(--cmd-muted)] hover:text-[var(--cmd-text)] cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
              {blockFormError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-500 font-medium"
                >
                  {blockFormError}
                </div>
              )}

              <BilingualRow
                isAr={isAr}
                labelEn="Title"
                labelAr="العنوان"
                valEn={editingBlock.titleEn}
                valAr={editingBlock.titleAr}
                onEn={(v) => setEditingBlock({ ...editingBlock, titleEn: v })}
                onAr={(v) => setEditingBlock({ ...editingBlock, titleAr: v })}
              />
              <BilingualRow
                isAr={isAr}
                textarea
                labelEn="Content Body"
                labelAr="المحتوى النصي"
                valEn={editingBlock.bodyEn}
                valAr={editingBlock.bodyAr}
                onEn={(v) => setEditingBlock({ ...editingBlock, bodyEn: v })}
                onAr={(v) => setEditingBlock({ ...editingBlock, bodyAr: v })}
              />
              <BilingualRow
                isAr={isAr}
                labelEn="Badge Label"
                labelAr="الوسم (Badge)"
                valEn={editingBlock.badgeEn}
                valAr={editingBlock.badgeAr}
                onEn={(v) => setEditingBlock({ ...editingBlock, badgeEn: v })}
                onAr={(v) => setEditingBlock({ ...editingBlock, badgeAr: v })}
              />
              <BilingualRow
                isAr={isAr}
                labelEn="CTA Button Label"
                labelAr="نص الزر (اختياري)"
                valEn={editingBlock.ctaLabelEn}
                valAr={editingBlock.ctaLabelAr}
                onEn={(v) => setEditingBlock({ ...editingBlock, ctaLabelEn: v })}
                onAr={(v) => setEditingBlock({ ...editingBlock, ctaLabelAr: v })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-semibold text-[var(--cmd-muted)]">
                    {isAr ? 'رابط الزر (خارجي أو #section)' : 'CTA Link (URL or #section)'}
                  </label>
                  <input
                    dir="ltr"
                    type="text"
                    value={editingBlock.ctaUrl}
                    onChange={(e) => setEditingBlock({ ...editingBlock, ctaUrl: e.target.value })}
                    placeholder="https://... or #applications or #/download"
                    className="min-h-[36px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-[var(--cmd-muted)]">
                    {isAr ? 'رابط صورة القسم (اختياري)' : 'Section Image URL (Optional)'}
                  </label>
                  <input
                    dir="ltr"
                    type="text"
                    value={editingBlock.imageUrl}
                    onChange={(e) =>
                      setEditingBlock({ ...editingBlock, imageUrl: e.target.value })
                    }
                    placeholder="https://..."
                    className="min-h-[36px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div className="space-y-1">
                  <label className="block font-semibold text-[var(--cmd-muted)]">
                    {isAr ? 'موضع القسم' : 'Placement'}
                  </label>
                  <select
                    value={editingBlock.placement}
                    onChange={(e) =>
                      setEditingBlock({
                        ...editingBlock,
                        placement: e.target.value as CustomBlockPlacement,
                      })
                    }
                    className="min-h-[36px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                  >
                    <option value="top">{isAr ? 'أعلى الصفحة (تحت البداية)' : 'Top (Below Hero)'}</option>
                    <option value="middle">{isAr ? 'وسط الصفحة (حسب الترتيب)' : 'Middle (In Section Order)'}</option>
                    <option value="bottom">{isAr ? 'أسفل الصفحة (قبل التذييل)' : 'Bottom (Above Footer)'}</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-[var(--cmd-muted)]">
                    {isAr ? 'الطابع اللوني' : 'Card Tone'}
                  </label>
                  <select
                    value={editingBlock.tone}
                    onChange={(e) =>
                      setEditingBlock({
                        ...editingBlock,
                        tone: e.target.value as CustomBlockTone,
                      })
                    }
                    className="min-h-[36px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                  >
                    <option value="emerald">{isAr ? 'زمردي (Emerald)' : 'Emerald'}</option>
                    <option value="gold">{isAr ? 'ذهبي (Gold)' : 'Gold'}</option>
                    <option value="neutral">{isAr ? 'محايد هادئ (Neutral)' : 'Neutral'}</option>
                  </select>
                </div>

                <label className="inline-flex min-h-[36px] items-center gap-2 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={editingBlock.active}
                    onChange={(e) =>
                      setEditingBlock({ ...editingBlock, active: e.target.checked })
                    }
                  />
                  <span>{isAr ? 'تفعيل وعرض القسم' : 'Active & Visible'}</span>
                </label>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleSaveCustomBlock}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[var(--cmd-primary)] px-5 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
                >
                  <Save size={14} />
                  <span>{isAr ? 'حفظ في المسودة' : 'Save Block to Draft'}</span>
                </button>
              </div>
            </div>
          )}

          {draft.customBlocks.length === 0 ? (
            <div className="rounded-[var(--cmd-radius)] border border-dashed border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-8 text-center text-xs text-[var(--cmd-muted)]">
              {isAr
                ? 'لا توجد أقسام مخصصة حالياً. اضغط "إضافة قسم جديد" لإنشاء قسم يظهر فوراً في الصفحة الرئيسية.'
                : 'No custom blocks yet. Click "Add Custom Section" to publish new custom blocks.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {draft.customBlocks.map((block) => (
                <div
                  key={block.id}
                  className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-[var(--cmd-primary)] uppercase">
                        {block.placement} · {block.tone}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          block.active
                            ? 'bg-emerald-500/15 text-emerald-500'
                            : 'bg-zinc-500/15 text-zinc-400'
                        }`}
                      >
                        {block.active ? (isAr ? 'مفعل' : 'Active') : isAr ? 'مخفي' : 'Hidden'}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-semibold">
                      {(isAr ? block.titleAr || block.titleEn : block.titleEn || block.titleAr) ||
                        (isAr ? 'قسم بدون عنوان' : 'Untitled Block')}
                    </h3>
                    <p className="text-[var(--cmd-muted)] line-clamp-3">
                      {isAr ? block.bodyAr || block.bodyEn : block.bodyEn || block.bodyAr}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[var(--cmd-border)]">
                    <button
                      type="button"
                      onClick={() => {
                        setBlockFormError(null);
                        setEditingBlock(block);
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--cmd-border)] px-3 font-semibold cursor-pointer"
                    >
                      <Edit3 size={12} />
                      <span>{isAr ? 'تعديل' : 'Edit'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          customBlocks: draft.customBlocks.map((b) =>
                            b.id === block.id ? { ...b, active: !b.active } : b
                          ),
                        })
                      }
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--cmd-border)] px-3 font-semibold cursor-pointer"
                    >
                      {block.active ? <EyeOff size={12} /> : <Check size={12} />}
                      <span>{block.active ? (isAr ? 'إخفاء' : 'Hide') : isAr ? 'تفعيل' : 'Enable'}</span>
                    </button>
                    {confirmDeleteBlockId === block.id ? (
                      <div className="inline-flex items-center gap-1.5 ms-auto">
                        <button
                          type="button"
                          onClick={() => {
                            setDraft({
                              ...draft,
                              customBlocks: draft.customBlocks.filter((b) => b.id !== block.id),
                            });
                            setConfirmDeleteBlockId(null);
                          }}
                          className="inline-flex h-8 items-center rounded-lg bg-red-600 px-2.5 text-white font-semibold cursor-pointer"
                        >
                          {isAr ? 'تأكيد' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteBlockId(null)}
                          className="inline-flex h-8 items-center rounded-lg border border-[var(--cmd-border)] px-2 cursor-pointer"
                        >
                          {isAr ? 'إلغاء' : 'Cancel'}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteBlockId(block.id)}
                        aria-label={isAr ? 'حذف القسم' : 'Delete block'}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-400/40 text-red-500 cursor-pointer ms-auto"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 5: LEGAL & ABOUT TEXTS */}
      {subTab === 'legal' && (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-5">
          <h2 className="font-display text-base font-semibold">
            {isAr ? 'نصوص عن المنظومة والخصوصية والشروط' : 'About, Privacy & Terms Content'}
          </h2>
          <p className="text-xs text-[var(--cmd-muted)]">
            {isAr
              ? 'اكتب كل فقرة في سطر جديد ليتم عرضها كفقرات منسقة تلقائياً.'
              : 'Separate paragraphs with line breaks; blank fields preserve default legal text.'}
          </p>

          <BilingualRow
            isAr={isAr}
            labelEn="About Modal Title"
            labelAr="عنوان نافذة عن المنظومة"
            valEn={draft.legal.aboutTitleEn}
            valAr={draft.legal.aboutTitleAr}
            onEn={(v) => setDraft({ ...draft, legal: { ...draft.legal, aboutTitleEn: v } })}
            onAr={(v) => setDraft({ ...draft, legal: { ...draft.legal, aboutTitleAr: v } })}
          />
          <BilingualRow
            isAr={isAr}
            textarea
            labelEn="About Body Paragraphs"
            labelAr="نص عن المنظومة"
            valEn={draft.legal.aboutBodyEn}
            valAr={draft.legal.aboutBodyAr}
            onEn={(v) => setDraft({ ...draft, legal: { ...draft.legal, aboutBodyEn: v } })}
            onAr={(v) => setDraft({ ...draft, legal: { ...draft.legal, aboutBodyAr: v } })}
          />

          <BilingualRow
            isAr={isAr}
            labelEn="Privacy Title"
            labelAr="عنوان سياسة الخصوصية"
            valEn={draft.legal.privacyTitleEn}
            valAr={draft.legal.privacyTitleAr}
            onEn={(v) => setDraft({ ...draft, legal: { ...draft.legal, privacyTitleEn: v } })}
            onAr={(v) => setDraft({ ...draft, legal: { ...draft.legal, privacyTitleAr: v } })}
          />
          <BilingualRow
            isAr={isAr}
            textarea
            labelEn="Privacy Policy Paragraphs"
            labelAr="نص سياسة الخصوصية"
            valEn={draft.legal.privacyBodyEn}
            valAr={draft.legal.privacyBodyAr}
            onEn={(v) => setDraft({ ...draft, legal: { ...draft.legal, privacyBodyEn: v } })}
            onAr={(v) => setDraft({ ...draft, legal: { ...draft.legal, privacyBodyAr: v } })}
          />

          <BilingualRow
            isAr={isAr}
            labelEn="Terms Title"
            labelAr="عنوان شروط الاستخدام"
            valEn={draft.legal.termsTitleEn}
            valAr={draft.legal.termsTitleAr}
            onEn={(v) => setDraft({ ...draft, legal: { ...draft.legal, termsTitleEn: v } })}
            onAr={(v) => setDraft({ ...draft, legal: { ...draft.legal, termsTitleAr: v } })}
          />
          <BilingualRow
            isAr={isAr}
            textarea
            labelEn="Terms of Use Paragraphs"
            labelAr="نص شروط الاستخدام"
            valEn={draft.legal.termsBodyEn}
            valAr={draft.legal.termsBodyAr}
            onEn={(v) => setDraft({ ...draft, legal: { ...draft.legal, termsBodyEn: v } })}
            onAr={(v) => setDraft({ ...draft, legal: { ...draft.legal, termsBodyAr: v } })}
          />
        </div>
      )}

      {/* SUB-TAB: MEDIA & LAYOUT STYLES */}
      {subTab === 'media_styles' && (
        <div className="space-y-5">
          <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cmd-border)] pb-3">
              <div>
                <h2 className="font-display text-base font-semibold">
                  {isAr ? 'صورة الواجهة الرئيسية والتموضع' : 'Hero Media & Image Framing'}
                </h2>
                <p className="text-[11px] text-[var(--cmd-muted)]">
                  {isAr
                    ? 'استبدل الصورة أو أزلها واضبط الحجم وطريقة الملاءمة.'
                    : 'Replace or remove hero imagery and tune object-fit, position, and height.'}
                </p>
              </div>
              {draft.heroMediaStyle?.imageUrl && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      heroMediaStyle: { ...draft.heroMediaStyle, imageUrl: '' },
                    })
                  }
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[var(--cmd-border)] px-2.5 text-red-500 cursor-pointer"
                >
                  <Trash2 size={12} />
                  <span>{isAr ? 'إزالة الصورة' : 'Remove Image'}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="space-y-1 md:col-span-2">
                <span className="font-semibold">{isAr ? 'رابط الصورة' : 'Hero Image URL'}</span>
                <input
                  dir="ltr"
                  type="text"
                  value={draft.heroMediaStyle?.imageUrl ?? ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      heroMediaStyle: { ...draft.heroMediaStyle, imageUrl: e.target.value },
                    })
                  }
                  placeholder="https://... or /assets/..."
                  className="w-full min-h-[38px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">{isAr ? 'ملاءمة الصورة' : 'Object Fit'}</span>
                <select
                  value={draft.heroMediaStyle?.objectFit ?? 'cover'}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      heroMediaStyle: {
                        ...draft.heroMediaStyle,
                        objectFit: e.target.value as 'cover' | 'contain' | 'fill',
                      },
                    })
                  }
                  className="w-full min-h-[38px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                >
                  <option value="cover">Cover</option>
                  <option value="contain">Contain</option>
                  <option value="fill">Fill</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">{isAr ? 'الموضع' : 'Object Position'}</span>
                <select
                  value={draft.heroMediaStyle?.objectPosition ?? 'center'}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      heroMediaStyle: {
                        ...draft.heroMediaStyle,
                        objectPosition: e.target.value as 'center' | 'top' | 'bottom' | 'left' | 'right',
                      },
                    })
                  }
                  className="w-full min-h-[38px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                >
                  <option value="center">Center</option>
                  <option value="top">Top</option>
                  <option value="bottom">Bottom</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
              </label>
            </div>
          </div>

          {/* Per-Section Style Properties Panel */}
          <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cmd-border)] pb-3">
              <div>
                <h2 className="font-display text-base font-semibold">
                  {isAr ? 'خصائص مظهر كل قسم' : 'Selected Section Properties'}
                </h2>
                <p className="text-[11px] text-[var(--cmd-muted)]">
                  {isAr
                    ? 'اختر قسماً لتخصيص خلفيته ولون النص والحدود والمحاذاة والمسافات وحجم الخط.'
                    : 'Select a section to customize background, text, border, alignment, spacing, and font scale.'}
                </p>
              </div>
              <select
                value={selectedStyleSection}
                onChange={(e) => setSelectedStyleSection(e.target.value as HomepageSectionId)}
                className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-semibold"
              >
                {DEFAULT_SECTION_ORDER.map((sid) => (
                  <option key={sid} value={sid}>
                    {isAr ? SECTION_LABELS[sid].ar : SECTION_LABELS[sid].en}
                  </option>
                ))}
              </select>
            </div>

            {(() => {
              const st = draft.sectionStyles?.[selectedStyleSection] ?? {};
              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">{isAr ? 'لون الخلفية' : 'Background Color'}</span>
                    <input
                      dir="ltr"
                      type="text"
                      value={st.backgroundColor ?? ''}
                      placeholder="#FAF7F0"
                      onChange={(e) =>
                        updateSectionStyle(selectedStyleSection, { backgroundColor: e.target.value })
                      }
                      className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">{isAr ? 'لون النص' : 'Text Color'}</span>
                    <input
                      dir="ltr"
                      type="text"
                      value={st.textColor ?? ''}
                      placeholder="#10241B"
                      onChange={(e) =>
                        updateSectionStyle(selectedStyleSection, { textColor: e.target.value })
                      }
                      className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">{isAr ? 'لون الحدود' : 'Border Color'}</span>
                    <input
                      dir="ltr"
                      type="text"
                      value={st.borderColor ?? ''}
                      placeholder="#C6A96A"
                      onChange={(e) =>
                        updateSectionStyle(selectedStyleSection, { borderColor: e.target.value })
                      }
                      className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">{isAr ? 'المحاذاة' : 'Alignment'}</span>
                    <select
                      value={st.textAlign ?? 'start'}
                      onChange={(e) =>
                        updateSectionStyle(selectedStyleSection, {
                          textAlign: e.target.value as 'start' | 'center' | 'end',
                        })
                      }
                      className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
                    >
                      <option value="start">{isAr ? 'بداية السطر' : 'Start'}</option>
                      <option value="center">{isAr ? 'توسيط' : 'Center'}</option>
                      <option value="end">{isAr ? 'نهاية السطر' : 'End'}</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">{isAr ? 'المسافات الرأسية' : 'Vertical Spacing'}</span>
                    <select
                      value={st.paddingY ?? 'normal'}
                      onChange={(e) =>
                        updateSectionStyle(selectedStyleSection, {
                          paddingY: e.target.value as 'compact' | 'normal' | 'spacious',
                        })
                      }
                      className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
                    >
                      <option value="compact">{isAr ? 'مدمج' : 'Compact'}</option>
                      <option value="normal">{isAr ? 'قياسي' : 'Normal'}</option>
                      <option value="spacious">{isAr ? 'واسع' : 'Spacious'}</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {isAr ? `حجم الخط (${st.fontScale ?? 100}%)` : `Font Scale (${st.fontScale ?? 100}%)`}
                    </span>
                    <input
                      type="range"
                      min={85}
                      max={125}
                      value={st.fontScale ?? 100}
                      onChange={(e) =>
                        updateSectionStyle(selectedStyleSection, {
                          fontScale: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[var(--cmd-primary)]"
                    />
                  </label>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* SUB-TAB: REVISION HISTORY */}
      {subTab === 'history' && (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4 text-xs">
          <h2 className="font-display text-base font-semibold">
            {isAr ? 'سجل تعديلات الموقع والطوابع الزمنية' : 'Change History & Timestamps'}
          </h2>
          {!draft.revisionHistory || draft.revisionHistory.length === 0 ? (
            <p className="text-[var(--cmd-muted)] py-4">
              {isAr
                ? 'لا توجد بيانات متاحة بعد — سيُسجل كل حفظ مسودة أو نشر مباشر هنا تلقائياً.'
                : 'No data available. Draft saves and published revisions will appear here with timestamps.'}
            </p>
          ) : (
            <div className="space-y-2">
              {draft.revisionHistory.map((rev) => (
                <div
                  key={rev.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`text-[10px] font-semibold uppercase ${
                        rev.status === 'published'
                          ? 'text-[var(--cmd-primary)]'
                          : 'text-[var(--cmd-accent)]'
                      }`}
                    >
                      {rev.status === 'published'
                        ? isAr
                          ? 'منشور'
                          : 'Published'
                        : isAr
                        ? 'مسودة'
                        : 'Draft'}
                    </span>
                    <span className="font-medium truncate">{rev.summary}</span>
                  </div>
                  <span dir="ltr" className="font-mono text-[11px] text-[var(--cmd-muted)] tabular-nums">
                    {new Date(rev.timestampMs).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface BilingualRowProps {
  isAr: boolean;
  labelEn: string;
  labelAr: string;
  valEn: string;
  valAr: string;
  textarea?: boolean;
  onEn: (val: string) => void;
  onAr: (val: string) => void;
}

const BilingualRow: React.FC<BilingualRowProps> = ({
  isAr,
  labelEn,
  labelAr,
  valEn,
  valAr,
  textarea = false,
  onEn,
  onAr,
}) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
    <div className="space-y-1">
      <label className="block font-semibold text-[var(--cmd-muted)]">
        {isAr ? `${labelAr} (عربي)` : `${labelEn} (AR)`}
      </label>
      {textarea ? (
        <textarea
          dir="rtl"
          rows={3}
          value={valAr}
          onChange={(e) => onAr(e.target.value)}
          className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 py-2"
        />
      ) : (
        <input
          dir="rtl"
          type="text"
          value={valAr}
          onChange={(e) => onAr(e.target.value)}
          className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
        />
      )}
    </div>
    <div className="space-y-1">
      <label className="block font-semibold text-[var(--cmd-muted)]">
        {isAr ? `${labelAr} (إنجليزي)` : `${labelEn} (EN)`}
      </label>
      {textarea ? (
        <textarea
          dir="ltr"
          rows={3}
          value={valEn}
          onChange={(e) => onEn(e.target.value)}
          className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 py-2"
        />
      ) : (
        <input
          dir="ltr"
          type="text"
          value={valEn}
          onChange={(e) => onEn(e.target.value)}
          className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
        />
      )}
    </div>
  </div>
);
