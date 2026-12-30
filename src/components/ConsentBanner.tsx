import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import type { Language } from '../types/ecosystem';
import {
  CURRENT_POLICY_VERSION,
  POLICY_EFFECTIVE_DATE_AR,
  POLICY_EFFECTIVE_DATE_EN,
  type ConsentCategories,
  type ConsentStatus,
} from '../utils/legalConsent';

interface ConsentBannerProps {
  lang: Language;
  visible: boolean;
  currentStatus: ConsentStatus;
  currentCategories: ConsentCategories;
  canClose: boolean;
  onAcceptAll: () => void;
  onRejectOptional: () => void;
  onSaveCustom: (categories: Partial<ConsentCategories>) => void;
  onClose: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

export const ConsentBanner: React.FC<ConsentBannerProps> = ({
  lang,
  visible,
  currentStatus,
  currentCategories,
  canClose,
  onAcceptAll,
  onRejectOptional,
  onSaveCustom,
  onClose,
  onOpenPrivacy,
  onOpenTerms,
}) => {
  const isAr = lang === 'ar';
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [draftCats, setDraftCats] = useState<ConsentCategories>(currentCategories);

  useEffect(() => {
    if (visible) {
      setDraftCats(currentCategories);
    }
  }, [currentCategories, visible]);

  const statusLabel =
    currentStatus === 'accepted_all'
      ? isAr
        ? 'تم قبول الكل'
        : 'All accepted'
      : currentStatus === 'rejected_optional'
      ? isAr
        ? 'الأساسي فقط'
        : 'Essential only'
      : currentStatus === 'custom'
      ? isAr
        ? 'تفضيلات مخصصة'
        : 'Custom preferences'
      : null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          key="legal-consent-banner"
          role="region"
          aria-live="polite"
          aria-label={
            isAr ? 'إعدادات ملفات تعريف الارتباط والخصوصية' : 'Cookies and privacy consent notice'
          }
          data-testid="legal-consent-banner"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 bottom-0 z-50 p-3 sm:p-5 pb-safe pointer-events-none"
        >
          <div className="pointer-events-auto mx-auto max-w-[1120px] rounded-2xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)]/95 p-4 sm:p-5 text-[var(--fa-text)] shadow-[0_24px_60px_-20px_rgba(11,40,29,0.42)] backdrop-blur-[16px] space-y-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--fa-border-strong)]/60 bg-[var(--fa-bg-alt)] text-[var(--fa-primary)]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </div>

                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h2 className="font-display text-sm sm:text-[15px] font-semibold text-[var(--fa-text)]">
                      {isAr
                        ? 'إعدادات ملفات تعريف الارتباط والخصوصية'
                        : 'Cookie Preferences & Privacy Consent'}
                    </h2>
                    <span className="tabular-nums text-[11px] font-semibold text-[var(--fa-accent)]">
                      {isAr
                        ? `الإصدار ${CURRENT_POLICY_VERSION} · ${POLICY_EFFECTIVE_DATE_AR}`
                        : `v${CURRENT_POLICY_VERSION} · ${POLICY_EFFECTIVE_DATE_EN}`}
                    </span>
                    {statusLabel && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--fa-primary)]">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        {statusLabel}
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-[13px] leading-relaxed text-[var(--fa-muted)]">
                    {isAr
                      ? 'نستخدم التخزين الأساسي لتشغيل اللغة والوضع الليلي فقط. لا تُفعّل التحليلات أو معرّف الزائر العشوائي إلا بعد موافقتك الصريحة. إغلاق الإشعار لا يُعد موافقة. جميع الإعلانات المزعجة والمراهنات محظورة تماماً.'
                      : 'Essential storage runs strictly for language and theme. Analytics and pseudonymous visitor recognition activate only after explicit consent. Closing this notice never counts as consent. Harmful ads and popunders are permanently blocked.'}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs">
                    <button
                      type="button"
                      onClick={onOpenTerms}
                      className="font-semibold text-[var(--fa-primary)] underline-offset-4 hover:underline cursor-pointer"
                    >
                      {isAr ? 'شروط الاستخدام' : 'Terms of Use'}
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

              <div className="flex flex-wrap items-center gap-2 shrink-0 lg:ps-4">
                <button
                  type="button"
                  data-testid="consent-customize-btn"
                  onClick={() => setCustomizeOpen((v) => !v)}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3.5 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isAr ? 'تخصيص' : 'Customize'}</span>
                </button>
                <button
                  type="button"
                  data-testid="consent-decline-btn"
                  onClick={onRejectOptional}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] px-4 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-primary)] hover:bg-[var(--fa-bg-alt)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isAr ? 'رفض الاختياري' : 'Reject Optional'}
                </button>
                <button
                  type="button"
                  data-testid="consent-accept-btn"
                  onClick={onAcceptAll}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[var(--fa-primary)] px-5 text-xs font-semibold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] shadow-[0_8px_20px_-10px_rgba(20,77,54,0.5)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isAr ? 'قبول الكل' : 'Accept All'}
                </button>
                {canClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={isAr ? 'إغلاق شريط الموافقة' : 'Close consent banner'}
                    className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[var(--fa-border)] text-[var(--fa-muted)] hover:text-[var(--fa-text)] hover:border-[var(--fa-primary)] transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {customizeOpen && (
              <div className="border-t border-[var(--fa-border)] pt-4 space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {/* Strictly Necessary */}
                  <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/70 p-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="font-semibold">
                        {isAr ? 'ضرورية دائماً' : 'Strictly Necessary'}
                      </strong>
                      <span className="text-[10px] font-semibold text-[var(--fa-primary)]">
                        {isAr ? 'مفعّلة' : 'Always On'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--fa-muted)] leading-relaxed">
                      {isAr
                        ? 'اللغة والوضع الليلي وحفظ قرار الخصوصية فقط.'
                        : 'Required for language, theme, and saving consent status.'}
                    </p>
                  </div>

                  {/* Analytics */}
                  <label className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3 space-y-1 cursor-pointer">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="font-semibold">
                        {isAr ? 'التحليلات والإحصاء' : 'Analytics'}
                      </strong>
                      <input
                        type="checkbox"
                        checked={draftCats.analytics}
                        onChange={(e) =>
                          setDraftCats((prev) => ({ ...prev, analytics: e.target.checked }))
                        }
                        className="accent-[var(--fa-primary)] h-4 w-4"
                      />
                    </div>
                    <p className="text-[11px] text-[var(--fa-muted)] leading-relaxed">
                      {isAr
                        ? 'زيارات مجهولة الهوية وإحصائيات التنزيل دون استخدام البريد.'
                        : 'Pseudonymous visit and download metrics (never your email).'}
                    </p>
                  </label>

                  {/* Marketing */}
                  <label className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3 space-y-1 cursor-pointer">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="font-semibold">
                        {isAr ? 'التسويق الآمن' : 'Marketing'}
                      </strong>
                      <input
                        type="checkbox"
                        checked={draftCats.marketing}
                        onChange={(e) =>
                          setDraftCats((prev) => ({ ...prev, marketing: e.target.checked }))
                        }
                        className="accent-[var(--fa-primary)] h-4 w-4"
                      />
                    </div>
                    <p className="text-[11px] text-[var(--fa-muted)] leading-relaxed">
                      {isAr
                        ? 'تخصيص البطاقات الترويجية النظيفة والمتاجر الموثوقة.'
                        : 'Optional family-safe retail card relevance without ad trackers.'}
                    </p>
                  </label>

                  {/* Optional Preferences */}
                  <label className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3 space-y-1 cursor-pointer">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="font-semibold">
                        {isAr ? 'التفضيلات الاختيارية' : 'Optional Preferences'}
                      </strong>
                      <input
                        type="checkbox"
                        checked={draftCats.preferences}
                        onChange={(e) =>
                          setDraftCats((prev) => ({ ...prev, preferences: e.target.checked }))
                        }
                        className="accent-[var(--fa-primary)] h-4 w-4"
                      />
                    </div>
                    <p className="text-[11px] text-[var(--fa-muted)] leading-relaxed">
                      {isAr
                        ? 'تمييز الزائر العائد وحفظ تفضيلات التصفح المريحة.'
                        : 'Returning visitor recognition and optional viewing convenience.'}
                    </p>
                  </label>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setCustomizeOpen(false)}
                    className="min-h-[36px] rounded-lg border border-[var(--fa-border)] px-3.5 font-semibold cursor-pointer"
                  >
                    {isAr ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    data-testid="consent-save-custom-btn"
                    onClick={() => {
                      onSaveCustom(draftCats);
                      setCustomizeOpen(false);
                    }}
                    className="min-h-[36px] rounded-lg bg-[var(--fa-primary)] px-4 font-semibold text-[var(--fa-on-primary)] cursor-pointer"
                  >
                    {isAr ? 'حفظ التفضيلات' : 'Save Preferences'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
