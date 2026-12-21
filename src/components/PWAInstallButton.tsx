import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import type { Language } from '../types/ecosystem';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: Language;
  variant?: 'hero' | 'footer';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang,
  variant = 'hero',
}) => {
  const isAr = lang === 'ar';
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        style={{ borderRadius: 'var(--fa-radius)' }}
        className={
          variant === 'hero'
            ? 'inline-flex min-h-[44px] items-center gap-2 border border-[var(--fa-primary)]/40 bg-[var(--fa-primary)]/10 px-4 py-3 text-sm font-semibold text-[var(--fa-primary)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer'
            : 'inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download size={15} aria-hidden="true" />
        <span>{isAr ? 'تثبيت كتطبيق' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          style={{ borderRadius: 'var(--fa-radius)' }}
          className={
            variant === 'hero'
              ? 'inline-flex min-h-[44px] items-center gap-2 border border-[var(--fa-primary)]/40 bg-[var(--fa-primary)]/10 px-4 py-3 text-sm font-semibold text-[var(--fa-primary)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer'
              : 'inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
          }
        >
          <Smartphone size={15} aria-hidden="true" />
          <span>{isAr ? 'تثبيت على iPhone' : 'Install on iOS'}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ borderRadius: 'var(--fa-radius)' }}
              className="w-full max-w-sm border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-6 text-[var(--fa-text)] shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">
                  {isAr ? 'تثبيت Family Apps على جهازك' : 'Install on iPhone / iPad'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--fa-border)] text-[var(--fa-muted)] cursor-pointer"
                  aria-label={isAr ? 'إغلاق' : 'Close'}
                >
                  <X size={15} />
                </button>
              </div>
              <ol className="space-y-2 text-sm text-[var(--fa-muted)] leading-relaxed">
                <li>
                  {isAr
                    ? '1. اضغط على زر المشاركة (Share) في شريط متصفح Safari.'
                    : '1. Tap the Share button in the Safari toolbar.'}
                </li>
                <li>
                  {isAr
                    ? '2. مرر للأسفل واختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).'
                    : '2. Scroll down and select "Add to Home Screen".'}
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-xl bg-[var(--fa-primary)] py-2.5 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
              >
                {isAr ? 'فهمت' : 'Got It'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ lang: Language }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  const isAr = lang === 'ar';

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 start-4 z-[90] inline-flex items-center gap-2 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--fa-text)] shadow-lg"
    >
      <WifiOff size={14} className="text-[var(--fa-accent)]" aria-hidden="true" />
      <span>
        {isAr
          ? 'وضع عدم الاتصال — يتم استخدام البيانات المحفوظة'
          : 'Offline Mode — Cached ecosystem data active'}
      </span>
    </div>
  );
};
