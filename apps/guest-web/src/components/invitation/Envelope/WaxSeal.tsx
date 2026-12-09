import React from 'react';

interface WaxSealProps {
  onClick?: () => void;
  isBroken?: boolean;
  className?: string;
  initials?: string;
}

/**
 * Authentic Carmine Ruby Molten Wax Seal with Embossed Gold Laurel Wreath & Live HTML Typography
 *
 * Implements museum-grade pressed sealing wax:
 * - Handcrafted irregular molten wax drips along the perimeter
 * - Raised 3D circular lip with soft specular highlights
 * - Embossed 24K gold foil laurel wreath border
 * - Live dynamic HTML text for initials ("H&Z") layered with 24K gold foil gradient and debossed bevel
 * - Tactile interactive press effect and unboxing trigger
 */
export const WaxSeal: React.FC<WaxSealProps> = ({
  onClick,
  isBroken = false,
  className = '',
  initials = 'H&Z',
}) => {
  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label="Touch the Seal to Open Invitation"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={`envelope-wax-seal ${className}`}
      style={{
        position: 'absolute',
        top: '44%',
        left: '50%',
        transform: isBroken
          ? 'translate(-50%, -50%) translateZ(12px) scale(1.2)'
          : 'translate(-50%, -50%) translateZ(12px)',
        opacity: isBroken ? 0 : 1,
        transition:
          'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease, filter 0.3s ease',
        cursor: isBroken ? 'default' : 'pointer',
        pointerEvents: isBroken ? 'none' : 'auto',
        zIndex: 32,
        userSelect: 'none',
      }}
    >
      {/* 1. High-Resolution Molten Wax & Laurel Wreath Base Artwork */}
      <img
        src="/assets/decorations/wax_seal_clean.webp"
        alt=""
        fetchPriority="high"
        decoding="async"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
          filter:
            'drop-shadow(0 10px 18px rgba(0, 0, 0, 0.85)) drop-shadow(0 2px 8px rgba(120, 18, 30, 0.65))',
          pointerEvents: 'none',
        }}
      />

      {/* 2. Dynamic Live HTML Typography for Couple Initials (H&Z) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <span
          className="wax-seal-initials"
          style={{
            fontFamily: "var(--font-serif, 'Playfair Display', 'Cinzel', Georgia, serif)",
            fontSize: 'clamp(0.95rem, 4.2cqi, 1.48rem)',
            fontWeight: 700,
            letterSpacing: '1.5px',
            color: '#F8E6B8',
            background:
              'linear-gradient(180deg, #FFF3C4 0%, #E8C872 45%, #C29B38 85%, #8A6415 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter:
              'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.95)) drop-shadow(0 0 1px rgba(255, 240, 180, 0.4))',
            lineHeight: 1,
            display: 'inline-block',
            transform: 'translateY(-1px)',
          }}
        >
          {initials}
        </span>
      </div>
    </div>
  );
};
