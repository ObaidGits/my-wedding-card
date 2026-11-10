import React, { useState } from 'react';
import { InvitationPublicView } from '@wedding/contracts';
import { royalAudio } from './AmbientAudio';
import { Sparkles, RotateCcw } from 'lucide-react';
import { CornerFlourish } from './FloralOrnaments';

interface RoyalEnvelopeProps {
  invitation: InvitationPublicView;
  onOpen: () => void;
  isOpened: boolean;
  onReplay?: () => void;
}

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

    // 1. Play seal break chime & seamlessly start palace acoustic Santoor
    royalAudio.playSealChime(true);

    // 2. Break wax seal with spark burst
    setTimeout(() => {
      setHasCracked(true);
    }, 250);

    // 3. Smooth transition to unveiled card
    setTimeout(() => {
      onOpen();
      setIsOpening(false);
      setHasCracked(false);
    }, 1000);
  };

  // If already opened, display royal replay action bar
  if (isOpened) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '1rem',
          animation: 'fadeIn 0.5s ease',
        }}
      >
        <button
          onClick={onReplay}
          style={{
            background:
              'linear-gradient(135deg, rgba(212, 175, 55, 0.2) 0%, rgba(13, 26, 21, 0.9) 100%)',
            border: '1.5px solid rgba(212, 175, 55, 0.5)',
            color: '#F7E8AA',
            padding: '8px 20px',
            borderRadius: '24px',
            fontSize: '0.82rem',
            fontFamily: "'Cinzel', serif",
            fontWeight: 700,
            letterSpacing: '1px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
            transition: 'all 0.25s ease',
            backdropFilter: 'blur(8px)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#D4AF37';
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(212, 175, 55, 0.35)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.5)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.3)';
          }}
        >
          <RotateCcw size={14} color="#D4AF37" />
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
        margin: '1.5rem auto 2.5rem',
        perspective: '1400px',
        animation: 'fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Outer Golden Glow Halo */}
      <div
        style={{
          position: 'absolute',
          inset: '-12px',
          borderRadius: '26px',
          background:
            'radial-gradient(ellipse at center, rgba(212, 175, 55, 0.22) 0%, transparent 72%)',
          filter: 'blur(20px)',
          pointerEvents: 'none',
        }}
      />

      {/* Main Velvet Envelope Sleeve */}
      <div
        style={{
          position: 'relative',
          backgroundColor: '#0A1713', // Deep royal emerald velvet
          borderRadius: '18px',
          border: '2px solid #C5A059',
          boxShadow:
            '0 30px 70px -15px rgba(0, 0, 0, 0.7), 0 12px 30px -8px rgba(197, 160, 89, 0.22)',
          overflow: 'hidden',
          padding: '2.5rem 1.5rem 2.25rem',
          textAlign: 'center',
          transition: 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.8s ease',
          transform: isOpening ? 'translateY(35px) scale(0.96)' : 'translateY(0) scale(1)',
          opacity: isOpening ? 0.35 : 1,
        }}
      >
        {/* Ornate Gold Filigree Corners */}
        <div style={{ position: 'absolute', top: '10px', left: '10px', pointerEvents: 'none' }}>
          <CornerFlourish position="top-left" size={26} color="#D4AF37" />
        </div>
        <div style={{ position: 'absolute', top: '10px', right: '10px', pointerEvents: 'none' }}>
          <CornerFlourish position="top-right" size={26} color="#D4AF37" />
        </div>
        <div style={{ position: 'absolute', bottom: '10px', left: '10px', pointerEvents: 'none' }}>
          <CornerFlourish position="bottom-left" size={26} color="#D4AF37" />
        </div>
        <div style={{ position: 'absolute', bottom: '10px', right: '10px', pointerEvents: 'none' }}>
          <CornerFlourish position="bottom-right" size={26} color="#D4AF37" />
        </div>

        {/* Inner Gold Hairline Inset Border */}
        <div
          style={{
            position: 'absolute',
            inset: '8px',
            border: '1px solid rgba(212, 175, 55, 0.35)',
            borderRadius: '12px',
            pointerEvents: 'none',
          }}
        />

        {/* Realistic Folding Flap (3D Perspective) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '145px',
            clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
            background: 'linear-gradient(180deg, #162B23 0%, #0A1713 100%)',
            borderBottom: '2px solid rgba(212, 175, 55, 0.55)',
            transformOrigin: 'top center',
            transition: 'transform 0.85s cubic-bezier(0.4, 0, 0.2, 1)',
            transform: isOpening ? 'rotateX(-165deg)' : 'rotateX(0deg)',
            zIndex: 10,
            boxShadow: '0 10px 24px rgba(0,0,0,0.5)',
          }}
        >
          {/* Subtle gold inner lining glimpse on the flap */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 50% 100%, rgba(212, 175, 55, 0.18) 0%, transparent 60%)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Royal Crest Monogram Badge */}
        <div
          style={{
            position: 'relative',
            zIndex: 12,
            marginTop: '0.25rem',
            marginBottom: '0.75rem',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              border: '1.5px solid #D4AF37',
              backgroundColor: 'rgba(212, 175, 55, 0.12)',
              color: '#F7E8AA',
              fontFamily: "'Cinzel', serif",
              fontWeight: 700,
              fontSize: '0.95rem',
              letterSpacing: '1px',
              boxShadow: '0 0 14px rgba(212, 175, 55, 0.3)',
            }}
          >
            H❦Z
          </div>
        </div>

        {/* Envelope Header */}
        <div style={{ position: 'relative', zIndex: 12 }}>
          <p
            style={{
              fontFamily: "'Cinzel', serif",
              fontSize: '0.78rem',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              color: '#D4AF37',
              marginBottom: '0.25rem',
              fontWeight: 700,
            }}
          >
            Royal Wedding Invitation
          </p>
          <h2
            className="gold-foil-text"
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 'clamp(1.5rem, 4.5vw, 2rem)',
              color: '#FFF8E7',
              fontWeight: 700,
              fontStyle: 'italic',
              margin: '0.2rem 0 1.25rem',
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
            border: '1.5px solid rgba(212, 175, 55, 0.32)',
            padding: '1.25rem 1rem',
            maxWidth: '400px',
            margin: '0 auto 1.5rem',
            backdropFilter: 'blur(6px)',
            boxShadow: '0 6px 20px rgba(0, 0, 0, 0.25)',
          }}
        >
          <p
            style={{
              fontFamily: "'Cinzel', serif",
              fontSize: '0.72rem',
              letterSpacing: '2.5px',
              textTransform: 'uppercase',
              color: '#C5A059',
              marginBottom: '0.4rem',
              fontWeight: 700,
            }}
          >
            Exclusively Presented To
          </p>
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 'clamp(1.25rem, 5vw, 1.7rem)',
              color: '#F7E8AA',
              fontWeight: 700,
              lineHeight: 1.25,
              wordBreak: 'break-word',
            }}
          >
            {guestDisplayName}
          </h1>
          <p
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: '0.85rem',
              fontStyle: 'italic',
              color: '#CBD5E1',
              marginTop: '0.45rem',
            }}
          >
            Two souls united in love, friendship & blessings
          </p>
        </div>

        {/* Center Wax Seal Area */}
        <div
          style={{
            position: 'relative',
            zIndex: 15,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            cursor: 'pointer',
            marginTop: '0.75rem',
          }}
          onClick={handleOpenCeremony}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenCeremony();
            }
          }}
          aria-label="Break royal wax seal and open wedding invitation"
        >
          {/* Animated Pulsing Ring & Spark Burst */}
          <div
            style={{
              position: 'relative',
              width: '98px',
              height: '98px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Spinning Golden Dashed Ring */}
            <div
              style={{
                position: 'absolute',
                inset: '-6px',
                borderRadius: '50%',
                border: '2px dashed rgba(212, 175, 55, 0.65)',
                animation: 'spin 18s linear infinite',
              }}
            />

            {/* Spark Burst on Break */}
            {hasCracked && (
              <div
                className="animate-seal-burst"
                style={{
                  position: 'absolute',
                  inset: '-16px',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle, rgba(255, 230, 130, 0.9) 0%, rgba(212, 175, 55, 0.5) 45%, transparent 75%)',
                  pointerEvents: 'none',
                  zIndex: 20,
                }}
              />
            )}

            {/* The 3D Wax Seal */}
            <div
              style={{
                width: '88px',
                height: '88px',
                borderRadius: '50%',
                backgroundColor: '#7A1C28', // Deep royal carmine wax
                background:
                  'radial-gradient(circle at 35% 32%, #A82E3C 0%, #7A1C28 55%, #4A0E17 100%)',
                boxShadow:
                  '0 10px 28px rgba(0, 0, 0, 0.6), inset 0 2px 4px rgba(255, 255, 255, 0.4), inset 0 -3px 6px rgba(0, 0, 0, 0.7), 0 0 20px rgba(212, 175, 55, 0.45)',
                border: '3px solid #C5A059',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease',
                transform: isOpening ? 'scale(1.18) rotate(12deg)' : 'scale(1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.08)';
                e.currentTarget.style.boxShadow =
                  '0 12px 32px rgba(0, 0, 0, 0.7), inset 0 2px 5px rgba(255, 255, 255, 0.5), 0 0 24px rgba(212, 175, 55, 0.6)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = isOpening
                  ? 'scale(1.18) rotate(12deg)'
                  : 'scale(1)';
                e.currentTarget.style.boxShadow =
                  '0 10px 28px rgba(0, 0, 0, 0.6), inset 0 2px 4px rgba(255, 255, 255, 0.4), inset 0 -3px 6px rgba(0, 0, 0, 0.7), 0 0 20px rgba(212, 175, 55, 0.45)';
              }}
            >
              {/* Embossed Gold Laurel & Monogram */}
              <div
                style={{
                  fontFamily: "'Cinzel', serif",
                  fontSize: '1.3rem',
                  fontWeight: 800,
                  color: '#F7E8AA',
                  textShadow: '0 1px 2px rgba(0,0,0,0.85), 0 0 10px rgba(212, 175, 55, 0.7)',
                  letterSpacing: '1px',
                }}
              >
                H & Z
              </div>
              <div
                style={{
                  fontSize: '0.55rem',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  color: '#E8C5B0',
                  fontWeight: 700,
                  marginTop: '1px',
                }}
              >
                SEAL
              </div>
            </div>
          </div>

          {/* Action Prompt */}
          <div
            style={{
              marginTop: '1.25rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '9px 22px',
              backgroundColor: 'rgba(212, 175, 55, 0.16)',
              border: '1.5px solid #D4AF37',
              borderRadius: '26px',
              color: '#F7E8AA',
              fontSize: '0.86rem',
              fontWeight: 700,
              fontFamily: "'Cinzel', serif",
              letterSpacing: '1.5px',
              boxShadow: '0 4px 18px rgba(212, 175, 55, 0.25)',
              animation: 'pulse 2.5s infinite',
            }}
          >
            <Sparkles size={16} color="#D4AF37" />
            <span>
              {isOpening ? 'Opening Royal Invitation...' : 'Touch Seal to Open Invitation'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
