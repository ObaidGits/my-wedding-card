import React from 'react';

interface EnvelopeFlapProps {
  isOpen: boolean;
  className?: string;
}

/**
 * 3D Folding Triangular Flap with 3D Bas-Relief Embossed Botanical Vines
 *
 * Implements the authentic luxury envelope flap:
 * - Rich deep emerald leatherette texture with fine gold foil beveled border
 * - Symmetrical 3D bas-relief embossed botanical leafy scrollwork along the V-bevel
 * - Clean triangular apex meeting the wax seal at the vertical equator
 * - Smooth 3D perspective fold transition (`rotateX(-175deg)`) during ceremonial opening
 */
export const EnvelopeFlap: React.FC<EnvelopeFlapProps> = ({ isOpen, className = '' }) => {
  return (
    <div
      className={`envelope-flap-3d ${isOpen ? 'flap-open' : ''} ${className}`}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '47%',
        transformOrigin: 'top center',
        transformStyle: 'preserve-3d',
        transform: isOpen ? 'rotateX(-175deg) translateZ(2px)' : 'rotateX(0deg) translateZ(3px)',
        zIndex: isOpen ? 4 : 22,
        transition: 'transform 0.85s cubic-bezier(0.2, 0.8, 0.2, 1), z-index 0.35s step-end',
        pointerEvents: 'none',
        overflow: 'visible',
      }}
      aria-hidden="true"
    >
      {/* Front Face: High-Resolution Embossed Emerald & Gold Flap */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          backfaceVisibility: 'hidden',
          filter: 'drop-shadow(0 12px 24px rgba(0, 0, 0, 0.95))',
        }}
      >
        <img
          src="/assets/decorations/envelope_flap_embossed_clean.webp"
          alt=""
          fetchPriority="high"
          decoding="async"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'fill',
            display: 'block',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Back Face: Luxury Gold Foiled Interior Flap Lining */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          transform: 'rotateX(180deg)',
          backfaceVisibility: 'hidden',
          background:
            'radial-gradient(ellipse 90% 80% at 50% 100%, rgba(217, 185, 110, 0.25) 0%, rgba(16, 57, 43, 0.75) 60%, #03140D 100%)',
          clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)',
          WebkitClipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)',
          boxShadow: 'inset 0 0 25px rgba(0, 0, 0, 0.85)',
          borderTop: '1.5px solid rgba(217, 185, 110, 0.5)',
        }}
      />
    </div>
  );
};
