import React, { useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { ArrowLeft, ArrowRight, Globe, Lock, LogIn, LogOut, ShieldAlert } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import type { Language } from '../types/ecosystem';
import { AUTHORIZED_OWNER_EMAIL, isVerifiedOwnerAccount } from '../utils/ownerPortal';
import { getOwnerCopy } from '../data/ownerTranslations';
import { GeometricLogo } from './GeometricLogo';

interface OwnerLoginGateProps {
  lang: Language;
  onToggleLanguage: () => void;
  authReady: boolean;
  user: User | null;
  onBackToSite: () => void;
}

export const OwnerLoginGate: React.FC<OwnerLoginGateProps> = ({
  lang,
  onToggleLanguage,
  authReady,
  user,
  onBackToSite,
}) => {
  const copy = getOwnerCopy(lang).gate;
  const isRtl = lang === 'ar';
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isUnauthorizedSignedIn = Boolean(user && !isVerifiedOwnerAccount(user));

  const handleSignIn = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user') || msg.includes('cancelled-popup-request')) {
        // User intentionally closed sign-in popup
      } else if (msg.includes('popup-blocked')) {
        setErrorMsg(
          lang === 'ar'
            ? 'حظر المتصفح نافذة تسجيل الدخول داخل إطار المعاينة. افتح البوابة في تبويب مستقل للمتابعة.'
            : 'The browser blocked the sign-in popup inside the preview frame. Open this portal in a dedicated tab to sign in.'
        );
      } else if (msg.includes('unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        setErrorMsg(
          lang === 'ar'
            ? `النطاق (${host}) غير مضاف بعد في قائمة النطاقات المصرح بها في Firebase Authentication.`
            : `Domain (${host}) must be added under Authorized Domains in Firebase Authentication.`
        );
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      await signOut(auth);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      data-testid="owner-login-gate"
      className="min-h-screen flex flex-col justify-between bg-[var(--fa-bg)] px-4 py-8 text-[var(--fa-text)]"
    >
      {/* Minimal Top Bar */}
      <div className="mx-auto flex w-full max-w-[960px] items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] px-4 py-2 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer transition-colors"
        >
          {isRtl ? <ArrowRight size={14} /> : <ArrowLeft size={14} />}
          <span>{copy.backToSite}</span>
        </button>

        <button
          type="button"
          onClick={onToggleLanguage}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer"
        >
          <Globe size={14} aria-hidden="true" />
          <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
        </button>
      </div>

      {/* Centered Owner Portal Card */}
      <div className="mx-auto my-8 w-full max-w-md rounded-2xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-7 sm:p-9 shadow-lg space-y-6">
        <div className="flex items-center gap-3">
          <GeometricLogo size={36} label="Family Apps" />
          <div>
            <p className="text-xs font-semibold text-[var(--fa-accent)]">Family Apps</p>
            <h1 className="font-display text-2xl font-semibold leading-tight">{copy.title}</h1>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[var(--fa-muted)]">{copy.subtitle}</p>

        <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] px-4 py-3 text-xs space-y-1">
          <span className="block text-[var(--fa-muted)]">{copy.restrictedLabel}</span>
          <span dir="ltr" className="inline-flex items-center gap-1.5 font-mono font-semibold text-[var(--fa-text)]">
            <Lock size={12} className="text-[var(--fa-accent)]" aria-hidden="true" />
            {AUTHORIZED_OWNER_EMAIL}
          </span>
        </div>

        {!authReady ? (
          <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] py-4 text-center text-xs text-[var(--fa-muted)]">
            {copy.signingIn}
          </div>
        ) : isUnauthorizedSignedIn ? (
          <div className="space-y-4 rounded-xl border border-red-400/40 bg-red-500/10 p-4">
            <div className="flex items-start gap-2.5 text-red-500">
              <ShieldAlert size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-xs font-semibold">{copy.wrongAccountTitle}</p>
                <p className="text-xs opacity-90">{copy.wrongAccountBody}</p>
                <p dir="ltr" className="font-mono text-[11px] opacity-80">
                  {user?.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleSignOut}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-red-400/50 bg-[var(--fa-surface)] px-4 py-2 text-xs font-semibold text-[var(--fa-text)] cursor-pointer"
            >
              <LogOut size={14} aria-hidden="true" />
              <span>{copy.signOutBtn}</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            data-testid="owner-google-signin-btn"
            disabled={busy}
            onClick={handleSignIn}
            className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl bg-[var(--fa-primary)] px-5 py-3 text-sm font-semibold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] transition-colors cursor-pointer disabled:opacity-60"
          >
            <LogIn size={16} aria-hidden="true" />
            <span>{busy ? copy.signingIn : copy.signInBtn}</span>
          </button>
        )}

        {errorMsg && (
          <div role="alert" className="space-y-2 rounded-xl border border-red-400/40 bg-red-500/10 p-3 text-xs text-red-500">
            <p>{errorMsg}</p>
            <a
              href="?portal=owner"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block font-semibold underline"
            >
              {lang === 'ar' ? 'فتح البوابة في تبويب جديد' : 'Open Portal in New Tab'}
            </a>
          </div>
        )}

        <p className="border-t border-[var(--fa-border)] pt-4 text-[11px] leading-relaxed text-[var(--fa-muted)]">
          {copy.securityNote}
        </p>
      </div>

      <div className="text-center text-[11px] text-[var(--fa-muted)]">
        © {new Date().getFullYear()} Family Apps
      </div>
    </div>
  );
};
