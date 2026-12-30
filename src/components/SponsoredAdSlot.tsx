import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Watch,
  X,
} from 'lucide-react';
import type { Language } from '../types/ecosystem';
import {
  BLOCKED_AD_DOMAINS,
  getCardsForSlot,
  type AdPlacementSlot,
  type FamilySafeAdCategory,
} from '../data/familySafeAds';

import type { ConsentStatus } from '../utils/legalConsent';

interface SponsoredAdSlotProps {
  lang: Language;
  slot?: AdPlacementSlot;
  consentStatus?: ConsentStatus;
  onOpenConsent?: () => void;
}

const CATEGORY_ICON: Record<
  FamilySafeAdCategory,
  React.ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean }>
> = {
  shopping: ShoppingBag,
  watches: Watch,
  books: BookOpen,
  electronics: Smartphone,
};

/**
 * Clean, single-unit, family-safe partner & storefront card.
 * - Zero popunder / onclick / redirect scripts (abscloud.org, bauval.org permanently removed)
 * - Zero gambling, betting, +18, or dating ads
 * - Zero sandbox-escaping iframes or tracking cookies
 * - Strictly user-initiated explicit outbound link button only
 */
export const SponsoredAdSlot: React.FC<SponsoredAdSlotProps> = ({
  lang,
  slot = 'mid',
  onOpenConsent,
}) => {
  const isAr = lang === 'ar';
  const [dismissed, setDismissed] = useState(false);

  const cards = getCardsForSlot(slot);
  const [cardIdx, setCardIdx] = useState(0);

  // Actively purge any stale unregulated ad script tags that could remain in a cached DOM
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const scripts = Array.from(document.querySelectorAll('script[src]'));
    for (const s of scripts) {
      const src = (s.getAttribute('src') || '').toLowerCase();
      if (BLOCKED_AD_DOMAINS.some((domain) => src.includes(domain))) {
        s.parentNode?.removeChild(s);
      }
    }
    const legacyMount = document.getElementById('fa-partner-ad-slot');
    if (legacyMount) {
      legacyMount.innerHTML = '';
    }
  }, []);

  if (dismissed || cards.length === 0) {
    return null;
  }

  const card = cards[cardIdx % cards.length];
  const IconComp = CATEGORY_ICON[card.category] ?? ShoppingBag;

  const iconToneClass =
    card.accentTone === 'gold'
      ? 'bg-[#C6A96A]/15 text-[#9A7228] dark:text-[#E4C989] border-[#C6A96A]/35'
      : card.accentTone === 'slate'
      ? 'bg-[var(--fa-bg-alt)] text-[var(--fa-text)] border-[var(--fa-border-strong)]'
      : 'bg-[var(--fa-primary)]/10 text-[var(--fa-primary)] dark:text-[#7FD1AD] border-[var(--fa-primary)]/25';

  return (
    <section
      aria-label={isAr ? 'مساحة شريك موثوق وآمن للعائلة' : 'Family-safe trusted partner slot'}
      data-testid={`family-safe-ad-${slot}`}
      className="mx-auto w-full max-w-[1200px] px-4 py-4 sm:px-6 lg:px-8"
    >
      <div className="relative rounded-2xl border border-[var(--fa-border)] bg-[var(--fa-surface)]/85 px-4 py-3.5 sm:px-5 sm:py-4 transition-colors hover:border-[var(--fa-border-strong)]">
        {/* Top micro label row */}
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fa-muted)]">
          <div className="flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-[var(--fa-primary)] shrink-0" aria-hidden={true} />
            <span className="font-medium text-[var(--fa-text)]/80">
              {isAr ? 'إعلان موثوق · آمن للعائلة' : 'Trusted Family-Safe Spot'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{isAr ? card.storeNameAr : card.storeNameEn}</span>
          </div>

          <div className="flex items-center gap-3">
            {cards.length > 1 && (
              <button
                type="button"
                onClick={() => setCardIdx((prev) => (prev + 1) % cards.length)}
                className="text-[11px] font-medium text-[var(--fa-muted)] hover:text-[var(--fa-primary)] transition-colors cursor-pointer"
              >
                {isAr ? 'عرض آخر' : 'Next'}
              </button>
            )}
            {onOpenConsent && (
              <button
                type="button"
                onClick={onOpenConsent}
                className="text-[11px] font-medium text-[var(--fa-muted)] hover:text-[var(--fa-primary)] transition-colors cursor-pointer"
              >
                {isAr ? 'سياسة الإعلانات' : 'Ad policy'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label={isAr ? 'إخفاء هذه البطاقة' : 'Hide this card'}
              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--fa-muted)] hover:bg-[var(--fa-bg-alt)] hover:text-[var(--fa-text)] transition-colors cursor-pointer"
            >
              <X size={13} aria-hidden={true} />
            </button>
          </div>
        </div>

        {/* Clean single horizontal card body — never wraps page buttons */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${iconToneClass}`}
            >
              <IconComp size={18} aria-hidden={true} />
            </span>

            <div className="min-w-0 space-y-0.5">
              <p className="text-sm font-semibold text-[var(--fa-text)] leading-snug truncate">
                {isAr ? card.titleAr : card.titleEn}
              </p>
              <p className="text-xs leading-relaxed text-[var(--fa-muted)] line-clamp-2 sm:line-clamp-1">
                {isAr ? card.descriptionAr : card.descriptionEn}
              </p>
            </div>
          </div>

          <a
            href={card.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] px-4 text-xs font-semibold text-[var(--fa-primary)] hover:border-[var(--fa-primary)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] transition-colors whitespace-nowrap"
          >
            <span>{isAr ? card.ctaLabelAr : card.ctaLabelEn}</span>
            <ExternalLink size={12} aria-hidden={true} />
          </a>
        </div>
      </div>
    </section>
  );
};
