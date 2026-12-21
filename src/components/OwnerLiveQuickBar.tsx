import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit3,
  Eye,
  EyeOff,
  LayoutTemplate,
  Minimize2,
  Palette,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { Language } from '../types/ecosystem';
import type { HomepageSectionId, SiteOverridesDoc } from '../types/siteOverrides';
import {
  createDefaultSiteOverrides,
  moveSectionInOrder,
  SECTION_LABELS,
  toggleSectionVisibility,
} from '../utils/siteOverrides';
import { publishLiveSiteOverrides } from '../services/siteOverridesService';

interface OwnerLiveQuickBarProps {
  lang: Language;
  ownerUid: string;
  overrides: SiteOverridesDoc | null;
  liveEditMode: boolean;
  editingSection: HomepageSectionId | null;
  onToggleLiveEditMode: () => void;
  onCloseEditingSection: () => void;
  onOpenFullSiteEditor: () => void;
  onOpenStudio: () => void;
  onOverridesSaved: (next: SiteOverridesDoc) => void;
}

export const OwnerLiveQuickBar: React.FC<OwnerLiveQuickBarProps> = ({
  lang,
  ownerUid,
  overrides,
  liveEditMode,
  editingSection,
  onToggleLiveEditMode,
  onCloseEditingSection,
  onOpenFullSiteEditor,
  onOpenStudio,
  onOverridesSaved,
}) => {
  const isAr = lang === 'ar';
  const [collapsed, setCollapsed] = useState(false);
  const [draft, setDraft] = useState<SiteOverridesDoc>(() =>
    overrides ? structuredClone(overrides) : createDefaultSiteOverrides()
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setDraft(overrides ? structuredClone(overrides) : createDefaultSiteOverrides());
  }, [overrides]);

  const handleSaveDraft = async (nextDraft: SiteOverridesDoc) => {
    setSaving(true);
    setErrorMsg(null);
    try {
      await publishLiveSiteOverrides(nextDraft, ownerUid);
      onOverridesSaved(nextDraft);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2400);
    } catch {
      setErrorMsg(isAr ? 'تعذر حفظ التعديلات الآن' : 'Failed to publish live changes');
    } finally {
      setSaving(false);
    }
  };

  if (collapsed && !editingSection) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        style={{ borderRadius: 'var(--fa-radius)' }}
        className="fixed bottom-4 start-4 z-50 inline-flex items-center gap-2 border border-[var(--fa-accent)] bg-[var(--fa-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--fa-text)] shadow-xl cursor-pointer hover:border-[var(--fa-primary)]"
      >
        <ShieldCheck size={14} className="text-[var(--fa-primary)]" />
        <span>{isAr ? 'أدوات المالك' : 'Owner Tools'}</span>
      </button>
    );
  }

  return (
    <>
      {/* Floating Owner Live Quick Bar */}
      <div
        role="region"
        aria-label={isAr ? 'شريط التعديل المباشر للمالك' : 'Owner Live Edit Quick Bar'}
        style={{ borderRadius: 'var(--fa-radius)' }}
        className="fixed bottom-4 start-4 z-40 flex flex-wrap items-center gap-1.5 border border-[var(--fa-border-strong)] bg-[var(--fa-surface)]/95 backdrop-blur-md p-2 text-xs text-[var(--fa-text)] shadow-2xl max-w-[94vw]"
      >
        <span className="inline-flex items-center gap-1.5 px-2 font-semibold text-[var(--fa-primary)]">
          <ShieldCheck size={14} />
          <span className="hidden sm:inline">
            {isAr ? 'وضع المالك المباشر' : 'Owner Live Mode'}
          </span>
        </span>

        <button
          type="button"
          onClick={onToggleLiveEditMode}
          className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 font-semibold transition-colors cursor-pointer ${
            liveEditMode
              ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
              : 'border-[var(--fa-border)] bg-[var(--fa-bg)] hover:border-[var(--fa-accent)]'
          }`}
        >
          <Edit3 size={13} />
          <span>
            {liveEditMode
              ? isAr
                ? 'إنهاء التعديل المباشر'
                : 'Done Editing'
              : isAr
              ? 'تعديل الأقسام مباشرة'
              : 'Live Edit Sections'}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenFullSiteEditor}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3 font-semibold hover:border-[var(--fa-accent)] cursor-pointer"
        >
          <LayoutTemplate size={13} />
          <span>{isAr ? 'محرر الموقع' : 'Site Editor'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenStudio}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3 font-semibold hover:border-[var(--fa-accent)] cursor-pointer"
        >
          <Palette size={13} />
          <span className="hidden sm:inline">{isAr ? 'الألوان والحركة' : 'Theme Studio'}</span>
        </button>

        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label={isAr ? 'تصغير الشريط' : 'Minimize bar'}
          className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] hover:border-[var(--fa-accent)] cursor-pointer"
        >
          <Minimize2 size={13} />
        </button>
      </div>

      {/* Inline Quick Section Text Editor Modal */}
      {editingSection && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
        >
          <div
            style={{ borderRadius: 'var(--fa-radius)' }}
            className="w-full max-w-2xl max-h-[88vh] flex flex-col border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] text-[var(--fa-text)] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-[var(--fa-border)] px-5 py-4">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[var(--fa-accent)]" />
                <div>
                  <h2 className="font-display text-base font-semibold">
                    {isAr ? SECTION_LABELS[editingSection].ar : SECTION_LABELS[editingSection].en}
                  </h2>
                  <p className="text-[11px] text-[var(--fa-muted)]">
                    {isAr
                      ? 'اترك أي حقل فارغاً لاستخدام النص الافتراضي. ينعكس التحديث مباشرة لجميع الزوار.'
                      : 'Leave any field blank to keep the default text. Updates publish live to all visitors.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseEditingSection}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--fa-border)] hover:border-[var(--fa-accent)] cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              {editingSection === 'hero' && (
                <>
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Hero Kicker"
                    labelAr="الوسم العلوي بالواجهة"
                    valEn={draft.hero.kickerEn}
                    valAr={draft.hero.kickerAr}
                    onChangeEn={(v) => setDraft({ ...draft, hero: { ...draft.hero, kickerEn: v } })}
                    onChangeAr={(v) => setDraft({ ...draft, hero: { ...draft.hero, kickerAr: v } })}
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Main Headline"
                    labelAr="العنوان الرئيسي"
                    valEn={draft.hero.headlineEn}
                    valAr={draft.hero.headlineAr}
                    onChangeEn={(v) =>
                      setDraft({ ...draft, hero: { ...draft.hero, headlineEn: v } })
                    }
                    onChangeAr={(v) =>
                      setDraft({ ...draft, hero: { ...draft.hero, headlineAr: v } })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    textarea
                    labelEn="Subheadline Description"
                    labelAr="الوصف الترحيبي أسفل العنوان"
                    valEn={draft.hero.subheadlineEn}
                    valAr={draft.hero.subheadlineAr}
                    onChangeEn={(v) =>
                      setDraft({ ...draft, hero: { ...draft.hero, subheadlineEn: v } })
                    }
                    onChangeAr={(v) =>
                      setDraft({ ...draft, hero: { ...draft.hero, subheadlineAr: v } })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Welcome Badge Banner"
                    labelAr="شارة الترحيب بالصورة الترحيبية"
                    valEn={draft.hero.welcomeBadgeEn}
                    valAr={draft.hero.welcomeBadgeAr}
                    onChangeEn={(v) =>
                      setDraft({ ...draft, hero: { ...draft.hero, welcomeBadgeEn: v } })
                    }
                    onChangeAr={(v) =>
                      setDraft({ ...draft, hero: { ...draft.hero, welcomeBadgeAr: v } })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Primary CTA Button"
                    labelAr="نص الزر الرئيسي الأول"
                    valEn={draft.hero.primaryCtaEn}
                    valAr={draft.hero.primaryCtaAr}
                    onChangeEn={(v) =>
                      setDraft({ ...draft, hero: { ...draft.hero, primaryCtaEn: v } })
                    }
                    onChangeAr={(v) =>
                      setDraft({ ...draft, hero: { ...draft.hero, primaryCtaAr: v } })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Secondary CTA Button"
                    labelAr="نص الزر الثانوي"
                    valEn={draft.hero.secondaryCtaEn}
                    valAr={draft.hero.secondaryCtaAr}
                    onChangeEn={(v) =>
                      setDraft({ ...draft, hero: { ...draft.hero, secondaryCtaEn: v } })
                    }
                    onChangeAr={(v) =>
                      setDraft({ ...draft, hero: { ...draft.hero, secondaryCtaAr: v } })
                    }
                  />
                </>
              )}

              {editingSection === 'catalog' && (
                <>
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Catalog Kicker"
                    labelAr="عنوان مصغر لقسم التطبيقات"
                    valEn={draft.sectionsMeta.catalogKickerEn}
                    valAr={draft.sectionsMeta.catalogKickerAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, catalogKickerEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, catalogKickerAr: v },
                      })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Catalog Section Title"
                    labelAr="عنوان قسم التطبيقات"
                    valEn={draft.sectionsMeta.catalogTitleEn}
                    valAr={draft.sectionsMeta.catalogTitleAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, catalogTitleEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, catalogTitleAr: v },
                      })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    textarea
                    labelEn="Catalog Subtitle"
                    labelAr="وصف قسم التطبيقات"
                    valEn={draft.sectionsMeta.catalogSubtitleEn}
                    valAr={draft.sectionsMeta.catalogSubtitleAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, catalogSubtitleEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, catalogSubtitleAr: v },
                      })
                    }
                  />
                </>
              )}

              {editingSection === 'universe' && (
                <>
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Universe Kicker"
                    labelAr="عنوان مصغر لعالم المنظومة"
                    valEn={draft.sectionsMeta.universeKickerEn}
                    valAr={draft.sectionsMeta.universeKickerAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, universeKickerEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, universeKickerAr: v },
                      })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Universe Title"
                    labelAr="عنوان خريطة عالم المنظومة"
                    valEn={draft.sectionsMeta.universeTitleEn}
                    valAr={draft.sectionsMeta.universeTitleAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, universeTitleEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, universeTitleAr: v },
                      })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    textarea
                    labelEn="Universe Subtitle"
                    labelAr="وصف عالم المنظومة"
                    valEn={draft.sectionsMeta.universeSubtitleEn}
                    valAr={draft.sectionsMeta.universeSubtitleAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, universeSubtitleEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, universeSubtitleAr: v },
                      })
                    }
                  />
                </>
              )}

              {editingSection === 'arcade' && (
                <>
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Arcade Kicker"
                    labelAr="عنوان مصغر للألعاب"
                    valEn={draft.sectionsMeta.arcadeKickerEn}
                    valAr={draft.sectionsMeta.arcadeKickerAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, arcadeKickerEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, arcadeKickerAr: v },
                      })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Arcade Title"
                    labelAr="عنوان ركن الألعاب"
                    valEn={draft.sectionsMeta.arcadeTitleEn}
                    valAr={draft.sectionsMeta.arcadeTitleAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, arcadeTitleEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, arcadeTitleAr: v },
                      })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    textarea
                    labelEn="Arcade Subtitle"
                    labelAr="وصف ركن الألعاب"
                    valEn={draft.sectionsMeta.arcadeSubtitleEn}
                    valAr={draft.sectionsMeta.arcadeSubtitleAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, arcadeSubtitleEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, arcadeSubtitleAr: v },
                      })
                    }
                  />
                </>
              )}

              {editingSection === 'roadmap' && (
                <>
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Roadmap Kicker"
                    labelAr="عنوان مصغر للمسار الزمني"
                    valEn={draft.sectionsMeta.roadmapKickerEn}
                    valAr={draft.sectionsMeta.roadmapKickerAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, roadmapKickerEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, roadmapKickerAr: v },
                      })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Roadmap Title"
                    labelAr="عنوان المسار الزمني"
                    valEn={draft.sectionsMeta.roadmapTitleEn}
                    valAr={draft.sectionsMeta.roadmapTitleAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, roadmapTitleEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, roadmapTitleAr: v },
                      })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    textarea
                    labelEn="Roadmap Subtitle"
                    labelAr="وصف المسار الزمني"
                    valEn={draft.sectionsMeta.roadmapSubtitleEn}
                    valAr={draft.sectionsMeta.roadmapSubtitleAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, roadmapSubtitleEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, roadmapSubtitleAr: v },
                      })
                    }
                  />
                </>
              )}

              {editingSection === 'ecosystem' && (
                <>
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Ecosystem Kicker"
                    labelAr="عنوان مصغر للفلسفة"
                    valEn={draft.sectionsMeta.ecosystemKickerEn}
                    valAr={draft.sectionsMeta.ecosystemKickerAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, ecosystemKickerEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, ecosystemKickerAr: v },
                      })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Ecosystem Heading"
                    labelAr="عنوان قسم فلسفة المنظومة"
                    valEn={draft.sectionsMeta.ecosystemTitleEn}
                    valAr={draft.sectionsMeta.ecosystemTitleAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, ecosystemTitleEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, ecosystemTitleAr: v },
                      })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    textarea
                    labelEn="Ecosystem Intro"
                    labelAr="مقدمة فلسفة المنظومة"
                    valEn={draft.sectionsMeta.ecosystemIntroEn}
                    valAr={draft.sectionsMeta.ecosystemIntroAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, ecosystemIntroEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, ecosystemIntroAr: v },
                      })
                    }
                  />
                </>
              )}

              {editingSection === 'contact' && (
                <>
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Contact Kicker"
                    labelAr="عنوان مصغر للتواصل"
                    valEn={draft.sectionsMeta.contactKickerEn}
                    valAr={draft.sectionsMeta.contactKickerAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, contactKickerEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, contactKickerAr: v },
                      })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    labelEn="Contact Heading"
                    labelAr="عنوان قسم التواصل"
                    valEn={draft.sectionsMeta.contactTitleEn}
                    valAr={draft.sectionsMeta.contactTitleAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, contactTitleEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, contactTitleAr: v },
                      })
                    }
                  />
                  <BilingualFieldPair
                    isAr={isAr}
                    textarea
                    labelEn="Contact Subtitle"
                    labelAr="وصف قسم التواصل"
                    valEn={draft.sectionsMeta.contactSubtitleEn}
                    valAr={draft.sectionsMeta.contactSubtitleAr}
                    onChangeEn={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, contactSubtitleEn: v },
                      })
                    }
                    onChangeAr={(v) =>
                      setDraft({
                        ...draft,
                        sectionsMeta: { ...draft.sectionsMeta, contactSubtitleAr: v },
                      })
                    }
                  />
                </>
              )}

              {(editingSection === 'promotions' ||
                editingSection === 'compare' ||
                editingSection === 'matchmaker' ||
                editingSection === 'features' ||
                editingSection === 'custom_blocks') && (
                <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-4 space-y-3">
                  <p className="font-semibold text-sm">
                    {isAr
                      ? 'تحرير المحتوى التفصيلي لهذا القسم متاح بالكامل داخل محرر الموقع ولوحة الإدارة'
                      : 'Detailed content editing for this section is available inside the Full Site Editor'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onCloseEditingSection();
                      onOpenFullSiteEditor();
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[var(--fa-primary)] px-4 py-2 font-semibold text-[var(--fa-on-primary)] cursor-pointer"
                  >
                    <LayoutTemplate size={14} />
                    <span>{isAr ? 'فتح محرر الموقع الكامل' : 'Open Full Site Editor'}</span>
                  </button>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-lg border border-red-400/60 bg-red-500/10 px-3 py-2 text-red-500 font-semibold">
                  {errorMsg}
                </div>
              )}
              {savedNotice && (
                <div className="rounded-lg border border-emerald-400/60 bg-emerald-500/10 px-3 py-2 text-emerald-500 font-semibold flex items-center gap-2">
                  <Check size={14} />
                  <span>{isAr ? 'تم نشر التعديلات بنجاح للزوار!' : 'Live updates published!'}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--fa-border)] px-5 py-3.5 bg-[var(--fa-bg)]">
              <button
                type="button"
                onClick={() => setDraft(createDefaultSiteOverrides())}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--fa-border)] px-3 text-xs font-semibold hover:border-[var(--fa-accent)] cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>{isAr ? 'تصفير المسودة' : 'Clear Draft'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenFullSiteEditor}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--fa-border)] px-3 text-xs font-semibold cursor-pointer"
                >
                  <LayoutTemplate size={13} />
                  <span>{isAr ? 'تعديل متقدم' : 'Advanced Editor'}</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSaveDraft(draft)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--fa-primary)] px-4 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer disabled:opacity-50"
                >
                  <Send size={13} />
                  <span>
                    {saving
                      ? isAr
                        ? 'جاري النشر...'
                        : 'Publishing...'
                      : isAr
                      ? 'نشر مباشر للزوار'
                      : 'Publish Live'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

interface BilingualFieldPairProps {
  isAr: boolean;
  labelEn: string;
  labelAr: string;
  valEn: string;
  valAr: string;
  textarea?: boolean;
  onChangeEn: (next: string) => void;
  onChangeAr: (next: string) => void;
}

const BilingualFieldPair: React.FC<BilingualFieldPairProps> = ({
  isAr,
  labelEn,
  labelAr,
  valEn,
  valAr,
  textarea = false,
  onChangeEn,
  onChangeAr,
}) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3">
    <div className="space-y-1">
      <label className="block text-[11px] font-semibold text-[var(--fa-muted)]">
        {isAr ? `${labelAr} (عربي)` : `${labelAr} (AR)`}
      </label>
      {textarea ? (
        <textarea
          dir="rtl"
          rows={3}
          value={valAr}
          onChange={(e) => onChangeAr(e.target.value)}
          className="w-full rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3 py-2 text-xs"
        />
      ) : (
        <input
          dir="rtl"
          type="text"
          value={valAr}
          onChange={(e) => onChangeAr(e.target.value)}
          className="min-h-[36px] w-full rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3 text-xs"
        />
      )}
    </div>
    <div className="space-y-1">
      <label className="block text-[11px] font-semibold text-[var(--fa-muted)]">
        {isAr ? `${labelEn} (إنجليزي)` : `${labelEn} (EN)`}
      </label>
      {textarea ? (
        <textarea
          dir="ltr"
          rows={3}
          value={valEn}
          onChange={(e) => onChangeEn(e.target.value)}
          className="w-full rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3 py-2 text-xs"
        />
      ) : (
        <input
          dir="ltr"
          type="text"
          value={valEn}
          onChange={(e) => onChangeEn(e.target.value)}
          className="min-h-[36px] w-full rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3 text-xs"
        />
      )}
    </div>
  </div>
);

interface SectionLiveEditWrapperProps {
  sectionId: HomepageSectionId;
  lang: Language;
  active: boolean;
  index: number;
  total: number;
  isHidden: boolean;
  overrides: SiteOverridesDoc | null;
  ownerUid: string;
  onEditTexts: (id: HomepageSectionId) => void;
  onOverridesUpdated: (next: SiteOverridesDoc) => void;
  children: React.ReactNode;
}

export const SectionLiveEditWrapper: React.FC<SectionLiveEditWrapperProps> = ({
  sectionId,
  lang,
  active,
  index,
  total,
  isHidden,
  overrides,
  ownerUid,
  onEditTexts,
  onOverridesUpdated,
  children,
}) => {
  const isAr = lang === 'ar';
  const [busy, setBusy] = useState(false);

  if (!active) {
    return <>{children}</>;
  }

  const base = overrides ? structuredClone(overrides) : createDefaultSiteOverrides();

  const applyAndPublish = async (next: SiteOverridesDoc) => {
    setBusy(true);
    try {
      await publishLiveSiteOverrides(next, ownerUid);
      onOverridesUpdated(next);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`relative group border-y border-dashed border-[var(--fa-accent)]/60 ${isHidden ? 'opacity-55' : ''}`}>
      <div className="sticky top-16 z-20 mx-auto max-w-[1200px] px-4 pt-2 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)]/95 backdrop-blur px-2.5 py-1.5 text-[11px] font-semibold shadow-lg">
          <span className="text-[var(--fa-primary)] px-1.5">
            {isAr ? SECTION_LABELS[sectionId].ar : SECTION_LABELS[sectionId].en}
          </span>
          <button
            type="button"
            disabled={busy || index === 0}
            onClick={() =>
              void applyAndPublish({
                ...base,
                sectionOrder: moveSectionInOrder(base.sectionOrder, sectionId, 'up'),
              })
            }
            title={isAr ? 'نقل للأعلى' : 'Move Up'}
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--fa-border)] bg-[var(--fa-bg)] disabled:opacity-35 cursor-pointer"
          >
            <ArrowUp size={12} />
          </button>
          <button
            type="button"
            disabled={busy || index >= total - 1}
            onClick={() =>
              void applyAndPublish({
                ...base,
                sectionOrder: moveSectionInOrder(base.sectionOrder, sectionId, 'down'),
              })
            }
            title={isAr ? 'نقل للأسفل' : 'Move Down'}
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--fa-border)] bg-[var(--fa-bg)] disabled:opacity-35 cursor-pointer"
          >
            <ArrowDown size={12} />
          </button>
          {sectionId !== 'hero' && (
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void applyAndPublish({
                  ...base,
                  hiddenSections: toggleSectionVisibility(base.hiddenSections, sectionId),
                })
              }
              title={isHidden ? (isAr ? 'إظهار القسم' : 'Show Section') : isAr ? 'إخفاء القسم' : 'Hide Section'}
              className="inline-flex h-7 items-center gap-1 rounded border border-[var(--fa-border)] bg-[var(--fa-bg)] px-2 cursor-pointer"
            >
              {isHidden ? <Eye size={12} /> : <EyeOff size={12} />}
              <span>{isHidden ? (isAr ? 'إظهار' : 'Show') : isAr ? 'إخفاء' : 'Hide'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onEditTexts(sectionId)}
            className="inline-flex h-7 items-center gap-1 rounded bg-[var(--fa-primary)] px-2.5 text-[var(--fa-on-primary)] cursor-pointer"
          >
            <Edit3 size={12} />
            <span>{isAr ? 'تعديل النصوص' : 'Edit Texts'}</span>
          </button>
        </div>
      </div>
      {children}
    </div>
  );
};
