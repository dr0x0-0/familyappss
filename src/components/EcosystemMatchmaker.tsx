import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Compass, Download, Layers, Sparkles } from 'lucide-react';
import type { AppCategory, ApplicationItem, Language, PlatformId } from '../types/ecosystem';
import { AppIcon } from './AppIcon';

interface EcosystemMatchmakerProps {
  lang: Language;
  applications: ApplicationItem[];
  onInspectApp: (app: ApplicationItem) => void;
  onLaunchTheater: (app: ApplicationItem) => void;
  onNavigateToDownload: (app: ApplicationItem) => void;
}

export const EcosystemMatchmaker: React.FC<EcosystemMatchmakerProps> = ({
  lang,
  applications,
  onInspectApp,
  onLaunchTheater,
  onNavigateToDownload,
}) => {
  const isAr = lang === 'ar';
  const [selectedGoal, setSelectedGoal] = useState<AppCategory | 'all'>('all');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId | 'all'>('all');

  const goals: Array<{ id: AppCategory | 'all'; labelAr: string; labelEn: string }> = [
    { id: 'all', labelAr: 'كل الاحتياجات', labelEn: 'Any Goal' },
    { id: 'lifestyle', labelAr: 'الالتزام والهدوء اليومي', labelEn: 'Daily Rhythm & Calm' },
    { id: 'utility', labelAr: 'أدوات ذكية وسريعة', labelEn: 'Smart Phone Utilities' },
    { id: 'creative', labelAr: 'الكتابة والتعبير', labelEn: 'Writing & Expression' },
    { id: 'entertainment', labelAr: 'تحدي الكلمات والذكاء', labelEn: 'Word & Mind Play' },
    { id: 'education', labelAr: 'التعلم والإرشاد بالذكاء', labelEn: 'Educational Guidance' },
    { id: 'productivity', labelAr: 'تنظيم الأسرة والمهام', labelEn: 'Shared Family Space' },
  ];

  const platforms: Array<{ id: PlatformId | 'all'; labelAr: string; labelEn: string }> = [
    { id: 'all', labelAr: 'جميع المنصات', labelEn: 'Any Device' },
    { id: 'ios', labelAr: 'iPhone / iPad', labelEn: 'iOS' },
    { id: 'android', labelAr: 'Android', labelEn: 'Android' },
    { id: 'web', labelAr: 'المتصفح Web', labelEn: 'Web' },
    { id: 'macos', labelAr: 'Mac', labelEn: 'macOS' },
  ];

  const matches = useMemo(() => {
    const filtered = applications.filter((app) => {
      const matchGoal = selectedGoal === 'all' || app.category === selectedGoal;
      const matchPlatform =
        selectedPlatform === 'all' || app.platforms.includes(selectedPlatform);
      return matchGoal && matchPlatform;
    });
    return filtered.slice(0, 3);
  }, [applications, selectedGoal, selectedPlatform]);

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[var(--fa-bg)] border-b border-[var(--fa-border)] text-[var(--fa-text)]">
      <div className="mx-auto max-w-[1200px] space-y-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-semibold tracking-wider text-[var(--fa-accent)]">
              {isAr ? 'المرشد الذكي للمنظومة' : 'Smart Product Matchmaker'}
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl font-semibold tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {isAr
                ? 'اختر هدفك وجهازك لنرشّح لك التطبيق الأنسب فوراً'
                : 'Pick your goal and device for instant ecosystem recommendations'}
            </h2>
          </div>
          <span className="font-mono tabular-nums text-xs text-[var(--fa-muted)]">
            {matches.length} {isAr ? 'تطبيقات مقترحة' : 'recommended matches'}
          </span>
        </div>

        {/* Selector Controls */}
        <div
          style={{ borderRadius: 'var(--fa-radius)' }}
          className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 sm:p-6 space-y-5"
        >
          <div className="space-y-2.5">
            <span className="block text-xs font-semibold text-[var(--fa-muted)]">
              {isAr ? '01 · ما الذي تبحث عنه اليوم؟' : '01 · What are you looking for today?'}
            </span>
            <div className="flex flex-wrap gap-2">
              {goals.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGoal(g.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedGoal === g.id
                      ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                      : 'border border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] hover:border-[var(--fa-primary)]/50'
                  }`}
                >
                  {isAr ? g.labelAr : g.labelEn}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-[var(--fa-border)]">
            <span className="block text-xs font-semibold text-[var(--fa-muted)]">
              {isAr ? '02 · على أي منصة تستخدم التطبيق؟' : '02 · Preferred device or platform'}
            </span>
            <div className="flex flex-wrap gap-2">
              {platforms.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPlatform(p.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedPlatform === p.id
                      ? 'bg-[var(--fa-accent)] text-[var(--fa-on-accent)]'
                      : 'border border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] hover:border-[var(--fa-accent)]/60'
                  }`}
                >
                  {isAr ? p.labelAr : p.labelEn}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Matched Output Cards */}
        {matches.length === 0 ? (
          <div
            style={{ borderRadius: 'var(--fa-radius)' }}
            className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-8 text-center space-y-3"
          >
            <p className="text-sm text-[var(--fa-muted)]">
              {isAr
                ? 'لا يوجد تطبيق يطابق هذا المزيج حالياً — جرب اختيار منصة أخرى.'
                : 'No product matches this exact filter combination yet — try selecting any device.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedGoal('all');
                setSelectedPlatform('all');
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--fa-primary)] px-4 py-2 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
            >
              <Compass size={14} />
              <span>{isAr ? 'عرض جميع الترشيحات' : 'Reset Selection'}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {matches.map((app) => (
              <motion.div
                key={app.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ borderRadius: 'var(--fa-radius)' }}
                className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <AppIcon app={app} size={42} />
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-semibold truncate">
                          {app.name[lang]}
                        </h3>
                        <p className="text-xs text-[var(--fa-muted)] truncate">
                          {app.platforms.join(' · ')}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-[var(--fa-muted)] leading-relaxed">
                    {app.tagline[lang]}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[var(--fa-border)]">
                  <button
                    type="button"
                    onClick={() => onInspectApp(app)}
                    className="inline-flex flex-1 min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[var(--fa-primary)] px-3 py-2 text-xs font-semibold text-[var(--fa-on-primary)] hover:opacity-95 transition-opacity whitespace-nowrap cursor-pointer"
                  >
                    <Sparkles size={13} />
                    <span>{isAr ? 'استكشاف' : 'Explore'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLaunchTheater(app)}
                    title={isAr ? 'مسرح الإطلاق' : 'Launch Theater'}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3 py-2 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-primary)] transition-colors cursor-pointer"
                  >
                    <Layers size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateToDownload(app)}
                    title={isAr ? 'بوابة التنزيل' : 'Download Portal'}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3 py-2 text-xs font-semibold text-[var(--fa-accent)] hover:border-[var(--fa-accent)] transition-colors cursor-pointer"
                  >
                    <Download size={13} />
                    {isAr ? <ArrowLeft size={12} /> : <ArrowRight size={12} />}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
