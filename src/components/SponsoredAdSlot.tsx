import React, { useEffect, useRef } from 'react';
import type { Language } from '../types/ecosystem';

const PRIMARY_AD_SCRIPT_SRC = 'https://abscloud.org/1/e882e068dfd696bbd9fc563914537167';

interface BannerUnitConfig {
  id: string;
  key: string;
  width: number;
  height: number;
  src: string;
  labelEn: string;
  labelAr: string;
}

const BANNER_UNITS: readonly BannerUnitConfig[] = [
  {
    id: 'banner-468x60',
    key: '45446cd8a6590f380dc8da17184d3568',
    width: 468,
    height: 60,
    src: 'https://bauval.org/22/45446cd8a6590f380dc8da17184d3568',
    labelEn: '468x60 Partner Banner',
    labelAr: 'مساحة إعلان بانر 468x60',
  },
  {
    id: 'banner-320x50',
    key: '4fa6f876af8ea832fd32fbbb937fd4ec',
    width: 320,
    height: 50,
    src: 'https://bauval.org/22/4fa6f876af8ea832fd32fbbb937fd4ec',
    labelEn: '320x50 Partner Banner',
    labelAr: 'مساحة إعلان بانر 320x50',
  },
  {
    id: 'banner-160x300',
    key: 'dd90e3396b378a51ab8df7bfe120eab0',
    width: 160,
    height: 300,
    src: 'https://bauval.org/22/dd90e3396b378a51ab8df7bfe120eab0',
    labelEn: '160x300 Partner Skyscraper',
    labelAr: 'مساحة إعلان عمودي 160x300',
  },
];

function buildBannerSrcDoc(unit: BannerUnitConfig): string {
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent;
      }
    </style>
  </head>
  <body>
    <script>
      atOptions = {
        'key' : '${unit.key}',
        'format' : 'iframe',
        'height' : ${unit.height},
        'width' : ${unit.width},
        'params' : {}
      };
    </script>
    <script data-cfasync="false" src="${unit.src}"></script>
  </body>
</html>`;
}

interface BannerFrameProps {
  unit: BannerUnitConfig;
  lang: Language;
}

const BannerFrame: React.FC<BannerFrameProps> = ({ unit, lang }) => {
  const isAr = lang === 'ar';
  return (
    <div className="flex max-w-full justify-center overflow-x-auto">
      <iframe
        title={isAr ? unit.labelAr : unit.labelEn}
        srcDoc={buildBannerSrcDoc(unit)}
        width={unit.width}
        height={unit.height}
        scrolling="no"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
        style={{ width: unit.width, height: unit.height }}
        className="block shrink-0 border-0 bg-transparent"
      />
    </div>
  );
};

interface SponsoredAdSlotProps {
  lang: Language;
  consentStatus?: 'unset' | 'accepted' | 'declined';
  onOpenConsent?: () => void;
}

export const SponsoredAdSlot: React.FC<SponsoredAdSlotProps> = ({
  lang,
  consentStatus = 'unset',
  onOpenConsent,
}) => {
  const isAr = lang === 'ar';
  const primaryMountRef = useRef<HTMLDivElement | null>(null);
  const adsAllowed = consentStatus === 'accepted';

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (!adsAllowed) {
      // Remove any previously mounted ad script tag if user withdrew consent
      const existing = document.querySelector(`script[src="${PRIMARY_AD_SCRIPT_SRC}"]`);
      if (existing && existing.parentNode) {
        existing.parentNode.removeChild(existing);
      }
      return;
    }

    const primaryContainer = primaryMountRef.current;

    if (
      primaryContainer &&
      !document.querySelector(`script[src="${PRIMARY_AD_SCRIPT_SRC}"]`)
    ) {
      const primaryScript = document.createElement('script');
      primaryScript.src = PRIMARY_AD_SCRIPT_SRC;
      primaryScript.async = true;
      primaryScript.setAttribute('data-cfasync', 'false');
      primaryScript.onerror = () => {
        // Fail silently if blocked by client network or privacy extensions
      };
      primaryContainer.appendChild(primaryScript);
    }
  }, [adsAllowed]);

  const [banner468x60, banner320x50, banner160x300] = BANNER_UNITS;

  return (
    <section
      aria-label={isAr ? 'مساحة إعلانية مخصصة' : 'Sponsored advertisement slot'}
      className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8"
    >
      <div
        style={{ borderRadius: 'var(--fa-radius)' }}
        className="overflow-hidden border border-[var(--fa-border)] bg-[var(--fa-surface)]/80 px-4 py-4 sm:px-6 sm:py-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--fa-border)]/70 pb-2">
          <span className="text-[11px] font-semibold tracking-wide text-[var(--fa-muted)] uppercase">
            {isAr ? 'إعلانات برعاية' : 'Sponsored Advertisements'}
          </span>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--fa-muted)]">
            <span>
              {isAr ? 'دعم استمرارية المنظومة المجانية' : 'Supports free ecosystem access'}
            </span>
            {onOpenConsent && (
              <button
                type="button"
                onClick={onOpenConsent}
                className="font-semibold text-[var(--fa-primary)] hover:underline cursor-pointer"
              >
                {isAr ? 'إعدادات الموافقة' : 'Consent settings'}
              </button>
            )}
          </div>
        </div>

        {adsAllowed ? (
          <>
            {/* All three iframe banners isolated in their own srcDoc windows so atOptions never collide */}
            <div className="flex flex-col items-center justify-center gap-5 md:flex-row md:items-center md:justify-center md:gap-8">
              <div className="flex w-full max-w-[520px] flex-col items-center gap-4">
                <BannerFrame unit={banner468x60} lang={lang} />
                <BannerFrame unit={banner320x50} lang={lang} />
              </div>

              <div className="flex shrink-0 items-center justify-center">
                <BannerFrame unit={banner160x300} lang={lang} />
              </div>
            </div>

            {/* Primary ad network zone script mount */}
            <div
              ref={primaryMountRef}
              id="fa-partner-ad-slot"
              className="mt-3 flex min-h-[12px] w-full items-center justify-center overflow-x-auto text-center text-xs text-[var(--fa-muted)]"
            />
          </>
        ) : (
          <div className="flex flex-col items-center justify-between gap-3 py-4 text-center sm:flex-row sm:text-start">
            <p className="text-xs leading-relaxed text-[var(--fa-muted)] max-w-2xl">
              {consentStatus === 'declined'
                ? isAr
                  ? 'تم تعطيل وحدات الإعلانات الخارجية بناءً على اختيارك في إعدادات الخصوصية (التشغيل مقتصر على التخزين الأساسي فقط).'
                  : 'Optional third-party advertising units are disabled per your privacy choice (essential browser storage only).'
                : isAr
                ? 'لا تُحمَّل وحدات الإعلانات الخارجية إلا بعد موافقتك الصريحة عبر شريط الموافقة على الشروط والخصوصية.'
                : 'Optional third-party advertising units remain paused until you grant explicit consent in the notice bar.'}
            </p>
            {onOpenConsent && (
              <button
                type="button"
                onClick={onOpenConsent}
                className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] px-4 text-xs font-semibold text-[var(--fa-primary)] hover:bg-[var(--fa-bg-alt)] transition-colors cursor-pointer"
              >
                {isAr ? 'مراجعة الاختيار' : 'Manage choice'}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
