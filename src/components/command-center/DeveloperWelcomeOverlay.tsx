import React from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  Focus,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type {
  CommandIdentityProfile,
  CommandTabId,
  GeneratedGreeting,
  SessionActionSummaryItem,
  SessionFocusArea,
  WelcomeCadence,
} from '../../types/commandCenter';
import {
  COMMAND_TAB_METADATA,
  SESSION_FOCUS_LABELS,
} from '../../data/commandCenterData';
import {
  INTERFACE_TRANSITIONS_16,
  WELCOME_STYLE_PRESETS,
} from '../../data/creativeStudioData';
import type { ExtendedPersonalizationState } from '../../types/creativeStudio';

interface DeveloperWelcomeOverlayProps {
  lang: Language;
  greeting: GeneratedGreeting;
  identity: CommandIdentityProfile;
  sessionFocus: SessionFocusArea;
  cadence: WelcomeCadence;
  lastActiveTab: CommandTabId;
  lastEditedLabel: string;
  personalization?: ExtendedPersonalizationState;
  onDismiss: () => void;
  onCycleGreeting: () => void;
  onChangeFocus: (focus: SessionFocusArea) => void;
  onJumpToTab: (tab: CommandTabId) => void;
  onToggleFocusMode: () => void;
}

export const DeveloperWelcomeOverlay: React.FC<DeveloperWelcomeOverlayProps> = ({
  lang,
  greeting,
  identity,
  sessionFocus,
  cadence,
  lastActiveTab,
  lastEditedLabel,
  personalization,
  onDismiss,
  onCycleGreeting,
  onChangeFocus,
  onJumpToTab,
  onToggleFocusMode,
}) => {
  const isAr = lang === 'ar';
  const formattedDate = new Intl.DateTimeFormat(isAr ? 'ar-SA' : 'en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  const resumeTabMeta = COMMAND_TAB_METADATA[lastActiveTab] ?? COMMAND_TAB_METADATA.home;
  const entranceClass =
    INTERFACE_TRANSITIONS_16.find((t) => t.id === personalization?.welcomeEntrance)?.cssClass ??
    'cmd-trans-cinematic-fade';
  const stylePreset = personalization?.welcomeStyle
    ? WELCOME_STYLE_PRESETS[personalization.welcomeStyle]
    : WELCOME_STYLE_PRESETS.elegant;
  const customPool = personalization?.customGreetingMessages ?? [];
  const sublineText =
    customPool.length > 0
      ? customPool[
          personalization?.randomizeCustomGreetings
            ? Math.floor(Math.random() * customPool.length)
            : 0
        ]
      : personalization?.welcomeStyle
      ? isAr
        ? stylePreset.sampleAr(identity.displayName)
        : stylePreset.sampleEn(identity.displayName)
      : greeting.subline;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'ترحيب مركز القيادة' : 'Command Center Welcome'}
      data-testid="developer-welcome-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
    >
      <div
        className={`${entranceClass} relative w-full max-w-2xl overflow-hidden rounded-[var(--cmd-radius)] border border-[var(--cmd-accent)]/50 bg-[var(--cmd-surface)] text-[var(--cmd-text)] shadow-2xl`}
      >
        {/* Top Atmospheric Strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[var(--cmd-primary)] via-[var(--cmd-accent)] to-[var(--cmd-primary)]" />

        <div className="p-6 sm:p-8 space-y-6">
          {/* Meta row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[var(--cmd-muted)]">
              <Calendar size={14} className="text-[var(--cmd-accent)]" />
              <span>{formattedDate}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[var(--cmd-primary)]">
                {greeting.contextBadge}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onCycleGreeting}
                title={isAr ? 'تحية أخرى' : 'Another greeting'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] hover:border-[var(--cmd-accent)] cursor-pointer"
              >
                <RefreshCw size={13} />
              </button>
              <button
                type="button"
                onClick={onDismiss}
                aria-label={isAr ? 'إغلاق الترحيب' : 'Dismiss welcome'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] hover:border-[var(--cmd-accent)] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Greeting Headline & Identity */}
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-xl bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)] flex items-center justify-center font-display text-lg font-bold shrink-0">
              {identity.avatarInitials}
            </div>
            <div className="space-y-2 min-w-0">
              <div className="text-xs font-semibold text-[var(--cmd-accent)] flex items-center gap-1.5">
                <Sparkles size={13} />
                <span>{personalization?.workspaceName || 'FAMILY APPS · DEVELOPER COMMAND CENTER'}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-snug">
                {greeting.headline}
              </h2>
              <p className="text-sm text-[var(--cmd-muted)] leading-relaxed">
                {sublineText}
              </p>
              {personalization?.personalSignature && (
                <p className="text-[11px] font-mono text-[var(--cmd-muted)]">
                  {personalization.personalSignature}
                </p>
              )}
            </div>
          </div>

          {/* Optional Session Focus Picker */}
          <div className="rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/70 p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold flex items-center gap-1.5">
                <Compass size={13} className="text-[var(--cmd-primary)]" />
                <span>{isAr ? 'تركيز هذه الجلسة' : 'Session Focus Area'}</span>
              </span>
              <span className="text-[11px] text-[var(--cmd-muted)]">
                {cadence === 'every_entry'
                  ? isAr
                    ? 'يظهر عند كل دخول'
                    : 'Every entry'
                  : cadence === 'once_per_day'
                  ? isAr
                    ? 'مرة يومياً'
                    : 'Once daily'
                  : isAr
                  ? 'أول دخول بالجلسة'
                  : 'First login'}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(SESSION_FOCUS_LABELS) as SessionFocusArea[]).map((area) => {
                const active = sessionFocus === area;
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={() => onChangeFocus(area)}
                    className={`rounded-lg border px-2.5 py-1.5 font-medium cursor-pointer transition-colors ${
                      active
                        ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                        : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)] text-[var(--cmd-text)] hover:border-[var(--cmd-accent)]'
                    }`}
                  >
                    {isAr
                      ? SESSION_FOCUS_LABELS[area].ar
                      : SESSION_FOCUS_LABELS[area].en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {lastActiveTab !== 'home' ? (
              <button
                type="button"
                onClick={() => {
                  onJumpToTab(lastActiveTab);
                  onDismiss();
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3.5 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
              >
                <ArrowRight size={14} className={isAr ? 'rotate-180' : ''} />
                <span>
                  {isAr
                    ? `استكمال: ${resumeTabMeta.labelAr}`
                    : `Resume: ${lastEditedLabel || resumeTabMeta.labelEn}`}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onToggleFocusMode();
                  onDismiss();
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3.5 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
              >
                <Focus size={14} />
                <span>{isAr ? 'الدخول في وضع التركيز' : 'Enter Focus Mode'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onDismiss}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--cmd-primary)] px-6 text-xs sm:text-sm font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
            >
              <span>{isAr ? 'بدء العمل في مركز القيادة' : 'Enter Command Workspace'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface SessionExitReflectionModalProps {
  lang: Language;
  sessionActions: SessionActionSummaryItem[];
  sessionStartedAtMs: number;
  onConfirmExit: () => void;
  onCancel: () => void;
}

export const SessionExitReflectionModal: React.FC<SessionExitReflectionModalProps> = ({
  lang,
  sessionActions,
  sessionStartedAtMs,
  onConfirmExit,
  onCancel,
}) => {
  const isAr = lang === 'ar';
  const mins = Math.max(1, Math.round((Date.now() - sessionStartedAtMs) / 60000));

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="session-exit-reflection"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h3 className="font-display text-xl font-semibold">
              {isAr ? 'ملخص جلسة العمل الحالية' : 'Session Wrap-Up Summary'}
            </h3>
            <p className="text-xs text-[var(--cmd-muted)] tabular-nums">
              {isAr
                ? `مدة الجلسة: نحو ${mins} دقيقة · عدد الإجراءات المسجلة: ${sessionActions.length}`
                : `Session span: ~${mins} min · Recorded actions: ${sessionActions.length}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-[var(--cmd-muted)] hover:text-[var(--cmd-text)] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60 p-4 max-h-[220px] overflow-y-auto space-y-2 text-xs">
          {sessionActions.length === 0 ? (
            <p className="text-[var(--cmd-muted)] text-center py-3">
              {isAr
                ? 'لم تُسجّل تعديلات خلال هذه الجلسة — كانت جولة استعراض ومراجعة.'
                : 'No edits were committed during this session — inspection and review only.'}
            </p>
          ) : (
            sessionActions.map((act) => (
              <div key={act.id} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 size={13} className="text-[var(--cmd-primary)] shrink-0" />
                  <span className="truncate font-medium">{act.label}</span>
                </div>
                <span dir="ltr" className="font-mono text-[11px] text-[var(--cmd-muted)] shrink-0 tabular-nums">
                  {new Date(act.timestampMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[38px] rounded-lg border border-[var(--cmd-border)] px-4 text-xs font-semibold cursor-pointer"
          >
            {isAr ? 'البقاء في لوحة القيادة' : 'Stay in Dashboard'}
          </button>
          <button
            type="button"
            onClick={onConfirmExit}
            className="min-h-[38px] rounded-lg bg-[var(--cmd-primary)] px-4 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
          >
            {isAr ? 'مغادرة إلى الموقع العام' : 'Return to Public Site'}
          </button>
        </div>
      </div>
    </div>
  );
};
