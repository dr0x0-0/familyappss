import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  Edit3,
  Eye,
  FlaskConical,
  Heart,
  History,
  Layers,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type { CommandAppearanceSettings } from '../../types/commandCenter';
import type {
  CreativeStudioDocument,
  CreativeWorkspaceProfile,
  DashboardPageId,
  DesignExperimentItem,
  FavoriteKind,
  VisualHistoryCheckpoint,
} from '../../types/creativeStudio';
import {
  BUILT_IN_CREATIVE_PROFILES_10,
  STUDIO_PAGE_CATALOG,
} from '../../data/creativeStudioData';
import {
  generateCreativeVariations,
  generateSurpriseConfiguration,
  type GeneratedSurpriseConfig,
} from '../../utils/colorIntelligence';
import { computeStudioDiffSummary } from '../../utils/studioHierarchy';

interface CreativeProfilesHubProps {
  lang: Language;
  studio: CreativeStudioDocument;
  appearance: CommandAppearanceSettings;
  isDark: boolean;
  previewProfile: CreativeWorkspaceProfile | null;
  previewExperiment: DesignExperimentItem | null;
  onStartPreviewProfile: (profile: CreativeWorkspaceProfile | null) => void;
  onApplyProfile: (profile: CreativeWorkspaceProfile) => void;
  onStartPreviewExperiment: (exp: DesignExperimentItem | null) => void;
  onPromoteExperiment: (exp: DesignExperimentItem) => void;
  onUpdateStudio: (next: CreativeStudioDocument, note?: string) => void;
  onApplySurpriseConfig: (cfg: GeneratedSurpriseConfig) => void;
  onAddFavorite: (kind: FavoriteKind, label: string, payload: unknown) => void;
}

type HubTab = 'profiles' | 'surprise' | 'variations' | 'experiments' | 'history' | 'favorites';

export const CreativeProfilesHub: React.FC<CreativeProfilesHubProps> = ({
  lang,
  studio,
  appearance,
  isDark,
  previewProfile,
  previewExperiment,
  onStartPreviewProfile,
  onApplyProfile,
  onStartPreviewExperiment,
  onPromoteExperiment,
  onUpdateStudio,
  onApplySurpriseConfig,
  onAddFavorite,
}) => {
  const isAr = lang === 'ar';
  const [hubTab, setHubTab] = useState<HubTab>('profiles');

  // Profile creation & rename/import
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileDesc, setNewProfileDesc] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [importJson, setImportJson] = useState('');
  const [importErr, setImportErr] = useState<string | null>(null);

  // Surprise Me state
  const [surpriseSeed, setSurpriseSeed] = useState(0);
  const [surpriseDraft, setSurpriseDraft] = useState<GeneratedSurpriseConfig | null>(null);

  // Variation generator target page
  const [variationTargetPage, setVariationTargetPage] = useState<DashboardPageId>('home');

  // Experiment creation
  const [expName, setExpName] = useState('');
  const [expNotes, setExpNotes] = useState('');

  // Checkpoint creation
  const [checkpointName, setCheckpointName] = useState('');

  // Favorites filter
  const [favFilter, setFavFilter] = useState<'all' | FavoriteKind>('all');

  const variations = useMemo(
    () => generateCreativeVariations(studio.colorLab.tokens, isDark),
    [isDark, studio.colorLab.tokens]
  );

  // 1. Profiles handlers
  const handleSaveCurrentAsProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newProfileName.trim();
    if (!clean) return;
    const entry: CreativeWorkspaceProfile = {
      id: `prof-${Date.now().toString(36)}`,
      name: clean,
      description:
        newProfileDesc.trim() ||
        (isAr ? 'ملف مساحة عمل مخصص' : 'Custom developer workspace profile'),
      themeMode: appearance.themeMode,
      navLayout: appearance.navLayout,
      density: appearance.density,
      performanceMode: appearance.performanceMode,
      cornerRadiusPx: appearance.cornerRadiusPx,
      surfaceTransparency: appearance.surfaceTransparency,
      shadowIntensity: appearance.shadowIntensity,
      typographyScale: appearance.typographyScale,
      colors: { ...studio.colorLab.tokens },
      motionExtreme: {
        ambientId: studio.motionExtreme.ambientId,
        transitionId: studio.motionExtreme.transitionId,
        interactiveEffects: [...studio.motionExtreme.interactiveEffects],
      },
      pageOverrides: { ...studio.pageOverrides },
      sectionOverrides: { ...studio.sectionOverrides },
      componentOverrides: { ...studio.componentOverrides },
      isBuiltIn: false,
      updatedAtMs: Date.now(),
    };
    onUpdateStudio(
      { ...studio, profiles: [entry, ...studio.profiles].slice(0, 24) },
      isAr ? `إنشاء ملف مساحة عمل: ${clean}` : `Created profile: ${clean}`
    );
    setNewProfileName('');
    setNewProfileDesc('');
  };

  const handleDuplicateProfile = (prof: CreativeWorkspaceProfile) => {
    const clone: CreativeWorkspaceProfile = {
      ...prof,
      id: `prof-${Date.now().toString(36)}`,
      name: `${prof.name} (Copy)`,
      isBuiltIn: false,
      updatedAtMs: Date.now(),
    };
    onUpdateStudio({ ...studio, profiles: [clone, ...studio.profiles].slice(0, 24) });
  };

  const handleExportProfile = async (prof: CreativeWorkspaceProfile) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(prof, null, 2));
    } catch {
      // Ignore
    }
  };

  const handleImportProfile = () => {
    setImportErr(null);
    try {
      const parsed = JSON.parse(importJson) as Partial<CreativeWorkspaceProfile>;
      if (!parsed || !parsed.name || !parsed.colors?.primary || !parsed.colors?.background) {
        setImportErr(isAr ? 'صيغة JSON غير مكتملة' : 'Incomplete profile JSON');
        return;
      }
      const normalized: CreativeWorkspaceProfile = {
        ...BUILT_IN_CREATIVE_PROFILES_10[0],
        ...parsed,
        id: `prof-${Date.now().toString(36)}`,
        isBuiltIn: false,
        updatedAtMs: Date.now(),
      };
      onUpdateStudio({ ...studio, profiles: [normalized, ...studio.profiles].slice(0, 24) });
      setImportJson('');
    } catch {
      setImportErr(isAr ? 'تعذر قراءة JSON' : 'Invalid JSON syntax');
    }
  };

  // 2. Surprise Me handlers
  const handleRollSurprise = () => {
    const nextSeed = surpriseSeed + 1;
    setSurpriseSeed(nextSeed);
    setSurpriseDraft(generateSurpriseConfiguration(nextSeed, isDark));
  };

  // 3. Experiments handlers
  const handleCreateExperiment = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = expName.trim();
    if (!clean) return;
    const item: DesignExperimentItem = {
      id: `exp-${Date.now().toString(36)}`,
      name: clean,
      notes: expNotes.trim(),
      colors: { ...studio.colorLab.tokens },
      ambientId: studio.motionExtreme.ambientId,
      transitionId: studio.motionExtreme.transitionId,
      interactiveEffects: [...studio.motionExtreme.interactiveEffects],
      cornerRadiusPx: appearance.cornerRadiusPx,
      shadowIntensity: appearance.shadowIntensity,
      createdAtMs: Date.now(),
    };
    onUpdateStudio(
      { ...studio, experiments: [item, ...studio.experiments].slice(0, 16) },
      isAr ? `حفظ تجربة تصميم: ${clean}` : `Saved experiment: ${clean}`
    );
    setExpName('');
    setExpNotes('');
  };

  // 4. Authentic History Checkpoint handlers
  const handleSaveCheckpoint = (e: React.FormEvent) => {
    e.preventDefault();
    const prevLatest = studio.historyCheckpoints[0];
    const syntheticPrevDoc: CreativeStudioDocument | null = prevLatest
      ? {
          ...studio,
          colorLab: { ...studio.colorLab, tokens: prevLatest.colors },
          motionExtreme: {
            ...studio.motionExtreme,
            ambientId: prevLatest.ambientId,
            transitionId: prevLatest.transitionId,
          },
        }
      : null;

    const cp: VisualHistoryCheckpoint = {
      id: `cp-${Date.now().toString(36)}`,
      name:
        checkpointName.trim() ||
        (isAr
          ? `نقطة حفظ ${new Date().toLocaleTimeString()}`
          : `Checkpoint ${new Date().toLocaleTimeString()}`),
      summary: computeStudioDiffSummary(syntheticPrevDoc, studio),
      colors: { ...studio.colorLab.tokens },
      ambientId: studio.motionExtreme.ambientId,
      transitionId: studio.motionExtreme.transitionId,
      cornerRadiusPx: appearance.cornerRadiusPx,
      pageOverrideCount: Object.keys(studio.pageOverrides).length,
      sectionOverrideCount: Object.keys(studio.sectionOverrides).length,
      componentOverrideCount: Object.keys(studio.componentOverrides).length,
      createdAtMs: Date.now(),
    };
    onUpdateStudio(
      { ...studio, historyCheckpoints: [cp, ...studio.historyCheckpoints].slice(0, 25) },
      isAr ? `إنشاء نقطة حفظ: ${cp.name}` : `Saved visual checkpoint: ${cp.name}`
    );
    setCheckpointName('');
  };

  const handleRestoreCheckpoint = (cp: VisualHistoryCheckpoint) => {
    onUpdateStudio(
      {
        ...studio,
        colorLab: { ...studio.colorLab, tokens: { ...cp.colors } },
        motionExtreme: {
          ...studio.motionExtreme,
          ambientId: cp.ambientId,
          transitionId: cp.transitionId,
        },
      },
      isAr ? `استعادة نقطة الحفظ: ${cp.name}` : `Restored checkpoint: ${cp.name}`
    );
  };

  return (
    <div data-testid="creative-profiles-hub" className="space-y-5">
      {/* Hub Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layers size={18} className="text-[var(--cmd-accent)]" />
            <h2 className="font-display text-xl sm:text-2xl font-semibold">
              {isAr ? 'مركز الملفات، التجارب والنسخ التاريخي' : 'Workspace Profiles, Variations & Experiments Hub'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
            {isAr
              ? '١٠ ملفات عمل احترافية جاهزة، أداة فاجئني، توليد ٨ أنماط مقارنة، بيئة تجارب معزولة، سجل نقاط حفظ حقيقي، والمفضلة.'
              : '10 curated workspace presets, Surprise Me generator, 8-style variation comparison, sandbox experiments, visual history checkpoints, and favorites.'}
          </p>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 text-xs">
        {(
          [
            { id: 'profiles' as HubTab, en: `Workspace Profiles (${studio.profiles.length})`, ar: `ملفات العمل (${studio.profiles.length})`, Icon: Layers },
            { id: 'surprise' as HubTab, en: 'Surprise Me', ar: 'فاجئني', Icon: Shuffle },
            { id: 'variations' as HubTab, en: '8 Creative Variations', ar: '٨ تنويعات إبداعية', Icon: Sparkles },
            { id: 'experiments' as HubTab, en: `Experiments (${studio.experiments.length})`, ar: `التجارب (${studio.experiments.length})`, Icon: FlaskConical },
            { id: 'history' as HubTab, en: `Visual History (${studio.historyCheckpoints.length})`, ar: `السجل (${studio.historyCheckpoints.length})`, Icon: History },
            { id: 'favorites' as HubTab, en: `Favorites (${studio.favorites.length})`, ar: `المفضلة (${studio.favorites.length})`, Icon: Heart },
          ] as const
        ).map(({ id, en, ar, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setHubTab(id)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3.5 font-semibold cursor-pointer ${
              hubTab === id
                ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)] hover:border-[var(--cmd-accent)]'
            }`}
          >
            <Icon size={13} />
            <span>{isAr ? ar : en}</span>
          </button>
        ))}
      </div>

      {/* ================================================================= */}
      {/* TAB 1: 10 WORKSPACE PROFILES + CUSTOM CRUD                        */}
      {/* ================================================================= */}
      {hubTab === 'profiles' && (
        <div className="space-y-5 text-xs">
          {/* Active non-destructive preview banner */}
          {previewProfile && (
            <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-accent)] bg-[var(--cmd-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <strong className="font-semibold text-sm block">
                  {isAr
                    ? `معاينة مؤقتة نشطة: ${previewProfile.name}`
                    : `Live Non-Destructive Preview Active: ${previewProfile.name}`}
                </strong>
                <span className="text-[var(--cmd-muted)]">
                  {isAr
                    ? 'إعداداتك الأصلية محفوظة حتى تؤكد التطبيق أو تلغي المعاينة.'
                    : 'Your live studio remains untouched until you click Apply or Cancel Preview.'}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onStartPreviewProfile(null)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--cmd-border)] px-3 font-semibold cursor-pointer"
                >
                  <X size={13} />
                  <span>{isAr ? 'إلغاء المعاينة' : 'Cancel Preview'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onApplyProfile(previewProfile);
                    onStartPreviewProfile(null);
                  }}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[var(--cmd-primary)] px-4 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
                >
                  <Check size={13} />
                  <span>{isAr ? 'اعتماد الملف' : 'Apply Permanently'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Create Profile Form */}
          <form
            onSubmit={handleSaveCurrentAsProfile}
            className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
          >
            <label className="space-y-1">
              <span className="font-semibold">{isAr ? 'اسم الملف الجديد' : 'New Profile Name'}</span>
              <input
                type="text"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                maxLength={40}
                placeholder={isAr ? 'مثلاً: مختبر الليل الهادئ' : 'e.g. Night Atelier'}
                className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              />
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="font-semibold">{isAr ? 'وصف مختصر' : 'Description'}</span>
              <input
                type="text"
                value={newProfileDesc}
                onChange={(e) => setNewProfileDesc(e.target.value)}
                maxLength={120}
                placeholder={isAr ? 'تفاصيل الألوان والحركة...' : 'Color & motion configuration summary...'}
                className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              />
            </label>
            <button
              type="submit"
              disabled={!newProfileName.trim()}
              className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-4 font-semibold text-[var(--cmd-on-primary)] disabled:opacity-45 cursor-pointer"
            >
              <Plus size={14} />
              <span>{isAr ? 'حفظ الحالي كملف' : 'Save Current as Profile'}</span>
            </button>
          </form>

          {/* Profiles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {studio.profiles.map((prof) => {
              const isPreviewing = previewProfile?.id === prof.id;
              return (
                <div
                  key={prof.id}
                  className={`rounded-[var(--cmd-radius)] border p-4 flex flex-col justify-between gap-3 ${
                    isPreviewing
                      ? 'border-[var(--cmd-accent)] ring-1 ring-[var(--cmd-accent)] bg-[var(--cmd-surface)]'
                      : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      {renamingId === prof.id ? (
                        <div className="flex items-center gap-1.5 flex-1">
                          <input
                            value={renameText}
                            onChange={(e) => setRenameText(e.target.value)}
                            className="flex-1 min-h-[30px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (renameText.trim()) {
                                onUpdateStudio({
                                  ...studio,
                                  profiles: studio.profiles.map((p) =>
                                    p.id === prof.id ? { ...p, name: renameText.trim() } : p
                                  ),
                                });
                              }
                              setRenamingId(null);
                            }}
                            className="p-1 text-[var(--cmd-primary)] cursor-pointer"
                          >
                            <Check size={14} />
                          </button>
                        </div>
                      ) : (
                        <strong className="font-display text-base font-semibold">{prof.name}</strong>
                      )}

                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: prof.colors.primary }}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: prof.colors.accent }}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: prof.colors.background }}
                        />
                      </div>
                    </div>

                    <p className="text-[var(--cmd-muted)] leading-relaxed">{prof.description}</p>
                    <div className="font-mono text-[10px] text-[var(--cmd-muted)]">
                      {prof.themeMode} · {prof.motionExtreme.ambientId} · {prof.motionExtreme.transitionId}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-[var(--cmd-border)] pt-2.5">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => onStartPreviewProfile(isPreviewing ? null : prof)}
                        className="inline-flex items-center gap-1 rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 py-1 font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
                      >
                        <Eye size={12} />
                        <span>{isPreviewing ? (isAr ? 'إنهاء' : 'Stop') : isAr ? 'معاينة' : 'Preview'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onApplyProfile(prof)}
                        className="inline-flex items-center gap-1 rounded bg-[var(--cmd-primary)] px-2.5 py-1 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
                      >
                        <Check size={12} />
                        <span>{isAr ? 'تطبيق' : 'Apply'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDuplicateProfile(prof)}
                        title={isAr ? 'تكرار' : 'Duplicate'}
                        className="p-1.5 rounded border border-[var(--cmd-border)] cursor-pointer"
                      >
                        <Copy size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleExportProfile(prof)}
                        title={isAr ? 'نسخ JSON' : 'Export JSON'}
                        className="p-1.5 rounded border border-[var(--cmd-border)] cursor-pointer"
                      >
                        <Download size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddFavorite('profile', prof.name, prof)}
                        title={isAr ? 'مفضلة' : 'Favorite'}
                        className="p-1.5 rounded border border-[var(--cmd-border)] cursor-pointer"
                      >
                        <Heart size={12} />
                      </button>
                      {!prof.isBuiltIn && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingId(prof.id);
                              setRenameText(prof.name);
                            }}
                            className="p-1.5 rounded border border-[var(--cmd-border)] cursor-pointer"
                          >
                            <Edit3 size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateStudio({
                                ...studio,
                                profiles: studio.profiles.filter((p) => p.id !== prof.id),
                              })
                            }
                            className="p-1.5 rounded border border-[var(--cmd-border)] text-red-500 cursor-pointer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Import JSON Box */}
          <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 space-y-2.5">
            <div className="flex items-center gap-2 font-semibold">
              <Upload size={14} className="text-[var(--cmd-accent)]" />
              <span>{isAr ? 'استيراد ملف عمل عبر JSON' : 'Import Workspace Profile JSON'}</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <textarea
                dir="ltr"
                rows={2}
                value={importJson}
                onChange={(e) => setImportJson(e.target.value)}
                placeholder='{"name":"My Profile","colors":{"primary":"#174D38","background":"#F7F3E9",...}}'
                className="flex-1 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2 font-mono text-[11px]"
              />
              <button
                type="button"
                disabled={!importJson.trim()}
                onClick={handleImportProfile}
                className="min-h-[38px] rounded-lg bg-[var(--cmd-primary)] px-4 font-semibold text-[var(--cmd-on-primary)] disabled:opacity-45 cursor-pointer shrink-0"
              >
                {isAr ? 'استيراد الملف' : 'Import Profile'}
              </button>
            </div>
            {importErr && <p className="text-red-500 font-semibold">{importErr}</p>}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: SURPRISE ME                                                */}
      {/* ================================================================= */}
      {hubTab === 'surprise' && (
        <div
          data-testid="surprise-me-panel"
          className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-5 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                <Shuffle size={16} className="text-[var(--cmd-accent)]" />
                <span>{isAr ? 'توليد تكوين بصري ذكي (فاجئني)' : 'Surprise Me — Cohesive Style Generator'}</span>
              </h3>
              <p className="text-[var(--cmd-muted)]">
                {isAr
                  ? 'يولّد توليفة متكاملة من الألوان المتوافقة مع معايير التباين + محرك حركة + انتقال + استدارة زوايا للمعاينة قبل الاعتماد.'
                  : 'Generates a contrast-safe palette, ambient engine, transition, and surface geometry for preview — never alters live settings until you Accept.'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRollSurprise}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--cmd-primary)] px-5 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
            >
              <Shuffle size={14} />
              <span>{surpriseDraft ? (isAr ? 'توليد اقتراح آخر' : 'Generate Another') : isAr ? 'فاجئني الآن' : 'Generate Surprise'}</span>
            </button>
          </div>

          {surpriseDraft && (
            <div
              style={{
                backgroundColor: surpriseDraft.colors.background,
                color: surpriseDraft.colors.text,
                borderColor: surpriseDraft.colors.border,
                borderRadius: `${surpriseDraft.cornerRadiusPx}px`,
              }}
              className="border p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <strong className="font-display text-xl font-semibold block">
                    {isAr ? surpriseDraft.titleAr : surpriseDraft.titleEn}
                  </strong>
                  <span className="font-mono text-[11px] opacity-80">
                    {surpriseDraft.ambientId} · {surpriseDraft.transitionId} · {surpriseDraft.cornerRadiusPx}px
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      surpriseDraft.colors.primary,
                      surpriseDraft.colors.secondary,
                      surpriseDraft.colors.accent,
                      surpriseDraft.colors.surface,
                      surpriseDraft.colors.background,
                    ] as const
                  ).map((hex, i) => (
                    <span
                      key={i}
                      title={hex}
                      className="h-7 w-7 rounded-lg border border-black/15"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onApplySurpriseConfig(surpriseDraft);
                    setSurpriseDraft(null);
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-4 font-semibold cursor-pointer"
                  style={{
                    backgroundColor: surpriseDraft.colors.primary,
                    color: '#FFFFFF',
                  }}
                >
                  <Check size={14} />
                  <span>{isAr ? 'اعتماد هذه التوليفة' : 'Accept Configuration'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSurpriseDraft(null)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3.5 font-semibold cursor-pointer"
                  style={{ borderColor: surpriseDraft.colors.border }}
                >
                  <X size={14} />
                  <span>{isAr ? 'رفض وإبقاء الحالي' : 'Reject'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onAddFavorite(
                      'palette',
                      isAr ? surpriseDraft.titleAr : surpriseDraft.titleEn,
                      surpriseDraft
                    )
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3.5 font-semibold cursor-pointer"
                  style={{ borderColor: surpriseDraft.colors.border }}
                >
                  <Heart size={14} />
                  <span>{isAr ? 'حفظ في المفضلة' : 'Save to Favorites'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: 8 CREATIVE VARIATIONS                                      */}
      {/* ================================================================= */}
      {hubTab === 'variations' && (
        <div className="space-y-4 text-xs">
          <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <strong className="font-display text-base font-semibold block">
                {isAr ? 'مولّد التنويعات الإبداعية (٨ اتجاهات بصرية)' : 'Creative Variation Generator (8 Visual Styles)'}
              </strong>
              <span className="text-[var(--cmd-muted)]">
                {isAr
                  ? 'قارن ٨ أنماط متكاملة وطبقها على الصفحة المختارة دون تغيير أي مكون أو هيكل.'
                  : 'Compare 8 curated visual directions side-by-side and apply selectively to a page without changing structure.'}
              </span>
            </div>

            <label className="flex items-center gap-2">
              <span className="font-semibold">{isAr ? 'تطبيق على صفحة:' : 'Target Page:'}</span>
              <select
                value={variationTargetPage}
                onChange={(e) => setVariationTargetPage(e.target.value as DashboardPageId)}
                className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              >
                {STUDIO_PAGE_CATALOG.map((p) => (
                  <option key={p.id} value={p.id}>
                    {isAr ? p.nameAr : p.nameEn}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {variations.map((v) => (
              <div
                key={v.styleKey}
                style={{
                  backgroundColor: v.palette.surface,
                  color: v.palette.text,
                  borderColor: v.palette.border,
                }}
                className="rounded-[var(--cmd-radius)] border p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <strong className="font-display text-sm font-semibold">
                      {isAr ? v.labelAr : v.labelEn}
                    </strong>
                    <span className="font-mono text-[10px] opacity-75">{v.cardStyle}</span>
                  </div>
                  <div className="flex gap-1.5">
                    {[v.palette.primary, v.palette.accent, v.palette.background, v.palette.surface].map(
                      (c, idx) => (
                        <span
                          key={idx}
                          className="h-5 flex-1 rounded border border-black/15"
                          style={{ backgroundColor: c }}
                        />
                      )
                    )}
                  </div>
                  <div className="font-mono text-[10px] opacity-80">
                    {v.atmosphereId} · {v.transitionId}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onUpdateStudio(
                      {
                        ...studio,
                        pageOverrides: {
                          ...studio.pageOverrides,
                          [variationTargetPage]: {
                            ...(studio.pageOverrides[variationTargetPage] || {
                              pageId: variationTargetPage,
                            }),
                            pageId: variationTargetPage,
                            paletteOverride: v.palette,
                            atmosphereId: v.atmosphereId,
                            transitionId: v.transitionId,
                            cardStyle: v.cardStyle,
                            shadowIntensity: v.shadowIntensity,
                          },
                        },
                      },
                      `Applied ${v.styleKey} variation to ${variationTargetPage}`
                    );
                  }}
                  style={{
                    backgroundColor: v.palette.primary,
                    color: '#FFFFFF',
                  }}
                  className="w-full min-h-[34px] rounded-lg font-semibold cursor-pointer"
                >
                  {isAr ? `تطبيق على ${variationTargetPage}` : `Apply to ${variationTargetPage}`}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: DESIGN EXPERIMENTS SANDBOX                                 */}
      {/* ================================================================= */}
      {hubTab === 'experiments' && (
        <div className="space-y-5 text-xs">
          {previewExperiment && (
            <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-accent)] bg-[var(--cmd-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <strong className="text-sm font-semibold block">
                  {isAr
                    ? `وضع معاينة التجربة: ${previewExperiment.name}`
                    : `Previewing Isolated Experiment: ${previewExperiment.name}`}
                </strong>
                <span className="text-[var(--cmd-muted)]">{previewExperiment.notes}</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onStartPreviewExperiment(null)}
                  className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-3 font-semibold cursor-pointer"
                >
                  {isAr ? 'إنهاء المعاينة' : 'Exit Sandbox'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onPromoteExperiment(previewExperiment);
                    onStartPreviewExperiment(null);
                  }}
                  className="min-h-[34px] rounded-lg bg-[var(--cmd-primary)] px-4 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
                >
                  {isAr ? 'ترقية للاعتماد الدائم' : 'Promote to Live'}
                </button>
              </div>
            </div>
          )}

          <form
            onSubmit={handleCreateExperiment}
            className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
          >
            <label className="space-y-1">
              <span className="font-semibold">{isAr ? 'اسم التجربة' : 'Experiment Name'}</span>
              <input
                type="text"
                value={expName}
                onChange={(e) => setExpName(e.target.value)}
                maxLength={40}
                placeholder={isAr ? 'تجربة تباين جديد...' : 'Contrast experiment v2...'}
                className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              />
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="font-semibold">{isAr ? 'ملاحظات التجربة' : 'Experiment Notes'}</span>
              <input
                type="text"
                value={expNotes}
                onChange={(e) => setExpNotes(e.target.value)}
                maxLength={120}
                placeholder={isAr ? 'اختبار ألوان دون التأثير على الحي...' : 'Sandbox test without mutating live dashboard...'}
                className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              />
            </label>
            <button
              type="submit"
              disabled={!expName.trim()}
              className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-4 font-semibold text-[var(--cmd-on-primary)] disabled:opacity-45 cursor-pointer"
            >
              <FlaskConical size={14} />
              <span>{isAr ? 'حفظ كتجربة معزولة' : 'Save Sandbox Snapshot'}</span>
            </button>
          </form>

          {studio.experiments.length === 0 ? (
            <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-6 text-center text-[var(--cmd-muted)]">
              {isAr
                ? 'لا توجد تجارب محفوظة بعد — يمكنك حفظ الحالة الحالية وتجربة أفكار جديدة دون مخاطرة.'
                : 'No saved experiments yet — snapshot your current visual setup above to branch safely.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {studio.experiments.map((exp) => (
                <div
                  key={exp.id}
                  className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <strong className="font-display text-base font-semibold">{exp.name}</strong>
                      <p className="text-[var(--cmd-muted)]">{exp.notes || exp.ambientId}</p>
                    </div>
                    <div className="flex gap-1">
                      <span
                        className="h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: exp.colors.primary }}
                      />
                      <span
                        className="h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: exp.colors.accent }}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onStartPreviewExperiment(exp)}
                      className="rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 py-1 font-semibold cursor-pointer"
                    >
                      {isAr ? 'معاينة' : 'Preview'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onPromoteExperiment(exp)}
                      className="rounded bg-[var(--cmd-primary)] px-3 py-1 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
                    >
                      {isAr ? 'ترقية للحي' : 'Promote to Live'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateStudio({
                          ...studio,
                          experiments: studio.experiments.filter((e) => e.id !== exp.id),
                        })
                      }
                      className="ms-auto rounded border border-[var(--cmd-border)] px-2.5 py-1 text-red-500 font-semibold cursor-pointer"
                    >
                      {isAr ? 'حذف' : 'Discard'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 5: AUTHENTIC VISUAL HISTORY CHECKPOINTS                       */}
      {/* ================================================================= */}
      {hubTab === 'history' && (
        <div className="space-y-4 text-xs">
          <form
            onSubmit={handleSaveCheckpoint}
            className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 flex flex-wrap gap-2 items-center"
          >
            <input
              type="text"
              value={checkpointName}
              onChange={(e) => setCheckpointName(e.target.value)}
              maxLength={45}
              placeholder={isAr ? 'عنوان نقطة الحفظ الجديدة...' : 'Checkpoint label (optional)...'}
              className="flex-1 min-w-[200px] min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
            />
            <button
              type="submit"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-4 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
            >
              <Bookmark size={14} />
              <span>{isAr ? 'إنشاء نقطة حفظ حقيقية' : 'Create Visual Checkpoint'}</span>
            </button>
          </form>

          {studio.historyCheckpoints.length === 0 ? (
            <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-6 text-center text-[var(--cmd-muted)]">
              {isAr
                ? 'لا توجد نقاط حفظ مسجلة بعد — أنشئ نقطة قبل أي تعديل كبير لتتمكن من المقارنة والاستعادة.'
                : 'No checkpoints recorded yet — save real visual snapshots above before large edits to compare or restore.'}
            </div>
          ) : (
            <div className="space-y-2.5">
              {studio.historyCheckpoints.map((cp) => (
                <div
                  key={cp.id}
                  className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <strong>{cp.name}</strong>
                      <span dir="ltr" className="font-mono text-[10px] text-[var(--cmd-muted)] tabular-nums">
                        {new Date(cp.createdAtMs).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[var(--cmd-muted)]">{cp.summary}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: cp.colors.primary }}
                    />
                    <span
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: cp.colors.accent }}
                    />
                    <button
                      type="button"
                      onClick={() => handleRestoreCheckpoint(cp)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 py-1.5 font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
                    >
                      <RotateCcw size={12} />
                      <span>{isAr ? 'استعادة' : 'Restore'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 6: DEVELOPER FAVORITES                                        */}
      {/* ================================================================= */}
      {hubTab === 'favorites' && (
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'palette', 'profile', 'component', 'section', 'composition'] as const).map(
              (k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFavFilter(k)}
                  className={`rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
                    favFilter === k
                      ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                      : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)]'
                  }`}
                >
                  {k}
                </button>
              )
            )}
          </div>

          {studio.favorites.filter((f) => favFilter === 'all' || f.kind === favFilter).length === 0 ? (
            <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-6 text-center text-[var(--cmd-muted)]">
              {isAr
                ? 'مجموعات المفضلة فارغة حالياً — احفظ لوحات الألوان، المكونات، أو الملفات من الاستوديو ومختبر الألوان.'
                : 'No favorites saved yet — star palettes, component styles, or profiles from Visual Studio & Color Lab.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {studio.favorites
                .filter((f) => favFilter === 'all' || f.kind === favFilter)
                .map((fav) => (
                  <div
                    key={fav.id}
                    className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] uppercase text-[var(--cmd-accent)]">
                        {fav.kind}
                      </span>
                      <strong className="block truncate font-semibold">{fav.label}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateStudio({
                          ...studio,
                          favorites: studio.favorites.filter((x) => x.id !== fav.id),
                        })
                      }
                      aria-label="Remove favorite"
                      className="p-1.5 rounded border border-[var(--cmd-border)] text-red-500 cursor-pointer shrink-0"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
