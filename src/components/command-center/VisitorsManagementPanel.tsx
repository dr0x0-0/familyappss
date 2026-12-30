import React, { useMemo, useState } from 'react';
import { RefreshCw, ShieldCheck, Users } from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type { VisitorProfileDoc } from '../../services/analyticsService';

interface VisitorsManagementPanelProps {
  lang: Language;
  visitors: VisitorProfileDoc[];
  loading: boolean;
  onRefresh: () => void;
}

export const VisitorsManagementPanel: React.FC<VisitorsManagementPanelProps> = ({
  lang,
  visitors,
  loading,
  onRefresh,
}) => {
  const isAr = lang === 'ar';
  const [filter, setFilter] = useState<'all' | 'new' | 'returning' | 'analytics'>('all');

  const stats = useMemo(() => {
    const total = visitors.length;
    const returningCount = visitors.filter((v) => v.visitorType === 'returning').length;
    const newCount = total - returningCount;
    const analyticsOptIn = visitors.filter((v) => v.analyticsAllowed).length;
    const totalVisits = visitors.reduce((acc, v) => acc + Math.max(1, v.visitCount), 0);
    return { total, newCount, returningCount, analyticsOptIn, totalVisits };
  }, [visitors]);

  const filtered = useMemo(() => {
    if (filter === 'new') return visitors.filter((v) => v.visitorType === 'new');
    if (filter === 'returning') return visitors.filter((v) => v.visitorType === 'returning');
    if (filter === 'analytics') return visitors.filter((v) => v.analyticsAllowed);
    return visitors;
  }, [visitors, filter]);

  const formatDateTime = (ms: number): string => {
    if (!ms) return isAr ? '—' : '—';
    return new Intl.DateTimeFormat(isAr ? 'ar-SA' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  };

  const decisionLabel = (decision: VisitorProfileDoc['consentDecision']): string => {
    if (decision === 'accepted_all') return isAr ? 'قبول الكل' : 'Accepted All';
    if (decision === 'rejected_optional') return isAr ? 'رفض الاختيارية' : 'Rejected Optional';
    if (decision === 'custom') return isAr ? 'تخصيص' : 'Custom';
    return isAr ? 'غير محدد' : 'Unset';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-semibold flex items-center gap-2">
            <Users size={20} className="text-[var(--cmd-primary)]" />
            <span>{isAr ? 'إدارة الزوار والموافقات' : 'Visitor Management & Consent'}</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)] mt-1">
            {isAr
              ? 'معرفات عشوائية غير شخصية تُنشأ فقط بعد موافقة الزائر على التحليلات أو التفضيلات. لا يتم تخزين البريد أو عنوان IP.'
              : 'Pseudonymous random visitor IDs created only after analytics or preference consent. No emails, names, or raw IPs are stored.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3.5 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer disabled:opacity-60"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>{isAr ? 'تحديث البيانات' : 'Refresh'}</span>
        </button>
      </div>

      {/* Privacy KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="cmd-card rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4">
          <div className="text-xs text-[var(--cmd-muted)]">
            {isAr ? 'إجمالي الزوار الموافقين' : 'Consented Visitors'}
          </div>
          <div className="font-display text-2xl font-semibold mt-1 tabular-nums">
            {visitors.length === 0 ? '—' : stats.total}
          </div>
        </div>
        <div className="cmd-card rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4">
          <div className="text-xs text-[var(--cmd-muted)]">
            {isAr ? 'زوار جدد / عائدون' : 'New / Returning'}
          </div>
          <div className="font-display text-2xl font-semibold mt-1 tabular-nums">
            {visitors.length === 0 ? '—' : `${stats.newCount} / ${stats.returningCount}`}
          </div>
        </div>
        <div className="cmd-card rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4">
          <div className="text-xs text-[var(--cmd-muted)]">
            {isAr ? 'موافقو التحليلات' : 'Analytics Opt-In'}
          </div>
          <div className="font-display text-2xl font-semibold mt-1 tabular-nums">
            {visitors.length === 0 ? '—' : stats.analyticsOptIn}
          </div>
        </div>
        <div className="cmd-card rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4">
          <div className="text-xs text-[var(--cmd-muted)]">
            {isAr ? 'مجموع الزيارات المسجلة' : 'Recorded Visits'}
          </div>
          <div className="font-display text-2xl font-semibold mt-1 tabular-nums">
            {visitors.length === 0 ? '—' : stats.totalVisits}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', ar: 'الكل', en: 'All' },
            { id: 'new', ar: 'جدد', en: 'New' },
            { id: 'returning', ar: 'عائدون', en: 'Returning' },
            { id: 'analytics', ar: 'موافقو التحليلات', en: 'Analytics Allowed' },
          ] as const
        ).map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                active
                  ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                  : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)] hover:border-[var(--cmd-accent)]'
              }`}
            >
              {isAr ? item.ar : item.en}
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] overflow-hidden">
        {loading && visitors.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--cmd-muted)]">
            {isAr ? 'جارٍ تحميل سجلات الزوار...' : 'Loading visitor records...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <ShieldCheck size={24} className="mx-auto text-[var(--cmd-muted)]" />
            <div className="text-sm font-semibold">
              {isAr ? 'لا توجد بيانات متاحة' : 'No data available.'}
            </div>
            <p className="text-xs text-[var(--cmd-muted)] max-w-md mx-auto">
              {isAr
                ? 'تظهر السجلات هنا فقط عند موافقة الزائر على فئة التحليلات أو التفضيلات في شريط ملفات الارتباط.'
                : 'Records appear here only after a visitor consents to analytics or preference storage in the cookie banner.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[var(--cmd-bg)]/80 border-b border-[var(--cmd-border)] text-[var(--cmd-muted)]">
                <tr>
                  <th className="text-start font-semibold px-4 py-3">
                    {isAr ? 'المعرف المستعار' : 'Visitor ID'}
                  </th>
                  <th className="text-start font-semibold px-4 py-3">
                    {isAr ? 'النوع' : 'Type'}
                  </th>
                  <th className="text-start font-semibold px-4 py-3">
                    {isAr ? 'الزيارات' : 'Visits'}
                  </th>
                  <th className="text-start font-semibold px-4 py-3">
                    {isAr ? 'قرار الموافقة' : 'Consent'}
                  </th>
                  <th className="text-start font-semibold px-4 py-3">
                    {isAr ? 'الفئات المفعّلة' : 'Categories'}
                  </th>
                  <th className="text-start font-semibold px-4 py-3">
                    {isAr ? 'اللغة / المظهر' : 'Lang / Theme'}
                  </th>
                  <th className="text-start font-semibold px-4 py-3">
                    {isAr ? 'آخر ظهور' : 'Last Seen'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--cmd-border)]">
                {filtered.map((v) => (
                  <tr key={v.id} className="hover:bg-[var(--cmd-bg)]/40">
                    <td className="px-4 py-3 font-mono text-[11px]" dir="ltr">
                      {v.id.slice(0, 18)}…
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 font-semibold ${
                          v.visitorType === 'returning'
                            ? 'bg-[var(--cmd-primary)]/15 text-[var(--cmd-primary)]'
                            : 'bg-[var(--cmd-accent)]/20 text-[var(--cmd-text)]'
                        }`}
                      >
                        {v.visitorType === 'returning'
                          ? isAr
                            ? 'عائد'
                            : 'Returning'
                          : isAr
                          ? 'جديد'
                          : 'New'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums">{v.visitCount}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{decisionLabel(v.consentDecision)}</div>
                      <div className="text-[10px] text-[var(--cmd-muted)] font-mono" dir="ltr">
                        v{v.consentVersion || '—'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1 text-[10px]">
                        {v.analyticsAllowed && (
                          <span className="rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 font-semibold">
                            {isAr ? 'تحليلات' : 'Analytics'}
                          </span>
                        )}
                        {v.marketingAllowed && (
                          <span className="rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 font-semibold">
                            {isAr ? 'تسويق' : 'Marketing'}
                          </span>
                        )}
                        {v.preferencesAllowed && (
                          <span className="rounded bg-sky-500/15 text-sky-800 dark:text-sky-300 px-1.5 py-0.5 font-semibold">
                            {isAr ? 'تفضيلات' : 'Prefs'}
                          </span>
                        )}
                        {!v.analyticsAllowed && !v.marketingAllowed && !v.preferencesAllowed && (
                          <span className="text-[var(--cmd-muted)]">
                            {isAr ? 'أساسية فقط' : 'Necessary only'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--cmd-muted)]">
                      {v.lang.toUpperCase()} · {v.prefersDark ? (isAr ? 'داكن' : 'Dark') : isAr ? 'فاتح' : 'Light'}
                    </td>
                    <td className="px-4 py-3 text-[var(--cmd-muted)] whitespace-nowrap tabular-nums">
                      {formatDateTime(v.lastSeenMs)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
