import React from 'react';
import { InvitationPublicView } from '@wedding/contracts';
import {
  BotanicalBorderFrame,
  LayeredArchFrame,
  OrnateArabesqueDivider,
} from '../../ornaments';
import { EnvelopeTransitionStage } from '../../../hooks/useEnvelopeAnimation';

import {
  CARD_THEMES,
  CardThemeId,
  resolveInvitationContent,
} from '../../../services/invitationContent';

interface EmergingInvitationCardProps {
  invitation: InvitationPublicView;
  themeId?: CardThemeId;
  stage: EnvelopeTransitionStage;
  isMobile?: boolean;
}

export const EmergingInvitationCard: React.FC<EmergingInvitationCardProps> = ({
  invitation,
  themeId = 'royal-ivory',
  stage,
  isMobile = false,
}) => {
  const content = resolveInvitationContent(invitation);
  const theme = CARD_THEMES[themeId] || CARD_THEMES['royal-ivory'];
  const isBaraat = content.mode === 'baraat';
  const isWalima = content.mode === 'walima';

  const familyLine = content.hostingHeader;
  const groomName = content.couple.groomFullName;
  const brideName = content.couple.brideFullName;
  const guestDisplayName = content.guestDisplay;

  const isEmerging = stage === 'emerging';
  const isSoaring = stage === 'soaring';

  // Physical motion styling
  let transformValue = 'translateX(-50%) translateY(60px)';
  let transitionValue = 'transform 0.85s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.3s ease';
  let opacityValue = 0;
  let zIndexValue = 10;

  if (stage === 'idle') {
    transformValue = 'translateX(-50%) translateY(60px)';
    opacityValue = 0;
  } else if (stage === 'unboxing') {
    transformValue = 'translateX(-50%) translateY(30px)';
    opacityValue = 1;
    transitionValue = 'transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.4s ease';
  } else if (isEmerging) {
    // Card slides smoothly UP out of the envelope pocket
    transformValue = isMobile
      ? 'translateX(-50%) translateY(clamp(-170px, -45vw, -220px))'
      : 'translateX(-50%) translateY(clamp(-200px, -30vh, -250px))';
    transitionValue = 'transform 0.95s cubic-bezier(0.18, 0.89, 0.32, 1.05)';
    opacityValue = 1;
    zIndexValue = 10;
  } else if (isSoaring) {
    // Card accelerates gracefully UP into the sky toward the camera
    transformValue = 'translateX(-50%) translateY(-125vh) scale(1.08) rotate(-0.5deg)';
    transitionValue = 'transform 0.72s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.45s 0.25s ease-out';
    opacityValue = 0.95;
    zIndexValue = 35;
  }

  return (
    <div
      className="emerging-invitation-card"
      style={{
        position: 'absolute',
        left: '50%',
        bottom: '8px',
        width: isMobile ? '86%' : '76%',
        maxWidth: '430px',
        aspectRatio: '1 / 1.46',
        transform: transformValue,
        transition: transitionValue,
        opacity: opacityValue,
        zIndex: zIndexValue,
        transformOrigin: 'bottom center',
        pointerEvents: 'none',
        boxSizing: 'border-box',
        filter: isSoaring
          ? 'drop-shadow(0 35px 50px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 35px rgba(212, 175, 55, 0.45))'
          : 'drop-shadow(0 15px 30px rgba(0, 0, 0, 0.75))',
      }}
      aria-hidden="true"
    >
      <BotanicalBorderFrame
        goldColor={theme.gold}
        leafColor={theme.leaf}
        blossomColor={theme.blossom}
        backgroundColor={theme.frameBg}
        style={{
          width: '100%',
          height: '100%',
          padding: 'clamp(4px, 1.2vw, 8px)',
        }}
      >
        <LayeredArchFrame
          goldColor={theme.gold}
          backgroundColor={theme.paperInner}
          edgeColor={theme.paperEdge}
          style={{
            width: '100%',
            height: '100%',
            padding:
              'clamp(1.4rem, 3.5vh, 2.2rem) clamp(0.6rem, 1.8vw, 1rem) clamp(0.4rem, 1.2vh, 0.8rem)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            textAlign: 'center',
          }}
        >
          {/* Invocation */}
          <div style={{ margin: '0 auto', textAlign: 'center', maxWidth: '340px' }}>
            <p
              style={{
                fontSize: 'clamp(0.55rem, 1.4vw, 0.65rem)',
                fontStyle: 'italic',
                fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                color: theme.goldDeep,
                fontWeight: 600,
                letterSpacing: '1px',
                textTransform: 'uppercase',
                margin: '0 0 1px',
              }}
            >
              ✦ In the Name of Allah ✦
            </p>
            <div
              style={{
                fontSize: 'clamp(0.50rem, 1.2vw, 0.60rem)',
                color: theme.textMuted,
                fontStyle: 'italic',
                fontFamily: "var(--font-serif, 'Noto Serif', serif)",
              }}
            >
              The Most Gracious, the Most Merciful
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', margin: '1px 0' }}>
            <OrnateArabesqueDivider width="100px" color={theme.gold} />
          </div>

          {/* Event Badge */}
          <div
            style={{
              display: 'inline-block',
              backgroundColor: isWalima
                ? theme.badgeWalimaBg
                : isBaraat
                  ? theme.badgeBaraatBg
                  : theme.badgeBothBg,
              color: isWalima
                ? theme.badgeWalimaText
                : isBaraat
                  ? theme.badgeBaraatText
                  : theme.badgeBothText,
              padding: '2px 12px',
              borderRadius: '20px',
              fontSize: 'clamp(0.52rem, 1.45vw, 0.62rem)',
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontWeight: 700,
              letterSpacing: '1px',
              textTransform: 'uppercase',
              margin: '1px auto',
              border: `1px solid ${theme.gold}75`,
              maxWidth: '90%',
            }}
          >
            {content.eventBadgeTitle}
          </div>

          {/* Parents Line */}
          <div style={{ margin: '1px 0' }}>
            <p
              style={{
                fontFamily: "var(--font-display, 'Cinzel', serif)",
                fontSize: 'clamp(0.68rem, 1.8vw, 0.78rem)',
                fontWeight: 700,
                color: theme.textPrimary,
                margin: '0 0 1px',
                letterSpacing: '0.5px',
              }}
            >
              {familyLine}
            </p>
            <p
              style={{
                fontSize: 'clamp(0.54rem, 1.3vw, 0.62rem)',
                fontStyle: 'italic',
                fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                color: theme.textSecondary,
                maxWidth: '360px',
                margin: '0 auto',
                lineHeight: 1.25,
              }}
            >
              {content.hostingIntro}
            </p>
          </div>

          {/* Guest Greeting Box */}
          <div
            style={{
              margin: '1px auto',
              padding: '3px 10px',
              background: `${theme.gold}14`,
              borderRadius: '8px',
              border: `1px dashed ${theme.gold}75`,
              maxWidth: '92%',
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-display, 'Cinzel', serif)",
                fontSize: 'clamp(0.48rem, 1.1vw, 0.54rem)',
                letterSpacing: '1.5px',
                color: theme.goldDeep,
                fontWeight: 700,
                textTransform: 'uppercase',
              }}
            >
              ✦ Exclusively Presented To ✦
            </div>
            <div
              style={{
                fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                fontSize: 'clamp(0.72rem, 2vw, 0.88rem)',
                fontWeight: 700,
                color: theme.textPrimary,
              }}
            >
              {guestDisplayName}
            </div>
          </div>

          {/* Couple Names in Living Gold Foil Typography */}
          <div style={{ margin: '2px 0' }}>
            <div
              style={{
                fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                fontSize: 'clamp(1.15rem, 3.4vw, 1.55rem)',
                fontWeight: 700,
                fontStyle: 'italic',
                color: theme.goldDeep,
                lineHeight: 1.1,
              }}
            >
              {isBaraat ? brideName : groomName}
            </div>
            <div
              style={{
                fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                fontSize: 'clamp(0.55rem, 1.3vw, 0.65rem)',
                fontStyle: 'italic',
                color: theme.goldDeep,
                margin: '1px 0',
              }}
            >
              weds
            </div>
            <div
              style={{
                fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                fontSize: 'clamp(1.15rem, 3.4vw, 1.55rem)',
                fontWeight: 700,
                fontStyle: 'italic',
                color: theme.goldDeep,
                lineHeight: 1.1,
              }}
            >
              {isBaraat ? groomName : brideName}
            </div>
          </div>

          {/* Quranic Verse */}
          <div style={{ margin: '1px auto', maxWidth: '340px' }}>
            <p
              style={{
                fontSize: 'clamp(0.50rem, 1.2vw, 0.58rem)',
                fontStyle: 'italic',
                fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                color: theme.textMuted,
                lineHeight: 1.25,
                margin: '0 0 1px',
              }}
            >
              {isBaraat
                ? content.wording.brideQuote.replace('\n', ' ')
                : content.wording.quranicVerse}
            </p>
            <span
              style={{
                fontSize: 'clamp(0.48rem, 1.1vw, 0.54rem)',
                color: theme.goldDeep,
                fontFamily: "var(--font-display, 'Cinzel', serif)",
                fontWeight: 700,
                letterSpacing: '1px',
              }}
            >
              {isBaraat ? '— WITH PRAYERS & WARM BLESSINGS —' : "— HOLY QUR'AN 30:21 —"}
            </span>
          </div>
        </LayeredArchFrame>
      </BotanicalBorderFrame>
    </div>
  );
};
