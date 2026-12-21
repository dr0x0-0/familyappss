import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Layers,
  LayoutTemplate,
  Plus,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type {
  CustomBlockPlacement,
  CustomBlockTone,
  CustomLiveBlock,
  SiteOverridesDoc,
} from '../../types/siteOverrides';
import {
  createDefaultSiteOverrides,
  DEFAULT_SECTION_ORDER,
  moveSectionInOrder,
  SECTION_LABELS,
  toggleSectionVisibility,
} from '../../utils/siteOverrides';
import {
  publishLiveSiteOverrides,
  resetLiveSiteOverrides,
} from '../../services/siteOverridesService';
import type { CommandTabId } from '../../types/commandCenter';

type EditorSubTab = 'brand' | 'texts' | 'sections' | 'blocks' | 'legal';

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
  const [draft, setDraft] = useState<SiteOverridesDoc>(() =>
    initialOverrides ? structuredClone(initialOverrides) : createDefaultSiteOverrides()
  );
  const [publishing, setPublishing] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [editingBlock, setEditingBlock] = useState<CustomLiveBlock | null>(null);

  useEffect(() => {
    if (initialOverrides) {
      setDraft(structuredClone(initialOverrides));
    }
  }, [initialOverrides]);

  const handlePublishAll = async () => {
    setPublishing(true);
    try {
      await publishLiveSiteOverrides(draft, ownerUid);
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
    } catch {
      onNotify(
        isAr ? 'تعذر حفظ التحديثات، تحقق من الاتصال' : 'Failed to publish site updates'
      );
    } finally {
      setPublishing(false);
    }
  };

  const handleResetAll = async () => {
    setResetting(true);
    try {
      await resetLiveSiteOverrides();
      const fresh = createDefaultSiteOverrides();
      setDraft(fresh);
      await onRefreshPublicData();
      onRecordAction(
        isAr ? 'استعادة النصوص والترتيب الافتراضي' : 'Reset live site overrides to defaults',
        'site_overrides/live'
      );
      onNotify(
        isAr ? 'تمت استعادة الإعدادات الافتراضية للموقع' : 'Default website content restored'
      );
    } catch {
      onNotify(isAr ? 'تعذر الاستعادة' : 'Reset failed');
    } finally {
      setResetting(false);
    }
  };

  const handleSaveCustomBlock = () => {
    if (!editingBlock) return;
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

  const subTabs: Array<{
    id: EditorSubTab;
    labelEn: string;
    labelAr: string;
    Icon: React.ComponentType<{ size?: number }>;
  }> = [
    { id: 'brand', labelEn: 'Brand & SEO', labelAr: 'الهوية و SEO', Icon: Globe },
    { id: 'texts', labelEn: 'Texts & Buttons', labelAr: 'النصوص والأزرار', Icon: Edit3 },
    { id: 'sections', labelEn: 'Sections Order', labelAr: 'ترتيب وإخفاء الأقسام', Icon: Layers },
    { id: 'blocks', labelEn: 'Custom Sections', labelAr: 'أقسام مخصصة جديدة', Icon: Sparkles },
    { id: 'legal', labelEn: 'About & Legal', labelAr: 'نصوص عن المنظومة والخصوصية', Icon: FileText },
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
            <button
              type="button"
              onClick={onOpenLiveEditOnSite}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--cmd-accent)] bg-[var(--cmd-bg)] px-3.5 text-xs font-semibold hover:border-[var(--cmd-primary)] cursor-pointer"
            >
              <LayoutTemplate size={14} />
              <span>{isAr ? 'تعديل مباشر على الصفحة' : 'Edit On Live Site'}</span>
            </button>

            <button
              type="button"
              disabled={resetting}
              onClick={() => void handleResetAll()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <RotateCcw size={13} />
              <span>{isAr ? 'استعادة الافتراضي' : 'Reset'}</span>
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
                  ? 'نشر التعديلات للموقع الآن'
                  : 'Publish Live Updates'}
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
            <BilingualRow
              isAr={isAr}
              labelEn="Games Quick CTA"
              labelAr="نص زر الألعاب السريع"
              valEn={draft.hero.gamesCtaEn}
              valAr={draft.hero.gamesCtaAr}
              onEn={(v) => setDraft({ ...draft, hero: { ...draft.hero, gamesCtaEn: v } })}
              onAr={(v) => setDraft({ ...draft, hero: { ...draft.hero, gamesCtaAr: v } })}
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
              labelEn="Mini-Games Section Title"
              labelAr="عنوان ركن الألعاب"
              valEn={draft.sectionsMeta.arcadeTitleEn}
              valAr={draft.sectionsMeta.arcadeTitleAr}
              onEn={(v) =>
                setDraft({
                  ...draft,
                  sectionsMeta: { ...draft.sectionsMeta, arcadeTitleEn: v },
                })
              }
              onAr={(v) =>
                setDraft({
                  ...draft,
                  sectionsMeta: { ...draft.sectionsMeta, arcadeTitleAr: v },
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
              onClick={() => setEditingBlock(createEmptyBlock(draft.customBlocks.length + 1))}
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
                  onClick={() => setEditingBlock(null)}
                  className="text-[var(--cmd-muted)] hover:text-[var(--cmd-text)] cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
              </div>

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
                      onClick={() => setEditingBlock(block)}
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
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          customBlocks: draft.customBlocks.filter((b) => b.id !== block.id),
                        })
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-400/40 text-red-500 cursor-pointer ms-auto"
                    >
                      <Trash2 size={12} />
                    </button>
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
