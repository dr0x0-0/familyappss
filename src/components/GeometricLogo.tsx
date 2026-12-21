import React, { useId } from 'react';
import { motion } from 'motion/react';

interface GeometricLogoProps {
  size?: number;
  unfolded?: boolean;
  darkSurface?: boolean;
  animateLogo?: boolean;
  label?: string;
  className?: string;
}

/**
 * Refined dual-tone architectural Family Apps "F" crest
 * crafted in luminous Royal Emerald and brushed Warm Gold.
 */
export const GeometricLogo: React.FC<GeometricLogoProps> = ({
  size = 32,
  unfolded = false,
  darkSurface = false,
  animateLogo = false,
  label = 'Family Apps geometric F emblem',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const emeraldGradId = `fa-em-${uid}`;
  const goldGradId = `fa-gd-${uid}`;

  const emeraldStart = darkSurface ? '#34D399' : '#1E7453';
  const emeraldEnd = darkSurface ? '#10B981' : '#14523A';
  const goldStart = darkSurface ? '#F6DC97' : '#DFBC70';
  const goldEnd = darkSurface ? '#D9AE57' : '#BA8E3C';
  const sealStroke = darkSurface ? 'rgba(246, 220, 151, 0.48)' : 'rgba(29, 106, 76, 0.34)';
  const sealBg = darkSurface ? 'rgba(20, 82, 58, 0.28)' : 'rgba(250, 246, 236, 0.9)';

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={label}
      className={className}
      whileHover={animateLogo ? { rotate: [0, -3, 3, 0], scale: 1.05 } : undefined}
      transition={{ duration: 0.45 }}
    >
      <title>{label}</title>
      <defs>
        <linearGradient id={emeraldGradId} x1="14" y1="12" x2="48" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={emeraldStart} />
          <stop offset="100%" stopColor={emeraldEnd} />
        </linearGradient>
        <linearGradient id={goldGradId} x1="18" y1="12" x2="50" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={goldStart} />
          <stop offset="100%" stopColor={goldEnd} />
        </linearGradient>
      </defs>

      {/* Chamfered octagonal crest background & crisp hairline seal */}
      <path
        d="M14 4H50L60 14V50L50 60H14L4 50V14L14 4Z"
        fill={sealBg}
        stroke={sealStroke}
        strokeWidth="1.6"
      />
      <path
        d="M16 8.5H48L55.5 16V48L48 55.5H16L8.5 48V16L16 8.5Z"
        stroke={`url(#${goldGradId})`}
        strokeOpacity="0.45"
        strokeWidth="1"
      />

      {/* Sculptural Emerald Main Stem (chamfered heel + upward poise) */}
      <path
        d="M20 16.5L28.5 14V50L20 47V16.5Z"
        fill={`url(#${emeraldGradId})`}
        style={{
          transform: unfolded ? 'translate(-1.5px, 0px)' : 'translate(0px, 0px)',
          transition: 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />

      {/* Brushed Gold Upper Cantilever Crown */}
      <path
        d="M28.5 14H48L44.5 22.5H28.5V14Z"
        fill={`url(#${goldGradId})`}
        style={{
          transform: unfolded ? 'translate(2px, -1.5px)' : 'translate(0px, 0px)',
          transition: 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />

      {/* Emerald Central Cantilever Crossbar */}
      <path
        d="M28.5 29H42.5L39.5 36.5H28.5V29Z"
        fill={`url(#${emeraldGradId})`}
        style={{
          transform: unfolded ? 'translate(2px, 1px)' : 'translate(0px, 0px)',
          transition: 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />

      {/* Luminous Gold Diamond Keystone Joint */}
      <motion.path
        d="M24.25 11.5L29 16.25L24.25 21L19.5 16.25L24.25 11.5Z"
        fill={`url(#${goldGradId})`}
        animate={animateLogo ? { scale: [1, 1.08, 1] } : undefined}
        transition={animateLogo ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' } : undefined}
        style={{ transformOrigin: '24.25px 16.25px' }}
      />
    </motion.svg>
  );
};
