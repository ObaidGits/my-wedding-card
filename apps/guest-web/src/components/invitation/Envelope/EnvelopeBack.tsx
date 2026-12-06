import React from 'react';

interface EnvelopeBackProps {
  className?: string;
}

/**
 * Envelope Back Wall & Interior Luxury Silk Lining
 *
 * Sits directly behind the keepsake card inside the envelope.
 * Features:
 * - Deep emerald leatherette paper base (#061e15)
 * - Inner champagne-gold foiled silk lining pattern visible when the flap opens
 * - Golden perimeter rim
 */
export const EnvelopeBack: React.FC<EnvelopeBackProps> = ({ className = '' }) => {
  return (
    <div
      className={`envelope-back-wall ${className}`}
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#061e15',
        backgroundImage: 'url(/assets/decorations/envelope_leatherette_texture.webp)',
        backgroundRepeat: 'repeat',
        backgroundSize: '180px 180px',
        borderRadius: '12px',
        border: '1.5px solid #B58B3B',
        boxShadow: 'inset 0 0 50px rgba(0, 0, 0, 0.85)',
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 2,
      }}
      aria-hidden="true"
    >
      {/* Cohesive Matching Emerald Botanical Leatherette Interior Lining (Zero geometric check boxes) */}
      <img
        src="/assets/decorations/envelope_body_floral_clean.webp"
        alt=""
        decoding="async"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center bottom',
          transform: 'scaleY(-1)',
          opacity: 0.72,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 85% 65% at 50% 20%, rgba(21, 78, 56, 0.35) 0%, rgba(7, 36, 25, 0.65) 55%, rgba(3, 18, 12, 0.88) 100%)',
          boxShadow: 'inset 0 12px 35px rgba(0, 0, 0, 0.6)',
        }}
      />
    </div>
  );
};
