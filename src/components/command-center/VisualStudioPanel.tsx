import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clipboard,
  Copy,
  Eye,
  EyeOff,
  Heart,
  Layers,
  LayoutTemplate,
  Monitor,
  Palette,
  Redo2,
  RotateCcw,
  Sliders,
  Smartphone,
  Sparkles,
  Tablet,
  Type,
  Undo2,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type {
  CommandAppearanceSettings,
  CommandMotionConfig,
  MotionPresetId,
} from '../../types/commandCenter';
import type {
  ComponentCustomizationOverride,
  CreativeStudioDocument,
  DashboardComponentId,
  DashboardPageId,
  DashboardSectionId,
  FavoriteKind,
  InterfaceTransitionId,
  PageCustomizationOverride,
  SectionCustomizationOverride,
  StyleTransferPropertyGroup,
} from '../../types/creativeStudio';
import {
  AMBIENT_ENGINES_20,
  INTERFACE_TRANSITIONS_16,
  STUDIO_COMPONENT_CATALOG,
  STUDIO_PAGE_CATALOG,
  STUDIO_SECTION_CATALOG,
} from '../../data/creativeStudioData';
import {
  applySelectiveComponentTransfer,
  applySelectivePageTransfer,
  applySelectiveSectionTransfer,
  resolveComponentVisuals,
  resolvePageVisuals,
  resolveSectionVisuals,
} from '../../utils/studioHierarchy';
import { normalizeHex } from '../../utils/colorIntelligence';

interface VisualStudioPanelProps {
  lang: Language;
  studio: CreativeStudioDocument;
  appearance: CommandAppearanceSettings;
  motionConfig: CommandMotionConfig;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onUpdateStudio: (next: CreativeStudioDocument, note?: string) => void;
  onAddFavorite: (kind: FavoriteKind, label: string, payload: unknown) => void;
}

type ScopeMode = 'page' | 'section' | 'component' | 'transfer';
type InspectorTabId =
  | 'appearance'
  | 'color'
  | 'typography'
  | 'layout'
  | 'motion'
  | 'interaction'
  | 'responsive'
  | 'advanced';

type ViewportWidth = 1440 | 1280 | 1024 | 768 | 375;

const VIEWPORT_OPTIONS: Array<{ width: ViewportWidth; label: string; kind: 'desktop' | 'tablet' | 'mobile' }> = [
  { width: 1440, label: '1440px', kind: 'desktop' },
  { width: 1280, label: '1280px', kind: 'desktop' },
  { width: 1024, label: '1024px', kind: 'tablet' },
  { width: 768, label: '768px', kind: 'tablet' },
  { width: 375, label: '375px', kind: 'mobile' },
];

const TRANSFER_GROUPS: Array<{
  id: StyleTransferPropertyGroup;
  en: string;
  ar: string;
}> = [
  { id: 'colors', en: 'Colors & Gradients', ar: 'الألوان والتدرجات' },
  { id: 'shadowsBorders', en: 'Shadows & Borders', ar: 'الظلال والحدود' },
  { id: 'typography', en: 'Typography Scale & Weight', ar: 'حجم الخط والوزن' },
  { id: 'motionHover', en: 'Motion & Hover Behavior', ar: 'الحركة والتفاعل' },
  { id: 'spacingRadius', en: 'Spacing & Corner Radius', ar: 'المسافات واستدارة الحواف' },
];

export const VisualStudioPanel: React.FC<VisualStudioPanelProps> = ({
  lang,
  studio,
  appearance,
  motionConfig,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onUpdateStudio,
  onAddFavorite,
}) => {
  const isAr = lang === 'ar';

  const [scope, setScope] = useState<ScopeMode>('page');
  const [inspectorTab, setInspectorTab] = useState<InspectorTabId>('appearance');
  const [viewportWidth, setViewportWidth] = useState<ViewportWidth>(1280);

  const [selectedPageId, setSelectedPageId] = useState<DashboardPageId>('home');
  const [selectedSectionId, setSelectedSectionId] = useState<DashboardSectionId>('welcome_banner');
  const [selectedComponentId, setSelectedComponentId] = useState<DashboardComponentId>('card');

  const [clipboardStyle, setClipboardStyle] = useState<{
    scope: 'page' | 'section' | 'component';
    data: unknown;
  } | null>(null);

  // Style Transfer State
  const [transferKind, setTransferKind] = useState<'page' | 'section' | 'component' | 'profile'>('page');
  const [transferSourceId, setTransferSourceId] = useState<string>('home');
  const [transferTargetId, setTransferTargetId] = useState<string>('catalog');
  const [transferGroups, setTransferGroups] = useState<StyleTransferPropertyGroup[]>([
    'colors',
    'shadowsBorders',
    'motionHover',
  ]);
  const [transferDoneMsg, setTransferDoneMsg] = useState<string | null>(null);
  const transferTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (transferTimerRef.current !== null) {
        window.clearTimeout(transferTimerRef.current);
      }
    };
  }, []);

  const resolvedPage = useMemo(
    () => resolvePageVisuals(studio, appearance, motionConfig, selectedPageId),
    [appearance, motionConfig, selectedPageId, studio]
  );

  const activeSectionOverride = studio.sectionOverrides[selectedSectionId];
  const resolvedSection = useMemo(
    () => resolveSectionVisuals(resolvedPage, appearance, activeSectionOverride),
    [activeSectionOverride, appearance, resolvedPage]
  );

  const activeComponentOverride = studio.componentOverrides[selectedComponentId];
  const resolvedComponent = useMemo(
    () => resolveComponentVisuals(resolvedPage, appearance, activeComponentOverride),
    [activeComponentOverride, appearance, resolvedPage]
  );

  const pageOverride = studio.pageOverrides[selectedPageId];

  const sectionsForSelectedPage = useMemo(
    () => STUDIO_SECTION_CATALOG.filter((s) => s.pageId === selectedPageId),
    [selectedPageId]
  );

  // Mutation helpers
  const patchPageOverride = (patch: Partial<PageCustomizationOverride>) => {
    const existing = studio.pageOverrides[selectedPageId] ?? { pageId: selectedPageId };
    onUpdateStudio({
      ...studio,
      pageOverrides: {
        ...studio.pageOverrides,
        [selectedPageId]: { ...existing, ...patch, pageId: selectedPageId },
      },
    });
  };

  const resetPageOverride = () => {
    const copy = { ...studio.pageOverrides };
    delete copy[selectedPageId];
    onUpdateStudio(
      { ...studio, pageOverrides: copy },
      isAr ? `استعادة افتراضيات صفحة ${selectedPageId}` : `Reset page overrides: ${selectedPageId}`
    );
  };

  const patchSectionOverride = (patch: Partial<SectionCustomizationOverride>) => {
    const existing = studio.sectionOverrides[selectedSectionId] ?? { sectionId: selectedSectionId };
    onUpdateStudio({
      ...studio,
      sectionOverrides: {
        ...studio.sectionOverrides,
        [selectedSectionId]: { ...existing, ...patch, sectionId: selectedSectionId },
      },
    });
  };

  const resetSectionOverride = () => {
    const copy = { ...studio.sectionOverrides };
    delete copy[selectedSectionId];
    onUpdateStudio(
      { ...studio, sectionOverrides: copy },
      isAr ? `استعادة افتراضيات القسم ${selectedSectionId}` : `Reset section overrides: ${selectedSectionId}`
    );
  };

  const patchComponentOverride = (patch: Partial<ComponentCustomizationOverride>) => {
    const existing = studio.componentOverrides[selectedComponentId] ?? {
      componentId: selectedComponentId,
    };
    onUpdateStudio({
      ...studio,
      componentOverrides: {
        ...studio.componentOverrides,
        [selectedComponentId]: { ...existing, ...patch, componentId: selectedComponentId },
      },
    });
  };

  const resetComponentOverride = () => {
    const copy = { ...studio.componentOverrides };
    delete copy[selectedComponentId];
    onUpdateStudio(
      { ...studio, componentOverrides: copy },
      isAr ? `استعادة افتراضيات المكون ${selectedComponentId}` : `Reset component overrides: ${selectedComponentId}`
    );
  };

  const handleCopyCurrentStyle = () => {
    if (scope === 'page') {
      setClipboardStyle({ scope: 'page', data: studio.pageOverrides[selectedPageId] || {} });
    } else if (scope === 'section') {
      setClipboardStyle({ scope: 'section', data: studio.sectionOverrides[selectedSectionId] || {} });
    } else if (scope === 'component') {
      setClipboardStyle({
        scope: 'component',
        data: studio.componentOverrides[selectedComponentId] || {},
      });
    }
  };

  const handlePasteStyle = () => {
    if (!clipboardStyle || clipboardStyle.scope !== scope) return;
    if (scope === 'page') {
      const next = applySelectivePageTransfer(
        clipboardStyle.data as PageCustomizationOverride,
        studio.pageOverrides[selectedPageId],
        selectedPageId,
        ['colors', 'shadowsBorders', 'typography', 'motionHover', 'spacingRadius']
      );
      patchPageOverride(next);
    } else if (scope === 'section') {
      const next = applySelectiveSectionTransfer(
        clipboardStyle.data as SectionCustomizationOverride,
        studio.sectionOverrides[selectedSectionId],
        selectedSectionId,
        ['colors', 'shadowsBorders', 'typography', 'motionHover', 'spacingRadius']
      );
      patchSectionOverride(next);
    } else if (scope === 'component') {
      const next = applySelectiveComponentTransfer(
        clipboardStyle.data as ComponentCustomizationOverride,
        studio.componentOverrides[selectedComponentId],
        selectedComponentId,
        ['colors', 'shadowsBorders', 'typography', 'motionHover', 'spacingRadius']
      );
      patchComponentOverride(next);
    }
  };

  const toggleTransferGroup = (g: StyleTransferPropertyGroup) => {
    setTransferGroups((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  };

  const transferPreviewSummary = useMemo(() => {
    const labels = transferGroups.map((g) => {
      const item = TRANSFER_GROUPS.find((t) => t.id === g);
      return isAr ? item?.ar : item?.en;
    });
    return labels.length > 0
      ? labels.join(' + ')
      : isAr
      ? 'لم تُحدد مجموعات خصائص بعد'
      : 'No property groups selected';
  }, [isAr, transferGroups]);

  const handleExecuteStyleTransfer = () => {
    if (transferGroups.length === 0) return;

    if (transferKind === 'page') {
      const src = studio.pageOverrides[transferSourceId as DashboardPageId];
      const tgt = studio.pageOverrides[transferTargetId as DashboardPageId];
      const next = applySelectivePageTransfer(
        src,
        tgt,
        transferTargetId as DashboardPageId,
        transferGroups
      );
      onUpdateStudio(
        {
          ...studio,
          pageOverrides: { ...studio.pageOverrides, [transferTargetId]: next },
        },
        `Style transfer Page ${transferSourceId} -> ${transferTargetId}`
      );
    } else if (transferKind === 'section') {
      const src = studio.sectionOverrides[transferSourceId as DashboardSectionId];
      const tgt = studio.sectionOverrides[transferTargetId as DashboardSectionId];
      const next = applySelectiveSectionTransfer(
        src,
        tgt,
        transferTargetId as DashboardSectionId,
        transferGroups
      );
      onUpdateStudio(
        {
          ...studio,
          sectionOverrides: { ...studio.sectionOverrides, [transferTargetId]: next },
        },
        `Style transfer Section ${transferSourceId} -> ${transferTargetId}`
      );
    } else if (transferKind === 'component') {
      const src = studio.componentOverrides[transferSourceId as DashboardComponentId];
      const tgt = studio.componentOverrides[transferTargetId as DashboardComponentId];
      const next = applySelectiveComponentTransfer(
        src,
        tgt,
        transferTargetId as DashboardComponentId,
        transferGroups
      );
      onUpdateStudio(
        {
          ...studio,
          componentOverrides: { ...studio.componentOverrides, [transferTargetId]: next },
        },
        `Style transfer Component ${transferSourceId} -> ${transferTargetId}`
      );
    } else if (transferKind === 'profile') {
      const prof = studio.profiles.find((p) => p.id === transferSourceId);
      if (prof) {
        const syntheticPageSrc: PageCustomizationOverride = {
          pageId: transferTargetId as DashboardPageId,
          paletteOverride: prof.colors,
          atmosphereId: prof.motionExtreme.ambientId,
          transitionId: prof.motionExtreme.transitionId,
          shadowIntensity: prof.shadowIntensity,
          density: prof.density,
          typographyScale: prof.typographyScale,
        };
        const next = applySelectivePageTransfer(
          syntheticPageSrc,
          studio.pageOverrides[transferTargetId as DashboardPageId],
          transferTargetId as DashboardPageId,
          transferGroups
        );
        onUpdateStudio(
          {
            ...studio,
            pageOverrides: { ...studio.pageOverrides, [transferTargetId]: next },
          },
          `Transferred profile ${prof.name} style -> ${transferTargetId}`
        );
      }
    }

    setTransferDoneMsg(
      isAr
        ? 'تم نقل الخصائص المختارة بأمان مع الحفاظ على بنية العناصر.'
        : 'Selective properties transferred cleanly without altering structural layout.'
    );
    if (transferTimerRef.current !== null) {
      window.clearTimeout(transferTimerRef.current);
    }
    transferTimerRef.current = window.setTimeout(() => {
      setTransferDoneMsg(null);
      transferTimerRef.current = null;
    }, 2800);
  };

  const renderInheritanceMark = (overridden: boolean) => (
    <span
      className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded ${
        overridden
          ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
          : 'border border-[var(--cmd-border)] text-[var(--cmd-muted)]'
      }`}
    >
      {overridden ? (isAr ? 'مخصص' : 'Customized') : isAr ? 'موروث' : 'Inherited'}
    </span>
  );

  const previewScale = viewportWidth >= 1024 ? 1 : viewportWidth === 768 ? 0.92 : 0.9;

  return (
    <div data-testid="visual-studio-panel" className="space-y-5">
      {/* Studio Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <LayoutTemplate size={18} className="text-[var(--cmd-accent)]" />
            <h2 className="font-display text-xl sm:text-2xl font-semibold">
              {isAr ? 'استوديو Family Apps البصري المتكامل' : 'Family Apps Visual Studio'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
            {isAr
              ? 'حرّر كل صفحة (15)، كل قسم (14)، وكل نوع مكون (13) عبر هرم التخصيص الحي مع نقل أنماط انتقائي وتجربة مقاسات شاشات حقيقية.'
              : 'Customize every page (15), section (14), and component type (13) in a live Global → Page → Section → Component inheritance hierarchy.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 font-semibold disabled:opacity-40 cursor-pointer"
          >
            <Undo2 size={13} />
            <span>{isAr ? 'تراجع' : 'Undo'}</span>
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 font-semibold disabled:opacity-40 cursor-pointer"
          >
            <Redo2 size={13} />
            <span>{isAr ? 'إعادة' : 'Redo'}</span>
          </button>
        </div>
      </div>

      {/* Scope Tabs + Responsive Viewport Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-3 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'page' as ScopeMode, en: 'Page Editor (15)', ar: 'محرر الصفحات (15)', Icon: Layers },
              { id: 'section' as ScopeMode, en: 'Section Editor (14)', ar: 'محرر الأقسام (14)', Icon: LayoutTemplate },
              { id: 'component' as ScopeMode, en: 'Component Editor (13)', ar: 'محرر المكونات (13)', Icon: Sliders },
              { id: 'transfer' as ScopeMode, en: 'Style Transfer', ar: 'نقل الأنماط الانتقائي', Icon: Sparkles },
            ] as const
          ).map(({ id, en, ar, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setScope(id)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 font-semibold cursor-pointer ${
                scope === id
                  ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                  : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)] hover:border-[var(--cmd-accent)]'
              }`}
            >
              <Icon size={13} />
              <span>{isAr ? ar : en}</span>
            </button>
          ))}
        </div>

        {/* Authentic Breakpoint Width Selector */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {VIEWPORT_OPTIONS.map((vp) => (
            <button
              key={vp.width}
              type="button"
              onClick={() => setViewportWidth(vp.width)}
              className={`inline-flex min-h-[32px] items-center gap-1 rounded border px-2 font-mono text-[11px] font-semibold cursor-pointer tabular-nums ${
                viewportWidth === vp.width
                  ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                  : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]'
              }`}
            >
              {vp.kind === 'desktop' ? (
                <Monitor size={12} />
              ) : vp.kind === 'tablet' ? (
                <Tablet size={12} />
              ) : (
                <Smartphone size={12} />
              )}
              <span>{vp.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main 3-Column Studio Workbench: Hierarchy Tree + Interactive Canvas + 8-Tab Inspector */}
      {scope !== 'transfer' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Column 1: Hierarchy Navigator Tree */}
          <div className="xl:col-span-3 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-[var(--cmd-border)] pb-2.5">
              <strong className="font-semibold">
                {scope === 'page'
                  ? isAr
                    ? 'شجرة الصفحات'
                    : 'Pages Hierarchy'
                  : scope === 'section'
                  ? isAr
                    ? 'شجرة الأقسام'
                    : 'Sections Tree'
                  : isAr
                  ? 'شجرة المكونات'
                  : 'Components Tree'}
              </strong>
              <span className="font-mono text-[10px] text-[var(--cmd-muted)] tabular-nums">
                {Object.keys(studio.pageOverrides).length}P ·{' '}
                {Object.keys(studio.sectionOverrides).length}S ·{' '}
                {Object.keys(studio.componentOverrides).length}C
              </span>
            </div>

            {scope === 'page' && (
              <div className="space-y-1 max-h-[480px] overflow-y-auto pe-1">
                {STUDIO_PAGE_CATALOG.map((p) => {
                  const hasOv = Boolean(studio.pageOverrides[p.id]);
                  const active = selectedPageId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPageId(p.id)}
                      className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start font-medium cursor-pointer ${
                        active
                          ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                          : 'hover:bg-[var(--cmd-bg)]'
                      }`}
                    >
                      <span className="truncate">{isAr ? p.nameAr : p.nameEn}</span>
                      {hasOv && (
                        <span className="h-2 w-2 rounded-full bg-[var(--cmd-accent)] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {scope === 'section' && (
              <div className="space-y-1 max-h-[480px] overflow-y-auto pe-1">
                {STUDIO_SECTION_CATALOG.map((s) => {
                  const hasOv = Boolean(studio.sectionOverrides[s.id]);
                  const hidden = studio.sectionOverrides[s.id]?.visible === false;
                  const active = selectedSectionId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setSelectedSectionId(s.id);
                        setSelectedPageId(s.pageId);
                      }}
                      className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start font-medium cursor-pointer ${
                        active
                          ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                          : 'hover:bg-[var(--cmd-bg)]'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block truncate">{isAr ? s.nameAr : s.nameEn}</span>
                        <span className="block text-[10px] opacity-75">{s.pageId}</span>
                      </div>
                      <span className="flex items-center gap-1 shrink-0">
                        {hidden && <EyeOff size={11} />}
                        {hasOv && <span className="h-2 w-2 rounded-full bg-[var(--cmd-accent)]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {scope === 'component' && (
              <div className="space-y-1 max-h-[480px] overflow-y-auto pe-1">
                {STUDIO_COMPONENT_CATALOG.map((c) => {
                  const hasOv = Boolean(studio.componentOverrides[c.id]);
                  const active = selectedComponentId === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedComponentId(c.id)}
                      className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start font-medium cursor-pointer ${
                        active
                          ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                          : 'hover:bg-[var(--cmd-bg)]'
                      }`}
                    >
                      <span className="truncate">{isAr ? c.nameAr : c.nameEn}</span>
                      {hasOv && (
                        <span className="h-2 w-2 rounded-full bg-[var(--cmd-accent)] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Column 2: Interactive Live Visual Canvas (Click regions to focus & edit) */}
          <div className="xl:col-span-5 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-[var(--cmd-border)] pb-2.5">
              <span className="font-semibold">
                {isAr ? 'معاينة النطاق المباشرة' : 'Interactive Studio Canvas'}
              </span>
              <span dir="ltr" className="font-mono text-[11px] text-[var(--cmd-muted)] tabular-nums">
                {viewportWidth}px · {selectedPageId}
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--cmd-border)] p-2 bg-[var(--cmd-bg)]">
              <div
                style={{
                  width: viewportWidth <= 768 ? `${viewportWidth}px` : '100%',
                  maxWidth: `${viewportWidth}px`,
                  transform: previewScale < 1 ? `scale(${previewScale})` : undefined,
                  transformOrigin: isAr ? 'top right' : 'top left',
                  backgroundColor: resolvedPage.colors.background,
                  backgroundImage: resolvedPage.gradientCss || undefined,
                  color: resolvedPage.colors.text,
                  fontSize: `${resolvedPage.typographyScale}%`,
                }}
                className="mx-auto rounded-xl border border-[var(--cmd-border)] p-4 space-y-3 transition-all"
              >
                {/* Simulated Page Shell Header */}
                <div
                  style={{
                    backgroundColor: resolvedPage.headerTint,
                    borderColor: resolvedPage.colors.border,
                  }}
                  className="rounded-lg border px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-display font-semibold">
                    {STUDIO_PAGE_CATALOG.find((p) => p.id === selectedPageId)?.[
                      isAr ? 'nameAr' : 'nameEn'
                    ]}
                  </span>
                  <span
                    style={{
                      backgroundColor: resolvedComponent.accentColor,
                      color: '#FFFFFF',
                      borderRadius: `${resolvedComponent.radiusPx}px`,
                    }}
                    className="px-2 py-0.5 text-[10px] font-semibold"
                  >
                    {resolvedPage.atmosphereId}
                  </span>
                </div>

                {/* Clickable Sections Preview */}
                <div className="space-y-2.5">
                  {(sectionsForSelectedPage.length > 0
                    ? sectionsForSelectedPage
                    : STUDIO_SECTION_CATALOG.slice(0, 3)
                  ).map((sec) => {
                    const sOv = studio.sectionOverrides[sec.id];
                    const rSec = resolveSectionVisuals(resolvedPage, appearance, sOv);
                    const isFocused = scope === 'section' && selectedSectionId === sec.id;
                    return (
                      <div
                        key={sec.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          setScope('section');
                          setSelectedSectionId(sec.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            setScope('section');
                            setSelectedSectionId(sec.id);
                          }
                        }}
                        style={{
                          backgroundColor:
                            rSec.background !== 'transparent' ? rSec.background : rSec.surface,
                          backgroundImage: rSec.gradient || undefined,
                          color: rSec.textColor,
                          borderColor: isFocused ? resolvedPage.colors.accent : rSec.borderColor,
                          borderRadius: `${rSec.borderRadiusPx}px`,
                          padding: `${Math.min(20, Math.max(10, rSec.paddingPx * 0.65))}px`,
                          opacity: rSec.visible ? 1 : 0.4,
                        }}
                        className="border cursor-pointer transition-all space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <strong style={{ color: rSec.textColor }}>
                            {isAr ? sec.nameAr : sec.nameEn}
                          </strong>
                          <span className="text-[10px] font-mono opacity-75">
                            {rSec.visible ? rSec.hoverBehavior : 'Hidden'}
                          </span>
                        </div>

                        {/* Interactive Sample Component inside Section */}
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setScope('component');
                              setSelectedComponentId('button');
                            }}
                            style={{
                              backgroundColor: resolvedComponent.accentColor,
                              color: '#FFFFFF',
                              borderRadius: `${resolvedComponent.radiusPx}px`,
                              fontWeight: resolvedComponent.fontWeight,
                            }}
                            className="px-3 py-1 text-[11px] cursor-pointer"
                          >
                            {isAr ? 'زر رئيسي' : 'Primary Button'}
                          </button>
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              setScope('component');
                              setSelectedComponentId('badge');
                            }}
                            style={{
                              borderColor: resolvedComponent.borderColor,
                              borderWidth: `${resolvedComponent.borderWidthPx}px`,
                              borderRadius: `${resolvedComponent.radiusPx}px`,
                              color: resolvedComponent.accentColor,
                            }}
                            className="px-2.5 py-0.5 text-[10px] font-semibold border cursor-pointer"
                          >
                            {isAr ? 'شارة' : 'Badge'}
                          </div>
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              setScope('component');
                              setSelectedComponentId('input');
                            }}
                            style={{
                              borderColor: resolvedComponent.borderColor,
                              borderRadius: `${resolvedComponent.radiusPx}px`,
                            }}
                            className="px-2.5 py-0.5 text-[10px] border opacity-80 cursor-pointer"
                          >
                            {isAr ? 'حقل إدخال' : 'Input'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: 8-Tab Visual Property Inspector */}
          <div className="xl:col-span-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 space-y-4 text-xs">
            {/* Inspector Actions Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cmd-border)] pb-3">
              <div>
                <strong className="block text-sm font-semibold">
                  {scope === 'page'
                    ? selectedPageId
                    : scope === 'section'
                    ? selectedSectionId
                    : selectedComponentId}
                </strong>
                <div className="mt-1">
                  {scope === 'page'
                    ? renderInheritanceMark(resolvedPage.overriddenKeys.length > 0)
                    : scope === 'section'
                    ? renderInheritanceMark(resolvedSection.overriddenCount > 0)
                    : renderInheritanceMark(resolvedComponent.isCustomized)}
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={handleCopyCurrentStyle}
                  title={isAr ? 'نسخ النمط' : 'Copy Style'}
                  className="inline-flex h-8 items-center gap-1 rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 font-semibold cursor-pointer"
                >
                  <Copy size={12} />
                  <span>{isAr ? 'نسخ' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  disabled={!clipboardStyle || clipboardStyle.scope !== scope}
                  onClick={handlePasteStyle}
                  title={isAr ? 'لصق النمط' : 'Paste Style'}
                  className="inline-flex h-8 items-center gap-1 rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 font-semibold disabled:opacity-40 cursor-pointer"
                >
                  <Clipboard size={12} />
                  <span>{isAr ? 'لصق' : 'Paste'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (scope === 'page') resetPageOverride();
                    else if (scope === 'section') resetSectionOverride();
                    else resetComponentOverride();
                  }}
                  title={isAr ? 'استعادة الموروث' : 'Reset to Parent'}
                  className="inline-flex h-8 items-center gap-1 rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 text-red-500 font-semibold cursor-pointer"
                >
                  <RotateCcw size={12} />
                  <span>{isAr ? 'استعادة' : 'Reset'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (scope === 'page') {
                      onAddFavorite(
                        'palette',
                        `Page ${selectedPageId}`,
                        studio.pageOverrides[selectedPageId] || {}
                      );
                    } else if (scope === 'section') {
                      onAddFavorite(
                        'section',
                        `Section ${selectedSectionId}`,
                        studio.sectionOverrides[selectedSectionId] || {}
                      );
                    } else {
                      onAddFavorite(
                        'component',
                        `Component ${selectedComponentId}`,
                        studio.componentOverrides[selectedComponentId] || {}
                      );
                    }
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] hover:border-[var(--cmd-accent)] cursor-pointer"
                  title={isAr ? 'حفظ في المفضلة' : 'Save Style to Favorites'}
                >
                  <Heart size={12} />
                </button>
              </div>
            </div>

            {/* 8 Inspector Tabs */}
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'appearance' as InspectorTabId, en: 'Appearance', ar: 'المظهر' },
                  { id: 'color' as InspectorTabId, en: 'Color', ar: 'الألوان' },
                  { id: 'typography' as InspectorTabId, en: 'Type', ar: 'الخط' },
                  { id: 'layout' as InspectorTabId, en: 'Layout', ar: 'التخطيط' },
                  { id: 'motion' as InspectorTabId, en: 'Motion', ar: 'الحركة' },
                  { id: 'interaction' as InspectorTabId, en: 'Interact', ar: 'التفاعل' },
                  { id: 'responsive' as InspectorTabId, en: 'Viewport', ar: 'الشاشات' },
                  { id: 'advanced' as InspectorTabId, en: 'Advanced', ar: 'متقدم' },
                ]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setInspectorTab(tab.id)}
                  className={`rounded px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                    inspectorTab === tab.id
                      ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                      : 'bg-[var(--cmd-bg)] text-[var(--cmd-muted)] hover:text-[var(--cmd-text)]'
                  }`}
                >
                  {isAr ? tab.ar : tab.en}
                </button>
              ))}
            </div>

            {/* Inspector Body based on Scope + Tab */}
            <div className="space-y-4">
              {inspectorTab === 'appearance' && (
                <>
                  {scope === 'page' && (
                    <div className="space-y-3">
                      <label className="block space-y-1">
                        <span className="font-semibold">{isAr ? 'أسلوب البطاقات' : 'Page Card Style'}</span>
                        <select
                          value={pageOverride?.cardStyle ?? 'bordered'}
                          onChange={(e) =>
                            patchPageOverride({
                              cardStyle: e.target.value as PageCustomizationOverride['cardStyle'],
                            })
                          }
                          className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2"
                        >
                          <option value="bordered">Bordered</option>
                          <option value="elevated">Elevated</option>
                          <option value="glass">Glass</option>
                          <option value="flat">Flat</option>
                        </select>
                      </label>
                      <label className="block space-y-1">
                        <div className="flex justify-between">
                          <span>{isAr ? 'شدة الظلال' : 'Shadow Intensity'}</span>
                          <span className="font-mono">{resolvedPage.shadowIntensity}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={resolvedPage.shadowIntensity}
                          onChange={(e) =>
                            patchPageOverride({ shadowIntensity: Number(e.target.value) })
                          }
                          className="w-full accent-[var(--cmd-primary)]"
                        />
                      </label>
                    </div>
                  )}

                  {scope === 'section' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{isAr ? 'ظهور القسم' : 'Section Visibility'}</span>
                        <button
                          type="button"
                          onClick={() =>
                            patchSectionOverride({ visible: !resolvedSection.visible })
                          }
                          className="inline-flex items-center gap-1 rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 py-1 font-semibold cursor-pointer"
                        >
                          {resolvedSection.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                          <span>{resolvedSection.visible ? (isAr ? 'ظاهر' : 'Visible') : isAr ? 'مخفي' : 'Hidden'}</span>
                        </button>
                      </div>
                      <label className="block space-y-1">
                        <div className="flex justify-between">
                          <span>{isAr ? 'استدارة حواف القسم' : 'Section Radius'}</span>
                          <span className="font-mono">{resolvedSection.borderRadiusPx}px</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={28}
                          value={resolvedSection.borderRadiusPx}
                          onChange={(e) =>
                            patchSectionOverride({ borderRadiusPx: Number(e.target.value) })
                          }
                          className="w-full accent-[var(--cmd-primary)]"
                        />
                      </label>
                    </div>
                  )}

                  {scope === 'component' && (
                    <div className="space-y-3">
                      <label className="block space-y-1">
                        <div className="flex justify-between">
                          <span>{isAr ? 'استدارة المكون' : 'Component Radius'}</span>
                          <span className="font-mono">{resolvedComponent.radiusPx}px</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={28}
                          value={resolvedComponent.radiusPx}
                          onChange={(e) =>
                            patchComponentOverride({ radiusPx: Number(e.target.value) })
                          }
                          className="w-full accent-[var(--cmd-primary)]"
                        />
                      </label>
                      <label className="block space-y-1">
                        <div className="flex justify-between">
                          <span>{isAr ? 'سمك الحدود' : 'Border Width'}</span>
                          <span className="font-mono">{resolvedComponent.borderWidthPx}px</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={4}
                          value={resolvedComponent.borderWidthPx}
                          onChange={(e) =>
                            patchComponentOverride({ borderWidthPx: Number(e.target.value) })
                          }
                          className="w-full accent-[var(--cmd-primary)]"
                        />
                      </label>
                    </div>
                  )}
                </>
              )}

              {inspectorTab === 'color' && (
                <div className="space-y-3">
                  {scope === 'page' && (
                    <>
                      {(
                        [
                          { k: 'primary', en: 'Page Primary', ar: 'اللون الأساسي' },
                          { k: 'accent', en: 'Page Accent', ar: 'لون التمييز' },
                          { k: 'background', en: 'Page Background', ar: 'الخلفية' },
                          { k: 'surface', en: 'Page Surface', ar: 'السطح' },
                        ] as const
                      ).map((row) => (
                        <div key={row.k} className="flex items-center justify-between gap-2">
                          <span>{isAr ? row.ar : row.en}</span>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="color"
                              value={resolvedPage.colors[row.k]}
                              onChange={(e) =>
                                patchPageOverride({
                                  paletteOverride: {
                                    ...(pageOverride?.paletteOverride || {}),
                                    [row.k]: normalizeHex(e.target.value),
                                  },
                                })
                              }
                              className="h-7 w-9 rounded border border-[var(--cmd-border)] cursor-pointer bg-transparent"
                            />
                            <span dir="ltr" className="font-mono text-[11px]">
                              {resolvedPage.colors[row.k]}
                            </span>
                          </div>
                        </div>
                      ))}
                    </>
                  )}

                  {scope === 'section' && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span>{isAr ? 'لون سطح القسم' : 'Section Surface'}</span>
                        <input
                          type="color"
                          value={normalizeHex(resolvedSection.surface)}
                          onChange={(e) =>
                            patchSectionOverride({ surface: normalizeHex(e.target.value) })
                          }
                          className="h-7 w-10 rounded border border-[var(--cmd-border)] cursor-pointer"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span>{isAr ? 'لون نص القسم' : 'Section Text'}</span>
                        <input
                          type="color"
                          value={normalizeHex(resolvedSection.textColor)}
                          onChange={(e) =>
                            patchSectionOverride({ textColor: normalizeHex(e.target.value) })
                          }
                          className="h-7 w-10 rounded border border-[var(--cmd-border)] cursor-pointer"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span>{isAr ? 'لون حدود القسم' : 'Section Border'}</span>
                        <input
                          type="color"
                          value={normalizeHex(resolvedSection.borderColor)}
                          onChange={(e) =>
                            patchSectionOverride({ borderColor: normalizeHex(e.target.value) })
                          }
                          className="h-7 w-10 rounded border border-[var(--cmd-border)] cursor-pointer"
                        />
                      </div>
                      <label className="block space-y-1">
                        <span>{isAr ? 'تدرج خلفي اختياري (CSS)' : 'Optional CSS Gradient'}</span>
                        <input
                          dir="ltr"
                          type="text"
                          value={activeSectionOverride?.gradient ?? ''}
                          placeholder="linear-gradient(135deg, ...)"
                          onChange={(e) => patchSectionOverride({ gradient: e.target.value })}
                          className="w-full min-h-[32px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 font-mono text-[11px]"
                        />
                      </label>
                    </>
                  )}

                  {scope === 'component' && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span>{isAr ? 'لون تمييز المكون' : 'Component Accent'}</span>
                        <input
                          type="color"
                          value={normalizeHex(resolvedComponent.accentColor)}
                          onChange={(e) =>
                            patchComponentOverride({ accentColor: normalizeHex(e.target.value) })
                          }
                          className="h-7 w-10 rounded border border-[var(--cmd-border)] cursor-pointer"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span>{isAr ? 'لون خلفية المكون' : 'Component Surface'}</span>
                        <input
                          type="color"
                          value={normalizeHex(resolvedComponent.surfaceBg)}
                          onChange={(e) =>
                            patchComponentOverride({ surfaceBg: normalizeHex(e.target.value) })
                          }
                          className="h-7 w-10 rounded border border-[var(--cmd-border)] cursor-pointer"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span>{isAr ? 'لون حدود المكون' : 'Component Border'}</span>
                        <input
                          type="color"
                          value={normalizeHex(resolvedComponent.borderColor)}
                          onChange={(e) =>
                            patchComponentOverride({ borderColor: normalizeHex(e.target.value) })
                          }
                          className="h-7 w-10 rounded border border-[var(--cmd-border)] cursor-pointer"
                        />
                      </div>
                    </>
                  )}
                </div>
              )}

              {inspectorTab === 'typography' && (
                <div className="space-y-3">
                  {scope === 'page' && (
                    <label className="block space-y-1">
                      <div className="flex justify-between">
                        <span className="flex items-center gap-1">
                          <Type size={12} />
                          {isAr ? 'مقياس خط الصفحة' : 'Page Typography Scale'}
                        </span>
                        <span className="font-mono">{resolvedPage.typographyScale}%</span>
                      </div>
                      <input
                        type="range"
                        min={88}
                        max={120}
                        value={resolvedPage.typographyScale}
                        onChange={(e) =>
                          patchPageOverride({ typographyScale: Number(e.target.value) })
                        }
                        className="w-full accent-[var(--cmd-primary)]"
                      />
                    </label>
                  )}

                  {scope === 'section' && (
                    <label className="block space-y-1">
                      <div className="flex justify-between">
                        <span>{isAr ? 'مقياس خط القسم' : 'Section Typography Scale'}</span>
                        <span className="font-mono">{resolvedSection.typographyScale}%</span>
                      </div>
                      <input
                        type="range"
                        min={85}
                        max={125}
                        value={resolvedSection.typographyScale}
                        onChange={(e) =>
                          patchSectionOverride({ typographyScale: Number(e.target.value) })
                        }
                        className="w-full accent-[var(--cmd-primary)]"
                      />
                    </label>
                  )}

                  {scope === 'component' && (
                    <label className="block space-y-1">
                      <span>{isAr ? 'سُمك خط المكون' : 'Component Font Weight'}</span>
                      <select
                        value={resolvedComponent.fontWeight}
                        onChange={(e) =>
                          patchComponentOverride({
                            fontWeight: e.target.value as ComponentCustomizationOverride['fontWeight'],
                          })
                        }
                        className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2"
                      >
                        <option value="400">Regular (400)</option>
                        <option value="500">Medium (500)</option>
                        <option value="600">Semibold (600)</option>
                        <option value="700">Bold (700)</option>
                      </select>
                    </label>
                  )}
                </div>
              )}

              {inspectorTab === 'layout' && (
                <div className="space-y-3">
                  {scope === 'page' && (
                    <label className="block space-y-1">
                      <span>{isAr ? 'كثافة الصفحة' : 'Page Density'}</span>
                      <select
                        value={resolvedPage.density}
                        onChange={(e) =>
                          patchPageOverride({
                            density: e.target.value as 'compact' | 'spacious',
                          })
                        }
                        className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2"
                      >
                        <option value="spacious">{isAr ? 'رحب' : 'Spacious'}</option>
                        <option value="compact">{isAr ? 'مكثّف' : 'Compact'}</option>
                      </select>
                    </label>
                  )}

                  {scope === 'section' && (
                    <>
                      <label className="block space-y-1">
                        <div className="flex justify-between">
                          <span>{isAr ? 'الحشوة الداخلية (Padding)' : 'Section Padding'}</span>
                          <span className="font-mono">{resolvedSection.paddingPx}px</span>
                        </div>
                        <input
                          type="range"
                          min={8}
                          max={36}
                          value={resolvedSection.paddingPx}
                          onChange={(e) =>
                            patchSectionOverride({ paddingPx: Number(e.target.value) })
                          }
                          className="w-full accent-[var(--cmd-primary)]"
                        />
                      </label>
                      <label className="block space-y-1">
                        <div className="flex justify-between">
                          <span>{isAr ? 'تباعد العناصر' : 'Inner Spacing'}</span>
                          <span className="font-mono">{resolvedSection.spacingPx}px</span>
                        </div>
                        <input
                          type="range"
                          min={6}
                          max={28}
                          value={resolvedSection.spacingPx}
                          onChange={(e) =>
                            patchSectionOverride({ spacingPx: Number(e.target.value) })
                          }
                          className="w-full accent-[var(--cmd-primary)]"
                        />
                      </label>
                    </>
                  )}

                  {scope === 'component' && (
                    <label className="block space-y-1">
                      <div className="flex justify-between">
                        <span>{isAr ? 'نسبة الحشوة للمكون' : 'Component Padding Scale'}</span>
                        <span className="font-mono">{resolvedComponent.paddingScale}%</span>
                      </div>
                      <input
                        type="range"
                        min={80}
                        max={130}
                        value={resolvedComponent.paddingScale}
                        onChange={(e) =>
                          patchComponentOverride({ paddingScale: Number(e.target.value) })
                        }
                        className="w-full accent-[var(--cmd-primary)]"
                      />
                    </label>
                  )}
                </div>
              )}

              {inspectorTab === 'motion' && (
                <div className="space-y-3">
                  {scope === 'page' && (
                    <>
                      <label className="block space-y-1">
                        <span>{isAr ? 'محرك خلفية هذه الصفحة' : 'Page Ambient Atmosphere'}</span>
                        <select
                          value={resolvedPage.atmosphereId}
                          onChange={(e) =>
                            patchPageOverride({
                              atmosphereId: e.target.value as MotionPresetId,
                            })
                          }
                          className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2"
                        >
                          {AMBIENT_ENGINES_20.map((eng) => (
                            <option key={eng.id} value={eng.id}>
                              {isAr ? eng.nameAr : eng.nameEn}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block space-y-1">
                        <span>{isAr ? 'انتقال هذه الصفحة' : 'Page Transition Style'}</span>
                        <select
                          value={resolvedPage.transitionId}
                          onChange={(e) =>
                            patchPageOverride({
                              transitionId: e.target.value as InterfaceTransitionId,
                            })
                          }
                          className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2"
                        >
                          {INTERFACE_TRANSITIONS_16.map((tr) => (
                            <option key={tr.id} value={tr.id}>
                              {isAr ? tr.nameAr : tr.nameEn}
                            </option>
                          ))}
                        </select>
                      </label>
                    </>
                  )}

                  {scope === 'section' && (
                    <label className="block space-y-1">
                      <span>{isAr ? 'حركة دخول القسم' : 'Section Entrance Behavior'}</span>
                      <select
                        value={resolvedSection.entranceBehavior}
                        onChange={(e) =>
                          patchSectionOverride({
                            entranceBehavior: e.target.value as SectionCustomizationOverride['entranceBehavior'],
                          })
                        }
                        className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2"
                      >
                        <option value="fade_rise">Fade & Rise</option>
                        <option value="spring_pop">Spring Pop</option>
                        <option value="slide_crisp">Crisp Slide</option>
                        <option value="instant">Instant</option>
                      </select>
                    </label>
                  )}

                  {scope === 'component' && (
                    <p className="text-[11px] text-[var(--cmd-muted)]">
                      {isAr
                        ? 'يُضبط تفاعل التحويم للمكون من تبويب التفاعل (Interact).'
                        : 'Configure hover transforms for this component under the Interact tab.'}
                    </p>
                  )}
                </div>
              )}

              {inspectorTab === 'interaction' && (
                <div className="space-y-3">
                  {scope === 'section' && (
                    <label className="block space-y-1">
                      <span>{isAr ? 'تفاعل المؤشر على القسم' : 'Section Hover Behavior'}</span>
                      <select
                        value={resolvedSection.hoverBehavior}
                        onChange={(e) =>
                          patchSectionOverride({
                            hoverBehavior: e.target.value as SectionCustomizationOverride['hoverBehavior'],
                          })
                        }
                        className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2"
                      >
                        <option value="border">Border Highlight</option>
                        <option value="lift">Soft Lift</option>
                        <option value="glow">Accent Glow</option>
                        <option value="scale">Micro Scale</option>
                        <option value="none">Static (None)</option>
                      </select>
                    </label>
                  )}

                  {scope === 'component' && (
                    <label className="block space-y-1">
                      <span>{isAr ? 'سلوك تحويم المكون' : 'Component Hover Effect'}</span>
                      <select
                        value={resolvedComponent.hoverEffect}
                        onChange={(e) =>
                          patchComponentOverride({
                            hoverEffect: e.target.value as ComponentCustomizationOverride['hoverEffect'],
                          })
                        }
                        className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2"
                      >
                        <option value="lift">Lift</option>
                        <option value="glow">Glow</option>
                        <option value="scale">Scale</option>
                        <option value="border">Border</option>
                        <option value="none">None</option>
                      </select>
                    </label>
                  )}

                  {scope === 'page' && (
                    <label className="block space-y-1">
                      <div className="flex justify-between">
                        <span>{isAr ? 'توهج التفاعل' : 'Interactive Glow Strength'}</span>
                        <span className="font-mono">{pageOverride?.glowIntensity ?? 45}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={pageOverride?.glowIntensity ?? 45}
                        onChange={(e) =>
                          patchPageOverride({ glowIntensity: Number(e.target.value) })
                        }
                        className="w-full accent-[var(--cmd-primary)]"
                      />
                    </label>
                  )}
                </div>
              )}

              {inspectorTab === 'responsive' && (
                <div className="space-y-3">
                  <p className="text-[11px] text-[var(--cmd-muted)] leading-relaxed">
                    {isAr
                      ? `المعاينة مضبوطة حالياً على عرض ${viewportWidth}px. يمكنك تعديل عدد أعمدة القسم أو التبديل بين المقاسات بالأعلى.`
                      : `Preview canvas is currently testing ${viewportWidth}px width. Switch viewport breakpoints above to validate layout wrapping.`}
                  </p>
                  {scope === 'section' && (
                    <label className="block space-y-1">
                      <span>{isAr ? 'توزيع أعمدة القسم' : 'Section Layout Columns'}</span>
                      <select
                        value={activeSectionOverride?.layoutColumns ?? 'auto'}
                        onChange={(e) =>
                          patchSectionOverride({
                            layoutColumns: e.target.value as SectionCustomizationOverride['layoutColumns'],
                          })
                        }
                        className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2"
                      >
                        <option value="auto">Auto</option>
                        <option value="1">1 Column</option>
                        <option value="2">2 Columns</option>
                        <option value="3">3 Columns</option>
                      </select>
                    </label>
                  )}
                </div>
              )}

              {inspectorTab === 'advanced' && (
                <div className="space-y-2">
                  <span className="font-semibold block">
                    {isAr ? 'مفاتيح التخصيص الموروثة والمعدّلة (JSON)' : 'Resolved Override Snapshot'}
                  </span>
                  <pre
                    dir="ltr"
                    className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5 font-mono text-[10px] overflow-x-auto max-h-[200px]"
                  >
                    {JSON.stringify(
                      scope === 'page'
                        ? studio.pageOverrides[selectedPageId] || { inheritedFrom: 'global' }
                        : scope === 'section'
                        ? studio.sectionOverrides[selectedSectionId] || {
                            inheritedFrom: `page:${selectedPageId}`,
                          }
                        : studio.componentOverrides[selectedComponentId] || {
                            inheritedFrom: 'global',
                          },
                      null,
                      2
                    )}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Style Transfer Engine */
        <div
          data-testid="style-transfer-panel"
          className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-5 text-xs"
        >
          <div className="space-y-1 border-b border-[var(--cmd-border)] pb-3">
            <h3 className="font-display text-lg font-semibold flex items-center gap-2">
              <Palette size={16} className="text-[var(--cmd-accent)]" />
              <span>{isAr ? 'محرك نقل الأنماط الانتقائي' : 'Selective Style Transfer Engine'}</span>
            </h3>
            <p className="text-[var(--cmd-muted)]">
              {isAr
                ? 'انسخ الألوان والظلال والخطوط والحركة من صفحة أو قسم أو مكون أو ملف تعريف إلى هدف آخر مع الحفاظ على بنية المحتوى والتخطيط.'
                : 'Transfer selected visual properties between pages, sections, components, or from a saved profile without overwriting structural layout.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="space-y-1.5">
              <span className="font-semibold">{isAr ? 'نطاق النقل' : 'Transfer Scope'}</span>
              <select
                value={transferKind}
                onChange={(e) => {
                  const nextKind = e.target.value as typeof transferKind;
                  setTransferKind(nextKind);
                  if (nextKind === 'page') {
                    setTransferSourceId('home');
                    setTransferTargetId('catalog');
                  } else if (nextKind === 'section') {
                    setTransferSourceId('welcome_banner');
                    setTransferTargetId('ecosystem_overview');
                  } else if (nextKind === 'component') {
                    setTransferSourceId('card');
                    setTransferTargetId('stat_panel');
                  } else {
                    setTransferSourceId(studio.profiles[0]?.id ?? 'prof-emerald-signature');
                    setTransferTargetId('home');
                  }
                }}
                className="w-full min-h-[38px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              >
                <option value="page">{isAr ? 'صفحة ← صفحة' : 'Page → Page'}</option>
                <option value="section">{isAr ? 'قسم ← قسم' : 'Section → Section'}</option>
                <option value="component">{isAr ? 'مكون ← مكون' : 'Component → Component'}</option>
                <option value="profile">{isAr ? 'ملف ← صفحة' : 'Profile → Page'}</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="font-semibold">{isAr ? 'المصدر (Source)' : 'Source'}</span>
              <select
                value={transferSourceId}
                onChange={(e) => setTransferSourceId(e.target.value)}
                className="w-full min-h-[38px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              >
                {transferKind === 'page' &&
                  STUDIO_PAGE_CATALOG.map((p) => (
                    <option key={p.id} value={p.id}>
                      {isAr ? p.nameAr : p.nameEn}
                    </option>
                  ))}
                {transferKind === 'section' &&
                  STUDIO_SECTION_CATALOG.map((s) => (
                    <option key={s.id} value={s.id}>
                      {isAr ? s.nameAr : s.nameEn}
                    </option>
                  ))}
                {transferKind === 'component' &&
                  STUDIO_COMPONENT_CATALOG.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isAr ? c.nameAr : c.nameEn}
                    </option>
                  ))}
                {transferKind === 'profile' &&
                  studio.profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="font-semibold">{isAr ? 'الهدف (Target)' : 'Target'}</span>
              <select
                value={transferTargetId}
                onChange={(e) => setTransferTargetId(e.target.value)}
                className="w-full min-h-[38px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              >
                {(transferKind === 'page' || transferKind === 'profile') &&
                  STUDIO_PAGE_CATALOG.map((p) => (
                    <option key={p.id} value={p.id}>
                      {isAr ? p.nameAr : p.nameEn}
                    </option>
                  ))}
                {transferKind === 'section' &&
                  STUDIO_SECTION_CATALOG.map((s) => (
                    <option key={s.id} value={s.id}>
                      {isAr ? s.nameAr : s.nameEn}
                    </option>
                  ))}
                {transferKind === 'component' &&
                  STUDIO_COMPONENT_CATALOG.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isAr ? c.nameAr : c.nameEn}
                    </option>
                  ))}
              </select>
            </label>
          </div>

          <div className="space-y-2">
            <span className="font-semibold block">
              {isAr ? 'مجموعات الخصائص المراد نقلها' : 'Property Groups to Transfer'}
            </span>
            <div className="flex flex-wrap gap-2">
              {TRANSFER_GROUPS.map((grp) => {
                const checked = transferGroups.includes(grp.id);
                return (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => toggleTransferGroup(grp.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
                      checked
                        ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                        : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]'
                    }`}
                  >
                    {checked && <Check size={12} />}
                    <span>{isAr ? grp.ar : grp.en}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <strong className="block font-semibold">
                {isAr ? 'ملخص المعاينة قبل التطبيق:' : 'Pre-Apply Transfer Preview:'}
              </strong>
              <span className="text-[var(--cmd-muted)]">
                {transferSourceId} → {transferTargetId} · {transferPreviewSummary}
              </span>
            </div>

            <button
              type="button"
              disabled={transferGroups.length === 0}
              onClick={handleExecuteStyleTransfer}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-4 font-semibold text-[var(--cmd-on-primary)] disabled:opacity-45 cursor-pointer"
            >
              <span>{isAr ? 'تطبيق النقل الانتقائي' : 'Apply Selective Transfer'}</span>
              <ArrowRight size={14} className={isAr ? 'rotate-180' : ''} />
            </button>
          </div>

          {transferDoneMsg && (
            <p className="text-xs font-semibold text-[var(--cmd-primary)] flex items-center gap-1.5">
              <Check size={14} />
              <span>{transferDoneMsg}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
};
