import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, CheckCircle2, ChevronDown, ChevronUp, ExternalLink, ShieldCheck } from 'lucide-react';
import type { ContactFormInput, Language } from '../types/ecosystem';
import type { MotionConfig } from '../types/studio';
import type { SiteArticleItem } from '../types/cms';
import { fetchAllArticles } from '../services/cmsService';
import { useResolvedCopy } from '../context/SiteLiveContentContext';
import { SPONSORSHIP_CONFIG } from '../data/applications';
import { isSafeExternalUrl, validateContactForm } from '../utils/validation';
import { submitVisitorInquiry } from '../services/firestoreService';
import { KineticBlock } from './KineticBlock';
import { ProductTimelineReleases } from './ProductTimelineReleases';
import { AppMediaGallery } from './AppMediaGallery';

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
  const isRtl = lang === 'ar';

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
      {/* Ecosystem Philosophy & Future Architecture */}
      {showPhilosophy && (
      <section
        id="ecosystem"
        className="border-b border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] transition-colors duration-300"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <KineticBlock
              motionConfig={motionConfig}
              reducedMotion={reducedMotion}
              replaySeed={replaySeed}
              isRtl={isRtl}
              className="space-y-4 lg:col-span-5"
            >
              <p className="text-xs font-semibold tracking-wider text-[var(--fa-accent)]">
                {t.ecosystem.kicker}
              </p>
              <h2
                className="font-display text-3xl font-semibold tracking-tight sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                {t.ecosystem.title}
              </h2>
              <p className="text-base leading-relaxed text-[var(--fa-muted)]">
                {t.ecosystem.intro}
              </p>

              {/* Expandable & Sponsorship Boundary Note */}
              <div
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="mt-6 border border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/75 p-5 space-y-2"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--fa-primary)]">
                  <ShieldCheck size={15} aria-hidden="true" />
                  <span>{t.ecosystem.futureTitle}</span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                  {t.ecosystem.futureBody}
                </p>
                {sponsorship?.enabled && sponsorship.partnerName && (
                  <div className="pt-2 border-t border-[var(--fa-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--fa-muted)]">
                      {sponsorship.label || SPONSORSHIP_CONFIG.slots[0]?.label[lang]}
                    </span>
                    {isSafeExternalUrl(sponsorship.partnerUrl) ? (
                      <a
                        href={sponsorship.partnerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[var(--fa-primary)] hover:underline"
                      >
                        <span>{sponsorship.partnerName}</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="font-semibold text-[var(--fa-primary)]">
                        {sponsorship.partnerName}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </KineticBlock>

            <div className="lg:col-span-7 divide-y divide-[var(--fa-border)] border-y border-[var(--fa-border)]">
              {t.ecosystem.pillars.map((pillar, idx) => (
                <motion.div
                  key={`${pillar.index}-${replaySeed}-${motionConfig.entranceStyle}`}
                  initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{
                    duration: 0.3 / Math.max(0.4, motionConfig.speed),
                    delay: reducedMotion ? 0 : idx * 0.06,
                  }}
                  className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:gap-6"
                >
                  <div className="sm:col-span-2">
                    <span className="tabular-nums font-display text-xl font-semibold text-[var(--fa-accent)]">
                      {pillar.index}
                    </span>
                  </div>
                  <div className="sm:col-span-10 space-y-1.5">
                    <h3 className="font-display text-lg font-semibold">
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--fa-muted)]">
                      {pillar.body}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="mt-14 border-t border-[var(--fa-border)] pt-12">
            <ProductTimelineReleases lang={lang} showCmsReleases={false} />
          </div>
        </div>
      </section>
      )}

      {/* Executive Articles & Ecosystem Insights */}
      {showPhilosophy && articles.length > 0 && (
        <section
          id="articles"
          className="border-b border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] transition-colors duration-300"
        >
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20 space-y-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-wider text-[var(--fa-accent)] uppercase">
                  {lang === 'ar' ? 'منشورات ورؤى المنظومة' : 'Ecosystem Insights & Articles'}
                </p>
                <h2 className="font-display text-3xl font-semibold flex items-center gap-2.5">
                  <BookOpen className="w-7 h-7 text-[var(--fa-accent)]" />
                  {lang === 'ar' ? 'المقالات والأخبار الرسمية' : 'Official Articles & News'}
                </h2>
              </div>
              <span className="text-xs text-[var(--fa-muted)]">
                {articles.length} {lang === 'ar' ? 'مقالات منشورة' : 'published articles'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((art) => {
                const isExpanded = expandedArticleId === art.id;
                const title = lang === 'ar' ? (art.titleAr || art.titleEn) : (art.titleEn || art.titleAr);
                const excerpt = lang === 'ar' ? (art.excerptAr || art.excerptEn) : (art.excerptEn || art.excerptAr);
                const content = lang === 'ar' ? (art.contentAr || art.contentEn) : (art.contentEn || art.contentAr);

                return (
                  <article
                    key={art.id}
                    style={{ borderRadius: 'var(--fa-radius)' }}
                    className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-6 flex flex-col justify-between space-y-4 hover:border-[var(--fa-accent)] transition-all"
                  >
                    <div className="space-y-3">
                      {art.coverImageUrl && (
                        <img
                          src={art.coverImageUrl}
                          alt=""
                          className="w-full h-44 object-cover rounded-xl border border-[var(--fa-border)]"
                          loading="lazy"
                        />
                      )}
                      <div className="flex items-center justify-between text-xs text-[var(--fa-muted)]">
                        <span className="font-mono text-[11px] font-semibold text-[var(--fa-accent)]">
                          /{art.slug}
                        </span>
                        <span>{new Date(art.publishedAtMs).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US')}</span>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-[var(--fa-text)] leading-snug">
                        {title}
                      </h3>
                      <p className="text-sm text-[var(--fa-muted)] leading-relaxed">
                        {excerpt}
                      </p>
                      {isExpanded && (
                        <div className="pt-3 border-t border-[var(--fa-border)] space-y-4 text-sm text-[var(--fa-text)] whitespace-pre-wrap leading-relaxed animate-fadeIn">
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
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fa-accent)] hover:underline cursor-pointer pt-2"
                    >
                      {isExpanded
                        ? (lang === 'ar' ? 'عرض أقل' : 'Read less')
                        : (lang === 'ar' ? 'اقرأ المقال كاملاً' : 'Read full article')}
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Contact & Inquiry Section */}
      {showContact && (
      <section
        id="contact"
        className="border-b border-[var(--fa-border)] bg-[var(--fa-bg-alt)] text-[var(--fa-text)] transition-colors duration-300"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <KineticBlock
              motionConfig={motionConfig}
              reducedMotion={reducedMotion}
              replaySeed={replaySeed}
              isRtl={isRtl}
              className="space-y-4 lg:col-span-5"
            >
              <p className="text-xs font-semibold tracking-wider text-[var(--fa-accent)]">
                {t.contact.kicker}
              </p>
              <h2
                className="font-display text-3xl font-semibold tracking-tight sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                {t.contact.title}
              </h2>
              <p className="text-base leading-relaxed text-[var(--fa-muted)]">
                {t.contact.subtitle}
              </p>
              <p
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-4 text-xs leading-relaxed text-[var(--fa-muted)]"
              >
                {t.contact.boundaryNote}
              </p>
            </KineticBlock>

            <KineticBlock
              motionConfig={motionConfig}
              reducedMotion={reducedMotion}
              replaySeed={replaySeed}
              index={1}
              isRtl={isRtl}
              className="lg:col-span-7 border border-[var(--fa-border)] bg-[var(--fa-surface)] p-6 sm:p-8"
            >
              {submitted ? (
                <div data-testid="contact-success" className="space-y-4 py-4">
                  <div className="flex items-center gap-2.5 text-[var(--fa-primary)]">
                    <CheckCircle2 size={22} aria-hidden="true" />
                    <h3 className="font-display text-xl font-semibold">
                      {t.contact.successTitle}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--fa-muted)]">
                    {t.contact.successBody}
                  </p>
                  <button
                    type="button"
                    onClick={handleResetContact}
                    className="inline-flex min-h-[42px] items-center rounded-xl border border-[var(--fa-primary)] px-5 py-2 text-xs font-semibold text-[var(--fa-primary)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] cursor-pointer transition-colors"
                  >
                    {t.contact.resetBtn}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label htmlFor="contact-name" className="block text-xs font-semibold">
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
                        className="min-h-[44px] w-full rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3.5 text-sm text-[var(--fa-text)] placeholder:text-[var(--fa-muted)] transition-colors"
                      />
                      {errors.name && (
                        <p role="alert" className="text-xs font-medium text-red-500">
                          {t.contact.errors[errors.name]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-email" className="block text-xs font-semibold">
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
                        className="min-h-[44px] w-full rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3.5 text-sm text-[var(--fa-text)] placeholder:text-[var(--fa-muted)] transition-colors"
                      />
                      {errors.email && (
                        <p role="alert" className="text-xs font-medium text-red-500">
                          {t.contact.errors[errors.email]}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-topic" className="block text-xs font-semibold">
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
                      className="min-h-[44px] w-full rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3.5 text-sm text-[var(--fa-text)] transition-colors"
                    >
                      <option value="general">{t.contact.topics.general}</option>
                      <option value="application">{t.contact.topics.application}</option>
                      <option value="partnership">{t.contact.topics.partnership}</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-message" className="block text-xs font-semibold">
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
                      className="w-full rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3.5 text-sm text-[var(--fa-text)] placeholder:text-[var(--fa-muted)] transition-colors"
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
                    className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--fa-primary)] px-6 py-3 text-sm font-semibold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting ? t.contact.submittingBtn : t.contact.submitBtn}
                  </button>
                </form>
              )}
            </KineticBlock>
          </div>
        </div>
      </section>
      )}
    </>
  );
};
