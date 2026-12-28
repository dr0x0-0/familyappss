import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronDown,
  MessageSquareQuote,
  Send,
  Star,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type { AppReviewItem } from '../../types/cms';
import { fetchAllReviews } from '../../services/cmsService';
import { submitVisitorInquiry } from '../../services/firestoreService';
import { BLUEPRINT_CONSTRAINTS } from '../../utils/ownerPortal';
import {
  WIRD_SUPPORT_CATEGORIES,
  WIRD_SUPPORT_FAQ,
  type WirdSubRoute,
} from '../../data/wirdHqData';
import { WirdReveal } from './WirdVisualSlots';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const isValidEmail = (value: string): boolean => EMAIL_PATTERN.test(value.trim());

/* ========================================================================= */
/* 1. /wird/rating                                                           */
/* ========================================================================= */
const RATING_NOTE_TYPES = [
  { id: 'suggestion', labelAr: 'اقتراح', labelEn: 'Suggestion' },
  { id: 'bug', labelAr: 'مشكلة تقنية', labelEn: 'Technical Issue' },
  { id: 'ux', labelAr: 'تجربة استخدام', labelEn: 'User Experience' },
  { id: 'general', labelAr: 'ملاحظة عامة', labelEn: 'General Note' },
] as const;

const RATING_COOLDOWN_KEY = 'wird_rating_last_submit_v1';

export function WirdRatingPage({
  lang,
  onNavigate,
  reducedMotion,
}: {
  lang: Language;
  onNavigate: (route: WirdSubRoute) => void;
  reducedMotion: boolean;
}) {
  const isAr = lang === 'ar';
  const [stars, setStars] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [noteType, setNoteType] = useState<(typeof RATING_NOTE_TYPES)[number]['id']>('suggestion');
  const [message, setMessage] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [reviewingDraft, setReviewingDraft] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resultMode, setResultMode] = useState<'cloud_sent' | 'validated_only' | null>(null);
  const [approvedReviews, setApprovedReviews] = useState<AppReviewItem[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);

  useEffect(() => {
    let active = true;
    fetchAllReviews()
      .then((list) => {
        if (!active) return;
        setApprovedReviews(list.filter((r) => r.appId.toLowerCase() === 'wird').slice(0, 6));
      })
      .catch(() => {
        if (active) setApprovedReviews([]);
      })
      .finally(() => {
        if (active) setLoadingReviews(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const validateDraft = (): boolean => {
    setError(null);
    if (stars < 1 || stars > 5) {
      setError(isAr ? 'يرجى اختيار تقييم من 1 إلى 5 نجوم.' : 'Please choose a rating between 1 and 5 stars.');
      return false;
    }

    const trimmedMsg = message.trim();
    if (trimmedMsg.length < 10) {
      setError(
        isAr
          ? 'يرجى كتابة ملاحظة لا تقل عن 10 أحرف.'
          : 'Please enter feedback of at least 10 characters.'
      );
      return false;
    }

    const trimmedEmail = email.trim();
    if (trimmedEmail && !isValidEmail(trimmedEmail)) {
      setError(
        isAr ? 'يرجى إدخال بريد إلكتروني صحيح أو تركه فارغاً.' : 'Enter a valid email address or leave it blank.'
      );
      return false;
    }
    return true;
  };

  const handleRequestReview = (e: FormEvent) => {
    e.preventDefault();
    if (!validateDraft()) return;
    setReviewingDraft(true);
  };

  const handleConfirmSubmit = async () => {
    if (!validateDraft()) {
      setReviewingDraft(false);
      return;
    }

    const trimmedMsg = message.trim();
    const trimmedEmail = email.trim();

    // Prevent rapid duplicate submissions in the same browser session
    try {
      const last = Number(window.sessionStorage.getItem(RATING_COOLDOWN_KEY) || '0');
      if (last && Date.now() - last < 30_000) {
        setError(
          isAr
            ? 'تم استلام محاولة قبل قليل. يرجى الانتظار قليلاً قبل إرسال تقييم آخر.'
            : 'A submission was just sent. Please wait a moment before sending another.'
        );
        setReviewingDraft(false);
        return;
      }
    } catch {
      // Ignore restricted sessionStorage
    }

    setSubmitting(true);
    try {
      const selectedType = RATING_NOTE_TYPES.find((t) => t.id === noteType);
      const composed = `[WIRD Rating: ${stars}/5 | ${selectedType?.labelEn ?? noteType}]\n${trimmedMsg}`.slice(
        0,
        BLUEPRINT_CONSTRAINTS.inquiryMessageMax
      );

      if (trimmedEmail) {
        await submitVisitorInquiry(
          {
            name: (displayName.trim() || 'WIRD User').slice(0, BLUEPRINT_CONSTRAINTS.inquiryNameMax),
            email: trimmedEmail,
            topic: 'application',
            message: composed,
          },
          lang
        );
        try {
          window.sessionStorage.setItem(RATING_COOLDOWN_KEY, String(Date.now()));
        } catch {
          // Ignore storage restrictions
        }
        setResultMode('cloud_sent');
      } else {
        // Honest fallback: existing Firestore rules require email on /inquiries; never pretend saved.
        try {
          window.sessionStorage.setItem(RATING_COOLDOWN_KEY, String(Date.now()));
        } catch {
          // Ignore storage restrictions
        }
        setResultMode('validated_only');
      }
      setReviewingDraft(false);
    } catch {
      setError(
        isAr
          ? 'تعذّر إرسال التقييم حالياً. حاول مرة أخرى لاحقاً.'
          : 'Could not submit your rating right now. Please try again later.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const selectedNoteType = RATING_NOTE_TYPES.find((t) => t.id === noteType);

  return (
    <div>
      <section className="wird-hq-hero-bg border-b border-[var(--wird-border)]">
        <div className="mx-auto max-w-4xl px-4 py-9 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <p className="text-xs font-semibold text-[var(--wird-gold)]">
            {isAr ? 'مشاركة الرأي' : 'Feedback'}
          </p>
          <h1 className="mt-2 text-[clamp(1.65rem,3.6vw,2.75rem)] font-bold leading-[1.28] text-[var(--wird-ink)]">
            {isAr ? 'تقييم WIRD' : 'Rate WIRD'}
          </h1>
          <p className="mt-2.5 sm:mt-3 max-w-2xl text-sm sm:text-base leading-[1.8] text-[var(--wird-muted)]">
            {isAr
              ? 'رأيك يساعد في تحسين تجربة القرآن والأذكار ومواقيت الصلاة داخل تطبيق وِرد. يمكنك مراجعة تقييمك قبل الإرسال، وتُراجَع الآراء يدوياً قبل عرضها.'
              : 'Your feedback helps refine the Quran, Adhkar, and prayer experience inside WIRD. Review your rating before sending; all entries are moderated before any public display.'}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-16 space-y-10 sm:space-y-14">
        <WirdReveal reducedMotion={reducedMotion}>
          {resultMode ? (
            <div className="rounded-xl border border-[var(--wird-border-gold)] bg-[var(--wird-surface-elevated)] p-5 sm:p-8 text-center space-y-4">
              <CheckCircle2 className="mx-auto h-11 w-11 text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]" />
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--wird-ink)]">
                {resultMode === 'cloud_sent'
                  ? isAr
                    ? 'تم إرسال تقييمك للمراجعة بنجاح'
                    : 'Your rating was submitted for review'
                  : isAr
                  ? 'تم التحقق من مدخلاتك بنجاح'
                  : 'Your rating form was validated'}
              </h2>
              <p className="mx-auto max-w-xl text-sm leading-relaxed text-[var(--wird-muted)]">
                {resultMode === 'cloud_sent'
                  ? isAr
                    ? 'وصلت رسالتك إلى صندوق المالك الخاص لمراجعتها قبل نشر أي رأي في قسم آراء المستخدمين.'
                    : 'Your message reached the owner inbox privately for moderation before any public review posting.'
                  : isAr
                  ? 'نظراً لعدم إدخال بريد إلكتروني، لم يتم حفظ التقييم في قاعدة البيانات بعد. هذه الواجهة جاهزة للربط المباشر بقاعدة بيانات تقييمات مستقلة مستقبلاً — أو يمكنك إضافة بريدك لإرساله فوراً.'
                  : 'Because no email was entered, this rating was not persisted to the database. This form is ready for a dedicated public ratings backend, or you can include an email to send it privately to the owner.'}
              </p>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setResultMode(null);
                    setReviewingDraft(false);
                    setMessage('');
                    setStars(0);
                  }}
                  className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center rounded-xl border border-[var(--wird-border)] px-5 text-xs font-semibold text-[var(--wird-ink)] cursor-pointer"
                >
                  {isAr ? 'تقييم جديد' : 'Write another'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('reviews')}
                  className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center rounded-xl bg-[var(--wird-emerald)] px-5 text-xs font-semibold text-[var(--wird-on-emerald)] cursor-pointer"
                >
                  {isAr ? 'صفحة آراء المستخدمين' : 'All Reviews'}
                </button>
              </div>
            </div>
          ) : reviewingDraft ? (
            <div className="space-y-5 sm:space-y-6 rounded-xl border border-[var(--wird-border-gold)] bg-[var(--wird-surface-elevated)] p-4 sm:p-7">
              <div className="space-y-1 border-b border-[var(--wird-border)] pb-4">
                <p className="text-xs font-semibold text-[var(--wird-gold)]">
                  {isAr ? 'الخطوة 2 من 2' : 'Step 2 of 2'}
                </p>
                <h2 className="text-lg sm:text-xl font-bold text-[var(--wird-ink)]">
                  {isAr ? 'مراجعة التقييم قبل الإرسال' : 'Review Your Rating Before Sending'}
                </h2>
              </div>

              <div className="space-y-4 rounded-2xl border border-[var(--wird-border)] bg-[var(--wird-surface)] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1" aria-label={`${stars} / 5`}>
                    {[1, 2, 3, 4, 5].map((value) => (
                      <Star
                        key={value}
                        className={`h-5 w-5 ${
                          value <= stars ? 'fill-[#c6a96a] text-[#c6a96a]' : 'text-[var(--wird-border)]'
                        }`}
                      />
                    ))}
                    <span className="ms-2 text-sm font-semibold text-[var(--wird-ink)] tabular-nums">
                      {stars} / 5
                    </span>
                  </div>
                  <span className="text-xs font-medium text-[var(--wird-muted)]">
                    {isAr ? selectedNoteType?.labelAr : selectedNoteType?.labelEn}
                  </span>
                </div>

                <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--wird-ink)]">
                  {message.trim()}
                </p>

                <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-[var(--wird-border)] pt-3 text-xs text-[var(--wird-muted)]">
                  <span>
                    {isAr ? 'الاسم:' : 'Name:'}{' '}
                    <strong className="font-medium text-[var(--wird-ink)]">
                      {displayName.trim() || (isAr ? 'غير محدد' : 'Not provided')}
                    </strong>
                  </span>
                  <span>
                    {isAr ? 'البريد:' : 'Email:'}{' '}
                    <strong className="font-medium text-[var(--wird-ink)]" dir="ltr">
                      {email.trim() || (isAr ? 'غير مضاف' : 'Not provided')}
                    </strong>
                  </span>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[var(--wird-muted)]">
                {email.trim()
                  ? isAr
                    ? 'عند التأكيد، سيتم إرسال التقييم إلى صندوق المالك الخاص لمراجعته قبل أي نشر عام.'
                    : 'Confirming sends this rating privately to the owner inbox for moderation.'
                  : isAr
                  ? 'لم يتم إدخال بريد إلكتروني، لذا لن يُحفظ التقييم في قاعدة البيانات عند التأكيد بل سيتم التحقق من النموذج محلياً فقط.'
                  : 'No email was entered, so confirming validates your draft locally without saving to the database.'}
              </p>

              {error && (
                <p role="alert" className="rounded-xl border border-red-300/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300">
                  {error}
                </p>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleConfirmSubmit()}
                  disabled={submitting}
                  className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[var(--wird-emerald)] px-6 text-sm font-semibold text-[var(--wird-on-emerald)] transition-colors hover:bg-[var(--wird-emerald-deep)] disabled:opacity-60 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {submitting
                      ? isAr
                        ? 'جارٍ الإرسال...'
                        : 'Submitting...'
                      : email.trim()
                      ? isAr
                        ? 'تأكيد وإرسال التقييم'
                        : 'Confirm & Send'
                      : isAr
                      ? 'تأكيد والتحقق من النموذج'
                      : 'Confirm Validation'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setReviewingDraft(false)}
                  disabled={submitting}
                  className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center rounded-xl border border-[var(--wird-border)] px-5 text-sm font-semibold text-[var(--wird-ink)] cursor-pointer"
                >
                  {isAr ? 'تعديل التقييم' : 'Edit Rating'}
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleRequestReview}
              noValidate
              className="space-y-5 sm:space-y-6 rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-4 sm:p-7"
            >
              {/* Star Rating */}
              <div className="space-y-2.5">
                <label className="block text-sm font-semibold text-[var(--wird-ink)]">
                  {isAr ? 'التقييم العام (من 1 إلى 5 نجوم)' : 'Overall Rating (1 to 5 stars)'}
                </label>
                <div className="flex items-center gap-1.5 sm:gap-2" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((value) => {
                    const active = value <= (hoveredStar || stars);
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={stars === value}
                        aria-label={`${value} / 5`}
                        onMouseEnter={() => setHoveredStar(value)}
                        onMouseLeave={() => setHoveredStar(0)}
                        onClick={() => setStars(value)}
                        className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface)] transition-transform hover:scale-105 cursor-pointer"
                      >
                        <Star
                          className={`h-6 w-6 transition-colors ${
                            active
                              ? 'fill-[#c6a96a] text-[#c6a96a]'
                              : 'text-[var(--wird-muted)]'
                          }`}
                        />
                      </button>
                    );
                  })}
                  {stars > 0 && (
                    <span className="ms-2 text-sm font-semibold text-[var(--wird-ink)] tabular-nums">
                      {stars} / 5
                    </span>
                  )}
                </div>
              </div>

              {/* Feedback Type */}
              <div className="space-y-2.5">
                <label className="block text-sm font-semibold text-[var(--wird-ink)]">
                  {isAr ? 'نوع الملاحظة' : 'Feedback Type'}
                </label>
                <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1">
                  {RATING_NOTE_TYPES.map((type) => {
                    const active = noteType === type.id;
                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setNoteType(type.id)}
                        className={`inline-flex min-h-[40px] items-center rounded-xl px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[var(--wird-emerald)] text-[var(--wird-on-emerald)]'
                            : 'border border-[var(--wird-border)] bg-[var(--wird-surface)] text-[var(--wird-muted)] hover:text-[var(--wird-ink)]'
                        }`}
                      >
                        {isAr ? type.labelAr : type.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Message */}
              <div className="space-y-2">
                <label htmlFor="wird-rating-msg" className="block text-sm font-semibold text-[var(--wird-ink)]">
                  {isAr ? 'رأيك وانطباعك عن التطبيق' : 'Your Feedback & Impression'}
                </label>
                <textarea
                  id="wird-rating-msg"
                  rows={5}
                  maxLength={800}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    isAr
                      ? 'اكتب رأيك أو ملاحظتك أو اقتراحك بوضوح...'
                      : 'Share your thoughts, impression, or suggestion clearly...'
                  }
                  className="w-full rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface)] px-4 py-3 text-sm text-[var(--wird-ink)] placeholder:text-[var(--wird-muted)]/70 focus:border-[var(--wird-emerald)] focus:outline-none"
                />
              </div>

              {/* Optional Identity for Private Review Delivery */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="wird-rating-name" className="block text-xs font-semibold text-[var(--wird-ink)]">
                    {isAr ? 'الاسم المعروض (اختياري)' : 'Display Name (optional)'}
                  </label>
                  <input
                    id="wird-rating-name"
                    type="text"
                    maxLength={BLUEPRINT_CONSTRAINTS.inquiryNameMax}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={isAr ? 'يظهر فقط عند موافقتك' : 'Shown only with your consent'}
                    className="min-h-[46px] w-full rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface)] px-4 text-sm text-[var(--wird-ink)] focus:border-[var(--wird-emerald)] focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="wird-rating-email" className="block text-xs font-semibold text-[var(--wird-ink)]">
                    {isAr ? 'البريد الإلكتروني (لإرسال التقييم للمراجعة)' : 'Email (sends privately for review)'}
                  </label>
                  <input
                    id="wird-rating-email"
                    type="email"
                    dir="ltr"
                    maxLength={BLUEPRINT_CONSTRAINTS.inquiryEmailMax}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="min-h-[46px] w-full rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface)] px-4 text-sm text-[var(--wird-ink)] focus:border-[var(--wird-emerald)] focus:outline-none"
                  />
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[var(--wird-muted)]">
                {isAr
                  ? 'لا تُنشر التقييمات تلقائياً للعامة. إدخال البريد يتيح إرسال ملاحظتك للمراجعة الخاصة داخل لوحة المالك.'
                  : 'Ratings are never auto-published. Adding an email delivers your note privately to the owner dashboard for review.'}
              </p>

              {error && (
                <p role="alert" className="rounded-xl border border-red-300/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[var(--wird-emerald)] px-6 text-sm font-semibold text-[var(--wird-on-emerald)] transition-colors hover:bg-[var(--wird-emerald-deep)] cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>{isAr ? 'مراجعة التقييم قبل الإرسال' : 'Review Before Sending'}</span>
              </button>
            </form>
          )}
        </WirdReveal>

        {/* Moderated User Reviews Section */}
        <WirdReveal delay={0.06} reducedMotion={reducedMotion}>
          <div className="space-y-5 border-t border-[var(--wird-border)] pt-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[var(--wird-gold)]">
                  {isAr ? 'آراء حقيقية ومعتمدة' : 'Approved User Feedback'}
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--wird-ink)]">
                  {isAr ? 'آراء مستخدمي WIRD' : 'What WIRD Users Say'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('reviews')}
                className="text-xs font-semibold text-[var(--wird-emerald)] dark:text-[var(--wird-gold)] hover:underline cursor-pointer"
              >
                {isAr ? 'عرض الصفحة المستقلة' : 'View full page'}
              </button>
            </div>

            {loadingReviews ? (
              <div className="rounded-2xl border border-[var(--wird-border)] bg-[var(--wird-surface)] p-8 text-center text-sm text-[var(--wird-muted)]">
                {isAr ? 'جارٍ التحقق من الآراء المعتمدة...' : 'Checking approved reviews...'}
              </div>
            ) : approvedReviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--wird-border-gold)] bg-[var(--wird-surface)] px-6 py-10 text-center space-y-2">
                <MessageSquareQuote className="mx-auto h-8 w-8 text-[var(--wird-gold)]" strokeWidth={1.6} />
                <p className="text-sm font-semibold text-[var(--wird-ink)]">
                  {isAr ? 'لا توجد آراء معتمدة معروضة بعد' : 'No approved reviews displayed yet'}
                </p>
                <p className="mx-auto max-w-md text-xs leading-relaxed text-[var(--wird-muted)]">
                  {isAr
                    ? 'تظهر هنا التقييمات الحقيقية فقط بعد مراجعتها واعتمادها، دون أي أسماء أو آراء أو أعداد تقييمات وهمية.'
                    : 'Only verified reviews approved by the owner appear here—no fabricated names, quotes, or review counts.'}
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {approvedReviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="flex flex-col justify-between rounded-2xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-5 space-y-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-1" aria-label={`${rev.rating} / 5`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`h-4 w-4 ${
                              n <= rev.rating
                                ? 'fill-[#c6a96a] text-[#c6a96a]'
                                : 'text-[var(--wird-border)]'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm leading-relaxed text-[var(--wird-ink)]">
                        {isAr ? rev.commentAr || rev.commentEn : rev.commentEn || rev.commentAr}
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-[var(--wird-border)] pt-2.5 text-xs text-[var(--wird-muted)]">
                      <span className="font-semibold text-[var(--wird-ink)]">{rev.authorName}</span>
                      <span className="tabular-nums">
                        {new Date(rev.createdAtMs).toLocaleDateString(isAr ? 'ar' : 'en')}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </WirdReveal>
      </section>
    </div>
  );
}

/* ========================================================================= */
/* 2. /wird/reviews                                                          */
/* ========================================================================= */
export function WirdReviewsPage({
  lang,
  onNavigate,
  reducedMotion,
}: {
  lang: Language;
  onNavigate: (route: WirdSubRoute) => void;
  reducedMotion: boolean;
}) {
  const isAr = lang === 'ar';
  const [reviews, setReviews] = useState<AppReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'newest' | 'highest'>('newest');

  useEffect(() => {
    let active = true;
    fetchAllReviews()
      .then((list) => {
        if (!active) return;
        setReviews(list.filter((r) => r.appId.toLowerCase() === 'wird'));
      })
      .catch(() => {
        if (active) setReviews([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sorted = useMemo(() => {
    const copy = [...reviews];
    if (sortBy === 'highest') {
      copy.sort((a, b) => b.rating - a.rating || b.createdAtMs - a.createdAtMs);
    } else {
      copy.sort((a, b) => b.createdAtMs - a.createdAtMs);
    }
    return copy;
  }, [reviews, sortBy]);

  return (
    <div>
      <section className="wird-hq-hero-bg border-b border-[var(--wird-border)]">
        <div className="mx-auto max-w-5xl px-4 py-9 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <p className="text-xs font-semibold text-[var(--wird-gold)]">
            {isAr ? 'آراء حقيقية ومراجَعة' : 'Verified & Moderated'}
          </p>
          <h1 className="mt-2 text-[clamp(1.65rem,3.6vw,2.75rem)] font-bold leading-[1.28] text-[var(--wird-ink)]">
            {isAr ? 'ماذا يقول مستخدمو WIRD؟' : 'What WIRD Users Say'}
          </h1>
          <p className="mt-2.5 sm:mt-3 max-w-2xl text-sm sm:text-base leading-[1.8] text-[var(--wird-muted)]">
            {isAr
              ? 'نعرض هنا الآراء الحقيقية المعتمدة فقط بعد مراجعتها — ولا نستخدم أي شهادات أو أسماء أو تقييمات وهمية.'
              : 'Only authentic, moderated reviews approved by the owner appear here—never fabricated names or ratings.'}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-16 space-y-6 sm:space-y-8">
        {reviews.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[var(--wird-muted)] tabular-nums">
              {isAr ? `${reviews.length} رأي معتمد` : `${reviews.length} approved reviews`}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSortBy('newest')}
                className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold cursor-pointer ${
                  sortBy === 'newest'
                    ? 'bg-[var(--wird-emerald)] text-[var(--wird-on-emerald)]'
                    : 'border border-[var(--wird-border)] text-[var(--wird-muted)]'
                }`}
              >
                {isAr ? 'الأحدث' : 'Newest'}
              </button>
              <button
                type="button"
                onClick={() => setSortBy('highest')}
                className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold cursor-pointer ${
                  sortBy === 'highest'
                    ? 'bg-[var(--wird-emerald)] text-[var(--wird-on-emerald)]'
                    : 'border border-[var(--wird-border)] text-[var(--wird-muted)]'
                }`}
              >
                {isAr ? 'الأعلى تقييماً' : 'Highest Rated'}
              </button>
            </div>
          </div>
        )}

        <WirdReveal reducedMotion={reducedMotion}>
          {loading ? (
            <div className="rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface)] p-8 sm:p-10 text-center text-sm text-[var(--wird-muted)]">
              {isAr ? 'جارٍ تحميل الآراء المعتمدة...' : 'Loading approved reviews...'}
            </div>
          ) : sorted.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--wird-border-gold)] bg-[var(--wird-surface)] px-5 py-10 sm:px-6 sm:py-16 text-center space-y-4">
              <MessageSquareQuote className="mx-auto h-9 w-9 sm:h-10 sm:w-10 text-[var(--wird-gold)]" strokeWidth={1.6} />
              <h2 className="text-lg sm:text-xl font-bold text-[var(--wird-ink)]">
                {isAr ? 'لا توجد آراء منشورة بعد' : 'No published reviews yet'}
              </h2>
              <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--wird-muted)]">
                {isAr
                  ? 'كن أول من يشارك تجربته الصادقة مع تطبيق WIRD | وِرد. تُراجَع جميع المشاركات قبل نشرها للحفاظ على جودة وموثوقية المحتوى.'
                  : 'Be the first to share your honest experience with WIRD. Every submission is moderated before publication.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('rating')}
                className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center rounded-xl bg-[var(--wird-emerald)] px-6 text-xs font-semibold text-[var(--wird-on-emerald)] cursor-pointer"
              >
                {isAr ? 'شارك تقييمك الآن' : 'Share Your Rating'}
              </button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {sorted.map((rev) => (
                <article
                  key={rev.id}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-6 space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-1" aria-label={`${rev.rating} / 5`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-4 w-4 ${
                            n <= rev.rating
                              ? 'fill-[#c6a96a] text-[#c6a96a]'
                              : 'text-[var(--wird-border)]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-[var(--wird-ink)]">
                      {isAr ? rev.commentAr || rev.commentEn : rev.commentEn || rev.commentAr}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--wird-border)] pt-3 text-xs text-[var(--wird-muted)]">
                    <span className="font-semibold text-[var(--wird-ink)]">{rev.authorName}</span>
                    <span className="tabular-nums">
                      {new Date(rev.createdAtMs).toLocaleDateString(isAr ? 'ar' : 'en')}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </WirdReveal>
      </section>
    </div>
  );
}

/* ========================================================================= */
/* 3. /wird/support                                                          */
/* ========================================================================= */
export function WirdSupportPage({
  lang,
  reducedMotion,
}: {
  lang: Language;
  reducedMotion: boolean;
}) {
  const isAr = lang === 'ar';
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<string>(WIRD_SUPPORT_CATEGORIES[0].id);
  const [appVersion, setAppVersion] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidEmail(email)) {
      setError(isAr ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.');
      return;
    }

    if (description.trim().length < 10) {
      setError(
        isAr
          ? 'يرجى كتابة وصف واضح للمشكلة لا يقل عن 10 أحرف.'
          : 'Please describe the issue with at least 10 characters.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const cat = WIRD_SUPPORT_CATEGORIES.find((c) => c.id === category);
      const versionPart = appVersion.trim() ? ` | v${appVersion.trim().slice(0, 24)}` : '';
      const message = `[WIRD Support: ${cat?.labelEn ?? category}${versionPart}]\n${description.trim()}`.slice(
        0,
        BLUEPRINT_CONSTRAINTS.inquiryMessageMax
      );

      await submitVisitorInquiry(
        {
          name: 'WIRD Support User',
          email: email.trim(),
          topic: 'application',
          message,
        },
        lang
      );

      setSubmitted(true);
      setDescription('');
      setAppVersion('');
    } catch {
      setError(
        isAr
          ? 'تعذّر إرسال البلاغ حالياً. يرجى المحاولة مرة أخرى بعد قليل.'
          : 'Unable to send your support request right now. Please try again shortly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="wird-hq-hero-bg border-b border-[var(--wird-border)]">
        <div className="mx-auto max-w-5xl px-4 py-9 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <p className="text-xs font-semibold text-[var(--wird-gold)]">
            {isAr ? 'المساعدة والتواصل' : 'Help & Support'}
          </p>
          <h1 className="mt-2 text-[clamp(1.65rem,3.6vw,2.75rem)] font-bold leading-[1.28] text-[var(--wird-ink)]">
            {isAr ? 'مركز دعم WIRD' : 'WIRD Support Center'}
          </h1>
          <p className="mt-2.5 sm:mt-3 max-w-2xl text-sm sm:text-base leading-[1.8] text-[var(--wird-muted)]">
            {isAr
              ? 'أرسل مشكلة تقنية أو اقتراح تطوير مباشرة إلى صندوق الدعم الخاص بالتطبيق، أو اطّلع على الأسئلة الشائعة.'
              : 'Send a technical issue or feature suggestion straight to the owner support inbox, or explore FAQs below.'}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <div className="grid gap-8 sm:gap-10 lg:grid-cols-12">
          {/* Form */}
          <WirdReveal reducedMotion={reducedMotion} className="lg:col-span-7">
            {submitted ? (
              <div className="rounded-xl border border-[var(--wird-border-gold)] bg-[var(--wird-surface-elevated)] p-5 sm:p-8 text-center space-y-4">
                <CheckCircle2 className="mx-auto h-11 w-11 text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]" />
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--wird-ink)]">
                  {isAr ? 'تم استلام رسالتك بنجاح' : 'Support request received'}
                </h2>
                <p className="text-sm leading-relaxed text-[var(--wird-muted)]">
                  {isAr
                    ? 'وصل بلاغك إلى مركز إدارة الموقع وسيتم الاطلاع عليه ومراجعته.'
                    : 'Your message has been delivered to the site inbox for review.'}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center rounded-xl bg-[var(--wird-emerald)] px-6 text-xs font-semibold text-[var(--wird-on-emerald)] cursor-pointer"
                >
                  {isAr ? 'إرسال رسالة أخرى' : 'Send another request'}
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-5 rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] p-4 sm:p-7"
              >
                <h2 className="text-lg sm:text-xl font-bold text-[var(--wird-ink)]">
                  {isAr ? 'نموذج إرسال مشكلة أو استفسار' : 'Report an Issue or Ask a Question'}
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="wird-sup-email" className="block text-xs font-semibold text-[var(--wird-ink)]">
                      {isAr ? 'البريد الإلكتروني *' : 'Email Address *'}
                    </label>
                    <input
                      id="wird-sup-email"
                      type="email"
                      dir="ltr"
                      required
                      maxLength={BLUEPRINT_CONSTRAINTS.inquiryEmailMax}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="min-h-[46px] w-full rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface)] px-4 text-sm text-[var(--wird-ink)] focus:border-[var(--wird-emerald)] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="wird-sup-ver" className="block text-xs font-semibold text-[var(--wird-ink)]">
                      {isAr ? 'رقم إصدار التطبيق (اختياري)' : 'App Version (optional)'}
                    </label>
                    <input
                      id="wird-sup-ver"
                      type="text"
                      dir="ltr"
                      maxLength={24}
                      value={appVersion}
                      onChange={(e) => setAppVersion(e.target.value)}
                      placeholder="4.1"
                      className="min-h-[46px] w-full rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface)] px-4 text-sm text-[var(--wird-ink)] focus:border-[var(--wird-emerald)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="wird-sup-cat" className="block text-xs font-semibold text-[var(--wird-ink)]">
                    {isAr ? 'نوع المشكلة' : 'Issue Category'}
                  </label>
                  <select
                    id="wird-sup-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface)] px-4 text-sm text-[var(--wird-ink)] focus:border-[var(--wird-emerald)] focus:outline-none"
                  >
                    {WIRD_SUPPORT_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {isAr ? c.labelAr : c.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="wird-sup-desc" className="block text-xs font-semibold text-[var(--wird-ink)]">
                    {isAr ? 'وصف المشكلة *' : 'Description *'}
                  </label>
                  <textarea
                    id="wird-sup-desc"
                    rows={5}
                    required
                    maxLength={850}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={
                      isAr
                        ? 'اشرح المشكلة أو الاقتراح بأكبر قدر من الوضوح...'
                        : 'Describe what happened or share your suggestion...'
                    }
                    className="w-full rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface)] px-4 py-3 text-sm text-[var(--wird-ink)] focus:border-[var(--wird-emerald)] focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="rounded-xl border border-red-300/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[var(--wird-emerald)] px-6 text-sm font-semibold text-[var(--wird-on-emerald)] transition-colors hover:bg-[var(--wird-emerald-deep)] disabled:opacity-60 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {submitting
                      ? isAr
                        ? 'جارٍ الإرسال...'
                        : 'Sending...'
                      : isAr
                      ? 'إرسال البلاغ'
                      : 'Send Request'}
                  </span>
                </button>
              </form>
            )}
          </WirdReveal>

          {/* Official Contact Placeholder & FAQ */}
          <WirdReveal delay={0.06} reducedMotion={reducedMotion} className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface)] p-4 sm:p-6 space-y-2">
              <h2 className="text-base font-semibold text-[var(--wird-ink)]">
                {isAr ? 'قنوات التواصل الرسمية' : 'Official Contact Channels'}
              </h2>
              <p className="text-xs leading-relaxed text-[var(--wird-muted)]">
                {isAr
                  ? 'ستُضاف عناوين البريد الإلكتروني أو أرقام التواصل الرسمية هنا فور اعتمادها من المالك. حالياً يعمل نموذج الدعم مباشرة كقناة التواصل المعتمدة.'
                  : 'Official email addresses or contact links will be listed here once provided by the owner. The support form currently serves as the active contact channel.'}
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-bold text-[var(--wird-ink)]">
                {isAr ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
              </h2>
              <div className="divide-y divide-[var(--wird-border)] rounded-xl border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)]">
                {WIRD_SUPPORT_FAQ.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx} className="px-4">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex min-h-[48px] w-full items-center justify-between gap-3 py-3 text-start text-sm font-semibold text-[var(--wird-ink)] cursor-pointer"
                      >
                        <span>{isAr ? item.qAr : item.qEn}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[var(--wird-muted)] transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={reducedMotion ? false : { opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22 }}
                            className="overflow-hidden"
                          >
                            <p className="pb-3.5 text-xs leading-relaxed text-[var(--wird-muted)]">
                              {isAr ? item.aAr : item.aEn}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </WirdReveal>
        </div>
      </section>
    </div>
  );
}
