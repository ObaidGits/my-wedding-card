import React from 'react';

interface BismillahCalligraphyProps {
  className?: string;
  width?: number | string;
  height?: number | string;
  color?: string;
}

/**
 * Authentic Classical Arabic Bismillah Calligraphy (Thuluth script)
 * بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
 * "In the name of Allah, the Most Gracious, the Most Merciful"
 * Pure local SVG with metallic gold gradient and delicate calligraphic balance.
 */
export const BismillahCalligraphy: React.FC<BismillahCalligraphyProps> = ({
  className = '',
  width = '100%',
  height = 54,
  color = '#C6A15B',
}) => {
  return (
    <div
      className={`bismillah-container ${className}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto',
        width: typeof width === 'number' ? `${width}px` : width,
        maxWidth: '360px',
      }}
      aria-label="Arabic Bismillah: In the name of Allah, the Most Gracious, the Most Merciful"
    >
      <svg
        viewBox="0 0 460 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          width: '100%',
          height: typeof height === 'number' ? `${height}px` : height,
          display: 'block',
          filter: 'drop-shadow(0 1px 2px rgba(90, 70, 30, 0.25))',
        }}
      >
        <defs>
          <linearGradient id="bismillahGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DFBF7A" />
            <stop offset="35%" stopColor={color} />
            <stop offset="65%" stopColor="#A88134" />
            <stop offset="100%" stopColor="#E6D39F" />
          </linearGradient>
        </defs>

        {/* Outer subtle decorative flourish framing the calligraphy */}
        <path
          d="M 60 68 Q 230 76 400 68"
          stroke="url(#bismillahGold)"
          strokeWidth="0.8"
          strokeDasharray="2 3"
          opacity="0.6"
        />

        {/* Classical Arabic Typography with exact Naskh / Thuluth glyph geometry */}
        <text
          x="230"
          y="48"
          textAnchor="middle"
          fill="url(#bismillahGold)"
          style={{
            fontFamily: "'Noto Naskh Arabic', 'Scheherazade New', 'Amiri', serif",
            fontSize: '34px',
            fontWeight: 700,
            direction: 'rtl',
            letterSpacing: '0px',
          }}
        >
          بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
        </text>

        {/* Small flanking ornamental gold leaves */}
        <path
          d="M 70 42 C 55 42, 45 36, 40 42 C 45 48, 55 45, 70 42 Z"
          fill="url(#bismillahGold)"
          opacity="0.75"
        />
        <circle cx="36" cy="42" r="2" fill="url(#bismillahGold)" />

        <path
          d="M 390 42 C 405 42, 415 36, 420 42 C 415 48, 405 45, 390 42 Z"
          fill="url(#bismillahGold)"
          opacity="0.75"
        />
        <circle cx="424" cy="42" r="2" fill="url(#bismillahGold)" />
      </svg>
    </div>
  );
};
