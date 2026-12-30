import React from 'react';
import { Mail, Trash2 } from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type { InquiryDoc, InquiryStatus } from '../../utils/ownerPortal';
import type { getOwnerCopy } from '../../data/ownerTranslations';

interface InquiriesListPanelProps {
  lang: Language;
  loading: boolean;
  inquiries: InquiryDoc[];
  copy: ReturnType<typeof getOwnerCopy>['console'];
  inquirySearch: string;
  setInquirySearch: React.Dispatch<React.SetStateAction<string>>;
  inquiryFilter: 'all' | InquiryStatus;
  setInquiryFilter: React.Dispatch<React.SetStateAction<'all' | InquiryStatus>>;
  confirmDeleteInquiryId: string | null;
  setConfirmDeleteInquiryId: React.Dispatch<React.SetStateAction<string | null>>;
  deletingInquiryId: string | null;
  onInquiryStatus: (id: string, status: InquiryStatus) => Promise<void>;
  onDeleteInquiry: (id: string) => Promise<void>;
  showHeader?: boolean;
}

export const InquiriesListPanel: React.FC<InquiriesListPanelProps> = ({
  lang,
  loading,
  inquiries,
  copy,
  inquirySearch,
  setInquirySearch,
  inquiryFilter,
  setInquiryFilter,
  confirmDeleteInquiryId,
  setConfirmDeleteInquiryId,
  deletingInquiryId,
  onInquiryStatus,
  onDeleteInquiry,
  showHeader = false,
}) => {
  const isAr = lang === 'ar';

  return (
    <div className="space-y-4">
      {showHeader && (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-1">
          <h1 className="font-display text-xl sm:text-2xl font-semibold">
            {copy.inquiries.heading}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
            {copy.inquiries.subtitle}
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-3.5 text-xs">
        <input
          type="search"
          value={inquirySearch}
          onChange={(e) => setInquirySearch(e.target.value)}
          placeholder={copy.inquiries.searchPlaceholder}
          className="min-h-[38px] flex-1 min-w-[200px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
        />
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'new', 'reviewed', 'archived'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setInquiryFilter(status)}
              className={`min-h-[34px] rounded-lg px-3 font-semibold cursor-pointer ${
                inquiryFilter === status
                  ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                  : 'bg-[var(--cmd-bg)] text-[var(--cmd-text)]'
              }`}
            >
              {copy.inquiries.filters[status]}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-8 text-center text-xs text-[var(--cmd-muted)]">
          {copy.analytics.loading}
        </div>
      ) : inquiries.length === 0 ? (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-8 text-center text-sm text-[var(--cmd-muted)]">
          {copy.inquiries.empty}
        </div>
      ) : (
        <div className="space-y-3">
          {inquiries.map((inq) => (
            <div
              key={inq.id}
              className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <strong>{inq.name}</strong>
                    <span dir="ltr" className="font-mono text-xs text-[var(--cmd-muted)]">
                      {inq.email}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-[var(--cmd-muted)] mt-0.5 tabular-nums">
                    <span>{copy.inquiries.topics[inq.topic]}</span>
                    <span>·</span>
                    <span>{new Date(inq.createdAtMs).toLocaleString()}</span>
                  </div>
                </div>

                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--cmd-accent)]">
                  {copy.inquiries.filters[inq.status]}
                </span>
              </div>

              <p className="text-xs sm:text-sm leading-relaxed">{inq.message}</p>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <a
                  href={`mailto:${encodeURIComponent(inq.email)}?subject=Family%20Apps`}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-3 font-semibold text-[var(--cmd-on-primary)]"
                >
                  <Mail size={13} />
                  <span>{copy.inquiries.replyEmail}</span>
                </a>
                {inq.status !== 'reviewed' && (
                  <button
                    type="button"
                    onClick={() => void onInquiryStatus(inq.id, 'reviewed')}
                    className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-3 font-semibold cursor-pointer"
                  >
                    {copy.inquiries.markReviewed}
                  </button>
                )}
                {inq.status !== 'archived' && (
                  <button
                    type="button"
                    onClick={() => void onInquiryStatus(inq.id, 'archived')}
                    className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-3 font-semibold cursor-pointer"
                  >
                    {copy.inquiries.markArchived}
                  </button>
                )}
                {confirmDeleteInquiryId === inq.id ? (
                  <div className="inline-flex items-center gap-1.5 ms-auto">
                    <button
                      type="button"
                      disabled={deletingInquiryId === inq.id}
                      onClick={() => void onDeleteInquiry(inq.id)}
                      className="min-h-[34px] rounded-lg bg-red-600 px-3 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                    >
                      {deletingInquiryId === inq.id
                        ? isAr
                          ? 'جارٍ الحذف...'
                          : 'Deleting...'
                        : isAr
                        ? 'تأكيد الحذف'
                        : 'Confirm'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteInquiryId(null)}
                      className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-2.5 text-xs font-semibold cursor-pointer"
                    >
                      {isAr ? 'إلغاء' : 'Cancel'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteInquiryId(inq.id)}
                    aria-label={copy.inquiries.deleteBtn}
                    className="min-h-[34px] inline-flex items-center gap-1 rounded-lg border border-[var(--cmd-border)] px-3 text-red-500 cursor-pointer ms-auto"
                  >
                    <Trash2 size={13} />
                    <span>{copy.inquiries.deleteBtn}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
