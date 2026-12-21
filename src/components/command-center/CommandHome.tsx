import React, { useState } from 'react';
import {
  Activity,
  AppWindow,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Edit3,
  Focus,
  Pin,
  Plus,
  RefreshCw,
  Server,
  Sparkles,
  StickyNote,
} from 'lucide-react';
import type { ApplicationItem, Language } from '../../types/ecosystem';
import type {
  CommandIdentityProfile,
  CommandTabId,
  DeveloperActivityItem,
  DeveloperNoteItem,
  DeveloperPreferencesDoc,
  GeneratedGreeting,
  HomeWidgetLayoutItem,
  SessionFocusArea,
} from '../../types/commandCenter';
import {
  COMMAND_TAB_METADATA,
  SESSION_FOCUS_LABELS,
} from '../../data/commandCenterData';
import { FIREBASE_RUNTIME_META } from '../../firebase';
import type {
  DashboardSectionId,
  ExtendedPersonalizationState,
  SectionCustomizationOverride,
} from '../../types/creativeStudio';
import { resolvePageVisuals, resolveSectionVisuals } from '../../utils/studioHierarchy';
import type { CreativeStudioDocument } from '../../types/creativeStudio';

interface CommandHomeProps {
  lang: Language;
  prefs: DeveloperPreferencesDoc;
  studio?: CreativeStudioDocument;
  personalization?: ExtendedPersonalizationState;
  greeting: GeneratedGreeting;
  applications: ApplicationItem[];
  newInquiriesCount: number;
  notes: DeveloperNoteItem[];
  activities: DeveloperActivityItem[];
  focusModeActive: boolean;
  publishedConfigAtMs: number | null;
  onSelectTab: (tab: CommandTabId) => void;
  onToggleFocusMode: () => void;
  onCycleGreeting: () => void;
  onUpdateIdentity: (next: CommandIdentityProfile) => void;
  onChangeSessionFocus: (focus: SessionFocusArea) => void;
}

export const CommandHome: React.FC<CommandHomeProps> = ({
  lang,
  prefs,
  studio,
  personalization,
  greeting,
  applications,
  newInquiriesCount,
  notes,
  activities,
  focusModeActive,
  publishedConfigAtMs,
  onSelectTab,
  onToggleFocusMode,
  onCycleGreeting,
  onUpdateIdentity,
  onChangeSessionFocus,
}) => {
  const isAr = lang === 'ar';
  const [editingIdentity, setEditingIdentity] = useState(false);
  const [idDraft, setIdDraft] = useState<CommandIdentityProfile>(prefs.identity);

  const publishedCount = applications.filter((a) => a.status === 'published').length;
  const inDevCount = applications.filter((a) => a.status === 'in_development').length;
  const plannedCount = applications.filter((a) => a.status === 'planned').length;
  const pinnedNotes = notes.filter((n) => n.pinned).slice(0, 3);
  const recentEvents = activities.slice(0, 5);

  const resolvedHomePage = studio
    ? resolvePageVisuals(studio, prefs.appearance, prefs.motionStudio, 'home')
    : null;

  const getSectionStyle = (sectionId: DashboardSectionId): {
    visible: boolean;
    style: React.CSSProperties;
  } => {
    if (!studio || !resolvedHomePage) return { visible: true, style: {} };
    const ov: SectionCustomizationOverride | undefined = studio.sectionOverrides[sectionId];
    const r = resolveSectionVisuals(resolvedHomePage, prefs.appearance, ov);
    if (!r.visible) return { visible: false, style: {} };
    const customVars: React.CSSProperties = {};
    if (ov?.surface) customVars.backgroundColor = r.surface;
    if (ov?.gradient) customVars.backgroundImage = r.gradient;
    if (ov?.textColor) customVars.color = r.textColor;
    if (ov?.borderColor) customVars.borderColor = r.borderColor;
    if (ov?.borderRadiusPx !== undefined) customVars.borderRadius = `${r.borderRadiusPx}px`;
    if (ov?.paddingPx !== undefined) customVars.padding = `${r.paddingPx}px`;
    if (ov?.typographyScale !== undefined) customVars.fontSize = `${r.typographyScale}%`;
    return { visible: true, style: customVars };
  };

  const renderWidget = (item: HomeWidgetLayoutItem) => {
    if (!item.visible) return null;
    const secCfg = getSectionStyle(item.id);
    if (!secCfg.visible) return null;

    const spanClass = item.span === 'full' ? 'lg:col-span-2' : 'lg:col-span-1';

    switch (item.id) {
      case 'welcome_banner':
        if (!prefs.welcome.showWelcomePanel) return null;
        return (
          <section
            key={item.id}
            style={secCfg.style}
            data-testid="home-widget-welcome"
            className={`${spanClass} cmd-card rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 sm:p-6 space-y-5`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--cmd-accent)] font-semibold">
                  <Sparkles size={14} />
                  <span>{greeting.contextBadge}</span>
                  {personalization?.personalSignature && (
                    <span className="font-mono text-[11px] text-[var(--cmd-muted)]">
                      · {personalization.personalSignature}
                    </span>
                  )}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-snug">
                  {greeting.headline}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">{greeting.subline}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onCycleGreeting}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw size={13} />
                  <span>{isAr ? 'تحية أخرى' : 'New Greeting'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleFocusMode}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    focusModeActive
                      ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                      : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)] hover:border-[var(--cmd-accent)]'
                  }`}
                >
                  <Focus size={13} />
                  <span>
                    {focusModeActive
                      ? isAr
                        ? 'إنهاء التركيز'
                        : 'Exit Focus'
                      : isAr
                      ? 'وضع التركيز'
                      : 'Focus Mode'}
                  </span>
                </button>
              </div>
            </div>

            {/* Collapsible Personal Identity Card */}
            {prefs.identity.showIdentityCard && (
              <div className="rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-10 w-10 rounded-lg flex items-center justify-center font-display text-sm font-bold shrink-0 ${
                        prefs.identity.avatarTone === 'gold'
                          ? 'bg-[var(--cmd-accent)] text-[#0B1612]'
                          : prefs.identity.avatarTone === 'slate'
                          ? 'bg-slate-800 text-white'
                          : 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                      }`}
                    >
                      {prefs.identity.avatarInitials}
                    </div>
                    <div className="min-w-0">
                      <strong className="block text-sm font-semibold truncate">
                        {prefs.identity.displayName}
                      </strong>
                      <span className="block text-xs text-[var(--cmd-muted)] truncate">
                        {isAr ? prefs.identity.roleTitleAr : prefs.identity.roleTitleEn}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIdDraft(prefs.identity);
                        setEditingIdentity((v) => !v);
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5 text-xs font-semibold cursor-pointer"
                    >
                      <Edit3 size={12} />
                      <span>{isAr ? 'تخصيص الهوية' : 'Edit Profile'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateIdentity({
                          ...prefs.identity,
                          cardExpanded: !prefs.identity.cardExpanded,
                        })
                      }
                      aria-label="Toggle identity details"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] cursor-pointer"
                    >
                      {prefs.identity.cardExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>
                </div>

                {prefs.identity.cardExpanded && !editingIdentity && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cmd-border)] pt-2.5 text-xs">
                    <span className="text-[var(--cmd-muted)]">
                      {isAr ? prefs.identity.statusNoteAr : prefs.identity.statusNoteEn}
                    </span>

                    <div className="flex items-center gap-2">
                      <Compass size={13} className="text-[var(--cmd-primary)] shrink-0" />
                      <select
                        value={prefs.welcome.sessionFocus}
                        onChange={(e) =>
                          onChangeSessionFocus(e.target.value as SessionFocusArea)
                        }
                        aria-label={isAr ? 'تركيز الجلسة' : 'Session focus'}
                        className="min-h-[30px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2 text-xs font-medium cursor-pointer"
                      >
                        {(Object.keys(SESSION_FOCUS_LABELS) as SessionFocusArea[]).map((k) => (
                          <option key={k} value={k}>
                            {isAr ? SESSION_FOCUS_LABELS[k].ar : SESSION_FOCUS_LABELS[k].en}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {editingIdentity && (
                  <div className="border-t border-[var(--cmd-border)] pt-3 space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <label className="space-y-1">
                        <span>{isAr ? 'الاسم المعروض' : 'Display Name'}</span>
                        <input
                          value={idDraft.displayName}
                          maxLength={60}
                          onChange={(e) => setIdDraft({ ...idDraft, displayName: e.target.value })}
                          className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5"
                        />
                      </label>
                      <label className="space-y-1">
                        <span>{isAr ? 'الأحرف الرمزية' : 'Initials'}</span>
                        <input
                          value={idDraft.avatarInitials}
                          maxLength={4}
                          onChange={(e) =>
                            setIdDraft({ ...idDraft, avatarInitials: e.target.value.toUpperCase() })
                          }
                          className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5 font-mono"
                        />
                      </label>
                      <label className="space-y-1">
                        <span>{isAr ? 'لون الشارة' : 'Badge Tone'}</span>
                        <select
                          value={idDraft.avatarTone}
                          onChange={(e) =>
                            setIdDraft({
                              ...idDraft,
                              avatarTone: e.target.value as CommandIdentityProfile['avatarTone'],
                            })
                          }
                          className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2"
                        >
                          <option value="emerald">{isAr ? 'زمردي' : 'Emerald'}</option>
                          <option value="gold">{isAr ? 'ذهبي' : 'Gold'}</option>
                          <option value="slate">{isAr ? 'داكن محايد' : 'Slate'}</option>
                        </select>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="space-y-1">
                        <span>{isAr ? 'الدور (عربي)' : 'Role Title (Arabic)'}</span>
                        <input
                          value={idDraft.roleTitleAr}
                          maxLength={80}
                          onChange={(e) => setIdDraft({ ...idDraft, roleTitleAr: e.target.value })}
                          className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5"
                        />
                      </label>
                      <label className="space-y-1">
                        <span>{isAr ? 'الدور (إنجليزي)' : 'Role Title (English)'}</span>
                        <input
                          value={idDraft.roleTitleEn}
                          maxLength={80}
                          onChange={(e) => setIdDraft({ ...idDraft, roleTitleEn: e.target.value })}
                          className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="space-y-1">
                        <span>{isAr ? 'رسالة الحالة (عربي)' : 'Status Note (Arabic)'}</span>
                        <input
                          value={idDraft.statusNoteAr}
                          maxLength={120}
                          onChange={(e) => setIdDraft({ ...idDraft, statusNoteAr: e.target.value })}
                          className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5"
                        />
                      </label>
                      <label className="space-y-1">
                        <span>{isAr ? 'رسالة الحالة (إنجليزي)' : 'Status Note (English)'}</span>
                        <input
                          value={idDraft.statusNoteEn}
                          maxLength={120}
                          onChange={(e) => setIdDraft({ ...idDraft, statusNoteEn: e.target.value })}
                          className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5"
                        />
                      </label>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingIdentity(false)}
                        className="rounded-lg border border-[var(--cmd-border)] px-3 py-1.5 font-semibold cursor-pointer"
                      >
                        {isAr ? 'إلغاء' : 'Cancel'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateIdentity(idDraft);
                          setEditingIdentity(false);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--cmd-primary)] px-3 py-1.5 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
                      >
                        <Check size={13} />
                        <span>{isAr ? 'حفظ الهوية' : 'Save Identity'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        );

      case 'continue_work': {
        const lastMeta =
          COMMAND_TAB_METADATA[prefs.layout.lastActiveTab] ?? COMMAND_TAB_METADATA.catalog;
        return (
          <section
            key={item.id}
            style={secCfg.style}
            className={`${spanClass} cmd-card rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 flex flex-col justify-between gap-4`}
          >
            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--cmd-accent)]">
                {isAr ? 'استئناف المسار' : 'Continue Recent Work'}
              </span>
              <h3 className="font-display text-lg font-semibold">
                {isAr ? prefs.layout.lastEditedLabelAr : prefs.layout.lastEditedLabelEn}
              </h3>
              <p className="text-xs text-[var(--cmd-muted)]">
                {isAr
                  ? `مسار التركيز الحالي: ${SESSION_FOCUS_LABELS[prefs.welcome.sessionFocus].ar}`
                  : `Current focus: ${SESSION_FOCUS_LABELS[prefs.welcome.sessionFocus].en}`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onSelectTab(
                    prefs.layout.lastActiveTab === 'home' ? 'catalog' : prefs.layout.lastActiveTab
                  )
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-4 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
              >
                <span>
                  {isAr
                    ? `الانتقال إلى ${lastMeta.labelAr}`
                    : `Open ${lastMeta.labelEn}`}
                </span>
                <ArrowRight size={13} className={isAr ? 'rotate-180' : ''} />
              </button>
            </div>
          </section>
        );
      }

      case 'quick_actions':
        return (
          <section
            key={item.id}
            style={secCfg.style}
            className={`${spanClass} cmd-card rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm flex items-center gap-1.5">
                <Pin size={14} className="text-[var(--cmd-accent)]" />
                <span>{isAr ? 'الأدوات المثبتة' : 'Pinned Developer Tools'}</span>
              </h3>
              <button
                type="button"
                onClick={() => onSelectTab('toolbox')}
                className="text-xs font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
              >
                {isAr ? 'كل الأدوات' : 'All Tools'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {prefs.layout.pinnedTools.map((tabId) => {
                const meta = COMMAND_TAB_METADATA[tabId];
                if (!meta) return null;
                return (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => onSelectTab(tabId)}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60 px-3 py-2.5 text-start font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
                  >
                    <span className="truncate">{isAr ? meta.labelAr : meta.labelEn}</span>
                    <ArrowRight size={12} className={`${isAr ? 'rotate-180' : ''} text-[var(--cmd-muted)] shrink-0`} />
                  </button>
                );
              })}
            </div>
          </section>
        );

      case 'ecosystem_overview':
        return (
          <section
            key={item.id}
            style={secCfg.style}
            className={`${spanClass} cmd-card rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <AppWindow size={15} className="text-[var(--cmd-primary)]" />
                <span>{isAr ? 'نظرة المنظومة الفعلية' : 'Real Ecosystem Directory Snapshot'}</span>
              </h3>
              <button
                type="button"
                onClick={() => onSelectTab('catalog')}
                className="text-xs font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
              >
                {isAr ? 'إدارة الدليل ←' : 'Manage Catalog →'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60 p-3.5">
                <span className="block text-[var(--cmd-muted)]">
                  {isAr ? 'إجمالي التطبيقات' : 'Total Apps'}
                </span>
                <strong className="font-display text-2xl tabular-nums">{applications.length}</strong>
              </div>
              <div className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60 p-3.5">
                <span className="block text-[var(--cmd-muted)]">
                  {isAr ? 'منشور ومتاح' : 'Published'}
                </span>
                <strong className="font-display text-2xl tabular-nums text-[var(--cmd-primary)]">
                  {publishedCount}
                </strong>
              </div>
              <div className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60 p-3.5">
                <span className="block text-[var(--cmd-muted)]">
                  {isAr ? 'قيد التطوير' : 'In Development'}
                </span>
                <strong className="font-display text-2xl tabular-nums">{inDevCount}</strong>
              </div>
              <div className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60 p-3.5">
                <span className="block text-[var(--cmd-muted)]">
                  {isAr ? 'مخطط / رسائل جديدة' : 'Planned / New Inbox'}
                </span>
                <strong className="font-display text-2xl tabular-nums">
                  {plannedCount} / {newInquiriesCount}
                </strong>
              </div>
            </div>
          </section>
        );

      case 'personal_notes':
        return (
          <section
            key={item.id}
            style={secCfg.style}
            className={`${spanClass} cmd-card rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm flex items-center gap-1.5">
                <StickyNote size={14} className="text-[var(--cmd-accent)]" />
                <span>{isAr ? 'الملاحظات المثبتة' : 'Pinned Developer Notes'}</span>
              </h3>
              <button
                type="button"
                onClick={() => onSelectTab('notes')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
              >
                <Plus size={12} />
                <span>{isAr ? 'إدارة الملاحظات' : 'Open Notes'}</span>
              </button>
            </div>

            {pinnedNotes.length === 0 ? (
              <p className="text-xs text-[var(--cmd-muted)] py-3">
                {isAr
                  ? 'لا توجد ملاحظات مثبّتة حالياً — افتح قسم الملاحظات لتثبيت مهامك المهمة.'
                  : 'No pinned notes yet — open Developer Notes to pin key reminders here.'}
              </p>
            ) : (
              <div className="space-y-2 text-xs">
                {pinnedNotes.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => onSelectTab('notes')}
                    className="w-full text-start rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60 px-3 py-2.5 hover:border-[var(--cmd-accent)] cursor-pointer"
                  >
                    <strong className="block font-semibold truncate">{n.title}</strong>
                    {n.body && (
                      <span className="block text-[11px] text-[var(--cmd-muted)] truncate mt-0.5">
                        {n.body}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </section>
        );

      case 'recent_activity':
        return (
          <section
            key={item.id}
            style={secCfg.style}
            className={`${spanClass} cmd-card rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm flex items-center gap-1.5">
                <Activity size={14} className="text-[var(--cmd-primary)]" />
                <span>{isAr ? 'أحدث النشاط الفعلي' : 'Recent Recorded Activity'}</span>
              </h3>
              <button
                type="button"
                onClick={() => onSelectTab('activity')}
                className="text-xs font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
              >
                {isAr ? 'السجل الكامل' : 'Full Log'}
              </button>
            </div>

            {recentEvents.length === 0 ? (
              <p className="text-xs text-[var(--cmd-muted)] py-3">
                {isAr
                  ? 'السجل فارغ حتى الآن — يبدأ التوثيق تلقائياً عند أول تعديل حقيقي.'
                  : 'No actions logged yet — real edits in catalog, settings, or notes appear here automatically.'}
              </p>
            ) : (
              <div className="space-y-2 text-xs">
                {recentEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50 px-3 py-2"
                  >
                    <span className="truncate font-medium">
                      {ev.action}
                      {ev.targetLabel ? ` — ${ev.targetLabel}` : ''}
                    </span>
                    <span dir="ltr" className="font-mono text-[11px] text-[var(--cmd-muted)] tabular-nums shrink-0">
                      {new Date(ev.createdAtMs).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        );

      case 'workspace_status':
        return (
          <section
            key={item.id}
            style={secCfg.style}
            className={`${spanClass} cmd-card rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <h3 className="font-semibold text-sm flex items-center gap-1.5">
                <Server size={14} className="text-[var(--cmd-primary)]" />
                <span>{isAr ? 'تفاصيل المساحة والبيئة الفعلية' : 'Workspace & Runtime Metadata'}</span>
              </h3>
              <button
                type="button"
                onClick={() => onSelectTab('settings')}
                className="text-xs font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
              >
                {isAr ? 'إعدادات البوابة' : 'Portal Settings'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 text-xs">
              <div className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50 px-3 py-2.5">
                <span className="block text-[11px] text-[var(--cmd-muted)]">
                  {isAr ? 'مشروع Firebase' : 'Firebase Project'}
                </span>
                <strong dir="ltr" className="font-mono truncate block">
                  {FIREBASE_RUNTIME_META.projectId}
                </strong>
              </div>
              <div className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50 px-3 py-2.5">
                <span className="block text-[11px] text-[var(--cmd-muted)]">
                  {isAr ? 'وضع الأداء / الحركة' : 'Performance / Motion'}
                </span>
                <strong className="truncate block">
                  {prefs.appearance.performanceMode} · {prefs.motionStudio.presetId}
                </strong>
              </div>
              <div className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50 px-3 py-2.5">
                <span className="block text-[11px] text-[var(--cmd-muted)]">
                  {isAr ? 'آخر نشر للتكوين العام' : 'Last Config Publish'}
                </span>
                <strong dir="ltr" className="font-mono tabular-nums truncate block">
                  {publishedConfigAtMs
                    ? new Date(publishedConfigAtMs).toLocaleString()
                    : isAr
                    ? 'غير منشور بعد'
                    : 'Not published yet'}
                </strong>
              </div>
              <div className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50 px-3 py-2.5">
                <span className="block text-[11px] text-[var(--cmd-muted)]">
                  {isAr ? 'قاعدة البيانات' : 'Firestore DB ID'}
                </span>
                <strong dir="ltr" className="font-mono truncate block">
                  {FIREBASE_RUNTIME_META.databaseId}
                </strong>
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div data-testid="command-home" className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
      {prefs.layout.widgets.map((widget) => renderWidget(widget))}
    </div>
  );
};
