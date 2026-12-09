import React from 'react';

interface LayeredArchFrameProps {
  children?: React.ReactNode;
  className?: string;
  goldColor?: string;
  backgroundColor?: string;
  edgeColor?: string;
  minHeight?: number | string;
  style?: React.CSSProperties;
}

/**
 * Architectural Islamic Multi-Layered Arch Frame
 * Recreates the physical wedding card's arched die-cut window with:
 * - Geometric Islamic pointed arch crown
 * - Inset double gold hairline strokes that never distort across any viewport height
 * - Delicate arch apex finial ornament
 * - 100% fluid responsive scaling matching 3D card size
 */
export const LayeredArchFrame: React.FC<LayeredArchFrameProps> = ({
  children,
  className = '',
  goldColor = '#C6A15B',
  backgroundColor,
  edgeColor,
  style: customStyle,
}) => {
  return (
    <div
      className={`layered-arch-panel tactile-cotton-paper ${className}`}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        borderRadius: 'clamp(38px, 10cqi, 62px) clamp(38px, 10cqi, 62px) 14px 14px',
        border: `2px solid ${goldColor}`,
        boxShadow: '0 18px 45px -8px rgba(0, 0, 0, 0.2), inset 0 0 50px rgba(220, 205, 175, 0.18)',
        padding:
          'clamp(1.1rem, 3.1cqh, 1.75rem) clamp(0.85rem, 3.2cqi, 1.55rem) clamp(0.5rem, 1.3cqh, 0.9rem)',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
        overflow: 'hidden',
        ...(backgroundColor
          ? {
              backgroundColor,
              backgroundImage: `radial-gradient(circle at 50% 45%, ${backgroundColor} 0%, ${edgeColor || backgroundColor} 100%)`,
            }
          : {}),
        ...customStyle,
      }}
    >
      {/* Primary Inner Gold Hairline Frame */}
      <div
        style={{
          position: 'absolute',
          inset: '6px',
          borderRadius: 'clamp(34px, 9cqi, 57px) clamp(34px, 9cqi, 57px) 10px 10px',
          border: `1.2px solid ${goldColor}B3`,
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Delicate Dotted Inset Track */}
      <div
        style={{
          position: 'absolute',
          inset: '10px',
          borderRadius: 'clamp(30px, 8.4cqi, 53px) clamp(30px, 8.4cqi, 53px) 7px 7px',
          border: `0.8px dashed ${goldColor}73`,
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Arch Apex Finial Accent (Islamic dome finial) */}
      <div
        style={{
          position: 'absolute',
          top: '7px',
          left: '50%',
          transform: 'translateX(-50%)',
          pointerEvents: 'none',
          zIndex: 2,
        }}
        aria-hidden="true"
      >
        <svg
          width="40"
          height="18"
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

      {/* Content Container with internal safe scroll */}
      <div
        className="arch-scroll-body"
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflowY: 'auto',
          scrollbarWidth: 'none',
        }}
      >
        {children}
      </div>
    </div>
  );
};
