import React from 'react';

interface FloralDecorationsProps {
  className?: string;
  isMobile?: boolean;
}

/**
 * High-Resolution Photographic White Jasmine & Emerald Botanical Arrangements
 *
 * Implements museum-grade realistic botanicals:
 * - Upper-left cascading white Arabian jasmine blossoms with golden stamens & veined leaves framing the palace archway
 * - Lower-right blooming jasmine branch resting gracefully on the polished green marble floor
 * - 100% independent isolated transparent image assets with zero dark fringing or clipping boxes
 * - Fully responsive scaling across mobile and widescreen desktop
 */
export const FloralDecorations: React.FC<FloralDecorationsProps> = ({
  className = '',
  isMobile = false,
}) => {
  return (
    <div
      className={`floral-decorations-wrapper ${className}`}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 11,
        overflow: 'hidden',
      }}
      aria-hidden="true"
    >
      {/* 1. TOP-LEFT CASCADING WHITE JASMINE & EMERALD FOLIAGE */}
      <div
        className="floral-corner-top-left"
        style={{
          position: 'absolute',
          top: isMobile ? '-6px' : '-8px',
          left: isMobile ? '-8px' : '-8px',
          width: isMobile ? 'clamp(62px, 16vw, 110px)' : 'clamp(135px, 14vw, 225px)',
          height: 'auto',
          pointerEvents: 'none',
          zIndex: 11,
        }}
      >
        <img
          src="/assets/decorations/floral_top_left_clean.webp"
          alt=""
          decoding="async"
          style={{
            width: '100%',
            height: 'auto',
            display: 'block',
            filter: 'drop-shadow(0 12px 22px rgba(0, 0, 0, 0.72))',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* 2. BOTTOM-RIGHT BLOOMING JASMINE BRANCH ON POLISHED MARBLE */}
      <div
        className="floral-corner-bottom-right"
        style={{
          position: 'absolute',
          bottom: isMobile ? 'clamp(2px, 0.8dvh, 8px)' : 'clamp(6px, 1.4dvh, 18px)',
          right: isMobile ? '0px' : 'clamp(6px, 1.4vw, 24px)',
          width: isMobile ? 'clamp(74px, 20vw, 128px)' : 'clamp(155px, 15vw, 250px)',
          height: 'auto',
          pointerEvents: 'none',
          zIndex: isMobile ? 12 : 22,
        }}
      >
        <img
          src="/assets/decorations/floral_bottom_right_clean.webp"
          alt=""
          decoding="async"
          style={{
            width: '100%',
            height: 'auto',
            display: 'block',
            filter: 'drop-shadow(0 12px 22px rgba(0, 0, 0, 0.8))',
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};
