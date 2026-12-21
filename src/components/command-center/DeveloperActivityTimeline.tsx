import React, { useMemo, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Clock,
  RefreshCw,
  Search,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type { ActivityCategory, DeveloperActivityItem } from '../../types/commandCenter';

interface DeveloperActivityTimelineProps {
  lang: Language;
  events: DeveloperActivityItem[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

const CATEGORY_LABELS: Record<ActivityCategory | 'all', { en: string; ar: string }> = {
  all: { en: 'All Events', ar: 'جميع الأحداث' },
  catalog: { en: 'Applications', ar: 'التطبيقات' },
  blob: { en: 'Blob Storage', ar: 'مستودع Blob' },
  cms: { en: 'CMS & Reviews', ar: 'المحتوى والتقييمات' },
  inquiries: { en: 'Inquiries', ar: 'الرسائل' },
  design: { en: 'Design & Motion', ar: 'التصميم والحركة' },
  settings: { en: 'Site Settings', ar: 'إعدادات الموقع' },
  notes: { en: 'Notes & Tasks', ar: 'الملاحظات' },
  workspace: { en: 'Workspace', ar: 'بيئة القيادة' },
};

export const DeveloperActivityTimeline: React.FC<DeveloperActivityTimelineProps> = ({
  lang,
  events,
  loading,
  onRefresh,
}) => {
  const isAr = lang === 'ar';
  const [category, setCategory] = useState<'all' | ActivityCategory>('all');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return events.filter((ev) => {
      if (category !== 'all' && ev.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          ev.action.toLowerCase().includes(q) ||
          ev.targetLabel.toLowerCase().includes(q) ||
          ev.details.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [events, category, search]);

  return (
    <div data-testid="developer-activity-timeline" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Activity size={18} className="text-[var(--cmd-accent)]" />
            <h2 className="font-display text-xl sm:text-2xl font-semibold">
              {isAr ? 'سجل النشاط الفعلي للمطور' : 'Developer Activity Center'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
            {isAr
              ? 'يعرض فقط العمليات الحقيقية التي نفّذتها داخل لوحة القيادة بدون أي أحداث مصطنعة.'
              : 'Chronological audit trail built strictly from real actions executed in your Command Center.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void onRefresh()}
          disabled={loading}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3.5 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer whitespace-nowrap shrink-0"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          <span>{isAr ? 'تحديث السجل' : 'Refresh Timeline'}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="space-y-3 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 text-xs">
        <div className="relative">
          <Search size={14} className="absolute top-1/2 -translate-y-1/2 start-3 text-[var(--cmd-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isAr ? 'ابحث في الإجراءات أو اسم التطبيق...' : 'Filter by action, target, or note...'}
            className="w-full min-h-[38px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] ps-9 pe-3"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(CATEGORY_LABELS) as (ActivityCategory | 'all')[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[32px] rounded-lg px-2.5 font-semibold cursor-pointer ${
                category === cat
                  ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                  : 'bg-[var(--cmd-bg)] text-[var(--cmd-text)]'
              }`}
            >
              {isAr ? CATEGORY_LABELS[cat].ar : CATEGORY_LABELS[cat].en}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline List */}
      {loading ? (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-8 text-center text-xs text-[var(--cmd-muted)]">
          {isAr ? 'جارٍ تحميل سجل النشاط...' : 'Loading recorded events...'}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-10 text-center space-y-2">
          <Clock size={22} className="mx-auto text-[var(--cmd-muted)]" />
          <h3 className="font-semibold text-sm">
            {isAr ? 'لا توجد أحداث مسجلة بعد' : 'No activity events recorded yet'}
          </h3>
          <p className="text-xs text-[var(--cmd-muted)] max-w-md mx-auto">
            {isAr
              ? 'عند تعديل تطبيق، نشر إعدادات الموقع، حفظ ملاحظة، أو تخصيص الحركة سيتم تسجيل الحدث هنا تلقائياً بوقته الحقيقي.'
              : 'Actions such as saving an application, publishing site config, writing a note, or tuning motion will appear here automatically with exact timestamps.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((ev) => {
            const expanded = expandedId === ev.id;
            const catMeta = CATEGORY_LABELS[ev.category] ?? CATEGORY_LABELS.workspace;
            return (
              <div
                key={ev.id}
                className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-4 py-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold uppercase text-[11px] text-[var(--cmd-primary)]">
                        {isAr ? catMeta.ar : catMeta.en}
                      </span>
                      <span className="text-[var(--cmd-muted)]">·</span>
                      <strong className="font-semibold">{ev.action}</strong>
                      {ev.targetLabel && (
                        <span className="text-[var(--cmd-muted)] truncate max-w-[260px]">
                          — {ev.targetLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span dir="ltr" className="font-mono text-[11px] text-[var(--cmd-muted)] tabular-nums">
                      {new Date(ev.createdAtMs).toLocaleString()}
                    </span>
                    {(ev.details || ev.targetId) && (
                      <button
                        type="button"
                        onClick={() => setExpandedId(expanded ? null : ev.id)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--cmd-border)] cursor-pointer"
                        aria-label="Toggle event details"
                      >
                        {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </button>
                    )}
                  </div>
                </div>

                {expanded && (
                  <div className="mt-2.5 border-t border-[var(--cmd-border)] pt-2.5 text-[11px] text-[var(--cmd-muted)] space-y-1">
                    {ev.targetId && (
                      <div dir="ltr" className="font-mono">
                        Target ID: {ev.targetId}
                      </div>
                    )}
                    {ev.details && <p>{ev.details}</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
