import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Edit3,
  Layers,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Sliders,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type {
  CommandMotionConfig,
  CustomMotionProfile,
  MotionPresetId,
  PerformanceMode,
} from '../../types/commandCenter';
import type {
  AnimationLayer,
  InteractiveEffectId,
  LayerBlendMode,
  LayerTrigger,
  MotionExtremeState,
  MotionTimelineTrackConfig,
} from '../../types/creativeStudio';
import {
  AMBIENT_ENGINES_20,
  DEFAULT_ANIMATION_LAYERS,
  DEFAULT_TIMELINE_TRACKS,
  detectMotionCompatibilityWarnings,
  INTERACTIVE_EFFECTS_15,
  INTERFACE_TRANSITIONS_16,
} from '../../data/creativeStudioData';
import { DASHBOARD_MOTION_PRESETS } from '../../data/commandCenterData';
import { CommandMotionCanvas } from './CommandMotionCanvas';

interface MotionStudioPanelProps {
  lang: Language;
  activeMotion: CommandMotionConfig;
  motionExtreme: MotionExtremeState;
  customProfiles: CustomMotionProfile[];
  isDark: boolean;
  primaryHex: string;
  accentHex: string;
  backgroundIntensity: number;
  performanceMode: PerformanceMode;
  osReducedMotion: boolean;
  disableCursorInteractions: boolean;
  onApplyMotion: (next: CommandMotionConfig, note?: string) => void;
  onUpdateMotionExtreme: (next: MotionExtremeState, note?: string) => void;
  onSaveCustomProfile: (name: string, config: CommandMotionConfig) => void;
  onRenameCustomProfile: (id: string, nextName: string) => void;
  onDeleteCustomProfile: (id: string) => void;
  onRestoreDefaults: () => void;
}

type StudioSubTab = 'ambient' | 'transitions' | 'effects' | 'composer' | 'timeline' | 'profiles';

export const MotionStudioPanel: React.FC<MotionStudioPanelProps> = ({
  lang,
  activeMotion,
  motionExtreme,
  customProfiles,
  isDark,
  primaryHex,
  accentHex,
  backgroundIntensity,
  performanceMode,
  osReducedMotion,
  disableCursorInteractions,
  onApplyMotion,
  onUpdateMotionExtreme,
  onSaveCustomProfile,
  onRenameCustomProfile,
  onDeleteCustomProfile,
  onRestoreDefaults,
}) => {
  const isAr = lang === 'ar';
  const [subTab, setSubTab] = useState<StudioSubTab>('ambient');
  const [draft, setDraft] = useState<CommandMotionConfig>({
    ...activeMotion,
    presetId: motionExtreme.ambientId || activeMotion.presetId,
  });
  const [previewKey, setPreviewKey] = useState(0);
  const [timelinePlaying, setTimelinePlaying] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newCompositionName, setNewCompositionName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');

  const selectedAmbient =
    AMBIENT_ENGINES_20.find((p) => p.id === draft.presetId) ?? AMBIENT_ENGINES_20[0];
  const selectedTransition =
    INTERFACE_TRANSITIONS_16.find((t) => t.id === motionExtreme.transitionId) ??
    INTERFACE_TRANSITIONS_16[0];

  const compatibilityWarnings = useMemo(
    () =>
      detectMotionCompatibilityWarnings(
        motionExtreme.interactiveEffects,
        motionExtreme.layers,
        performanceMode,
        disableCursorInteractions
      ),
    [
      motionExtreme.interactiveEffects,
      motionExtreme.layers,
      performanceMode,
      disableCursorInteractions,
    ]
  );

  const hasUnapplied = JSON.stringify(draft) !== JSON.stringify(activeMotion);

  const handleSelectAmbient = (id: MotionPresetId) => {
    const legacyDefault = DASHBOARD_MOTION_PRESETS.find((p) => p.id === id)?.defaults;
    const nextDraft: CommandMotionConfig = legacyDefault ? { ...legacyDefault } : { ...draft, presetId: id };
    setDraft(nextDraft);
    onUpdateMotionExtreme({ ...motionExtreme, ambientId: id });
    onApplyMotion(nextDraft, isAr ? `تشغيل محرك الخلفية: ${id}` : `Ambient engine: ${id}`);
    setPreviewKey((k) => k + 1);
  };

  const handleToggleEffect = (effId: InteractiveEffectId) => {
    const exists = motionExtreme.interactiveEffects.includes(effId);
    const nextList = exists
      ? motionExtreme.interactiveEffects.filter((e) => e !== effId)
      : [...motionExtreme.interactiveEffects, effId];
    onUpdateMotionExtreme({ ...motionExtreme, interactiveEffects: nextList });
  };

  const handleMoveLayer = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= motionExtreme.layers.length) return;
    const copy = motionExtreme.layers.map((l) => ({ ...l }));
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    onUpdateMotionExtreme({ ...motionExtreme, layers: copy });
  };

  const handleDuplicateLayer = (layer: AnimationLayer) => {
    const cloned: AnimationLayer = {
      ...layer,
      id: `layer-${Date.now().toString(36)}`,
      name: `${layer.name} (Copy)`,
    };
    onUpdateMotionExtreme({
      ...motionExtreme,
      layers: [...motionExtreme.layers, cloned].slice(0, 16),
    });
  };

  const handleSaveComposition = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCompositionName.trim();
    if (!clean) return;
    onUpdateMotionExtreme(
      {
        ...motionExtreme,
        savedCompositions: [
          {
            id: `comp-${Date.now().toString(36)}`,
            name: clean,
            ambientId: motionExtreme.ambientId,
            transitionId: motionExtreme.transitionId,
            interactiveEffects: [...motionExtreme.interactiveEffects],
            layers: motionExtreme.layers.map((l) => ({ ...l })),
            createdAtMs: Date.now(),
          },
          ...motionExtreme.savedCompositions,
        ].slice(0, 16),
      },
      isAr ? `حفظ تركيبة حركة: ${clean}` : `Saved motion composition: ${clean}`
    );
    setNewCompositionName('');
  };

  const updateTrack = (
    idx: number,
    patch: Partial<MotionTimelineTrackConfig>
  ) => {
    const copy = motionExtreme.timelineTracks.map((tr, i) =>
      i === idx ? { ...tr, ...patch } : tr
    );
    onUpdateMotionExtreme({ ...motionExtreme, timelineTracks: copy });
  };

  return (
    <div data-testid="motion-studio-panel" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-[var(--cmd-accent)]" />
            <h2 className="font-display text-xl sm:text-2xl font-semibold">
              {isAr ? 'مختبر الحركة الفائق (Motion Studio Extreme)' : 'Motion Studio Extreme'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
            {isAr
              ? '٢٠ خلفية حركية متميزة، ١٦ انتقال واجهة، ١٥ تأثيراً تفاعلياً، منشئ الطبقات والخط الزمني.'
              : '20 procedural ambient engines, 16 interface transitions, 15 interactive effects, layer composer & timeline editor.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {hasUnapplied && (
            <button
              type="button"
              onClick={() => setDraft(activeMotion)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-semibold cursor-pointer"
            >
              <X size={13} />
              <span>{isAr ? 'تراجع' : 'Revert'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onRestoreDefaults();
              onUpdateMotionExtreme({
                ...motionExtreme,
                ambientId: 'emerald_atmosphere',
                transitionId: 'cinematic_fade',
                interactiveEffects: ['cursor_spotlight', 'hover_lift', 'focus_halo'],
                layers: DEFAULT_ANIMATION_LAYERS.map((l) => ({ ...l })),
                timelineTracks: DEFAULT_TIMELINE_TRACKS.map((t) => ({ ...t })),
              });
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-semibold cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>{isAr ? 'استعادة الافتراضي' : 'Restore Defaults'}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onApplyMotion(
                draft,
                isAr ? `تطبيق ضبط الحركة: ${selectedAmbient.nameAr}` : `Applied motion tuning: ${selectedAmbient.nameEn}`
              )
            }
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-4 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
          >
            <Check size={14} />
            <span>{hasUnapplied ? (isAr ? 'تطبيق الفيزياء' : 'Apply Physics') : isAr ? 'مطبق' : 'Applied'}</span>
          </button>
        </div>
      </div>

      {/* Live Preview Stage */}
      <div className="relative overflow-hidden rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-bg)] min-h-[220px] p-5 sm:p-6">
        <CommandMotionCanvas
          motion={draft}
          isDark={isDark}
          primaryHex={primaryHex}
          accentHex={accentHex}
          backgroundIntensity={backgroundIntensity}
          performanceMode={performanceMode === 'reduced' ? 'balanced' : performanceMode}
          osReducedMotion={osReducedMotion}
          focusModeActive={false}
          interactiveEffects={motionExtreme.interactiveEffects}
          disableCursorInteractions={disableCursorInteractions}
          previewMode
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-lg">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--cmd-accent)]">
              {selectedAmbient.costTier.toUpperCase()} · {selectedTransition.cssClass}
            </span>
            <h3 className="font-display text-lg font-semibold">
              {isAr ? selectedAmbient.nameAr : selectedAmbient.nameEn}
            </h3>
            <p className="text-xs text-[var(--cmd-muted)]">
              {isAr ? selectedAmbient.descAr : selectedAmbient.descEn}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div
              key={previewKey}
              className={`cmd-card rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-surface)]/90 px-4 py-3 text-xs ${selectedTransition.cssClass}`}
              style={{
                ['--cmd-trans-ms' as string]: `${draft.transitionDurationMs}ms`,
              }}
            >
              <strong className="block font-semibold">
                {isAr ? selectedTransition.nameAr : selectedTransition.nameEn}
              </strong>
              <span className="text-[11px] text-[var(--cmd-muted)] tabular-nums">
                {draft.transitionDurationMs}ms · {motionExtreme.interactiveEffects.length}{' '}
                {isAr ? 'تأثيرات نشطة' : 'active effects'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setPreviewKey((k) => k + 1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-surface)] cursor-pointer shrink-0"
              title={isAr ? 'إعادة تشغيل الانتقال' : 'Replay transition'}
            >
              <Play size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Compatibility Warnings Banner */}
      {compatibilityWarnings.length > 0 && (
        <div className="rounded-[var(--cmd-radius)] border border-amber-500/40 bg-amber-500/10 p-4 space-y-1.5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-amber-600 dark:text-amber-400">
            <AlertTriangle size={14} />
            <span>{isAr ? 'تنبيهات التوافق والأداء' : 'Effect Compatibility Advisories'}</span>
          </div>
          {compatibilityWarnings.map((w, idx) => (
            <p key={idx} className="text-[var(--cmd-muted)]">
              • {isAr ? w.ar : w.en}
            </p>
          ))}
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-2 text-xs">
        {(
          [
            { id: 'ambient', en: 'Ambient Engines (20)', ar: 'الخلفيات الحركية (٢٠)' },
            { id: 'transitions', en: 'Transitions (16)', ar: 'الانتقالات (١٦)' },
            { id: 'effects', en: 'Interactive Effects (15)', ar: 'التأثيرات التفاعلية (١٥)' },
            { id: 'composer', en: 'Animation Composer', ar: 'مؤلف الطبقات' },
            { id: 'timeline', en: 'Motion Timeline', ar: 'الخط الزمني' },
            { id: 'profiles', en: 'Saved Profiles & Physics', ar: 'الملفات والفيزياء' },
          ] as Array<{ id: StudioSubTab; en: string; ar: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`rounded-lg px-3.5 py-2 font-semibold cursor-pointer transition-colors ${
              subTab === tab.id
                ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                : 'text-[var(--cmd-text)] hover:bg-[var(--cmd-bg)]'
            }`}
          >
            {isAr ? tab.ar : tab.en}
          </button>
        ))}
      </div>

      {/* SUBTAB 1: 20 Ambient Engines */}
      {subTab === 'ambient' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {AMBIENT_ENGINES_20.map((preset) => {
            const active = draft.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectAmbient(preset.id)}
                className={`text-start rounded-[var(--cmd-radius)] border p-3.5 transition-all cursor-pointer space-y-2 ${
                  active
                    ? 'border-[var(--cmd-primary)] bg-[var(--cmd-surface)] ring-1 ring-[var(--cmd-primary)]'
                    : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)]/80 hover:border-[var(--cmd-accent)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {preset.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="h-2.5 w-2.5 rounded-full border border-black/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[10px] uppercase text-[var(--cmd-muted)]">
                    {preset.costTier}
                  </span>
                </div>
                <strong className="block font-semibold text-xs">
                  {isAr ? preset.nameAr : preset.nameEn}
                </strong>
                <p className="text-[11px] text-[var(--cmd-muted)] leading-relaxed line-clamp-2">
                  {isAr ? preset.descAr : preset.descEn}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* SUBTAB 2: 16 Interface Transitions */}
      {subTab === 'transitions' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {INTERFACE_TRANSITIONS_16.map((tr) => {
            const active = motionExtreme.transitionId === tr.id;
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => {
                  onUpdateMotionExtreme(
                    { ...motionExtreme, transitionId: tr.id },
                    isAr ? `تعيين انتقال الواجهة: ${tr.nameAr}` : `Set transition: ${tr.nameEn}`
                  );
                  setPreviewKey((k) => k + 1);
                }}
                className={`text-start rounded-[var(--cmd-radius)] border p-4 space-y-1.5 cursor-pointer ${
                  active
                    ? 'border-[var(--cmd-primary)] bg-[var(--cmd-surface)] ring-1 ring-[var(--cmd-primary)]'
                    : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)]/80 hover:border-[var(--cmd-accent)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <strong className="font-semibold">{isAr ? tr.nameAr : tr.nameEn}</strong>
                  {active && <Check size={14} className="text-[var(--cmd-primary)]" />}
                </div>
                <span dir="ltr" className="block font-mono text-[10px] text-[var(--cmd-muted)]">
                  {tr.defaultDurationMs}ms · {tr.cssClass}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* SUBTAB 3: 15 Interactive Effects */}
      {subTab === 'effects' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {INTERACTIVE_EFFECTS_15.map((eff) => {
            const enabled = motionExtreme.interactiveEffects.includes(eff.id);
            return (
              <button
                key={eff.id}
                type="button"
                onClick={() => handleToggleEffect(eff.id)}
                className={`text-start rounded-[var(--cmd-radius)] border p-4 space-y-1.5 cursor-pointer ${
                  enabled
                    ? 'border-[var(--cmd-primary)] bg-[var(--cmd-surface)] ring-1 ring-[var(--cmd-primary)]'
                    : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)]/80 hover:border-[var(--cmd-accent)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="font-semibold">{isAr ? eff.nameAr : eff.nameEn}</strong>
                  <span
                    className={`font-mono text-[10px] uppercase ${
                      enabled ? 'text-[var(--cmd-primary)] font-bold' : 'text-[var(--cmd-muted)]'
                    }`}
                  >
                    {enabled ? (isAr ? 'مفعل' : 'ON') : 'OFF'} · {eff.gpuCost}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--cmd-muted)] leading-relaxed">
                  {isAr ? eff.descAr : eff.descEn}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* SUBTAB 4: Animation Layer Composer */}
      {subTab === 'composer' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 text-xs">
          <div className="lg:col-span-2 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cmd-border)] pb-3">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <Layers size={15} className="text-[var(--cmd-primary)]" />
                <span>{isAr ? 'مؤلف طبقات الحركة القابلة للترتيب' : 'Composable Animation Layers Stack'}</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  const nextLayer: AnimationLayer = {
                    id: `layer-${Date.now().toString(36)}`,
                    name: isAr ? 'طبقة مخصصة' : 'Custom Effect Layer',
                    kind: 'card_interaction',
                    effectKey: 'highlight_sweep',
                    enabled: true,
                    intensity: 60,
                    speed: 1.0,
                    durationMs: 260,
                    delayMs: 0,
                    direction: 'normal',
                    opacity: 85,
                    density: 50,
                    color: accentHex,
                    trigger: 'hover',
                    loop: false,
                    blendMode: 'normal',
                  };
                  onUpdateMotionExtreme({
                    ...motionExtreme,
                    layers: [...motionExtreme.layers, nextLayer].slice(0, 16),
                  });
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--cmd-primary)] px-3 py-1.5 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
              >
                <Plus size={12} />
                <span>{isAr ? 'إضافة طبقة' : 'Add Layer'}</span>
              </button>
            </div>

            <div className="space-y-3">
              {motionExtreme.layers.map((layer, idx) => (
                <div
                  key={layer.id}
                  className={`rounded-xl border p-3.5 space-y-3 ${
                    layer.enabled
                      ? 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60'
                      : 'border-[var(--cmd-border)]/50 bg-[var(--cmd-bg)]/20 opacity-65'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={layer.enabled}
                        onChange={(e) => {
                          const copy = motionExtreme.layers.map((l, i) =>
                            i === idx ? { ...l, enabled: e.target.checked } : l
                          );
                          onUpdateMotionExtreme({ ...motionExtreme, layers: copy });
                        }}
                        className="h-4 w-4 accent-[var(--cmd-primary)] cursor-pointer"
                      />
                      <input
                        type="text"
                        value={layer.name}
                        onChange={(e) => {
                          const copy = motionExtreme.layers.map((l, i) =>
                            i === idx ? { ...l, name: e.target.value } : l
                          );
                          onUpdateMotionExtreme({ ...motionExtreme, layers: copy });
                        }}
                        className="font-semibold bg-transparent border-b border-transparent focus:border-[var(--cmd-accent)] outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveLayer(idx, -1)}
                        className="h-7 w-7 inline-flex items-center justify-center rounded border border-[var(--cmd-border)] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === motionExtreme.layers.length - 1}
                        onClick={() => handleMoveLayer(idx, 1)}
                        className="h-7 w-7 inline-flex items-center justify-center rounded border border-[var(--cmd-border)] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicateLayer(layer)}
                        className="h-7 w-7 inline-flex items-center justify-center rounded border border-[var(--cmd-border)] cursor-pointer"
                      >
                        <Copy size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateMotionExtreme({
                            ...motionExtreme,
                            layers: motionExtreme.layers.filter((l) => l.id !== layer.id),
                          })
                        }
                        className="h-7 w-7 inline-flex items-center justify-center rounded border border-[var(--cmd-border)] text-red-500 cursor-pointer"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    <label className="space-y-1">
                      <span className="text-[var(--cmd-muted)]">{isAr ? 'القوة' : 'Intensity'} ({layer.intensity}%)</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={layer.intensity}
                        onChange={(e) => {
                          const copy = motionExtreme.layers.map((l, i) =>
                            i === idx ? { ...l, intensity: Number(e.target.value) } : l
                          );
                          onUpdateMotionExtreme({ ...motionExtreme, layers: copy });
                        }}
                        className="w-full accent-[var(--cmd-primary)]"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[var(--cmd-muted)]">{isAr ? 'الشفافية' : 'Opacity'} ({layer.opacity}%)</span>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        value={layer.opacity}
                        onChange={(e) => {
                          const copy = motionExtreme.layers.map((l, i) =>
                            i === idx ? { ...l, opacity: Number(e.target.value) } : l
                          );
                          onUpdateMotionExtreme({ ...motionExtreme, layers: copy });
                        }}
                        className="w-full accent-[var(--cmd-primary)]"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[var(--cmd-muted)]">{isAr ? 'المُشغّل' : 'Trigger'}</span>
                      <select
                        value={layer.trigger}
                        onChange={(e) => {
                          const copy = motionExtreme.layers.map((l, i) =>
                            i === idx ? { ...l, trigger: e.target.value as LayerTrigger } : l
                          );
                          onUpdateMotionExtreme({ ...motionExtreme, layers: copy });
                        }}
                        className="w-full rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-1.5 py-1"
                      >
                        <option value="always">Always</option>
                        <option value="hover">Hover</option>
                        <option value="click">Click</option>
                        <option value="entrance">Entrance</option>
                        <option value="focus">Focus</option>
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="text-[var(--cmd-muted)]">{isAr ? 'الدمج' : 'Blend'}</span>
                      <select
                        value={layer.blendMode}
                        onChange={(e) => {
                          const copy = motionExtreme.layers.map((l, i) =>
                            i === idx ? { ...l, blendMode: e.target.value as LayerBlendMode } : l
                          );
                          onUpdateMotionExtreme({ ...motionExtreme, layers: copy });
                        }}
                        className="w-full rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-1.5 py-1"
                      >
                        <option value="normal">Normal</option>
                        <option value="screen">Screen</option>
                        <option value="overlay">Overlay</option>
                        <option value="soft-light">Soft Light</option>
                      </select>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Saved Compositions Manager */}
          <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
            <h3 className="font-semibold text-sm border-b border-[var(--cmd-border)] pb-2.5">
              {isAr ? 'تركيبات الطبقات المحفوظة' : 'Saved Compositions'}
            </h3>
            <form onSubmit={handleSaveComposition} className="flex gap-2">
              <input
                type="text"
                value={newCompositionName}
                onChange={(e) => setNewCompositionName(e.target.value)}
                maxLength={40}
                placeholder={isAr ? 'اسم التركيبة...' : 'Composition name...'}
                className="flex-1 min-h-[34px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              />
              <button
                type="submit"
                disabled={!newCompositionName.trim()}
                className="rounded-lg bg-[var(--cmd-primary)] px-3 font-semibold text-[var(--cmd-on-primary)] disabled:opacity-50 cursor-pointer"
              >
                {isAr ? 'حفظ' : 'Save'}
              </button>
            </form>

            {motionExtreme.savedCompositions.length === 0 ? (
              <p className="text-[var(--cmd-muted)]">
                {isAr ? 'لا توجد تركيبات محفوظة بعد.' : 'No saved compositions yet.'}
              </p>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {motionExtreme.savedCompositions.map((comp) => (
                  <div
                    key={comp.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50 p-2.5"
                  >
                    <div className="min-w-0">
                      <strong className="block truncate">{comp.name}</strong>
                      <span className="text-[10px] text-[var(--cmd-muted)]">
                        {comp.ambientId} · {comp.layers.length} layers
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateMotionExtreme(
                            {
                              ...motionExtreme,
                              ambientId: comp.ambientId,
                              transitionId: comp.transitionId,
                              interactiveEffects: [...comp.interactiveEffects],
                              layers: comp.layers.map((l) => ({ ...l })),
                            },
                            `Applied composition ${comp.name}`
                          );
                          handleSelectAmbient(comp.ambientId);
                        }}
                        className="rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2 py-1 font-semibold cursor-pointer"
                      >
                        {isAr ? 'تطبيق' : 'Apply'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateMotionExtreme({
                            ...motionExtreme,
                            savedCompositions: motionExtreme.savedCompositions.filter(
                              (c) => c.id !== comp.id
                            ),
                          })
                        }
                        className="h-7 w-7 inline-flex items-center justify-center rounded border border-[var(--cmd-border)] text-red-500 cursor-pointer"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 5: Motion Timeline Editor */}
      {subTab === 'timeline' && (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cmd-border)] pb-3">
            <div>
              <h3 className="font-semibold text-sm">
                {isAr ? 'محرر الخط الزمني للحركة' : 'Interactive Motion Timeline Editor'}
              </h3>
              <p className="text-[11px] text-[var(--cmd-muted)]">
                {isAr
                  ? 'بدّل بين الوضع البسيط والوضع المتقدم لضبط التوقيت، التدرج، والمنحنيات.'
                  : 'Switch between Simple and Advanced precision modes for timing, stagger, and easing.'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateMotionExtreme({
                    ...motionExtreme,
                    timelineEditorMode:
                      motionExtreme.timelineEditorMode === 'simple' ? 'advanced' : 'simple',
                  })
                }
                className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 py-1.5 font-semibold cursor-pointer"
              >
                {motionExtreme.timelineEditorMode === 'simple'
                  ? isAr
                    ? 'تبديل للوضع المتقدم'
                    : 'Switch to Advanced'
                  : isAr
                  ? 'تبديل للوضع البسيط'
                  : 'Switch to Simple'}
              </button>

              <button
                type="button"
                onClick={() => setTimelinePlaying((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-3 py-1.5 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
              >
                {timelinePlaying ? <Pause size={13} /> : <Play size={13} />}
                <span>{timelinePlaying ? (isAr ? 'إيقاف' : 'Pause') : isAr ? 'معاينة' : 'Play'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {motionExtreme.timelineTracks.map((tr, idx) => (
              <div
                key={tr.track}
                className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50 p-3 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 font-semibold uppercase tracking-wide cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tr.enabled}
                      onChange={(e) => updateTrack(idx, { enabled: e.target.checked })}
                      className="accent-[var(--cmd-primary)]"
                    />
                    <span>{tr.track.replace('_', ' ')}</span>
                  </label>

                  {/* Timeline Scrub Visual Bar */}
                  <div className="flex-1 max-w-md h-2 rounded-full bg-[var(--cmd-surface)] border border-[var(--cmd-border)] overflow-hidden relative mx-2">
                    <div
                      className="h-full bg-[var(--cmd-primary)] rounded-full transition-all"
                      style={{
                        marginInlineStart: `${Math.min(40, (tr.delayMs / 800) * 100)}%`,
                        width: `${Math.min(85, Math.max(12, (tr.durationMs / 1500) * 100))}%`,
                        opacity: tr.enabled ? (timelinePlaying ? 0.95 : 0.75) : 0.25,
                      }}
                    />
                  </div>

                  <span className="font-mono text-[11px] text-[var(--cmd-muted)] tabular-nums">
                    {tr.durationMs}ms · +{tr.delayMs}ms
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
                  <label className="space-y-1">
                    <span className="text-[var(--cmd-muted)]">{isAr ? 'المدة' : 'Duration'} ({tr.durationMs}ms)</span>
                    <input
                      type="range"
                      min={80}
                      max={1500}
                      step={20}
                      value={tr.durationMs}
                      onChange={(e) => updateTrack(idx, { durationMs: Number(e.target.value) })}
                      className="w-full accent-[var(--cmd-primary)]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[var(--cmd-muted)]">{isAr ? 'التأخير' : 'Delay'} ({tr.delayMs}ms)</span>
                    <input
                      type="range"
                      min={0}
                      max={600}
                      step={20}
                      value={tr.delayMs}
                      onChange={(e) => updateTrack(idx, { delayMs: Number(e.target.value) })}
                      className="w-full accent-[var(--cmd-primary)]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[var(--cmd-muted)]">{isAr ? 'الاتجاه' : 'Direction'}</span>
                    <select
                      value={tr.direction}
                      onChange={(e) =>
                        updateTrack(idx, {
                          direction: e.target.value as MotionTimelineTrackConfig['direction'],
                        })
                      }
                      className="w-full rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2 py-1"
                    >
                      <option value="up">Up</option>
                      <option value="down">Down</option>
                      <option value="left">Left</option>
                      <option value="right">Right</option>
                      <option value="center">Center</option>
                    </select>
                  </label>

                  {motionExtreme.timelineEditorMode === 'advanced' && (
                    <label className="space-y-1">
                      <span className="text-[var(--cmd-muted)]">{isAr ? 'منحنى التسارع' : 'Easing'}</span>
                      <select
                        value={tr.easing}
                        onChange={(e) => updateTrack(idx, { easing: e.target.value })}
                        className="w-full rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2 py-1 font-mono"
                      >
                        <option value="cubic-bezier(0.16, 1, 0.3, 1)">Expo Out</option>
                        <option value="cubic-bezier(0.22, 1, 0.36, 1)">Quint Out</option>
                        <option value="ease-out">Ease Out</option>
                        <option value="ease-in-out">Ease In Out</option>
                        <option value="linear">Linear</option>
                      </select>
                    </label>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 6: Physics Sliders & Custom Profiles */}
      {subTab === 'profiles' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 text-xs">
          <div className="lg:col-span-2 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-[var(--cmd-border)] pb-3">
              <Sliders size={15} className="text-[var(--cmd-primary)]" />
              <h3 className="font-semibold text-sm">
                {isAr ? 'الضبط الدقيق للفيزياء' : 'Precision Physics & Density Controls'}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { key: 'intensity' as const, en: 'Overall Intensity', ar: 'قوة الحركة', min: 0, max: 100, step: 2, suffix: '%' },
                { key: 'speed' as const, en: 'Speed Multiplier', ar: 'معامل السرعة', min: 0.3, max: 2.0, step: 0.05, suffix: 'x' },
                { key: 'backgroundMovement' as const, en: 'Background Drift', ar: 'انسياب الخلفية', min: 0, max: 100, step: 2, suffix: '%' },
                { key: 'particleDensity' as const, en: 'Particle Density', ar: 'كثافة الجسيمات', min: 0, max: 100, step: 5, suffix: '%' },
                { key: 'glowIntensity' as const, en: 'Glow Intensity', ar: 'شدة التوهج', min: 0, max: 100, step: 5, suffix: '%' },
                { key: 'parallaxStrength' as const, en: 'Parallax Depth', ar: 'قوة المنظور', min: 0, max: 100, step: 5, suffix: '%' },
                { key: 'transitionDurationMs' as const, en: 'Transition Duration', ar: 'مدة الانتقال', min: 80, max: 600, step: 20, suffix: 'ms' },
              ].map((item) => (
                <label key={item.key} className="space-y-1.5">
                  <div className="flex justify-between font-medium">
                    <span>{isAr ? item.ar : item.en}</span>
                    <span dir="ltr" className="font-mono text-[11px] text-[var(--cmd-muted)] tabular-nums">
                      {draft[item.key]}
                      {item.suffix}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={item.min}
                    max={item.max}
                    step={item.step}
                    value={draft[item.key]}
                    onChange={(e) => setDraft({ ...draft, [item.key]: Number(e.target.value) })}
                    className="w-full accent-[var(--cmd-primary)] cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
            <h3 className="font-semibold text-sm border-b border-[var(--cmd-border)] pb-3">
              {isAr ? 'ملفات الحركة المحفوظة' : 'Saved Motion Profiles'}
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newProfileName.trim()) return;
                onSaveCustomProfile(newProfileName.trim(), draft);
                setNewProfileName('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                maxLength={40}
                placeholder={isAr ? 'اسم الملف...' : 'Profile name...'}
                className="flex-1 min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              />
              <button
                type="submit"
                disabled={!newProfileName.trim()}
                className="rounded-lg bg-[var(--cmd-primary)] px-3 font-semibold text-[var(--cmd-on-primary)] disabled:opacity-50 cursor-pointer"
              >
                {isAr ? 'حفظ' : 'Save'}
              </button>
            </form>

            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {customProfiles.map((prof) => (
                <div
                  key={prof.id}
                  className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60 p-3 space-y-1.5"
                >
                  {renamingId === prof.id ? (
                    <div className="flex gap-1.5">
                      <input
                        value={renameText}
                        onChange={(e) => setRenameText(e.target.value)}
                        className="flex-1 rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2 py-1"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (renameText.trim()) onRenameCustomProfile(prof.id, renameText.trim());
                          setRenamingId(null);
                        }}
                        className="rounded bg-[var(--cmd-primary)] px-2 text-[var(--cmd-on-primary)] cursor-pointer"
                      >
                        <Save size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <strong className="block truncate">{prof.name}</strong>
                        <span className="text-[11px] text-[var(--cmd-muted)]">
                          {prof.config.presetId} · {prof.config.intensity}%
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setDraft(prof.config);
                            onApplyMotion(prof.config, `Loaded profile ${prof.name}`);
                          }}
                          className="rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2 py-1 font-semibold cursor-pointer"
                        >
                          {isAr ? 'تطبيق' : 'Apply'}
                        </button>
                        {!prof.isBuiltInStarter && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setRenamingId(prof.id);
                                setRenameText(prof.name);
                              }}
                              className="h-7 w-7 inline-flex items-center justify-center rounded border border-[var(--cmd-border)] cursor-pointer"
                            >
                              <Edit3 size={11} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteCustomProfile(prof.id)}
                              className="h-7 w-7 inline-flex items-center justify-center rounded border border-[var(--cmd-border)] text-red-500 cursor-pointer"
                            >
                              <Trash2 size={11} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
