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
export const TableSetting: React.FC<TableSettingProps> = ({
  className = '',
  isMobile = false,
}) => {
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
          width: isMobile ? '70px' : '110px',
          height: isMobile ? '70px' : '110px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255, 215, 120, 0.7) 0%, rgba(230, 140, 35, 0.25) 45%, transparent 75%)',
          filter: 'blur(16px)',
          pointerEvents: 'none',
          animation: 'lanternGlowPulse 4s ease-in-out infinite alternate',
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
          filter:
            'drop-shadow(0 12px 20px rgba(0, 0, 0, 0.82)) drop-shadow(0 0 12px rgba(255, 200, 80, 0.25))',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
