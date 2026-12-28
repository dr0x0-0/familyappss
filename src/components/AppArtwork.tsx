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

/**
 * Displays authentic product imagery only:
 * 1) Owner-uploaded external HTTPS/Blob artwork when provided
 * 2) Official captured WIRD screenshot for WIRD
 * 3) Quiet, minimal typographic placeholder card for apps without screenshots yet
 *    (Zero AI-generated stock mockups, zero decorative SVG rings/orbits, zero hover zooms)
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
          <div className="absolute bottom-3 start-3 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] p-1 shadow-sm">
            <AppIcon app={app} size={34} />
          </div>
        )}
      </div>
    );
  }

  // Show the real authentic WIRD screenshot on WIRD cards
  if (app.slug === 'wird' || app.id === 'wird') {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-[#10382a] p-4 ${className}`}
      >
        <div className="aspect-[720/1560] h-full max-h-full overflow-hidden rounded-[14px] border border-white/15 bg-[#0b2b20] shadow-sm">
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

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden bg-[var(--fa-bg-alt)] p-5 sm:p-6 select-none ${className}`}
    >
      <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[var(--fa-muted)]">
        <span className="truncate">{discipline}</span>
        <span className="shrink-0">{statusLabel}</span>
      </div>

      <div className="my-auto flex flex-col items-start gap-3 py-4">
        <AppIcon app={app} size={44} />
        <div className="space-y-1">
          <h4 className="font-display text-lg sm:text-xl font-semibold leading-snug text-[var(--fa-text)]">
            {app.name[lang]}
          </h4>
          <p className="text-xs leading-relaxed text-[var(--fa-muted)] line-clamp-2 max-w-sm">
            {app.tagline[lang]}
          </p>
        </div>
      </div>

      <div className="text-[11px] text-[var(--fa-muted)] border-t border-[var(--fa-border)] pt-2.5">
        {lang === 'ar' ? 'لا تتوفر لقطات شاشة منشورة بعد' : 'Official screenshots not published yet'}
      </div>
    </div>
  );
};
