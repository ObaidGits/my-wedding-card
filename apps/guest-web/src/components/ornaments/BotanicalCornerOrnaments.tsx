import React from 'react';

interface CornerProps {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  size?: number;
  goldColor?: string;
  leafColor?: string;
  blossomColor?: string;
  className?: string;
}

/**
 * Handcrafted Botanical Heirloom Corner Ornament
 * Features intertwining olive and sage branches, delicate peach flowers,
 * and antique gold filigree flourishes reflecting royal wedding stationery.
 */
export const BotanicalCorner: React.FC<CornerProps> = ({
  position,
  size = 72,
  goldColor = '#C6A15B',
  leafColor = '#6A7D63', // Muted olive & sage
  blossomColor = '#C79B79', // Vintage botanical peach
  className = '',
}) => {
  const transform = {
    'top-left': 'none',
    'top-right': 'scale(-1, 1)',
    'bottom-left': 'scale(1, -1)',
    'bottom-right': 'scale(-1, -1)',
  }[position];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ transform, display: 'block' }}
      className={`botanical-corner botanical-corner-${position} ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`goldCornerGrad-${position}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DFBF7A" />
          <stop offset="50%" stopColor={goldColor} />
          <stop offset="100%" stopColor="#96722C" />
        </linearGradient>
      </defs>

      {/* Primary Gold Filigree Border Lines */}
      <path
        d="M 6 6 L 85 6 C 70 6, 60 16, 60 30 C 60 48, 48 60, 30 60 C 16 60, 6 70, 6 85 L 6 6 Z"
        stroke={`url(#goldCornerGrad-${position})`}
        strokeWidth="1.2"
        fill="none"
        opacity="0.7"
      />
      <path
        d="M 12 12 L 65 12 C 55 12, 48 18, 48 28 C 48 40, 40 48, 28 48 C 18 48, 12 55, 12 65 L 12 12 Z"
        stroke={`url(#goldCornerGrad-${position})`}
        strokeWidth="0.7"
        strokeDasharray="2 2"
        fill="none"
        opacity="0.45"
      />

      {/* Main Organic Stem Curved outwards */}
      <path
        d="M 8 8 Q 28 22 45 45 Q 68 70 88 88"
        stroke={goldColor}
        strokeWidth="0.9"
        fill="none"
        opacity="0.5"
      />

      {/* Botanical Olive / Sage Leaves */}
      {/* Leaf 1 */}
      <path
        d="M 22 14 C 28 8, 36 10, 40 16 C 35 22, 26 20, 22 14 Z"
        fill={leafColor}
        opacity="0.8"
      />
      <path d="M 22 14 Q 31 15 40 16" stroke="#485942" strokeWidth="0.5" opacity="0.6" />

      {/* Leaf 2 */}
      <path
        d="M 14 22 C 8 28, 10 36, 16 40 C 22 35, 20 26, 14 22 Z"
        fill={leafColor}
        opacity="0.8"
      />
      <path d="M 14 22 Q 15 31 16 40" stroke="#485942" strokeWidth="0.5" opacity="0.6" />

      {/* Leaf 3 */}
      <path
        d="M 42 22 C 50 18, 58 24, 56 32 C 48 32, 44 26, 42 22 Z"
        fill={leafColor}
        opacity="0.75"
      />

      {/* Leaf 4 */}
      <path
        d="M 22 42 C 18 50, 24 58, 32 56 C 32 48, 26 44, 22 42 Z"
        fill={leafColor}
        opacity="0.75"
      />

      {/* Leaf 5 - delicate outer leaf */}
      <path
        d="M 62 10 C 72 8, 76 16, 72 22 C 64 20, 62 14, 62 10 Z"
        fill={leafColor}
        opacity="0.7"
      />

      {/* Leaf 6 - delicate outer leaf */}
      <path
        d="M 10 62 C 8 72, 16 76, 22 72 C 20 64, 14 62, 10 62 Z"
        fill={leafColor}
        opacity="0.7"
      />

      {/* Botanical Peach Blossoms */}
      {/* Blossom 1 - Corner apex flower */}
      <g transform="translate(30, 30)">
        {/* 5 Petals */}
        <circle cx="0" cy="-6" r="4" fill={blossomColor} opacity="0.85" />
        <circle cx="5.7" cy="-1.8" r="4" fill={blossomColor} opacity="0.85" />
        <circle cx="3.5" cy="5" r="4" fill={blossomColor} opacity="0.85" />
        <circle cx="-3.5" cy="5" r="4" fill={blossomColor} opacity="0.85" />
        <circle cx="-5.7" cy="-1.8" r="4" fill={blossomColor} opacity="0.85" />
        {/* Center gold pistil */}
        <circle cx="0" cy="0" r="3" fill="#DFBF7A" />
        <circle cx="0" cy="0" r="1.5" fill="#8C6D33" />
      </g>

      {/* Blossom 2 - Smaller bud along top branch */}
      <g transform="translate(56, 18)">
        <circle cx="0" cy="-3.5" r="2.8" fill={blossomColor} opacity="0.8" />
        <circle cx="3.3" cy="1.2" r="2.8" fill={blossomColor} opacity="0.8" />
        <circle cx="-3.3" cy="1.2" r="2.8" fill={blossomColor} opacity="0.8" />
        <circle cx="0" cy="0" r="1.8" fill="#DFBF7A" />
      </g>

      {/* Blossom 3 - Smaller bud along left branch */}
      <g transform="translate(18, 56)">
        <circle cx="-3.5" cy="0" r="2.8" fill={blossomColor} opacity="0.8" />
        <circle cx="1.2" cy="3.3" r="2.8" fill={blossomColor} opacity="0.8" />
        <circle cx="1.2" cy="-3.3" r="2.8" fill={blossomColor} opacity="0.8" />
        <circle cx="0" cy="0" r="1.8" fill="#DFBF7A" />
      </g>

      {/* Delicate Gold Stamen & Berries */}
      <circle cx="78" cy="8" r="2.2" fill={goldColor} />
      <circle cx="8" cy="78" r="2.2" fill={goldColor} />
      <circle cx="48" cy="48" r="1.8" fill={goldColor} opacity="0.9" />
      <circle cx="68" cy="28" r="1.6" fill={goldColor} opacity="0.8" />
      <circle cx="28" cy="68" r="1.6" fill={goldColor} opacity="0.8" />
    </svg>
  );
};
