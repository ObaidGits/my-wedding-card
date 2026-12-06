import React from 'react';
import { InvitationPublicView } from '@wedding/contracts';
import { WeddingStage } from './invitation/WeddingStage';

import { CardThemeId } from '../services/invitationContent';

export interface RoyalEnvelopeProps {
  invitation: InvitationPublicView;
  themeId?: CardThemeId;
  onOpenCustomizer?: () => void;
  onOpen: () => void;
  isOpened: boolean;
  onReplay?: () => void;
  isCardArriving?: boolean;
}

/**
 * 100% Code-Based Royal Wedding Invitation & Envelope Masterpiece Experience
 *
 * Recreates the exact authentic palace environment, emerald leatherette envelope,
 * 24K gold satin ribbon, carmine ruby wax seal (H&Z), glowing touch button,
 * floral jasmine blossoms, hanging brass lanterns, and high-fidelity interactive ceremony.
 */
export const RoyalEnvelope: React.FC<RoyalEnvelopeProps> = ({
  invitation,
  themeId = 'royal-ivory',
  onOpenCustomizer,
  onOpen,
  isOpened,
  onReplay,
  isCardArriving = false,
}) => {
  return (
    <WeddingStage
      invitation={invitation}
      themeId={themeId}
      onOpenCustomizer={onOpenCustomizer}
      onOpen={onOpen}
      isOpened={isOpened}
      onReplay={onReplay}
      isCardArriving={isCardArriving}
    />
  );
};
