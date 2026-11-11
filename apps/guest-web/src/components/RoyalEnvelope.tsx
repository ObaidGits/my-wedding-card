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
}

/**
 * Heirloom Velvet Wedding Envelope
 * Features:
 * - Dimensional folded-paper construction in deep emerald velvet (#0A1813)
 * - Authentic 3D triangular flap with inner gold foil liner and zero text collision
 * - Embossed golden couple silhouette emblem under Islamic archway
 * - Continuous antique gold satin ribbon band with outward parting animation
 * - 3D tactile antique gold wax seal stamped directly onto the ribbon center (no red plastic ball)
 * - Addressed calligraphic guest plaque
 * - Clean wording (zero "ROYAL" advertising fluff)
 */
export const RoyalEnvelope: React.FC<RoyalEnvelopeProps> = ({
  invitation,
  onOpen,
  isOpened,
  onReplay,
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
    }, 220);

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
          <span>Replay Unboxing Ceremony</span>
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '520px',
        margin: '1rem auto 2rem',
        perspective: '1400px',
        animation: 'fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Outer Golden Ambient Halo */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '20px',
          background:
            'radial-gradient(ellipse at center, rgba(198, 161, 91, 0.25) 0%, transparent 72%)',
          filter: 'blur(20px)',
          pointerEvents: 'none',
        }}
      />

      {/* Main Velvet Envelope Sleeve */}
      <div
        style={{
          position: 'relative',
          backgroundColor: '#0A1813', // Deep emerald velvet noir
          borderRadius: '20px',
          border: '2px solid #C6A15B',
          boxShadow:
            '0 32px 75px -15px rgba(0, 0, 0, 0.8), 0 12px 32px -8px rgba(198, 161, 91, 0.3)',
          overflow: 'visible', // Ensure 3D opening flap swings freely
          padding: '1.75rem 1.25rem 2rem',
          textAlign: 'center',
          transition: 'transform 0.85s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.85s ease',
          transform: isOpening ? 'translateY(40px) scale(0.96)' : 'translateY(0) scale(1)',
          opacity: isOpening ? 0.35 : 1,
        }}
      >
        {/* Subtle Inner Gold Hairline Inset Border */}
        <div
          style={{
            position: 'absolute',
            inset: '8px',
            border: '1px solid rgba(198, 161, 91, 0.35)',
            borderRadius: '14px',
            pointerEvents: 'none',
          }}
        />

        {/* ======================================================== */}
        {/* TOP FLAP ZONE: 3D Triangular Flap & Couple Silhouette */}
        {/* ======================================================== */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '110px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '0.5rem',
          }}
        >
          {/* Realistic 3D Triangular Flap with Antique Gold Embossed Edges */}
          <svg
            viewBox="0 0 520 110"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              top: '-1.75rem',
              left: '-1.25rem',
              width: 'calc(100% + 2.5rem)',
              height: '128px',
              transformOrigin: 'top center',
              transform: isOpening ? 'rotateX(-175deg)' : 'rotateX(0deg)',
              transition: 'transform 0.85s cubic-bezier(0.4, 0, 0.2, 1)',
              zIndex: 10,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 6px 14px rgba(0, 0, 0, 0.65))',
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
            <polygon points="0,0 520,0 260,118" fill="url(#envFlapGrad)" />
            {/* Embossed gold foil diagonal edges */}
            <polyline points="0,0 260,118 520,0" stroke="url(#envFlapGold)" strokeWidth="2" />
            <polyline
              points="8,0 260,110 512,0"
              stroke="rgba(198, 161, 91, 0.45)"
              strokeWidth="0.8"
              strokeDasharray="4 4"
            />
          </svg>

          {/* Golden Muslim Couple Silhouette Emblem under Islamic Archway */}
          <div
            style={{
              position: 'relative',
              zIndex: 12,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img
              src="/images/couple-silhouette-gold.png"
              alt="Hafsha & Zeeshan Silhouette"
              style={{
                width: '72px',
                height: '72px',
                objectFit: 'contain',
                filter:
                  'drop-shadow(0 2px 8px rgba(198, 161, 91, 0.5)) drop-shadow(0 1px 3px rgba(0, 0, 0, 0.8))',
              }}
            />
          </div>
        </div>

        {/* ======================================================== */}
        {/* CENTERPIECE: Satin Ribbon & Antique Gold Wax Seal */}
        {/* ======================================================== */}
        <div
          style={{
            position: 'relative',
            zIndex: 16,
            width: '100%',
            margin: '0.25rem 0 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Continuous Satin Ribbon Band stretching behind seal */}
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

          {/* Center 3D Antique Gold Wax Seal Stamped Over Ribbon */}
          <div style={{ position: 'relative', zIndex: 18 }}>
            <DimensionalWaxSeal
              onClick={handleOpenCeremony}
              isOpening={isOpening}
              hasCracked={hasCracked}
              size={92}
              monogram="H ❦ Z"
            />
          </div>
        </div>

        {/* ======================================================== */}
        {/* LOWER ZONE: Couple Announcement & Addressed Plaque */}
        {/* ======================================================== */}
        <div style={{ position: 'relative', zIndex: 12 }}>
          {/* Dignified Invitation Header */}
          <p
            style={{
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontSize: '0.74rem',
              letterSpacing: '2.5px',
              textTransform: 'uppercase',
              color: '#C6A15B',
              marginBottom: '0.25rem',
              fontWeight: 700,
            }}
          >
            Wedding Invitation
          </p>

          {/* Couple Names Centerpiece */}
          <h2
            className="gold-foil-living"
            style={{
              fontFamily: "var(--font-serif, 'Playfair Display', serif)",
              fontSize: 'clamp(1.5rem, 5.2vw, 2.2rem)',
              color: '#FFFDF9',
              fontWeight: 700,
              fontStyle: 'italic',
              margin: '0.2rem 0 1.15rem',
              lineHeight: 1.2,
            }}
          >
            {coupleNames}
          </h2>

          {/* Personalized Addressed Calling Plaque */}
          <div
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.04)',
              borderRadius: '16px',
              border: '1.2px solid rgba(198, 161, 91, 0.4)',
              padding: '1.15rem 1rem',
              maxWidth: '420px',
              margin: '0 auto 1.35rem',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-display, 'Cinzel', serif)",
                fontSize: '0.68rem',
                letterSpacing: '2.5px',
                textTransform: 'uppercase',
                color: '#C6A15B',
                marginBottom: '0.35rem',
                fontWeight: 700,
              }}
            >
              ✦ Exclusively Presented To ✦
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
                marginTop: '0.45rem',
              }}
            >
              Two souls united in love, faith & warm blessings
            </p>
          </div>

          {/* Elegant Open Prompt */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginTop: '0.5rem',
            }}
          >
            <div
              onClick={handleOpenCeremony}
              className="animate-pulse-glow"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 24px',
                backgroundColor: 'rgba(198, 161, 91, 0.16)',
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
              <span>{isOpening ? 'Opening Invitation...' : 'Tap Seal to Open'}</span>
            </div>

            {/* Accessible Direct Skip */}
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
    </div>
  );
};
