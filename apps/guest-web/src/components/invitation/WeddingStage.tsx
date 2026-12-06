import React, { useState, useEffect } from 'react';
import { InvitationPublicView } from '@wedding/contracts';
import { IslamicArch } from './IslamicArch';
import { FloralDecorations } from './FloralDecorations';
import { HangingLantern } from './HangingLantern';
import { TableSetting } from './TableSetting';
import { WeddingHeading } from './WeddingHeading';
import { WeddingFooter } from './WeddingFooter';
import { Envelope } from './Envelope/Envelope';
import { EnvelopeButton } from './Envelope/EnvelopeButton';
import { CardSuite3D } from '../CardSuite3D';
import { AudioControl } from '../controls/AudioControl';
import { FullscreenControl } from '../controls/FullscreenControl';
import { useEnvelopeAnimation } from '../../hooks/useEnvelopeAnimation';
import { CARD_THEMES, CardThemeId } from '../../services/invitationContent';
import { SlidersHorizontal } from 'lucide-react';

interface WeddingStageProps {
  invitation: InvitationPublicView;
  themeId?: CardThemeId;
  onOpenCustomizer?: () => void;
  onOpen: () => void;
  isOpened: boolean;
  onReplay?: () => void;
  isCardArriving?: boolean;
}

/**
 * 100% Code-Based Royal Wedding Invitation Stage
 *
 * Full recreation of the visual reference using React components, vector SVG artwork,
 * and pure CSS animations with zero full-screen raster background images.
 * Houses BOTH the Ceremonial Envelope and the Revealed 3-Card Keepsake Suite within
 * a single continuous, seamless architectural palace environment.
 */
export const WeddingStage: React.FC<WeddingStageProps> = ({
  invitation,
  themeId = 'royal-ivory',
  onOpenCustomizer,
  onOpen,
  isOpened,
  onReplay,
  isCardArriving = false,
}) => {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.innerWidth <= 768 || window.innerWidth < window.innerHeight
      : false,
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768 || window.innerWidth < window.innerHeight);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const { stage, startUnboxing, reset } = useEnvelopeAnimation({
    onComplete: onOpen,
    isOpened,
  });

  const coupleNames =
    invitation.coupleNames && invitation.coupleNames !== 'Groom & Bride'
      ? invitation.coupleNames
      : invitation.settings?.couple?.coupleDisplayName || 'Obaidullah & Hafsha';

  const handleCardReplay = () => {
    reset();
    onReplay?.();
  };

  const activeTheme = CARD_THEMES[themeId] || CARD_THEMES['royal-ivory'];

  return (
    <div
      className="wedding-stage-viewport"
      style={{
        background: `radial-gradient(ellipse 90% 70% at 50% 25%, ${activeTheme.stageAccent} 0%, #06140E 55%, #020806 100%)`,
      }}
    >
      {/* ======================================================== */}
      {/* 1. PALACE WALL & POLISHED GREEN MARBLE GROUND            */}
      {/* ======================================================== */}
      <div className="wedding-stage-wall" />
      <div className="wedding-stage-ground">
        <div className="wedding-stage-reflection" />
      </div>

      {/* ======================================================== */}
      {/* 2. ARCHITECTURAL MOORISH PALACE ARCHWAY                  */}
      {/* ======================================================== */}
      <IslamicArch isMobile={isMobile} />

      {/* ======================================================== */}
      {/* 3. SUSPENDED BRASS HANGING LANTERNS                      */}
      {/* ======================================================== */}
      <HangingLantern side="left" isMobile={isMobile} />
      <HangingLantern side="right" isMobile={isMobile} />

      {/* ======================================================== */}
      {/* 4. FLORAL JASMINE BLOSSOM DECORATIONS                    */}
      {/* ======================================================== */}
      <FloralDecorations isMobile={isMobile} />

      {/* ======================================================== */}
      {/* 5. TABLETOP FANOOS LANTERN & DRAPED SILK DUPATTA         */}
      {/* ======================================================== */}
      <TableSetting isMobile={isMobile} />

      {/* ======================================================== */}
      {/* 6. TOP-RIGHT CONTROLS & TOP-LEFT CUSTOMIZE BUTTON        */}
      {/* ======================================================== */}
      {onOpenCustomizer && (
        <button
          type="button"
          onClick={onOpenCustomizer}
          className="stage-customize-btn"
          aria-label="Customize Card Name, Events & Colors"
          title="Customize Card Name, Events & Colors"
          style={{
            left: isOpened
              ? 'calc(clamp(8px, 2.5vw, 24px) + clamp(36px, 4.5vw, 42px) + 8px)'
              : 'clamp(8px, 2.5vw, 24px)',
          }}
        >
          <SlidersHorizontal size={15} color="#C6A15B" aria-hidden="true" />
          <span className="customize-btn-label">Customize</span>
        </button>
      )}

      <div className="stage-control-group">
        <AudioControl />
        <FullscreenControl />
      </div>

      {/* ======================================================== */}
      {/* 7. MASTER RESPONSIVE COMPOSITION CANVAS (SCROLLABLE IF NEEDED) */}
      {/* ======================================================== */}
      <div
        className="wedding-stage-scroll"
        style={{
          overflowY: !isOpened && stage !== 'idle' ? 'hidden' : 'auto',
        }}
      >
        <div className="wedding-stage-canvas">
          {/* Top Section: Gold Bismillah Calligraphy & Wedding Heading */}
          <WeddingHeading coupleNames={coupleNames} compact={isOpened} />

          {/* Center Section: Either Envelope OR Revealed Card Suite */}
          {!isOpened ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                position: 'relative',
                zIndex: 20,
              }}
            >
              <Envelope
                invitation={invitation}
                themeId={themeId}
                stage={stage}
                onOpen={startUnboxing}
                isMobile={isMobile}
              />

              {/* Primary Illuminated Call-To-Action Button */}
              {stage === 'idle' && (
                <EnvelopeButton onClick={startUnboxing} />
              )}
            </div>
          ) : (
            <div
              className={isCardArriving ? 'animate-card-fly-down' : ''}
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                zIndex: 20,
              }}
            >
              <CardSuite3D
                invitation={invitation}
                themeId={themeId}
                onOpenCustomizer={onOpenCustomizer}
                onReplay={handleCardReplay}
              />
            </div>
          )}

          {/* Bottom Section: Reflected Blessings Floor Inscription */}
          <WeddingFooter coupleNames={coupleNames} />
        </div>
      </div>
    </div>
  );
};
