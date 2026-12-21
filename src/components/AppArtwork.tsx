import React, { useState } from 'react';
import type { ApplicationItem, Language } from '../types/ecosystem';
import { getCopy } from '../data/translations';
import { resolveCustomExternalImageUrl } from '../utils/mediaParser';
import { AppIcon } from './AppIcon';

interface AppArtworkProps {
  app: ApplicationItem;
  lang: Language;
  sanctuaryMode?: boolean;
  className?: string;
  showIconBadge?: boolean;
}

interface AppPosterPalette {
  bg: string;
  border: string;
  title: string;
  slogan: string;
  meta: string;
  rule: string;
  motif: string;
  centered?: boolean;
}

const SLUG_PALETTES: Record<string, AppPosterPalette> = {
  wird: {
    bg: '#154B37',
    border: 'rgba(232, 197, 123, 0.35)',
    title: '#FAF6EE',
    slogan: '#E8C57B',
    meta: '#A7F3D0',
    rule: '#E8C57B',
    motif: '#6EE7B7',
    centered: false,
  },
  'motivation-dose': {
    bg: '#FAF5EA',
    border: '#DFD2B7',
    title: '#2A2012',
    slogan: '#94661D',
    meta: '#17523B',
    rule: '#B58431',
    motif: '#C99E4E',
    centered: true,
  },
  'my-stories': {
    bg: '#FFFFFF',
    border: '#D7E0DA',
    title: '#103929',
    slogan: '#3E5E50',
    meta: '#9A7228',
    rule: '#17523B',
    motif: '#17523B',
    centered: false,
  },
  'letter-challenge': {
    bg: '#E8F2EC',
    border: '#C4DBCD',
    title: '#0F3B2B',
    slogan: '#1A6247',
    meta: '#8C621B',
    rule: '#9C6E21',
    motif: '#1A6247',
    centered: true,
  },
  'flash-storage': {
    bg: '#EBF1F0',
    border: '#CAD8D5',
    title: '#13353D',
    slogan: '#2B5B64',
    meta: '#8F6422',
    rule: '#1A545E',
    motif: '#1A545E',
    centered: false,
  },
  'family-space': {
    bg: '#F4ECDF',
    border: '#DECEB4',
    title: '#2E2212',
    slogan: '#7E541B',
    meta: '#174D38',
    rule: '#174D38',
    motif: '#A87832',
    centered: true,
  },
  'status-saver': {
    bg: '#F7F5EE',
    border: '#DDD8C8',
    title: '#193C2F',
    slogan: '#4A6358',
    meta: '#A07428',
    rule: '#A07428',
    motif: '#296E54',
    centered: false,
  },
  'darna-ai': {
    bg: '#163D3B',
    border: 'rgba(110, 231, 183, 0.3)',
    title: '#F4FAF8',
    slogan: '#F0CD7B',
    meta: '#6EE7B7',
    rule: '#6EE7B7',
    motif: '#F0CD7B',
    centered: false,
  },
  'modern-calculator': {
    bg: '#0E3B37',
    border: 'rgba(198, 169, 106, 0.45)',
    title: '#F8F5EE',
    slogan: '#E8C57B',
    meta: '#99F6E4',
    rule: '#C6A96A',
    motif: '#C6A96A',
    centered: false,
  },
};

export const AppArtwork: React.FC<AppArtworkProps> = ({
  app,
  lang,
  sanctuaryMode = false,
  className = '',
  showIconBadge = true,
}) => {
  const t = getCopy(lang);
  const customImageUrl = resolveCustomExternalImageUrl(app.imageUrl);
  const [imgError, setImgError] = useState(false);

  if (customImageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[var(--fa-bg-alt)] ${className}`}>
        <img
          src={customImageUrl}
          alt={app.imageAlt ? app.imageAlt[lang] : app.name[lang]}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${
            sanctuaryMode ? 'brightness-90 contrast-105' : ''
          }`}
        />
        {showIconBadge && (
          <div className="absolute bottom-3 start-3 rounded-2xl border border-white/25 bg-[var(--fa-surface-glass)] p-1 shadow-md backdrop-blur-sm">
            <AppIcon app={app} size={40} />
          </div>
        )}
      </div>
    );
  }

  const palette: AppPosterPalette = SLUG_PALETTES[app.slug] ?? {
    bg: app.accentTone === 'gold' ? '#FAF5EA' : '#EBF2EE',
    border: 'var(--fa-border-strong)',
    title: '#103929',
    slogan: '#1A5E43',
    meta: '#8C621B',
    rule: '#174D38',
    motif: '#C6A96A',
    centered: false,
  };

  const discipline = t.catalog.categoryLabels[app.category];
  const platformsLine = app.platforms.map((p) => t.catalog.platformLabels[p]).join(' · ');

  return (
    <div
      style={{ backgroundColor: palette.bg }}
      className={`relative flex flex-col justify-between overflow-hidden p-5 sm:p-6 select-none transition-colors duration-300 ${className}`}
    >
      {/* Inner tailored architectural frame */}
      <div
        aria-hidden="true"
        style={{ borderColor: palette.border }}
        className="pointer-events-none absolute inset-2.5 rounded-lg border"
      />

      {/* Mode-specific subtle geometric signature */}
      <svg
        viewBox="0 0 180 120"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 end-1 h-28 w-40 opacity-20 transition-transform duration-500 group-hover:scale-[1.05]"
      >
        {app.previewMode === 'solar' && (
          <>
            <path d="M24 98C48 42 132 42 156 98" stroke={palette.motif} strokeWidth="2" strokeDasharray="4 4" />
            <circle cx="90" cy="56" r="14" stroke={palette.motif} strokeWidth="1.5" />
          </>
        )}
        {app.previewMode === 'orbit' && (
          <>
            <ellipse cx="96" cy="60" rx="58" ry="24" transform="rotate(-14 96 60)" stroke={palette.motif} strokeWidth="1.5" />
            <circle cx="96" cy="60" r="9" fill={palette.motif} />
          </>
        )}
        {app.previewMode === 'tiles' && (
          <>
            <rect x="64" y="26" width="24" height="24" rx="4" stroke={palette.motif} strokeWidth="1.5" />
            <rect x="96" y="26" width="24" height="24" rx="4" fill={palette.motif} fillOpacity="0.45" />
            <rect x="96" y="58" width="24" height="24" rx="4" stroke={palette.motif} strokeWidth="1.5" />
          </>
        )}
        {app.previewMode === 'acoustic' && (
          <>
            <rect x="58" y="44" width="8" height="34" rx="4" fill={palette.motif} />
            <rect x="74" y="30" width="8" height="62" rx="4" fill={palette.motif} />
            <rect x="90" y="22" width="8" height="78" rx="4" fill={palette.motif} />
            <rect x="106" y="38" width="8" height="46" rx="4" fill={palette.motif} />
          </>
        )}
        {app.slug === 'modern-calculator' ? (
          <>
            <rect x="64" y="18" width="82" height="88" rx="10" stroke={palette.motif} strokeWidth="1.5" />
            <rect x="76" y="30" width="58" height="16" rx="4" fill={palette.motif} fillOpacity="0.28" />
            <rect x="76" y="54" width="16" height="12" rx="3" stroke={palette.motif} strokeWidth="1.4" />
            <rect x="97" y="54" width="16" height="12" rx="3" stroke={palette.motif} strokeWidth="1.4" />
            <rect x="118" y="54" width="16" height="12" rx="3" fill={palette.motif} fillOpacity="0.4" />
            <rect x="76" y="72" width="16" height="12" rx="3" stroke={palette.motif} strokeWidth="1.4" />
            <rect x="97" y="72" width="16" height="12" rx="3" stroke={palette.motif} strokeWidth="1.4" />
            <rect x="118" y="72" width="16" height="24" rx="3" fill={palette.motif} fillOpacity="0.55" />
          </>
        ) : (
          (app.previewMode === 'notes' || app.previewMode === 'grid') && (
            <>
              <rect x="52" y="22" width="96" height="76" rx="8" stroke={palette.motif} strokeWidth="1.5" />
              <line x1="68" y1="46" x2="132" y2="46" stroke={palette.motif} strokeWidth="2" />
              <line x1="68" y1="64" x2="118" y2="64" stroke={palette.motif} strokeWidth="2" />
            </>
          )
        )}
      </svg>

      {/* Top Poster Kicker */}
      <div className="relative z-10 flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-widest">
        <span style={{ color: palette.meta }} className="truncate">
          {discipline}
        </span>
        <span style={{ color: palette.meta }} className="font-mono opacity-80 shrink-0">
          {platformsLine}
        </span>
      </div>

      {/* Center Bold Typographic App Statement */}
      <div
        className={`relative z-10 my-auto py-3 space-y-2 ${
          palette.centered ? 'text-center flex flex-col items-center' : 'text-start'
        }`}
      >
        <h4
          style={{ textWrap: 'balance', color: palette.title }}
          className="font-display text-xl sm:text-2xl font-bold leading-tight tracking-tight"
        >
          {app.name[lang]}
        </h4>
        <div style={{ backgroundColor: palette.rule }} className="h-[2px] w-10 opacity-85" />
        <p
          style={{ color: palette.slogan }}
          className="text-xs sm:text-[13px] font-medium leading-relaxed line-clamp-2 max-w-sm"
        >
          {app.tagline[lang]}
        </p>
      </div>

      {/* Bottom Icon Signature */}
      <div className="relative z-10 flex items-center justify-between gap-2 pt-2">
        {showIconBadge ? (
          <div className="inline-flex items-center gap-2">
            <AppIcon app={app} size={32} />
            <span style={{ color: palette.meta }} className="font-mono text-[10px] uppercase tracking-wider">
              {`FAMILY · ${app.slug.toUpperCase()}`}
            </span>
          </div>
        ) : (
          <span style={{ color: palette.meta }} className="font-mono text-[10px] uppercase tracking-wider">
            FAMILY APPS
          </span>
        )}
      </div>
    </div>
  );
};
