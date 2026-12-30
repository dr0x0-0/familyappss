import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Inbox,
  LifeBuoy,
  RefreshCw,
  Send,
  Trash2,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import {
  deleteSupportTicket,
  updateSupportTicketStatus,
  type SupportTicketDoc,
  type SupportTicketReply,
  type SupportTicketStatus,
} from '../../services/subscribersService';
import { formatCloudError } from '../../services/firestoreService';

interface SupportTicketsPanelProps {
  lang: Language;
  tickets: SupportTicketDoc[];
  loading: boolean;
  legacyInquiriesCount: number;
  renderLegacyInquiries: () => React.ReactNode;
  onRefresh: () => void;
  onNotify: (msg: string) => void;
}

export const SupportTicketsPanel: React.FC<SupportTicketsPanelProps> = ({
  lang,
  tickets,
  loading,
  legacyInquiriesCount,
  renderLegacyInquiries,
  onRefresh,
  onNotify,
}) => {
  const isAr = lang === 'ar';
  const [subTab, setSubTab] = useState<'tickets' | 'inquiries'>('tickets');
  const [statusFilter, setStatusFilter] = useState<'all' | SupportTicketStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return tickets;
    return tickets.filter((t) => t.status === statusFilter);
  }, [tickets, statusFilter]);

  const activeTicket = useMemo(
    () => filtered.find((t) => t.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId]
  );

  const statusLabel = (s: SupportTicketStatus): string => {
    if (s === 'new') return isAr ? 'جديدة' : 'New';
    if (s === 'in_progress') return isAr ? 'قيد المعالجة' : 'In Progress';
    if (s === 'waiting_for_response') return isAr ? 'بانتظار رد العميل' : 'Waiting Reply';
    return isAr ? 'محلولة' : 'Resolved';
  };

  const handleStatusChange = async (ticket: SupportTicketDoc, status: SupportTicketStatus) => {
    setBusyId(ticket.id);
    try {
      await updateSupportTicketStatus(ticket.id, status);
      onNotify(isAr ? 'تم تحديث حالة التذكرة' : 'Ticket status updated');
      onRefresh();
    } catch (err) {
      onNotify(formatCloudError(err, isAr));
    } finally {
      setBusyId(null);
    }
  };

  const handleAddReply = async (ticket: SupportTicketDoc) => {
    const clean = replyText.trim();
    if (!clean) return;
    setBusyId(ticket.id);
    try {
      const nextReply: SupportTicketReply = {
        id: `rep_${Date.now().toString(36)}`,
        author: 'owner',
        body: clean.slice(0, 1500),
        createdAtMs: Date.now(),
      };
      await updateSupportTicketStatus(ticket.id, 'waiting_for_response', [
        ...ticket.replies,
        nextReply,
      ]);
      setReplyText('');
      onNotify(isAr ? 'تم حفظ الرد في سجل التذكرة' : 'Reply saved to ticket history');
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
      await deleteSupportTicket(id);
      setConfirmDeleteId(null);
      if (selectedId === id) setSelectedId(null);
      onNotify(isAr ? 'تم حذف التذكرة' : 'Support ticket deleted');
      onRefresh();
    } catch (err) {
      onNotify(formatCloudError(err, isAr));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-semibold flex items-center gap-2">
            <LifeBuoy size={20} className="text-[var(--cmd-primary)]" />
            <span>{isAr ? 'الدعم الفني وصندوق الرسائل' : 'Technical Support & Inbox'}</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)] mt-1">
            {isAr
              ? 'إدارة تذاكر الدعم الموثقة بالبريد الإلكتروني إلى جانب رسائل التواصل السابقة دون فقدان أي بيانات.'
              : 'Manage email-verified support tickets alongside legacy contact inquiries with zero data loss.'}
          </p>
        </div>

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

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--cmd-border)] pb-3">
        <button
          type="button"
          onClick={() => setSubTab('tickets')}
          className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
            subTab === 'tickets'
              ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
              : 'border border-[var(--cmd-border)] bg-[var(--cmd-surface)] hover:border-[var(--cmd-accent)]'
          }`}
        >
          <LifeBuoy size={14} />
          <span>
            {isAr ? `تذاكر الدعم (${tickets.length})` : `Support Tickets (${tickets.length})`}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('inquiries')}
          className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
            subTab === 'inquiries'
              ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
              : 'border border-[var(--cmd-border)] bg-[var(--cmd-surface)] hover:border-[var(--cmd-accent)]'
          }`}
        >
          <Inbox size={14} />
          <span>
            {isAr
              ? `الرسائل السابقة (${legacyInquiriesCount})`
              : `Legacy Inquiries (${legacyInquiriesCount})`}
          </span>
        </button>
      </div>

      {subTab === 'inquiries' ? (
        <div>{renderLegacyInquiries()}</div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', ar: 'الكل', en: 'All' },
                { id: 'new', ar: 'جديدة', en: 'New' },
                { id: 'in_progress', ar: 'قيد المعالجة', en: 'In Progress' },
                { id: 'waiting_for_response', ar: 'بانتظار الرد', en: 'Waiting Reply' },
                { id: 'resolved', ar: 'محلولة', en: 'Resolved' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  statusFilter === f.id
                    ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                    : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)]'
                }`}
              >
                {isAr ? f.ar : f.en}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-10 text-center space-y-2">
              <LifeBuoy size={24} className="mx-auto text-[var(--cmd-muted)]" />
              <div className="text-sm font-semibold">
                {isAr ? 'لا توجد بيانات متاحة' : 'No data available.'}
              </div>
              <p className="text-xs text-[var(--cmd-muted)]">
                {isAr
                  ? 'لا توجد تذاكر دعم فني مسجلة حالياً ضمن هذا الفلتر.'
                  : 'No support tickets are currently recorded under this filter.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Ticket list */}
              <div className="lg:col-span-5 space-y-2.5 max-h-[540px] overflow-y-auto">
                {filtered.map((t) => {
                  const active = activeTicket?.id === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedId(t.id)}
                      className={`w-full text-start rounded-xl border p-4 space-y-1.5 cursor-pointer transition-colors ${
                        active
                          ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)]/10'
                          : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)] hover:border-[var(--cmd-accent)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono font-bold text-[var(--cmd-primary)]" dir="ltr">
                          {t.ticketCode}
                        </span>
                        <span className="rounded bg-[var(--cmd-bg)] px-2 py-0.5 font-semibold">
                          {statusLabel(t.status)}
                        </span>
                      </div>
                      <div className="text-sm font-semibold truncate">{t.subject}</div>
                      <div className="flex items-center justify-between text-[11px] text-[var(--cmd-muted)]">
                        <span className="truncate">{t.name}</span>
                        {t.emailVerified && (
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 size={12} />
                            {isAr ? 'موثق' : 'Verified'}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Ticket detail */}
              {activeTicket && (
                <div className="lg:col-span-7 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--cmd-border)] pb-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[var(--cmd-primary)]" dir="ltr">
                          {activeTicket.ticketCode}
                        </span>
                        <span className="text-[11px] text-[var(--cmd-muted)]">
                          · {activeTicket.topic}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold">{activeTicket.subject}</h3>
                      <div className="text-xs text-[var(--cmd-muted)]" dir="ltr">
                        {activeTicket.name} &lt;{activeTicket.email}&gt;
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={activeTicket.status}
                        disabled={busyId === activeTicket.id}
                        onChange={(e) =>
                          handleStatusChange(activeTicket, e.target.value as SupportTicketStatus)
                        }
                        className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <option value="new">{isAr ? 'جديدة' : 'New'}</option>
                        <option value="in_progress">{isAr ? 'قيد المعالجة' : 'In Progress'}</option>
                        <option value="waiting_for_response">
                          {isAr ? 'بانتظار رد العميل' : 'Waiting Reply'}
                        </option>
                        <option value="resolved">{isAr ? 'محلولة' : 'Resolved'}</option>
                      </select>

                      {confirmDeleteId === activeTicket.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={busyId === activeTicket.id}
                            onClick={() => handleDelete(activeTicket.id)}
                            className="rounded-lg bg-rose-600 text-white px-2.5 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-60"
                          >
                            {isAr ? 'حذف' : 'Delete'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-[var(--cmd-border)] px-2 py-1.5 text-xs cursor-pointer"
                          >
                            {isAr ? 'إلغاء' : 'Cancel'}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(activeTicket.id)}
                          aria-label={isAr ? 'حذف التذكرة' : 'Delete ticket'}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60 p-4 text-sm leading-relaxed whitespace-pre-wrap">
                    {activeTicket.message}
                  </div>

                  {activeTicket.replies.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-[var(--cmd-muted)]">
                        {isAr ? 'سجل الردود' : 'Reply History'}
                      </div>
                      {activeTicket.replies.map((r) => (
                        <div
                          key={r.id}
                          className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-primary)]/5 p-3 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between text-[11px] text-[var(--cmd-muted)]">
                            <span className="font-semibold text-[var(--cmd-primary)]">
                              {r.author === 'owner'
                                ? isAr
                                  ? 'إدارة Family Apps'
                                  : 'Family Apps Team'
                                : activeTicket.name}
                            </span>
                            <span className="tabular-nums">
                              {new Date(r.createdAtMs).toLocaleString()}
                            </span>
                          </div>
                          <p className="whitespace-pre-wrap leading-relaxed">{r.body}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-2 pt-2 border-t border-[var(--cmd-border)]">
                    <textarea
                      rows={3}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={
                        isAr
                          ? 'اكتب ردك هنا لحفظه في سجل التذكرة...'
                          : 'Write a reply to record in this ticket history...'
                      }
                      className="w-full rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 py-2 text-xs focus:outline-none focus:border-[var(--cmd-primary)]"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[var(--cmd-muted)]">
                        {isAr
                          ? 'يُحفظ الرد في قاعدة البيانات؛ الإرسال البريدي يتطلب تفعيل مزود البريد.'
                          : 'Replies save to Firestore; email dispatch requires an active server email provider.'}
                      </span>
                      <button
                        type="button"
                        disabled={busyId === activeTicket.id || !replyText.trim()}
                        onClick={() => handleAddReply(activeTicket)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-4 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer disabled:opacity-50"
                      >
                        <Send size={13} />
                        <span>{isAr ? 'حفظ الرد' : 'Save Reply'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
