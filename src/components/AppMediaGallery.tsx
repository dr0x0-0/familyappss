import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Film, Image as ImageIcon, Maximize2, X } from 'lucide-react';
import type { AppMediaImage, AppMediaVideo, Language } from '../types/ecosystem';
import { parseVideoUrl } from '../utils/mediaParser';

interface AppMediaGalleryProps {
  lang: Language;
  images?: AppMediaImage[];
  videos?: AppMediaVideo[];
  compact?: boolean;
  titleAr?: string;
  titleEn?: string;
}

export const AppMediaGallery: React.FC<AppMediaGalleryProps> = ({
  lang,
  images = [],
  videos = [],
  compact = false,
  titleAr,
  titleEn,
}) => {
  const isAr = lang === 'ar';
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  const validImages = images.filter(
    (img) => Boolean(img?.url?.trim()) && !failedUrls[img.url]
  );
  const validVideos = videos.filter((vid) => Boolean(vid?.url?.trim()));

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + (isAr ? -1 : 1) + validImages.length) % validImages.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + (isAr ? 1 : -1) + validImages.length) % validImages.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAr, lightboxIdx, validImages.length]);

  if (validImages.length === 0 && validVideos.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--fa-accent)] uppercase">
          <ImageIcon size={14} />
          <span>
            {isAr
              ? titleAr || 'معرض الصور والفيديو'
              : titleEn || 'Photos & Video Showcase'}
          </span>
        </div>
        <span className="text-[11px] font-mono text-[var(--fa-muted)]">
          {validImages.length > 0 &&
            `${validImages.length} ${isAr ? 'صور' : 'photos'}`}
          {validImages.length > 0 && validVideos.length > 0 && ' · '}
          {validVideos.length > 0 &&
            `${validVideos.length} ${isAr ? 'فيديو' : 'videos'}`}
        </span>
      </div>

      {/* Videos Showcase */}
      {validVideos.length > 0 && (
        <div
          className={`grid gap-4 ${
            compact || validVideos.length === 1
              ? 'grid-cols-1'
              : 'grid-cols-1 md:grid-cols-2'
          }`}
        >
          {validVideos.map((vid, idx) => {
            const parsed = parseVideoUrl(vid.url);
            const title = isAr ? vid.titleAr || vid.titleEn : vid.titleEn || vid.titleAr;
            return (
              <div
                key={`${vid.url}-${idx}`}
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="overflow-hidden border border-[var(--fa-border)] bg-[var(--fa-surface)]"
              >
                <div className="relative aspect-video w-full bg-black">
                  {parsed?.kind === 'youtube' || parsed?.kind === 'vimeo' ? (
                    <iframe
                      src={parsed.embedUrl}
                      title={title || `Video ${idx + 1}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  ) : (
                    <video
                      src={vid.url}
                      poster={vid.posterUrl || undefined}
                      controls
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-contain"
                    />
                  )}
                </div>
                {title && (
                  <div className="flex items-center gap-2 border-t border-[var(--fa-border)] px-3.5 py-2.5 text-xs font-medium text-[var(--fa-text)]">
                    <Film size={13} className="text-[var(--fa-accent)] shrink-0" />
                    <span className="truncate">{title}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Photo Gallery */}
      {validImages.length > 0 && (
        <div
          className={`grid gap-4 ${
            compact
              ? 'grid-cols-2 sm:grid-cols-3'
              : validImages.length === 1
              ? 'grid-cols-1 sm:grid-cols-2'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {validImages.map((img, idx) => {
            const caption = isAr
              ? img.captionAr || img.captionEn
              : img.captionEn || img.captionAr;
            return (
              <figure
                key={`${img.url}-${idx}`}
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="group overflow-hidden border border-[var(--fa-border)] bg-[var(--fa-surface)]"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="relative block aspect-[16/10] w-full overflow-hidden bg-[var(--fa-bg-alt)] cursor-pointer"
                  aria-label={caption || `Image ${idx + 1}`}
                >
                  <img
                    src={img.url}
                    alt={caption || `Screenshot ${idx + 1}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedUrls((prev) => (prev[img.url] ? prev : { ...prev, [img.url]: true }))
                    }
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute end-2.5 bottom-2.5 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 size={14} />
                  </span>
                </button>
                {caption && (
                  <figcaption className="border-t border-[var(--fa-border)] px-3 py-2 text-xs text-[var(--fa-muted)]">
                    {caption}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
      )}

      {/* Lightbox Overlay */}
      {lightboxIdx !== null && validImages[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full space-y-3"
          >
            <div className="flex items-center justify-between text-white text-xs">
              <span className="font-mono">
                {lightboxIdx + 1} / {validImages.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label={isAr ? 'إغلاق' : 'Close'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/25 bg-black/50 text-white hover:bg-white/15 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-black">
              <img
                src={validImages[lightboxIdx].url}
                alt={
                  (isAr
                    ? validImages[lightboxIdx].captionAr || validImages[lightboxIdx].captionEn
                    : validImages[lightboxIdx].captionEn || validImages[lightboxIdx].captionAr) ||
                  'Gallery preview'
                }
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-full object-contain mx-auto"
              />

              {validImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((prev) =>
                        prev === null
                          ? 0
                          : (prev - 1 + validImages.length) % validImages.length
                      )
                    }
                    className="absolute start-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-white border border-white/20 hover:bg-black cursor-pointer"
                  >
                    {isAr ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((prev) =>
                        prev === null ? 0 : (prev + 1) % validImages.length
                      )
                    }
                    className="absolute end-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-white border border-white/20 hover:bg-black cursor-pointer"
                  >
                    {isAr ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
                  </button>
                </>
              )}
            </div>

            {(validImages[lightboxIdx].captionAr || validImages[lightboxIdx].captionEn) && (
              <p className="text-center text-xs text-white/85">
                {isAr
                  ? validImages[lightboxIdx].captionAr || validImages[lightboxIdx].captionEn
                  : validImages[lightboxIdx].captionEn || validImages[lightboxIdx].captionAr}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
