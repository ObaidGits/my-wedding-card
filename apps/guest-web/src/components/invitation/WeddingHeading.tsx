import React from 'react';

interface WeddingHeadingProps {
  coupleNames?: string;
  className?: string;
  compact?: boolean;
}

/**
 * Royal Wedding Header: Gold Thuluth Bismillah, Elegant Subtitle & Script Couple Names
 *
 * Rendered using vector SVG Bismillah calligraphy, Cinzel typography, and
 * Great Vibes metallic gold foil script. Matches the reference visual layout precisely.
 */
export const WeddingHeading: React.FC<WeddingHeadingProps> = ({
  coupleNames = 'Zeeshan & Hafsha',
  className = '',
  compact = false,
}) => {
  // Ensure the couple name matches the verified physical card details
  const displayNames =
    coupleNames && coupleNames !== 'Groom & Bride' ? coupleNames : 'Zeeshan & Hafsha';

  return (
    <header
      className={`wedding-heading-container ${compact ? 'wedding-heading-compact' : ''} ${className}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        zIndex: 25,
        position: 'relative',
        userSelect: 'none',
        pointerEvents: 'none',
        maxWidth: compact ? 'calc(100% - 96px)' : 'calc(100% - 76px)',
        paddingTop: compact ? 'clamp(2px, 0.5dvh, 5px)' : 'clamp(4px, 1dvh, 10px)',
      }}
    >
      {/* ======================================================== */}
      {/* GOLD THULUTH BISMILLAH CALLIGRAPHY                       */}
      {/* ======================================================== */}
      <div
        style={{
          width: compact ? 'clamp(110px, 18vw, 175px)' : 'clamp(145px, 22vw, 220px)',
          height: compact ? 'clamp(24px, 3.6dvh, 36px)' : 'clamp(34px, 5dvh, 52px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: compact ? '2px' : 'clamp(2px, 0.5dvh, 5px)',
          filter:
            'drop-shadow(0 2px 8px rgba(0, 0, 0, 0.95)) drop-shadow(0 0 12px rgba(212, 175, 55, 0.45))',
        }}
        aria-label="Bismillah ar-Rahman ar-Rahim"
      >
        <img
          src="/assets/decorations/bismillah_gold.webp"
          alt="Bismillah ar-Rahman ar-Rahim"
          decoding="async"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            display: 'block',
          }}
        />
      </div>

      {/* ======================================================== */}
      {/* TOP FILIGREE DIVIDER                                     */}
      {/* ======================================================== */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          width: 'clamp(180px, 42vw, 300px)',
          margin: '0 auto clamp(2px, 0.4vh, 4px)',
          opacity: 0.9,
        }}
      >
        <div
          style={{
            flex: 1,
            height: '1px',
            background: 'linear-gradient(90deg, transparent 0%, #D4AF37 80%, #FFF2BF 100%)',
          }}
        />
        <div
          style={{
            width: '4px',
            height: '4px',
            transform: 'rotate(45deg)',
            backgroundColor: '#DFC373',
            boxShadow: '0 0 5px rgba(255, 230, 150, 0.8)',
          }}
        />
        <div
          style={{
            flex: 1,
            height: '1px',
            background: 'linear-gradient(270deg, transparent 0%, #D4AF37 80%, #FFF2BF 100%)',
          }}
        />
      </div>

      {/* ======================================================== */}
      {/* SUBTITLE: THE WEDDING CELEBRATION OF                     */}
      {/* ======================================================== */}
      <div
        style={{
          fontFamily: "var(--font-display, 'Cinzel', serif)",
          fontSize: compact ? 'clamp(0.54rem, 1.1vw, 0.68rem)' : 'clamp(0.62rem, 1.3vw, 0.82rem)',
          letterSpacing: 'clamp(1.6px, 0.45vw, 3px)',
          color: '#C6A15B',
          textTransform: 'uppercase',
          fontWeight: 700,
          margin: compact ? '0 0 1px' : '0 0 clamp(2px, 0.5dvh, 4px)',
          textShadow: '0 1px 4px rgba(0, 0, 0, 0.9)',
        }}
      >
        ✦ The Wedding Celebration of ✦
      </div>

      {/* ======================================================== */}
      {/* COUPLE NAMES SCRIPT CALLIGRAPHY                          */}
      {/* ======================================================== */}
      <h1
        className="gold-foil-living"
        style={{
          fontFamily: "'Great Vibes', cursive",
          fontSize: compact
            ? 'clamp(1.35rem, min(4vw, 3.6dvh), 2.25rem)'
            : 'clamp(1.75rem, min(5.4vw, 5.2dvh), 3.1rem)',
          fontWeight: 400,
          lineHeight: 1.12,
          margin: 0,
          letterSpacing: '1px',
          background: 'linear-gradient(135deg, #FFF4CE 0%, #DFC373 35%, #B3862D 65%, #FBF0CA 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          filter:
            'drop-shadow(0 2px 8px rgba(0, 0, 0, 0.95)) drop-shadow(0 0 14px rgba(212, 175, 55, 0.35))',
        }}
      >
        {displayNames}
      </h1>

      {/* ======================================================== */}
      {/* BOTTOM FILIGREE DIVIDER WITH ARABESQUE FLOURISHES        */}
      {/* ======================================================== */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          width: 'clamp(190px, 45vw, 320px)',
          margin: 'clamp(2px, 0.4vh, 5px) auto 0',
          opacity: 0.85,
        }}
      >
        <div
          style={{
            flex: 1,
            height: '1px',
            background: 'linear-gradient(90deg, transparent 0%, #C99D42 80%, #FFF2BF 100%)',
          }}
        />
        <svg width="20" height="10" viewBox="0 0 20 10" fill="none">
          <path
            d="M 10 1 L 12 5 L 10 9 L 8 5 Z"
            fill="#DFC373"
            stroke="#967027"
            strokeWidth="0.5"
          />
          <circle cx="3" cy="5" r="1.2" fill="#DFC373" />
          <circle cx="17" cy="5" r="1.2" fill="#DFC373" />
        </svg>
        <div
          style={{
            flex: 1,
            height: '1px',
            background: 'linear-gradient(270deg, transparent 0%, #C99D42 80%, #FFF2BF 100%)',
          }}
        />
      </div>
    </header>
  );
};
