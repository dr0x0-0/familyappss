import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ShieldCheck, X } from 'lucide-react';
import type { Language } from '../types/ecosystem';
import {
  CURRENT_POLICY_VERSION,
  POLICY_EFFECTIVE_DATE_AR,
  POLICY_EFFECTIVE_DATE_EN,
  type ConsentStatus,
} from '../utils/legalConsent';

interface ConsentBannerProps {
  lang: Language;
  visible: boolean;
  currentStatus: ConsentStatus;
  canClose: boolean;
  onAccept: () => void;
  onDecline: () => void;
  onClose: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

export const ConsentBanner: React.FC<ConsentBannerProps> = ({
  lang,
  visible,
  currentStatus,
  canClose,
  onAccept,
  onDecline,
  onClose,
  onOpenPrivacy,
  onOpenTerms,
}) => {
  const isAr = lang === 'ar';

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          key="legal-consent-banner"
          role="region"
          aria-live="polite"
          aria-label={isAr ? 'إشعار الموافقة على الشروط والخصوصية' : 'Terms and privacy consent notice'}
          data-testid="legal-consent-banner"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 bottom-0 z-50 p-3 sm:p-5 pb-safe pointer-events-none"
        >
          <div className="pointer-events-auto mx-auto max-w-[1120px] rounded-2xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)]/95 p-4 sm:p-5 text-[var(--fa-text)] shadow-[0_24px_60px_-20px_rgba(11,40,29,0.42)] backdrop-blur-[16px]">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--fa-border-strong)]/60 bg-[var(--fa-bg-alt)] text-[var(--fa-primary)]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </div>

                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h2 className="font-display text-sm sm:text-[15px] font-semibold text-[var(--fa-text)]">
                      {isAr
                        ? 'الموافقة على الشروط وسياسة الخصوصية'
                        : 'Terms & Privacy Consent'}
                    </h2>
                    <span className="tabular-nums text-[11px] font-semibold text-[var(--fa-accent)]">
                      {isAr
                        ? `الإصدار ${CURRENT_POLICY_VERSION} · ${POLICY_EFFECTIVE_DATE_AR}`
                        : `v${CURRENT_POLICY_VERSION} · ${POLICY_EFFECTIVE_DATE_EN}`}
                    </span>
                    {currentStatus !== 'unset' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--fa-primary)]">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        {currentStatus === 'accepted'
                          ? isAr
                            ? 'موافق حالياً'
                            : 'Currently accepted'
                          : isAr
                          ? 'مقتصر على الأساسي'
                          : 'Essential only'}
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-[13px] leading-relaxed text-[var(--fa-muted)]">
                    {isAr
                      ? 'يستخدم موقع Family Apps التخزين المحلي الأساسي لحفظ اللغة ووضع العرض، كما يتيح بعد موافقتك تحميل وحدات الإعلانات الخارجية لدعم استمرارية المنظومة المجانية. عند الرفض تُعطَّل السكربتات الإعلانية الاختيارية فوراً. يمكنك تعديل اختيارك في أي وقت من أسفل الصفحة.'
                      : 'Family Apps uses essential browser storage for language and display settings, and only loads optional third-party ad units if you accept. Declining keeps strictly essential functionality active and disables optional ad scripts. You can change your choice anytime in the footer.'}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs">
                    <button
                      type="button"
                      onClick={onOpenTerms}
                      className="font-semibold text-[var(--fa-primary)] underline-offset-4 hover:underline cursor-pointer"
                    >
                      {isAr ? 'شروط الاستخدام (2027)' : 'Terms of Use (2027)'}
                    </button>
                    <span aria-hidden="true" className="text-[var(--fa-muted)]">
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={onOpenPrivacy}
                      className="font-semibold text-[var(--fa-primary)] underline-offset-4 hover:underline cursor-pointer"
                    >
                      {isAr ? 'سياسة الخصوصية وحماية البيانات' : 'Privacy & Data Policy'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 shrink-0 lg:ps-4">
                <button
                  type="button"
                  data-testid="consent-decline-btn"
                  onClick={onDecline}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] px-4 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-primary)] hover:bg-[var(--fa-bg-alt)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isAr ? 'رفض (الأساسي فقط)' : 'Decline (Essential Only)'}
                </button>
                <button
                  type="button"
                  data-testid="consent-accept-btn"
                  onClick={onAccept}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[var(--fa-primary)] px-5 text-xs font-semibold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] shadow-[0_8px_20px_-10px_rgba(20,77,54,0.5)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isAr ? 'موافقة على الشروط' : 'Accept & Continue'}
                </button>
                {canClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={isAr ? 'إغلاق شريط الموافقة' : 'Close consent banner'}
                    className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center self-end sm:self-auto rounded-xl border border-[var(--fa-border)] text-[var(--fa-muted)] hover:text-[var(--fa-text)] hover:border-[var(--fa-primary)] transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
