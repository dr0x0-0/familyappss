import React from 'react';
import type { ApplicationItem } from '../types/ecosystem';

interface AppIconProps {
  app: Pick<ApplicationItem, 'slug' | 'previewMode' | 'accentTone' | 'name'>;
  size?: number;
  className?: string;
}

export const AppIcon: React.FC<AppIconProps> = ({
  app,
  size = 48,
  className = '',
}) => {
  const slug = app.slug;

  const renderArtwork = () => {
    switch (slug) {
      case 'wird':
        return (
          <>
            <defs>
              <linearGradient id={`wird-bg-${size}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#144532" />
                <stop offset="100%" stopColor="#0B291D" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="15" fill={`url(#wird-bg-${size})`} />
            <rect
              x="7"
              y="7"
              width="50"
              height="50"
              rx="11"
              stroke="#C6A96A"
              strokeOpacity="0.45"
              strokeWidth="1.4"
              fill="none"
            />
            {/* Refined Octagram Arch */}
            <path
              d="M32 13L38.5 19.5L47.5 19.5L47.5 28.5L51 32L47.5 35.5L47.5 44.5L38.5 44.5L32 51L25.5 44.5L16.5 44.5L16.5 35.5L13 32L16.5 28.5L16.5 19.5L25.5 19.5Z"
              stroke="#F7F3E9"
              strokeOpacity="0.3"
              strokeWidth="1.2"
              fill="#195940"
            />
            {/* Serene Crescent & Morning Star */}
            <path
              d="M35.5 21.5C29.4 22.1 24.8 27.3 25.4 33.4C26 39.2 31.1 43.4 36.9 42.8C32.5 41.7 29.7 37.5 30.2 32.8C30.7 28.1 33.4 24.2 37.8 22.3C37 21.9 36.3 21.6 35.5 21.5Z"
              fill="#F7F3E9"
            />
            <circle cx="40" cy="27.5" r="2.6" fill="#C6A96A" />
          </>
        );

      case 'motivation-dose':
        return (
          <>
            <defs>
              <linearGradient id={`mot-bg-${size}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FBF6EA" />
                <stop offset="100%" stopColor="#EFE2C5" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="15" fill={`url(#mot-bg-${size})`} />
            <rect
              x="5"
              y="5"
              width="54"
              height="54"
              rx="12"
              stroke="#C6A96A"
              strokeOpacity="0.55"
              strokeWidth="1.4"
              fill="none"
            />
            {/* Warm Sunrise Arc */}
            <path d="M16 42H48" stroke="#174D38" strokeWidth="2.2" strokeLinecap="round" />
            <path
              d="M21 42C21 34.5 25.8 29.5 32 29.5C38.2 29.5 43 34.5 43 42"
              fill="#C6A96A"
            />
            {/* Radiating Ray Sparks */}
            <path
              d="M32 15V22M20.5 20.5L24.5 24.5M43.5 20.5L39.5 24.5M14.5 31H20M44 31H49.5"
              stroke="#174D38"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </>
        );

      case 'my-stories':
        return (
          <>
            <defs>
              <linearGradient id={`stories-bg-${size}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#166047" />
                <stop offset="100%" stopColor="#0D3C2B" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="15" fill={`url(#stories-bg-${size})`} />
            {/* Segmented Story Status Ring */}
            <circle
              cx="32"
              cy="32"
              r="18"
              stroke="#C6A96A"
              strokeWidth="2.8"
              strokeDasharray="24 5 18 5 26 5"
              strokeLinecap="round"
              fill="none"
            />
            {/* Inner Framed Card + Save Arrow */}
            <rect x="21" y="21" width="22" height="22" rx="6" fill="#F7F3E9" />
            <path
              d="M32 26V36M32 36L27.8 31.8M32 36L36.2 31.8"
              stroke="#166047"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        );

      case 'letter-challenge':
        return (
          <>
            <defs>
              <linearGradient id={`letter-bg-${size}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#184C39" />
                <stop offset="100%" stopColor="#102C22" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="15" fill={`url(#letter-bg-${size})`} />
            {/* Interlocking Word Tiles */}
            <rect
              x="13"
              y="15"
              width="21"
              height="21"
              rx="5"
              fill="#F7F3E9"
              stroke="#C6A96A"
              strokeWidth="1.5"
            />
            <rect
              x="30"
              y="28"
              width="21"
              height="21"
              rx="5"
              fill="#C6A96A"
              stroke="#F7F3E9"
              strokeWidth="1.5"
            />
            <text
              x="23.5"
              y="30"
              textAnchor="middle"
              fill="#184C39"
              fontSize="13"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              A
            </text>
            <text
              x="40.5"
              y="43"
              textAnchor="middle"
              fill="#102C22"
              fontSize="13"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              ق
            </text>
          </>
        );

      case 'flash':
        return (
          <>
            <defs>
              <linearGradient id={`flash-bg-${size}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1E352D" />
                <stop offset="100%" stopColor="#111F1A" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="15" fill={`url(#flash-bg-${size})`} />
            {/* Clean Segmented Storage Gauge Arc */}
            <circle
              cx="32"
              cy="32"
              r="19"
              stroke="#F7F3E9"
              strokeOpacity="0.18"
              strokeWidth="4"
              fill="none"
            />
            <path
              d="M32 13A19 19 0 0 1 51 32"
              stroke="#C6A96A"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M17 44A19 19 0 0 1 17 20"
              stroke="#3DA87D"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Crisp Lightning Bolt */}
            <path
              d="M34 19L24.5 33.5H31.5L29.5 45L39.5 30H32.5L34 19Z"
              fill="#F7F3E9"
            />
          </>
        );

      case 'family-app':
        return (
          <>
            <defs>
              <linearGradient id={`fam-bg-${size}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#174D38" />
                <stop offset="100%" stopColor="#0E3425" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="15" fill={`url(#fam-bg-${size})`} />
            {/* Sheltered Archway */}
            <path
              d="M15 30L32 16L49 30V47C49 48.7 47.7 50 46 50H18C16.3 50 15 48.7 15 47V30Z"
              fill="#F7F3E9"
              fillOpacity="0.14"
              stroke="#C6A96A"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Three Connected Family Nodes */}
            <circle cx="32" cy="29" r="4" fill="#C6A96A" />
            <circle cx="23.5" cy="37" r="3.4" fill="#F7F3E9" />
            <circle cx="40.5" cy="37" r="3.4" fill="#F7F3E9" />
            <path
              d="M21 44C23.2 40.5 28.5 39 32 39C35.5 39 40.8 40.5 43 44"
              stroke="#F7F3E9"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
            />
          </>
        );

      case 'tabeeri':
        return (
          <>
            <defs>
              <linearGradient id={`tab-bg-${size}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#26493B" />
                <stop offset="100%" stopColor="#162D24" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="15" fill={`url(#tab-bg-${size})`} />
            {/* Ruled Ivory Page */}
            <rect x="14" y="14" width="36" height="36" rx="8" fill="#F7F3E9" />
            <line x1="21" y1="24" x2="42" y2="24" stroke="#26493B" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
            <line x1="21" y1="32" x2="35" y2="32" stroke="#26493B" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
            <line x1="21" y1="40" x2="39" y2="40" stroke="#C6A96A" strokeWidth="2.4" strokeLinecap="round" />
            {/* Calligraphic Fountain Nib */}
            <path
              d="M44 17L47 20L36.5 34.5L32.5 35.5L33.5 31.5L44 17Z"
              fill="#174D38"
              stroke="#C6A96A"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </>
        );

      case 'darna-ai':
        return (
          <>
            <defs>
              <linearGradient id={`darna-bg-${size}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#12382A" />
                <stop offset="100%" stopColor="#091E16" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="15" fill={`url(#darna-bg-${size})`} />
            {/* Educational Hexagon Orbit */}
            <polygon
              points="32,12 49,22 49,42 32,52 15,42 15,22"
              stroke="#C6A96A"
              strokeOpacity="0.6"
              strokeWidth="1.6"
              fill="#194B38"
            />
            {/* Knowledge Four-Point Spark */}
            <path
              d="M32 19L35.2 28.8L45 32L35.2 35.2L32 45L28.8 35.2L19 32L28.8 28.8Z"
              fill="#F7F3E9"
            />
            <circle cx="32" cy="32" r="3.4" fill="#C6A96A" />
          </>
        );

      case 'modern-calculator':
        return (
          <>
            <defs>
              <linearGradient id={`calc-bg-${size}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#134E4A" />
                <stop offset="100%" stopColor="#0B2E2B" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="15" fill={`url(#calc-bg-${size})`} />
            <rect
              x="12"
              y="10"
              width="40"
              height="44"
              rx="8"
              stroke="#C6A96A"
              strokeOpacity="0.65"
              strokeWidth="1.5"
              fill="#0E3B37"
            />
            {/* Display Screen */}
            <rect x="17" y="15" width="30" height="10" rx="3" fill="#F7F3E9" />
            <line
              x1="31"
              y1="20"
              x2="42"
              y2="20"
              stroke="#134E4A"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Crisp Keypad Tiles */}
            <rect x="17" y="29" width="8" height="6" rx="1.8" fill="#F7F3E9" fillOpacity="0.9" />
            <rect x="28" y="29" width="8" height="6" rx="1.8" fill="#F7F3E9" fillOpacity="0.9" />
            <rect x="39" y="29" width="8" height="6" rx="1.8" fill="#C6A96A" />
            <rect x="17" y="38" width="8" height="6" rx="1.8" fill="#F7F3E9" fillOpacity="0.9" />
            <rect x="28" y="38" width="8" height="6" rx="1.8" fill="#F7F3E9" fillOpacity="0.9" />
            <rect x="39" y="38" width="8" height="12" rx="1.8" fill="#C6A96A" />
            <rect x="17" y="47" width="19" height="3.5" rx="1.5" fill="#F7F3E9" fillOpacity="0.65" />
          </>
        );

      default:
        return (
          <>
            <rect width="64" height="64" rx="15" fill="#174D38" />
            <rect
              x="14"
              y="14"
              width="36"
              height="36"
              rx="8"
              stroke="#C6A96A"
              strokeWidth="2"
              fill="none"
            />
            <circle cx="32" cy="32" r="7" fill="#F7F3E9" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label={app.name.en}
      className={`shrink-0 shadow-sm ${className}`}
    >
      {renderArtwork()}
    </svg>
  );
};
