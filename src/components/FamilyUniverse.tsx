import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  ExternalLink,
  GitBranch,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Scale,
  Search,
  SkipForward,
  Sparkles,
  Tv,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { AppCategory, ApplicationItem, DownloadButtonSettings, Language } from '../types/ecosystem';
import { DEFAULT_DOWNLOAD_BUTTON_SETTINGS } from '../types/ecosystem';
import type { MotionConfig } from '../types/studio';
import type {
  UniverseDiscoveryMode,
  UniverseNodeLayout,
  UniverseVisualState,
} from '../types/universe';
import {
  GUIDED_UNIVERSE_TOUR,
  buildUniverseNodes,
  deriveAppRelationships,
  filterUniverseNodes,
} from '../data/universeData';
import { useResolvedCopy } from '../context/SiteLiveContentContext';
import { isSafeExternalUrl } from '../utils/validation';
import { GeometricLogo } from './GeometricLogo';
import { AppIcon } from './AppIcon';
import { AppArtwork } from './AppArtwork';
import { StyledDownloadButton } from './StyledDownloadButton';

interface FamilyUniverseProps {
  lang: Language;
  sanctuaryMode: boolean;
  motionConfig: MotionConfig;
  reducedMotion: boolean;
  applications: ApplicationItem[];
  downloadSettings?: DownloadButtonSettings;
  isFullPage?: boolean;
  onExpandUniverse?: () => void;
  onExitFullUniverse?: () => void;
  onInspectApp: (app: ApplicationItem) => void;
  onLaunchTheater: (app: ApplicationItem) => void;
  onOpenExhibition: (initialApp?: ApplicationItem) => void;
  onOpenComparison: () => void;
  onNavigateToDownload?: (app: ApplicationItem) => void;
  onFilterCatalogCategory?: (cat: AppCategory) => void;
}

const CATEGORIES: Array<AppCategory | 'all'> = [
  'all',
  'lifestyle',
  'utility',
  'entertainment',
  'productivity',
  'creative',
  'education',
];

const DISCOVERY_MODES: UniverseDiscoveryMode[] = [
  'free',
  'tour',
  'featured',
  'updated',
  'available',
  'upcoming',
];

const VISUAL_STATES: UniverseVisualState[] = [
  'exploration',
  'focus',
  'discovery',
  'overview',
  'reduced',
];

export const FamilyUniverse: React.FC<FamilyUniverseProps> = ({
  lang,
  sanctuaryMode,
  motionConfig,
  reducedMotion,
  applications,
  downloadSettings = DEFAULT_DOWNLOAD_BUTTON_SETTINGS,
  isFullPage = false,
  onExpandUniverse,
  onExitFullUniverse,
  onInspectApp,
  onLaunchTheater,
  onOpenExhibition,
  onOpenComparison,
  onNavigateToDownload,
}) => {
  const t = useResolvedCopy(lang);
  const isRtl = lang === 'ar';

  const stageRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const panDragRef = useRef<{
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
    moved: boolean;
  } | null>(null);

  const [selectedAppId, setSelectedAppId] = useState<string | null>(
    () => applications.find((a) => a.featured)?.id ?? applications[0]?.id ?? null
  );
  const [hoveredAppId, setHoveredAppId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<AppCategory | 'all'>('all');
  const [discoveryMode, setDiscoveryMode] = useState<UniverseDiscoveryMode>('free');
  const [visualState, setVisualState] = useState<UniverseVisualState>(
    reducedMotion ? 'reduced' : 'exploration'
  );
  const [showRelationships, setShowRelationships] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [showUnlinkedNotice, setShowUnlinkedNotice] = useState(false);

  // Guided Tour state
  const [tourStepIdx, setTourStepIdx] = useState(0);
  const [tourAutoPlay, setTourAutoPlay] = useState(false);

  const nodes = useMemo(() => buildUniverseNodes(applications), [applications]);
  const relationships = useMemo(() => deriveAppRelationships(applications), [applications]);

  const matchingNodes = useMemo(
    () => filterUniverseNodes(nodes, searchQuery, discoveryMode, selectedCategory),
    [nodes, searchQuery, discoveryMode, selectedCategory]
  );

  const matchingIdSet = useMemo(
    () => new Set(matchingNodes.map((n) => n.appId)),
    [matchingNodes]
  );

  const selectedNode = useMemo(
    () => nodes.find((n) => n.appId === selectedAppId) ?? null,
    [nodes, selectedAppId]
  );

  const activeVisualState: UniverseVisualState = reducedMotion ? 'reduced' : visualState;
  const effectiveStatic = activeVisualState === 'reduced' || reducedMotion;

  // Keep selected node synced if applications list updates
  useEffect(() => {
    if (selectedAppId && !nodes.some((n) => n.appId === selectedAppId)) {
      setSelectedAppId(nodes[0]?.appId ?? null);
    }
  }, [nodes, selectedAppId]);

  // Keyboard shortcut: '/' focuses universe search cleanly when not typing elsewhere
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (!inInput && e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !e.shiftKey
      ) {
        if (isFullPage) {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullPage]);

  // Center camera onto a specific node softly
  const focusNodeCamera = useCallback(
    (node: UniverseNodeLayout | null) => {
      setShowUnlinkedNotice(false);
      if (!node) {
        setZoom(1);
        setPan({ x: 0, y: 0 });
        return;
      }
      setSelectedAppId(node.appId);
      // Slight gentle camera pull toward node
      const targetZoom = 1.12;
      const dx = (50 - node.x) * 3.1;
      const dy = (50 - node.y) * 2.4;
      setZoom(targetZoom);
      setPan({ x: Math.round(dx), y: Math.round(dy) });
    },
    []
  );

  // Sync guided tour step state
  useEffect(() => {
    if (discoveryMode !== 'tour') return;
    const step = GUIDED_UNIVERSE_TOUR[tourStepIdx];
    if (!step) return;

    if (!reducedMotion) {
      setVisualState(step.visualState);
    }
    if (typeof step.showRelationships === 'boolean') {
      setShowRelationships(step.showRelationships);
    }

    if (step.focusAppId) {
      const match = nodes.find(
        (n) => n.app.slug === step.focusAppId || n.appId === step.focusAppId
      );
      if (match) {
        focusNodeCamera(match);
      }
    } else {
      setZoom(step.visualState === 'overview' ? 0.92 : 1);
      setPan({ x: 0, y: 0 });
    }
  }, [discoveryMode, tourStepIdx, nodes, reducedMotion, focusNodeCamera]);

  // Tour auto-advance timer
  useEffect(() => {
    if (discoveryMode !== 'tour' || !tourAutoPlay) return;
    const timer = window.setInterval(() => {
      setTourStepIdx((prev) => {
        if (prev >= GUIDED_UNIVERSE_TOUR.length - 1) {
          setTourAutoPlay(false);
          return prev;
        }
        return prev + 1;
      });
    }, 5200);
    return () => window.clearInterval(timer);
  }, [discoveryMode, tourAutoPlay]);

  const handleResetCamera = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setVisualState(reducedMotion ? 'reduced' : 'exploration');
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only pan if user grabs canvas backdrop directly (not a node button)
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsPanning(true);
    panDragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
      moved: false,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const meta = panDragRef.current;
    if (!meta) return;
    const dx = e.clientX - meta.startX;
    const dy = e.clientY - meta.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      meta.moved = true;
    }
    setPan({
      x: Math.max(-220, Math.min(220, Math.round(meta.origPanX + dx))),
      y: Math.max(-160, Math.min(160, Math.round(meta.origPanY + dy))),
    });
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsPanning(false);
    panDragRef.current = null;
  };

  const activeNodeRelations = useMemo(() => {
    if (!selectedNode) return [];
    return relationships
      .filter((r) => r.fromId === selectedNode.appId || r.toId === selectedNode.appId)
      .map((rel) => {
        const peerId = rel.fromId === selectedNode.appId ? rel.toId : rel.fromId;
        const peerNode = nodes.find((n) => n.appId === peerId) ?? null;
        return peerNode ? { rel, peerNode } : null;
      })
      .filter((item): item is { rel: (typeof relationships)[number]; peerNode: UniverseNodeLayout } => Boolean(item));
  }, [selectedNode, relationships, nodes]);

  const handleInstallSelected = (app: ApplicationItem) => {
    if (isSafeExternalUrl(app.downloadUrl) && onNavigateToDownload) {
      onNavigateToDownload(app);
      return;
    }
    setShowUnlinkedNotice((prev) => !prev);
  };

  const currentTourStep = GUIDED_UNIVERSE_TOUR[tourStepIdx];

  return (
    <section
      id="explore"
      data-testid="family-universe-section"
      className={`border-b border-[var(--fa-border)] bg-[var(--fa-bg-alt)] text-[var(--fa-text)] transition-colors duration-300 ${
        isFullPage ? 'min-h-[calc(100vh-4rem)] py-8 sm:py-12' : 'py-14 sm:py-20 lg:py-24'
      }`}
    >
      <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-wider text-[var(--fa-accent)] uppercase">
              {t.universe.kicker}
            </p>
            <h2
              className="font-display text-3xl font-semibold tracking-tight sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {t.universe.title}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--fa-muted)]">
              {t.universe.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="universe-exhibition-btn"
              onClick={() => onOpenExhibition(selectedNode?.app)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] px-4 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer transition-colors"
            >
              <Tv size={14} className="text-[var(--fa-accent)]" />
              <span>{t.universe.exhibitionBtn}</span>
            </button>

            <button
              type="button"
              data-testid="universe-compare-btn"
              onClick={onOpenComparison}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] px-4 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer transition-colors"
            >
              <Scale size={14} className="text-[var(--fa-primary)]" />
              <span>{t.universe.compareBtn}</span>
            </button>

            {isFullPage && onExitFullUniverse ? (
              <button
                type="button"
                onClick={onExitFullUniverse}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[var(--fa-primary)] px-4 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
              >
                <Minimize2 size={14} />
                <span>{t.universe.backHomeBtn}</span>
              </button>
            ) : (
              onExpandUniverse && (
                <button
                  type="button"
                  data-testid="universe-expand-btn"
                  onClick={onExpandUniverse}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[var(--fa-primary)] px-4 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
                >
                  <Maximize2 size={14} />
                  <span>{t.universe.expandBtn}</span>
                </button>
              )
            )}
          </div>
        </div>

        {/* Discovery Mode, Search & Visual State Control Strip */}
        <div
          style={{ borderRadius: 'var(--fa-radius)' }}
          className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-4 space-y-3"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search inside Universe */}
            <div className="relative flex-1 max-w-md">
              <label htmlFor="universe-search" className="sr-only">
                {t.universe.searchPlaceholder}
              </label>
              <Search
                size={15}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 start-3.5 -translate-y-1/2 text-[var(--fa-muted)]"
              />
              <input
                ref={searchInputRef}
                id="universe-search"
                data-testid="universe-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value.trim()) {
                    setDiscoveryMode('free');
                  }
                }}
                placeholder={t.universe.searchPlaceholder}
                className="min-h-[42px] w-full rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] ps-10 pe-9 text-xs sm:text-sm text-[var(--fa-text)] placeholder:text-[var(--fa-muted)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 end-2.5 -translate-y-1/2 text-[var(--fa-muted)] hover:text-[var(--fa-text)] cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Discovery Mode Controls */}
            <div className="flex flex-wrap items-center gap-1.5">
              {DISCOVERY_MODES.map((mode) => {
                const active = discoveryMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    data-testid={`universe-mode-${mode}`}
                    onClick={() => {
                      setDiscoveryMode(mode);
                      if (mode === 'tour') {
                        setTourStepIdx(0);
                        setTourAutoPlay(false);
                      } else if (mode === 'featured') {
                        setVisualState(reducedMotion ? 'reduced' : 'discovery');
                      } else if (mode === 'free') {
                        setVisualState(reducedMotion ? 'reduced' : 'exploration');
                      }
                    }}
                    className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                        : 'border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] hover:border-[var(--fa-accent)]'
                    }`}
                  >
                    {t.universe.discoveryModes[mode]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Filter + Relationship Explorer + Visual State Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--fa-border)] pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                const label =
                  cat === 'all' ? t.catalog.categoryAll : t.catalog.categoryLabels[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[30px] rounded-lg px-2.5 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[var(--fa-accent)] text-[var(--fa-on-accent)] font-semibold'
                        : 'bg-[var(--fa-bg)] text-[var(--fa-muted)] hover:text-[var(--fa-text)] border border-[var(--fa-border)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="universe-relationships-toggle"
                onClick={() => setShowRelationships((prev) => !prev)}
                aria-pressed={showRelationships}
                className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  showRelationships
                    ? 'border-[var(--fa-accent)] bg-[var(--fa-accent)]/15 text-[var(--fa-accent)]'
                    : 'border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] hover:border-[var(--fa-accent)]'
                }`}
              >
                <GitBranch size={13} />
                <span>{t.universe.relationshipsToggle}</span>
              </button>

              <div className="hidden sm:flex items-center gap-1 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] p-0.5">
                {VISUAL_STATES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setVisualState(st);
                      if (st === 'overview') {
                        setZoom(0.88);
                        setPan({ x: 0, y: 0 });
                      } else if (st === 'focus' && selectedNode) {
                        focusNodeCamera(selectedNode);
                      } else if (st === 'exploration') {
                        setZoom(1);
                        setPan({ x: 0, y: 0 });
                      }
                    }}
                    className={`rounded-md px-2 py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
                      activeVisualState === st
                        ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                        : 'text-[var(--fa-muted)] hover:text-[var(--fa-text)]'
                    }`}
                  >
                    {t.universe.states[st]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Guided Discovery Tour Control Banner */}
          <AnimatePresence>
            {discoveryMode === 'tour' && currentTourStep && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                className="rounded-xl border border-[var(--fa-accent)]/55 bg-[var(--fa-bg)] p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--fa-accent)]">
                    <Sparkles size={14} />
                    <span>{t.universe.tour.bannerTitle}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {t.universe.tour.stepCounter(tourStepIdx + 1, GUIDED_UNIVERSE_TOUR.length)}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-[var(--fa-text)]">
                    {currentTourStep.title[lang]}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                    {currentTourStep.body[lang]}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setTourAutoPlay((p) => !p)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] px-3 text-xs font-semibold cursor-pointer"
                  >
                    {tourAutoPlay ? <Pause size={13} /> : <Play size={13} />}
                    <span>{tourAutoPlay ? t.universe.tour.pauseBtn : t.universe.tour.playBtn}</span>
                  </button>

                  <button
                    type="button"
                    disabled={tourStepIdx === 0}
                    onClick={() => setTourStepIdx((i) => Math.max(0, i - 1))}
                    className="min-h-[34px] rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    {t.universe.tour.prevBtn}
                  </button>

                  {tourStepIdx < GUIDED_UNIVERSE_TOUR.length - 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setTourStepIdx((i) => Math.min(GUIDED_UNIVERSE_TOUR.length - 1, i + 1))
                      }
                      className="min-h-[34px] rounded-lg bg-[var(--fa-primary)] px-3.5 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
                    >
                      {t.universe.tour.nextBtn}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setTourStepIdx(0)}
                      className="min-h-[34px] rounded-lg bg-[var(--fa-primary)] px-3.5 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
                    >
                      {t.universe.tour.restartBtn}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setTourAutoPlay(false);
                      setDiscoveryMode('free');
                      handleResetCamera();
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--fa-border)] px-3 text-xs font-medium text-[var(--fa-muted)] hover:text-[var(--fa-text)] cursor-pointer"
                  >
                    <SkipForward size={13} />
                    <span>{t.universe.tour.skipBtn}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Main Interactive Universe Stage + Inspector Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Desktop / Tablet Interactive Spatial Canvas Stage */}
          <div className="lg:col-span-8">
            <div
              ref={stageRef}
              data-testid="family-universe-stage"
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerUp}
              style={{
                borderRadius: 'var(--fa-radius)',
                touchAction: 'none',
              }}
              className={`relative hidden md:block ${
                isFullPage ? 'h-[620px]' : 'h-[540px]'
              } w-full overflow-hidden border border-[var(--fa-border-strong)] bg-[#0E241C] select-none ${
                isPanning ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {/* Geometric Universe Dot-Grid & Radial Lighting Backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(226, 192, 125, 0.55) 1px, transparent 1px)',
                  backgroundSize: '28px 28px',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: sanctuaryMode
                    ? 'radial-gradient(circle at 50% 50%, rgba(16,44,34,0.68) 0%, rgba(10,20,16,0.95) 78%)'
                    : 'radial-gradient(circle at 50% 50%, rgba(21,62,46,0.65) 0%, rgba(12,34,25,0.92) 80%)',
                }}
              />

              {/* Top-Right Camera Controls */}
              <div className="absolute top-3.5 end-3.5 z-30 flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0F241C]/85 p-1.5 text-white backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.75, Number((z + 0.18).toFixed(2))))}
                  aria-label={t.universe.zoomInBtn}
                  title={t.universe.zoomInBtn}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
                >
                  <ZoomIn size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.76, Number((z - 0.18).toFixed(2))))}
                  aria-label={t.universe.zoomOutBtn}
                  title={t.universe.zoomOutBtn}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
                >
                  <ZoomOut size={15} />
                </button>
                <button
                  type="button"
                  onClick={handleResetCamera}
                  aria-label={t.universe.resetCameraBtn}
                  title={t.universe.resetCameraBtn}
                  className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold hover:bg-white/10 cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span>{t.universe.resetCameraBtn}</span>
                </button>
              </div>

              {/* Camera Viewport Transform Layer */}
              <div
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transition:
                    isPanning || effectiveStatic
                      ? 'none'
                      : 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1)',
                  transformOrigin: '50% 50%',
                }}
                className="relative h-full w-full"
              >
                {/* SVG Concentric Orbits, Core Connections & Relationship Bezier Layer */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <ellipse
                    cx="50"
                    cy="50"
                    rx="27"
                    ry="34"
                    fill="none"
                    stroke="rgba(198,169,106,0.22)"
                    strokeWidth="0.22"
                    strokeDasharray="0.9 1.2"
                  />
                  <ellipse
                    cx="50"
                    cy="50"
                    rx="38"
                    ry="39"
                    fill="none"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="0.18"
                  />

                  {/* Lines from Core Anchor (50,50) to each Product Node */}
                  {nodes.map((node) => {
                    const isFocused = selectedAppId === node.appId || hoveredAppId === node.appId;
                    const isMatched = matchingIdSet.has(node.appId);
                    return (
                      <line
                        key={`core-line-${node.appId}`}
                        x1="50"
                        y1="50"
                        x2={node.x}
                        y2={node.y}
                        stroke={
                          isFocused
                            ? '#D4AF37'
                            : isMatched
                            ? 'rgba(198,169,106,0.42)'
                            : 'rgba(255,255,255,0.08)'
                        }
                        strokeWidth={isFocused ? '0.45' : '0.22'}
                        strokeDasharray={node.app.status === 'planned' ? '0.8 0.8' : undefined}
                      />
                    );
                  })}

                  {/* Semantic Relationship Arcs */}
                  {showRelationships &&
                    relationships.map((rel) => {
                      const a = nodes.find((n) => n.appId === rel.fromId);
                      const b = nodes.find((n) => n.appId === rel.toId);
                      if (!a || !b) return null;
                      const touchesSelected =
                        selectedAppId === a.appId || selectedAppId === b.appId;
                      const midX = (a.x + b.x) / 2 + (50 - (a.x + b.x) / 2) * 0.25;
                      const midY = (a.y + b.y) / 2 + (50 - (a.y + b.y) / 2) * 0.25;

                      return (
                        <path
                          key={rel.id}
                          d={`M ${a.x} ${a.y} Q ${midX} ${midY} ${b.x} ${b.y}`}
                          fill="none"
                          stroke={touchesSelected ? '#F5D076' : 'rgba(125,211,175,0.52)'}
                          strokeWidth={touchesSelected ? '0.52' : '0.28'}
                        />
                      );
                    })}
                </svg>

                {/* Central Family Apps Identity Core */}
                <button
                  type="button"
                  onClick={handleResetCamera}
                  style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
                  className="absolute z-20 flex flex-col items-center justify-center rounded-full border border-[#C6A96A]/65 bg-[#123527]/95 p-4 text-center text-[#F7F3E9] shadow-2xl hover:border-[#F5D076] cursor-pointer transition-transform hover:scale-105"
                >
                  <GeometricLogo
                    size={38}
                    darkSurface
                    animateLogo={!effectiveStatic && motionConfig.emblemMotionEnabled}
                    label={t.universe.centerNodeTitle}
                  />
                  <span className="mt-1.5 font-display text-[11px] font-bold tracking-wide whitespace-nowrap">
                    {t.universe.centerNodeTitle}
                  </span>
                </button>

                {/* Product Destination Nodes */}
                {nodes.map((node, idx) => {
                  const isSelected = selectedAppId === node.appId;
                  const isHovered = hoveredAppId === node.appId;
                  const isMatched = matchingIdSet.has(node.appId);
                  const isDimmed =
                    !isMatched ||
                    (activeVisualState === 'focus' && selectedAppId && !isSelected);
                  const accent = node.app.brandSignature?.accentHex ?? '#C6A96A';

                  return (
                    <motion.button
                      key={node.appId}
                      type="button"
                      data-testid={`universe-node-${node.app.slug}`}
                      onClick={() => focusNodeCamera(node)}
                      onMouseEnter={() => setHoveredAppId(node.appId)}
                      onMouseLeave={() => setHoveredAppId(null)}
                      onFocus={() => setHoveredAppId(node.appId)}
                      onBlur={() => setHoveredAppId(null)}
                      animate={
                        effectiveStatic
                          ? { opacity: isDimmed ? 0.34 : 1, y: 0 }
                          : {
                              opacity: isDimmed ? 0.34 : 1,
                              y: isSelected ? -2 : [0, idx % 2 === 0 ? -3 : 3, 0],
                            }
                      }
                      transition={
                        effectiveStatic
                          ? { duration: 0.2 }
                          : {
                              y: isSelected
                                ? { duration: 0.2 }
                                : { duration: 4.5 + (idx % 3), repeat: Infinity, ease: 'easeInOut' },
                              opacity: { duration: 0.25 },
                            }
                      }
                      style={{
                        left: `${node.x}%`,
                        top: `${node.y}%`,
                        transform: 'translate(-50%, -50%)',
                        borderColor: isSelected ? accent : 'rgba(255,255,255,0.22)',
                      }}
                      className={`group absolute z-20 flex items-center gap-2.5 rounded-2xl border px-3 py-2 text-start shadow-lg backdrop-blur-md transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#174D38] text-[#F7F3E9] ring-2 ring-[#C6A96A]/55'
                          : 'bg-[#0F271E]/90 text-[#F7F3E9] hover:bg-[#163C2D]'
                      }`}
                    >
                      <AppIcon app={node.app} size={34} />
                      <div className="min-w-0 max-w-[132px]">
                        <span className="block truncate font-display text-xs font-semibold">
                          {node.app.name[lang]}
                        </span>
                        <span className="block truncate text-[10px] text-emerald-100/75">
                          {node.shortLabel[lang]}
                        </span>
                      </div>

                      {/* Subtle Hover Summary Card */}
                      {(isHovered || (activeVisualState === 'discovery' && node.app.featured)) &&
                        !isSelected && (
                          <div className="pointer-events-none absolute bottom-full start-1/2 mb-2 w-52 -translate-x-1/2 rounded-xl border border-[#C6A96A]/55 bg-[#0C1D16]/95 p-2.5 text-[11px] text-[#F7F3E9] shadow-xl">
                            <p className="font-semibold text-[#E8CF92]">{node.app.name[lang]}</p>
                            <p className="mt-0.5 line-clamp-2 text-white/80">
                              {node.app.tagline[lang]}
                            </p>
                          </div>
                        )}
                    </motion.button>
                  );
                })}
              </div>

              {/* Bottom-left Stage Compass Caption */}
              <div className="pointer-events-none absolute bottom-3.5 start-3.5 z-20 flex items-center gap-2 rounded-lg border border-white/10 bg-[#0C1F18]/80 px-3 py-1.5 text-[11px] text-white/80 backdrop-blur-sm">
                <Compass size={13} className="text-[#C6A96A]" />
                <span>
                  {lang === 'ar'
                    ? 'اسحب للتحريك · اختر أي تطبيق للاستكشاف'
                    : 'Drag to pan · Select any node to explore'}
                </span>
              </div>
            </div>

            {/* Mobile-Dedicated Spatial Deck Explorer (< md) */}
            <div className="space-y-3 md:hidden">
              <div
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="flex items-center justify-between gap-3 border border-[var(--fa-border-strong)] bg-[#143D2C] p-4 text-[#F7F3E9]"
              >
                <div className="flex items-center gap-3">
                  <GeometricLogo size={36} darkSurface animateLogo={!effectiveStatic} />
                  <div>
                    <p className="font-display text-sm font-semibold">{t.universe.centerNodeTitle}</p>
                    <p className="text-[11px] text-emerald-100/80">{t.universe.centerNodeSubtitle}</p>
                  </div>
                </div>
                <span className="tabular-nums text-xs font-semibold text-[#C6A96A]">
                  {matchingNodes.length}/{nodes.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {matchingNodes.map((node) => {
                  const isSelected = selectedAppId === node.appId;
                  return (
                    <button
                      key={node.appId}
                      type="button"
                      onClick={() => focusNodeCamera(node)}
                      className={`flex min-h-[68px] items-center gap-3 rounded-xl border p-3 text-start transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                          : 'border-[var(--fa-border)] bg-[var(--fa-surface)] text-[var(--fa-text)]'
                      }`}
                    >
                      <AppIcon app={node.app} size={38} />
                      <div className="min-w-0 flex-1">
                        <span className="block truncate font-display text-sm font-semibold">
                          {node.app.name[lang]}
                        </span>
                        <span
                          className={`block truncate text-xs ${
                            isSelected ? 'text-white/85' : 'text-[var(--fa-muted)]'
                          }`}
                        >
                          {node.shortLabel[lang]} · {t.catalog.statusLabels[node.app.status]}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Progressive Disclosure Side Inspector */}
          <div className="lg:col-span-4 flex flex-col">
            <AnimatePresence mode="wait">
              {selectedNode ? (
                <motion.div
                  key={selectedNode.appId}
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  style={{ borderRadius: 'var(--fa-radius)' }}
                  className="flex h-full flex-col justify-between border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-5 sm:p-6 space-y-5"
                >
                  <div className="space-y-4">
                    <AppArtwork
                      app={selectedNode.app}
                      lang={lang}
                      sanctuaryMode={sanctuaryMode}
                      showIconBadge
                      className="aspect-[16/9] w-full rounded-xl border border-[var(--fa-border)]"
                    />

                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <AppIcon app={selectedNode.app} size={42} />
                        <div className="min-w-0">
                          <span className="block text-[11px] font-semibold text-[var(--fa-accent)]">
                            {t.catalog.categoryLabels[selectedNode.app.category]} ·{' '}
                            {t.catalog.statusLabels[selectedNode.app.status]}
                          </span>
                          <h3 className="font-display text-xl font-semibold truncate">
                            {selectedNode.app.name[lang]}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm leading-relaxed text-[var(--fa-muted)]">
                      {selectedNode.app.description[lang]}
                    </p>

                    {/* Meaningful Ecosystem Relationships inside Inspector */}
                    <div className="border-t border-[var(--fa-border)] pt-3 space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-[var(--fa-text)]">
                        <span className="flex items-center gap-1.5">
                          <GitBranch size={13} className="text-[var(--fa-accent)]" />
                          <span>{t.universe.inspector.connectedTitle}</span>
                        </span>
                      </div>

                      {activeNodeRelations.length === 0 ? (
                        <p className="text-[11px] text-[var(--fa-muted)]">
                          {t.universe.inspector.noConnections}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {activeNodeRelations.slice(0, 3).map(({ rel, peerNode }) => (
                            <button
                              key={rel.id}
                              type="button"
                              onClick={() => focusNodeCamera(peerNode)}
                              className="w-full rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-2.5 text-start hover:border-[var(--fa-accent)] transition-colors cursor-pointer"
                            >
                              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--fa-primary)]">
                                <span className="flex items-center gap-1.5">
                                  <AppIcon app={peerNode.app} size={20} />
                                  <span>{peerNode.app.name[lang]}</span>
                                </span>
                                {isRtl ? <ArrowLeft size={12} /> : <ArrowRight size={12} />}
                              </div>
                              <p className="mt-1 text-[11px] leading-snug text-[var(--fa-muted)]">
                                {rel.reason[lang]}
                              </p>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Primary Inspector Actions */}
                  <div className="space-y-2 border-t border-[var(--fa-border)] pt-4">
                    <button
                      type="button"
                      data-testid={`universe-launch-theater-${selectedNode.app.slug}`}
                      onClick={() => onLaunchTheater(selectedNode.app)}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--fa-primary)] px-4 py-2.5 text-xs font-bold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] transition-colors cursor-pointer"
                    >
                      <Sparkles size={15} />
                      <span>{t.universe.inspector.launchTheaterBtn}</span>
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectApp(selectedNode.app)}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] px-3 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] transition-colors cursor-pointer"
                      >
                        <ExternalLink size={13} />
                        <span className="truncate">{t.universe.inspector.fullPageBtn}</span>
                      </button>

                      <StyledDownloadButton
                        lang={lang}
                        settings={downloadSettings}
                        sizeOverride="compact"
                        fullWidth
                        unlinked={!isSafeExternalUrl(selectedNode.app.downloadUrl)}
                        label={
                          selectedNode.app.installLabel?.[lang] ||
                          (lang === 'ar'
                            ? `تثبيت ${selectedNode.app.name.ar}`
                            : `Install ${selectedNode.app.name.en}`)
                        }
                        onClick={() => handleInstallSelected(selectedNode.app)}
                      />
                    </div>

                    {showUnlinkedNotice && !isSafeExternalUrl(selectedNode.app.downloadUrl) && (
                      <p className="rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg-alt)] p-2.5 text-[11px] leading-relaxed text-[var(--fa-muted)]">
                        <strong className="text-[var(--fa-accent)]">
                          {t.catalog.installComingSoon}:
                        </strong>{' '}
                        {t.catalog.installUnlinkedNote}
                      </p>
                    )}
                  </div>
                </motion.div>
              ) : (
                <div
                  style={{ borderRadius: 'var(--fa-radius)' }}
                  className="flex h-full items-center justify-center border border-[var(--fa-border)] bg-[var(--fa-surface)] p-8 text-center text-sm text-[var(--fa-muted)]"
                >
                  {t.universe.inspector.selectPrompt}
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
