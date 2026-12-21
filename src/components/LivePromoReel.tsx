import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Language } from '../types/ecosystem';
import type { PromotionReelTheme } from '../types/promotions';

export interface PromoReelScene {
  tag: string;
  headline: string;
  subline: string;
  accentWord?: string;
}

interface LivePromoReelProps {
  lang: Language;
  theme: PromotionReelTheme;
  title: string;
  slogan: string;
  summary?: string;
  badgeLabel?: string;
  ctaLabel?: string;
  channelCode?: string;
  scenes?: PromoReelScene[];
  sceneDurationMs?: number;
  reducedMotion?: boolean;
  compact?: boolean;
  posterImageUrl?: string;
}

const REEL_PALETTES: Record<
  PromotionReelTheme,
  {
    bgTop: string;
    bgBottom: string;
    textColor: string;
    subTextColor: string;
    primary: string;
    accent: string;
    sweepGlow: string;
    gridInk: string;
    barBg: string;
    borderTint: string;
    layout: 'centered' | 'split' | 'widescreen' | 'ceremonial';
  }
> = {
  emerald_crest: {
    bgTop: '#FAF6EE',
    bgBottom: '#EFE6D5',
    textColor: '#103D2D',
    subTextColor: '#3B5C4E',
    primary: '#16523C',
    accent: '#B58431',
    sweepGlow: 'rgba(181, 132, 49, 0.14)',
    gridInk: 'rgba(16, 61, 45, 0.045)',
    barBg: 'rgba(16, 61, 45, 0.12)',
    borderTint: 'rgba(16, 61, 45, 0.12)',
    layout: 'centered',
  },
  suite_showcase: {
    bgTop: '#EBF3EE',
    bgBottom: '#D9EAE0',
    textColor: '#0E3829',
    subTextColor: '#2E5848',
    primary: '#196449',
    accent: '#9C7125',
    sweepGlow: 'rgba(25, 100, 73, 0.14)',
    gridInk: 'rgba(14, 56, 41, 0.05)',
    barBg: 'rgba(14, 56, 41, 0.12)',
    borderTint: 'rgba(14, 56, 41, 0.14)',
    layout: 'split',
  },
  release_pulse: {
    bgTop: '#134734',
    bgBottom: '#1B5E45',
    textColor: '#FCF9F2',
    subTextColor: 'rgba(244, 240, 230, 0.84)',
    primary: '#6EE7B7',
    accent: '#F0CD7B',
    sweepGlow: 'rgba(240, 205, 123, 0.18)',
    gridInk: 'rgba(255, 255, 255, 0.055)',
    barBg: 'rgba(255, 255, 255, 0.18)',
    borderTint: 'rgba(255, 255, 255, 0.14)',
    layout: 'widescreen',
  },
  golden_occasion: {
    bgTop: '#F5ECE0',
    bgBottom: '#E9D9C3',
    textColor: '#2D2011',
    subTextColor: '#5B472E',
    primary: '#8E5E1D',
    accent: '#174D38',
    sweepGlow: 'rgba(142, 94, 29, 0.14)',
    gridInk: 'rgba(45, 32, 17, 0.045)',
    barBg: 'rgba(45, 32, 17, 0.13)',
    borderTint: 'rgba(142, 94, 29, 0.16)',
    layout: 'ceremonial',
  },
};

export const LivePromoReel: React.FC<LivePromoReelProps> = ({
  lang,
  theme,
  title,
  slogan,
  summary = '',
  badgeLabel,
  ctaLabel,
  channelCode = '01',
  scenes: customScenes,
  sceneDurationMs = 3800,
  reducedMotion = false,
  compact = false,
}) => {
  const isAr = lang === 'ar';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0);

  const palette = REEL_PALETTES[theme] ?? REEL_PALETTES.emerald_crest;

  const builtScenes = useMemo<PromoReelScene[]>(() => {
    if (customScenes && customScenes.length > 0) {
      return customScenes;
    }

    const cleanBadge = badgeLabel?.trim() || (isAr ? 'Family Apps' : 'FAMILY APPS');
    const cleanTitle = title.trim() || (isAr ? 'منظومة Family Apps' : 'Family Apps Ecosystem');
    const cleanSlogan =
      slogan.trim() ||
      (isAr
        ? 'تطبيقات متقنة بهدوء بصري وقوة في الإنجاز اليومي'
        : 'Purposeful applications unified by calm design craft');
    const cleanSummary = summary.trim();
    const cleanCta = ctaLabel?.trim() || (isAr ? 'اكتشف التطبيق' : 'EXPLORE');

    const scenesList: PromoReelScene[] = [
      {
        tag: `${channelCode} · 01`,
        headline: cleanTitle,
        subline: cleanSlogan,
        accentWord: cleanBadge,
      },
      {
        tag: `${channelCode} · 02`,
        headline: cleanSlogan,
        subline: cleanSummary
          ? cleanSummary.length > 125
            ? `${cleanSummary.slice(0, 122)}…`
            : cleanSummary
          : cleanTitle,
        accentWord: cleanTitle,
      },
      {
        tag: `${channelCode} · 03`,
        headline: cleanCta,
        subline: cleanTitle,
        accentWord: 'FAMILY APPS',
      },
    ];

    return scenesList;
  }, [badgeLabel, channelCode, ctaLabel, customScenes, isAr, slogan, summary, title]);

  useEffect(() => {
    setSceneIdx(0);
  }, [builtScenes.length, title, slogan]);

  useEffect(() => {
    if (reducedMotion || builtScenes.length <= 1) return;
    const id = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % builtScenes.length);
    }, sceneDurationMs);
    return () => window.clearInterval(id);
  }, [builtScenes.length, reducedMotion, sceneDurationMs]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(280, Math.round(rect.width));
      height = Math.max(160, Math.round(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      const t = reducedMotion ? 1.0 : (now - startTime) * 0.001;

      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, palette.bgTop);
      grad.addColorStop(1, palette.bgBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Gentle sweeping light veil
      const sweepX = ((t * 0.22) % 1.8 - 0.4) * width;
      const beam = ctx.createLinearGradient(sweepX - 150, 0, sweepX + 150, height);
      beam.addColorStop(0, 'rgba(255,255,255,0)');
      beam.addColorStop(0.5, palette.sweepGlow);
      beam.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, width, height);

      // Distinct architectural motif depending on theme layout
      ctx.save();
      if (palette.layout === 'centered') {
        // Fine concentric architectural arcs centered softly behind text
        const cx = width * 0.5;
        const cy = height * 0.54;
        const r = Math.min(width, height) * 0.42;
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.14);
        ctx.strokeStyle = palette.gridInk;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([7, 9]);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = palette.borderTint;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      } else if (palette.layout === 'split') {
        // Botanical architectural vertical grid columns
        ctx.strokeStyle = palette.gridInk;
        ctx.lineWidth = 1;
        const step = Math.max(42, Math.round(width / 10));
        for (let x = step; x < width; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        const waveY = height * 0.5 + Math.sin(t * 0.9) * (height * 0.12);
        ctx.strokeStyle = palette.borderTint;
        ctx.beginPath();
        ctx.moveTo(0, waveY);
        ctx.bezierCurveTo(width * 0.35, waveY - 35, width * 0.65, waveY + 35, width, waveY);
        ctx.stroke();
      } else if (palette.layout === 'ceremonial') {
        // Twin ceremonial framing brackets
        const pad = 16;
        ctx.strokeStyle = palette.borderTint;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
        const cx = isAr ? width * 0.16 : width * 0.84;
        const cy = height * 0.5;
        ctx.translate(cx, cy);
        ctx.rotate(-t * 0.18);
        ctx.strokeStyle = palette.sweepGlow;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(width, height) * 0.32, 0, Math.PI * 1.4);
        ctx.stroke();
      } else {
        // widescreen precision lines + drifting geometric frame
        ctx.strokeStyle = palette.gridInk;
        ctx.lineWidth = 1;
        const step = Math.max(38, Math.round(height / 7));
        for (let y = step; y < height; y += step) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
        const fx = isAr ? width * 0.16 : width * 0.84;
        const fy = height * 0.52;
        const b = Math.min(width, height) * 0.18;
        ctx.translate(fx, fy);
        ctx.rotate(t * 0.2);
        ctx.strokeStyle = palette.borderTint;
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-b, -b, b * 2, b * 2);
      }
      ctx.restore();

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [palette, reducedMotion, isAr]);

  const currentScene = builtScenes[sceneIdx % builtScenes.length];
  const isCentered = palette.layout === 'centered' || palette.layout === 'ceremonial';

  return (
    <div
      className="relative h-full w-full overflow-hidden select-none flex flex-col justify-between"
      style={{ backgroundColor: palette.bgTop, color: palette.textColor }}
      aria-label={title}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full block" />

      {/* Top Subtle Progress Bars */}
      <div className="relative z-10 px-5 pt-4 sm:px-7 sm:pt-5 space-y-2.5">
        <div
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${builtScenes.length}, minmax(0, 1fr))` }}
        >
          {builtScenes.map((_, idx) => {
            const isPast = idx < sceneIdx;
            const isCurrent = idx === sceneIdx;
            return (
              <div
                key={idx}
                className="h-[3px] w-full overflow-hidden rounded-full"
                style={{ backgroundColor: palette.barBg }}
              >
                {isPast ? (
                  <div className="h-full w-full" style={{ backgroundColor: palette.accent }} />
                ) : isCurrent ? (
                  <motion.div
                    key={`prog-${sceneIdx}-${title}`}
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{
                      duration: reducedMotion ? 0 : sceneDurationMs / 1000,
                      ease: 'linear',
                    }}
                    className="h-full"
                    style={{ backgroundColor: palette.accent }}
                  />
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-widest">
          <span style={{ color: palette.accent }} className="font-semibold truncate">
            {badgeLabel || (isAr ? 'Family Apps' : 'FAMILY APPS')}
          </span>
          <span className="tabular-nums opacity-70 shrink-0">
            0{sceneIdx + 1} / 0{builtScenes.length}
          </span>
        </div>
      </div>

      {/* Auto-Morphing Kinetic Typography Stage */}
      <div
        className={`relative z-10 flex-1 flex flex-col justify-center px-6 sm:px-9 ${
          compact ? 'py-4' : 'py-6'
        } ${isCentered ? 'items-center text-center' : 'items-start text-start'}`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`scene-${sceneIdx}-${currentScene.headline}`}
            initial={
              reducedMotion
                ? false
                : isCentered
                ? { opacity: 0, scale: 0.96, y: 14 }
                : { opacity: 0, x: isAr ? -22 : 22 }
            }
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={
              reducedMotion
                ? undefined
                : isCentered
                ? { opacity: 0, y: -12 }
                : { opacity: 0, x: isAr ? 18 : -18 }
            }
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className={`space-y-3 max-w-2xl flex flex-col ${
              isCentered ? 'items-center' : 'items-start'
            }`}
          >
            <div className="flex items-center gap-2.5 text-[10px] sm:text-[11px] font-mono tracking-widest uppercase">
              <span style={{ color: palette.primary }} className="font-bold">
                {currentScene.tag}
              </span>
              {currentScene.accentWord && (
                <>
                  <span className="opacity-35">·</span>
                  <span style={{ color: palette.accent }} className="font-semibold truncate">
                    {currentScene.accentWord}
                  </span>
                </>
              )}
            </div>

            <h3
              className={`font-display font-bold leading-[1.15] tracking-tight ${
                compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
              }`}
              style={{ textWrap: 'balance', color: palette.textColor }}
            >
              {currentScene.headline}
            </h3>

            <motion.div
              initial={reducedMotion ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              style={{
                backgroundColor: palette.accent,
                transformOrigin: isCentered ? '50%' : isAr ? '100%' : '0%',
              }}
              className="h-[2px] w-14 opacity-85"
            />

            <p
              className={`font-medium leading-relaxed ${
                compact ? 'text-xs sm:text-sm max-w-lg' : 'text-sm sm:text-base max-w-xl'
              }`}
              style={{ color: palette.subTextColor }}
            >
              {currentScene.subline}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Clean Architectural Signature */}
      <div
        className="relative z-10 flex items-center justify-between px-5 py-2.5 sm:px-7 border-t text-[10px] font-mono uppercase tracking-widest"
        style={{ borderColor: palette.borderTint, color: palette.subTextColor }}
      >
        <span>FAMILY APPS</span>
        <span style={{ color: palette.accent }}>
          {currentScene.accentWord || (isAr ? 'منظومة مترابطة' : 'UNIFIED SUITE')}
        </span>
      </div>
    </div>
  );
};
