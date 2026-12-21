import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Columns,
  Eye,
  EyeOff,
  Gauge,
  LayoutGrid,
  Monitor,
  Moon,
  Palette,
  Pin,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type {
  CommandAccentKey,
  CommandAppearanceSettings,
  CommandDensity,
  CommandLayoutSettings,
  CommandNavLayout,
  CommandTabId,
  CommandThemeMode,
  HomeWidgetId,
  PerformanceMode,
} from '../../types/commandCenter';
import {
  COMMAND_TAB_METADATA,
  computeContrastRatio,
  DEFAULT_APPEARANCE_SETTINGS,
  DEFAULT_WIDGETS_LAYOUT,
  resolveAccentTokens,
} from '../../data/commandCenterData';

import {
  INTERFACE_TRANSITIONS_16,
  WELCOME_STYLE_PRESETS,
} from '../../data/creativeStudioData';
import type {
  ExtendedPersonalizationState,
  InterfaceTransitionId,
  WelcomeStyleTone,
  WorkspaceIconId,
} from '../../types/creativeStudio';

interface AppearanceLayoutLabProps {
  lang: Language;
  appearance: CommandAppearanceSettings;
  layout: CommandLayoutSettings;
  personalization?: ExtendedPersonalizationState;
  resolvedDark: boolean;
  onUpdateAppearance: (next: CommandAppearanceSettings, note?: string) => void;
  onUpdateLayout: (next: CommandLayoutSettings, note?: string) => void;
  onUpdatePersonalization?: (next: ExtendedPersonalizationState, note?: string) => void;
  onRestoreOfficialIdentity: () => void;
}

const WIDGET_LABELS: Record<HomeWidgetId, { en: string; ar: string }> = {
  welcome_banner: { en: 'Dynamic Welcome Center', ar: 'مركز الترحيب الديناميكي' },
  continue_work: { en: 'Continue Recent Work', ar: 'استكمال آخر عمل' },
  quick_actions: { en: 'Pinned Quick Actions', ar: 'الإجراءات السريعة المثبتة' },
  ecosystem_overview: { en: 'Ecosystem Applications Overview', ar: 'نظرة شاملة على تطبيقات المنظومة' },
  personal_notes: { en: 'Pinned Developer Notes', ar: 'الملاحظات والمهام المثبتة' },
  recent_activity: { en: 'Recent Developer Activity', ar: 'النشاط الحقيقي الأخير' },
  workspace_status: { en: 'Workspace & Cloud Status', ar: 'حالة المساحة والربط السحابي' },
};

const PINNABLE_TABS: CommandTabId[] = [
  'visual_studio',
  'color_lab',
  'profiles_hub',
  'catalog',
  'blob',
  'cms',
  'inquiries',
  'analytics',
  'notes',
  'activity',
  'motion',
  'toolbox',
  'settings',
];

export const AppearanceLayoutLab: React.FC<AppearanceLayoutLabProps> = ({
  lang,
  appearance,
  layout,
  personalization,
  resolvedDark,
  onUpdateAppearance,
  onUpdateLayout,
  onUpdatePersonalization,
  onRestoreOfficialIdentity,
}) => {
  const isAr = lang === 'ar';
  const [newLayoutName, setNewLayoutName] = useState('');
  const [newCustomGreeting, setNewCustomGreeting] = useState('');
  const [dragWidgetIdx, setDragWidgetIdx] = useState<number | null>(null);

  const accentPreview = resolveAccentTokens(
    appearance.accentKey,
    appearance.customAccentHex,
    resolvedDark
  );
  const surfaceBgHex = resolvedDark ? '#0B1612' : '#FBF8F1';
  const accentContrast = computeContrastRatio(accentPreview.primary, accentPreview.onPrimary);
  const bgContrast = computeContrastRatio(accentPreview.primary, surfaceBgHex);

  const moveWidget = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= layout.widgets.length) return;
    const copy = layout.widgets.map((w) => ({ ...w }));
    const [item] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, item);
    onUpdateLayout({ ...layout, widgets: copy }, isAr ? 'إعادة ترتيب بطاقات الرئيسية' : 'Reordered Home widgets');
  };

  const toggleWidgetVisible = (id: HomeWidgetId) => {
    const copy = layout.widgets.map((w) =>
      w.id === id ? { ...w, visible: !w.visible } : w
    );
    onUpdateLayout({ ...layout, widgets: copy });
  };

  const toggleWidgetSpan = (id: HomeWidgetId) => {
    const copy = layout.widgets.map((w) =>
      w.id === id ? { ...w, span: (w.span === 'full' ? 'half' : 'full') as 'full' | 'half' } : w
    );
    onUpdateLayout({ ...layout, widgets: copy });
  };

  const togglePinTool = (tabId: CommandTabId) => {
    const exists = layout.pinnedTools.includes(tabId);
    const nextPinned = exists
      ? layout.pinnedTools.filter((t) => t !== tabId)
      : [...layout.pinnedTools, tabId].slice(0, 8);
    onUpdateLayout({ ...layout, pinnedTools: nextPinned });
  };

  const handleSaveLayoutPreset = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newLayoutName.trim();
    if (!clean) return;
    const preset = {
      id: `layout-${Date.now().toString(36)}`,
      name: clean,
      widgets: layout.widgets.map((w) => ({ ...w })),
      navLayout: appearance.navLayout,
      density: appearance.density,
    };
    onUpdateLayout(
      {
        ...layout,
        savedLayouts: [preset, ...layout.savedLayouts].slice(0, 10),
      },
      isAr ? `حفظ قالب التخطيط: ${clean}` : `Saved layout preset: ${clean}`
    );
    setNewLayoutName('');
  };

  return (
    <div data-testid="appearance-layout-lab" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Palette size={18} className="text-[var(--cmd-accent)]" />
            <h2 className="font-display text-xl sm:text-2xl font-semibold">
              {isAr ? 'مختبر المظهر، التخطيط والأداء' : 'Theme, Appearance, Layout & Performance Lab'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
            {isAr
              ? 'خصص ألوان لوحة القيادة، شفافية الأسطح، شكل الملاحة، ترتيب الويدجت، ومستوى استهلاك الموارد.'
              : 'Tailor theme polarity, surface depth, typography density, navigation architecture, widget order, and resource usage.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onRestoreOfficialIdentity}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3.5 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw size={13} />
          <span>{isAr ? 'استعادة هوية Family Apps الرسمية' : 'Restore Family Apps Identity'}</span>
        </button>
      </div>

      {/* Section 1: Theme Polarity, Accents & Resource Mode */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-5">
          <h3 className="font-semibold text-sm border-b border-[var(--cmd-border)] pb-3">
            {isAr ? 'الهوية اللونية وسطوع الواجهة' : 'Theme Mode & Accent Identity'}
          </h3>

          {/* Theme Mode */}
          <div className="space-y-2 text-xs">
            <span className="font-semibold">{isAr ? 'وضع السطوع' : 'Theme Polarity'}</span>
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: 'light' as CommandThemeMode, en: 'Warm Ivory Day', ar: 'عاجي نهاري', Icon: Sun },
                { id: 'dark' as CommandThemeMode, en: 'Deep Emerald Night', ar: 'زمردي ليلي', Icon: Moon },
                { id: 'system' as CommandThemeMode, en: 'Follow System', ar: 'تلقائي (النظام)', Icon: Monitor },
              ]).map(({ id, en, ar, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onUpdateAppearance({ ...appearance, themeMode: id })}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border min-h-[40px] px-2.5 font-semibold cursor-pointer ${
                    appearance.themeMode === id
                      ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                      : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)] hover:border-[var(--cmd-accent)]'
                  }`}
                >
                  <Icon size={14} />
                  <span>{isAr ? ar : en}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Accent Selection */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold">{isAr ? 'لون التمييز الأساسي' : 'Primary Accent'}</span>
              <span className="font-mono text-[11px] text-[var(--cmd-muted)] tabular-nums">
                {isAr ? 'التباين:' : 'Contrast:'} {accentContrast}:1 {accentContrast >= 4.5 ? 'AA+' : 'Low'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {([
                { id: 'emerald' as CommandAccentKey, en: 'Emerald', ar: 'زمردي', swatch: '#174D38' },
                { id: 'gold' as CommandAccentKey, en: 'Restrained Gold', ar: 'ذهبي متزن', swatch: '#C6A96A' },
                { id: 'neutral' as CommandAccentKey, en: 'Slate Neutral', ar: 'رمادي معماري', swatch: '#1E293B' },
                { id: 'custom' as CommandAccentKey, en: 'Custom Color', ar: 'لون مخصص', swatch: appearance.customAccentHex },
              ]).map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => onUpdateAppearance({ ...appearance, accentKey: acc.id })}
                  className={`flex items-center gap-2 rounded-lg border min-h-[40px] px-3 font-semibold cursor-pointer ${
                    appearance.accentKey === acc.id
                      ? 'border-[var(--cmd-primary)] ring-1 ring-[var(--cmd-primary)] bg-[var(--cmd-bg)]'
                      : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60 hover:border-[var(--cmd-accent)]'
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: acc.swatch }}
                  />
                  <span className="truncate">{isAr ? acc.ar : acc.en}</span>
                </button>
              ))}
            </div>

            {appearance.accentKey === 'custom' && (
              <div className="flex items-center gap-3 pt-1">
                <input
                  type="color"
                  value={appearance.customAccentHex}
                  onChange={(e) =>
                    onUpdateAppearance({ ...appearance, customAccentHex: e.target.value })
                  }
                  className="h-9 w-12 rounded border border-[var(--cmd-border)] cursor-pointer bg-transparent"
                />
                <span dir="ltr" className="font-mono text-xs text-[var(--cmd-muted)]">
                  {appearance.customAccentHex} · BG contrast {bgContrast}:1
                </span>
              </div>
            )}
          </div>

          {/* Nav Layout & Density */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
            <div className="space-y-1.5">
              <span className="font-semibold">{isAr ? 'نمط شريط التنقل' : 'Navigation Layout'}</span>
              <div className="grid grid-cols-2 gap-2">
                {(['sidebar', 'top'] as CommandNavLayout[]).map((nav) => (
                  <button
                    key={nav}
                    type="button"
                    onClick={() => onUpdateAppearance({ ...appearance, navLayout: nav })}
                    className={`min-h-[38px] rounded-lg border font-semibold cursor-pointer flex items-center justify-center gap-1.5 ${
                      appearance.navLayout === nav
                        ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                        : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]'
                    }`}
                  >
                    <Columns size={13} />
                    <span>
                      {nav === 'sidebar'
                        ? isAr
                          ? 'جانبي'
                          : 'Sidebar'
                        : isAr
                        ? 'علوي'
                        : 'Top Dock'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="font-semibold">{isAr ? 'كثافة العرض' : 'Workspace Density'}</span>
              <div className="grid grid-cols-2 gap-2">
                {(['spacious', 'compact'] as CommandDensity[]).map((dens) => (
                  <button
                    key={dens}
                    type="button"
                    onClick={() => onUpdateAppearance({ ...appearance, density: dens })}
                    className={`min-h-[38px] rounded-lg border font-semibold cursor-pointer ${
                      appearance.density === dens
                        ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                        : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]'
                    }`}
                  >
                    {dens === 'spacious'
                      ? isAr
                        ? 'رحب ومريح'
                        : 'Spacious'
                      : isAr
                      ? 'مكثّف'
                      : 'Compact'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Surface Tuning & Performance Control */}
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-5">
          <h3 className="font-semibold text-sm border-b border-[var(--cmd-border)] pb-3 flex items-center gap-2">
            <Gauge size={15} className="text-[var(--cmd-primary)]" />
            <span>{isAr ? 'الأسطح، الخطوط والتحكم في الأداء' : 'Surfaces, Scale & Resource Mode'}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {[
              {
                key: 'backgroundIntensity' as const,
                en: 'Ambient Backdrop Strength',
                ar: 'وضوح الخلفية التفاعلية',
                min: 0,
                max: 100,
                unit: '%',
              },
              {
                key: 'surfaceTransparency' as const,
                en: 'Card Surface Opacity',
                ar: 'كثافة سطح البطاقات',
                min: 65,
                max: 100,
                unit: '%',
              },
              {
                key: 'borderStrength' as const,
                en: 'Border Line Opacity',
                ar: 'وضوح الحدود الفاصلة',
                min: 8,
                max: 40,
                unit: '%',
              },
              {
                key: 'cornerRadiusPx' as const,
                en: 'Corner Radius',
                ar: 'استدارة الحواف',
                min: 8,
                max: 24,
                unit: 'px',
              },
              {
                key: 'shadowIntensity' as const,
                en: 'Elevation Shadow',
                ar: 'عمق الظلال',
                min: 0,
                max: 100,
                unit: '%',
              },
              {
                key: 'typographyScale' as const,
                en: 'Typography Scale',
                ar: 'حجم الخط المرجعي',
                min: 90,
                max: 115,
                unit: '%',
              },
            ].map((sl) => (
              <label key={sl.key} className="space-y-1.5">
                <div className="flex justify-between font-medium">
                  <span>{isAr ? sl.ar : sl.en}</span>
                  <span dir="ltr" className="font-mono text-[11px] tabular-nums text-[var(--cmd-muted)]">
                    {appearance[sl.key]}
                    {sl.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={sl.min}
                  max={sl.max}
                  value={appearance[sl.key]}
                  onChange={(e) =>
                    onUpdateAppearance({ ...appearance, [sl.key]: Number(e.target.value) })
                  }
                  className="w-full accent-[var(--cmd-primary)] cursor-pointer"
                />
              </label>
            ))}
          </div>

          <div className="space-y-2 text-xs pt-1">
            <span className="font-semibold">
              {isAr ? 'وضع الأداء واستهلاك الموارد' : 'Performance & Resource Mode'}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {([
                { id: 'premium' as PerformanceMode, en: 'Premium', ar: 'فائق (كامل)' },
                { id: 'balanced' as PerformanceMode, en: 'Balanced', ar: 'متوازن' },
                { id: 'efficient' as PerformanceMode, en: 'Efficient', ar: 'موفر للطاقة' },
                { id: 'reduced' as PerformanceMode, en: 'Reduced Motion', ar: 'تقليل الحركة' },
              ]).map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() =>
                    onUpdateAppearance(
                      { ...appearance, performanceMode: pm.id },
                      isAr ? `تعيين وضع الأداء: ${pm.ar}` : `Set performance mode: ${pm.en}`
                    )
                  }
                  className={`min-h-[38px] rounded-lg border px-2 text-xs font-semibold cursor-pointer ${
                    appearance.performanceMode === pm.id
                      ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                      : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]'
                  }`}
                >
                  {isAr ? pm.ar : pm.en}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[var(--cmd-muted)]">
              {isAr
                ? 'تقليل الموارد يخفض كثافة الجسيمات ومعدل الإطارات فعلياً ويوقف التأثيرات عند مغادرة التبويب.'
                : 'Lower tiers genuinely throttle canvas particles, cursor parallax, blur filters, and suspend rendering when the tab is hidden.'}
            </p>

            {personalization && onUpdatePersonalization && (
              <div className="pt-2 border-t border-[var(--cmd-border)] flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={personalization.pauseWhenTabInactive}
                    onChange={(e) =>
                      onUpdatePersonalization({
                        ...personalization,
                        pauseWhenTabInactive: e.target.checked,
                      })
                    }
                  />
                  <span>{isAr ? 'إيقاف الحركة عند خمول التبويب' : 'Pause animations when tab hidden'}</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={personalization.disableCursorInteractions}
                    onChange={(e) =>
                      onUpdatePersonalization({
                        ...personalization,
                        disableCursorInteractions: e.target.checked,
                      })
                    }
                  />
                  <span>{isAr ? 'تعطيل تفاعل المؤشر' : 'Disable cursor interactions'}</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={personalization.zenModeEnabled}
                    onChange={(e) =>
                      onUpdatePersonalization({
                        ...personalization,
                        zenModeEnabled: e.target.checked,
                      })
                    }
                  />
                  <span>{isAr ? 'وضع الصفاء والتركيز (Zen)' : 'Minimal Zen Mode'}</span>
                </label>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: Dashboard Layout Personalization */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cmd-border)] pb-3">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <LayoutGrid size={15} className="text-[var(--cmd-primary)]" />
              <span>{isAr ? 'ترتيب وإظهار وحدات الصفحة الرئيسية (سحب أو أزرار)' : 'Home Modules Order & Visibility (Drag or Arrows)'}</span>
            </h3>
            <button
              type="button"
              onClick={() =>
                onUpdateLayout({
                  ...layout,
                  widgets: DEFAULT_WIDGETS_LAYOUT.map((w) => ({ ...w })),
                })
              }
              className="text-xs font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
            >
              {isAr ? 'إعادة الترتيب الافتراضي' : 'Reset Default Order'}
            </button>
          </div>

          <div className="space-y-2">
            {layout.widgets.map((widget, idx) => {
              const label = WIDGET_LABELS[widget.id];
              return (
                <div
                  key={widget.id}
                  draggable
                  onDragStart={() => setDragWidgetIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragWidgetIdx === null || dragWidgetIdx === idx) return;
                    const copy = layout.widgets.map((w) => ({ ...w }));
                    const [moved] = copy.splice(dragWidgetIdx, 1);
                    copy.splice(idx, 0, moved);
                    onUpdateLayout({ ...layout, widgets: copy });
                    setDragWidgetIdx(null);
                  }}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs cursor-grab ${
                    widget.visible
                      ? 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60'
                      : 'border-[var(--cmd-border)]/60 bg-[var(--cmd-bg)]/25 opacity-70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[11px] text-[var(--cmd-muted)] tabular-nums">
                      #{idx + 1}
                    </span>
                    <strong className="font-semibold truncate">
                      {isAr ? label.ar : label.en}
                    </strong>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleWidgetSpan(widget.id)}
                      className="rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2 py-1 text-[11px] font-medium cursor-pointer"
                    >
                      {widget.span === 'full'
                        ? isAr
                          ? 'عرض كامل'
                          : 'Full Width'
                        : isAr
                        ? 'نصف العرض'
                        : 'Half Width'}
                    </button>

                    <button
                      type="button"
                      onClick={() => moveWidget(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${label.en} up`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveWidget(idx, 1)}
                      disabled={idx === layout.widgets.length - 1}
                      aria-label={`Move ${label.en} down`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown size={13} />
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleWidgetVisible(widget.id)}
                      aria-label={widget.visible ? 'Hide widget' : 'Show widget'}
                      className={`inline-flex h-7 px-2.5 items-center gap-1 rounded border text-[11px] font-semibold cursor-pointer ${
                        widget.visible
                          ? 'border-[var(--cmd-primary)] text-[var(--cmd-primary)] bg-[var(--cmd-surface)]'
                          : 'border-[var(--cmd-border)] text-[var(--cmd-muted)] bg-[var(--cmd-surface)]'
                      }`}
                    >
                      {widget.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                      <span>{widget.visible ? (isAr ? 'ظاهر' : 'Visible') : isAr ? 'مخفي' : 'Hidden'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pinned Tools & Saved Layout Presets */}
        <div className="space-y-5">
          <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3 text-xs">
            <h3 className="font-semibold text-sm flex items-center gap-2 border-b border-[var(--cmd-border)] pb-2.5">
              <Pin size={14} className="text-[var(--cmd-accent)]" />
              <span>{isAr ? 'الأدوات المثبتة بالرئيسية' : 'Pinned Home Tools'}</span>
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {PINNABLE_TABS.map((tabId) => {
                const pinned = layout.pinnedTools.includes(tabId);
                const meta = COMMAND_TAB_METADATA[tabId];
                return (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => togglePinTool(tabId)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-semibold cursor-pointer ${
                      pinned
                        ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                        : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)] text-[var(--cmd-text)]'
                    }`}
                  >
                    {pinned && <Check size={11} />}
                    <span>{isAr ? meta.labelAr : meta.labelEn}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3 text-xs">
            <h3 className="font-semibold text-sm border-b border-[var(--cmd-border)] pb-2.5">
              {isAr ? 'قوالب التخطيط المحفوظة' : 'Saved Layout Presets'}
            </h3>

            <form onSubmit={handleSaveLayoutPreset} className="flex gap-2">
              <input
                type="text"
                value={newLayoutName}
                onChange={(e) => setNewLayoutName(e.target.value)}
                maxLength={36}
                placeholder={isAr ? 'اسم التخطيط الجديد...' : 'New layout preset...'}
                className="flex-1 min-h-[34px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              />
              <button
                type="submit"
                disabled={!newLayoutName.trim()}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[var(--cmd-primary)] px-3 font-semibold text-[var(--cmd-on-primary)] disabled:opacity-50 cursor-pointer"
              >
                <Plus size={13} />
                <span>{isAr ? 'حفظ' : 'Save'}</span>
              </button>
            </form>

            <div className="space-y-2 max-h-[210px] overflow-y-auto">
              {layout.savedLayouts.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50 px-3 py-2"
                >
                  <div className="min-w-0">
                    <strong className="block truncate">{preset.name}</strong>
                    <span className="text-[11px] text-[var(--cmd-muted)]">
                      {preset.navLayout} · {preset.density}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateLayout({
                          ...layout,
                          widgets: preset.widgets.map((w) => ({ ...w })),
                        });
                        onUpdateAppearance({
                          ...appearance,
                          navLayout: preset.navLayout,
                          density: preset.density,
                        });
                      }}
                      className="rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5 py-1 font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
                    >
                      {isAr ? 'تطبيق' : 'Apply'}
                    </button>
                    {!preset.isBuiltInStarter && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateLayout({
                            ...layout,
                            savedLayouts: layout.savedLayouts.filter((l) => l.id !== preset.id),
                          })
                        }
                        aria-label="Delete layout preset"
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--cmd-border)] text-red-500 cursor-pointer"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Personal Workspace & Welcome Experience */}
      {personalization && onUpdatePersonalization && (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4 text-xs">
          <h3 className="font-semibold text-sm border-b border-[var(--cmd-border)] pb-3">
            {isAr ? 'تخصيص الترحيب، الهوية الشخصية وأسلوب المساحة' : 'Personal Workspace Branding & Welcome Style'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="space-y-1">
              <span className="font-semibold">{isAr ? 'اسم مساحة العمل' : 'Workspace Name'}</span>
              <input
                type="text"
                maxLength={60}
                value={personalization.workspaceName}
                onChange={(e) =>
                  onUpdatePersonalization({ ...personalization, workspaceName: e.target.value })
                }
                className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{isAr ? 'التوقيع الشخصي' : 'Personal Signature'}</span>
              <input
                type="text"
                maxLength={100}
                value={personalization.personalSignature}
                onChange={(e) =>
                  onUpdatePersonalization({
                    ...personalization,
                    personalSignature: e.target.value,
                  })
                }
                className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{isAr ? 'أيقونة المساحة' : 'Workspace Emblem'}</span>
              <select
                value={personalization.workspaceIcon}
                onChange={(e) =>
                  onUpdatePersonalization({
                    ...personalization,
                    workspaceIcon: e.target.value as WorkspaceIconId,
                  })
                }
                className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              >
                <option value="geometric">Geometric Star</option>
                <option value="compass">Compass</option>
                <option value="terminal">Terminal</option>
                <option value="layers">Layers</option>
                <option value="shield">Shield</option>
                <option value="gem">Gem</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="font-semibold">{isAr ? 'نبرة الترحيب (٦ أساليب)' : 'Welcome Tone (6 Styles)'}</span>
              <select
                value={personalization.welcomeStyle}
                onChange={(e) =>
                  onUpdatePersonalization({
                    ...personalization,
                    welcomeStyle: e.target.value as WelcomeStyleTone,
                  })
                }
                className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              >
                {(Object.keys(WELCOME_STYLE_PRESETS) as WelcomeStyleTone[]).map((tone) => (
                  <option key={tone} value={tone}>
                    {isAr
                      ? WELCOME_STYLE_PRESETS[tone].labelAr
                      : WELCOME_STYLE_PRESETS[tone].labelEn}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold">{isAr ? 'حركة دخول الترحيب' : 'Welcome Entrance Animation'}</span>
              <select
                value={personalization.welcomeEntrance}
                onChange={(e) =>
                  onUpdatePersonalization({
                    ...personalization,
                    welcomeEntrance: e.target.value as InterfaceTransitionId,
                  })
                }
                className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              >
                {INTERFACE_TRANSITIONS_16.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    {isAr ? tr.nameAr : tr.nameEn}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Custom Welcome Greetings Pool */}
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">
                {isAr ? 'رسائل الترحيب المخصصة' : 'Custom Greeting Messages'}
              </span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={personalization.randomizeCustomGreetings}
                  onChange={(e) =>
                    onUpdatePersonalization({
                      ...personalization,
                      randomizeCustomGreetings: e.target.checked,
                    })
                  }
                />
                <span>{isAr ? 'اختيار عشوائي من القائمة' : 'Randomize from list'}</span>
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newCustomGreeting}
                onChange={(e) => setNewCustomGreeting(e.target.value)}
                maxLength={140}
                placeholder={isAr ? 'أضف رسالة ترحيب شخصية...' : 'Add custom personal welcome message...'}
                className="flex-1 min-h-[34px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              />
              <button
                type="button"
                disabled={!newCustomGreeting.trim()}
                onClick={() => {
                  const clean = newCustomGreeting.trim();
                  if (!clean) return;
                  onUpdatePersonalization({
                    ...personalization,
                    customGreetingMessages: [
                      ...personalization.customGreetingMessages,
                      clean,
                    ].slice(0, 12),
                  });
                  setNewCustomGreeting('');
                }}
                className="min-h-[34px] rounded-lg bg-[var(--cmd-primary)] px-3 font-semibold text-[var(--cmd-on-primary)] disabled:opacity-45 cursor-pointer"
              >
                <Plus size={13} />
              </button>
            </div>

            {personalization.customGreetingMessages.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {personalization.customGreetingMessages.map((msg, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 py-1"
                  >
                    <span className="max-w-[240px] truncate">{msg}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePersonalization({
                          ...personalization,
                          customGreetingMessages: personalization.customGreetingMessages.filter(
                            (_, idx) => idx !== i
                          ),
                        })
                      }
                      className="text-red-500 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick Density Defaults Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--cmd-muted)]">
        <span>
          {isAr
            ? `الإعداد المرجعي: نص ${DEFAULT_APPEARANCE_SETTINGS.typographyScale}% · حواف ${DEFAULT_APPEARANCE_SETTINGS.cornerRadiusPx}px`
            : `Baseline tokens: scale ${DEFAULT_APPEARANCE_SETTINGS.typographyScale}% · radius ${DEFAULT_APPEARANCE_SETTINGS.cornerRadiusPx}px`}
        </span>
      </div>
    </div>
  );
};
