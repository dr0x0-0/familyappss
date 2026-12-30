import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import type { ContactFormInput, Language } from '../types/ecosystem';
import type { MotionConfig } from '../types/studio';
import type { SiteArticleItem } from '../types/cms';
import { fetchAllArticles } from '../services/cmsService';
import { useResolvedCopy } from '../context/SiteLiveContentContext';
import { SPONSORSHIP_CONFIG } from '../data/applications';
import { isSafeExternalUrl, validateContactForm } from '../utils/validation';
import { submitVisitorInquiry } from '../services/firestoreService';
import { ProductTimelineReleases } from './ProductTimelineReleases';
import { AppMediaGallery } from './AppMediaGallery';
import { SITE_BACKGROUNDS } from '../data/brandBackgrounds';
import { LEGAL_CONTACT_EMAIL } from '../utils/legalConsent';
import { GeometricLogo } from './GeometricLogo';
import { EmailSubscribeForm } from './EmailSubscribeForm';

interface EcosystemSectionProps {
  lang: Language;
  motionConfig: MotionConfig;
  replaySeed: number;
  reducedMotion: boolean;
  sponsorship?: {
    enabled: boolean;
    label: string;
    partnerName: string;
    partnerUrl: string;
  };
  showPhilosophy?: boolean;
  showContact?: boolean;
}

export const EcosystemSection: React.FC<EcosystemSectionProps> = ({
  lang,
  motionConfig,
  replaySeed,
  reducedMotion,
  sponsorship,
  showPhilosophy = true,
  showContact = true,
}) => {
  const t = useResolvedCopy(lang);
  const isAr = lang === 'ar';
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const [formState, setFormState] = useState<ContactFormInput>({
    name: '',
    email: '',
    topic: 'general',
    message: '',
  });
  const [errors, setErrors] = useState<
    Partial<Record<'name' | 'email' | 'message', 'nameRequired' | 'emailInvalid' | 'messageRequired'>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [articles, setArticles] = useState<SiteArticleItem[]>([]);
  const [expandedArticleId, setExpandedArticleId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void fetchAllArticles()
      .then((items) => {
        if (active) {
          setArticles(items.filter((a) => a.published));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const result = validateContactForm(formState);
    if (!result.valid) {
      setErrors(result.errors);
      setSubmitError('');
      setSubmitted(false);
      return;
    }

    setErrors({});
    setSubmitError('');
    setFormState(result.sanitized);
    setSubmitting(true);
    try {
      await submitVisitorInquiry(result.sanitized, lang);
      setSubmitted(true);
    } catch {
      setSubmitError(t.contact.submitError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetContact = () => {
    setFormState({ name: '', email: '', topic: 'general', message: '' });
    setErrors({});
    setSubmitError('');
    setSubmitted(false);
  };

  return (
    <>
      {/* INVERTED DEEP-EMERALD GEOMETRIC PHILOSOPHY BAND */}
      {showPhilosophy && (
        <section
          id="ecosystem"
          className="relative overflow-hidden border-b border-white/10 bg-[var(--fa-footer-bg)] text-[var(--fa-footer-text)] transition-colors duration-200"
        >
          {/* Standalone Deep Emerald Geometric Backdrop */}
          <img
            src={SITE_BACKGROUNDS.geometricEmeraldDark.src}
            alt=""
            aria-hidden="true"
            width={SITE_BACKGROUNDS.geometricEmeraldDark.width}
            height={SITE_BACKGROUNDS.geometricEmeraldDark.height}
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-70 select-none"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#051811]/78 via-[#0B281D]/56 to-[#051811]/86"
          />
          <div className="relative z-10 mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24 space-y-12 sm:space-y-14">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
              <div className="space-y-3 lg:col-span-7">
                <p className="text-xs font-semibold text-[var(--fa-accent)]">
                  <span className="tabular-nums">03</span>
                  <span aria-hidden="true" className="mx-2 opacity-45">
                    /
                  </span>
                  {t.ecosystem.kicker}
                </p>
                <h2
                  className="font-display font-semibold tracking-tight leading-[1.16]"
                  style={{ fontSize: 'clamp(1.8rem, 3.3vw, 3rem)', textWrap: 'balance' }}
                >
                  {t.ecosystem.title}
                </h2>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-row items-start sm:items-center gap-5">
                <GeometricLogo
                  size={104}
                  variant="wordmark"
                  darkSurface
                  animateLogo
                  label="Family Apps — منظومة العائلة"
                />
                <p className="text-sm leading-[1.85] opacity-85">{t.ecosystem.intro}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3 border-t border-white/15 pt-10">
              {t.ecosystem.pillars.map((pillar, idx) => (
                <motion.div
                  key={`${pillar.index}-${replaySeed}-${motionConfig.entranceStyle}`}
                  initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{
                    duration: 0.25 / Math.max(0.4, motionConfig.speed),
                    delay: reducedMotion ? 0 : idx * 0.05,
                  }}
                  className="space-y-3 md:border-s md:border-white/12 md:first:border-s-0 md:ps-7 md:first:ps-0"
                >
                  <span className="tabular-nums text-xs font-semibold text-[var(--fa-accent)] block">
                    {pillar.index}
                  </span>
                  <h3 className="font-display text-lg font-semibold leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-[1.8] opacity-80">{pillar.body}</p>
                </motion.div>
              ))}
            </div>

            <div className="flex flex-col gap-3 border-t border-white/15 pt-7 sm:flex-row sm:items-center sm:justify-between text-xs">
              <div className="max-w-2xl space-y-1 opacity-85">
                <span className="font-semibold text-[var(--fa-accent)] block">
                  {t.ecosystem.futureTitle}
                </span>
                <p className="leading-relaxed">{t.ecosystem.futureBody}</p>
              </div>

              {sponsorship?.enabled && sponsorship.partnerName && (
                <div className="flex items-center gap-2 shrink-0">
                  <span className="opacity-70">
                    {sponsorship.label || SPONSORSHIP_CONFIG.slots[0]?.label[lang]}
                  </span>
                  {isSafeExternalUrl(sponsorship.partnerUrl) ? (
                    <a
                      href={sponsorship.partnerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[var(--fa-accent)] hover:underline"
                    >
                      <span>{sponsorship.partnerName}</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="font-semibold text-[var(--fa-accent)]">
                      {sponsorship.partnerName}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--fa-accent)]/25 bg-[var(--fa-bg)]/94 backdrop-blur-md text-[var(--fa-text)] p-6 sm:p-8 shadow-[0_20px_50px_-28px_rgba(0,0,0,0.45)]">
              <ProductTimelineReleases lang={lang} showCmsReleases={false} />
            </div>
          </div>
        </section>
      )}

      {/* TEXT-FIRST OFFICIAL ARTICLES */}
      {showPhilosophy && articles.length > 0 && (
        <section
          id="articles"
          className="border-b border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] transition-colors duration-200"
        >
          <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--fa-border)] pb-5">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[var(--fa-primary)]">
                  {isAr ? 'منشورات ورؤى المنظومة' : 'Ecosystem Insights & Articles'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
                  {isAr ? 'المقالات والأخبار الرسمية' : 'Official Articles & News'}
                </h2>
              </div>
              <span className="tabular-nums text-xs text-[var(--fa-muted)]">
                {articles.length} {isAr ? 'مقالات منشورة' : 'published articles'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {articles.map((art) => {
                const isExpanded = expandedArticleId === art.id;
                const title = isAr ? art.titleAr || art.titleEn : art.titleEn || art.titleAr;
                const excerpt = isAr
                  ? art.excerptAr || art.excerptEn
                  : art.excerptEn || art.excerptAr;
                const content = isAr
                  ? art.contentAr || art.contentEn
                  : art.contentEn || art.contentAr;

                return (
                  <article
                    key={art.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 sm:p-6 hover:border-[var(--fa-primary)] transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-[var(--fa-muted)]">
                        <span className="font-medium text-[var(--fa-accent)]">/{art.slug}</span>
                        <span className="tabular-nums">
                          {new Date(art.publishedAtMs).toLocaleDateString(
                            isAr ? 'ar-SA' : 'en-US'
                          )}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-semibold leading-snug text-[var(--fa-text)]">
                        {title}
                      </h3>
                      <p className="text-sm leading-[1.75] text-[var(--fa-muted)]">{excerpt}</p>
                      {isExpanded && (
                        <div className="pt-3 border-t border-[var(--fa-border)] space-y-4 text-sm leading-[1.8] text-[var(--fa-text)] whitespace-pre-wrap">
                          {content && <p>{content}</p>}
                          <AppMediaGallery
                            lang={lang}
                            compact
                            images={art.mediaImages}
                            videos={art.mediaVideos}
                          />
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedArticleId(isExpanded ? null : art.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[var(--fa-primary)] hover:text-[var(--fa-accent)] transition-colors cursor-pointer self-start"
                    >
                      <span>
                        {isExpanded
                          ? isAr
                            ? 'عرض أقل'
                            : 'Read less'
                          : isAr
                          ? 'اقرأ المقال كاملًا'
                          : 'Read full article'}
                      </span>
                      {isExpanded ? (
                        <ChevronUp size={14} aria-hidden="true" />
                      ) : (
                        <ChevronDown size={14} aria-hidden="true" />
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* EXECUTIVE CONTACT SPLIT WITH SUNLIT DAWN HORIZON BACKDROP */}
      {showContact && (
        <section
          id="contact"
          className="relative overflow-hidden border-b border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] transition-colors duration-200"
        >
          {/* Standalone Dawn F Waves Backdrop */}
          <img
            src={SITE_BACKGROUNDS.dawnFWaves.src}
            alt=""
            aria-hidden="true"
            width={SITE_BACKGROUNDS.dawnFWaves.width}
            height={SITE_BACKGROUNDS.dawnFWaves.height}
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-48 dark:opacity-28 select-none"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[var(--fa-bg)]/92 via-[var(--fa-bg)]/74 to-[var(--fa-bg)]/88"
          />
          <div className="relative z-10 mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 lg:items-start">
              <div className="lg:col-span-5 space-y-6">
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-[var(--fa-primary)]">
                    <span className="tabular-nums">04</span>
                    <span aria-hidden="true" className="mx-2 text-[var(--fa-muted)]">
                      /
                    </span>
                    {t.contact.kicker}
                  </p>
                  <h2
                    className="font-display font-semibold tracking-tight leading-[1.18]"
                    style={{ fontSize: 'clamp(1.75rem, 3.1vw, 2.6rem)', textWrap: 'balance' }}
                  >
                    {t.contact.title}
                  </h2>
                  <p className="text-sm sm:text-[15px] leading-[1.8] text-[var(--fa-muted)]">
                    {t.contact.subtitle}
                  </p>
                </div>

                <div className="divide-y divide-[var(--fa-border)] border-y border-[var(--fa-border)] text-xs">
                  <div className="flex items-center justify-between py-3.5">
                    <span className="font-semibold text-[var(--fa-text)]">
                      {t.contact.topics.general}
                    </span>
                    <span className="text-[var(--fa-muted)]">01</span>
                  </div>
                  <div className="flex items-center justify-between py-3.5">
                    <span className="font-semibold text-[var(--fa-text)]">
                      {t.contact.topics.application}
                    </span>
                    <span className="text-[var(--fa-muted)]">02</span>
                  </div>
                  <div className="flex items-center justify-between py-3.5">
                    <span className="font-semibold text-[var(--fa-text)]">
                      {t.contact.topics.partnership}
                    </span>
                    <span className="text-[var(--fa-muted)]">03</span>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                  {t.contact.boundaryNote}
                </p>

                <p className="text-xs text-[var(--fa-muted)]">
                  {isAr ? 'البريد الرسمي للدعم الفني: ' : 'Official Support Email: '}
                  <a
                    href={`mailto:${LEGAL_CONTACT_EMAIL}`}
                    dir="ltr"
                    className="font-semibold text-[var(--fa-primary)] hover:underline break-all"
                  >
                    {LEGAL_CONTACT_EMAIL}
                  </a>
                </p>
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-[var(--fa-border-strong)]/50 bg-[var(--fa-surface)]/86 backdrop-blur-[14px] p-6 sm:p-8 shadow-[0_18px_46px_-26px_rgba(11,40,29,0.24)]">
                {submitted ? (
                  <div data-testid="contact-success" className="space-y-4 py-6">
                    <div className="flex items-center gap-2.5 text-[var(--fa-primary)]">
                      <CheckCircle2 size={22} aria-hidden="true" />
                      <h3 className="font-display text-xl font-semibold">
                        {t.contact.successTitle}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-[var(--fa-muted)] max-w-lg">
                      {t.contact.successBody}
                    </p>
                    <button
                      type="button"
                      onClick={handleResetContact}
                      className="inline-flex min-h-[42px] items-center rounded-lg border border-[var(--fa-primary)] px-5 text-xs font-semibold text-[var(--fa-primary)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] cursor-pointer transition-colors"
                    >
                      {t.contact.resetBtn}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold text-[var(--fa-text)]"
                        >
                          {t.contact.nameLabel}
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          autoComplete="name"
                          maxLength={80}
                          value={formState.name}
                          onChange={(e) =>
                            setFormState((prev) => ({ ...prev, name: e.target.value }))
                          }
                          placeholder={t.contact.namePlaceholder}
                          aria-invalid={Boolean(errors.name)}
                          className="min-h-[44px] w-full rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3.5 text-sm text-[var(--fa-text)] placeholder:text-[var(--fa-muted)] focus:border-[var(--fa-primary)] focus:outline-none transition-colors"
                        />
                        {errors.name && (
                          <p role="alert" className="text-xs font-medium text-red-500">
                            {t.contact.errors[errors.name]}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold text-[var(--fa-text)]"
                        >
                          {t.contact.emailLabel}
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          autoComplete="email"
                          maxLength={120}
                          value={formState.email}
                          onChange={(e) =>
                            setFormState((prev) => ({ ...prev, email: e.target.value }))
                          }
                          placeholder={t.contact.emailPlaceholder}
                          aria-invalid={Boolean(errors.email)}
                          className="min-h-[44px] w-full rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3.5 text-sm text-[var(--fa-text)] placeholder:text-[var(--fa-muted)] focus:border-[var(--fa-primary)] focus:outline-none transition-colors"
                        />
                        {errors.email && (
                          <p role="alert" className="text-xs font-medium text-red-500">
                            {t.contact.errors[errors.email]}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-topic"
                        className="block text-xs font-semibold text-[var(--fa-text)]"
                      >
                        {t.contact.topicLabel}
                      </label>
                      <select
                        id="contact-topic"
                        value={formState.topic}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            topic: e.target.value as ContactFormInput['topic'],
                          }))
                        }
                        className="min-h-[44px] w-full rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3.5 text-sm text-[var(--fa-text)] focus:border-[var(--fa-primary)] focus:outline-none transition-colors"
                      >
                        <option value="general">{t.contact.topics.general}</option>
                        <option value="application">{t.contact.topics.application}</option>
                        <option value="partnership">{t.contact.topics.partnership}</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold text-[var(--fa-text)]"
                      >
                        {t.contact.messageLabel}
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        maxLength={1000}
                        value={formState.message}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, message: e.target.value }))
                        }
                        placeholder={t.contact.messagePlaceholder}
                        aria-invalid={Boolean(errors.message)}
                        className="w-full rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3.5 text-sm leading-relaxed text-[var(--fa-text)] placeholder:text-[var(--fa-muted)] focus:border-[var(--fa-primary)] focus:outline-none transition-colors resize-none"
                      />
                      {errors.message && (
                        <p role="alert" className="text-xs font-medium text-red-500">
                          {t.contact.errors[errors.message]}
                        </p>
                      )}
                    </div>

                    {submitError && (
                      <p role="alert" className="text-xs font-medium text-red-500">
                        {submitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[var(--fa-primary)] px-7 text-sm font-semibold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <span>{submitting ? t.contact.submittingBtn : t.contact.submitBtn}</span>
                      <ForwardArrow size={15} aria-hidden="true" />
                    </button>
                  </form>
                )}
              </div>
            </div>

            <div className="mt-8">
              <EmailSubscribeForm lang={lang} source="ecosystem_contact" />
            </div>
          </div>
        </section>
      )}
    </>
  );
};
