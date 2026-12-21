import React from 'react';
import { ArrowUpLeft, ArrowUpRight, Sparkles } from 'lucide-react';
import type { Language } from '../types/ecosystem';
import type { CustomBlockPlacement, CustomLiveBlock } from '../types/siteOverrides';
import { isSafeExternalUrl } from '../utils/validation';
import { resolveCustomExternalImageUrl } from '../utils/mediaParser';

interface CustomBlocksSectionProps {
  lang: Language;
  blocks: CustomLiveBlock[];
  placementFilter?: CustomBlockPlacement;
  onNavigateSection?: (href: string) => void;
}

export const CustomBlocksSection: React.FC<CustomBlocksSectionProps> = ({
  lang,
  blocks,
  placementFilter,
  onNavigateSection,
}) => {
  const isAr = lang === 'ar';

  const visibleBlocks = blocks.filter(
    (b) => b.active && (!placementFilter || b.placement === placementFilter)
  );

  if (visibleBlocks.length === 0) return null;

  return (
    <section
      id={placementFilter ? `custom-blocks-${placementFilter}` : 'custom-blocks'}
      className="border-b border-[var(--fa-border)] bg-[var(--fa-bg)] py-12 sm:py-16 text-[var(--fa-text)] transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-6">
        <div
          className={`grid gap-6 ${
            visibleBlocks.length === 1
              ? 'grid-cols-1'
              : visibleBlocks.length === 2
              ? 'grid-cols-1 md:grid-cols-2'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {visibleBlocks.map((block) => {
            const title = isAr
              ? block.titleAr || block.titleEn
              : block.titleEn || block.titleAr;
            const body = isAr ? block.bodyAr || block.bodyEn : block.bodyEn || block.bodyAr;
            const badge = isAr
              ? block.badgeAr || block.badgeEn
              : block.badgeEn || block.badgeAr;
            const ctaLabel = isAr
              ? block.ctaLabelAr || block.ctaLabelEn
              : block.ctaLabelEn || block.ctaLabelAr;
            const resolvedImg = resolveCustomExternalImageUrl(block.imageUrl);
            const rawUrl = block.ctaUrl?.trim() || '';
            const isInternalNav = rawUrl.startsWith('#') || rawUrl.startsWith('?');
            const isValidUrl = isInternalNav || isSafeExternalUrl(rawUrl);

            const toneStyles =
              block.tone === 'gold'
                ? 'border-[var(--fa-accent)]/60 bg-[var(--fa-surface)]'
                : block.tone === 'emerald'
                ? 'border-[var(--fa-primary)]/40 bg-[var(--fa-bg-alt)]/80'
                : 'border-[var(--fa-border)] bg-[var(--fa-surface)]';

            return (
              <article
                key={block.id}
                style={{ borderRadius: 'var(--fa-radius)' }}
                className={`border p-6 sm:p-7 flex flex-col justify-between gap-4 transition-colors ${toneStyles}`}
              >
                <div className="space-y-3">
                  {resolvedImg && (
                    <img
                      src={resolvedImg}
                      alt={title || ''}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-48 object-cover rounded-xl border border-[var(--fa-border)]"
                    />
                  )}
                  {badge && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--fa-accent)]">
                      <Sparkles size={12} aria-hidden="true" />
                      {badge}
                    </span>
                  )}
                  {title && (
                    <h2 className="font-display text-2xl font-semibold leading-snug text-[var(--fa-text)]">
                      {title}
                    </h2>
                  )}
                  {body && (
                    <p className="text-sm leading-relaxed text-[var(--fa-muted)] whitespace-pre-line">
                      {body}
                    </p>
                  )}
                </div>

                {ctaLabel && isValidUrl && (
                  <div className="pt-2">
                    {isInternalNav && onNavigateSection ? (
                      <button
                        type="button"
                        onClick={() => onNavigateSection(rawUrl)}
                        style={{ borderRadius: 'var(--fa-radius)' }}
                        className="inline-flex min-h-[40px] items-center gap-2 bg-[var(--fa-primary)] px-4 py-2 text-xs font-semibold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] transition-colors cursor-pointer"
                      >
                        <span>{ctaLabel}</span>
                        {isAr ? <ArrowUpLeft size={14} /> : <ArrowUpRight size={14} />}
                      </button>
                    ) : (
                      <a
                        href={rawUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ borderRadius: 'var(--fa-radius)' }}
                        className="inline-flex min-h-[40px] items-center gap-2 bg-[var(--fa-primary)] px-4 py-2 text-xs font-semibold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] transition-colors"
                      >
                        <span>{ctaLabel}</span>
                        {isAr ? <ArrowUpLeft size={14} /> : <ArrowUpRight size={14} />}
                      </a>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
