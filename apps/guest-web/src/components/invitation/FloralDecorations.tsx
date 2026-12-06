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
        zIndex: isMobile ? 12 : 16,
        overflow: 'hidden',
      }}
      aria-hidden="true"
    >
      {/* 1. TOP-LEFT CASCADING WHITE JASMINE & EMERALD FOLIAGE */}
      <div
        className="floral-corner-top-left"
        style={{
          position: 'absolute',
          top: isMobile ? '-6px' : 0,
          left: isMobile ? '-6px' : 0,
          width: isMobile ? 'clamp(66px, 18.5vw, 126px)' : 'clamp(200px, 22vw, 340px)',
          height: 'auto',
          pointerEvents: 'none',
          zIndex: isMobile ? 12 : 16,
        }}
      >
        <img
          src="/assets/decorations/floral_top_left_clean.png"
          alt=""
          style={{
            width: '100%',
            height: 'auto',
            display: 'block',
            filter: 'drop-shadow(0 16px 30px rgba(0, 0, 0, 0.75))',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* 2. BOTTOM-RIGHT BLOOMING JASMINE BRANCH ON POLISHED MARBLE */}
      <div
        className="floral-corner-bottom-right"
        style={{
          position: 'absolute',
          bottom: isMobile ? 'clamp(2px, 0.8dvh, 8px)' : 'clamp(8px, 1.8dvh, 24px)',
          right: isMobile ? '0px' : 'clamp(6px, 1.5vw, 25px)',
          width: isMobile ? 'clamp(74px, 21vw, 132px)' : 'clamp(190px, 20vw, 310px)',
          height: 'auto',
          pointerEvents: 'none',
          zIndex: isMobile ? 12 : 22,
        }}
      >
        <img
          src="/assets/decorations/floral_bottom_right_clean.png"
          alt=""
          style={{
            width: '100%',
            height: 'auto',
            display: 'block',
            filter: 'drop-shadow(0 14px 26px rgba(0, 0, 0, 0.85))',
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};
