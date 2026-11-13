import React, { useState } from 'react';
import { InvitationPublicView } from '@wedding/contracts';
import { royalAudio } from './AmbientAudio';
import { DimensionalWaxSeal, SatinRibbon } from './ornaments';
import { Sparkles, RotateCcw } from 'lucide-react';

interface RoyalEnvelopeProps {
  invitation: InvitationPublicView;
  onOpen: () => void;
  isOpened: boolean;
  onReplay?: () => void;
}

/**
 * Bespoke Moorish Velvet Wedding Envelope
 * Features:
 * - Handcrafted folded-paper construction in deep imperial emerald velvet (#081711)
 * - Authentic Moorish ogee arched flap with embossed 24k gold foil edge piping
 * - Embossed golden couple silhouette emblem under Islamic archway (crisp antialiased medal)
 * - Four corner gold filigree arabesque brackets
 * - Continuous antique gold satin ribbon band with outward parting unboxing physics
 * - 3D tactile molten gold wax seal with bespoke script monogram (𝓗 ❦ 𝓩) and laurel crest
 * - Addressed calligraphic guest plaque with dignified faith-oriented blessing
 * - Zero "ROYAL" advertising fluff
 * - No "Skip to Invitation" clutter
 */
export const RoyalEnvelope: React.FC<RoyalEnvelopeProps> = ({
  invitation,
  onOpen,
  isOpened,
  onReplay,
}) => {
  const [isOpening, setIsOpening] = useState(false);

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

    // 2. Flap swings open and physical card gracefully emerges
    // 3. Complete emergence and unveil the 3D card suite
    setTimeout(() => {
      onOpen();
      setIsOpening(false);
    }, 1150);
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
          borderRadius: '24px',
          background:
            'radial-gradient(ellipse at center, rgba(198, 161, 91, 0.28) 0%, transparent 72%)',
          filter: 'blur(22px)',
          pointerEvents: 'none',
        }}
      />

      {/* Main Velvet Envelope Pocket */}
      <div
        style={{
          position: 'relative',
          backgroundColor: '#081711', // Deep imperial emerald velvet noir
          borderRadius: '22px',
          border: '2px solid #C6A15B',
          boxShadow:
            '0 32px 75px -15px rgba(0, 0, 0, 0.85), 0 12px 32px -8px rgba(198, 161, 91, 0.35)',
          overflow: 'visible', // Ensure 3D opening flap swings freely
          padding: '1.5rem 1.15rem 1.75rem',
          textAlign: 'center',
          transition: 'transform 0.85s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.85s ease',
          transform: isOpening ? 'translateY(40px) scale(0.96)' : 'translateY(0) scale(1)',
          opacity: isOpening ? 0.35 : 1,
        }}
      >
        {/* Subtle Inset Gold Hairline Stitching Border */}
        <div
          style={{
            position: 'absolute',
            inset: '8px',
            border: '1px dashed rgba(198, 161, 91, 0.4)',
            borderRadius: '16px',
            pointerEvents: 'none',
          }}
        />

        {/* Four Moorish Arabesque Corner Ornaments */}
        <div
          style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            pointerEvents: 'none',
            opacity: 0.75,
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M 2 22 L 2 5 C 2 3.3, 3.3 2, 5 2 L 22 2 M 5 5 L 5 10 M 5 5 L 10 5"
              stroke="#C6A15B"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <circle cx="5" cy="5" r="1.5" fill="#FDEAA8" />
          </svg>
        </div>
        <div
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            pointerEvents: 'none',
            opacity: 0.75,
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M 22 22 L 22 5 C 22 3.3, 20.7 2, 19 2 L 2 2 M 19 5 L 19 10 M 19 5 L 14 5"
              stroke="#C6A15B"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <circle cx="19" cy="5" r="1.5" fill="#FDEAA8" />
          </svg>
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: '10px',
            left: '10px',
            pointerEvents: 'none',
            opacity: 0.75,
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M 2 2 L 2 19 C 2 20.7, 3.3 22, 5 22 L 22 22 M 5 19 L 5 14 M 5 19 L 10 19"
              stroke="#C6A15B"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <circle cx="5" cy="19" r="1.5" fill="#FDEAA8" />
          </svg>
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: '10px',
            right: '10px',
            pointerEvents: 'none',
            opacity: 0.75,
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M 22 2 L 22 19 C 22 20.7, 20.7 22, 19 22 L 2 22 M 19 19 L 19 14 M 19 19 L 14 19"
              stroke="#C6A15B"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <circle cx="19" cy="19" r="1.5" fill="#FDEAA8" />
          </svg>
        </div>

        {/* ======================================================== */}
        {/* SLIDING INVITATION CARD INSERT (PHYSICAL UNBOXING)        */}
        {/* ======================================================== */}
        <div
          style={{
            position: 'absolute',
            top: '28px',
            left: '20px',
            right: '20px',
            height: '420px',
            backgroundColor: '#FAF5EB',
            borderRadius: '16px',
            border: '2px solid #C6A15B',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.75)',
            zIndex: isOpening ? 28 : 2,
            padding: '1.25rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            transformOrigin: 'bottom center',
            transform: isOpening
              ? 'translateY(-165px) scale(1.04) rotate(-0.5deg)'
              : 'translateY(0) scale(0.96)',
            opacity: isOpening ? 1 : 0,
            transition: 'transform 0.95s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.35s ease',
            pointerEvents: 'none',
          }}
        >
          {/* Card Insert Inset Border */}
          <div
            style={{
              position: 'absolute',
              inset: '8px',
              border: '1px dashed rgba(198, 161, 91, 0.6)',
              borderRadius: '10px',
            }}
          />

          <p
            style={{
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontSize: '0.66rem',
              letterSpacing: '2.5px',
              color: '#704C10',
              fontWeight: 700,
              textTransform: 'uppercase',
              marginBottom: '0.45rem',
            }}
          >
            ✦ In the Name of Allah, the Most Compassionate ✦
          </p>

          <div
            style={{
              display: 'inline-block',
              backgroundColor:
                invitation.eventType === 'walima'
                  ? 'rgba(25, 57, 43, 0.08)'
                  : 'rgba(122, 28, 40, 0.08)',
              color: invitation.eventType === 'walima' ? '#19392B' : '#7A1C28',
              padding: '4px 18px',
              borderRadius: '16px',
              fontSize: '0.70rem',
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontWeight: 700,
              letterSpacing: '1.5px',
              textTransform: 'uppercase',
              marginBottom: '0.85rem',
              border: '1px solid rgba(198, 161, 91, 0.5)',
            }}
          >
            {invitation.eventType === 'walima'
              ? 'Walima Banquet Celebration'
              : 'Baraat Ceremony & Solemnization'}
          </div>

          <h3
            style={{
              fontFamily: "var(--font-serif, 'Playfair Display', serif)",
              fontSize: 'clamp(1.5rem, 5.2vw, 2.1rem)',
              color: '#2B1A02',
              fontWeight: 700,
              fontStyle: 'italic',
              margin: '0.1rem 0 0.4rem',
              lineHeight: 1.2,
            }}
          >
            {coupleNames}
          </h3>

          <p
            style={{
              fontFamily: "var(--font-serif, 'Playfair Display', serif)",
              fontSize: '0.82rem',
              fontStyle: 'italic',
              color: '#554A42',
              marginTop: '0.2rem',
              lineHeight: 1.45,
            }}
          >
            Together with their families, cordially invite you to celebrate their wedding union
          </p>
        </div>

        {/* ======================================================== */}
        {/* TOP FLAP ZONE: 3D Moorish Arched Flap Header            */}
        {/* ======================================================== */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '36px',
            marginBottom: '0.4rem',
          }}
        >
          {/* Authentic 3D Moorish Ogee Arched Flap with Gold Piping */}
          <svg
            viewBox="0 0 520 48"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              top: '-1.5rem',
              left: '-1.15rem',
              width: 'calc(100% + 2.3rem)',
              height: '48px',
              transformOrigin: 'top center',
              transform: isOpening ? 'rotateX(-180deg)' : 'rotateX(0deg)',
              transition: 'transform 0.95s cubic-bezier(0.2, 0.8, 0.2, 1)',
              zIndex: 30,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 6px 12px rgba(0, 0, 0, 0.7))',
            }}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="envMoorishGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#163426" />
                <stop offset="70%" stopColor="#0F251C" />
                <stop offset="100%" stopColor="#081711" />
              </linearGradient>
              <linearGradient id="envMoorishGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#C6A15B" />
                <stop offset="50%" stopColor="#FDEAA8" />
                <stop offset="100%" stopColor="#C6A15B" />
              </linearGradient>
            </defs>
            {/* Ogee Arch Silhouette - compact height so it never clips typography */}
            <path
              d="M 0 0 L 520 0 L 520 6 C 450 6, 380 12, 320 22 C 290 28, 272 36, 260 40 C 248 36, 230 28, 200 22 C 140 12, 70 6, 0 6 Z"
              fill="url(#envMoorishGrad)"
            />
            {/* Embossed gold foil edge border */}
            <path
              d="M 0 0 L 0 6 C 70 6, 140 12, 200 22 C 230 28, 248 36, 260 40 C 272 36, 290 28, 320 22 C 380 12, 450 6, 520 6 L 520 0"
              stroke="url(#envMoorishGold)"
              strokeWidth="2"
              fill="none"
            />
            {/* Delicate inner gold dashed stitching */}
            <path
              d="M 6 0 L 6 5 C 75 5, 142 11, 200 20 C 230 26, 248 33, 260 36 C 272 33, 290 26, 320 20 C 378 11, 445 5, 514 5 L 514 0"
              stroke="rgba(198, 161, 91, 0.45)"
              strokeWidth="0.8"
              strokeDasharray="4 4"
              fill="none"
            />
          </svg>
        </div>

        {/* ======================================================== */}
        {/* UPPER ZONE: Centered Couple Header & Arch Medallion      */}
        {/* ======================================================== */}
        <div
          style={{
            position: 'relative',
            zIndex: 12,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '0.85rem',
          }}
        >
          {/* Header Tag */}
          <p
            style={{
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontSize: '0.74rem',
              letterSpacing: '2.5px',
              textTransform: 'uppercase',
              color: '#C6A15B',
              marginBottom: '0.2rem',
              fontWeight: 700,
            }}
          >
            ✦ Wedding Celebration ✦
          </p>

          {/* Couple Names - Centered */}
          <h2
            className="gold-foil-living"
            style={{
              fontFamily: "var(--font-serif, 'Playfair Display', serif)",
              fontSize: 'clamp(1.6rem, 5.5vw, 2.35rem)',
              color: '#FFFDF9',
              fontWeight: 700,
              fontStyle: 'italic',
              margin: '0.1rem 0 0.65rem',
              lineHeight: 1.2,
              textAlign: 'center',
            }}
          >
            {coupleNames}
          </h2>

          {/* Golden Muslim Couple Silhouette Medallion under Islamic Arch - Centered */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px 16px',
              borderRadius: '18px',
              background:
                'radial-gradient(circle, rgba(198, 161, 91, 0.16) 0%, rgba(8, 23, 17, 0.6) 75%)',
              border: '1px solid rgba(198, 161, 91, 0.35)',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.45)',
            }}
          >
            <img
              src="/images/couple-silhouette-gold.png"
              alt="Hafsha & Zeeshan Arch Emblem"
              style={{
                width: 'auto',
                height: '84px',
                maxHeight: '84px',
                objectFit: 'contain',
                filter:
                  'drop-shadow(0 3px 10px rgba(198, 161, 91, 0.55)) drop-shadow(0 1px 3px rgba(0, 0, 0, 0.9))',
              }}
            />
          </div>
        </div>

        {/* ======================================================== */}
        {/* CENTERPIECE: Satin Ribbon & Antique Gold Wax Seal         */}
        {/* ======================================================== */}
        <div
          style={{
            position: 'relative',
            zIndex: 16,
            width: '100%',
            margin: '0.35rem 0 0.75rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Continuous Satin Ribbon Band stretching behind seal */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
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

            {/* Center 3D Antique Gold Wax Seal with Intertwined Ligature Crest */}
            <div style={{ position: 'relative', zIndex: 18 }}>
              <DimensionalWaxSeal
                onClick={handleOpenCeremony}
                isOpening={isOpening}
                size={96}
                monogram="H ❦ Z"
              />
            </div>
          </div>

          {/* Interactive Tap Prompt (Hugging Directly Below Wax Seal) */}
          <div
            onClick={handleOpenCeremony}
            className="animate-pulse-glow"
            style={{
              position: 'relative',
              zIndex: 19,
              marginTop: '0.45rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 24px',
              backgroundColor: 'rgba(198, 161, 91, 0.18)',
              border: '1.5px solid #C6A15B',
              borderRadius: '26px',
              color: '#F8F2E7',
              fontSize: 'clamp(0.78rem, 3.2vw, 0.85rem)',
              fontWeight: 700,
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              letterSpacing: '1.2px',
              cursor: 'pointer',
              userSelect: 'none',
              maxWidth: '92%',
              justifyContent: 'center',
              minHeight: '42px',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.5)',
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
            <Sparkles size={15} color="#C6A15B" />
            <span>{isOpening ? 'Opening Invitation...' : 'Touch Seal to Open'}</span>
          </div>
        </div>

        {/* ======================================================== */}
        {/* LOWER ZONE: Personalized Addressed Calling Plaque         */}
        {/* ======================================================== */}
        <div style={{ position: 'relative', zIndex: 12, marginTop: '0.85rem' }}>
          <div
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.04)',
              borderRadius: '16px',
              border: '1.2px solid rgba(198, 161, 91, 0.4)',
              padding: '1.1rem 1rem 1.25rem',
              maxWidth: '430px',
              margin: '0 auto',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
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
                fontSize: '0.85rem',
                fontStyle: 'italic',
                color: '#CBD5E1',
                marginTop: '0.45rem',
                lineHeight: 1.45,
                padding: '0 0.5rem',
              }}
            >
              United in Faith &amp; Gratitude, Awaiting Your Heartfelt Prayers &amp; Gracious
              Presence
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
