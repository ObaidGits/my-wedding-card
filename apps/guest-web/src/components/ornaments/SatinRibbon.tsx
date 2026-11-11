import React from 'react';

interface SatinRibbonProps {
  width?: number | string;
  isOpened?: boolean;
  className?: string;
}

/**
 * Luxurious Antique Gold Satin Ribbon
 * Stretches across the envelope sleeve or card panel, featuring:
 * - Silky multi-stop gradient with luminous highlights
 * - Natural fabric fold shadows
 * - Smooth outward parting animation when the envelope is opened
 */
export const SatinRibbon: React.FC<SatinRibbonProps> = ({
  width = '100%',
  isOpened = false,
  className = '',
}) => {
  return (
    <div
      className={`satin-ribbon-wrapper ${className}`}
      style={{
        position: 'relative',
        width: typeof width === 'number' ? `${width}px` : width,
        height: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    >
      {/* Left Ribbon Band */}
      <div
        style={{
          flex: 1,
          height: '16px',
          background: 'linear-gradient(180deg, #F7E8AA 0%, #C6A15B 35%, #8C6D33 70%, #E6D29D 100%)',
          boxShadow: '0 3px 8px rgba(0, 0, 0, 0.45)',
          transform: isOpened ? 'translateX(-110%)' : 'translateX(0)',
          transition: 'transform 0.75s cubic-bezier(0.4, 0, 0.2, 1)',
          borderTop: '1px solid rgba(255, 255, 255, 0.5)',
          borderBottom: '1px solid rgba(0, 0, 0, 0.45)',
        }}
      />

      {/* Right Ribbon Band */}
      <div
        style={{
          flex: 1,
          height: '16px',
          background: 'linear-gradient(180deg, #F7E8AA 0%, #C6A15B 35%, #8C6D33 70%, #E6D29D 100%)',
          boxShadow: '0 3px 8px rgba(0, 0, 0, 0.45)',
          transform: isOpened ? 'translateX(110%)' : 'translateX(0)',
          transition: 'transform 0.75s cubic-bezier(0.4, 0, 0.2, 1)',
          borderTop: '1px solid rgba(255, 255, 255, 0.5)',
          borderBottom: '1px solid rgba(0, 0, 0, 0.45)',
        }}
      />
    </div>
  );
};
