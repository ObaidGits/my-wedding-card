import React from 'react';
import { InvitationPublicView } from '@wedding/contracts';
import { EnvelopeBack } from './EnvelopeBack';
import { EnvelopeFlap } from './EnvelopeFlap';
import { EnvelopeFrontPocket } from './EnvelopeFrontPocket';
import { EmergingInvitationCard } from './EmergingInvitationCard';
import { GoldRibbon } from './GoldRibbon';
import { GuestGreeting } from './GuestGreeting';
import { WaxSeal } from './WaxSeal';
import { EnvelopeTransitionStage } from '../../../hooks/useEnvelopeAnimation';
import { CardThemeId, resolveInvitationContent } from '../../../services/invitationContent';

interface EnvelopeProps {
  invitation: InvitationPublicView;
  themeId?: CardThemeId;
  stage: EnvelopeTransitionStage;
  onOpen: () => void;
  isMobile?: boolean;
}

/**
 * Master 3D Royal Wedding Envelope Suite
 *
 * Implements physical envelope pocket mechanics with strict 3D layer order:
 * 1. Deep emerald back wall & inner lining (z-index: 2, translateZ: 0)
 * 2. Emerging Keepsake Card: slides UP out of pocket and soars (z-index: 10 / 35)
 * 3. Front Pocket & Side Folds + Guest Plaque (z-index: 16, translateZ: 2px)
 * 4. 3D Folding triangular flap with embossed botanical vines (z-index: 22 closed, 4 open)
 * 5. Silk satin GoldRibbon (z-index: 28, translateZ: 6px) — rests OVER flap & pocket
 * 6. Carmine Ruby WaxSeal (z-index: 32, translateZ: 10px) — seals the flap tip from ABOVE
 */
export const Envelope: React.FC<EnvelopeProps> = ({
  invitation,
  themeId = 'royal-ivory',
  stage,
  onOpen,
  isMobile = false,
}) => {
  const isFlapOpen = stage !== 'idle';
  const isBroken = stage !== 'idle';
  const isParted = stage !== 'idle';
  const isSoaring = stage === 'soaring' || stage === 'completed';

  const content = resolveInvitationContent(invitation);
  const guestName = content.guestDisplay;

  return (
    <div
      className="envelope-master-wrapper"
      style={{
        transform: isSoaring ? 'translateY(55px) scale(0.95)' : 'translateY(0) scale(1)',
        opacity: isSoaring ? 0 : 1,
        transition: 'transform 0.65s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.5s ease',
      }}
    >
      {/* Ambient Radial Golden Aura behind the envelope */}
      <div className="envelope-ambient-aura" />

      {/* Main Luxury Envelope Body Container */}
      <div className="envelope-leatherette-box">
        {/* Layer 1: Back Wall & Matching Emerald Lining */}
        <EnvelopeBack />

        {/* Layer 2: Authentic Wedding Invitation Card Insert (Rises out of pocket) */}
        <EmergingInvitationCard
          invitation={invitation}
          themeId={themeId}
          stage={stage}
          isMobile={isMobile}
        />

        {/* Layer 3: Front Pocket & Side Folds */}
        <EnvelopeFrontPocket />

        {/* Layer 4: 3D Folding Triangular Flap (sits over pocket mouth when closed, folds behind card when open) */}
        <EnvelopeFlap isOpen={isFlapOpen} />

        {/* Layer 5: 24K Champagne Gold Silk Satin Ribbon (always ABOVE closed flap) */}
        <GoldRibbon isParted={isParted} />

        {/* Layer 5.5: Raised Brass Guest Greeting Plaque (front of ribbon tails, cleanly below WaxSeal) */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            pointerEvents: 'none',
            zIndex: 30,
            transform: 'translateZ(8px)',
          }}
        >
          <GuestGreeting guestName={guestName} />
        </div>

        {/* Layer 6: Carmine Ruby Wax Seal (H&Z) sealing the flap tip on the outside */}
        <WaxSeal onClick={onOpen} isBroken={isBroken} />
      </div>
    </div>
  );
};
