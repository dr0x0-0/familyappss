import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Palette,
  Sparkles,
  Play,
  Bookmark,
  X,
  Shuffle,
  RotateCcw,
  Sun,
  Moon,
  Copy,
  Check,
  Trash2,
  Sliders,
  Upload,
  LayoutDashboard,
  Send,
} from 'lucide-react';
import type { Language } from '../types/ecosystem';
import { formatCloudError } from '../services/firestoreService';
import type {
  EntranceStyle,
  MotionConfig,
  MotionIntensity,
  SavedStudioProfile,
  StudioThemePreset,
  SurfaceStyleConfig,
  ThemePaletteTokens,
} from '../types/studio';
import { getCopy } from '../data/translations';
import {
  MOTION_PRESETS,
  THEME_PRESETS,
  formatCssVariablesExport,
  generateHarmoniousPalette,
  getContrastRatio,
  normalizeHex,
  parseImportedProfileJson,
} from '../utils/studioTheme';
import { KineticBlock } from './KineticBlock';

interface ThemeMotionStudioProps {
  lang: Language;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  sanctuaryMode: boolean;
  onSetSanctuaryMode: (dark: boolean) => void;
  palette: ThemePaletteTokens;
  onChangePalette: (palette: ThemePaletteTokens) => void;
  surface: SurfaceStyleConfig;
  onChangeSurface: (surface: SurfaceStyleConfig) => void;
  motionConfig: MotionConfig;
  onChangeMotion: (motion: MotionConfig) => void;
  derivedVars: Record<string, string>;
  savedProfiles: SavedStudioProfile[];
  onSaveProfile: (name: string) => void;
  onApplyProfile: (profile: SavedStudioProfile) => void;
  onDeleteProfile: (id: string) => void;
  onApplyPreset: (preset: StudioThemePreset) => void;
  onReplayAnimations: () => void;
  onResetAll: () => void;
  reducedMotion: boolean;
  isOwner: boolean;
  publishingToSite?: boolean;
  onPublishToVisitors?: () => Promise<void>;
  onOpenOwnerConsole?: () => void;
}

type StudioTab = 'colors' | 'motion' | 'playground' | 'profiles';

const COLOR_TOKEN_KEYS: Array<keyof ThemePaletteTokens> = [
  'bg',
  'bgAlt',
  'surface',
  'surfaceElevated',
  'primary',
  'accent',
  'text',
  'footerBg',
];

const MOTION_INTENSITY_LIST: MotionIntensity[] = ['calm', 'balanced', 'high', 'kinetic'];
const ENTRANCE_STYLE_LIST: EntranceStyle[] = ['rise', 'spring', 'flip3d', 'glide', 'blur'];

export const ThemeMotionStudio: React.FC<ThemeMotionStudioProps> = ({
  lang,
  isOpen,
  onOpenChange,
  sanctuaryMode,
  onSetSanctuaryMode,
  palette,
  onChangePalette,
  surface,
  onChangeSurface,
  motionConfig,
  onChangeMotion,
  derivedVars,
  savedProfiles,
  onSaveProfile,
  onApplyProfile,
  onDeleteProfile,
  onApplyPreset,
  onReplayAnimations,
  onResetAll,
  reducedMotion,
  isOwner,
  publishingToSite = false,
  onPublishToVisitors,
  onOpenOwnerConsole,
}) => {
  const t = getCopy(lang);
  const sp = t.studioPanel;
  const isRtl = lang === 'ar';

  const [activeTab, setActiveTab] = useState<StudioTab>('colors');
  const [profileName, setProfileName] = useState('');
  const [copiedFlag, setCopiedFlag] = useState<'css' | 'json' | null>(null);
  const [importText, setImportText] = useState('');
  const [importFeedback, setImportFeedback] = useState<'ok' | 'err' | null>(null);
  const [playgroundBurstKey, setPlaygroundBurstKey] = useState(0);
  const [publishedToast, setPublishedToast] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onOpenChange]);

  const bgTextRatio = getContrastRatio(
    derivedVars['--fa-bg'] || palette.bg,
    derivedVars['--fa-text'] || palette.text
  );
  const primaryTextRatio = getContrastRatio(
    derivedVars['--fa-primary'] || palette.primary,
    derivedVars['--fa-on-primary'] || '#FFFFFF'
  );

  const handleTokenHexChange = (key: keyof ThemePaletteTokens, value: string) => {
    const trimmed = value.trim();
    if (/^#?[0-9a-fA-F]{6}$/.test(trimmed)) {
      onChangePalette({
        ...palette,
        [key]: normalizeHex(trimmed, palette[key]),
      });
    } else {
      onChangePalette({
        ...palette,
        [key]: value,
      });
    }
  };

  const handleCopy = async (kind: 'css' | 'json') => {
    const content =
      kind === 'css'
        ? formatCssVariablesExport(derivedVars)
        : JSON.stringify(
            {
              isDark: sanctuaryMode,
              palette,
              surface,
              motion: motionConfig,
            },
            null,
            2
          );
    try {
      await navigator.clipboard.writeText(content);
      setCopiedFlag(kind);
      window.setTimeout(() => setCopiedFlag(null), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleImport = () => {
    const parsed = parseImportedProfileJson(importText);
    if (!parsed.valid || !parsed.palette) {
      setImportFeedback('err');
      return;
    }
    if (typeof parsed.isDark === 'boolean') onSetSanctuaryMode(parsed.isDark);
    onChangePalette(parsed.palette);
    if (parsed.surface) onChangeSurface(parsed.surface);
    if (parsed.motion) onChangeMotion(parsed.motion);
    setImportFeedback('ok');
    setImportText('');
    onReplayAnimations();
    window.setTimeout(() => setImportFeedback(null), 2200);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = profileName.trim();
    if (!cleaned) return;
    onSaveProfile(cleaned);
    setProfileName('');
  };

  if (!isOwner) return null;

  const handlePublish = async () => {
    if (!onPublishToVisitors) return;
    setPublishError(null);
    try {
      await onPublishToVisitors();
      setPublishedToast(true);
      window.setTimeout(() => setPublishedToast(false), 2400);
    } catch (err) {
      setPublishError(formatCloudError(err, isRtl));
    }
  };

  return (
    <>
      {/* Exclusive Owner Quick-Launch Dock (Hidden from public visitors) */}
      {!isOpen && (
        <div className="fixed bottom-5 end-5 z-40 flex items-center gap-2">
          {onOpenOwnerConsole && (
            <motion.button
              type="button"
              data-testid="owner-console-dock-btn"
              onClick={onOpenOwnerConsole}
              whileHover={reducedMotion ? undefined : { scale: 1.04, y: -2 }}
              whileTap={reducedMotion ? undefined : { scale: 0.96 }}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] px-3.5 text-xs font-semibold text-[var(--fa-text)] shadow-lg cursor-pointer transition-colors"
            >
              <LayoutDashboard size={15} aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">
                {isRtl ? 'لوحة المالك' : 'Owner Console'}
              </span>
            </motion.button>
          )}
          <motion.button
            type="button"
            data-testid="open-studio-btn"
            onClick={() => onOpenChange(true)}
            whileHover={reducedMotion ? undefined : { scale: 1.05, y: -2 }}
            whileTap={reducedMotion ? undefined : { scale: 0.95 }}
            aria-label={sp.fabLabel}
            title={sp.fabLabel}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--fa-border-strong)] bg-[var(--fa-primary)] px-3.5 text-xs font-semibold text-[var(--fa-on-primary)] shadow-lg cursor-pointer transition-colors"
          >
            <Palette size={16} aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">{isRtl ? 'الألوان والحركة' : 'Studio'}</span>
          </motion.button>
        </div>
      )}

      {/* Slide-Over Live Customization Studio Drawer */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 pointer-events-none flex justify-end">
            {/* Subtle click-to-dismiss scrim keeping the live site clearly visible */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => onOpenChange(false)}
              className="pointer-events-auto fixed inset-0 bg-black/25"
              aria-hidden="true"
            />

            <motion.aside
              data-testid="studio-drawer"
              role="dialog"
              aria-modal="true"
              aria-label={sp.title}
              initial={reducedMotion ? { opacity: 0 } : { x: isRtl ? -420 : 420, opacity: 0.8 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { x: isRtl ? -420 : 420, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="pointer-events-auto relative z-10 flex h-full w-full max-w-[430px] flex-col border-s border-[var(--fa-border)] bg-[var(--fa-surface)] text-[var(--fa-text)] shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-3 border-b border-[var(--fa-border)] bg-[var(--fa-bg)] px-5 py-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Sliders size={16} className="text-[var(--fa-accent)] shrink-0" aria-hidden="true" />
                    <h2 className="font-display text-lg font-semibold leading-tight">
                      {sp.title}
                    </h2>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                    {sp.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="close-studio-btn"
                  onClick={() => onOpenChange(false)}
                  aria-label={sp.close}
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer shrink-0"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              {/* Studio Navigation Tabs */}
              <div
                role="tablist"
                aria-label={sp.title}
                className="grid grid-cols-4 gap-1 border-b border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/55 p-1.5"
              >
                {(
                  [
                    { id: 'colors', label: sp.tabs.colors, icon: Palette },
                    { id: 'motion', label: sp.tabs.motion, icon: Sparkles },
                    { id: 'playground', label: sp.tabs.playground, icon: Play },
                    { id: 'profiles', label: sp.tabs.profiles, icon: Bookmark },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex min-h-[38px] flex-col items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)] shadow-xs'
                          : 'text-[var(--fa-text)] opacity-78 hover:opacity-100 hover:bg-[var(--fa-surface)]'
                      }`}
                    >
                      <Icon size={14} aria-hidden="true" />
                      <span className="truncate max-w-full">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Scrollable Studio Body */}
              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
                {/* TAB 1: COLORS & PALETTES */}
                {activeTab === 'colors' && (
                  <div className="space-y-6">
                    {/* Day / Night Polarity + Randomizer */}
                    <div className="space-y-2.5">
                      <span className="block text-xs font-semibold text-[var(--fa-muted)]">
                        {sp.colorsTab.polarityLabel}
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onSetSanctuaryMode(false)}
                          aria-pressed={!sanctuaryMode}
                          className={`flex min-h-[40px] items-center justify-center gap-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                            !sanctuaryMode
                              ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                              : 'border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)]'
                          }`}
                        >
                          <Sun size={14} aria-hidden="true" />
                          <span>{sp.colorsTab.dayMode}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSetSanctuaryMode(true)}
                          aria-pressed={sanctuaryMode}
                          className={`flex min-h-[40px] items-center justify-center gap-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                            sanctuaryMode
                              ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                              : 'border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)]'
                          }`}
                        >
                          <Moon size={14} aria-hidden="true" />
                          <span>{sp.colorsTab.nightMode}</span>
                        </button>
                      </div>
                    </div>

                    {/* Curated 8 Presets */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--fa-muted)]">
                          {sp.colorsTab.presetsLabel}
                        </span>
                        <button
                          type="button"
                          data-testid="randomize-palette-btn"
                          onClick={() => onChangePalette(generateHarmoniousPalette(sanctuaryMode))}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--fa-border-strong)] bg-[var(--fa-bg-alt)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer"
                        >
                          <Shuffle size={12} aria-hidden="true" />
                          <span>{sp.colorsTab.randomizeBtn}</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {THEME_PRESETS.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            data-testid={`preset-${preset.id}`}
                            onClick={() => onApplyPreset(preset)}
                            className="flex items-center justify-between gap-2 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-2.5 text-start text-xs font-medium hover:border-[var(--fa-accent)] cursor-pointer transition-colors"
                          >
                            <span className="truncate">{preset.name[lang]}</span>
                            <span className="flex items-center -space-x-1 rtl:space-x-reverse shrink-0" aria-hidden="true">
                              <span
                                className="h-4 w-4 rounded-full border border-black/15"
                                style={{ backgroundColor: preset.palette.bg }}
                              />
                              <span
                                className="h-4 w-4 rounded-full border border-black/15"
                                style={{ backgroundColor: preset.palette.primary }}
                              />
                              <span
                                className="h-4 w-4 rounded-full border border-black/15"
                                style={{ backgroundColor: preset.palette.accent }}
                              />
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 8 Direct Color Pickers + Hex Inputs */}
                    <div className="space-y-3">
                      <span className="block text-xs font-semibold text-[var(--fa-muted)]">
                        {sp.colorsTab.tokensLabel}
                      </span>
                      <div className="grid grid-cols-2 gap-2.5">
                        {COLOR_TOKEN_KEYS.map((key) => {
                          const val = palette[key];
                          const safeHex = /^#[0-9a-fA-F]{6}$/.test(val) ? val : '#174D38';
                          return (
                            <div
                              key={key}
                              className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-2.5 space-y-1.5"
                            >
                              <label
                                htmlFor={`studio-color-${key}`}
                                className="block text-[11px] font-medium text-[var(--fa-muted)] truncate"
                              >
                                {sp.colorsTab.tokens[key]}
                              </label>
                              <div className="flex items-center gap-2">
                                <input
                                  id={`studio-color-${key}`}
                                  type="color"
                                  value={safeHex}
                                  onChange={(e) => handleTokenHexChange(key, e.target.value)}
                                  className="h-8 w-8 shrink-0 cursor-pointer rounded border border-[var(--fa-border)] bg-transparent p-0"
                                />
                                <input
                                  type="text"
                                  dir="ltr"
                                  data-testid={`hex-input-${key}`}
                                  aria-label={`${sp.colorsTab.tokens[key]} hex`}
                                  value={val}
                                  maxLength={7}
                                  onChange={(e) => handleTokenHexChange(key, e.target.value)}
                                  className="min-w-0 flex-1 rounded-md border border-[var(--fa-border)] bg-[var(--fa-surface)] px-2 py-1 text-left font-mono text-[11px] uppercase text-[var(--fa-text)]"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Live Contrast Readout */}
                    <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3.5 space-y-2">
                      <span className="block text-xs font-semibold">
                        {sp.colorsTab.contrastLabel}
                      </span>
                      <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                        <div className="rounded-lg bg-[var(--fa-surface)] p-2 border border-[var(--fa-border)]">
                          <span className="block text-[10px] text-[var(--fa-muted)]">
                            {sp.colorsTab.contrastBgText}
                          </span>
                          <strong>
                            {bgTextRatio}:1 ({bgTextRatio >= 7 ? 'AAA' : bgTextRatio >= 4.5 ? 'AA' : 'Auto'})
                          </strong>
                        </div>
                        <div className="rounded-lg bg-[var(--fa-surface)] p-2 border border-[var(--fa-border)]">
                          <span className="block text-[10px] text-[var(--fa-muted)]">
                            {sp.colorsTab.contrastBtn}
                          </span>
                          <strong>
                            {primaryTextRatio}:1 ({primaryTextRatio >= 7 ? 'AAA' : 'AA'})
                          </strong>
                        </div>
                      </div>
                    </div>

                    {/* Geometry & Glass Surface Controls */}
                    <div className="space-y-3 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-4">
                      <span className="block text-xs font-semibold">
                        {sp.colorsTab.surfaceLabel}
                      </span>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs tabular-nums">
                          <label htmlFor="radius-slider">{sp.colorsTab.radiusLabel}</label>
                          <span>{surface.radiusPx}px</span>
                        </div>
                        <input
                          id="radius-slider"
                          type="range"
                          min={6}
                          max={28}
                          value={surface.radiusPx}
                          onChange={(e) =>
                            onChangeSurface({ ...surface, radiusPx: Number(e.target.value) })
                          }
                          className="w-full accent-[var(--fa-primary)]"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs tabular-nums">
                          <label htmlFor="border-slider">{sp.colorsTab.borderLabel}</label>
                          <span>{Math.round(surface.borderAlpha * 100)}%</span>
                        </div>
                        <input
                          id="border-slider"
                          type="range"
                          min={8}
                          max={40}
                          value={Math.round(surface.borderAlpha * 100)}
                          onChange={(e) =>
                            onChangeSurface({
                              ...surface,
                              borderAlpha: Number(e.target.value) / 100,
                            })
                          }
                          className="w-full accent-[var(--fa-primary)]"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs tabular-nums">
                          <label htmlFor="blur-slider">{sp.colorsTab.blurLabel}</label>
                          <span>{surface.blurPx}px</span>
                        </div>
                        <input
                          id="blur-slider"
                          type="range"
                          min={0}
                          max={20}
                          value={surface.blurPx}
                          onChange={(e) =>
                            onChangeSurface({ ...surface, blurPx: Number(e.target.value) })
                          }
                          className="w-full accent-[var(--fa-primary)]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: ANIMATION & CHOREOGRAPHY */}
                {activeTab === 'motion' && (
                  <div className="space-y-6">
                    {/* Global Intensity Presets */}
                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[var(--fa-muted)]">
                        {sp.motionTab.intensityLabel}
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {MOTION_INTENSITY_LIST.map((lvl) => {
                          const active = motionConfig.intensity === lvl;
                          return (
                            <button
                              key={lvl}
                              type="button"
                              data-testid={`motion-intensity-${lvl}`}
                              onClick={() => {
                                onChangeMotion(MOTION_PRESETS[lvl]);
                                onReplayAnimations();
                              }}
                              aria-pressed={active}
                              className={`min-h-[40px] rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                                active
                                  ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                                  : 'border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] hover:border-[var(--fa-accent)]'
                              }`}
                            >
                              {sp.motionTab.intensities[lvl]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Entrance Style */}
                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[var(--fa-muted)]">
                        {sp.motionTab.choreographyLabel}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {ENTRANCE_STYLE_LIST.map((styleId) => {
                          const active = motionConfig.entranceStyle === styleId;
                          return (
                            <button
                              key={styleId}
                              type="button"
                              data-testid={`entrance-style-${styleId}`}
                              onClick={() => {
                                onChangeMotion({ ...motionConfig, entranceStyle: styleId });
                                onReplayAnimations();
                              }}
                              aria-pressed={active}
                              className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                                active
                                  ? 'border-[var(--fa-accent)] bg-[var(--fa-accent)] text-[var(--fa-on-accent)]'
                                  : 'border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)]'
                              }`}
                            >
                              {sp.motionTab.choreographies[styleId]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Physics & Speed Sliders */}
                    <div className="space-y-3.5 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-4">
                      <span className="block text-xs font-semibold">
                        {sp.motionTab.physicsLabel}
                      </span>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs tabular-nums">
                          <label htmlFor="speed-slider">{sp.motionTab.speedLabel}</label>
                          <span>{motionConfig.speed.toFixed(2)}x</span>
                        </div>
                        <input
                          id="speed-slider"
                          type="range"
                          min={0.4}
                          max={2.0}
                          step={0.05}
                          value={motionConfig.speed}
                          onChange={(e) =>
                            onChangeMotion({ ...motionConfig, speed: Number(e.target.value) })
                          }
                          className="w-full accent-[var(--fa-primary)]"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs tabular-nums">
                          <label htmlFor="stiffness-slider">{sp.motionTab.stiffnessLabel}</label>
                          <span>{motionConfig.stiffness}</span>
                        </div>
                        <input
                          id="stiffness-slider"
                          type="range"
                          min={100}
                          max={450}
                          step={10}
                          value={motionConfig.stiffness}
                          onChange={(e) =>
                            onChangeMotion({ ...motionConfig, stiffness: Number(e.target.value) })
                          }
                          className="w-full accent-[var(--fa-primary)]"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs tabular-nums">
                          <label htmlFor="damping-slider">{sp.motionTab.dampingLabel}</label>
                          <span>{motionConfig.damping}</span>
                        </div>
                        <input
                          id="damping-slider"
                          type="range"
                          min={10}
                          max={40}
                          step={1}
                          value={motionConfig.damping}
                          onChange={(e) =>
                            onChangeMotion({ ...motionConfig, damping: Number(e.target.value) })
                          }
                          className="w-full accent-[var(--fa-primary)]"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs tabular-nums">
                          <label htmlFor="particles-slider">{sp.motionTab.particlesLabel}</label>
                          <span>{motionConfig.particleCount}</span>
                        </div>
                        <input
                          id="particles-slider"
                          type="range"
                          min={0}
                          max={45}
                          step={1}
                          value={motionConfig.particleCount}
                          onChange={(e) =>
                            onChangeMotion({
                              ...motionConfig,
                              particleCount: Number(e.target.value),
                            })
                          }
                          className="w-full accent-[var(--fa-primary)]"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs tabular-nums">
                          <label htmlFor="parallax-slider">{sp.motionTab.parallaxLabel}</label>
                          <span>{motionConfig.parallaxDepth}px</span>
                        </div>
                        <input
                          id="parallax-slider"
                          type="range"
                          min={0}
                          max={32}
                          step={2}
                          value={motionConfig.parallaxDepth}
                          onChange={(e) =>
                            onChangeMotion({
                              ...motionConfig,
                              parallaxDepth: Number(e.target.value),
                            })
                          }
                          className="w-full accent-[var(--fa-primary)]"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs tabular-nums">
                          <label htmlFor="tilt-slider">{sp.motionTab.tiltLabel}</label>
                          <span>{motionConfig.tiltAngle}°</span>
                        </div>
                        <input
                          id="tilt-slider"
                          type="range"
                          min={0}
                          max={14}
                          step={1}
                          value={motionConfig.tiltAngle}
                          onChange={(e) =>
                            onChangeMotion({ ...motionConfig, tiltAngle: Number(e.target.value) })
                          }
                          className="w-full accent-[var(--fa-primary)]"
                        />
                      </div>
                    </div>

                    {/* Active Motion Channels */}
                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[var(--fa-muted)]">
                        {sp.motionTab.layersLabel}
                      </span>
                      {(
                        [
                          'particlesEnabled',
                          'orbitsEnabled',
                          'tiltEnabled',
                          'emblemMotionEnabled',
                          'progressRibbonEnabled',
                        ] as const
                      ).map((flag) => {
                        const checked = motionConfig[flag];
                        return (
                          <button
                            key={flag}
                            type="button"
                            role="switch"
                            aria-checked={checked}
                            onClick={() =>
                              onChangeMotion({ ...motionConfig, [flag]: !checked })
                            }
                            className="flex min-h-[42px] w-full items-center justify-between gap-3 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3.5 py-2 text-start text-xs font-medium cursor-pointer"
                          >
                            <span>{sp.motionTab.layers[flag]}</span>
                            <span
                              aria-hidden="true"
                              className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                                checked ? 'bg-[var(--fa-primary)]' : 'bg-[var(--fa-border)]'
                              }`}
                            >
                              <span
                                className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                                  checked
                                    ? isRtl
                                      ? '-translate-x-4'
                                      : 'translate-x-4'
                                    : 'translate-x-0'
                                }`}
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      data-testid="replay-motion-btn"
                      onClick={onReplayAnimations}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--fa-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer transition-transform active:scale-95"
                    >
                      <Play size={14} aria-hidden="true" />
                      <span>{sp.motionTab.replayBtn}</span>
                    </button>
                  </div>
                )}

                {/* TAB 3: LIVE MOTION PLAYGROUND */}
                {activeTab === 'playground' && (
                  <div className="space-y-5">
                    <div className="space-y-1.5">
                      <h3 className="font-display text-lg font-semibold">
                        {sp.playgroundTab.heading}
                      </h3>
                      <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                        {sp.playgroundTab.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      data-testid="playground-burst-btn"
                      onClick={() => setPlaygroundBurstKey((k) => k + 1)}
                      className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--fa-accent)] px-4 py-2 text-xs font-semibold text-[var(--fa-on-accent)] cursor-pointer transition-transform active:scale-95"
                    >
                      <Sparkles size={14} aria-hidden="true" />
                      <span>{sp.playgroundTab.burstBtn}</span>
                    </button>

                    <KineticBlock
                      key={`sandbox-${playgroundBurstKey}`}
                      motionConfig={motionConfig}
                      reducedMotion={reducedMotion}
                      replaySeed={playgroundBurstKey}
                      isRtl={isRtl}
                      enableTilt
                      className="border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] p-5 shadow-md"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-[var(--fa-accent)]">
                            {motionConfig.entranceStyle.toUpperCase()} · {motionConfig.speed.toFixed(1)}x
                          </span>
                          <span className="tabular-nums text-[11px] text-[var(--fa-muted)]">
                            {motionConfig.stiffness} / {motionConfig.damping}
                          </span>
                        </div>
                        <h4 className="font-display text-xl font-semibold">
                          {sp.playgroundTab.tiltCardTitle}
                        </h4>
                        <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                          {sp.playgroundTab.tiltCardBody}
                        </p>
                        <div className="grid grid-cols-3 gap-2 pt-2">
                          {[0, 1, 2].map((idx) => (
                            <motion.div
                              key={`${playgroundBurstKey}-${idx}`}
                              initial={{ scale: 0.4, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{
                                type: 'spring',
                                stiffness: motionConfig.stiffness,
                                damping: motionConfig.damping,
                                delay: idx * 0.08,
                              }}
                              className="h-10 rounded-lg border border-[var(--fa-border)]"
                              style={{
                                backgroundColor:
                                  idx === 0
                                    ? 'var(--fa-primary)'
                                    : idx === 1
                                    ? 'var(--fa-accent)'
                                    : 'var(--fa-bg-alt)',
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    </KineticBlock>
                  </div>
                )}

                {/* TAB 4: SAVE, PROFILES & EXPORT */}
                {activeTab === 'profiles' && (
                  <div className="space-y-6">
                    {/* Save Current Profile */}
                    <form onSubmit={handleSave} className="space-y-2.5">
                      <label htmlFor="profile-name-input" className="block text-xs font-semibold">
                        {sp.profilesTab.saveHeading}
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="profile-name-input"
                          type="text"
                          value={profileName}
                          maxLength={40}
                          onChange={(e) => setProfileName(e.target.value)}
                          placeholder={sp.profilesTab.namePlaceholder}
                          className="min-h-[40px] flex-1 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3 text-xs text-[var(--fa-text)]"
                        />
                        <button
                          type="submit"
                          className="min-h-[40px] rounded-xl bg-[var(--fa-primary)] px-4 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer shrink-0"
                        >
                          {sp.profilesTab.saveBtn}
                        </button>
                      </div>
                    </form>

                    {/* Saved Profiles List */}
                    <div className="space-y-2.5">
                      <span className="block text-xs font-semibold text-[var(--fa-muted)]">
                        {sp.profilesTab.savedHeading}
                      </span>
                      {savedProfiles.length === 0 ? (
                        <p className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3.5 text-xs text-[var(--fa-muted)]">
                          {sp.profilesTab.noSaved}
                        </p>
                      ) : (
                        <ul className="space-y-2">
                          {savedProfiles.map((prof) => (
                            <li
                              key={prof.id}
                              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-2.5"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className="h-5 w-5 rounded-md border border-black/15 shrink-0"
                                  style={{ backgroundColor: prof.palette.primary }}
                                />
                                <span className="truncate text-xs font-semibold">{prof.name}</span>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => onApplyProfile(prof)}
                                  className="rounded-lg bg-[var(--fa-primary)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--fa-on-primary)] cursor-pointer"
                                >
                                  {sp.profilesTab.applyBtn}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteProfile(prof.id)}
                                  aria-label={`${sp.profilesTab.deleteBtn} ${prof.name}`}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--fa-border)] text-[var(--fa-text)] hover:border-red-400 cursor-pointer"
                                >
                                  <Trash2 size={13} aria-hidden="true" />
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Export & Import */}
                    <div className="space-y-3 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-4">
                      <span className="block text-xs font-semibold">
                        {sp.profilesTab.exportHeading}
                      </span>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy('css')}
                          className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3 text-[11px] font-semibold cursor-pointer hover:border-[var(--fa-accent)]"
                        >
                          {copiedFlag === 'css' ? <Check size={13} /> : <Copy size={13} />}
                          <span>{copiedFlag === 'css' ? sp.profilesTab.copiedMsg : sp.profilesTab.copyCssBtn}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy('json')}
                          className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3 text-[11px] font-semibold cursor-pointer hover:border-[var(--fa-accent)]"
                        >
                          {copiedFlag === 'json' ? <Check size={13} /> : <Copy size={13} />}
                          <span>{copiedFlag === 'json' ? sp.profilesTab.copiedMsg : sp.profilesTab.copyJsonBtn}</span>
                        </button>
                      </div>

                      <textarea
                        rows={3}
                        dir="ltr"
                        value={importText}
                        onChange={(e) => setImportText(e.target.value)}
                        placeholder={sp.profilesTab.importPlaceholder}
                        aria-label={sp.profilesTab.importPlaceholder}
                        className="w-full rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] p-2.5 text-left font-mono text-[11px] text-[var(--fa-text)]"
                      />
                      <button
                        type="button"
                        onClick={handleImport}
                        className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--fa-border-strong)] bg-[var(--fa-bg-alt)] px-3 text-xs font-semibold cursor-pointer"
                      >
                        <Upload size={13} aria-hidden="true" />
                        <span>{sp.profilesTab.importBtn}</span>
                      </button>

                      {importFeedback && (
                        <p className="text-[11px] font-medium text-[var(--fa-accent)]">
                          {importFeedback === 'ok'
                            ? sp.profilesTab.importSuccess
                            : sp.profilesTab.importError}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      data-testid="reset-studio-btn"
                      onClick={onResetAll}
                      className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] px-4 py-2 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer"
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                      <span>{sp.profilesTab.resetAllBtn}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Sticky Owner Global Publish Bar */}
              {onPublishToVisitors && (
                <div className="border-t border-[var(--fa-border)] bg-[var(--fa-bg)] px-5 py-3 space-y-2">
                  {publishError && (
                    <p
                      role="alert"
                      className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-[11px] font-semibold text-red-700 dark:text-red-300"
                    >
                      {publishError}
                    </p>
                  )}
                  <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="studio-publish-visitors-btn"
                    disabled={publishingToSite}
                    onClick={handlePublish}
                    className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--fa-primary)] px-4 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer disabled:opacity-60"
                  >
                    <Send size={14} aria-hidden="true" />
                    <span>
                      {publishedToast
                        ? isRtl
                          ? 'تم النشر للجميع!'
                          : 'Published to Visitors!'
                        : publishingToSite
                        ? isRtl
                          ? 'جارٍ النشر...'
                          : 'Publishing...'
                        : isRtl
                        ? 'نشر التصميم لجميع الزوار'
                        : 'Publish Look to All Visitors'}
                    </span>
                  </button>
                  {onOpenOwnerConsole && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenChange(false);
                        onOpenOwnerConsole();
                      }}
                      aria-label={isRtl ? 'لوحة المالك' : 'Owner Console'}
                      title={isRtl ? 'لوحة المالك' : 'Owner Console'}
                      className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer shrink-0"
                    >
                      <LayoutDashboard size={15} aria-hidden="true" />
                    </button>
                  )}
                  </div>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
