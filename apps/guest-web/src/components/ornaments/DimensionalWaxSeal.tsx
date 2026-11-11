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
 * Three-Dimensional Tactile Royal Carmine Wax Seal
 * Features:
 * - Organic scalloped molten wax perimeter
 * - Multi-stop radial gradient creating believable spherical curvature & light reflection
 * - Embossed botanical laurel wreath & couple monogram (H & Z)
 * - Tactile depression on press
 * - Organic crack animation and spark burst on break
 */
export const DimensionalWaxSeal: React.FC<DimensionalWaxSealProps> = ({
  onClick,
  isOpening = false,
  hasCracked = false,
  size = 94,
  monogram = 'H & Z',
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
      aria-label="Break royal wax seal to open wedding invitation"
    >
      {/* Outer Golden Halo Glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(212, 175, 55, 0.45) 0%, rgba(212, 175, 55, 0.1) 60%, transparent 75%)',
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
              'radial-gradient(circle, rgba(255, 240, 160, 0.95) 0%, rgba(212, 175, 55, 0.6) 45%, transparent 70%)',
            pointerEvents: 'none',
            zIndex: 10,
          }}
        />
      )}

      {/* Main 3D Wax Seal Geometry */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          filter:
            'drop-shadow(0 10px 20px rgba(0, 0, 0, 0.65)) drop-shadow(0 2px 4px rgba(0, 0, 0, 0.4))',
          transform: isOpening ? 'scale(1.15) rotate(8deg)' : 'scale(1) rotate(0deg)',
          transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <defs>
          {/* Rich Multidimensional Carmine Wax Gradients */}
          <radialGradient id="waxBody" cx="38%" cy="34%" r="62%">
            <stop offset="0%" stopColor="#C43B4B" />
            <stop offset="28%" stopColor="#9E2232" />
            <stop offset="68%" stopColor="#6E121E" />
            <stop offset="100%" stopColor="#400810" />
          </radialGradient>

          <radialGradient id="waxBevel" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.45)" />
            <stop offset="35%" stopColor="rgba(255, 255, 255, 0)" />
            <stop offset="75%" stopColor="rgba(0, 0, 0, 0.45)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0.75)" />
          </radialGradient>

          <linearGradient id="embossedGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF2B2" />
            <stop offset="40%" stopColor="#E5C378" />
            <stop offset="75%" stopColor="#A68037" />
            <stop offset="100%" stopColor="#DFBF7A" />
          </linearGradient>

          <linearGradient id="goldRim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F7E8AA" />
            <stop offset="50%" stopColor="#C6A15B" />
            <stop offset="100%" stopColor="#8C6D33" />
          </linearGradient>
        </defs>

        {/* Organic Molten Rim with Scalloped Natural Wax Edges */}
        <path
          d="M 50 3
             C 64 2, 76 6, 86 16
             C 96 26, 99 38, 97 52
             C 95 66, 89 78, 79 88
             C 69 98, 54 99, 40 96
             C 26 93, 14 84, 7 71
             C 0 58, 2 44, 8 30
             C 14 16, 28 4, 50 3 Z"
          fill="url(#waxBody)"
        />

        {/* Glassy Top Bevel Specular Sheen */}
        <path
          d="M 50 3
             C 64 2, 76 6, 86 16
             C 96 26, 99 38, 97 52
             C 95 66, 89 78, 79 88
             C 69 98, 54 99, 40 96
             C 26 93, 14 84, 7 71
             C 0 58, 2 44, 8 30
             C 14 16, 28 4, 50 3 Z"
          fill="url(#waxBevel)"
        />

        {/* Outer Circular Stamped Ring */}
        <circle
          cx="50"
          cy="50"
          r="41"
          stroke="url(#goldRim)"
          strokeWidth="1.8"
          fill="none"
          opacity="0.85"
        />

        {/* Inner Dotted Stamped Bead Circle */}
        <circle
          cx="50"
          cy="50"
          r="36"
          stroke="url(#goldRim)"
          strokeWidth="1"
          strokeDasharray="2 3"
          fill="none"
          opacity="0.65"
        />

        {/* Botanical Laurel Wreath Surrounding the Monogram */}
        {/* Left Laurel Branch */}
        <path
          d="M 28 62 C 24 50, 26 36, 36 28"
          stroke="url(#embossedGold)"
          strokeWidth="1"
          fill="none"
          opacity="0.85"
        />
        <path d="M 26 54 Q 20 52 22 46 Q 27 48 26 54 Z" fill="url(#embossedGold)" opacity="0.8" />
        <path d="M 25 44 Q 19 40 23 35 Q 27 38 25 44 Z" fill="url(#embossedGold)" opacity="0.8" />
        <path d="M 30 35 Q 26 30 31 26 Q 34 30 30 35 Z" fill="url(#embossedGold)" opacity="0.8" />

        {/* Right Laurel Branch */}
        <path
          d="M 72 62 C 76 50, 74 36, 64 28"
          stroke="url(#embossedGold)"
          strokeWidth="1"
          fill="none"
          opacity="0.85"
        />
        <path d="M 74 54 Q 80 52 78 46 Q 73 48 74 54 Z" fill="url(#embossedGold)" opacity="0.8" />
        <path d="M 75 44 Q 81 40 77 35 Q 73 38 75 44 Z" fill="url(#embossedGold)" opacity="0.8" />
        <path d="M 70 35 Q 74 30 69 26 Q 66 30 70 35 Z" fill="url(#embossedGold)" opacity="0.8" />

        {/* Couple Monogram H & Z */}
        <text
          x="50"
          y="50"
          textAnchor="middle"
          fill="url(#embossedGold)"
          style={{
            fontFamily: "'Cinzel', serif",
            fontWeight: 800,
            fontSize: '18px',
            letterSpacing: '1.5px',
            filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.9))',
          }}
        >
          {monogram}
        </text>

        {/* Sub-label ROYAL SEAL */}
        <text
          x="50"
          y="63"
          textAnchor="middle"
          fill="#DFBF7A"
          style={{
            fontFamily: "'Cinzel', serif",
            fontWeight: 700,
            fontSize: '6.5px',
            letterSpacing: '2px',
            textTransform: 'uppercase',
            opacity: 0.9,
          }}
        >
          ROYAL SEAL
        </text>

        {/* Organic Seal Fracture Lines (Shown when seal cracks) */}
        {hasCracked && (
          <path
            d="M 12 40 L 32 46 L 48 52 L 64 48 L 88 56"
            stroke="#FFFDF0"
            strokeWidth="2.2"
            fill="none"
            filter="drop-shadow(0 0 4px #D4AF37)"
          />
        )}
      </svg>
    </div>
  );
};
