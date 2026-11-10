import React from 'react';

// Antique Gold Satin Ribbon Bow at the top of the arched panel
export const RibbonBow: React.FC<{ size?: number; color?: string }> = ({
  size = 56,
  color = '#C5A059',
}) => (
  <svg
    width={size}
    height={size * 0.65}
    viewBox="0 0 100 65"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{
      display: 'block',
      margin: '0 auto',
      filter: 'drop-shadow(0 2px 4px rgba(140, 109, 51, 0.25))',
    }}
  >
    <defs>
      <linearGradient id="goldRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#DFBF7A" />
        <stop offset="40%" stopColor={color} />
        <stop offset="70%" stopColor="#A88134" />
        <stop offset="100%" stopColor="#EAD29A" />
      </linearGradient>
      <linearGradient id="goldShadow" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#8C6D33" />
        <stop offset="100%" stopColor="#5E461A" />
      </linearGradient>
    </defs>
    {/* Left Loop */}
    <path
      d="M50 24 C40 10, 20 8, 12 18 C4 28, 16 42, 46 28 Z"
      fill="url(#goldRibbon)"
      stroke="#8C6D33"
      strokeWidth="0.8"
    />
    <path
      d="M48 24 C38 14, 24 13, 18 20 C12 28, 22 36, 44 26 Z"
      fill="url(#goldShadow)"
      opacity="0.25"
    />
    {/* Right Loop */}
    <path
      d="M50 24 C60 10, 80 8, 88 18 C96 28, 84 42, 54 28 Z"
      fill="url(#goldRibbon)"
      stroke="#8C6D33"
      strokeWidth="0.8"
    />
    <path
      d="M52 24 C62 14, 76 13, 82 20 C88 28, 78 36, 56 26 Z"
      fill="url(#goldShadow)"
      opacity="0.25"
    />
    {/* Left Tail */}
    <path
      d="M46 28 C38 38, 28 50, 18 60 C26 56, 34 56, 42 62 C45 48, 48 36, 50 29 Z"
      fill="url(#goldRibbon)"
      stroke="#8C6D33"
      strokeWidth="0.8"
    />
    {/* Right Tail */}
    <path
      d="M54 28 C62 38, 72 50, 82 60 C74 56, 66 56, 58 62 C55 48, 52 36, 50 29 Z"
      fill="url(#goldRibbon)"
      stroke="#8C6D33"
      strokeWidth="0.8"
    />
    {/* Central Knot */}
    <ellipse
      cx="50"
      cy="26"
      rx="6.5"
      ry="5.5"
      fill="url(#goldRibbon)"
      stroke="#8C6D33"
      strokeWidth="1"
    />
    <path d="M47 24 Q50 28 53 24" stroke="#5E461A" strokeWidth="0.8" fill="none" opacity="0.6" />
  </svg>
);

// Symmetrical Antique Gold Floral Filigree Divider
export const OrnateDivider: React.FC<{ width?: number | string; color?: string }> = ({
  width = '100%',
  color = '#C5A059',
}) => (
  <svg
    width={width}
    height="24"
    viewBox="0 0 300 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ display: 'block', margin: '0.75rem auto' }}
  >
    {/* Left Flourish Line */}
    <path d="M10 12 H110" stroke={color} strokeWidth="0.8" strokeDasharray="3 3" opacity="0.7" />
    <path d="M110 12 Q125 12 135 7 Q142 3 148 11" stroke={color} strokeWidth="1.2" fill="none" />
    {/* Center Diamond & Petals */}
    <path d="M150 5 L154 12 L150 19 L146 12 Z" fill={color} />
    <circle cx="138" cy="12" r="2" fill={color} opacity="0.8" />
    <circle cx="162" cy="12" r="2" fill={color} opacity="0.8" />
    <path d="M150 2 Q144 8 150 12 Q156 8 150 2 Z" fill={color} opacity="0.6" />
    <path d="M150 22 Q144 16 150 12 Q156 16 150 22 Z" fill={color} opacity="0.6" />
    {/* Right Flourish Line */}
    <path d="M152 11 Q158 3 165 7 Q175 12 190 12" stroke={color} strokeWidth="1.2" fill="none" />
    <path d="M190 12 H290" stroke={color} strokeWidth="0.8" strokeDasharray="3 3" opacity="0.7" />
  </svg>
);

// Classical Corner Scrollwork for Inner Borders
export const CornerFlourish: React.FC<{
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  size?: number;
  color?: string;
}> = ({ position, size = 32, color = '#C5A059' }) => {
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
      viewBox="0 0 50 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ transform, display: 'block' }}
    >
      <path
        d="M2 2 H40 C30 2, 20 12, 20 25 C20 35, 10 40, 2 40 V2 Z"
        fill="none"
        stroke={color}
        strokeWidth="1"
        opacity="0.6"
      />
      <path
        d="M6 6 H28 C22 6, 16 12, 16 20 C16 26, 10 30, 6 30 V6 Z"
        fill="none"
        stroke={color}
        strokeWidth="0.7"
        opacity="0.4"
      />
      <circle cx="10" cy="10" r="2.5" fill={color} opacity="0.7" />
      <path d="M22 6 Q24 16 32 18" stroke={color} strokeWidth="0.8" fill="none" opacity="0.5" />
      <path d="M6 22 Q16 24 18 32" stroke={color} strokeWidth="0.8" fill="none" opacity="0.5" />
    </svg>
  );
};

// Side Hanging Pendant Motif (as in physical wedding cards)
export const HangingDropMotif: React.FC<{ height?: number; color?: string }> = ({
  height = 70,
  color = '#C5A059',
}) => (
  <svg
    width={height * 0.35}
    height={height}
    viewBox="0 0 35 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <line
      x1="17.5"
      y1="0"
      x2="17.5"
      y2="45"
      stroke={color}
      strokeWidth="0.8"
      strokeDasharray="2 2"
    />
    <circle cx="17.5" cy="48" r="3" fill={color} />
    {/* Floral Lantern Body */}
    <path
      d="M17.5 54 C10 60, 6 70, 17.5 82 C29 70, 25 60, 17.5 54 Z"
      fill="none"
      stroke={color}
      strokeWidth="1.2"
    />
    <circle cx="17.5" cy="68" r="2" fill={color} />
    {/* Drop Bead */}
    <path d="M17.5 82 L17.5 92" stroke={color} strokeWidth="1" />
    <circle cx="17.5" cy="95" r="3" fill={color} />
  </svg>
);

// Botanical Botanical Corner Garland
export const BotanicalFloralHeader: React.FC<{ color?: string; leafColor?: string }> = ({
  color = '#C5A059',
  leafColor = '#5A6B56',
}) => (
  <svg
    width="100%"
    height="36"
    viewBox="0 0 400 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ display: 'block', margin: '0.25rem auto' }}
  >
    {/* Central Bloom */}
    <g transform="translate(200, 18)">
      <circle cx="0" cy="0" r="4" fill={color} />
      {/* 8 Petals */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
        <path
          key={i}
          d="M0 -4 C-3 -10, 3 -10, 0 -4 Z"
          fill="#FAF3E6"
          stroke={color}
          strokeWidth="0.8"
          transform={`rotate(${angle})`}
        />
      ))}
    </g>
    {/* Left Leaves & Vines */}
    <path
      d="M185 18 C150 14, 110 22, 60 16 C35 13, 10 18, 0 18"
      stroke={leafColor}
      strokeWidth="1.2"
      fill="none"
      opacity="0.75"
    />
    <path d="M160 17 Q150 9 140 14 Q148 20 160 17 Z" fill={leafColor} opacity="0.65" />
    <path d="M120 19 Q110 11 100 16 Q108 22 120 19 Z" fill={leafColor} opacity="0.65" />
    <path d="M80 17 Q70 9 60 14 Q68 20 80 17 Z" fill={leafColor} opacity="0.65" />
    <circle cx="145" cy="11" r="2" fill={color} opacity="0.8" />
    <circle cx="105" cy="13" r="2" fill={color} opacity="0.8" />
    {/* Right Leaves & Vines */}
    <path
      d="M215 18 C250 14, 290 22, 340 16 C365 13, 390 18, 400 18"
      stroke={leafColor}
      strokeWidth="1.2"
      fill="none"
      opacity="0.75"
    />
    <path d="M240 17 Q250 9 260 14 Q252 20 240 17 Z" fill={leafColor} opacity="0.65" />
    <path d="M280 19 Q290 11 300 16 Q292 22 280 19 Z" fill={leafColor} opacity="0.65" />
    <path d="M320 17 Q330 9 340 14 Q332 20 320 17 Z" fill={leafColor} opacity="0.65" />
    <circle cx="255" cy="11" r="2" fill={color} opacity="0.8" />
    <circle cx="295" cy="13" r="2" fill={color} opacity="0.8" />
  </svg>
);

// Kinetic Arched Golden Border that animates stroke drawing on card opening
export const KineticArchedBorder: React.FC<{ color?: string }> = ({ color = '#C5A059' }) => (
  <svg
    style={{
      position: 'absolute',
      inset: '6px',
      width: 'calc(100% - 12px)',
      height: 'calc(100% - 12px)',
      pointerEvents: 'none',
      zIndex: 2,
    }}
    viewBox="0 0 400 650"
    preserveAspectRatio="none"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Outer Arched Golden Kinetic Stroke */}
    <path
      d="M 16 190 A 184 184 0 0 1 384 190 L 384 634 A 14 14 0 0 1 370 648 L 30 648 A 14 14 0 0 1 16 634 Z"
      stroke={color}
      strokeWidth="1.6"
      vectorEffect="non-scaling-stroke"
      className="kinetic-stroke"
      opacity="0.85"
    />
    {/* Inner Delicate Inset Hairline Stroke */}
    <path
      d="M 24 190 A 176 176 0 0 1 376 190 L 376 626 A 10 10 0 0 1 366 636 L 34 636 A 10 10 0 0 1 24 626 Z"
      stroke={color}
      strokeWidth="0.8"
      strokeDasharray="4 2"
      vectorEffect="non-scaling-stroke"
      className="kinetic-stroke"
      opacity="0.55"
    />
  </svg>
);
