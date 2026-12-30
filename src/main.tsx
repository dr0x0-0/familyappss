import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { isBlockedAdUrl } from './data/familySafeAds.ts';
import './index.css';

// Permanent runtime guard: immediately strip any cached or injected bad ad scripts/iframes.
if (typeof document !== 'undefined') {
  const purgeIfUnsafe = (node: Element) => {
    const tag = node.tagName;
    if (tag === 'SCRIPT' || tag === 'IFRAME') {
      const src = node.getAttribute('src') || '';
      const srcDoc = node.getAttribute('srcdoc') || '';
      if ((src && isBlockedAdUrl(src)) || (srcDoc && isBlockedAdUrl(srcDoc))) {
        node.parentNode?.removeChild(node);
      }
    }
  };

  try {
    document.querySelectorAll('script[src], iframe').forEach(purgeIfUnsafe);
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((n) => {
          if (n instanceof Element) {
            purgeIfUnsafe(n);
            n.querySelectorAll?.('script[src], iframe').forEach(purgeIfUnsafe);
          }
        });
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  } catch {
    // Ignore restricted DOM environments
  }
}

// Ensure returning visitors automatically receive new deployments without clearing browser cache.
if (import.meta.env.PROD && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  try {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloaded = false;
    let lastCheckMs = 0;

    const triggerSwUpdateCheck = () => {
      const now = Date.now();
      if (now - lastCheckMs < 60_000) return;
      lastCheckMs = now;
      void navigator.serviceWorker
        .getRegistration()
        .then((reg) => reg?.update())
        .catch(() => {});
    };

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      window.location.reload();
    });

    window.addEventListener('load', () => {
      window.setTimeout(triggerSwUpdateCheck, 1500);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        triggerSwUpdateCheck();
      }
    });
  } catch {
    // Ignore restricted browser or iframe environments
  }
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
