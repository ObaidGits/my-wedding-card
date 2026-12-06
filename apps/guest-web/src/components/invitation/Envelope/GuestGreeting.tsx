import React from 'react';

interface GuestGreetingProps {
  guestName: string;
  className?: string;
}

/**
 * Notched Octagonal Baroque Guest Greeting Plaque
 *
 * Renders the personalized guest inscription on the lower half of the envelope.
 * Completely code-based with dynamic live text support, gilded cartouche corners,
 * and delicate gold flourish accents.
 */
export const GuestGreeting: React.FC<GuestGreetingProps> = ({
  guestName,
  className = '',
}) => {
  const displayName = guestName || 'Dear Honored Guest';

  return (
    <div
      className={`envelope-guest-plaque ${className}`}
      style={{
        position: 'relative',
        width: '84%',
        maxWidth: '420px',
        margin: '0 auto clamp(6px, min(2.2cqi, 3cqh), 14px)',
        background: 'linear-gradient(180deg, #042217 0%, #02140D 100%)',
        border: '1.4px solid #C6A15B',
        borderRadius: '6px',
        boxShadow:
          '0 8px 24px rgba(0, 0, 0, 0.85), inset 0 0 16px rgba(0, 0, 0, 0.9), 0 0 10px rgba(198, 161, 91, 0.25)',
        padding: 'clamp(4px, min(1.3cqi, 2cqh), 8px) clamp(10px, 3cqi, 22px)',
        textAlign: 'center',
        zIndex: 30,
        boxSizing: 'border-box',
        userSelect: 'none',
      }}
    >
      {/* Decorative Notched Corner Brackets (Vector SVG) */}
      <div
        style={{
          position: 'absolute',
          inset: '3px',
          border: '1px solid rgba(212, 175, 55, 0.4)',
          borderRadius: '4px',
          pointerEvents: 'none',
        }}
      />

      {/* Top Header: EXCLUSIVELY PRESENTED TO */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          fontFamily: "var(--font-display, 'Cinzel', serif)",
          fontSize: 'clamp(0.48rem, 1.65cqi, 0.62rem)',
          letterSpacing: 'clamp(1.2px, 0.4cqi, 2.6px)',
          color: '#C6A15B',
          textTransform: 'uppercase',
          fontWeight: 600,
          marginBottom: '1px',
        }}
      >
        <span>&mdash;</span>
        <span>EXCLUSIVELY PRESENTED TO</span>
        <span>&mdash;</span>
      </div>

      {/* Primary Guest Name */}
      <div
        style={{
          fontFamily: "var(--font-serif, 'Playfair Display', serif)",
          fontSize: 'clamp(0.88rem, 3.6cqi, 1.35rem)',
          fontWeight: 700,
          color: '#FFF2C6',
          letterSpacing: '0.4px',
          lineHeight: 1.2,
          textShadow: '0 2px 6px rgba(0, 0, 0, 0.95), 0 0 14px rgba(212, 175, 55, 0.45)',
        }}
      >
        {displayName}
      </div>

      {/* Delicate Gilded Footer Flourish Divider */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          color: '#C6A15B',
          fontSize: '0.58rem',
          opacity: 0.75,
          marginTop: '1px',
          lineHeight: 1,
        }}
        aria-hidden="true"
      >
        <span style={{ height: '1px', width: '20px', backgroundColor: '#C6A15B', opacity: 0.6 }} />
        <span>❖</span>
        <span style={{ height: '1px', width: '20px', backgroundColor: '#C6A15B', opacity: 0.6 }} />
      </div>
    </div>
  );
};
