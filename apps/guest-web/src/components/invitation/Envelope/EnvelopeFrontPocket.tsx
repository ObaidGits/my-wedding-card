import React from 'react';

interface EnvelopeFrontPocketProps {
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
      <linearGradient id="frontCornerGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#C99D42" />
        <stop offset="35%" stopColor="#FFF2BF" />
        <stop offset="70%" stopColor="#DFC373" />
        <stop offset="100%" stopColor="#8A6014" />
      </linearGradient>
    </defs>
    <path
      d="M 3 3 L 26 3 Q 18 10 18 18 Q 10 18 3 26 Z"
      stroke="url(#frontCornerGoldGrad)"
      strokeWidth="1.2"
      fill="none"
    />
    <path
      d="M 8 8 Q 15 12 18 18 Q 12 15 8 8"
      stroke="url(#frontCornerGoldGrad)"
      strokeWidth="1"
      fill="none"
    />
    <circle cx="6" cy="6" r="1.5" fill="#DFC373" />
    <path d="M 2 2 L 40 2 M 2 2 L 2 40" stroke="url(#frontCornerGoldGrad)" strokeWidth="1.6" />
  </svg>
);

/**
 * Envelope Front Pocket & Side Fold Layer
 *
 * Positioned at z-index: 16 (in front of emerging card before soaring, behind closed flap, ribbon, and seal).
 * Uses matching emerald botanical embossed leatherette across side folds and lower V-pocket
 * so the entire envelope presents one cohesive handcrafted floral design.
 */
export const EnvelopeFrontPocket: React.FC<EnvelopeFrontPocketProps> = ({ className = '' }) => {
  return (
    <div
      className={`envelope-front-pocket ${className}`}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 16,
        transform: 'translateZ(2px)',
        pointerEvents: 'none',
      }}
    >
      {/* 0. Left & Right Inner Fold Flaps (matching emerald botanical leatherette, no check boxes) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: 'polygon(0% 0%, 50% 45%, 0% 100%)',
          WebkitClipPath: 'polygon(0% 0%, 50% 45%, 0% 100%)',
          borderRadius: '12px',
          overflow: 'hidden',
          backgroundColor: '#061e15',
          backgroundImage: 'url(/assets/decorations/envelope_body_floral_clean.webp)',
          backgroundSize: 'cover',
          backgroundPosition: 'left bottom',
          boxShadow: 'inset -6px 0 18px rgba(0, 0, 0, 0.45)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: 'polygon(100% 0%, 50% 45%, 100% 100%)',
          WebkitClipPath: 'polygon(100% 0%, 50% 45%, 100% 100%)',
          borderRadius: '12px',
          overflow: 'hidden',
          backgroundColor: '#061e15',
          backgroundImage: 'url(/assets/decorations/envelope_body_floral_clean.webp)',
          backgroundSize: 'cover',
          backgroundPosition: 'right bottom',
          boxShadow: 'inset 6px 0 18px rgba(0, 0, 0, 0.45)',
        }}
      />

      {/* 1. Lower Pocket Body clipped to V-notch mouth matching closed flap seam */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: 'polygon(0% 32%, 50% 45%, 100% 32%, 100% 100%, 0% 100%)',
          WebkitClipPath: 'polygon(0% 32%, 50% 45%, 100% 32%, 100% 100%, 0% 100%)',
          borderRadius: '12px',
          overflow: 'hidden',
          backgroundColor: '#061e15',
          boxShadow: '0 -6px 18px rgba(0, 0, 0, 0.55)',
        }}
      >
        {/* Matching Emerald Botanical Embossed Texture */}
        <img
          src="/assets/decorations/envelope_body_floral_clean.webp"
          alt=""
          decoding="async"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center bottom',
            display: 'block',
            pointerEvents: 'none',
          }}
        />

        {/* Gold Stitched Inner Hairline */}
        <div className="envelope-stitched-border" />

        {/* Bottom Two Gilded Corner Filigrees */}
        <CornerFiligree className="envelope-corner-bl" />
        <CornerFiligree className="envelope-corner-br" />

        {/* Soft depth shading along pocket mouth */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(0, 0, 0, 0.38) 32%, transparent 54%, rgba(0, 0, 0, 0.28) 100%)',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* 2. Gold Foiled Rim Stroke Along the Pocket V-Notch */}
      <svg
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 18,
        }}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="pocketRimGoldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8C6718" />
            <stop offset="25%" stopColor="#F5E3B2" />
            <stop offset="50%" stopColor="#DFC373" />
            <stop offset="75%" stopColor="#F5E3B2" />
            <stop offset="100%" stopColor="#8C6718" />
          </linearGradient>
          <filter id="pocketRimGlow">
            <feDropShadow
              dx="0"
              dy="1.5"
              stdDeviation="1.5"
              floodColor="#000000"
              floodOpacity="0.8"
            />
          </filter>
        </defs>
        <polyline
          points="0,32 50,45 100,32"
          stroke="url(#pocketRimGoldGrad)"
          strokeWidth="0.7"
          fill="none"
          filter="url(#pocketRimGlow)"
        />
      </svg>
    </div>
  );
};
