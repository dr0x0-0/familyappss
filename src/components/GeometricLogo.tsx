import React from 'react';
import { motion } from 'motion/react';

export const BRAND_LOGO_ICON_SRC = '/assets/brand/family-apps-icon.webp';
export const BRAND_LOGO_WORDMARK_SRC = '/assets/brand/family-apps-wordmark.webp';

interface GeometricLogoProps {
  size?: number;
  variant?: 'icon' | 'wordmark';
  unfolded?: boolean;
  darkSurface?: boolean;
  animateLogo?: boolean;
  label?: string;
  className?: string;
}

/**
 * Official Family Apps brand emblem rendered from crisp cropped master assets:
 * - `icon`: standalone emerald leaf "F" crest for headers, navbars, favicons, and compact spots.
 * - `wordmark`: full "Family Apps · منظومة العائلة" emblem for platform, ecosystem, and showcase hubs.
 */
export const GeometricLogo: React.FC<GeometricLogoProps> = ({
  size = 32,
  variant = 'icon',
  unfolded = false,
  darkSurface = false,
  animateLogo = false,
  label = 'Family Apps',
  className = '',
}) => {
  const isWordmark = variant === 'wordmark';
  const src = isWordmark ? BRAND_LOGO_WORDMARK_SRC : BRAND_LOGO_ICON_SRC;
  const radiusClass = isWordmark ? 'rounded-[18%]' : 'rounded-[22%]';
  const borderClass = darkSurface
    ? 'border border-[#D4B475]/40 shadow-[0_10px_28px_-10px_rgba(0,0,0,0.55)]'
    : 'border border-[#144D36]/16 shadow-[0_8px_20px_-8px_rgba(20,77,54,0.28)]';

  return (
    <motion.span
      className={`inline-flex shrink-0 overflow-hidden bg-[#F5FBF7] ${radiusClass} ${borderClass} ${className}`}
      style={{ width: size, height: size }}
      animate={
        unfolded
          ? { scale: 1.06 }
          : undefined
      }
      whileHover={
        animateLogo
          ? { scale: 1.05, y: -1 }
          : undefined
      }
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
    >
      <img
        src={src}
        alt={label}
        width={size}
        height={size}
        loading={size >= 96 ? 'lazy' : 'eager'}
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover select-none"
      />
    </motion.span>
  );
};
