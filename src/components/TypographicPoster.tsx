import React, { useEffect, useState } from 'react';
import type { Language } from '../types/ecosystem';
import type { PromotionReelTheme } from '../types/promotions';
import { resolveCustomExternalImageUrl } from '../utils/mediaParser';

interface TypographicPosterProps {
  lang: Language;
  theme: PromotionReelTheme;
  title: string;
  slogan: string;
  summary?: string;
  badgeLabel?: string;
  footerLabel?: string;
  indexLabel?: string;
  variantIndex?: number;
  customImageUrl?: string;
  compact?: boolean;
  className?: string;
}

interface PosterVisualStyle {
  bg: string;
  border: string;
  accentHex: string;
  textHex: string;
  subTextHex: string;
  kickerHex: string;
  ruleHex: string;
  layout: 'swiss_left' | 'centered_sage' | 'emerald_plaque' | 'white_editorial' | 'warm_linen' | 'mist_grid';
}

const POSTER_VARIATIONS: PosterVisualStyle[] = [
  {
    bg: '#FBF8F1',
    border: '#DDD3BE',
    accentHex: '#B68938',
    textHex: '#103D2D',
    subTextHex: '#3B594C',
    kickerHex: '#8E6420',
    ruleHex: '#16523C',
    layout: 'swiss_left',
  },
  {
    bg: '#E8F2EC',
    border: '#C5DBCE',
    accentHex: '#185941',
    textHex: '#0E3829',
    subTextHex: '#325A4A',
    kickerHex: '#946B22',
    ruleHex: '#946B22',
    layout: 'centered_sage',
  },
  {
    bg: '#154B37',
    border: '#246B50',
    accentHex: '#E8C57B',
    textHex: '#FAF5EA',
    subTextHex: '#D8ECE3',
    kickerHex: '#F2D28B',
    ruleHex: '#E8C57B',
    layout: 'emerald_plaque',
  },
  {
    bg: '#FFFFFF',
    border: '#DCE3DE',
    accentHex: '#195740',
    textHex: '#132B21',
    subTextHex: '#4B6359',
    kickerHex: '#195740',
    ruleHex: '#C59A4B',
    layout: 'white_editorial',
  },
  {
    bg: '#F4EBDD',
    border: '#DECDB1',
    accentHex: '#99661E',
    textHex: '#2F2111',
    subTextHex: '#5C4830',
    kickerHex: '#174D38',
    ruleHex: '#99661E',
    layout: 'warm_linen',
  },
  {
    bg: '#EBF1F0',
    border: '#CEDBD8',
    accentHex: '#15464F',
    textHex: '#122E34',
    subTextHex: '#435F66',
    kickerHex: '#9B6F24',
    ruleHex: '#15464F',
    layout: 'mist_grid',
  },
];

const THEME_START_INDEX: Record<PromotionReelTheme, number> = {
  emerald_crest: 0,
  suite_showcase: 1,
  release_pulse: 2,
  golden_occasion: 4,
};

export const TypographicPoster: React.FC<TypographicPosterProps> = ({
  lang,
  theme,
  title,
  slogan,
  summary = '',
  badgeLabel,
  footerLabel,
  indexLabel = '01',
  variantIndex,
  customImageUrl,
  compact = false,
  className = '',
}) => {
  const isAr = lang === 'ar';
  const externalUrl = resolveCustomExternalImageUrl(customImageUrl);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [externalUrl]);

  if (externalUrl && !imgFailed) {
    return (
      <div className={`relative h-full w-full overflow-hidden bg-[#154B37] ${className}`}>
        <img
          src={externalUrl}
          alt={title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white space-y-1.5">
          {badgeLabel && (
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-amber-200">
              {badgeLabel}
            </span>
          )}
          <h3 className="font-display text-lg sm:text-xl font-semibold leading-snug line-clamp-2">
            {title}
          </h3>
          {slogan && <p className="text-xs text-white/90 line-clamp-2">{slogan}</p>}
        </div>
      </div>
    );
  }

  const idx =
    variantIndex !== undefined
      ? variantIndex % POSTER_VARIATIONS.length
      : THEME_START_INDEX[theme] ?? 0;
  const style = POSTER_VARIATIONS[idx];
  const isCentered = style.layout === 'centered_sage' || style.layout === 'warm_linen';

  return (
    <div
      style={{
        backgroundColor: style.bg,
        borderColor: style.border,
        color: style.textHex,
      }}
      className={`relative h-full w-full overflow-hidden border ${
        compact ? 'p-4 sm:p-5' : 'p-6 sm:p-8'
      } flex flex-col justify-between select-none ${className}`}
    >
      {/* Distinct per-layout architectural accent geometry */}
      {style.layout === 'swiss_left' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-6 start-0 w-1.5"
          style={{ backgroundColor: style.accentHex }}
        />
      )}

      {style.layout === 'centered_sage' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 240 180"
          fill="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        >
          <circle cx="120" cy="90" r="76" stroke={style.accentHex} strokeWidth="1.2" strokeDasharray="5 7" />
          <circle cx="120" cy="90" r="52" stroke={style.ruleHex} strokeWidth="1" />
        </svg>
      )}

      {style.layout === 'emerald_plaque' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 border opacity-30"
          style={{ borderColor: style.accentHex }}
        />
      )}

      {style.layout === 'white_editorial' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-5 end-4 font-display text-[7.5rem] font-bold leading-none opacity-[0.07]"
          style={{ color: style.accentHex }}
        >
          {indexLabel}
        </span>
      )}

      {style.layout === 'warm_linen' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3.5 rounded-xl border opacity-35"
          style={{ borderColor: style.accentHex }}
        />
      )}

      {style.layout === 'mist_grid' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: `radial-gradient(${style.accentHex} 1px, transparent 1px)`,
            backgroundSize: '20px 20px',
          }}
        />
      )}

      {/* Top Poster Kicker Line */}
      <div className="relative z-10 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase">
        <span style={{ color: style.kickerHex }} className="truncate">
          {badgeLabel || (isAr ? 'ملصق المنظومة' : 'FAMILY APPS POSTER')}
        </span>
        <span
          className="font-mono tabular-nums opacity-75 shrink-0"
          style={{ color: style.kickerHex }}
        >
          {indexLabel}
        </span>
      </div>

      {/* Main Expressive Typography Stage */}
      <div
        className={`relative z-10 my-auto ${compact ? 'py-2 space-y-2' : 'py-4 space-y-3'} ${
          isCentered ? 'text-center flex flex-col items-center' : 'text-start'
        }`}
      >
        <h3
          className={`font-display font-bold leading-[1.15] tracking-tight ${
            compact
              ? 'text-lg sm:text-xl line-clamp-2'
              : 'text-xl sm:text-2xl line-clamp-3'
          }`}
          style={{ textWrap: 'balance', color: style.textHex }}
        >
          {title}
        </h3>

        <div
          className="h-[2px] w-12 opacity-85"
          style={{ backgroundColor: style.ruleHex }}
        />

        {slogan && (
          <p
            className={`font-medium leading-relaxed ${
              compact ? 'text-xs line-clamp-2' : 'text-sm sm:text-[15px] line-clamp-3'
            }`}
            style={{ color: style.accentHex }}
          >
            {slogan}
          </p>
        )}

        {!compact && summary && (
          <p
            className="text-xs leading-relaxed line-clamp-3 pt-1 max-w-lg"
            style={{ color: style.subTextHex }}
          >
            {summary}
          </p>
        )}
      </div>

      {/* Bottom Poster Signature Line */}
      <div
        className="relative z-10 flex items-center justify-between gap-2 border-t pt-2.5 text-[10px] font-mono uppercase tracking-widest"
        style={{ borderColor: style.border, color: style.subTextHex }}
      >
        <span style={{ color: style.kickerHex }}>FAMILY APPS</span>
        <span className="truncate opacity-80">
          {footerLabel || (isAr ? 'منظومة متكاملة' : 'UNIFIED SUITE')}
        </span>
      </div>
    </div>
  );
};
