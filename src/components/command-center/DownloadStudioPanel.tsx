import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Gamepad2,
  Lock,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sliders,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_DOWNLOAD_BUTTON_SETTINGS,
  normalizeDownloadButtonSettings,
  type DownloadButtonAnimation,
  type DownloadButtonColor,
  type DownloadButtonIcon,
  type DownloadButtonSettings,
  type DownloadButtonShape,
  type DownloadButtonSize,
  type DownloadScreenLayout,
  type DownloadTimerStyle,
  type Language,
} from '../../types/ecosystem';
import { StyledDownloadButton } from '../StyledDownloadButton';

interface DownloadStudioPanelProps {
  lang: Language;
  settings: DownloadButtonSettings;
  publishing: boolean;
  onChange: (next: DownloadButtonSettings) => void;
  onPublishNow: () => Promise<void>;
}

const BUTTON_SHAPES: Array<{
  id: DownloadButtonShape;
  labelAr: string;
  labelEn: string;
}> = [
  { id: 'solid_classic', labelAr: 'كلاسيكي صلب', labelEn: 'Classic Solid' },
  { id: 'pill_sleek', labelAr: 'كبسولي ناعم', labelEn: 'Sleek Pill' },
  { id: 'outline_glow', labelAr: 'إطاري مضيء', labelEn: 'Glow Outline' },
  { id: 'split_badge', labelAr: 'مقسوم بأيقونة', labelEn: 'Split Badge' },
  { id: 'glass_crystal', labelAr: 'زجاجي شفاف', labelEn: 'Crystal Glass' },
  { id: 'sharp_architect', labelAr: 'هندسي حاد', labelEn: 'Architectural' },
  { id: 'elevated_3d', labelAr: 'بارز ثلاثي الأبعاد', labelEn: '3D Tactile' },
];

const BUTTON_COLORS: Array<{
  id: DownloadButtonColor;
  labelAr: string;
  labelEn: string;
  swatch: string;
}> = [
  { id: 'emerald', labelAr: 'زمردي', labelEn: 'Emerald', swatch: '#059669' },
  { id: 'gold', labelAr: 'ذهبي', labelEn: 'Gold', swatch: '#d97706' },
  { id: 'neon', labelAr: 'سماوي', labelEn: 'Cyan', swatch: '#0891b2' },
  { id: 'indigo', labelAr: 'نيلي', labelEn: 'Indigo', swatch: '#4f46e5' },
  { id: 'rose', labelAr: 'وردي', labelEn: 'Rose', swatch: '#e11d48' },
  { id: 'obsidian', labelAr: 'داكن ملكي', labelEn: 'Obsidian', swatch: '#1c1917' },
];

const BUTTON_ANIMATIONS: Array<{
  id: DownloadButtonAnimation;
  labelAr: string;
  labelEn: string;
}> = [
  { id: 'none', labelAr: 'بدون حركة', labelEn: 'None' },
  { id: 'pulse', labelAr: 'نبض هادئ', labelEn: 'Pulse' },
  { id: 'shimmer', labelAr: 'بريق ضوئي', labelEn: 'Shimmer' },
  { id: 'bounce', labelAr: 'ارتفاع بالمرور', labelEn: 'Hover Lift' },
  { id: 'ripple', labelAr: 'هالة مستمرة', labelEn: 'Halo Ring' },
  { id: 'glow_breath', labelAr: 'تكبير ناعم', labelEn: 'Soft Breath' },
];

const BUTTON_ICONS: Array<{
  id: DownloadButtonIcon;
  labelAr: string;
  labelEn: string;
}> = [
  { id: 'download', labelAr: 'تنزيل', labelEn: 'Download' },
  { id: 'shield', labelAr: 'درع أمان', labelEn: 'Shield' },
  { id: 'rocket', labelAr: 'انطلاق', labelEn: 'Rocket' },
  { id: 'sparkles', labelAr: 'تألق', labelEn: 'Sparkles' },
  { id: 'package', labelAr: 'حزمة', labelEn: 'Package' },
];

const TIMER_STYLES: Array<{
  id: DownloadTimerStyle;
  labelAr: string;
  labelEn: string;
}> = [
  { id: 'ring', labelAr: 'حلقة دائرية', labelEn: 'Circular Ring' },
  { id: 'digital', labelAr: 'عداد رقمي ضخم', labelEn: 'Digital Display' },
  { id: 'bar_minimal', labelAr: 'شريط تقدم', labelEn: 'Progress Bar' },
  { id: 'radial_segments', labelAr: 'قطاعات مضيئة', labelEn: 'Radial Segments' },
];

const SCREEN_LAYOUTS: Array<{
  id: DownloadScreenLayout;
  labelAr: string;
  labelEn: string;
}> = [
  { id: 'split', labelAr: 'عمودان متجاوران', labelEn: 'Split Grid' },
  { id: 'centered', labelAr: 'مركزي تركيزي', labelEn: 'Centered Focus' },
  { id: 'compact', labelAr: 'مضغوط سريع', labelEn: 'Compact Fast' },
];

const QUICK_SECONDS = [0, 5, 10, 15, 30, 45, 60, 90];

export const DownloadStudioPanel: React.FC<DownloadStudioPanelProps> = ({
  lang,
  settings,
  publishing,
  onChange,
  onPublishNow,
}) => {
  const isAr = lang === 'ar';
  const normalized = normalizeDownloadButtonSettings(settings);

  // Live Interactive Simulator State inside Dashboard
  const [simRunning, setSimRunning] = useState(false);
  const [simRemaining, setSimRemaining] = useState<number>(
    normalized.countdownEnabled ? normalized.countdownSeconds : 0
  );

  useEffect(() => {
    setSimRunning(false);
    setSimRemaining(normalized.countdownEnabled ? normalized.countdownSeconds : 0);
  }, [normalized.countdownEnabled, normalized.countdownSeconds]);

  useEffect(() => {
    if (!simRunning) return;
    if (simRemaining <= 0) {
      setSimRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setSimRemaining((prev) => {
        if (prev <= 1) {
          setSimRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [simRemaining, simRunning]);

  const patch = (partial: Partial<DownloadButtonSettings>) => {
    const next = normalizeDownloadButtonSettings({ ...normalized, ...partial });
    try {
      window.localStorage.setItem('fa_download_button_settings', JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
    onChange(next);
  };

  const simTotal = normalized.countdownEnabled ? Math.max(1, normalized.countdownSeconds) : 1;
  const simProgress = normalized.countdownEnabled
    ? Math.min(1, Math.max(0, (simTotal - simRemaining) / simTotal))
    : 1;

  return (
    <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--cmd-border)] pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--cmd-accent)]">
            <Sliders size={14} />
            <span>
              {isAr
                ? 'استوديو زر التحميل وشاشة التحميل المخصصة'
                : 'Download Button & Screen Studio'}
            </span>
          </div>
          <h2 className="font-display text-xl font-semibold">
            {isAr
              ? 'أشكال زر التحميل وتخصيص العداد وشاشة التنزيل'
              : 'Button Shapes, Countdown Timer & Screen Customization'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => patch(DEFAULT_DOWNLOAD_BUTTON_SETTINGS)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>{isAr ? 'استعادة الافتراضي' : 'Reset Defaults'}</span>
          </button>

          <button
            type="button"
            disabled={publishing}
            onClick={() => void onPublishNow()}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-4 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
          >
            <Send size={13} />
            <span>{isAr ? 'نشر على الموقع فوراً' : 'Publish Live Now'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Controls Column */}
        <div className="xl:col-span-7 space-y-6 text-xs">
          {/* 1. Button Shapes (7 distinct shapes) */}
          <div className="space-y-2.5">
            <span className="font-semibold block text-[var(--cmd-text)]">
              {isAr ? '1. شكل زر التحميل (7 أشكال مختلفة):' : '1. Download Button Shape (7 Styles):'}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {BUTTON_SHAPES.map((s) => {
                const active = normalized.shape === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => patch({ shape: s.id })}
                    className={`p-2.5 rounded-xl border text-center font-semibold transition-all cursor-pointer ${
                      active
                        ? 'border-[var(--cmd-primary)] bg-[var(--cmd-bg)] ring-1 ring-[var(--cmd-primary)] text-[var(--cmd-primary)]'
                        : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50 hover:border-[var(--cmd-accent)]'
                    }`}
                  >
                    {isAr ? s.labelAr : s.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Color Theme & Animation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="font-semibold block">
                {isAr ? '2. لون الزر:' : '2. Color Theme:'}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {BUTTON_COLORS.map((col) => (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => patch({ color: col.id })}
                    className={`flex items-center gap-2 p-2 rounded-lg border font-semibold cursor-pointer ${
                      normalized.color === col.id
                        ? 'border-[var(--cmd-primary)] bg-[var(--cmd-bg)] ring-1 ring-[var(--cmd-primary)]'
                        : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full shrink-0 border border-white/25"
                      style={{ backgroundColor: col.swatch }}
                    />
                    <span className="truncate">{isAr ? col.labelAr : col.labelEn}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="font-semibold block">
                {isAr ? '3. الحركة والتفاعل:' : '3. Button Motion:'}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {BUTTON_ANIMATIONS.map((anim) => (
                  <button
                    key={anim.id}
                    type="button"
                    onClick={() => patch({ animation: anim.id })}
                    className={`p-2 rounded-lg border font-semibold cursor-pointer ${
                      normalized.animation === anim.id
                        ? 'border-[var(--cmd-primary)] bg-[var(--cmd-bg)] ring-1 ring-[var(--cmd-primary)]'
                        : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50'
                    }`}
                  >
                    {isAr ? anim.labelAr : anim.labelEn}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Size & Icon */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="font-semibold block">
                {isAr ? '4. حجم الزر:' : '4. Button Size:'}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'compact', ar: 'مضغوط', en: 'Compact' },
                    { id: 'standard', ar: 'قياسي', en: 'Standard' },
                    { id: 'hero', ar: 'عريض بارز', en: 'Hero' },
                  ] as Array<{ id: DownloadButtonSize; ar: string; en: string }>
                ).map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => patch({ size: sz.id })}
                    className={`p-2 rounded-lg border font-semibold cursor-pointer ${
                      normalized.size === sz.id
                        ? 'border-[var(--cmd-primary)] bg-[var(--cmd-bg)] ring-1 ring-[var(--cmd-primary)]'
                        : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50'
                    }`}
                  >
                    {isAr ? sz.ar : sz.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="font-semibold block">
                {isAr ? '5. أيقونة الزر:' : '5. Button Icon:'}
              </span>
              <div className="grid grid-cols-5 gap-1.5">
                {BUTTON_ICONS.map((ic) => (
                  <button
                    key={ic.id}
                    type="button"
                    onClick={() => patch({ iconStyle: ic.id })}
                    className={`p-2 rounded-lg border font-semibold cursor-pointer text-[11px] ${
                      normalized.iconStyle === ic.id
                        ? 'border-[var(--cmd-primary)] bg-[var(--cmd-bg)] ring-1 ring-[var(--cmd-primary)]'
                        : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50'
                    }`}
                  >
                    {isAr ? ic.labelAr : ic.labelEn}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Button Texts & Sub-labels */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/45 p-3.5">
            <label className="space-y-1">
              <span className="font-semibold">{isAr ? 'نص الزر بالعربية' : 'Button Text (Arabic)'}</span>
              <input
                dir="rtl"
                type="text"
                maxLength={80}
                value={normalized.customTextAr}
                onChange={(e) => patch({ customTextAr: e.target.value })}
                className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 py-2"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{isAr ? 'نص الزر بالإنجليزية' : 'Button Text (English)'}</span>
              <input
                dir="ltr"
                type="text"
                maxLength={80}
                value={normalized.customTextEn}
                onChange={(e) => patch({ customTextEn: e.target.value })}
                className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 py-2"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{isAr ? 'نص فرعي أسفل الزر (عربي)' : 'Sub-label (Arabic)'}</span>
              <input
                dir="rtl"
                type="text"
                maxLength={80}
                value={normalized.subLabelAr}
                onChange={(e) => patch({ subLabelAr: e.target.value })}
                placeholder={isAr ? 'مثال: مجاني · فحص آمن' : 'e.g. Verified Release'}
                className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 py-2"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{isAr ? 'نص فرعي أسفل الزر (إنجليزي)' : 'Sub-label (English)'}</span>
              <input
                dir="ltr"
                type="text"
                maxLength={80}
                value={normalized.subLabelEn}
                onChange={(e) => patch({ subLabelEn: e.target.value })}
                placeholder="Verified Release"
                className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 py-2"
              />
            </label>
          </div>

          {/* 5. DOWNLOAD SCREEN & COUNTDOWN CUSTOMIZATION */}
          <div className="space-y-4 rounded-xl border border-[var(--cmd-accent)]/50 bg-[var(--cmd-bg)]/55 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cmd-border)] pb-3">
              <div className="flex items-center gap-2 font-display text-sm font-semibold">
                <Clock size={15} className="text-[var(--cmd-accent)]" />
                <span>
                  {isAr
                    ? '6. تخصيص شاشة التحميل والعداد التنازلي'
                    : '6. Download Screen & Countdown Customizer'}
                </span>
              </div>

              <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={normalized.countdownEnabled}
                  onChange={(e) => patch({ countdownEnabled: e.target.checked })}
                />
                <span>
                  {normalized.countdownEnabled
                    ? isAr
                      ? 'العداد التنازلي مفعّل'
                      : 'Countdown Active'
                    : isAr
                    ? 'تحميل فوري (بدون عداد)'
                    : 'Instant Unlock (No Wait)'}
                </span>
              </label>
            </div>

            {normalized.countdownEnabled && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">
                    {isAr ? 'مدة العداد بالثواني (0 إلى 120 ثانية):' : 'Countdown Duration (0–120s):'}
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      dir="ltr"
                      type="number"
                      min={0}
                      max={120}
                      value={normalized.countdownSeconds}
                      onChange={(e) => patch({ countdownSeconds: Number(e.target.value) })}
                      className="w-20 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5 py-1.5 font-mono text-center font-bold"
                    />
                    <span className="font-mono text-[var(--cmd-muted)]">
                      {isAr ? 'ثانية' : 'sec'}
                    </span>
                  </div>
                </div>

                <input
                  type="range"
                  min={0}
                  max={120}
                  value={normalized.countdownSeconds}
                  onChange={(e) => patch({ countdownSeconds: Number(e.target.value) })}
                  className="w-full accent-[var(--cmd-primary)] cursor-pointer"
                />

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SECONDS.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => patch({ countdownSeconds: sec })}
                      className={`px-2.5 py-1 rounded-lg border font-mono text-[11px] font-semibold cursor-pointer ${
                        normalized.countdownSeconds === sec
                          ? 'border-[var(--cmd-primary)] bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                          : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)]'
                      }`}
                    >
                      {sec === 0 ? (isAr ? '0ث فوري' : '0s Instant') : `${sec}s`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Timer Visual Style & Screen Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="space-y-2">
                <span className="font-semibold block">
                  {isAr ? 'شكل العداد المرئي:' : 'Timer Visual Style:'}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {TIMER_STYLES.map((ts) => (
                    <button
                      key={ts.id}
                      type="button"
                      onClick={() => patch({ timerStyle: ts.id })}
                      className={`p-2 rounded-lg border font-semibold cursor-pointer ${
                        normalized.timerStyle === ts.id
                          ? 'border-[var(--cmd-primary)] bg-[var(--cmd-surface)] ring-1 ring-[var(--cmd-primary)]'
                          : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)]/50'
                      }`}
                    >
                      {isAr ? ts.labelAr : ts.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-semibold block">
                  {isAr ? 'تخطيط شاشة التحميل:' : 'Screen Layout:'}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {SCREEN_LAYOUTS.map((ly) => (
                    <button
                      key={ly.id}
                      type="button"
                      onClick={() => patch({ layoutStyle: ly.id })}
                      className={`p-2 rounded-lg border font-semibold text-[11px] cursor-pointer ${
                        normalized.layoutStyle === ly.id
                          ? 'border-[var(--cmd-primary)] bg-[var(--cmd-surface)] ring-1 ring-[var(--cmd-primary)]'
                          : 'border-[var(--cmd-border)] bg-[var(--cmd-surface)]/50'
                      }`}
                    >
                      {isAr ? ly.labelAr : ly.labelEn}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Behavior Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[var(--cmd-border)]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={normalized.showSecurityStages}
                  onChange={(e) => patch({ showSecurityStages: e.target.checked })}
                />
                <span>{isAr ? 'إظهار مراحل الفحص الأمني' : 'Show Security Stages'}</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={normalized.showHash}
                  onChange={(e) => patch({ showHash: e.target.checked })}
                />
                <span>{isAr ? 'إظهار بصمة SHA-256' : 'Show SHA-256 Checksum'}</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={normalized.showAssuranceCards}
                  onChange={(e) => patch({ showAssuranceCards: e.target.checked })}
                />
                <span>{isAr ? 'إظهار بطاقات الأمان والضمان' : 'Show Assurance Cards'}</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={normalized.showSnakeGame}
                  onChange={(e) => patch({ showSnakeGame: e.target.checked })}
                />
                <span>{isAr ? 'إظهار لعبة الثعبان أثناء الانتظار' : 'Show Snake Game Lounge'}</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer sm:col-span-2">
                <input
                  type="checkbox"
                  checked={normalized.autoStartDownload}
                  onChange={(e) => patch({ autoStartDownload: e.target.checked })}
                />
                <span>
                  {isAr
                    ? 'فتح رابط التحميل تلقائياً بمجرد انتهاء العداد إلى الصفر'
                    : 'Auto-trigger download link immediately when countdown reaches zero'}
                </span>
              </label>
            </div>

            {/* Custom Screen Headings & Ready Text */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--cmd-border)]">
              <label className="space-y-1">
                <span className="font-semibold">{isAr ? 'عنوان شاشة التحميل (عربي)' : 'Screen Title (Arabic)'}</span>
                <input
                  dir="rtl"
                  type="text"
                  maxLength={140}
                  value={normalized.screenTitleAr}
                  onChange={(e) => patch({ screenTitleAr: e.target.value })}
                  className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 py-1.5"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">{isAr ? 'عنوان شاشة التحميل (إنجليزي)' : 'Screen Title (English)'}</span>
                <input
                  dir="ltr"
                  type="text"
                  maxLength={140}
                  value={normalized.screenTitleEn}
                  onChange={(e) => patch({ screenTitleEn: e.target.value })}
                  className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 py-1.5"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">{isAr ? 'رسالة الجاهزية (عربي)' : 'Ready Message (Arabic)'}</span>
                <input
                  dir="rtl"
                  type="text"
                  maxLength={240}
                  value={normalized.readyMessageAr}
                  onChange={(e) => patch({ readyMessageAr: e.target.value })}
                  className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 py-1.5"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">{isAr ? 'رسالة الجاهزية (إنجليزي)' : 'Ready Message (English)'}</span>
                <input
                  dir="ltr"
                  type="text"
                  maxLength={240}
                  value={normalized.readyMessageEn}
                  onChange={(e) => patch({ readyMessageEn: e.target.value })}
                  className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 py-1.5"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Right Live Preview & Simulator Column */}
        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--cmd-border)] pb-3 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-[var(--cmd-accent)]">
                <Sparkles size={14} />
                <span>{isAr ? 'معاينة حية فورية' : 'Live Interactive Preview'}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  const total = normalized.countdownEnabled ? normalized.countdownSeconds : 0;
                  setSimRemaining(total > 0 ? Math.min(total, total) : 0);
                  if (total > 0) setSimRunning(true);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5 py-1 text-[11px] font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
              >
                <Play size={11} />
                <span>{isAr ? 'محاكاة العداد' : 'Simulate Timer'}</span>
              </button>
            </div>

            {/* Live Button Showcase */}
            <div className="rounded-xl border border-dashed border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 flex flex-col items-center justify-center gap-3">
              <span className="text-[11px] text-[var(--cmd-muted)]">
                {isAr ? 'شكل زر التحميل المختار:' : 'Active Download Button Shape:'}
              </span>
              <StyledDownloadButton
                lang={lang}
                settings={normalized}
                fullWidth={normalized.size === 'hero'}
              />
            </div>

            {/* Live Screen Mini-Preview */}
            <div className="rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 space-y-4 text-center">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--cmd-accent)]">
                  <ShieldCheck size={13} />
                  <span>
                    {normalized.countdownEnabled
                      ? `${normalized.countdownSeconds}s`
                      : isAr
                      ? 'فوري'
                      : 'Instant'}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold">
                  {isAr ? normalized.screenTitleAr : normalized.screenTitleEn}
                </h3>
                <p className="text-[11px] text-[var(--cmd-muted)]">
                  {simRemaining > 0
                    ? isAr
                      ? normalized.screenSubtitleAr
                      : normalized.screenSubtitleEn
                    : isAr
                    ? normalized.readyMessageAr
                    : normalized.readyMessageEn}
                </p>
              </div>

              {/* Timer Style Preview */}
              {normalized.timerStyle === 'digital' && (
                <div className="py-3 space-y-2">
                  <div className="font-mono text-4xl font-bold tabular-nums text-[var(--cmd-primary)]">
                    {String(simRemaining).padStart(2, '0')}
                    <span className="text-sm ms-1 opacity-70">s</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--cmd-border)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--cmd-primary)] transition-all duration-300"
                      style={{ width: `${Math.round(simProgress * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              {normalized.timerStyle === 'bar_minimal' && (
                <div className="py-3 space-y-2 text-xs">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span>{Math.round(simProgress * 100)}%</span>
                    <span>{simRemaining}s</span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-[var(--cmd-border)] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[var(--cmd-primary)] to-[var(--cmd-accent)] transition-all duration-300"
                      style={{ width: `${Math.round(simProgress * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              {normalized.timerStyle === 'radial_segments' && (
                <div className="py-2 flex flex-col items-center">
                  <div className="relative h-28 w-28 flex items-center justify-center">
                    <svg viewBox="0 0 100 100" className="h-28 w-28">
                      {Array.from({ length: 16 }).map((_, idx) => {
                        const angle = (idx / 16) * 360 - 90;
                        const active = idx / 16 <= simProgress;
                        return (
                          <line
                            key={idx}
                            x1="50"
                            y1="10"
                            x2="50"
                            y2="18"
                            stroke={active ? 'var(--cmd-primary)' : 'var(--cmd-border)'}
                            strokeWidth="4"
                            strokeLinecap="round"
                            transform={`rotate(${angle} 50 50)`}
                          />
                        );
                      })}
                    </svg>
                    <span className="absolute font-mono text-2xl font-bold tabular-nums">
                      {simRemaining}
                    </span>
                  </div>
                </div>
              )}

              {normalized.timerStyle === 'ring' && (
                <div className="py-2 flex flex-col items-center">
                  <div className="relative h-28 w-28 flex items-center justify-center">
                    <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="var(--cmd-border)"
                        strokeWidth="7"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="var(--cmd-primary)"
                        strokeWidth="7"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 40}
                        strokeDashoffset={2 * Math.PI * 40 * (1 - simProgress)}
                      />
                    </svg>
                    <span className="absolute font-mono text-2xl font-bold tabular-nums">
                      {String(simRemaining).padStart(2, '0')}
                    </span>
                  </div>
                </div>
              )}

              {/* Feature Indicators */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2 border-t border-[var(--cmd-border)] text-[10px] text-[var(--cmd-muted)]">
                <span className="inline-flex items-center gap-1">
                  {simRemaining > 0 ? <Lock size={11} /> : <CheckCircle2 size={11} className="text-emerald-500" />}
                  {simRemaining > 0
                    ? isAr
                      ? 'الزر مقفل'
                      : 'Locked'
                    : isAr
                    ? 'الزر مفتوح'
                    : 'Unlocked'}
                </span>
                {normalized.showSecurityStages && (
                  <span>· {isAr ? 'مراحل الفحص' : 'Stages'}</span>
                )}
                {normalized.showHash && <span>· SHA-256</span>}
                {normalized.showSnakeGame && (
                  <span className="inline-flex items-center gap-1">
                    · <Gamepad2 size={11} /> {isAr ? 'لعبة الثعبان' : 'Snake'}
                  </span>
                )}
                {normalized.autoStartDownload && (
                  <span className="inline-flex items-center gap-1 text-[var(--cmd-accent)]">
                    · <Download size={11} /> {isAr ? 'تلقائي' : 'Auto'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
