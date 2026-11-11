import React, { useState } from 'react';
import { InvitationPublicView } from '@wedding/contracts';
import { royalAudio } from './AmbientAudio';
import { DimensionalWaxSeal, SatinRibbon } from './ornaments';
import { Sparkles, RotateCcw, FastForward } from 'lucide-react';

interface RoyalEnvelopeProps {
  invitation: InvitationPublicView;
  onOpen: () => void;
  isOpened: boolean;
  onReplay?: () => void;
  onPetalBurst?: () => void;
}

/**
 * Royal Botanical Heirloom Velvet Envelope
 * Features:
 * - Dimensional folded-paper construction in deep royal emerald velvet (#0A1813)
 * - 3D realistic triangular flap with gold foil inner arabesque liner and no-clipping overflow
 * - Continuous antique gold satin ribbon band with outward parting animation
 * - 3D tactile carmine wax seal stamped directly onto the ribbon center
 * - Personalized calling plaque honoring the guest
 * - Accessible skip button (>= 44px touch target)
 */
export const RoyalEnvelope: React.FC<RoyalEnvelopeProps> = ({
  invitation,
  onOpen,
  isOpened,
  onReplay,
  onPetalBurst,
}) => {
  const [isOpening, setIsOpening] = useState(false);
  const [hasCracked, setHasCracked] = useState(false);

  const guestDisplayName = invitation.webGreeting || invitation.guestName || 'Honored Guest';
  const coupleNames =
    invitation.coupleNames && invitation.coupleNames !== 'Groom & Bride'
      ? invitation.coupleNames
      : invitation.settings?.couple?.coupleDisplayName || 'Hafsha & Zeeshan';

  const handleOpenCeremony = () => {
    if (isOpening || isOpened) return;
    setIsOpening(true);

    // 1. Play crystal Santoor chime & start background ambient melody
    royalAudio.playSealChime(true);

    // 2. Physical seal crack along organic fissure with spark burst
    setTimeout(() => {
      setHasCracked(true);
      if (onPetalBurst) onPetalBurst();
    }, 250);

    // 3. Complete emergence and unveil the invitation card
    setTimeout(() => {
      onOpen();
      setIsOpening(false);
      setHasCracked(false);
    }, 950);
  };

  const handleSkipDirectly = (e: React.MouseEvent) => {
    e.stopPropagation();
    royalAudio.playSealChime(true);
    if (onPetalBurst) onPetalBurst();
    onOpen();
  };

  // If already opened, display subtle replay control bar
  if (isOpened) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '12px',
          margin: '0.5rem auto 1rem',
          animation: 'fadeIn 0.5s ease',
        }}
      >
        <button
          onClick={onReplay}
          style={{
            background:
              'linear-gradient(135deg, rgba(198, 161, 91, 0.15) 0%, rgba(16, 37, 30, 0.95) 100%)',
            border: '1.5px solid rgba(198, 161, 91, 0.45)',
            color: '#F8F2E7',
            padding: '8px 22px',
            borderRadius: '24px',
            fontSize: '0.82rem',
            fontFamily: "var(--font-display, 'Cinzel', serif)",
            fontWeight: 700,
            letterSpacing: '1px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            minHeight: '44px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
            transition: 'all 0.25s ease',
            backdropFilter: 'blur(8px)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#C6A15B';
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(198, 161, 91, 0.35)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(198, 161, 91, 0.45)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.4)';
          }}
        >
          <RotateCcw size={14} color="#C6A15B" />
          <span>Replay Royal Envelope Ceremony</span>
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '540px',
        margin: '1rem auto 2rem',
        perspective: '1400px',
        animation: 'fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Outer Golden Glow Halo */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '18px',
          background:
            'radial-gradient(ellipse at center, rgba(198, 161, 91, 0.28) 0%, transparent 72%)',
          filter: 'blur(16px)',
          pointerEvents: 'none',
        }}
      />

      {/* Main Velvet Envelope Sleeve */}
      <div
        style={{
          position: 'relative',
          backgroundColor: '#0A1813', // Deep royal emerald velvet
          borderRadius: '18px',
          border: '2px solid #C6A15B',
          boxShadow:
            '0 32px 70px -15px rgba(0, 0, 0, 0.75), 0 12px 30px -8px rgba(198, 161, 91, 0.25)',
          overflow: 'visible', // Ensure 3D opening flap is not clipped
          padding: '2.5rem 1.25rem 2rem',
          textAlign: 'center',
          transition: 'transform 0.85s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.85s ease',
          transform: isOpening ? 'translateY(35px) scale(0.96)' : 'translateY(0) scale(1)',
          opacity: isOpening ? 0.35 : 1,
        }}
      >
        {/* Subtle Inner Gold Hairline Inset Border */}
        <div
          style={{
            position: 'absolute',
            inset: '8px',
            border: '1px solid rgba(198, 161, 91, 0.35)',
            borderRadius: '12px',
            pointerEvents: 'none',
          }}
        />

        {/* Realistic 3D Triangular Flap with Antique Gold Embossed Edges */}
        <svg
          viewBox="0 0 540 144"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '144px',
            transformOrigin: 'top center',
            transform: isOpening ? 'rotateX(-175deg)' : 'rotateX(0deg)',
            transition: 'transform 0.85s cubic-bezier(0.4, 0, 0.2, 1)',
            zIndex: 10,
            pointerEvents: 'none',
            filter: 'drop-shadow(0 8px 16px rgba(0, 0, 0, 0.65))',
          }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="envFlapGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#19392B" />
              <stop offset="70%" stopColor="#10251E" />
              <stop offset="100%" stopColor="#0A1813" />
            </linearGradient>
            <linearGradient id="envFlapGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C6A15B" />
              <stop offset="50%" stopColor="#F7E8AA" />
              <stop offset="100%" stopColor="#C6A15B" />
            </linearGradient>
          </defs>
          {/* Triangular flap body */}
          <polygon points="0,0 540,0 270,140" fill="url(#envFlapGrad)" />
          {/* Embossed gold foil borders along diagonal edges */}
          <polyline points="0,0 270,140 540,0" stroke="url(#envFlapGold)" strokeWidth="2.2" />
          <polyline
            points="8,0 270,132 532,0"
            stroke="rgba(198, 161, 91, 0.45)"
            strokeWidth="0.8"
            strokeDasharray="4 4"
          />
        </svg>

        {/* Royal Crest Monogram Badge */}
        <div
          style={{
            position: 'relative',
            zIndex: 12,
            marginTop: '0.25rem',
            marginBottom: '0.5rem',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              border: '1.5px solid #C6A15B',
              backgroundColor: 'rgba(198, 161, 91, 0.14)',
              color: '#F8F2E7',
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontWeight: 700,
              fontSize: '0.95rem',
              letterSpacing: '1px',
              boxShadow: '0 0 16px rgba(198, 161, 91, 0.3)',
            }}
          >
            H❦Z
          </div>
        </div>

        {/* Envelope Header Announcement */}
        <div style={{ position: 'relative', zIndex: 12 }}>
          <p
            style={{
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontSize: '0.74rem',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              color: '#C6A15B',
              marginBottom: '0.2rem',
              fontWeight: 700,
            }}
          >
            Royal Wedding Invitation
          </p>
          <h2
            className="gold-foil-text"
            style={{
              fontFamily: "var(--font-serif, 'Playfair Display', serif)",
              fontSize: 'clamp(1.4rem, 4.5vw, 2rem)',
              color: '#FFFDF9',
              fontWeight: 700,
              fontStyle: 'italic',
              margin: '0.2rem 0 1.15rem',
            }}
          >
            {coupleNames}
          </h2>
        </div>

        {/* Personalized Calling Card Plaque */}
        <div
          style={{
            position: 'relative',
            zIndex: 12,
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            borderRadius: '14px',
            border: '1.5px solid rgba(198, 161, 91, 0.35)',
            padding: '1.15rem 1rem',
            maxWidth: '410px',
            margin: '0 auto 1.25rem',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontSize: '0.7rem',
              letterSpacing: '2px',
              textTransform: 'uppercase',
              color: '#C6A15B',
              marginBottom: '0.35rem',
              fontWeight: 700,
            }}
          >
            Exclusively Presented To
          </p>
          <h1
            style={{
              fontFamily: "var(--font-serif, 'Playfair Display', serif)",
              fontSize: 'clamp(1.2rem, 4.8vw, 1.65rem)',
              color: '#F8F2E7',
              fontWeight: 700,
              lineHeight: 1.25,
              wordBreak: 'break-word',
            }}
          >
            {guestDisplayName}
          </h1>
          <p
            style={{
              fontFamily: "var(--font-serif, 'Playfair Display', serif)",
              fontSize: '0.84rem',
              fontStyle: 'italic',
              color: '#CBD5E1',
              marginTop: '0.4rem',
            }}
          >
            Two souls united in love, faith & warm blessings
          </p>
        </div>

        {/* Satin Ribbon Band with Wax Seal Stamped Directly in Center */}
        <div
          style={{
            position: 'relative',
            zIndex: 16,
            width: '100%',
            margin: '0.5rem 0 1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Continuous Ribbon Band stretching behind seal */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 14,
            }}
          >
            <SatinRibbon isOpened={isOpening} />
          </div>

          {/* Center 3D Wax Seal Stamped Directly Over the Ribbon */}
          <div style={{ position: 'relative', zIndex: 18 }}>
            <DimensionalWaxSeal
              onClick={handleOpenCeremony}
              isOpening={isOpening}
              hasCracked={hasCracked}
              size={92}
              monogram="H & Z"
            />
          </div>
        </div>

        {/* Action Prompt */}
        <div
          style={{
            position: 'relative',
            zIndex: 18,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            onClick={handleOpenCeremony}
            className="animate-pulse-glow"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 22px',
              backgroundColor: 'rgba(198, 161, 91, 0.18)',
              border: '1.5px solid #C6A15B',
              borderRadius: '26px',
              color: '#F8F2E7',
              fontSize: 'clamp(0.78rem, 3.2vw, 0.86rem)',
              fontWeight: 700,
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              letterSpacing: '1.2px',
              cursor: 'pointer',
              userSelect: 'none',
              maxWidth: '92%',
              justifyContent: 'center',
              minHeight: '44px',
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleOpenCeremony();
              }
            }}
          >
            <Sparkles size={16} color="#C6A15B" />
            <span>
              {isOpening ? 'Opening Royal Invitation...' : 'Touch Seal to Open Invitation'}
            </span>
          </div>

          {/* Accessible Skip Directly Action */}
          <button
            onClick={handleSkipDirectly}
            style={{
              marginTop: '0.75rem',
              background: 'transparent',
              border: 'none',
              color: '#919780',
              fontSize: '0.76rem',
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              letterSpacing: '1px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '8px 12px',
              minHeight: '44px',
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
              transition: 'color 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#F8F2E7';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#919780';
            }}
            title="Skip animation and open invitation immediately"
          >
            <FastForward size={13} />
            <span>Skip to Invitation</span>
          </button>
        </div>
      </div>
    </div>
  );
};
