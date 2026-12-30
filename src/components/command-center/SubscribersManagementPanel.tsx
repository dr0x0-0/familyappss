import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Mail,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import {
  deleteSubscriberRecord,
  updateSubscriberStatus,
  type EmailSubscriberDoc,
  type SubscriberStatus,
} from '../../services/subscribersService';
import { formatCloudError } from '../../services/firestoreService';

interface SubscribersManagementPanelProps {
  lang: Language;
  subscribers: EmailSubscriberDoc[];
  loading: boolean;
  getAuthToken: () => Promise<string | null>;
  onRefresh: () => void;
  onNotify: (msg: string) => void;
}

interface ProviderStatus {
  configured: boolean;
  provider: 'resend' | 'unconfigured';
  fromDomain: string | null;
}

export const SubscribersManagementPanel: React.FC<SubscribersManagementPanelProps> = ({
  lang,
  subscribers,
  loading,
  getAuthToken,
  onRefresh,
  onNotify,
}) => {
  const isAr = lang === 'ar';
  const [filter, setFilter] = useState<'all' | SubscriberStatus>('all');
  const [providerStatus, setProviderStatus] = useState<ProviderStatus | null>(null);
  const [providerCheckError, setProviderCheckError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const getAuthTokenRef = useRef(getAuthToken);
  getAuthTokenRef.current = getAuthToken;

  useEffect(() => {
    let cancelled = false;
    async function checkProvider() {
      try {
        const token = await getAuthTokenRef.current();
        if (!token) return;
        const res = await fetch('/api/email/status', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.toLowerCase().includes('application/json')) {
          if (!cancelled) {
            setProviderCheckError(
              isAr
                ? 'تعذر التحقق من حالة مزود البريد الإلكتروني حالياً.'
                : 'Unable to verify email provider status right now.'
            );
          }
          return;
        }
        const data = (await res.json()) as ProviderStatus;
        if (!cancelled) {
          setProviderCheckError(null);
          setProviderStatus(data);
        }
      } catch (err) {
        if (!cancelled) {
          setProviderCheckError(formatCloudError(err, isAr));
        }
      }
    }
    void checkProvider();
    return () => {
      cancelled = true;
    };
  }, [isAr]);

  const counts = useMemo(() => {
    const verified = subscribers.filter((s) => s.status === 'verified').length;
    const pending = subscribers.filter((s) => s.status === 'pending').length;
    const unsubscribed = subscribers.filter((s) => s.status === 'unsubscribed').length;
    return { total: subscribers.length, verified, pending, unsubscribed };
  }, [subscribers]);

  const filtered = useMemo(() => {
    if (filter === 'all') return subscribers;
    return subscribers.filter((s) => s.status === filter);
  }, [subscribers, filter]);

  const handleStatusChange = async (id: string, status: SubscriberStatus) => {
    setBusyId(id);
    try {
      await updateSubscriberStatus(id, status);
      onNotify(isAr ? 'تم تحديث حالة المشترك' : 'Subscriber status updated');
      onRefresh();
    } catch (err) {
      onNotify(formatCloudError(err, isAr));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await deleteSubscriberRecord(id);
      setConfirmDeleteId(null);
      onNotify(isAr ? 'تم حذف السجل نهائياً' : 'Subscriber record deleted');
      onRefresh();
    } catch (err) {
      onNotify(formatCloudError(err, isAr));
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = () => {
    if (subscribers.length === 0) return;
    const headers = ['email', 'status', 'consentSource', 'lang', 'createdAt', 'verifiedAt'];
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = filtered.map((s) =>
      [
        s.email,
        s.status,
        s.consentSource,
        s.lang,
        s.createdAtMs ? new Date(s.createdAtMs).toISOString() : '',
        s.verifiedAtMs ? new Date(s.verifiedAtMs).toISOString() : '',
      ]
        .map(escapeCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `family-apps-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-semibold flex items-center gap-2">
            <Mail size={20} className="text-[var(--cmd-primary)]" />
            <span>{isAr ? 'المشتركون بالبريد الإلكتروني' : 'Email Subscribers'}</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)] mt-1">
            {isAr
              ? 'إدارة المشتركين المؤكدين وقيد الانتظار والملغين، مع عرض صادق لحالة مزود الإرسال.'
              : 'Manage verified, pending, and unsubscribed addresses with honest email provider status.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3.5 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer disabled:opacity-50"
          >
            <Download size={14} />
            <span>{isAr ? 'تصدير CSV' : 'Export CSV'}</span>
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3.5 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer disabled:opacity-60"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>{isAr ? 'تحديث' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Honest Email Provider Status Banner */}
      {providerCheckError && !providerStatus && (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-start gap-3 text-xs"
        >
          <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-semibold">
              {isAr ? 'حالة مزود البريد غير مؤكدة' : 'Email provider status unavailable'}
            </div>
            <p className="text-[var(--cmd-muted)]">{providerCheckError}</p>
          </div>
        </div>
      )}

      {providerStatus && (
        <div
          className={`rounded-xl border p-4 flex items-start gap-3 text-xs ${
            providerStatus.configured
              ? 'border-emerald-500/40 bg-emerald-500/10'
              : 'border-amber-500/40 bg-amber-500/10'
          }`}
        >
          {providerStatus.configured ? (
            <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            <div className="font-semibold">
              {providerStatus.configured
                ? isAr
                  ? `مزود البريد مفعّل (Resend · ${providerStatus.fromDomain || 'verified'})`
                  : `Email provider active (Resend · ${providerStatus.fromDomain || 'verified'})`
                : isAr
                ? 'مزود إرسال البريد غير مفعّل بعد على الخادم'
                : 'Email delivery provider is not configured yet'}
            </div>
            <p className="text-[var(--cmd-muted)]">
              {providerStatus.configured
                ? isAr
                  ? 'يمكن إرسال رموز التحقق الحقيقية عبر البريد الإلكتروني عند الاشتراك أو فتح تذكرة دعم.'
                  : 'Real verification emails can be sent for subscriptions and verified support tickets.'
                : isAr
                ? 'لا يتم ادعاء إرسال أي بريد وهمي. لتفعيل التحقق بالبريد أضف RESEND_API_KEY و EMAIL_FROM في متغيرات بيئة الخادم.'
                : 'No emails are ever faked. To enable live verification emails, configure RESEND_API_KEY and EMAIL_FROM on the server.'}
            </p>
          </div>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4">
          <div className="text-xs text-[var(--cmd-muted)]">{isAr ? 'الإجمالي' : 'Total'}</div>
          <div className="font-display text-2xl font-semibold mt-1 tabular-nums">
            {subscribers.length === 0 ? '—' : counts.total}
          </div>
        </div>
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4">
          <div className="text-xs text-[var(--cmd-muted)]">{isAr ? 'مؤكدون' : 'Verified'}</div>
          <div className="font-display text-2xl font-semibold mt-1 tabular-nums text-emerald-700 dark:text-emerald-400">
            {subscribers.length === 0 ? '—' : counts.verified}
          </div>
        </div>
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4">
          <div className="text-xs text-[var(--cmd-muted)]">{isAr ? 'قيد الانتظار' : 'Pending'}</div>
          <div className="font-display text-2xl font-semibold mt-1 tabular-nums text-amber-700 dark:text-amber-400">
            {subscribers.length === 0 ? '—' : counts.pending}
          </div>
        </div>
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4">
          <div className="text-xs text-[var(--cmd-muted)]">{isAr ? 'ألغوا الاشتراك' : 'Unsubscribed'}</div>
          <div className="font-display text-2xl font-semibold mt-1 tabular-nums">
            {subscribers.length === 0 ? '—' : counts.unsubscribed}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', ar: 'الكل', en: 'All' },
            { id: 'verified', ar: 'مؤكدون', en: 'Verified' },
            { id: 'pending', ar: 'قيد الانتظار', en: 'Pending' },
            { id: 'unsubscribed', ar: 'ملغون', en: 'Unsubscribed' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              filter === tab.id
                ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)] hover:border-[var(--cmd-accent)]'
            }`}
          >
            {isAr ? tab.ar : tab.en}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] overflow-hidden">
        {loading && subscribers.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--cmd-muted)]">
            {isAr ? 'جارٍ تحميل المشتركين...' : 'Loading subscribers...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Mail size={24} className="mx-auto text-[var(--cmd-muted)]" />
            <div className="text-sm font-semibold">
              {isAr ? 'لا توجد بيانات متاحة' : 'No data available.'}
            </div>
            <p className="text-xs text-[var(--cmd-muted)]">
              {isAr
                ? 'لا يوجد مشتركون مطابقون لهذا الفلتر حالياً.'
                : 'No subscribers match this filter right now.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[var(--cmd-bg)]/80 border-b border-[var(--cmd-border)] text-[var(--cmd-muted)]">
                <tr>
                  <th className="text-start font-semibold px-4 py-3">{isAr ? 'البريد الإلكتروني' : 'Email'}</th>
                  <th className="text-start font-semibold px-4 py-3">{isAr ? 'الحالة' : 'Status'}</th>
                  <th className="text-start font-semibold px-4 py-3">{isAr ? 'المصدر' : 'Source'}</th>
                  <th className="text-start font-semibold px-4 py-3">{isAr ? 'التاريخ' : 'Added'}</th>
                  <th className="text-end font-semibold px-4 py-3">{isAr ? 'إجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--cmd-border)]">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-[var(--cmd-bg)]/40">
                    <td className="px-4 py-3 font-medium" dir="ltr">{s.email}</td>
                    <td className="px-4 py-3">
                      <select
                        value={s.status}
                        disabled={busyId === s.id}
                        onChange={(e) => handleStatusChange(s.id, e.target.value as SubscriberStatus)}
                        className="rounded-md border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 py-1 text-xs font-semibold"
                      >
                        <option value="pending">{isAr ? 'قيد الانتظار' : 'Pending'}</option>
                        <option value="verified">{isAr ? 'مؤكد' : 'Verified'}</option>
                        <option value="unsubscribed">{isAr ? 'ملغي' : 'Unsubscribed'}</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-[var(--cmd-muted)]">{s.consentSource}</td>
                    <td className="px-4 py-3 text-[var(--cmd-muted)] tabular-nums">
                      {s.createdAtMs ? new Date(s.createdAtMs).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-end">
                      {confirmDeleteId === s.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === s.id}
                            onClick={() => handleDelete(s.id)}
                            className="rounded-md bg-rose-600 text-white px-2.5 py-1 font-semibold cursor-pointer"
                          >
                            {isAr ? 'تأكيد الحذف' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-md border border-[var(--cmd-border)] px-2 py-1 cursor-pointer"
                          >
                            {isAr ? 'إلغاء' : 'Cancel'}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(s.id)}
                          aria-label={isAr ? 'حذف المشترك' : 'Delete subscriber'}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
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
