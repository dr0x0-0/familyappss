import React from 'react';
import {
  Clock,
  Download,
  Package,
  ShieldCheck,
} from 'lucide-react';
import {
  normalizeDownloadButtonSettings,
  type DownloadButtonIcon,
  type DownloadButtonSettings,
  type DownloadButtonSize,
  type Language,
} from '../types/ecosystem';

interface StyledDownloadButtonProps {
  lang: Language;
  settings?: Partial<DownloadButtonSettings> | null;
  label?: string;
  subLabel?: string;
  unlinked?: boolean;
  fullWidth?: boolean;
  sizeOverride?: DownloadButtonSize;
  onClick?: () => void;
  testId?: string;
  className?: string;
}

function getSizeClasses(size: DownloadButtonSize, hasSub: boolean): string {
  switch (size) {
    case 'compact':
      return hasSub ? 'px-4 py-2 text-xs' : 'min-h-[38px] px-4 py-2 text-xs';
    case 'hero':
      return hasSub ? 'px-6 py-3.5 text-sm sm:text-base' : 'min-h-[48px] px-6 py-3 text-sm sm:text-base';
    case 'standard':
    default:
      return hasSub ? 'px-5 py-2.5 text-sm' : 'min-h-[44px] px-5 py-2.5 text-sm';
  }
}

function renderIcon(iconStyle: DownloadButtonIcon, unlinked?: boolean, sizePx = 16) {
  if (unlinked) return <Clock size={sizePx} aria-hidden="true" className="shrink-0" />;
  switch (iconStyle) {
    case 'shield':
      return <ShieldCheck size={sizePx} aria-hidden="true" className="shrink-0" />;
    case 'package':
      return <Package size={sizePx} aria-hidden="true" className="shrink-0" />;
    case 'download':
    default:
      return <Download size={sizePx} aria-hidden="true" className="shrink-0" />;
  }
}

/**
 * Calm, institutional download button without pulse, shimmer, glow, or AI sparkle effects.
 */
export const StyledDownloadButton: React.FC<StyledDownloadButtonProps> = ({
  lang,
  settings,
  label,
  subLabel,
  unlinked = false,
  fullWidth = false,
  sizeOverride,
  onClick,
  testId,
  className = '',
}) => {
  const isAr = lang === 'ar';
  const normalized = normalizeDownloadButtonSettings(settings);
  const size = sizeOverride || normalized.size;

  const mainLabel =
    label ||
    (isAr ? normalized.customTextAr : normalized.customTextEn) ||
    (isAr ? 'تحميل الحزمة الرسمية' : 'Download Official Package');

  const resolvedSub =
    subLabel !== undefined
      ? subLabel
      : isAr
      ? normalized.subLabelAr
      : normalized.subLabelEn;

  const showSub = Boolean(resolvedSub && size !== 'compact');
  const iconPx = size === 'compact' ? 14 : 16;

  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border font-semibold transition-colors cursor-pointer ${
        unlinked
          ? 'border-[var(--fa-border-strong)] bg-[var(--fa-bg-alt)] text-[var(--fa-muted)] hover:text-[var(--fa-text)]'
          : 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)]'
      } ${fullWidth ? 'w-full' : ''} ${getSizeClasses(size, showSub)} ${className}`}
    >
      {renderIcon(normalized.iconStyle, unlinked, iconPx)}
      <span className="flex flex-col items-start text-start leading-tight">
        <span>{mainLabel}</span>
        {showSub && (
          <span className="mt-0.5 text-[11px] font-normal opacity-80">
            {resolvedSub}
          </span>
        )}
      </span>
    </button>
  );
};
