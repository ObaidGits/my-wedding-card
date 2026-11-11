import React from 'react';

interface DimensionalWaxSealProps {
  onClick?: () => void;
  isOpening?: boolean;
  hasCracked?: boolean;
  size?: number;
  monogram?: string;
  className?: string;
}

/**
 * Three-Dimensional Tactile Antique Gold Wax Seal
 * Features:
 * - Organic scalloped molten wax perimeter with authentic hot-melt dripping
 * - Metallic antique gold radial gradients matching the royal emerald & gold palette
 * - Deeply debossed couple monogram (H ❦ Z) flanked by classical laurel wreaths
 * - Zero cheap text ("ROYAL SEAL" eliminated)
 * - Tactile depression on press
 * - Organic crack animation and spark burst on break
 */
export const DimensionalWaxSeal: React.FC<DimensionalWaxSealProps> = ({
  onClick,
  isOpening = false,
  hasCracked = false,
  size = 94,
  monogram = 'H ❦ Z',
  className = '',
}) => {
  return (
    <div
      className={`dimensional-wax-seal-wrapper ${className}`}
      style={{
        position: 'relative',
        width: `${size + 14}px`,
        height: `${size + 14}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: isOpening ? 'default' : 'pointer',
      }}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && onClick) {
          e.preventDefault();
          onClick();
        }
      }}
      aria-label="Touch seal to open wedding invitation"
    >
      {/* Outer Golden Halo Glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(212, 175, 55, 0.45) 0%, rgba(198, 161, 91, 0.15) 55%, transparent 75%)',
          filter: 'blur(8px)',
          opacity: isOpening ? 0.9 : 0.65,
          transition: 'opacity 0.3s ease',
        }}
      />

      {/* Spark Burst upon Seal Break */}
      {hasCracked && (
        <div
          className="animate-seal-burst"
          style={{
            position: 'absolute',
            inset: '-20px',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(255, 245, 200, 0.95) 0%, rgba(212, 175, 55, 0.6) 45%, transparent 70%)',
            pointerEvents: 'none',
            zIndex: 10,
          }}
        />
      )}

      {/* Main 3D Antique Gold Wax Seal Geometry */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          filter:
            'drop-shadow(0 12px 24px rgba(0, 0, 0, 0.75)) drop-shadow(0 3px 6px rgba(198, 161, 91, 0.35))',
          transform: isOpening ? 'scale(1.12) rotate(6deg)' : 'scale(1) rotate(0deg)',
          transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <defs>
          {/* Luminous Antique Molten Gold Wax Gradients */}
          <radialGradient id="goldWaxBody" cx="36%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FFF3D1" />
            <stop offset="22%" stopColor="#E2C278" />
            <stop offset="55%" stopColor="#C6A15B" />
            <stop offset="85%" stopColor="#8C6721" />
            <stop offset="100%" stopColor="#523B0F" />
          </radialGradient>

          <radialGradient id="goldWaxHighlight" cx="30%" cy="26%" r="45%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.75" />
            <stop offset="50%" stopColor="#FFEAA7" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#C6A15B" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="goldWaxRim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF8E1" />
            <stop offset="35%" stopColor="#D4AF37" />
            <stop offset="70%" stopColor="#997324" />
            <stop offset="100%" stopColor="#4A340B" />
          </linearGradient>

          <linearGradient id="debossedInnerGold" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#3E2B0B" />
            <stop offset="50%" stopColor="#6E5018" />
            <stop offset="100%" stopColor="#D4AF37" />
          </linearGradient>
        </defs>

        {/* Organic Molten Scalloped Wax Base */}
        <path
          d="M 50 4 
             C 58 3, 67 7, 73 12 
             C 80 18, 86 24, 91 32 
             C 96 40, 97 49, 96 58 
             C 94 67, 90 75, 83 82 
             C 76 89, 67 94, 58 96 
             C 49 97, 39 96, 31 92 
             C 23 88, 16 82, 11 74 
             C 6 66, 4 57, 5 48 
             C 6 39, 10 30, 16 23 
             C 23 15, 31 9, 40 5 
             Z"
          fill="url(#goldWaxBody)"
        />

        {/* Specular Ambient Light Sheen */}
        <path
          d="M 50 4 
             C 58 3, 67 7, 73 12 
             C 80 18, 86 24, 91 32 
             C 96 40, 97 49, 96 58 
             C 94 67, 90 75, 83 82 
             C 76 89, 67 94, 58 96 
             C 49 97, 39 96, 31 92 
             C 23 88, 16 82, 11 74 
             C 6 66, 4 57, 5 48 
             C 6 39, 10 30, 16 23 
             C 23 15, 31 9, 40 5 
             Z"
          fill="url(#goldWaxHighlight)"
        />

        {/* Outer Circular Stamped Impression Ring */}
        <circle
          cx="50"
          cy="50"
          r="41"
          stroke="url(#goldWaxRim)"
          strokeWidth="1.8"
          fill="none"
          opacity="0.9"
        />

        {/* Inner Dotted Stamped Bead Circle */}
        <circle
          cx="50"
          cy="50"
          r="36"
          stroke="url(#goldWaxRim)"
          strokeWidth="1"
          strokeDasharray="2.5 3"
          fill="none"
          opacity="0.75"
        />

        {/* Classical Laurel Wreath Surrounding the Monogram */}
        {/* Left Laurel Branch */}
        <path
          d="M 28 64 C 23 52, 25 36, 36 26"
          stroke="url(#debossedInnerGold)"
          strokeWidth="1.2"
          fill="none"
          opacity="0.9"
        />
        <path
          d="M 26 56 Q 20 54 22 48 Q 27 50 26 56 Z"
          fill="url(#debossedInnerGold)"
          opacity="0.85"
        />
        <path
          d="M 24 45 Q 18 41 22 36 Q 26 39 24 45 Z"
          fill="url(#debossedInnerGold)"
          opacity="0.85"
        />
        <path
          d="M 29 35 Q 25 29 30 25 Q 33 29 29 35 Z"
          fill="url(#debossedInnerGold)"
          opacity="0.85"
        />

        {/* Right Laurel Branch */}
        <path
          d="M 72 64 C 77 52, 75 36, 64 26"
          stroke="url(#debossedInnerGold)"
          strokeWidth="1.2"
          fill="none"
          opacity="0.9"
        />
        <path
          d="M 74 56 Q 80 54 78 48 Q 73 50 74 56 Z"
          fill="url(#debossedInnerGold)"
          opacity="0.85"
        />
        <path
          d="M 76 45 Q 82 41 78 36 Q 74 39 76 45 Z"
          fill="url(#debossedInnerGold)"
          opacity="0.85"
        />
        <path
          d="M 71 35 Q 75 29 70 25 Q 67 29 71 35 Z"
          fill="url(#debossedInnerGold)"
          opacity="0.85"
        />

        {/* Top Imperial Star Coronet */}
        <path
          d="M 50 19 L 51.5 22.5 L 55 23 L 52.5 25.5 L 53 29 L 50 27 L 47 29 L 47.5 25.5 L 45 23 L 48.5 22.5 Z"
          fill="url(#debossedInnerGold)"
          opacity="0.9"
        />

        {/* Bespoke Calligraphy Ligature Crest (Hafsha & Zeeshan) */}
        {monogram === 'H ❦ Z' || monogram === 'H & Z' ? (
          <g
            style={{
              filter:
                'drop-shadow(0 1.5px 1px rgba(255, 245, 200, 0.45)) drop-shadow(0 -1px 1px rgba(50, 35, 10, 0.85))',
            }}
          >
            <text
              x="38"
              y="58"
              textAnchor="middle"
              fill="url(#debossedInnerGold)"
              style={{
                fontFamily: "'Great Vibes', cursive",
                fontSize: '28px',
                fontWeight: 600,
              }}
            >
              H
            </text>
            {/* Central golden floral knot */}
            <path
              d="M 48 49 C 47.5 47, 49 45.5, 50.5 46.5 C 52 47.5, 50 51.5, 48.5 52.5 C 47.5 53.5, 52 54.5, 53.5 52.5"
              stroke="url(#debossedInnerGold)"
              strokeWidth="1.2"
              strokeLinecap="round"
              fill="none"
            />
            <text
              x="63"
              y="58"
              textAnchor="middle"
              fill="url(#debossedInnerGold)"
              style={{
                fontFamily: "'Great Vibes', cursive",
                fontSize: '28px',
                fontWeight: 600,
              }}
            >
              Z
            </text>
          </g>
        ) : (
          <text
            x="50"
            y="56"
            textAnchor="middle"
            fill="url(#debossedInnerGold)"
            style={{
              fontFamily: "'Great Vibes', cursive",
              fontWeight: 600,
              fontSize: '26px',
              letterSpacing: '1px',
              filter:
                'drop-shadow(0 1.5px 1px rgba(255, 245, 200, 0.45)) drop-shadow(0 -1px 1px rgba(50, 35, 10, 0.75))',
            }}
          >
            {monogram}
          </text>
        )}

        {/* Organic Seal Fracture Lines (Shown when seal cracks on unboxing) */}
        {hasCracked && (
          <path
            d="M 10 38 L 32 46 L 50 53 L 68 47 L 90 58"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
            style={{
              filter: 'drop-shadow(0 0 6px rgba(255, 255, 255, 0.95))',
            }}
          />
        )}
      </svg>
    </div>
  );
};
