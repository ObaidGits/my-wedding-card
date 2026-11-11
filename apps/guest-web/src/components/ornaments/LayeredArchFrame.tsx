import React from 'react';

interface LayeredArchFrameProps {
  children?: React.ReactNode;
  className?: string;
  goldColor?: string;
  backgroundColor?: string;
  minHeight?: number | string;
}

/**
 * Architectural Islamic Multi-Layered Arch Frame
 * Recreates the physical wedding card's arched die-cut window with:
 * - Geometric Islamic pointed arch crown
 * - Inset double gold hairline strokes that never distort across any viewport height
 * - Delicate arch apex finial ornament
 * - Responsive inner padding preventing text collision
 */
export const LayeredArchFrame: React.FC<LayeredArchFrameProps> = ({
  children,
  className = '',
  goldColor = '#C6A15B',
  backgroundColor = '#FFFDF9',
  minHeight = '520px',
}) => {
  return (
    <div
      className={`layered-arch-panel ${className}`}
      style={{
        position: 'relative',
        backgroundColor,
        borderRadius: '160px 160px 18px 18px',
        border: `2px solid ${goldColor}`,
        boxShadow:
          '0 16px 40px -10px rgba(0, 0, 0, 0.12), inset 0 0 45px rgba(235, 222, 200, 0.45)',
        padding: '3rem 1.25rem 2rem',
        textAlign: 'center',
        minHeight: typeof minHeight === 'number' ? `${minHeight}px` : minHeight,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      {/* Primary Inner Gold Hairline Frame */}
      <div
        style={{
          position: 'absolute',
          inset: '7px',
          borderRadius: '153px 153px 12px 12px',
          border: '1.2px solid rgba(198, 161, 91, 0.7)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Delicate Dotted Inset Track */}
      <div
        style={{
          position: 'absolute',
          inset: '12px',
          borderRadius: '148px 148px 8px 8px',
          border: '0.8px dashed rgba(198, 161, 91, 0.45)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Arch Apex Finial Accent (Islamic dome finial) */}
      <div
        style={{
          position: 'absolute',
          top: '14px',
          left: '50%',
          transform: 'translateX(-50%)',
          pointerEvents: 'none',
          zIndex: 2,
        }}
        aria-hidden="true"
      >
        <svg
          width="44"
          height="20"
          viewBox="0 0 44 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M 2 12 Q 14 16 22 4 Q 30 16 42 12"
            stroke={goldColor}
            strokeWidth="1"
            fill="none"
            opacity="0.85"
          />
          <circle cx="22" cy="4" r="2.5" fill={goldColor} />
          <circle cx="22" cy="4" r="1.2" fill="#FFFDF9" />
          <path d="M 18 10 Q 22 7 26 10" stroke={goldColor} strokeWidth="0.8" fill="none" />
        </svg>
      </div>

      {/* Content Container */}
      <div style={{ position: 'relative', zIndex: 2, width: '100%' }}>{children}</div>
    </div>
  );
};
