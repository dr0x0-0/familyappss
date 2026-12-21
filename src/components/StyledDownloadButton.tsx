import React from 'react';
import {
  ArrowUpRight,
  Clock,
  Download,
  Package,
  Rocket,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  normalizeDownloadButtonSettings,
  type DownloadButtonAnimation,
  type DownloadButtonColor,
  type DownloadButtonIcon,
  type DownloadButtonSettings,
  type DownloadButtonShape,
  type DownloadButtonSize,
  type Language,
} from '../types/ecosystem';

interface StyledDownloadButtonProps {
  lang: Language;
  settings?: Partial<DownloadButtonSettings> | null;
  label?: string;
  subLabel?: string;
  unlinked?: boolean;
  fullWidth?: boolean;
  sizeOverride?: DownloadButtonSize;
  onClick?: () => void;
  testId?: string;
  className?: string;
}

const COLOR_MAP: Record<
  DownloadButtonColor,
  {
    solid: string;
    outline: string;
    glass: string;
    edge3d: string;
    badgeBg: string;
    glow: string;
  }
> = {
  emerald: {
    solid: 'bg-emerald-700 hover:bg-emerald-600 text-white border-emerald-500/40',
    outline:
      'bg-emerald-500/8 hover:bg-emerald-600 text-emerald-700 dark:text-emerald-300 hover:text-white border-2 border-emerald-500',
    glass:
      'bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-950 dark:text-emerald-100 border border-emerald-400/50 backdrop-blur-md',
    edge3d:
      'bg-emerald-600 hover:bg-emerald-500 text-white border-x border-t border-emerald-400/50 border-b-4 border-b-emerald-900',
    badgeBg: 'bg-emerald-900/45',
    glow: 'shadow-[0_10px_28px_-6px_rgba(16,185,129,0.45)]',
  },
  gold: {
    solid: 'bg-amber-600 hover:bg-amber-500 text-white border-amber-400/45',
    outline:
      'bg-amber-500/8 hover:bg-amber-600 text-amber-800 dark:text-amber-300 hover:text-white border-2 border-amber-500',
    glass:
      'bg-amber-500/20 hover:bg-amber-500/35 text-amber-950 dark:text-amber-100 border border-amber-400/55 backdrop-blur-md',
    edge3d:
      'bg-amber-500 hover:bg-amber-400 text-stone-950 border-x border-t border-amber-300/60 border-b-4 border-b-amber-800',
    badgeBg: 'bg-amber-900/35',
    glow: 'shadow-[0_10px_28px_-6px_rgba(245,158,11,0.45)]',
  },
  neon: {
    solid: 'bg-cyan-600 hover:bg-cyan-500 text-white border-cyan-400/45',
    outline:
      'bg-cyan-500/8 hover:bg-cyan-600 text-cyan-800 dark:text-cyan-300 hover:text-white border-2 border-cyan-400',
    glass:
      'bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-950 dark:text-cyan-100 border border-cyan-400/55 backdrop-blur-md',
    edge3d:
      'bg-cyan-600 hover:bg-cyan-500 text-white border-x border-t border-cyan-300/50 border-b-4 border-b-cyan-900',
    badgeBg: 'bg-cyan-950/45',
    glow: 'shadow-[0_10px_28px_-6px_rgba(6,182,212,0.5)]',
  },
  indigo: {
    solid: 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-400/45',
    outline:
      'bg-indigo-500/8 hover:bg-indigo-600 text-indigo-800 dark:text-indigo-300 hover:text-white border-2 border-indigo-500',
    glass:
      'bg-indigo-500/20 hover:bg-indigo-500/35 text-indigo-950 dark:text-indigo-100 border border-indigo-400/55 backdrop-blur-md',
    edge3d:
      'bg-indigo-600 hover:bg-indigo-500 text-white border-x border-t border-indigo-300/50 border-b-4 border-b-indigo-950',
    badgeBg: 'bg-indigo-950/45',
    glow: 'shadow-[0_10px_28px_-6px_rgba(99,102,241,0.45)]',
  },
  rose: {
    solid: 'bg-rose-600 hover:bg-rose-500 text-white border-rose-400/45',
    outline:
      'bg-rose-500/8 hover:bg-rose-600 text-rose-800 dark:text-rose-300 hover:text-white border-2 border-rose-500',
    glass:
      'bg-rose-500/20 hover:bg-rose-500/35 text-rose-950 dark:text-rose-100 border border-rose-400/55 backdrop-blur-md',
    edge3d:
      'bg-rose-600 hover:bg-rose-500 text-white border-x border-t border-rose-300/50 border-b-4 border-b-rose-900',
    badgeBg: 'bg-rose-950/45',
    glow: 'shadow-[0_10px_28px_-6px_rgba(244,63,94,0.45)]',
  },
  obsidian: {
    solid: 'bg-stone-900 hover:bg-stone-800 text-amber-100 border-amber-400/40',
    outline:
      'bg-stone-900/5 dark:bg-stone-900/40 hover:bg-stone-900 text-stone-900 dark:text-amber-200 hover:text-amber-100 border-2 border-stone-800 dark:border-amber-400/70',
    glass:
      'bg-stone-900/40 hover:bg-stone-900/60 text-amber-100 border border-amber-300/35 backdrop-blur-md',
    edge3d:
      'bg-stone-800 hover:bg-stone-700 text-amber-100 border-x border-t border-amber-400/40 border-b-4 border-b-black',
    badgeBg: 'bg-black/45',
    glow: 'shadow-[0_12px_30px_-8px_rgba(0,0,0,0.55)]',
  },
};

function getAnimationClass(anim: DownloadButtonAnimation): string {
  switch (anim) {
    case 'none':
      return '';
    case 'shimmer':
      return 'relative overflow-hidden before:pointer-events-none before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2.2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent';
    case 'bounce':
      return 'hover:-translate-y-1 active:translate-y-0 transition-transform duration-200';
    case 'ripple':
      return 'ring-4 ring-offset-2 ring-emerald-500/25 animate-pulse';
    case 'glow_breath':
      return 'hover:scale-[1.015] active:scale-[0.98] transition-all duration-300';
    case 'pulse':
    default:
      return 'animate-[pulse_2.8s_ease-in-out_infinite]';
  }
}

function getShapeClasses(shape: DownloadButtonShape, color: DownloadButtonColor): string {
  const palette = COLOR_MAP[color] || COLOR_MAP.emerald;
  switch (shape) {
    case 'pill_sleek':
      return `rounded-full ${palette.solid} ${palette.glow}`;
    case 'outline_glow':
      return `rounded-xl ${palette.outline} ${palette.glow}`;
    case 'split_badge':
      return `rounded-xl ${palette.solid} ${palette.glow} justify-between overflow-hidden`;
    case 'glass_crystal':
      return `rounded-2xl ${palette.glass} shadow-lg`;
    case 'sharp_architect':
      return `rounded-none tracking-wide ${palette.solid} ring-1 ring-inset ring-white/25`;
    case 'elevated_3d':
      return `rounded-xl ${palette.edge3d} active:translate-y-0.5 active:border-b-2`;
    case 'solid_classic':
    default:
      return `rounded-xl ${palette.solid} ${palette.glow}`;
  }
}

function getSizeClasses(size: DownloadButtonSize, hasSub: boolean): string {
  switch (size) {
    case 'compact':
      return hasSub ? 'px-4 py-2 text-xs' : 'min-h-[38px] px-4 py-2 text-xs';
    case 'hero':
      return hasSub ? 'px-7 py-4 text-base sm:text-lg' : 'min-h-[56px] px-7 py-4 text-base sm:text-lg';
    case 'standard':
    default:
      return hasSub ? 'px-5 py-3 text-sm' : 'min-h-[44px] px-5 py-2.5 text-sm';
  }
}

function renderIcon(iconStyle: DownloadButtonIcon, unlinked?: boolean, sizePx = 17) {
  if (unlinked) return <Clock size={sizePx} aria-hidden="true" className="shrink-0" />;
  switch (iconStyle) {
    case 'shield':
      return <ShieldCheck size={sizePx} aria-hidden="true" className="shrink-0" />;
    case 'rocket':
      return <Rocket size={sizePx} aria-hidden="true" className="shrink-0" />;
    case 'sparkles':
      return <Sparkles size={sizePx} aria-hidden="true" className="shrink-0" />;
    case 'package':
      return <Package size={sizePx} aria-hidden="true" className="shrink-0" />;
    case 'download':
    default:
      return <Download size={sizePx} aria-hidden="true" className="shrink-0" />;
  }
}

export const StyledDownloadButton: React.FC<StyledDownloadButtonProps> = ({
  lang,
  settings,
  label,
  subLabel,
  unlinked = false,
  fullWidth = false,
  sizeOverride,
  onClick,
  testId,
  className = '',
}) => {
  const isAr = lang === 'ar';
  const normalized = normalizeDownloadButtonSettings(settings);
  const size = sizeOverride || normalized.size;
  const palette = COLOR_MAP[normalized.color] || COLOR_MAP.emerald;

  const mainLabel =
    label || (isAr ? normalized.customTextAr : normalized.customTextEn) ||
    (isAr ? 'تحميل الحزمة الآمنة' : 'Download Package');

  const resolvedSub =
    subLabel !== undefined
      ? subLabel
      : isAr
      ? normalized.subLabelAr
      : normalized.subLabelEn;

  const showSub = Boolean(resolvedSub && size !== 'compact');
  const iconPx = size === 'hero' ? 21 : size === 'compact' ? 14 : 17;

  if (normalized.shape === 'split_badge') {
    return (
      <button
        type="button"
        data-testid={testId}
        onClick={onClick}
        className={`group inline-flex items-stretch font-display font-bold border transition-all cursor-pointer ${
          fullWidth ? 'w-full' : ''
        } ${getShapeClasses(normalized.shape, normalized.color)} ${getAnimationClass(
          normalized.animation
        )} ${className}`}
      >
        <span
          className={`flex items-center justify-center px-3.5 ${palette.badgeBg}`}
        >
          {renderIcon(normalized.iconStyle, unlinked, iconPx)}
        </span>
        <span
          className={`flex flex-1 flex-col items-start justify-center text-start ${
            size === 'hero' ? 'px-5 py-3.5' : size === 'compact' ? 'px-3 py-1.5' : 'px-4 py-2.5'
          }`}
        >
          <span className={size === 'hero' ? 'text-base sm:text-lg' : size === 'compact' ? 'text-xs' : 'text-sm'}>
            {mainLabel}
          </span>
          {showSub && (
            <span className="text-[10px] font-sans font-normal opacity-80">
              {resolvedSub}
            </span>
          )}
        </span>
        <span className="flex items-center px-3 opacity-75 group-hover:opacity-100">
          <ArrowUpRight size={15} />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2.5 font-display font-bold border transition-all cursor-pointer ${
        fullWidth ? 'w-full' : ''
      } ${getSizeClasses(size, showSub)} ${getShapeClasses(
        normalized.shape,
        normalized.color
      )} ${getAnimationClass(normalized.animation)} ${className}`}
    >
      {renderIcon(normalized.iconStyle, unlinked, iconPx)}
      <span className="flex flex-col items-start text-start leading-tight">
        <span>{mainLabel}</span>
        {showSub && (
          <span className="text-[10px] font-sans font-normal opacity-80 mt-0.5">
            {resolvedSub}
          </span>
        )}
      </span>
    </button>
  );
};
