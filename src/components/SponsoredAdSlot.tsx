import React, { useEffect, useRef } from 'react';
import type { Language } from '../types/ecosystem';

const PRIMARY_AD_SCRIPT_SRC = 'https://abscloud.org/1/e882e068dfd696bbd9fc563914537167';
const BANNER_AD_SCRIPT_SRC = 'https://bauval.org/22/45446cd8a6590f380dc8da17184d3568';
const BANNER_AD_KEY = '45446cd8a6590f380dc8da17184d3568';

const BANNER_SRCDOC = `<!doctype html>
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
        'key' : '${BANNER_AD_KEY}',
        'format' : 'iframe',
        'height' : 60,
        'width' : 468,
        'params' : {}
      };
    </script>
    <script data-cfasync="false" src="${BANNER_AD_SCRIPT_SRC}"></script>
  </body>
</html>`;

interface SponsoredAdSlotProps {
  lang: Language;
}

export const SponsoredAdSlot: React.FC<SponsoredAdSlotProps> = ({ lang }) => {
  const isAr = lang === 'ar';
  const primaryMountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof document === 'undefined') return;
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
  }, []);

  return (
    <section
      aria-label={isAr ? 'مساحة إعلانية مخصصة' : 'Sponsored advertisement slot'}
      className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8"
    >
      <div
        style={{ borderRadius: 'var(--fa-radius)' }}
        className="overflow-hidden border border-[var(--fa-border)] bg-[var(--fa-surface)]/80 px-4 py-4 sm:px-6 sm:py-5"
      >
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[var(--fa-border)]/70 pb-2">
          <span className="text-[11px] font-semibold tracking-wide text-[var(--fa-muted)] uppercase">
            {isAr ? 'إعلان برعاية' : 'Sponsored Advertisement'}
          </span>
          <span className="text-[11px] text-[var(--fa-muted)]">
            {isAr ? 'دعم استمرارية المنظومة المجانية' : 'Supports free ecosystem access'}
          </span>
        </div>

        <div className="flex flex-col items-center gap-3">
          {/* Isolated synchronous iframe host so document.write banner scripts execute reliably in React */}
          <div className="flex w-full justify-center overflow-x-auto">
            <iframe
              title={isAr ? 'مساحة إعلان بانر 468x60' : '468x60 Partner Banner'}
              srcDoc={BANNER_SRCDOC}
              width={468}
              height={60}
              scrolling="no"
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
              className="block h-[60px] w-[468px] shrink-0 border-0 bg-transparent"
            />
          </div>

          {/* Primary zone script mount */}
          <div
            ref={primaryMountRef}
            id="fa-partner-ad-slot"
            className="flex min-h-[12px] w-full items-center justify-center overflow-x-auto text-center text-xs text-[var(--fa-muted)]"
          />
        </div>
      </div>
    </section>
  );
};
