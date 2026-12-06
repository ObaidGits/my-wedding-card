import React from 'react';

interface OrnateDividerProps {
  width?: number | string;
  color?: string;
  className?: string;
}

/**
 * Symmetrical Islamic Arabesque Ornamental Divider
 * Used to separate editorial sections within the wedding invitation.
 */
export const OrnateArabesqueDivider: React.FC<OrnateDividerProps> = ({
  width = '100%',
  color = '#C6A15B',
  className = '',
}) => {
  return (
    <div
      className={`ornate-divider-container ${className}`}
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        maxWidth: '340px',
        margin: 'clamp(1px, 0.35cqh, 5px) auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 320 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: '22px', display: 'block' }}
      >
        <defs>
          <linearGradient id="dividerGold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="25%" stopColor={color} stopOpacity="0.7" />
            <stop offset="50%" stopColor="#DFBF7A" />
            <stop offset="75%" stopColor={color} stopOpacity="0.7" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>

        {/* Left Tapered Line & Scroll */}
        <path d="M 10 14 L 115 14" stroke="url(#dividerGold)" strokeWidth="0.8" />
        <path
          d="M 115 14 Q 130 14 138 9 Q 146 4 152 13"
          stroke={color}
          strokeWidth="1.1"
          fill="none"
        />
        <circle cx="126" cy="14" r="1.8" fill={color} opacity="0.8" />

        {/* Center Floral Palmette / Lotus Emblem */}
        <g transform="translate(160, 14)">
          {/* Central Diamond */}
          <path d="M 0 -8 L 5 0 L 0 8 L -5 0 Z" fill={color} />
          <circle cx="0" cy="0" r="1.5" fill="#FFFDF0" />

          {/* Flanking Petals */}
          <path d="M 0 -11 C -4 -5, -4 0, 0 3 C 4 0, 4 -5, 0 -11 Z" fill={color} opacity="0.7" />
          <path d="M 0 11 C -4 5, -4 0, 0 -3 C 4 0, 4 5, 0 11 Z" fill={color} opacity="0.7" />

          {/* Side Beads */}
          <circle cx="-10" cy="0" r="1.6" fill={color} opacity="0.85" />
          <circle cx="10" cy="0" r="1.6" fill={color} opacity="0.85" />
        </g>

        {/* Right Tapered Line & Scroll */}
        <path
          d="M 168 13 Q 174 4 182 9 Q 190 14 205 14"
          stroke={color}
          strokeWidth="1.1"
          fill="none"
        />
        <circle cx="194" cy="14" r="1.8" fill={color} opacity="0.8" />
        <path d="M 205 14 L 310 14" stroke="url(#dividerGold)" strokeWidth="0.8" />
      </svg>
    </div>
  );
};
