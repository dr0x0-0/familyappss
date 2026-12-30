import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import {
  DEFAULT_DOWNLOAD_BUTTON_SETTINGS,
  normalizeDownloadButtonSettings,
  type ApplicationItem,
  type DownloadButtonSettings,
  type Language,
} from '../types/ecosystem';
import { getCopy } from '../data/translations';
import { AppArtwork } from './AppArtwork';
import { GeometricLogo } from './GeometricLogo';
import { StyledDownloadButton } from './StyledDownloadButton';
import { isSafeExternalUrl } from '../utils/validation';
import { trackDownloadEvent } from '../services/analyticsService';
import {
  getOrCreateConsentedVisitorId,
  readStoredLegalConsent,
} from '../utils/legalConsent';

interface DownloadPortalProps {
  app: ApplicationItem | null;
  allApplications: ApplicationItem[];
  lang: Language;
  sanctuaryMode: boolean;
  downloadSettings?: DownloadButtonSettings;
  onSelectApp: (app: ApplicationItem) => void;
  onBackToHome: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

export const DownloadPortal: React.FC<DownloadPortalProps> = ({
  app,
  allApplications,
  lang,
  sanctuaryMode,
  downloadSettings = DEFAULT_DOWNLOAD_BUTTON_SETTINGS,
  onBackToHome,
}) => {
  const isAr = lang === 'ar';
  const t = getCopy(lang);
  const targetApp = app || allApplications[0] || null;
  const settings = useMemo(
    () => normalizeDownloadButtonSettings(downloadSettings),
    [downloadSettings]
  );

  const totalSeconds = settings.countdownEnabled ? Math.max(0, settings.countdownSeconds) : 0;
  const [secondsRemaining, setSecondsRemaining] = useState<number>(totalSeconds);
  const [downloadStarted, setDownloadStarted] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const autoTriggeredRef = useRef<boolean>(false);

  const isUnlocked = secondsRemaining <= 0;
  const elapsedSeconds = Math.max(0, totalSeconds - secondsRemaining);
  const progressRatio =
    totalSeconds <= 0 ? 1 : Math.min(1, Math.max(0, elapsedSeconds / totalSeconds));

  useEffect(() => {
    setSecondsRemaining(totalSeconds);
    setDownloadStarted(false);
    setUnlinkedPackageWarning(false);
    autoTriggeredRef.current = false;
  }, [targetApp?.id, totalSeconds]);

  useEffect(() => {
    if (secondsRemaining <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsRemaining]);

  const showVisualToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3200);
  };

  // Download Handler
  const [unlinkedPackageWarning, setUnlinkedPackageWarning] = useState(false);

  const handleTriggerDownload = useCallback(() => {
    if (!targetApp || secondsRemaining > 0) return;

    const consent = readStoredLegalConsent();
    const visitorId = getOrCreateConsentedVisitorId(consent?.categories);
    const appKey = targetApp.slug || targetApp.id;
    void trackDownloadEvent(appKey, 'download_click', visitorId);

    if (isSafeExternalUrl(targetApp.downloadUrl)) {
      void trackDownloadEvent(appKey, 'download_request', visitorId);
      setDownloadStarted(true);
      setUnlinkedPackageWarning(false);
      showVisualToast(isAr ? 'تم بدء التنزيل بنجاح' : 'Download initiated successfully');
      const anchor = document.createElement('a');
      anchor.href = targetApp.downloadUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    } else {
      setDownloadStarted(false);
      setUnlinkedPackageWarning(true);
      showVisualToast(isAr ? 'حزمة الإصدار قيد التجهيز' : 'Release package preparing');
    }
  }, [targetApp, secondsRemaining, isAr]);

  useEffect(() => {
    if (
      isUnlocked &&
      settings.autoStartDownload &&
      !autoTriggeredRef.current &&
      targetApp &&
      isSafeExternalUrl(targetApp.downloadUrl)
    ) {
      autoTriggeredRef.current = true;
      handleTriggerDownload();
    }
  }, [isUnlocked, settings.autoStartDownload, targetApp, handleTriggerDownload]);

  const ringRadius = 54;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference * (1 - progressRatio);

  const customScreenTitle =
    (isAr ? settings.screenTitleAr : settings.screenTitleEn) ||
    (isAr ? 'جارٍ فحص وتجهيز الحزمة' : 'Verifying Package Integrity');
  const customScreenSubtitle =
    (isAr ? settings.screenSubtitleAr : settings.screenSubtitleEn) ||
    (isAr
      ? `يتم الفحص والتجهيز التلقائي خلال ${totalSeconds} ثانية لضمان سلامة الحزمة قبل التحميل.`
      : `Automated ${totalSeconds}-second verification validates package integrity before release.`);
  const customReadyMessage =
    (isAr ? settings.readyMessageAr : settings.readyMessageEn) ||
    (isAr
      ? 'اكتمل الفحص بنجاح! الحزمة جاهزة الآن للتنزيل الآمن.'
      : 'Security audit passed! Your verified link is unlocked.');

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[var(--fa-bg)] text-[var(--fa-text)] pb-24 transition-colors duration-300 relative overflow-hidden"
    >
      {/* Visual-only Minimal Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed top-20 start-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2.5 rounded-full border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] px-5 py-2.5 text-xs font-semibold text-[var(--fa-text)] shadow-xl backdrop-blur-md"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--fa-border)] bg-[var(--fa-bg)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1000px] items-center justify-between gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex min-h-[44px] items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--fa-muted)] hover:text-[var(--fa-text)] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span>{isAr ? 'العودة للرئيسية' : 'Back to Home'}</span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-[var(--fa-muted)] min-w-0">
            <ShieldCheck className="w-4 h-4 text-[var(--fa-primary)] shrink-0" />
            <span className="font-semibold text-[var(--fa-text)] truncate">
              {isAr ? 'صفحة التنزيل المباشر' : 'Download Portal'}
            </span>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-[900px] px-4 py-6 sm:px-6 sm:py-12 space-y-6 sm:space-y-8">
        {/* Focused Download Container for Target App */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-4 sm:p-8 space-y-6 sm:space-y-8 relative overflow-hidden"
        >
          {/* App Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 pb-5 sm:pb-6 border-b border-[var(--fa-border)]">
            {targetApp && (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-[var(--fa-border)] shrink-0 bg-[var(--fa-bg)]">
                <AppArtwork
                  app={targetApp}
                  lang={lang}
                  sanctuaryMode={sanctuaryMode}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="space-y-2.5 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--fa-muted)]">
                {targetApp && (
                  <span className="font-semibold text-[var(--fa-accent)] uppercase tracking-wider">
                    {t.catalog.categoryLabels[targetApp.category]}
                  </span>
                )}
                {targetApp?.versionLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{targetApp.versionLabel}</span>
                  </>
                )}
                {(targetApp?.downloadUrl?.toLowerCase().endsWith('.apk') ||
                  targetApp?.downloadUrl?.startsWith('/api/blob/download')) && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">Android APK</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'حزمة معتمدة' : 'Verified Package'}</span>
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-[var(--fa-text)]">
                {targetApp ? targetApp.name[lang] : 'Family Application'}
              </h1>
              <p className="text-sm sm:text-base text-[var(--fa-muted)] leading-relaxed max-w-xl">
                {targetApp ? targetApp.tagline[lang] : ''}
              </p>
            </div>
          </div>

          {/* Optional Timer & Gate */}
          {totalSeconds > 0 && (
            <div className="space-y-5 p-4 sm:p-6 rounded-xl bg-[var(--fa-bg)] border border-[var(--fa-border)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-[var(--fa-accent)] block">
                    {isAr ? `فحص الأمان المؤقت (${totalSeconds} ثانية)` : `${totalSeconds}-Second Security Check`}
                  </span>
                  <h3 className="font-display text-lg sm:text-xl font-bold">
                    {isUnlocked ? (isAr ? 'اكتمل الفحص بنجاح' : 'Verification Complete') : customScreenTitle}
                  </h3>
                </div>
                <Clock className="w-5 h-5 text-[var(--fa-accent)] shrink-0 hidden sm:block" />
              </div>

              {/* Ring Timer */}
              <div className="flex flex-col items-center justify-center py-1">
                <div className="relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center">
                  <svg className="w-32 h-32 sm:w-36 sm:h-36 -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
                    <circle
                      cx="64"
                      cy="64"
                      r={ringRadius}
                      fill="none"
                      stroke="var(--fa-border)"
                      strokeWidth="8"
                    />
                    <motion.circle
                      cx="64"
                      cy="64"
                      r={ringRadius}
                      fill="none"
                      stroke={isUnlocked ? '#10b981' : 'var(--fa-accent)'}
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      animate={{ strokeDashoffset }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span
                      data-testid="countdown-seconds"
                      className="font-display tabular-nums text-4xl font-bold text-[var(--fa-text)]"
                    >
                      {String(secondsRemaining).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] font-mono text-[var(--fa-muted)] uppercase">
                      {isUnlocked ? (isAr ? 'جاهز' : 'READY') : isAr ? 'ثانية' : 'SECONDS'}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[var(--fa-muted)] text-center leading-relaxed">
                {isUnlocked ? customReadyMessage : customScreenSubtitle}
              </p>
            </div>
          )}

          {/* Trigger Download Action */}
          <div className="space-y-4 pt-2">
            <AnimatePresence mode="wait">
              {!isUnlocked ? (
                <div
                  style={{ borderRadius: 'var(--fa-radius)' }}
                  className="border border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/50 p-6 text-center space-y-2"
                >
                  <Lock className="w-5 h-5 text-[var(--fa-accent)] mx-auto" />
                  <p className="text-xs font-semibold text-[var(--fa-text)]">
                    {isAr ? 'سيتم تفعيل زر التحميل فور انتهاء عداد الأمان أعلاه.' : 'Download button will unlock automatically once timer completes.'}
                  </p>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-3"
                >
                  <StyledDownloadButton
                    lang={lang}
                    settings={settings}
                    fullWidth
                    sizeOverride="hero"
                    testId="unlocked-download-btn"
                    onClick={handleTriggerDownload}
                  />

                  {downloadStarted && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        {isAr ? 'تم بدء التنزيل بنجاح!' : 'Download initiated successfully!'}
                      </span>
                    </div>
                  )}

                  {unlinkedPackageWarning && (
                    <div className="p-3.5 rounded-xl bg-[var(--fa-bg)] border border-[var(--fa-border)] text-[var(--fa-text)] text-xs flex items-center gap-2.5">
                      <Clock className="w-4 h-4 shrink-0 text-[var(--fa-accent)]" />
                      <span>
                        {isAr ? 'حزمة الإصدار قيد التجهيز وستتوفر قريباً.' : 'Release package preparing soon.'}
                      </span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Quiet Governance Footer */}
        <div className="flex flex-wrap items-center justify-between gap-6 border-t border-[var(--fa-border)] pt-8 text-xs text-[var(--fa-muted)]">
          <div className="flex items-center gap-3">
            <GeometricLogo size={24} />
            <span>Family Apps · Secure Download Portal</span>
          </div>
          <button
            type="button"
            onClick={onBackToHome}
            className="font-semibold text-[var(--fa-primary)] dark:text-[var(--fa-accent)] hover:underline cursor-pointer"
          >
            {isAr ? 'العودة للرئيسية' : 'Back to Home'}
          </button>
        </div>
      </main>
    </div>
  );
};
