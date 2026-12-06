import React from 'react';

interface IslamicArchProps {
  className?: string;
  isMobile?: boolean;
}

/**
 * Authentic Multi-Foil Moorish Palace Archway with Antique Gold Moldings & Jaali Pillars
 *
 * Implements a coherent Islamic architectural silhouette:
 * - Stepped multi-foil cusped archway with natural depth and bevels
 * - Antique-gold gilded perimeter moldings and hairlines
 * - Subtle, delicate geometric jaali fretwork recessed within side pillars
 * - Soft warm ambient illumination emanating naturally from the arch interior
 * - Zero artificial diagonal white streaks or competing overlapping lines
 */
export const IslamicArch: React.FC<IslamicArchProps> = ({ className = '', isMobile = false }) => {
  return (
    <div
      className={`islamic-arch-wrapper ${className}`}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 5,
        overflow: 'hidden',
      }}
      aria-hidden="true"
    >
      {/* Warm Sophisticated Backlight radiating from within the palace arch portal */}
      <div
        style={{
          position: 'absolute',
          top: isMobile ? '5%' : '3%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: isMobile ? '90vw' : 'min(82vw, 1100px)',
          height: isMobile ? '65vh' : '72vh',
          background:
            'radial-gradient(ellipse 65% 55% at 50% 30%, rgba(217, 185, 110, 0.16) 0%, rgba(16, 57, 43, 0.22) 55%, transparent 75%)',
          filter: 'blur(45px)',
          pointerEvents: 'none',
        }}
      />

      {/* Scalable Vector Moorish Multi-Foil Arch Portal */}
      <svg
        viewBox={isMobile ? '0 0 576 1024' : '0 0 1440 900'}
        preserveAspectRatio="xMidYMid slice"
        style={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          inset: 0,
        }}
      >
        <defs>
          {/* Antique Champagne Gold Gradient for Gilded Arch Moldings */}
          <linearGradient id="archGoldAntique" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D9B96E" />
            <stop offset="25%" stopColor="#F8EBC6" />
            <stop offset="50%" stopColor="#B58B3B" />
            <stop offset="75%" stopColor="#E2C98A" />
            <stop offset="100%" stopColor="#8C651F" />
          </linearGradient>

          {/* Deep Gold Accent for Molding Chamfers */}
          <linearGradient id="archGoldDeep" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8C651F" />
            <stop offset="50%" stopColor="#D9B96E" />
            <stop offset="100%" stopColor="#5E4211" />
          </linearGradient>

          {/* Side Pillar Wall Vignette */}
          <linearGradient id="pillarShadeL" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#020C09" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#051D16" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#092A20" stopOpacity="0.2" />
          </linearGradient>

          <linearGradient id="pillarShadeR" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#020C09" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#051D16" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#092A20" stopOpacity="0.2" />
          </linearGradient>

          {/* Subtle Islamic Jaali Lattice Pattern (recessed, low contrast) */}
          <pattern id="jaaliLattice" width="36" height="36" patternUnits="userSpaceOnUse">
            <path
              d="M 18 0 L 36 18 L 18 36 L 0 18 Z"
              fill="none"
              stroke="#D9B96E"
              strokeWidth="0.5"
              strokeOpacity="0.08"
            />
            <circle cx="18" cy="18" r="5" fill="none" stroke="#D9B96E" strokeWidth="0.4" strokeOpacity="0.06" />
            <circle cx="0" cy="0" r="4" fill="none" stroke="#D9B96E" strokeWidth="0.4" strokeOpacity="0.06" />
            <circle cx="36" cy="0" r="4" fill="none" stroke="#D9B96E" strokeWidth="0.4" strokeOpacity="0.06" />
            <circle cx="0" cy="36" r="4" fill="none" stroke="#D9B96E" strokeWidth="0.4" strokeOpacity="0.06" />
            <circle cx="36" cy="36" r="4" fill="none" stroke="#D9B96E" strokeWidth="0.4" strokeOpacity="0.06" />
          </pattern>

          {/* Arch Ambient Drop Shadow */}
          <filter id="archDepthShadow" x="-10%" y="-5%" width="120%" height="110%">
            <feDropShadow dx="0" dy="12" stdDeviation="16" floodColor="#000000" floodOpacity="0.85" />
          </filter>
        </defs>

        {isMobile ? (
          /* ======================================================== */
          /* MOBILE PORTRAIT MOORISH PALACE ARCH (576 x 1024)         */
          /* ======================================================== */
          <g id="mobileMoorishPortal" filter="url(#archDepthShadow)">
            {/* Side Architectural Pillars & Recessed Jaali */}
            <rect x="0" y="0" width="46" height="1024" fill="url(#pillarShadeL)" />
            <rect x="0" y="0" width="46" height="1024" fill="url(#jaaliLattice)" />
            <rect x="530" y="0" width="46" height="1024" fill="url(#pillarShadeR)" />
            <rect x="530" y="0" width="46" height="1024" fill="url(#jaaliLattice)" />

            {/* Stepped Stone Outer Archway Molding */}
            <path
              d="M 38 1024 L 38 340 C 38 210, 85 145, 175 105 C 235 75, 270 50, 288 42 C 306 50, 341 75, 401 105 C 491 145, 538 210, 538 340 L 538 1024"
              fill="none"
              stroke="#041B13"
              strokeWidth="16"
            />

            {/* Outer Gilded Antique Gold Chamfer */}
            <path
              d="M 42 1024 L 42 340 C 42 215, 88 150, 177 110 C 236 78, 271 54, 288 46 C 305 54, 340 78, 399 110 C 488 150, 534 215, 534 340 L 534 1024"
              fill="none"
              stroke="url(#archGoldDeep)"
              strokeWidth="3.2"
              strokeLinecap="round"
            />

            {/* Inner Gilded Antique Gold Hairline */}
            <path
              d="M 50 1024 L 50 345 C 50 225, 95 160, 182 120 C 238 88, 272 64, 288 56 C 304 64, 338 88, 394 120 C 481 160, 526 225, 526 345 L 526 1024"
              fill="none"
              stroke="url(#archGoldAntique)"
              strokeWidth="1.5"
              opacity="0.9"
            />

            {/* Moorish Multi-Foil Scallop Cusps Framing the Upper Crown */}
            <path
              d="M 90 310 C 120 250, 160 205, 200 175 C 235 145, 265 95, 288 68 C 311 95, 341 145, 376 175 C 416 205, 456 250, 486 310"
              fill="none"
              stroke="url(#archGoldAntique)"
              strokeWidth="1.2"
              opacity="0.75"
            />
          </g>
        ) : (
          /* ======================================================== */
          /* DESKTOP WIDESCREEN MOORISH PALACE ARCH (1440 x 900)      */
          /* ======================================================== */
          <g id="desktopMoorishPortal" filter="url(#archDepthShadow)">
            {/* Side Architectural Pillars & Recessed Jaali */}
            <rect x="0" y="0" width="130" height="900" fill="url(#pillarShadeL)" />
            <rect x="0" y="0" width="130" height="900" fill="url(#jaaliLattice)" />
            <rect x="1310" y="0" width="130" height="900" fill="url(#pillarShadeR)" />
            <rect x="1310" y="0" width="130" height="900" fill="url(#jaaliLattice)" />

            {/* Stepped Stone Outer Archway Molding */}
            <path
              d="M 125 900 L 125 260 C 125 125, 360 65, 720 18 C 1080 65, 1315 125, 1315 260 L 1315 900"
              fill="none"
              stroke="#041B13"
              strokeWidth="22"
            />

            {/* Outer Gilded Antique Gold Chamfer */}
            <path
              d="M 132 900 L 132 260 C 132 132, 365 72, 720 25 C 1075 72, 1308 132, 1308 260 L 1308 900"
              fill="none"
              stroke="url(#archGoldDeep)"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Inner Gilded Antique Gold Hairline */}
            <path
              d="M 144 900 L 144 265 C 144 145, 375 84, 720 37 C 1065 84, 1296 145, 1296 265 L 1296 900"
              fill="none"
              stroke="url(#archGoldAntique)"
              strokeWidth="1.8"
              opacity="0.9"
            />

            {/* Moorish Multi-Foil Scallop Cusps Framing the Upper Crown */}
            <path
              d="M 230 240 C 310 180, 420 135, 530 100 C 625 70, 680 48, 720 42 C 760 48, 815 70, 910 100 C 1020 135, 1130 180, 1210 240"
              fill="none"
              stroke="url(#archGoldAntique)"
              strokeWidth="1.4"
              opacity="0.75"
            />
          </g>
        )}
      </svg>
    </div>
  );
};
