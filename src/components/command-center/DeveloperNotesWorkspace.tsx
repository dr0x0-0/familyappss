import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckSquare,
  Edit3,
  Pin,
  Plus,
  Search,
  Square,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type {
  DeveloperNoteItem,
  NoteChecklistItem,
  NotePriority,
  SessionFocusArea,
} from '../../types/commandCenter';
import { SESSION_FOCUS_LABELS } from '../../data/commandCenterData';

interface DeveloperNotesWorkspaceProps {
  lang: Language;
  ownerUid: string;
  notes: DeveloperNoteItem[];
  loading: boolean;
  onSaveNote: (
    draft: Omit<DeveloperNoteItem, 'id' | 'createdAtMs' | 'updatedAtMs'> & {
      id?: string;
      isNew?: boolean;
    }
  ) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
}

export const DeveloperNotesWorkspace: React.FC<DeveloperNotesWorkspaceProps> = ({
  lang,
  ownerUid,
  notes,
  loading,
  onSaveNote,
  onDeleteNote,
}) => {
  const isAr = lang === 'ar';
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | NotePriority>('all');
  const [editing, setEditing] = useState<{
    id?: string;
    isNew: boolean;
    title: string;
    body: string;
    pinned: boolean;
    priority: NotePriority;
    focusArea: SessionFocusArea;
    reminderLabel: string;
    checklist: NoteChecklistItem[];
  } | null>(null);
  const [newTaskText, setNewTaskText] = useState('');
  const [saving, setSaving] = useState(false);
  const [panelError, setPanelError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      if (priorityFilter !== 'all' && note.priority !== priorityFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const inTitle = note.title.toLowerCase().includes(q);
        const inBody = note.body.toLowerCase().includes(q);
        const inTasks = note.checklist.some((t) => t.text.toLowerCase().includes(q));
        return inTitle || inBody || inTasks;
      }
      return true;
    });
  }, [notes, priorityFilter, search]);

  const startNewNote = () => {
    setEditing({
      isNew: true,
      title: '',
      body: '',
      pinned: false,
      priority: 'normal',
      focusArea: 'product_development',
      reminderLabel: '',
      checklist: [],
    });
    setNewTaskText('');
  };

  const startEditNote = (note: DeveloperNoteItem) => {
    setEditing({
      id: note.id,
      isNew: false,
      title: note.title,
      body: note.body,
      pinned: note.pinned,
      priority: note.priority,
      focusArea: note.focusArea,
      reminderLabel: note.reminderLabel,
      checklist: note.checklist.map((c) => ({ ...c })),
    });
    setNewTaskText('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    setPanelError(null);
    setSaving(true);
    try {
      await onSaveNote({
        id: editing.id,
        isNew: editing.isNew,
        ownerId: ownerUid,
        title: editing.title.trim(),
        body: editing.body,
        pinned: editing.pinned,
        priority: editing.priority,
        focusArea: editing.focusArea,
        reminderLabel: editing.reminderLabel,
        checklist: editing.checklist,
      });
      setEditing(null);
    } catch (err) {
      setPanelError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  const addChecklistRow = () => {
    if (!editing || !newTaskText.trim()) return;
    if (editing.checklist.length >= 25) {
      setPanelError(
        isAr
          ? 'الحد الأقصى هو 25 مهمة فرعية لكل ملاحظة.'
          : 'Maximum 25 checklist steps allowed per note.'
      );
      return;
    }
    setPanelError(null);
    setEditing({
      ...editing,
      checklist: [
        ...editing.checklist,
        {
          id: `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          text: newTaskText.trim().slice(0, 160),
          done: false,
        },
      ],
    });
    setNewTaskText('');
  };

  const toggleChecklistInline = async (note: DeveloperNoteItem, taskId: string) => {
    setPanelError(null);
    const nextChecklist = note.checklist.map((c) =>
      c.id === taskId ? { ...c, done: !c.done } : c
    );
    try {
      await onSaveNote({
        id: note.id,
        isNew: false,
        ownerId: ownerUid,
        title: note.title,
        body: note.body,
        pinned: note.pinned,
        priority: note.priority,
        focusArea: note.focusArea,
        reminderLabel: note.reminderLabel,
        checklist: nextChecklist,
      });
    } catch (err) {
      setPanelError(err instanceof Error ? err.message : String(err));
    }
  };

  const togglePinInline = async (note: DeveloperNoteItem) => {
    setPanelError(null);
    try {
      await onSaveNote({
        id: note.id,
        isNew: false,
        ownerId: ownerUid,
        title: note.title,
        body: note.body,
        pinned: !note.pinned,
        priority: note.priority,
        focusArea: note.focusArea,
        reminderLabel: note.reminderLabel,
        checklist: note.checklist,
      });
    } catch (err) {
      setPanelError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleDelete = async (id: string) => {
    setPanelError(null);
    setDeletingId(id);
    try {
      await onDeleteNote(id);
      setConfirmDeleteId(null);
    } catch (err) {
      setPanelError(err instanceof Error ? err.message : String(err));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div data-testid="developer-notes-workspace" className="space-y-6">
      {panelError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-600 dark:text-red-300"
        >
          <span>{panelError}</span>
          <button
            type="button"
            onClick={() => setPanelError(null)}
            className="cursor-pointer shrink-0"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <StickyNote size={18} className="text-[var(--cmd-accent)]" />
            <h2 className="font-display text-xl sm:text-2xl font-semibold">
              {isAr ? 'ملاحظات المطور والمهام الخاصة' : 'Private Developer Notes & Tasks'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
            {isAr
              ? 'مساحة محفوظة لحساب المالك فقط لتدوين خطط التطوير، التذكيرات، وقوائم المهام.'
              : 'Owner-only encrypted cloud workspace for engineering notes, release checklists, and reminders.'}
          </p>
        </div>

        <button
          type="button"
          onClick={startNewNote}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-4 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus size={14} />
          <span>{isAr ? 'ملاحظة جديدة' : 'New Note'}</span>
        </button>
      </div>

      {/* Security Caution */}
      <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs">
        <AlertTriangle size={15} className="text-amber-600 dark:text-amber-400 shrink-0" />
        <span>
          {isAr
            ? 'تنبيه أمان: هذه الملاحظات محمية لصلاحية حسابك المالك فقط، ومع ذلك يُنصح بعدم حفظ كلمات المرور أو مفاتيح API السرية داخلها.'
            : 'Security notice: Notes are gated to your verified owner account, yet avoid pasting passwords, tokens, or API secrets here.'}
        </span>
      </div>

      {/* Editor Modal/Form */}
      {editing && (
        <form
          onSubmit={handleSubmit}
          className="rounded-[var(--cmd-radius)] border border-[var(--cmd-accent)] bg-[var(--cmd-surface)] p-5 space-y-4 text-xs"
        >
          <div className="flex items-center justify-between border-b border-[var(--cmd-border)] pb-3">
            <h3 className="font-semibold text-sm">
              {editing.isNew
                ? isAr
                  ? 'إنشاء ملاحظة تطوير جديدة'
                  : 'Create Developer Note'
                : isAr
                ? 'تعديل الملاحظة'
                : 'Edit Note'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-[var(--cmd-muted)] hover:text-[var(--cmd-text)] cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="sm:col-span-2 space-y-1">
              <span className="font-semibold">{isAr ? 'العنوان' : 'Title'} *</span>
              <input
                required
                maxLength={120}
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder={isAr ? 'عنوان الفكرة أو المهمة...' : 'Note or milestone title...'}
                className="w-full min-h-[38px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </label>

            <label className="space-y-1">
              <span className="font-semibold">{isAr ? 'الأولوية' : 'Priority'}</span>
              <select
                value={editing.priority}
                onChange={(e) =>
                  setEditing({ ...editing, priority: e.target.value as NotePriority })
                }
                className="w-full min-h-[38px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              >
                <option value="normal">{isAr ? 'عادية' : 'Normal'}</option>
                <option value="important">{isAr ? 'مهمة' : 'Important'}</option>
                <option value="urgent">{isAr ? 'عاجلة' : 'Urgent'}</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="font-semibold">{isAr ? 'مسار التركيز المرتبط' : 'Focus Area'}</span>
              <select
                value={editing.focusArea}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    focusArea: e.target.value as SessionFocusArea,
                  })
                }
                className="w-full min-h-[38px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
              >
                {Object.entries(SESSION_FOCUS_LABELS).map(([key, val]) => (
                  <option key={key} value={key}>
                    {isAr ? val.ar : val.en}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold">{isAr ? 'تذكير أو تاريخ مستهدف' : 'Reminder Label'}</span>
              <input
                maxLength={120}
                value={editing.reminderLabel}
                onChange={(e) => setEditing({ ...editing, reminderLabel: e.target.value })}
                placeholder={isAr ? 'مثال: قبل إصدار v2.4' : 'e.g. Before v2.4 release'}
                className="w-full min-h-[38px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="font-semibold">{isAr ? 'التفاصيل' : 'Notes Body'}</span>
            <textarea
              rows={4}
              maxLength={3000}
              value={editing.body}
              onChange={(e) => setEditing({ ...editing, body: e.target.value })}
              placeholder={isAr ? 'اكتب تفاصيل التصميم أو الملاحظات الهندسية...' : 'Write architecture ideas, links, or implementation reminders...'}
              className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3"
            />
          </label>

          {/* Checklist Builder */}
          <div className="space-y-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50 p-3.5">
            <span className="font-semibold block">
              {isAr ? 'قائمة مهام فرعية' : 'Sub-tasks Checklist'}
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={160}
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addChecklistRow();
                  }
                }}
                placeholder={isAr ? 'أضف خطوة تنفيذ...' : 'Add checklist step...'}
                className="flex-1 min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5"
              />
              <button
                type="button"
                disabled={editing.checklist.length >= 25}
                onClick={addChecklistRow}
                className="min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 font-semibold hover:border-[var(--cmd-accent)] cursor-pointer disabled:opacity-50"
              >
                {isAr ? 'إضافة خطوة' : 'Add Step'}
              </button>
            </div>
            {editing.checklist.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {editing.checklist.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          checklist: editing.checklist.map((c) =>
                            c.id === item.id ? { ...c, done: !c.done } : c
                          ),
                        })
                      }
                      className="flex items-center gap-2 text-start cursor-pointer"
                    >
                      {item.done ? (
                        <CheckSquare size={14} className="text-[var(--cmd-primary)]" />
                      ) : (
                        <Square size={14} className="text-[var(--cmd-muted)]" />
                      )}
                      <span className={item.done ? 'line-through text-[var(--cmd-muted)]' : ''}>
                        {item.text}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          checklist: editing.checklist.filter((c) => c.id !== item.id),
                        })
                      }
                      className="text-red-500 cursor-pointer"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={editing.pinned}
                onChange={(e) => setEditing({ ...editing, pinned: e.target.checked })}
                className="h-4 w-4 accent-[var(--cmd-primary)]"
              />
              <span>{isAr ? 'تثبيت في الصفحة الرئيسية' : 'Pin to Command Home'}</span>
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="min-h-[38px] rounded-lg border border-[var(--cmd-border)] px-4 font-semibold cursor-pointer"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[38px] rounded-lg bg-[var(--cmd-primary)] px-5 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
              >
                {saving
                  ? isAr
                    ? 'جارٍ الحفظ...'
                    : 'Saving...'
                  : isAr
                  ? 'حفظ الملاحظة'
                  : 'Save Note'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-3.5 text-xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute top-1/2 -translate-y-1/2 start-3 text-[var(--cmd-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isAr ? 'ابحث في الملاحظات أو المهام...' : 'Search notes or tasks...'}
            className="w-full min-h-[38px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] ps-9 pe-3"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'important', 'urgent', 'normal'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPriorityFilter(p)}
              className={`min-h-[34px] rounded-lg px-3 font-semibold cursor-pointer ${
                priorityFilter === p
                  ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                  : 'bg-[var(--cmd-bg)] text-[var(--cmd-text)]'
              }`}
            >
              {p === 'all'
                ? isAr
                  ? 'الكل'
                  : 'All'
                : p === 'important'
                ? isAr
                  ? 'مهمة'
                  : 'Important'
                : p === 'urgent'
                ? isAr
                  ? 'عاجلة'
                  : 'Urgent'
                : isAr
                ? 'عادية'
                : 'Normal'}
            </button>
          ))}
        </div>
      </div>

      {/* Notes Grid */}
      {loading ? (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-8 text-center text-xs text-[var(--cmd-muted)]">
          {isAr ? 'جارٍ تحميل الملاحظات...' : 'Loading private notes...'}
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-10 text-center space-y-2">
          <StickyNote size={22} className="mx-auto text-[var(--cmd-muted)]" />
          <h3 className="font-semibold text-sm">
            {isAr ? 'لا توجد ملاحظات مسجلة بعد' : 'No private notes recorded yet'}
          </h3>
          <p className="text-xs text-[var(--cmd-muted)] max-w-md mx-auto">
            {isAr
              ? 'ابدأ بتدوين أفكار التحسين، تذكيرات الإصدارات، أو مهام الجلسة القادمة.'
              : 'Create your first note to organize product milestones, reminders, and session checklists.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotes.map((note) => {
            const focusLabel = SESSION_FOCUS_LABELS[note.focusArea];
            const priorityClass =
              note.priority === 'urgent'
                ? 'text-red-500'
                : note.priority === 'important'
                ? 'text-amber-500'
                : 'text-[var(--cmd-muted)]';
            return (
              <div
                key={note.id}
                className={`rounded-[var(--cmd-radius)] border bg-[var(--cmd-surface)] p-4.5 space-y-3 text-xs ${
                  note.pinned ? 'border-[var(--cmd-accent)]' : 'border-[var(--cmd-border)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {note.pinned && <Pin size={12} className="text-[var(--cmd-accent)] shrink-0" />}
                      <strong className="font-semibold text-sm truncate">{note.title}</strong>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className={`font-semibold uppercase ${priorityClass}`}>
                        {note.priority}
                      </span>
                      <span className="text-[var(--cmd-muted)]">·</span>
                      <span className="text-[var(--cmd-muted)]">
                        {isAr ? focusLabel.ar : focusLabel.en}
                      </span>
                      {note.reminderLabel && (
                        <>
                          <span className="text-[var(--cmd-muted)]">·</span>
                          <span className="font-medium text-[var(--cmd-primary)]">
                            {note.reminderLabel}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => void togglePinInline(note)}
                      aria-label={note.pinned ? 'Unpin' : 'Pin'}
                      className={`inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--cmd-border)] cursor-pointer ${
                        note.pinned ? 'text-[var(--cmd-accent)]' : 'text-[var(--cmd-muted)]'
                      }`}
                    >
                      <Pin size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditNote(note)}
                      aria-label="Edit note"
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--cmd-border)] cursor-pointer"
                    >
                      <Edit3 size={12} />
                    </button>
                    {confirmDeleteId === note.id ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={deletingId === note.id}
                          onClick={() => void handleDelete(note.id)}
                          className="inline-flex h-7 items-center rounded bg-red-600 px-2 text-[10px] font-semibold text-white cursor-pointer disabled:opacity-60"
                        >
                          {isAr ? 'تأكيد' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="inline-flex h-7 items-center rounded border border-[var(--cmd-border)] px-1.5 text-[10px] cursor-pointer"
                        >
                          {isAr ? 'إلغاء' : 'Cancel'}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(note.id)}
                        aria-label={isAr ? 'حذف الملاحظة' : 'Delete note'}
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--cmd-border)] text-red-500 cursor-pointer"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>

                {note.body && (
                  <p className="text-[var(--cmd-muted)] whitespace-pre-wrap leading-relaxed">
                    {note.body}
                  </p>
                )}

                {note.checklist.length > 0 && (
                  <div className="space-y-1.5 border-t border-[var(--cmd-border)] pt-2.5">
                    {note.checklist.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => void toggleChecklistInline(note, item.id)}
                        className="flex items-center gap-2 text-start w-full cursor-pointer hover:opacity-85"
                      >
                        {item.done ? (
                          <CheckSquare size={13} className="text-[var(--cmd-primary)] shrink-0" />
                        ) : (
                          <Square size={13} className="text-[var(--cmd-muted)] shrink-0" />
                        )}
                        <span className={item.done ? 'line-through text-[var(--cmd-muted)]' : ''}>
                          {item.text}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="text-[11px] text-[var(--cmd-muted)] tabular-nums pt-1">
                  {new Date(note.updatedAtMs).toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
