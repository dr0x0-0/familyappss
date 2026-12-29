import React, { useState } from 'react';
import type { ApplicationItem, Language } from '../types/ecosystem';
import { getCopy } from '../data/translations';
import { WIRD_VERIFIED_ASSETS } from '../data/wirdHqData';
import { resolveCustomExternalImageUrl } from '../utils/mediaParser';
import { AppIcon } from './AppIcon';

interface AppArtworkProps {
  app: ApplicationItem;
  lang: Language;
  sanctuaryMode?: boolean;
  className?: string;
  showIconBadge?: boolean;
}

const CATEGORY_SURFACES: Record<
  ApplicationItem['category'],
  { light: string; dark: string; accent: string }
> = {
  lifestyle: {
    light: 'linear-gradient(145deg, #e7efe9 0%, #d4e2d8 100%)',
    dark: 'linear-gradient(145deg, #132820 0%, #0d1d17 100%)',
    accent: 'rgba(20, 63, 48, 0.14)',
  },
  utility: {
    light: 'linear-gradient(145deg, #ebe9e1 0%, #dcd7c9 100%)',
    dark: 'linear-gradient(145deg, #1c2220 0%, #121716 100%)',
    accent: 'rgba(158, 130, 72, 0.18)',
  },
  entertainment: {
    light: 'linear-gradient(145deg, #efe8dd 0%, #e1d5c2 100%)',
    dark: 'linear-gradient(145deg, #241f18 0%, #17140f 100%)',
    accent: 'rgba(198, 169, 106, 0.22)',
  },
  productivity: {
    light: 'linear-gradient(145deg, #e4ebe8 0%, #cfdcd6 100%)',
    dark: 'linear-gradient(145deg, #122320 0%, #0b1715 100%)',
    accent: 'rgba(23, 77, 56, 0.16)',
  },
  creative: {
    light: 'linear-gradient(145deg, #eeeae4 0%, #dfd7cb 100%)',
    dark: 'linear-gradient(145deg, #211d20 0%, #151215 100%)',
    accent: 'rgba(180, 145, 86, 0.20)',
  },
  education: {
    light: 'linear-gradient(145deg, #e6ece7 0%, #d2dfd5 100%)',
    dark: 'linear-gradient(145deg, #14251e 0%, #0c1914 100%)',
    accent: 'rgba(20, 63, 48, 0.16)',
  },
};

/**
 * Displays authentic product imagery:
 * 1) Owner-uploaded external HTTPS/Blob artwork when provided
 * 2) Official captured WIRD screenshot for WIRD
 * 3) Refined architectural tonal plate for apps without published screenshots yet
 */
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
          className={`h-full w-full object-cover ${sanctuaryMode ? 'brightness-95' : ''}`}
        />
        {showIconBadge && (
          <div className="absolute bottom-3 start-3 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)]/95 p-1.5 backdrop-blur-sm">
            <AppIcon app={app} size={32} />
          </div>
        )}
      </div>
    );
  }

  // Authentic WIRD official app screenshot
  if (app.slug === 'wird' || app.id === 'wird') {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden p-5 sm:p-8 ${className}`}
        style={{
          background:
            'radial-gradient(80% 80% at 50% 35%, #1c5a42 0%, #0d2e22 65%, #081c15 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.35) 100%)',
          }}
        />
        <div className="relative z-10 aspect-[720/1560] h-full max-h-[420px] overflow-hidden rounded-[22px] border border-[#d4b878]/35 bg-[#081711] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)]">
          <img
            src={WIRD_VERIFIED_ASSETS.homeDashboard}
            alt={
              lang === 'ar'
                ? 'لقطة رسمية من الواجهة الرئيسية لتطبيق وِرد'
                : 'Official screenshot of the WIRD home screen'
            }
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain"
          />
        </div>
      </div>
    );
  }

  const discipline = t.catalog.categoryLabels[app.category];
  const statusLabel = t.catalog.statusLabels[app.status];
  const surfaceTone = CATEGORY_SURFACES[app.category] ?? CATEGORY_SURFACES.utility;

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden p-6 sm:p-8 select-none ${className}`}
      style={{
        background: sanctuaryMode ? surfaceTone.dark : surfaceTone.light,
      }}
    >
      {/* Subtle Architectural Geometry Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-12 -top-12 h-44 w-44 rounded-full border border-current opacity-[0.07]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute end-6 bottom-6 h-px w-20 bg-current opacity-15"
      />

      <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-medium text-[var(--fa-muted)]">
        <span className="truncate">{discipline}</span>
        <span className="shrink-0">{statusLabel}</span>
      </div>

      <div className="relative z-10 my-auto flex flex-col items-start gap-4 py-6">
        <div className="rounded-2xl bg-[var(--fa-surface)]/80 p-2 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.28)]">
          <AppIcon app={app} size={44} />
        </div>
        <div className="space-y-1.5">
          <h4 className="font-display text-xl sm:text-2xl font-semibold leading-snug text-[var(--fa-text)]">
            {app.name[lang]}
          </h4>
          <p className="text-xs leading-relaxed text-[var(--fa-muted)] line-clamp-2 max-w-xs">
            {app.tagline[lang]}
          </p>
        </div>
      </div>

      <div className="relative z-10 text-[11px] text-[var(--fa-muted)] border-t border-[var(--fa-border)] pt-3">
        {lang === 'ar' ? 'معاينة المنظومة الرسمية' : 'Official Ecosystem Preview'}
      </div>
    </div>
  );
};
