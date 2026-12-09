import React from 'react';

interface TableSettingProps {
  className?: string;
  isMobile?: boolean;
}

/**
 * High-Fidelity Tabletop Moroccan Brass Fanoos Lantern & Draped Silk Dupatta
 *
 * Implements the authentic table setting from the reference visual design:
 * - Handcrafted antique brass Fanoos lantern with pierced Moroccan dome and star cutouts
 * - Internal warm golden candlelight glowing through the frosted glass panels
 * - Luxurious cream silk dupatta fabric with delicate gold zari embroidery draped gracefully around the base
 * - Resting naturally on the polished green marble floor with ambient cast shadow
 * - Proportioned cleanly to never obscure the guest plaque or footer inscription
 */
export const TableSetting: React.FC<TableSettingProps> = ({ className = '', isMobile = false }) => {
  const width = isMobile ? 'clamp(52px, 14vw, 82px)' : 'clamp(115px, 11vw, 165px)';
  const left = isMobile ? '4px' : 'clamp(20px, 3vw, 55px)';
  const bottom = isMobile ? '4px' : '14px';

  return (
    <div
      className={`table-setting-decor ${className}`}
      style={{
        position: 'absolute',
        left,
        bottom,
        width,
        height: 'auto',
        pointerEvents: 'none',
        zIndex: isMobile ? 12 : 22,
      }}
      aria-hidden="true"
    >
      {/* Warm Golden Candlelight Pool radiating from the lantern core */}
      <div
        style={{
          position: 'absolute',
          top: '54%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: isMobile ? '86px' : '132px',
          height: isMobile ? '86px' : '132px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255, 215, 120, 0.62) 0%, rgba(230, 140, 35, 0.2) 42%, transparent 74%)',
          pointerEvents: 'none',
          animation: 'lanternGlowPulse 4s ease-in-out infinite alternate',
          willChange: 'opacity',
        }}
      />

      {/* High-Resolution Moroccan Fanoos Lantern */}
      <img
        src="/assets/decorations/table_fanoos_silk_clean.webp"
        alt=""
        decoding="async"
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          filter: 'drop-shadow(0 12px 18px rgba(0, 0, 0, 0.78))',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
