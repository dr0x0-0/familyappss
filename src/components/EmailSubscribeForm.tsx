import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import type { Language } from '../types/ecosystem';
import { saveVerifiedSubscriber } from '../services/subscribersService';

interface EmailSubscribeFormProps {
  lang: Language;
  source?: string;
}

type Step = 'idle' | 'code_sent' | 'done';

export const EmailSubscribeForm: React.FC<EmailSubscribeFormProps> = ({
  lang,
  source = 'ecosystem_contact',
}) => {
  const isAr = lang === 'ar';
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [step, setStep] = useState<Step>('idle');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: 'ok' | 'warn' | 'err';
    text: string;
  } | null>(null);

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
      setFeedback({
        tone: 'err',
        text: isAr ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.',
      });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/email/send-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean, purpose: 'subscribe', lang }),
      });
      const data = (await res.json()) as {
        delivered?: boolean;
        status?: string;
        challengeToken?: string;
        error?: string;
      };

      if (res.ok && data.delivered && data.challengeToken) {
        setChallengeToken(data.challengeToken);
        setStep('code_sent');
        setFeedback({
          tone: 'ok',
          text: isAr
            ? 'تم إرسال رمز تحقق مكوّن من 6 أرقام إلى بريدك الإلكتروني.'
            : 'A 6-digit verification code has been sent to your email.',
        });
        return;
      }

      if (data.status === 'not_configured') {
        await saveVerifiedSubscriber({
          email: clean,
          lang,
          source,
          verified: false,
        });
        setStep('done');
        setFeedback({
          tone: 'warn',
          text: isAr
            ? 'تم تسجيل طلبك بحالة «قيد الانتظار» لأن خدمة إرسال البريد غير مفعّلة على الخادم بعد. لن نرسل لك أي رسالة حتى يتم التحقق لاحقاً.'
            : 'Your address was recorded as pending because server email delivery is not configured yet. No emails have been sent.',
        });
        return;
      }

      setFeedback({
        tone: 'err',
        text:
          data.error ||
          (isAr ? 'تعذر إرسال رمز التحقق حالياً.' : 'Unable to send verification code right now.'),
      });
    } catch {
      setFeedback({
        tone: 'err',
        text: isAr ? 'حدث خطأ في الاتصال بالخادم.' : 'Network error connecting to the server.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = code.trim();
    if (!/^\d{6}$/.test(cleanCode)) {
      setFeedback({
        tone: 'err',
        text: isAr ? 'أدخل رمز التحقق المكون من 6 أرقام.' : 'Enter the 6-digit verification code.',
      });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const verifyRes = await fetch('/api/email/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          code: cleanCode,
          purpose: 'subscribe',
          challengeToken,
        }),
      });
      const verifyData = (await verifyRes.json()) as {
        verified?: boolean;
        verificationToken?: string;
        error?: string;
      };
      if (!verifyRes.ok || !verifyData.verified || !verifyData.verificationToken) {
        setFeedback({
          tone: 'err',
          text:
            verifyData.error ||
            (isAr ? 'رمز التحقق غير صحيح أو منتهي الصلاحية.' : 'Invalid or expired verification code.'),
        });
        return;
      }

      const subRes = await fetch('/api/subscribers/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          verificationToken: verifyData.verificationToken,
        }),
      });
      const subData = (await subRes.json()) as { verified?: boolean };

      await saveVerifiedSubscriber({
        email: cleanEmail,
        lang,
        source,
        verified: Boolean(subData.verified),
      });

      setStep('done');
      setFeedback({
        tone: 'ok',
        text: isAr
          ? 'تم تأكيد بريدك الإلكتروني واشتراكك بنجاح.'
          : 'Your email address has been verified and subscribed.',
      });
    } catch {
      setFeedback({
        tone: 'err',
        text: isAr ? 'تعذر إكمال التحقق الآن.' : 'Could not complete verification right now.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#144D36]/15 dark:border-[#C6A96A]/20 bg-white/80 dark:bg-[#0F241B]/80 p-5 sm:p-6 space-y-4">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-xl bg-[#144D36]/10 dark:bg-[#C6A96A]/15 text-[#144D36] dark:text-[#C6A96A] flex items-center justify-center shrink-0">
          <Mail size={18} />
        </div>
        <div className="space-y-1">
          <h4 className="font-display text-base font-semibold text-[#10241B] dark:text-[#F5F1E6]">
            {isAr ? 'النشرة البريدية للتحديثات الرسمية' : 'Official Release Updates'}
          </h4>
          <p className="text-xs text-[#4F6158] dark:text-[#9BB0A5] leading-relaxed">
            {isAr
              ? 'اشترك لتصلك إشعارات الإصدارات الجديدة لتطبيقات Family Apps فقط — مع تأكيد ملكية البريد وبدون رسائل مزعجة.'
              : 'Receive occasional announcements for new Family Apps releases only — verified email, zero spam.'}
          </p>
        </div>
      </div>

      {step === 'idle' && (
        <form onSubmit={handleRequestCode} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="email"
            required
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="flex-1 min-h-[42px] rounded-xl border border-[#144D36]/20 dark:border-[#C6A96A]/25 bg-[#FAF7F0] dark:bg-[#091812] px-3.5 text-sm text-[#10241B] dark:text-[#F5F1E6] focus:outline-none focus:border-[#144D36] dark:focus:border-[#C6A96A]"
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#144D36] dark:bg-[#C6A96A] px-5 text-xs sm:text-sm font-semibold text-[#FAF7F0] dark:text-[#0B1612] cursor-pointer disabled:opacity-60"
          >
            <ShieldCheck size={15} />
            <span>{busy ? (isAr ? 'جارٍ الإرسال...' : 'Sending...') : isAr ? 'اشتراك وتحقق' : 'Subscribe'}</span>
          </button>
        </form>
      )}

      {step === 'code_sent' && (
        <form onSubmit={handleConfirmCode} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            dir="ltr"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder={isAr ? 'رمز التحقق (6 أرقام)' : '6-digit code'}
            className="flex-1 min-h-[42px] rounded-xl border border-[#144D36]/20 dark:border-[#C6A96A]/25 bg-[#FAF7F0] dark:bg-[#091812] px-3.5 font-mono text-sm tracking-widest text-center"
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#144D36] dark:bg-[#C6A96A] px-5 text-xs sm:text-sm font-semibold text-[#FAF7F0] dark:text-[#0B1612] cursor-pointer disabled:opacity-60"
          >
            <span>{busy ? (isAr ? 'جارٍ التحقق...' : 'Verifying...') : isAr ? 'تأكيد الرمز' : 'Confirm Code'}</span>
          </button>
        </form>
      )}

      {feedback && (
        <div
          className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
            feedback.tone === 'ok'
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
              : feedback.tone === 'warn'
              ? 'border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-200'
              : 'border-rose-500/35 bg-rose-500/10 text-rose-800 dark:text-rose-200'
          }`}
        >
          {feedback.tone === 'ok' ? (
            <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
          ) : (
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed">{feedback.text}</span>
        </div>
      )}
    </div>
  );
};
