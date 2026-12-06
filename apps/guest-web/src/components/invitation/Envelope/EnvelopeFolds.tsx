import React from 'react';

interface EnvelopeFoldsProps {
  className?: string;
}

/**
 * Internal Pocket Folds & Depth Shadows
 *
 * Provides the realistic layered pocket geometry where the greeting card sits.
 */
export const EnvelopeFolds: React.FC<EnvelopeFoldsProps> = ({ className = '' }) => {
  return (
    <div
      className={`envelope-folds-container ${className}`}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 6,
        borderRadius: 'inherit',
        overflow: 'hidden',
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 680 430"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <defs>
          {/* Bottom Pocket Fold Shadow */}
          <linearGradient id="pocketBottomShadow" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#020906" stopOpacity="0.85" />
            <stop offset="60%" stopColor="#051911" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#082319" stopOpacity="0" />
          </linearGradient>

          {/* Left/Right Diagonal Fold Shadow */}
          <linearGradient id="foldDiagShadow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.6" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Soft Depth Gradient for Inner Pocket */}
        <polygon points="0,430 680,430 340,240" fill="url(#pocketBottomShadow)" opacity="0.3" />
      </svg>
    </div>
  );
};
