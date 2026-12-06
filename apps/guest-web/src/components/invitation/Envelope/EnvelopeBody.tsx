import React from 'react';

interface EnvelopeBodyProps {
  className?: string;
}

/**
 * Handcrafted Acanthus Leaf Gold Filigree Corner Bracket (Vector SVG)
 */
const CornerFiligree: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 45 45"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`envelope-corner-ornament ${className}`}
  >
    <defs>
      <linearGradient id="cornerGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#C99D42" />
        <stop offset="35%" stopColor="#FFF2BF" />
        <stop offset="70%" stopColor="#DFC373" />
        <stop offset="100%" stopColor="#8A6014" />
      </linearGradient>
    </defs>
    <path
      d="M 3 3 L 26 3 Q 18 10 18 18 Q 10 18 3 26 Z"
      stroke="url(#cornerGoldGrad)"
      strokeWidth="1.2"
      fill="none"
    />
    <path
      d="M 8 8 Q 15 12 18 18 Q 12 15 8 8"
      stroke="url(#cornerGoldGrad)"
      strokeWidth="1"
      fill="none"
    />
    <circle cx="6" cy="6" r="1.5" fill="#DFC373" />
    <path
      d="M 2 2 L 40 2 M 2 2 L 2 40"
      stroke="url(#cornerGoldGrad)"
      strokeWidth="1.6"
    />
  </svg>
);

/**
 * Luxury Emerald Leatherette Envelope Base Body with Matching Embossed Botanical Relief & Gilded Borders
 */
export const EnvelopeBody: React.FC<EnvelopeBodyProps> = ({ className = '' }) => {
  return (
    <div
      className={`envelope-body-container ${className}`}
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: '12px',
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 2,
      }}
      aria-hidden="true"
    >
      {/* 1. High-Resolution Matching Embossed Emerald Paper Body */}
      <img
        src="/assets/decorations/envelope_body_floral_clean.webp"
        alt=""
        decoding="async"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          pointerEvents: 'none',
        }}
      />

      {/* 2. Gold Stitched Inner Hairline Border */}
      <div className="envelope-stitched-border" />

      {/* 3. Four Gilded Corner Filigrees */}
      <CornerFiligree className="envelope-corner-tl" />
      <CornerFiligree className="envelope-corner-tr" />
      <CornerFiligree className="envelope-corner-bl" />
      <CornerFiligree className="envelope-corner-br" />

      {/* 4. Subtle Inner Paper Depth Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          boxShadow: 'inset 0 0 50px rgba(0, 15, 8, 0.65)',
          borderRadius: 'inherit',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
