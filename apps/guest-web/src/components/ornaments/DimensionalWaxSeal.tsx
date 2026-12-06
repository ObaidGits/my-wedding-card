import React from 'react';

interface DimensionalWaxSealProps {
  onClick?: () => void;
  isOpening?: boolean;
  size?: number;
  monogram?: string;
  className?: string;
}

/**
 * High-Definition Royal Antique Gold Wax Seal
 *
 * Designed for extreme clarity, tactile depth, and royal prestige:
 * - High-contrast intaglio engraving in deep bronze with gold specular highlights
 * - Classical imperial laurel wreath with 24K gold leaves
 * - Beaded pearl ring bezel
 * - Top imperial 5-point star coronet
 * - Bold, unmistakable couple monogram (H & Z) in classical serif typography
 * - Tactile scalloped molten wax perimeter with authentic drop-shadow
 */
export const DimensionalWaxSeal: React.FC<DimensionalWaxSealProps> = ({
  onClick,
  isOpening = false,
  size = 96,
  monogram = 'H & Z',
  className = '',
}) => {
  const parts = monogram.split(/[&❦]/);
  const leftInitial = parts[0]?.trim() || 'H';
  const rightInitial = parts[1]?.trim() || 'Z';
  return (
    <div
      className={`dimensional-wax-seal-wrapper ${className}`}
      style={{
        position: 'relative',
        width: `${size + 16}px`,
        height: `${size + 16}px`,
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
          inset: '-6px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(212, 175, 55, 0.5) 0%, rgba(198, 161, 91, 0.2) 50%, transparent 75%)',
          filter: 'blur(10px)',
          opacity: isOpening ? 0.95 : 0.7,
          transition: 'opacity 0.3s ease',
        }}
      />

      {/* Golden Aura Glow upon Unboxing */}
      {isOpening && (
        <div
          className="animate-seal-burst"
          style={{
            position: 'absolute',
            inset: '-28px',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(255, 245, 200, 0.9) 0%, rgba(212, 175, 55, 0.6) 45%, transparent 75%)',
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
            'drop-shadow(0 14px 28px rgba(0, 0, 0, 0.85)) drop-shadow(0 4px 10px rgba(198, 161, 91, 0.45))',
          transform: isOpening ? 'scale(1.15) rotate(6deg)' : 'scale(1) rotate(0deg)',
          transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <defs>
          {/* Luminous Antique Molten Gold Wax Gradients */}
          <radialGradient id="goldWaxBody" cx="36%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFF8DB" />
            <stop offset="22%" stopColor="#E4C77D" />
            <stop offset="55%" stopColor="#C6A15B" />
            <stop offset="85%" stopColor="#87621E" />
            <stop offset="100%" stopColor="#4A340B" />
          </radialGradient>

          <radialGradient id="innerDieGradient" cx="45%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#FFF2CE" />
            <stop offset="35%" stopColor="#D8B568" />
            <stop offset="75%" stopColor="#A8802E" />
            <stop offset="100%" stopColor="#694C15" />
          </radialGradient>

          <radialGradient id="goldWaxHighlight" cx="30%" cy="24%" r="45%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#FFEAA7" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#C6A15B" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="goldWaxRim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFDE7" />
            <stop offset="30%" stopColor="#D4AF37" />
            <stop offset="70%" stopColor="#8C6721" />
            <stop offset="100%" stopColor="#3E2B0B" />
          </linearGradient>

          <linearGradient id="intaglioEngrave" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#241405" />
            <stop offset="60%" stopColor="#3D250C" />
            <stop offset="100%" stopColor="#5E3D15" />
          </linearGradient>
        </defs>

        {/* Organic Molten Scalloped Wax Perimeter */}
        <path
          d="M 50 3 
             C 59 2, 68 6, 75 11 
             C 82 17, 88 24, 93 32 
             C 98 40, 99 50, 97 59 
             C 95 68, 91 76, 84 83 
             C 77 90, 68 95, 59 97 
             C 50 98, 39 97, 31 93 
             C 22 89, 15 82, 10 74 
             C 5 66, 3 56, 4 47 
             C 5 38, 9 29, 15 22 
             C 22 14, 31 8, 41 4 
             Z"
          fill="url(#goldWaxBody)"
        />

        {/* Ambient Specular Sheen */}
        <path
          d="M 50 3 
             C 59 2, 68 6, 75 11 
             C 82 17, 88 24, 93 32 
             C 98 40, 99 50, 97 59 
             C 95 68, 91 76, 84 83 
             C 77 90, 68 95, 59 97 
             C 50 98, 39 97, 31 93 
             C 22 89, 15 82, 10 74 
             C 5 66, 3 56, 4 47 
             C 5 38, 9 29, 15 22 
             C 22 14, 31 8, 41 4 
             Z"
          fill="url(#goldWaxHighlight)"
        />

        {/* Outer Stamped Rim */}
        <circle
          cx="50"
          cy="50"
          r="42"
          stroke="url(#goldWaxRim)"
          strokeWidth="2.2"
          fill="none"
          opacity="0.95"
        />

        {/* Recessed Inner Golden Die */}
        <circle
          cx="50"
          cy="50"
          r="38"
          fill="url(#innerDieGradient)"
          stroke="#4A340B"
          strokeWidth="1.2"
        />

        {/* Beaded Pearl Ring (24 Royal Gold Pearls around Die Perimeter) */}
        {[...Array(24)].map((_, i) => {
          const angle = (i * 360) / 24;
          const rad = (angle * Math.PI) / 180;
          const cx = 50 + 34.5 * Math.cos(rad);
          const cy = 50 + 34.5 * Math.sin(rad);
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r="1.2"
              fill="#FFF8DB"
              stroke="#5E3D15"
              strokeWidth="0.4"
            />
          );
        })}

        {/* Classical Laurel Wreath Flanking the Die */}
        {/* Left Laurel Branch */}
        <path
          d="M 28 66 C 22 53, 24 36, 35 25"
          stroke="url(#intaglioEngrave)"
          strokeWidth="1.5"
          fill="none"
        />
        <path d="M 26 58 Q 19 56 21 50 Q 27 52 26 58 Z" fill="url(#intaglioEngrave)" />
        <path d="M 23 47 Q 16 43 20 38 Q 25 41 23 47 Z" fill="url(#intaglioEngrave)" />
        <path d="M 28 36 Q 23 30 28 26 Q 32 30 28 36 Z" fill="url(#intaglioEngrave)" />

        {/* Right Laurel Branch */}
        <path
          d="M 72 66 C 78 53, 76 36, 65 25"
          stroke="url(#intaglioEngrave)"
          strokeWidth="1.5"
          fill="none"
        />
        <path d="M 74 58 Q 81 56 79 50 Q 73 52 74 58 Z" fill="url(#intaglioEngrave)" />
        <path d="M 77 47 Q 84 43 80 38 Q 75 41 77 47 Z" fill="url(#intaglioEngrave)" />
        <path d="M 72 36 Q 77 30 72 26 Q 68 30 72 36 Z" fill="url(#intaglioEngrave)" />

        {/* Top Imperial Star Coronet */}
        <path
          d="M 50 18 L 51.8 22.2 L 56 22.8 L 53 25.8 L 53.6 30 L 50 27.6 L 46.4 30 L 47 25.8 L 44 22.8 L 48.2 22.2 Z"
          fill="url(#intaglioEngrave)"
          stroke="#FFF2CE"
          strokeWidth="0.5"
        />

        {/* ======================================================== */}
        {/* HIGH-CONTRAST BOLD MONOGRAM (H & Z)                      */}
        {/* Deep intaglio dark bronze with sharp golden bevel shadow */}
        {/* ======================================================== */}
        <g
          style={{
            filter:
              'drop-shadow(0 1.5px 0.5px rgba(255, 250, 220, 0.7)) drop-shadow(0 -1.5px 1px rgba(20, 10, 2, 0.95))',
          }}
        >
          {/* Initial 'H' */}
          <text
            x="36"
            y="57"
            textAnchor="middle"
            fill="url(#intaglioEngrave)"
            stroke="#200E03"
            strokeWidth="0.8"
            style={{
              fontFamily: "'Cinzel', 'Playfair Display', Georgia, serif",
              fontSize: '25px',
              fontWeight: 800,
              letterSpacing: '-0.5px',
            }}
          >
            {leftInitial}
          </text>

          {/* Central Royal Ampersand / Heart Motif */}
          <text
            x="50.5"
            y="53.5"
            textAnchor="middle"
            fill="#5E3D15"
            stroke="#241405"
            strokeWidth="0.4"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: '15px',
              fontStyle: 'italic',
              fontWeight: 700,
            }}
          >
            &amp;
          </text>

          {/* Initial 'Z' */}
          <text
            x="64"
            y="57"
            textAnchor="middle"
            fill="url(#intaglioEngrave)"
            stroke="#200E03"
            strokeWidth="0.8"
            style={{
              fontFamily: "'Cinzel', 'Playfair Display', Georgia, serif",
              fontSize: '25px',
              fontWeight: 800,
              letterSpacing: '-0.5px',
            }}
          >
            {rightInitial}
          </text>
        </g>

        {/* Lower Curvature Classical Flourish Ribbon */}
        <path
          d="M 36 64 Q 50 69 64 64"
          stroke="url(#intaglioEngrave)"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="50" cy="67" r="1.6" fill="#FFF2CE" stroke="#3D250C" strokeWidth="0.5" />

        {/* Inscribed Year Seal */}
        <text
          x="50"
          y="76"
          textAnchor="middle"
          fill="url(#intaglioEngrave)"
          style={{
            fontFamily: "'Cinzel', serif",
            fontSize: '7.5px',
            fontWeight: 700,
            letterSpacing: '2px',
          }}
        >
          2026
        </text>
      </svg>
    </div>
  );
};
