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
  const width = isMobile ? 'clamp(24px, 6.8vw, 40px)' : 'clamp(56px, 5vw, 78px)';
  const horizontalOffset = isMobile
    ? 'clamp(4px, 1.5vw, 16px)'
    : 'clamp(65px, 8vw, 130px)';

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
          width: isMobile ? '80px' : '130px',
          height: isMobile ? '80px' : '130px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255, 215, 120, 0.65) 0%, rgba(220, 140, 40, 0.25) 45%, transparent 75%)',
          filter: 'blur(16px)',
          pointerEvents: 'none',
          animation: 'lanternGlowPulse 3.5s ease-in-out infinite alternate',
        }}
      />

      {/* Antique Brass Hanging Lantern with Chain & Flame */}
      <img
        src="/assets/decorations/lantern_hanging_clean.png"
        alt=""
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          filter:
            'drop-shadow(0 18px 32px rgba(0, 0, 0, 0.95)) drop-shadow(0 0 20px rgba(255, 205, 90, 0.45))',
          pointerEvents: 'none',
          transform: isLeft ? 'none' : 'scaleX(-1)',
        }}
      />
    </div>
  );
};
