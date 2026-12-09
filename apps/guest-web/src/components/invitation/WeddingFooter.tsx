import React from 'react';

interface WeddingFooterProps {
  coupleNames?: string;
  className?: string;
}

/**
 * Royal Wedding Floor Inscription: Reflected Blessings, Love & Prayers
 *
 * Rests upon the polished emerald marble ground with subtle gold foil glow
 * and arabesque dividers, matching the reference images.
 */
export const WeddingFooter: React.FC<WeddingFooterProps> = ({
  coupleNames = 'Zeeshan & Hafsha',
  className = '',
}) => {
  const displayNames =
    coupleNames && coupleNames !== 'Groom & Bride' ? coupleNames : 'Zeeshan & Hafsha';

  return (
    <footer
      className={`wedding-footer-decor ${className}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 25,
        position: 'relative',
        userSelect: 'none',
        pointerEvents: 'none',
        padding: '0.1rem 0.5rem clamp(2px, 0.8dvh, 8px)',
        margin: '0 auto',
      }}
    >
      {/* Decorative Floor Divider */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          width: 'clamp(140px, 35vw, 220px)',
          marginBottom: '2px',
          opacity: 0.8,
        }}
      >
        <div
          style={{
            flex: 1,
            height: '1px',
            background: 'linear-gradient(90deg, transparent, #C6A15B)',
          }}
        />
        <svg width="12" height="6" viewBox="0 0 12 6" fill="none">
          <circle cx="6" cy="3" r="1.5" fill="#DFC373" />
        </svg>
        <div
          style={{
            flex: 1,
            height: '1px',
            background: 'linear-gradient(270deg, transparent, #C6A15B)',
          }}
        />
      </div>

      {/* Responsive Inscription: 3-line layout on mobile, 1-line on desktop */}
      <div
        className="wedding-footer-text"
        style={{
          fontFamily: "var(--font-display, 'Cinzel', serif)",
          color: '#C6A15B',
          textTransform: 'uppercase',
          fontWeight: 600,
          textAlign: 'center',
          textShadow: '0 1px 4px rgba(0, 0, 0, 0.95), 0 0 10px rgba(212, 175, 55, 0.35)',
          lineHeight: 1.45,
        }}
      >
        <span className="footer-line-desktop">
          Wedding Celebration of {displayNames} &bull; With Blessings, Love &amp; Prayers
        </span>
        <span className="footer-lines-mobile">
          <span
            style={{
              display: 'block',
              fontSize: 'clamp(0.5rem, 2vw, 0.62rem)',
              letterSpacing: '2px',
            }}
          >
            Wedding Celebration of
          </span>
          <span
            style={{
              display: 'block',
              fontSize: 'clamp(0.56rem, 2.3vw, 0.68rem)',
              letterSpacing: '2.5px',
              color: '#FFF2C6',
              fontWeight: 700,
            }}
          >
            {displayNames}
          </span>
          <span
            style={{
              display: 'block',
              fontSize: 'clamp(0.48rem, 1.8vw, 0.58rem)',
              letterSpacing: '1.5px',
              opacity: 0.9,
            }}
          >
            With Blessings, Love &amp; Prayers
          </span>
        </span>
      </div>
    </footer>
  );
};
