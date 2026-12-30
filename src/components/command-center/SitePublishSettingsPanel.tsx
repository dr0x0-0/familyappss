import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Globe,
  Megaphone,
  Palette,
  RefreshCw,
  Send,
  Settings2,
} from 'lucide-react';
import type { DownloadButtonSettings, Language } from '../../types/ecosystem';
import type { SavedStudioProfile, ThemePaletteTokens } from '../../types/studio';
import type {
  CommandTabId,
  DeveloperPreferencesDoc,
  WelcomeCadence,
} from '../../types/commandCenter';
import type { getOwnerCopy } from '../../data/ownerTranslations';
import { FIREBASE_RUNTIME_META } from '../../firebase';
import { DownloadStudioPanel } from './DownloadStudioPanel';
import { WirdUpdateSettingsPanel } from './WirdUpdateSettingsPanel';

interface SitePublishSettingsPanelProps {
  lang: Language;
  ownerUid: string;
  copy: ReturnType<typeof getOwnerCopy>['console'];
  prefs: DeveloperPreferencesDoc;
  onUpdatePrefs: (next: DeveloperPreferencesDoc) => void;
  defaultDarkMode: boolean;
  setDefaultDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
  dayPalette: ThemePaletteTokens;
  nightPalette: ThemePaletteTokens;
  cloudProfiles: SavedStudioProfile[];
  onApplyCloudProfile: (profile: SavedStudioProfile) => void;
  btnSettings: DownloadButtonSettings;
  onChangeBtnSettings: (updated: DownloadButtonSettings) => void;
  publishing: boolean;
  onPublishGlobalConfig: () => Promise<void>;
  announcementEnabled: boolean;
  setAnnouncementEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  announcementEn: string;
  setAnnouncementEn: React.Dispatch<React.SetStateAction<string>>;
  announcementAr: string;
  setAnnouncementAr: React.Dispatch<React.SetStateAction<string>>;
  sponsorshipEnabled: boolean;
  setSponsorshipEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  sponsorshipPartnerName: string;
  setSponsorshipPartnerName: React.Dispatch<React.SetStateAction<string>>;
  sponsorshipPartnerUrl: string;
  setSponsorshipPartnerUrl: React.Dispatch<React.SetStateAction<string>>;
  sponsorshipLabelEn: string;
  setSponsorshipLabelEn: React.Dispatch<React.SetStateAction<string>>;
  sponsorshipLabelAr: string;
  setSponsorshipLabelAr: React.Dispatch<React.SetStateAction<string>>;
  privateUrl: string;
  copiedLink: boolean;
  onCopyPrivateUrl: () => Promise<void>;
  markConfigDirty: () => void;
  onSelectTab: (tab: CommandTabId) => void;
  onRecordWirdUpdate: (versionName: string) => void;
}

type SettingsSectionTab = 'site_publish' | 'downloads_wird' | 'workspace';

export const SitePublishSettingsPanel: React.FC<SitePublishSettingsPanelProps> = ({
  lang,
  ownerUid,
  copy,
  prefs,
  onUpdatePrefs,
  defaultDarkMode,
  setDefaultDarkMode,
  dayPalette,
  nightPalette,
  cloudProfiles,
  onApplyCloudProfile,
  btnSettings,
  onChangeBtnSettings,
  publishing,
  onPublishGlobalConfig,
  announcementEnabled,
  setAnnouncementEnabled,
  announcementEn,
  setAnnouncementEn,
  announcementAr,
  setAnnouncementAr,
  sponsorshipEnabled,
  setSponsorshipEnabled,
  sponsorshipPartnerName,
  setSponsorshipPartnerName,
  sponsorshipPartnerUrl,
  setSponsorshipPartnerUrl,
  sponsorshipLabelEn,
  setSponsorshipLabelEn,
  sponsorshipLabelAr,
  setSponsorshipLabelAr,
  privateUrl,
  copiedLink,
  onCopyPrivateUrl,
  markConfigDirty,
  onSelectTab,
  onRecordWirdUpdate,
}) => {
  const isAr = lang === 'ar';
  const [section, setSection] = useState<SettingsSectionTab>('site_publish');

  return (
    <div data-testid="site-publish-settings-panel" className="space-y-6">
      {/* Header + Primary Publish CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
        <div className="space-y-1">
          <h1 className="font-display text-xl sm:text-2xl font-semibold">
            {copy.settings.heading}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
            {copy.settings.subtitle}
          </p>
        </div>
        <button
          type="button"
          disabled={publishing}
          onClick={() => void onPublishGlobalConfig()}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--cmd-primary)] px-5 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer disabled:opacity-50"
        >
          <Send size={14} />
          <span>{publishing ? copy.publishing : copy.settings.saveSettingsBtn}</span>
        </button>
      </div>

      {/* Organized Sub-Sections Switcher */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--cmd-border)] pb-3 text-xs">
        {(
          [
            {
              id: 'site_publish' as SettingsSectionTab,
              label: isAr ? 'المظهر العام والإعلان والرعاية' : 'Site Theme, Announcement & Sponsor',
              Icon: Globe,
            },
            {
              id: 'downloads_wird' as SettingsSectionTab,
              label: isAr ? 'استوديو التحميل وإصدارات وِرد' : 'Download Studio & WIRD Releases',
              Icon: Download,
            },
            {
              id: 'workspace' as SettingsSectionTab,
              label: isAr ? 'تفضيلات اللوحة والرابط الخاص' : 'Workspace Experience & Portal URL',
              Icon: Settings2,
            },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 font-semibold cursor-pointer ${
              section === id
                ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                : 'border border-[var(--cmd-border)] bg-[var(--cmd-surface)] hover:border-[var(--cmd-accent)]'
            }`}
          >
            <Icon size={14} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* SECTION 1: SITE THEME, ANNOUNCEMENTS & SPONSORSHIP */}
      {section === 'site_publish' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
              <h2 className="font-display text-base font-semibold">{copy.design.heading}</h2>
              <div className="flex flex-wrap items-center gap-3">
                <span
                  title="Day Background"
                  className="h-8 w-8 rounded-lg border border-black/15"
                  style={{ backgroundColor: dayPalette.bg }}
                />
                <span
                  title="Day Primary"
                  className="h-8 w-8 rounded-lg border border-black/15"
                  style={{ backgroundColor: dayPalette.primary }}
                />
                <span
                  title="Accent"
                  className="h-8 w-8 rounded-lg border border-black/15"
                  style={{ backgroundColor: dayPalette.accent }}
                />
                <span
                  title="Night Background"
                  className="h-8 w-8 rounded-lg border border-white/15"
                  style={{ backgroundColor: nightPalette.bg }}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    markConfigDirty();
                    setDefaultDarkMode(false);
                  }}
                  className={`min-h-[36px] rounded-lg border font-semibold cursor-pointer ${
                    !defaultDarkMode
                      ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                      : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]'
                  }`}
                >
                  {copy.design.dayDefault}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    markConfigDirty();
                    setDefaultDarkMode(true);
                  }}
                  className={`min-h-[36px] rounded-lg border font-semibold cursor-pointer ${
                    defaultDarkMode
                      ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                      : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]'
                  }`}
                >
                  {copy.design.nightDefault}
                </button>
              </div>

              <button
                type="button"
                onClick={() => onSelectTab('color_lab')}
                className="w-full flex min-h-[38px] items-center justify-center gap-2 rounded-lg bg-[var(--cmd-accent)] text-[#0B1612] px-4 text-xs font-semibold cursor-pointer"
              >
                <Palette size={14} />
                <span>{copy.design.openStudioBtn}</span>
              </button>
            </div>

            <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3">
              <h2 className="font-display text-base font-semibold">
                {copy.design.savedProfilesTitle}
              </h2>
              {cloudProfiles.length === 0 ? (
                <p className="text-xs text-[var(--cmd-muted)]">{copy.design.noCloudProfiles}</p>
              ) : (
                <ul className="space-y-2">
                  {cloudProfiles.map((prof) => (
                    <li
                      key={prof.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-5 w-5 rounded border border-black/15 shrink-0"
                          style={{ backgroundColor: prof.palette.primary }}
                        />
                        <span className="truncate font-semibold">{prof.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onApplyCloudProfile(prof)}
                        className="rounded-lg bg-[var(--cmd-primary)] px-3 py-1 text-[11px] font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
                      >
                        {copy.design.applyBtn}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3">
              <h2 className="font-display text-base font-semibold">
                {copy.settings.announcementHeading}
              </h2>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={announcementEnabled}
                  onChange={(e) => {
                    markConfigDirty();
                    setAnnouncementEnabled(e.target.checked);
                  }}
                />
                <span className="font-medium">{copy.settings.announcementEnable}</span>
              </label>
              <input
                dir="ltr"
                type="text"
                maxLength={180}
                value={announcementEn}
                onChange={(e) => {
                  markConfigDirty();
                  setAnnouncementEn(e.target.value);
                }}
                placeholder={copy.settings.announcementEn}
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
              <input
                dir="rtl"
                type="text"
                maxLength={180}
                value={announcementAr}
                onChange={(e) => {
                  markConfigDirty();
                  setAnnouncementAr(e.target.value);
                }}
                placeholder={copy.settings.announcementAr}
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </div>

            <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold">
                  {copy.settings.sponsorshipHeading}
                </h2>
                <button
                  type="button"
                  onClick={() => onSelectTab('ads')}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
                >
                  <Megaphone size={12} />
                  <span>{isAr ? 'شبكة Adsterra' : 'Ad Network'}</span>
                </button>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sponsorshipEnabled}
                  onChange={(e) => {
                    markConfigDirty();
                    setSponsorshipEnabled(e.target.checked);
                  }}
                />
                <span className="font-medium">{copy.settings.sponsorshipEnable}</span>
              </label>
              <input
                type="text"
                maxLength={80}
                value={sponsorshipPartnerName}
                onChange={(e) => {
                  markConfigDirty();
                  setSponsorshipPartnerName(e.target.value);
                }}
                placeholder={copy.settings.sponsorshipPartnerName}
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
              <input
                dir="ltr"
                type="url"
                maxLength={300}
                value={sponsorshipPartnerUrl}
                onChange={(e) => {
                  markConfigDirty();
                  setSponsorshipPartnerUrl(e.target.value);
                }}
                placeholder={copy.settings.sponsorshipPartnerUrl}
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  dir="ltr"
                  type="text"
                  maxLength={120}
                  value={sponsorshipLabelEn}
                  onChange={(e) => {
                    markConfigDirty();
                    setSponsorshipLabelEn(e.target.value);
                  }}
                  placeholder={copy.settings.sponsorshipLabelEn}
                  className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                />
                <input
                  dir="rtl"
                  type="text"
                  maxLength={120}
                  value={sponsorshipLabelAr}
                  onChange={(e) => {
                    markConfigDirty();
                    setSponsorshipLabelAr(e.target.value);
                  }}
                  placeholder={copy.settings.sponsorshipLabelAr}
                  className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: DOWNLOAD BUTTON STUDIO & WIRD RELEASES */}
      {section === 'downloads_wird' && (
        <div className="space-y-5">
          <DownloadStudioPanel
            lang={lang}
            settings={btnSettings}
            publishing={publishing}
            onChange={onChangeBtnSettings}
            onPublishNow={onPublishGlobalConfig}
          />
          <WirdUpdateSettingsPanel
            lang={lang}
            ownerUid={ownerUid}
            onSaved={(manifest) => onRecordWirdUpdate(manifest.versionName)}
          />
        </div>
      )}

      {/* SECTION 3: WORKSPACE EXPERIENCE & PORTAL URL */}
      {section === 'workspace' && (
        <div className="space-y-5 text-xs">
          <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
            <h2 className="font-display text-base font-semibold">
              {isAr ? 'تفضيلات لوحة المطور والترحيب' : 'Command Center Session Preferences'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {(
                [
                  { id: 'disabled', en: 'Direct Entry (No Overlay)', ar: 'دخول مباشر بدون نافذة' },
                  { id: 'once_per_day', en: 'Once Per Day', ar: 'مرة واحدة يومياً' },
                  { id: 'first_login', en: 'First Login in Session', ar: 'أول دخول بالجلسة' },
                  { id: 'every_entry', en: 'Every Dashboard Entry', ar: 'عند كل دخول' },
                ] as Array<{ id: WelcomeCadence; en: string; ar: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onUpdatePrefs({
                      ...prefs,
                      welcome: { ...prefs.welcome, cadence: opt.id },
                    })
                  }
                  className={`min-h-[38px] rounded-lg border px-3 font-semibold cursor-pointer ${
                    prefs.welcome.cadence === opt.id
                      ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                      : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]'
                  }`}
                >
                  {isAr ? opt.ar : opt.en}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={prefs.welcome.showExitSummary}
                  onChange={(e) =>
                    onUpdatePrefs({
                      ...prefs,
                      welcome: { ...prefs.welcome, showExitSummary: e.target.checked },
                    })
                  }
                />
                <span>{isAr ? 'عرض ملخص الجلسة عند المغادرة' : 'Show Session Summary on Exit'}</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={prefs.identity.showIdentityCard}
                  onChange={(e) =>
                    onUpdatePrefs({
                      ...prefs,
                      identity: { ...prefs.identity, showIdentityCard: e.target.checked },
                    })
                  }
                />
                <span>{isAr ? 'إظهار بطاقة هوية المطور' : 'Show Developer Identity Card'}</span>
              </label>
            </div>
          </div>

          <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3">
            <span className="block font-semibold">{copy.settings.privateLinkLabel}</span>
            <div className="flex flex-wrap gap-2">
              <input
                dir="ltr"
                type="text"
                readOnly
                value={privateUrl}
                className="min-h-[38px] flex-1 min-w-[220px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
              />
              <button
                type="button"
                onClick={() => void onCopyPrivateUrl()}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[var(--cmd-primary)] px-4 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
              >
                {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedLink ? copy.settings.copied : copy.settings.copyLinkBtn}</span>
              </button>
            </div>
            <p className="text-[var(--cmd-muted)]">{copy.settings.shortcutTip}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
            <div className="text-[var(--cmd-muted)] space-y-0.5">
              <span className="block font-semibold text-[var(--cmd-text)]">
                {copy.settings.runtimeInfoHeading}
              </span>
              <span dir="ltr" className="block font-mono">
                {FIREBASE_RUNTIME_META.projectId} · {FIREBASE_RUNTIME_META.databaseId}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('toolbox')}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3.5 font-semibold cursor-pointer hover:border-[var(--cmd-accent)]"
            >
              <RefreshCw size={13} />
              <span>{isAr ? 'فتح صندوق الأدوات' : 'Open Toolbox'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
