import React from 'react';

interface HangingLanternProps {
  side: 'left' | 'right';
  isMobile?: boolean;
}

/**
 * High-Fidelity Moroccan / Mughal Brass Hanging Lantern
 *
 * Features delicate suspension chain extending to ceiling, antique brass pierced metalwork,
 * luminous warm frosted glass with incandescent candle flame, and soft pendular sway.
 */
export const HangingLantern: React.FC<HangingLanternProps> = ({ side, isMobile = false }) => {
  const isLeft = side === 'left';
  const width = isMobile ? 'clamp(24px, 6.8vw, 40px)' : 'clamp(50px, 4.6vw, 72px)';
  const horizontalOffset = isMobile ? 'clamp(4px, 1.5vw, 16px)' : 'clamp(90px, 12vw, 175px)';

  return (
    <div
      className={`hanging-lantern-container ${isLeft ? 'hanging-lantern-left' : 'hanging-lantern-right'}`}
      style={{
        position: 'absolute',
        top: 0,
        left: isLeft ? horizontalOffset : 'auto',
        right: !isLeft ? horizontalOffset : 'auto',
        width,
        height: 'auto',
        transformOrigin: 'top center',
        zIndex: isMobile ? 14 : 18,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    >
      {/* Ambient Radial Golden Glow focused at the lantern glass chamber */}
      <div
        className="lantern-ambient-glow"
        style={{
          position: 'absolute',
          top: '60%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: isMobile ? '96px' : '156px',
          height: isMobile ? '96px' : '156px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255, 215, 120, 0.58) 0%, rgba(220, 140, 40, 0.2) 42%, transparent 74%)',
          pointerEvents: 'none',
          animation: 'lanternGlowPulse 3.5s ease-in-out infinite alternate',
        }}
      />

      {/* Antique Brass Hanging Lantern with Chain & Flame */}
      <img
        src="/assets/decorations/lantern_hanging_clean.webp"
        alt=""
        decoding="async"
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          filter: 'drop-shadow(0 12px 18px rgba(0, 0, 0, 0.78))',
          pointerEvents: 'none',
          transform: isLeft ? 'translateZ(0)' : 'scaleX(-1) translateZ(0)',
        }}
      />
    </div>
  );
};
