import React, { useState, useRef } from 'react';
import {
  Check,
  Navigation,
  FileText,
  Image as ImageIcon,
  MessageCircle,
  Sparkles,
  Heart,
  Clock,
  Users,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  CalendarPlus,
} from 'lucide-react';
import { InvitationPublicView } from '@wedding/contracts';
import { recordDownload } from '../services/api';
import { downloadCardAsPdf, downloadCardAsJpg } from '../services/cardCanvas';
import {
  CARD_THEMES,
  CardThemeId,
  downloadWeddingCalendar,
  resolveInvitationContent,
} from '../services/invitationContent';
import { CardTilt } from './CardTilt';
import { CountdownTimer } from './CountdownTimer';
import { BotanicalBorderFrame, LayeredArchFrame, OrnateArabesqueDivider } from './ornaments';

interface InvitationCardProps {
  invitation: InvitationPublicView;
  themeId?: CardThemeId;
  onReplay?: () => void;
  activeCardIndex?: number;
  onCardChange?: (index: number) => void;
  hideTabBar?: boolean;
  hideCardTurnControls?: boolean;
}

export type CardInsertId = 'invitation' | 'programme' | 'blessings';

export const indexToId: CardInsertId[] = ['invitation', 'programme', 'blessings'];

/**
 * Royal Botanical Heirloom 3-Page Keepsake Card Suite
 * Synchronized 1:1 with the 3-page downloadable PDF/JPG suite, supporting:
 * - Dynamic event modes: Baraat (Bride-side full), Walima (Groom-side full), Both (Full details of both families & events)
 * - Personalized guest name (blank defaults to "Honored Guest")
 * - Live customizable theme palettes
 */
export const InvitationCard: React.FC<InvitationCardProps> = ({
  invitation,
  themeId = 'royal-ivory',
  onReplay: _onReplay,
  activeCardIndex,
  onCardChange,
  hideTabBar = true,
  hideCardTurnControls = false,
}) => {
  const [activeCard, setActiveCard] = useState<CardInsertId>('invitation');

  const currentCard =
    activeCardIndex !== undefined ? indexToId[activeCardIndex] || 'invitation' : activeCard;

  const handleSelectCard = (id: CardInsertId) => {
    setActiveCard(id);
    if (onCardChange) {
      const idx = indexToId.indexOf(id);
      if (idx !== -1) onCardChange(idx);
    }
  };

  // Touch Swipe Gesture Tracking for Mobile
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches && e.touches[0]) {
      touchStartX.current = e.touches[0].clientX;
      touchStartY.current = e.touches[0].clientY;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    if (!e.changedTouches || !e.changedTouches[0]) return;
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    const diffY = touchStartY.current - e.changedTouches[0].clientY;

    if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
      const currentIndex = indexToId.indexOf(currentCard);
      if (diffX > 0 && currentIndex < indexToId.length - 1) {
        const nextId = indexToId[currentIndex + 1];
        if (nextId) handleSelectCard(nextId);
      } else if (diffX < 0 && currentIndex > 0) {
        const prevId = indexToId[currentIndex - 1];
        if (prevId) handleSelectCard(prevId);
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingJpg, setDownloadingJpg] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [downloadCount, setDownloadCount] = useState(invitation.downloadCount);

  const content = resolveInvitationContent(invitation);
  const theme = CARD_THEMES[themeId] || CARD_THEMES['royal-ivory'];
  const isBaraat = content.mode === 'baraat';
  const isWalima = content.mode === 'walima';
  const isBoth = content.mode === 'both';

  // Handle PDF Download (3-Page Suite)
  const handleDownloadPdf = async () => {
    try {
      setDownloadingPdf(true);
      setDownloadError(null);
      await downloadCardAsPdf(invitation, themeId);
      if (invitation.token && invitation.token !== 'PUBLIC-INVITE') {
        await recordDownload(invitation.token).catch(() => null);
      }
      setDownloadCount((prev) => prev + 1);
      setDownloadSuccess('PDF saved! Check your Downloads folder.');
      setTimeout(() => setDownloadSuccess(null), 5000);
    } catch (err) {
      console.error('PDF Download error:', err);
      setDownloadError('Could not save PDF right now. Please try again.');
      setTimeout(() => setDownloadError(null), 5000);
    } finally {
      setDownloadingPdf(false);
    }
  };

  // Handle Image Download (Full 3-Card Suite Image)
  const handleDownloadJpg = async () => {
    try {
      setDownloadingJpg(true);
      setDownloadError(null);
      await downloadCardAsJpg(invitation, themeId);
      if (invitation.token && invitation.token !== 'PUBLIC-INVITE') {
        await recordDownload(invitation.token).catch(() => null);
      }
      setDownloadCount((prev) => prev + 1);
      setDownloadSuccess('Image saved! Check your Downloads / Gallery.');
      setTimeout(() => setDownloadSuccess(null), 5000);
    } catch (err) {
      console.error('Image Download error:', err);
      setDownloadError('Could not save image right now. Please try again.');
      setTimeout(() => setDownloadError(null), 5000);
    } finally {
      setDownloadingJpg(false);
    }
  };

  // WhatsApp Blessing Helper
  const handleSendWhatsAppBlessing = (phone?: string) => {
    if (!phone) return;
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (!cleanPhone) return;
    const blessing = `Assalam-o-Alaikum, Warmest congratulations and heartfelt prayers for the wedding of ${content.couple.coupleDisplayName}! — ${content.guestDisplay}`;
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(blessing)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const inserts: { id: CardInsertId; num: string; label: string; icon: React.ReactNode }[] = [
    { id: 'invitation', num: 'I', label: 'Invitation', icon: <Heart size={13} /> },
    { id: 'programme', num: 'II', label: 'Programme & Venue', icon: <Clock size={13} /> },
    { id: 'blessings', num: 'III', label: 'Blessings & Keepsake', icon: <Users size={13} /> },
  ];

  const badgeBg = isWalima ? theme.badgeWalimaBg : isBoth ? theme.badgeBothBg : theme.badgeBaraatBg;
  const badgeColor = isWalima
    ? theme.badgeWalimaText
    : isBoth
      ? theme.badgeBothText
      : theme.badgeBaraatText;

  const firstSpouse = isBaraat
    ? {
        name: content.couple.brideFullName,
        sub: `D/o ${content.brideFamily.fatherName} • ${content.brideFamily.address}`,
      }
    : {
        name: content.couple.groomFullName,
        sub: `S/o ${content.groomFamily.fatherName} • ${content.groomFamily.address}`,
      };

  const secondSpouse = isBaraat
    ? {
        name: content.couple.groomFullName,
        sub: `S/o ${content.groomFamily.fatherName} • ${content.groomFamily.shortAddress}`,
      }
    : isWalima
      ? {
          name: content.couple.brideFullName,
          sub: `D/o ${content.brideFamily.fatherName} • ${content.brideFamily.shortAddress}`,
        }
      : {
          name: content.couple.brideFullName,
          sub: `D/o ${content.brideFamily.fatherName} • ${content.brideFamily.address}`,
        };

  return (
    <div
      style={{
        width: 'var(--card-width)',
        height: 'var(--card-height)',
        containerType: 'size',
        margin: '0 auto',
        position: 'relative',
        boxSizing: 'border-box',
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {!hideTabBar && (
        <nav
          aria-label="Wedding Card Suite Inserts"
          className="suite-insert-bar"
          style={{ marginBottom: '0.65rem' }}
        >
          {inserts.map((ins) => {
            const isActive = currentCard === ins.id;
            return (
              <button
                key={ins.id}
                onClick={() => handleSelectCard(ins.id)}
                className={`suite-insert-btn ${isActive ? 'active' : ''}`}
                role="tab"
                aria-selected={isActive}
              >
                {ins.icon}
                <span>
                  {ins.num} &bull; {ins.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Physical Card Deck Container */}
      <div
        className="card-deck-viewport"
        style={{ width: '100%', height: '100%', position: 'relative' }}
      >
        <CardTilt>
          <div
            key={`${currentCard}-${themeId}-${content.mode}`}
            className="animate-card-3d"
            style={{ width: '100%', height: '100%' }}
          >
            <BotanicalBorderFrame
              goldColor={theme.gold}
              leafColor={theme.leaf}
              blossomColor={theme.blossom}
              backgroundColor={theme.frameBg}
              style={{ width: '100%', height: '100%' }}
            >
              <LayeredArchFrame
                goldColor={theme.gold}
                backgroundColor={theme.paperInner}
                edgeColor={theme.paperEdge}
                style={{ width: '100%', height: '100%' }}
              >
                {/* ======================================================== */}
                {/* CARD 1: THE WEDDING INVITATION ANNOUNCEMENT              */}
                {/* ======================================================== */}
                {currentCard === 'invitation' && (
                  <div
                    style={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-evenly',
                      textAlign: 'center',
                      gap: 'clamp(4px, 0.9cqh, 9px)',
                    }}
                  >
                    {/* Bismillah Invocation */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '2px',
                        margin: '0 auto',
                        maxWidth: '96%',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: "var(--font-arabic, 'Noto Naskh Arabic', serif)",
                          fontSize: 'clamp(1.18rem, 4.2cqi, 1.62rem)',
                          color: theme.goldDeep,
                          fontWeight: 700,
                          lineHeight: 1.18,
                        }}
                      >
                        {content.wording.bismillahArabic}
                      </div>
                      <div
                        style={{
                          fontSize: 'clamp(0.58rem, 1.85cqi, 0.82rem)',
                          color: theme.textMuted,
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          lineHeight: 1.22,
                        }}
                      >
                        ✦ {content.wording.bismillahEnglish} ✦
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2px' }}>
                        <OrnateArabesqueDivider width="145px" color={theme.gold} />
                      </div>
                    </div>

                    {/* Event Badge */}
                    <div
                      style={{
                        display: 'inline-block',
                        backgroundColor: badgeBg,
                        color: badgeColor,
                        padding: 'clamp(4px, 0.75cqh, 6px) clamp(14px, 3.6cqi, 20px)',
                        borderRadius: '22px',
                        fontSize: 'clamp(0.68rem, 2.05cqi, 0.86rem)',
                        fontFamily: "var(--font-display, 'Cinzel', serif)",
                        fontWeight: 700,
                        letterSpacing: 'clamp(0.6px, 0.25cqi, 1.3px)',
                        textTransform: 'uppercase',
                        margin: '0 auto',
                        border: `1.3px solid ${theme.gold}85`,
                        maxWidth: '96%',
                      }}
                    >
                      {content.eventBadgeTitle}
                    </div>

                    {/* Hosting Father(s) Announcement */}
                    <div>
                      <p
                        style={{
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          fontSize: isBoth
                            ? 'clamp(0.86rem, 2.7cqi, 1.14rem)'
                            : 'clamp(0.96rem, 3.0cqi, 1.26rem)',
                          fontWeight: 700,
                          color: theme.textPrimary,
                          marginBottom: '2px',
                          letterSpacing: '0.4px',
                          lineHeight: 1.2,
                        }}
                      >
                        {content.hostingHeader}
                      </p>
                      <p
                        style={{
                          fontSize: 'clamp(0.72rem, 2.1cqi, 0.88rem)',
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          color: theme.textSecondary,
                          maxWidth: '95%',
                          margin: '0 auto',
                          lineHeight: 1.25,
                        }}
                      >
                        {content.hostingIntro}
                      </p>
                    </div>

                    {/* Personalized Guest Greeting */}
                    <div
                      style={{
                        margin: '0 auto',
                        padding: 'clamp(5px, 1cqh, 9px) clamp(14px, 3.6cqi, 22px)',
                        background: `${theme.gold}12`,
                        borderRadius: '12px',
                        border: `1.2px dashed ${theme.gold}88`,
                        maxWidth: '94%',
                        width: 'fit-content',
                        minWidth: '72%',
                      }}
                    >
                      <div
                        style={{
                          fontSize: 'clamp(0.62rem, 1.75cqi, 0.74rem)',
                          textTransform: 'uppercase',
                          letterSpacing: '1.4px',
                          color: theme.goldDeep,
                          marginBottom: '1px',
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          fontWeight: 700,
                        }}
                      >
                        ✦ Exclusively Presented To ✦
                      </div>
                      <h2
                        style={{
                          fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                          fontSize: 'clamp(1.18rem, 4.0cqi, 1.72rem)',
                          fontWeight: 700,
                          color: theme.textPrimary,
                          letterSpacing: '0.3px',
                          wordBreak: 'break-word',
                          lineHeight: 1.14,
                        }}
                      >
                        {content.guestDisplay}
                      </h2>
                      {content.showAndFamily && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            marginTop: '2px',
                          }}
                        >
                          <div
                            style={{
                              width: '24px',
                              height: '1px',
                              background: `linear-gradient(90deg, transparent, ${theme.gold})`,
                            }}
                          />
                          <span
                            style={{
                              color: theme.goldDeep,
                              fontSize: 'clamp(0.76rem, 2.2cqi, 0.94rem)',
                              fontStyle: 'italic',
                              fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                              fontWeight: 600,
                            }}
                          >
                            &amp; Family
                          </span>
                          <div
                            style={{
                              width: '24px',
                              height: '1px',
                              background: `linear-gradient(90deg, ${theme.gold}, transparent)`,
                            }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Couple Names Centerpiece */}
                    <div>
                      <h1
                        style={{
                          fontFamily: "'Great Vibes', 'Playfair Display', cursive",
                          fontSize: 'clamp(1.75rem, 6.0cqi, 2.55rem)',
                          fontWeight: 400,
                          lineHeight: 1.05,
                          color: theme.goldDeep,
                          wordBreak: 'break-word',
                        }}
                      >
                        {firstSpouse.name}
                      </h1>
                      <p
                        style={{
                          fontSize: 'clamp(0.68rem, 1.95cqi, 0.84rem)',
                          color: theme.textSecondary,
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          margin: '2px auto',
                          lineHeight: 1.22,
                          maxWidth: '96%',
                        }}
                      >
                        {firstSpouse.sub}
                      </p>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '10px',
                          margin: '2px 0',
                        }}
                      >
                        <div
                          style={{
                            width: '32px',
                            height: '1px',
                            background: `linear-gradient(90deg, transparent, ${theme.gold})`,
                          }}
                        />
                        <span
                          style={{
                            fontStyle: 'italic',
                            fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                            fontSize: 'clamp(0.88rem, 2.5cqi, 1.12rem)',
                            color: theme.goldDeep,
                            fontWeight: 600,
                          }}
                        >
                          weds
                        </span>
                        <div
                          style={{
                            width: '32px',
                            height: '1px',
                            background: `linear-gradient(90deg, ${theme.gold}, transparent)`,
                          }}
                        />
                      </div>

                      <h1
                        style={{
                          fontFamily: "'Great Vibes', 'Playfair Display', cursive",
                          fontSize: 'clamp(1.75rem, 6.0cqi, 2.55rem)',
                          fontWeight: 400,
                          lineHeight: 1.05,
                          color: theme.goldDeep,
                          wordBreak: 'break-word',
                        }}
                      >
                        {secondSpouse.name}
                      </h1>
                      <p
                        style={{
                          fontSize: 'clamp(0.68rem, 1.95cqi, 0.84rem)',
                          color: theme.textSecondary,
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          margin: '2px auto',
                          lineHeight: 1.22,
                          maxWidth: '96%',
                        }}
                      >
                        {secondSpouse.sub}
                      </p>
                    </div>

                    {/* Sacred Verse / Bride Quote */}
                    <div
                      style={{
                        maxWidth: '95%',
                        margin: '0 auto',
                        padding: '0 4px',
                      }}
                    >
                      <p
                        style={{
                          fontSize: 'clamp(0.70rem, 2.0cqi, 0.85rem)',
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          color: theme.textSecondary,
                          lineHeight: 1.24,
                          textAlign: 'center',
                        }}
                      >
                        {isBaraat
                          ? content.wording.brideQuote.replace('\n', ' ')
                          : content.wording.quranicVerse}
                      </p>
                      <div
                        style={{
                          fontSize: 'clamp(0.60rem, 1.65cqi, 0.74rem)',
                          color: theme.goldDeep,
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          fontWeight: 700,
                          letterSpacing: '0.8px',
                          marginTop: '2px',
                          textAlign: 'center',
                        }}
                      >
                        {isBaraat ? '— With Prayers & Warm Blessings —' : "— Holy Qur'an 30:21 —"}
                      </div>
                    </div>

                    {/* Compact Date & Venue Summary Strip (Parity with PDF Page 1) */}
                    <div
                      style={{
                        margin: '0 auto',
                        width: '96%',
                        backgroundColor: theme.surfaceTint,
                        border: `1.2px solid ${theme.gold}75`,
                        borderRadius: '11px',
                        padding: 'clamp(5px, 0.9cqh, 8px) clamp(8px, 2cqi, 14px)',
                        fontSize: 'clamp(0.68rem, 1.95cqi, 0.83rem)',
                        color: theme.textPrimary,
                        lineHeight: 1.3,
                      }}
                    >
                      {isBoth ? (
                        <>
                          <div>
                            <strong style={{ color: theme.goldDeep }}>Nikah &amp; Baraat:</strong>{' '}
                            Sat, {content.baraat.dateFormatted} &bull; {content.baraat.hallName}
                          </div>
                          <div>
                            <strong style={{ color: theme.goldDeep }}>Tuaam-e-Walima:</strong> Mon,{' '}
                            {content.walima.dateFormatted} &bull; {content.walima.hallName}
                          </div>
                        </>
                      ) : isWalima ? (
                        <>
                          <div>
                            <strong style={{ color: theme.goldDeep }}>
                              {content.walima.day}, {content.walima.dateFormatted} &bull;{' '}
                              {content.walima.time}:
                            </strong>{' '}
                            {content.walima.hallName}
                          </div>
                          <div
                            style={{
                              fontSize: 'clamp(0.64rem, 1.8cqi, 0.78rem)',
                              color: theme.textSecondary,
                            }}
                          >
                            {content.walima.address}, {content.walima.cityStatePin}
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <strong style={{ color: theme.goldDeep }}>
                              {content.baraat.day}, {content.baraat.dateFormatted} &bull;{' '}
                              {content.baraat.time}:
                            </strong>{' '}
                            {content.baraat.hallName}
                          </div>
                          <div
                            style={{
                              fontSize: 'clamp(0.64rem, 1.8cqi, 0.78rem)',
                              color: theme.textSecondary,
                            }}
                          >
                            Nikaah: {content.baraat.nikahVenue} ({content.baraat.nikahTime}) &bull;{' '}
                            {content.baraat.address}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Bottom Card-Turn trigger */}
                    {!hideCardTurnControls && (
                      <div className="card-turn-control" style={{ justifyContent: 'center' }}>
                        <button
                          type="button"
                          onClick={() => handleSelectCard('programme')}
                          className="card-turn-btn primary"
                          aria-label="View Programme & Venue"
                        >
                          <span>Programme &amp; Venue</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* ======================================================== */}
                {/* CARD 2: CELEBRATION PROGRAMME & VENUE GUIDE              */}
                {/* ======================================================== */}
                {currentCard === 'programme' && (
                  <div
                    style={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      textAlign: 'center',
                      gap: 'clamp(4px, 0.8cqh, 7px)',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 'clamp(0.78rem, 2.35cqi, 1.00rem)',
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          textTransform: 'uppercase',
                          letterSpacing: '1.3px',
                          color: theme.goldDeep,
                          fontWeight: 700,
                          marginBottom: '2px',
                        }}
                      >
                        ✦{' '}
                        {isBoth
                          ? 'Celebration Programme & Venues'
                          : 'Celebration Programme & Venue'}{' '}
                        ✦
                      </div>
                      <div
                        style={{
                          fontSize: 'clamp(0.68rem, 1.9cqi, 0.82rem)',
                          color: theme.textSecondary,
                          fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                          marginBottom: '4px',
                        }}
                      >
                        For{' '}
                        <strong style={{ color: theme.textPrimary }}>{content.guestDisplay}</strong>{' '}
                        &bull; Host:{' '}
                        <strong style={{ color: theme.goldDeep }}>{content.hostingHeader}</strong>
                      </div>

                      <CountdownTimer
                        eventDate={content.countdownTargetDate}
                        eventTitle={content.countdownTargetTitle}
                      />
                    </div>

                    {isBoth ? (
                      /* BOTH EVENTS VIEW */
                      <>
                        <div style={{ display: 'flex', justifyContent: 'center', margin: '1px 0' }}>
                          <OrnateArabesqueDivider width="140px" color={theme.gold} />
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 'clamp(7px, 1.3cqh, 13px)',
                            width: '100%',
                            maxWidth: '98%',
                            margin: '0 auto',
                          }}
                        >
                          {/* Event I: Nikah & Baraat */}
                          <div
                            style={{
                              backgroundColor: theme.surfaceTint,
                              borderRadius: '12px',
                              border: `1.2px solid ${theme.gold}75`,
                              padding: 'clamp(8px, 1.4cqh, 13px) clamp(11px, 2.5cqi, 16px)',
                              textAlign: 'left',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '4px',
                                marginBottom: '5px',
                              }}
                            >
                              <span
                                style={{
                                  fontFamily: "var(--font-display, 'Cinzel', serif)",
                                  fontSize: 'clamp(0.72rem, 2.15cqi, 0.88rem)',
                                  fontWeight: 700,
                                  color: theme.badgeBaraatText,
                                }}
                              >
                                ✦ NIKAAH &amp; BARAAT ({content.brideFamily.fatherName})
                              </span>
                              <span
                                style={{
                                  fontSize: 'clamp(0.68rem, 1.95cqi, 0.82rem)',
                                  fontWeight: 700,
                                  color: theme.goldDeep,
                                }}
                              >
                                Sat, {content.baraat.dateFormatted}
                              </span>
                            </div>
                            <div
                              style={{
                                fontSize: 'clamp(0.69rem, 1.98cqi, 0.84rem)',
                                color: theme.textSecondary,
                                lineHeight: 1.44,
                              }}
                            >
                              {content.baraat.programme.map((item, idx) => (
                                <div key={idx}>
                                  <strong>{item.time}:</strong> {item.title}
                                </div>
                              ))}
                            </div>
                            <div
                              style={{
                                marginTop: '6px',
                                paddingTop: '6px',
                                borderTop: `1px dashed ${theme.gold}55`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '8px',
                              }}
                            >
                              <div
                                style={{
                                  fontSize: 'clamp(0.68rem, 1.95cqi, 0.82rem)',
                                  color: theme.textPrimary,
                                }}
                              >
                                <strong>{content.baraat.hallName}</strong> &bull;{' '}
                                {content.baraat.address}, {content.baraat.cityStatePin}
                              </div>
                              <div style={{ display: 'flex', gap: '5px', flexShrink: 0 }}>
                                <a
                                  href={content.baraat.googleMapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{
                                    flexShrink: 0,
                                    padding: '4px 10px',
                                    backgroundColor: theme.gold,
                                    color: '#FFFDF9',
                                    borderRadius: '16px',
                                    fontSize: 'clamp(0.64rem, 1.8cqi, 0.76rem)',
                                    fontWeight: 700,
                                    fontFamily: "var(--font-display, 'Cinzel', serif)",
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                  }}
                                >
                                  <Navigation size={11} /> Maps
                                </a>
                                <button
                                  type="button"
                                  onClick={() => downloadWeddingCalendar(content, 'baraat')}
                                  aria-label="Save Baraat date to calendar"
                                  style={{
                                    padding: '4px 9px',
                                    backgroundColor: theme.paperInner,
                                    color: theme.goldDeep,
                                    border: `1px solid ${theme.gold}80`,
                                    borderRadius: '16px',
                                    fontSize: 'clamp(0.64rem, 1.8cqi, 0.76rem)',
                                    fontWeight: 700,
                                    fontFamily: "var(--font-display, 'Cinzel', serif)",
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                  }}
                                >
                                  <CalendarPlus size={11} /> Save Date
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Event II: Tuaam-e-Walima */}
                          <div
                            style={{
                              backgroundColor: theme.surfaceTint,
                              borderRadius: '12px',
                              border: `1.2px solid ${theme.gold}75`,
                              padding: 'clamp(8px, 1.4cqh, 13px) clamp(11px, 2.5cqi, 16px)',
                              textAlign: 'left',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '4px',
                                marginBottom: '5px',
                              }}
                            >
                              <span
                                style={{
                                  fontFamily: "var(--font-display, 'Cinzel', serif)",
                                  fontSize: 'clamp(0.72rem, 2.15cqi, 0.88rem)',
                                  fontWeight: 700,
                                  color: theme.badgeWalimaText,
                                }}
                              >
                                ✦ TUAAM-E-WALIMA ({content.groomFamily.fatherName})
                              </span>
                              <span
                                style={{
                                  fontSize: 'clamp(0.68rem, 1.95cqi, 0.82rem)',
                                  fontWeight: 700,
                                  color: theme.goldDeep,
                                }}
                              >
                                Mon, {content.walima.dateFormatted}
                              </span>
                            </div>
                            <div
                              style={{
                                fontSize: 'clamp(0.69rem, 1.98cqi, 0.84rem)',
                                color: theme.textSecondary,
                                lineHeight: 1.44,
                              }}
                            >
                              {content.walima.programme.map((item, idx) => (
                                <div key={idx}>
                                  <strong>{item.time}:</strong> {item.title}
                                </div>
                              ))}
                            </div>
                            <div
                              style={{
                                marginTop: '6px',
                                paddingTop: '6px',
                                borderTop: `1px dashed ${theme.gold}55`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '8px',
                              }}
                            >
                              <div
                                style={{
                                  fontSize: 'clamp(0.68rem, 1.95cqi, 0.82rem)',
                                  color: theme.textPrimary,
                                }}
                              >
                                <strong>{content.walima.hallName}</strong> &bull;{' '}
                                {content.walima.address}, {content.walima.cityStatePin}
                              </div>
                              <div style={{ display: 'flex', gap: '5px', flexShrink: 0 }}>
                                <a
                                  href={content.walima.googleMapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{
                                    flexShrink: 0,
                                    padding: '4px 10px',
                                    backgroundColor: theme.gold,
                                    color: '#FFFDF9',
                                    borderRadius: '16px',
                                    fontSize: 'clamp(0.64rem, 1.8cqi, 0.76rem)',
                                    fontWeight: 700,
                                    fontFamily: "var(--font-display, 'Cinzel', serif)",
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                  }}
                                >
                                  <Navigation size={11} /> Maps
                                </a>
                                <button
                                  type="button"
                                  onClick={() => downloadWeddingCalendar(content, 'walima')}
                                  aria-label="Save Walima date to calendar"
                                  style={{
                                    padding: '4px 9px',
                                    backgroundColor: theme.paperInner,
                                    color: theme.goldDeep,
                                    border: `1px solid ${theme.gold}80`,
                                    borderRadius: '16px',
                                    fontSize: 'clamp(0.64rem, 1.8cqi, 0.76rem)',
                                    fontWeight: 700,
                                    fontFamily: "var(--font-display, 'Cinzel', serif)",
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                  }}
                                >
                                  <CalendarPlus size={11} /> Save Date
                                </button>
                              </div>
                            </div>
                          </div>

                          <div
                            style={{
                              fontSize: 'clamp(0.66rem, 1.88cqi, 0.80rem)',
                              color: theme.goldDeep,
                              fontStyle: 'italic',
                              fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                              padding: '4px 10px',
                              backgroundColor: `${theme.gold}10`,
                              borderRadius: '8px',
                              border: `1px solid ${theme.gold}40`,
                            }}
                          >
                            Insha Allah to be as per programme • Tap Maps above for live directions
                          </div>
                        </div>
                      </>
                    ) : (
                      /* SINGLE EVENT VIEW (Baraat OR Walima) */
                      <>
                        {(() => {
                          const ev = isWalima ? content.walima : content.baraat;
                          return (
                            <>
                              <div style={{ margin: '2px auto', textAlign: 'center' }}>
                                <div
                                  style={{
                                    fontSize: 'clamp(0.72rem, 2.15cqi, 0.90rem)',
                                    color: theme.textMuted,
                                    textTransform: 'uppercase',
                                    fontFamily: "var(--font-display, 'Cinzel', serif)",
                                    letterSpacing: '1.6px',
                                    fontWeight: 700,
                                  }}
                                >
                                  {ev.day}
                                </div>
                                <div
                                  style={{
                                    fontSize: 'clamp(1.04rem, 3.2cqi, 1.36rem)',
                                    fontWeight: 700,
                                    color: theme.textPrimary,
                                    letterSpacing: '0.8px',
                                    textTransform: 'uppercase',
                                    fontFamily: "var(--font-display, 'Cinzel', serif)",
                                    margin: '2px 0',
                                  }}
                                >
                                  {ev.dateFormatted}
                                </div>
                                <div
                                  style={{
                                    fontSize: 'clamp(0.76rem, 2.2cqi, 0.94rem)',
                                    color: theme.textSecondary,
                                  }}
                                >
                                  Dinner &amp; Reception: <strong>{ev.time}</strong>
                                </div>
                              </div>

                              <div style={{ display: 'flex', justifyContent: 'center' }}>
                                <OrnateArabesqueDivider width="140px" color={theme.gold} />
                              </div>

                              <div
                                style={{
                                  textAlign: 'left',
                                  maxWidth: '98%',
                                  margin: '0 auto',
                                  width: '100%',
                                  backgroundColor: theme.surfaceTint,
                                  borderRadius: '12px',
                                  border: `1.2px solid ${theme.gold}75`,
                                  padding: 'clamp(7px, 1.3cqh, 11px) clamp(11px, 2.5cqi, 16px)',
                                }}
                              >
                                {ev.programme.map((item, idx) => (
                                  <div
                                    key={idx}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      gap: '8px',
                                      padding: 'clamp(4px, 0.75cqh, 7px) 2px',
                                      borderBottom:
                                        idx === ev.programme.length - 1
                                          ? 'none'
                                          : `1px dashed ${theme.gold}45`,
                                      fontSize: 'clamp(0.74rem, 2.15cqi, 0.90rem)',
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontWeight: 700,
                                        color: theme.goldDeep,
                                        fontFamily: "var(--font-display, 'Cinzel', serif)",
                                        flexShrink: 0,
                                        fontSize: 'clamp(0.70rem, 2.0cqi, 0.84rem)',
                                      }}
                                    >
                                      {item.time}
                                    </span>
                                    <span
                                      style={{
                                        color: theme.textPrimary,
                                        textAlign: 'right',
                                        fontWeight: 600,
                                      }}
                                    >
                                      {item.title}
                                    </span>
                                  </div>
                                ))}
                              </div>

                              <div
                                style={{
                                  backgroundColor: theme.surfaceTint,
                                  borderRadius: '12px',
                                  border: `1.3px solid ${theme.gold}75`,
                                  padding: 'clamp(8px, 1.4cqh, 13px) clamp(11px, 2.5cqi, 16px)',
                                  maxWidth: '98%',
                                  margin: '0 auto',
                                  textAlign: 'center',
                                  width: '100%',
                                }}
                              >
                                <div
                                  style={{
                                    fontSize: 'clamp(0.68rem, 1.95cqi, 0.82rem)',
                                    color: theme.goldDeep,
                                    fontFamily: "var(--font-display, 'Cinzel', serif)",
                                    letterSpacing: '1.3px',
                                    textTransform: 'uppercase',
                                    fontWeight: 700,
                                  }}
                                >
                                  ✦ Wedding Venue Pavilion ✦
                                </div>
                                <h3
                                  style={{
                                    fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                                    fontSize: 'clamp(1.12rem, 3.4cqi, 1.44rem)',
                                    color: theme.textPrimary,
                                    fontWeight: 700,
                                    lineHeight: 1.18,
                                    margin: '3px 0',
                                  }}
                                >
                                  {ev.hallName}
                                </h3>
                                <p
                                  style={{
                                    fontSize: 'clamp(0.72rem, 2.05cqi, 0.86rem)',
                                    color: theme.textSecondary,
                                    margin: '2px 0 8px',
                                    lineHeight: 1.3,
                                  }}
                                >
                                  {ev.address},{' '}
                                  <strong style={{ color: theme.textPrimary }}>
                                    {ev.cityStatePin}
                                  </strong>
                                </p>

                                <div
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    flexWrap: 'wrap',
                                    gap: '8px',
                                  }}
                                >
                                  <a
                                    href={ev.googleMapsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                      padding: '6px 16px',
                                      backgroundColor: theme.gold,
                                      color: '#FFFDF9',
                                      borderRadius: '22px',
                                      fontSize: 'clamp(0.68rem, 1.95cqi, 0.82rem)',
                                      fontWeight: 700,
                                      fontFamily: "var(--font-display, 'Cinzel', serif)",
                                      letterSpacing: '0.6px',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '6px',
                                      textDecoration: 'none',
                                      minHeight: '32px',
                                    }}
                                  >
                                    <Navigation size={13} />
                                    Get Directions in Google Maps
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      downloadWeddingCalendar(
                                        content,
                                        isWalima ? 'walima' : 'baraat',
                                      )
                                    }
                                    style={{
                                      padding: '6px 14px',
                                      backgroundColor: theme.paperInner,
                                      color: theme.goldDeep,
                                      border: `1.2px solid ${theme.gold}80`,
                                      borderRadius: '22px',
                                      fontSize: 'clamp(0.68rem, 1.95cqi, 0.82rem)',
                                      fontWeight: 700,
                                      fontFamily: "var(--font-display, 'Cinzel', serif)",
                                      letterSpacing: '0.5px',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '6px',
                                      cursor: 'pointer',
                                      minHeight: '32px',
                                    }}
                                  >
                                    <CalendarPlus size={13} />
                                    Add to Calendar
                                  </button>
                                </div>
                              </div>
                            </>
                          );
                        })()}
                      </>
                    )}

                    {/* Bottom Card-Turn Button */}
                    {!hideCardTurnControls && (
                      <div className="card-turn-control">
                        <button
                          type="button"
                          onClick={() => handleSelectCard('invitation')}
                          className="card-turn-btn"
                          aria-label="Previous: Invitation"
                        >
                          <ArrowLeft size={14} />
                          <span>Invitation</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectCard('blessings')}
                          className="card-turn-btn primary"
                          aria-label="Next: Blessings & Keepsake"
                        >
                          <span>R.S.V.P. &amp; Download</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* ======================================================== */}
                {/* CARD 3: FAMILY BLESSINGS, R.S.V.P. & KEEPSAKE DOWNLOAD   */}
                {/* ======================================================== */}
                {currentCard === 'blessings' && (
                  <div
                    style={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      textAlign: 'center',
                      gap: 'clamp(4px, 0.8cqh, 7px)',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 'clamp(0.78rem, 2.3cqi, 0.98rem)',
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          textTransform: 'uppercase',
                          letterSpacing: '1.3px',
                          color: theme.goldDeep,
                          fontWeight: 700,
                          marginBottom: '3px',
                        }}
                      >
                        ✦ Family Compliments &amp; R.S.V.P. ✦
                      </div>
                      <p
                        style={{
                          fontSize: 'clamp(0.70rem, 2.0cqi, 0.86rem)',
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                          color: theme.textPrimary,
                          margin: '0 auto',
                          lineHeight: 1.28,
                        }}
                      >
                        “Barakallahu laka wa baraka ‘alaika wa jama‘a bainakuma fee khair.”
                      </p>
                      <p
                        style={{
                          fontSize: 'clamp(0.64rem, 1.8cqi, 0.76rem)',
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          color: theme.textSecondary,
                          margin: '2px auto 0',
                        }}
                      >
                        May Allah bless you and unite you both in goodness.
                      </p>
                    </div>

                    {/* Family Host & RSVP Cards (Strict Event Mode: Baraat = Bride's Father, Walima = Groom's Father, Both = Both) */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 'clamp(6px, 1cqh, 10px)',
                        width: '100%',
                        maxWidth: '98%',
                        margin: '0 auto',
                      }}
                    >
                      {/* BRIDE-SIDE (when Baraat or Both) */}
                      {(isBaraat || isBoth) && (
                        <div
                          style={{
                            backgroundColor: theme.surfaceTint,
                            borderRadius: '12px',
                            border: `1.2px solid ${theme.gold}75`,
                            padding: 'clamp(7px, 1.1cqh, 11px) clamp(10px, 2.4cqi, 15px)',
                          }}
                        >
                          <div
                            style={{
                              fontSize: 'clamp(0.62rem, 1.75cqi, 0.76rem)',
                              fontFamily: "var(--font-display, 'Cinzel', serif)",
                              color: theme.goldDeep,
                              fontWeight: 700,
                              letterSpacing: '0.9px',
                              textTransform: 'uppercase',
                            }}
                          >
                            {isBaraat
                              ? 'Hosted With Love • Bride’s Father'
                              : 'Bride Side • Nikaah & Baraat Host'}
                          </div>
                          <div
                            style={{
                              fontSize: 'clamp(0.92rem, 2.7cqi, 1.16rem)',
                              fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                              fontWeight: 700,
                              color: theme.textPrimary,
                              marginTop: '1px',
                            }}
                          >
                            {content.brideFamily.fatherName}
                          </div>
                          <div
                            style={{
                              fontSize: 'clamp(0.66rem, 1.85cqi, 0.78rem)',
                              color: theme.textSecondary,
                              lineHeight: 1.28,
                            }}
                          >
                            {content.brideFamily.address}
                          </div>
                          <div
                            style={{
                              marginTop: '4px',
                              padding: '4px 8px',
                              backgroundColor: `${theme.gold}14`,
                              borderRadius: '8px',
                              border: `1px dashed ${theme.gold}65`,
                              fontSize: 'clamp(0.66rem, 1.85cqi, 0.80rem)',
                              color: theme.textPrimary,
                              lineHeight: 1.3,
                            }}
                          >
                            <strong style={{ color: theme.goldDeep }}>R.S.V.P. (Bride):</strong>{' '}
                            {content.brideFamily.rsvpNames}
                          </div>
                        </div>
                      )}

                      {/* GROOM-SIDE (when Walima or Both) */}
                      {(isWalima || isBoth) && (
                        <div
                          style={{
                            backgroundColor: theme.surfaceTint,
                            borderRadius: '12px',
                            border: `1.2px solid ${theme.gold}75`,
                            padding: 'clamp(7px, 1.1cqh, 11px) clamp(10px, 2.4cqi, 15px)',
                          }}
                        >
                          <div
                            style={{
                              fontSize: 'clamp(0.62rem, 1.75cqi, 0.76rem)',
                              fontFamily: "var(--font-display, 'Cinzel', serif)",
                              color: theme.goldDeep,
                              fontWeight: 700,
                              letterSpacing: '0.9px',
                              textTransform: 'uppercase',
                            }}
                          >
                            {isWalima
                              ? 'Hosted With Warmth • Groom’s Father'
                              : 'Groom Side • Tuaam-e-Walima Host'}
                          </div>
                          <div
                            style={{
                              fontSize: 'clamp(0.92rem, 2.7cqi, 1.16rem)',
                              fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                              fontWeight: 700,
                              color: theme.textPrimary,
                              marginTop: '1px',
                            }}
                          >
                            {content.groomFamily.fatherName}
                          </div>
                          <div
                            style={{
                              fontSize: 'clamp(0.66rem, 1.85cqi, 0.78rem)',
                              color: theme.textSecondary,
                              lineHeight: 1.28,
                            }}
                          >
                            {content.groomFamily.address}
                          </div>
                          <div
                            style={{
                              fontSize: 'clamp(0.66rem, 1.85cqi, 0.80rem)',
                              lineHeight: 1.3,
                              marginTop: '2px',
                            }}
                          >
                            <strong style={{ color: theme.goldDeep, whiteSpace: 'nowrap' }}>
                              Mob: {content.groomFamily.phone.replace(/\s+/g, '\u00A0')}
                            </strong>
                          </div>
                          <div
                            style={{
                              marginTop: '4px',
                              padding: '4px 8px',
                              backgroundColor: `${theme.gold}14`,
                              borderRadius: '8px',
                              border: `1px dashed ${theme.gold}65`,
                              fontSize: 'clamp(0.66rem, 1.85cqi, 0.80rem)',
                              color: theme.textPrimary,
                              lineHeight: 1.3,
                            }}
                          >
                            <strong style={{ color: theme.goldDeep }}>R.S.V.P. (Groom):</strong>{' '}
                            {content.groomFamily.rsvpNames} &bull;{' '}
                            <em>{content.groomFamily.rsvpFooter}</em>
                          </div>
                        </div>
                      )}

                      {/* Single-event Summary Highlight so Page 3 stays rich with zero empty void */}
                      {!isBoth && (
                        <div
                          style={{
                            fontSize: 'clamp(0.68rem, 1.9cqi, 0.82rem)',
                            color: theme.textSecondary,
                            backgroundColor: theme.surfaceTint,
                            borderRadius: '10px',
                            border: `1px solid ${theme.gold}55`,
                            padding: '6px 12px',
                            lineHeight: 1.32,
                          }}
                        >
                          <strong style={{ color: theme.goldDeep }}>
                            {isBaraat ? 'Nikaah & Baraat:' : 'Tuaam-e-Walima:'}
                          </strong>{' '}
                          {isBaraat
                            ? `${content.baraat.day}, ${content.baraat.dateFormatted} • ${content.baraat.hallName} (${content.baraat.nikahVenue} after Asr)`
                            : `${content.walima.day}, ${content.walima.dateFormatted} at ${content.walima.time} • ${content.walima.hallName}`}
                        </div>
                      )}
                    </div>

                    {/* Keepsake Card Customization & Highlighted Download Box */}
                    <div
                      style={{
                        backgroundColor: theme.surfaceTint,
                        borderRadius: '12px',
                        border: `1.5px solid ${theme.gold}90`,
                        padding: 'clamp(7px, 1.2cqh, 12px) clamp(10px, 2.2cqi, 15px)',
                        maxWidth: '98%',
                        margin: '0 auto',
                        textAlign: 'center',
                        width: '100%',
                        boxShadow: `0 6px 18px ${theme.gold}1F`,
                      }}
                    >
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: 'clamp(0.68rem, 1.95cqi, 0.82rem)',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.9px',
                          color: theme.goldDeep,
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          marginBottom: '5px',
                        }}
                      >
                        <Sparkles size={13} color={theme.gold} />
                        Keepsake for {content.guestDisplay}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          gap: '7px',
                          justifyContent: 'center',
                          flexWrap: 'wrap',
                        }}
                      >
                        <button
                          type="button"
                          onClick={handleDownloadPdf}
                          disabled={downloadingPdf}
                          style={{
                            background: 'linear-gradient(135deg, #C6A15B 0%, #98732D 100%)',
                            color: '#FFFDF9',
                            border: 'none',
                            padding: '6px 14px',
                            borderRadius: '20px',
                            fontSize: 'clamp(0.68rem, 1.95cqi, 0.82rem)',
                            fontFamily: "var(--font-display, 'Cinzel', serif)",
                            fontWeight: 700,
                            cursor: downloadingPdf ? 'wait' : 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            minHeight: '34px',
                            boxShadow: '0 3px 10px rgba(152, 115, 45, 0.35)',
                          }}
                        >
                          <FileText size={13} />
                          {downloadingPdf ? 'Preparing PDF...' : 'Download PDF'}
                        </button>

                        <button
                          type="button"
                          onClick={handleDownloadJpg}
                          disabled={downloadingJpg}
                          style={{
                            backgroundColor: theme.paperInner,
                            color: theme.textPrimary,
                            border: `1.4px solid ${theme.gold}`,
                            padding: '6px 12px',
                            borderRadius: '20px',
                            fontSize: 'clamp(0.68rem, 1.95cqi, 0.82rem)',
                            fontFamily: "var(--font-display, 'Cinzel', serif)",
                            fontWeight: 700,
                            cursor: downloadingJpg ? 'wait' : 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            minHeight: '34px',
                          }}
                        >
                          <ImageIcon size={13} color={theme.goldDeep} />
                          {downloadingJpg ? 'Saving Image...' : 'Save as Image'}
                        </button>

                        {(isBaraat
                          ? content.brideFamily.whatsapp || content.groomFamily.whatsapp
                          : content.groomFamily.whatsapp) && (
                          <button
                            type="button"
                            onClick={() =>
                              handleSendWhatsAppBlessing(
                                isBaraat
                                  ? content.brideFamily.whatsapp || content.groomFamily.whatsapp
                                  : content.groomFamily.whatsapp,
                              )
                            }
                            style={{
                              backgroundColor: 'rgba(25, 57, 43, 0.12)',
                              color: '#19392B',
                              border: '1px solid #19392B',
                              borderRadius: '20px',
                              padding: '6px 11px',
                              fontSize: 'clamp(0.66rem, 1.85cqi, 0.78rem)',
                              fontWeight: 700,
                              fontFamily: "var(--font-display, 'Cinzel', serif)",
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              cursor: 'pointer',
                              minHeight: '34px',
                            }}
                          >
                            <MessageCircle size={12} />
                            Send Dua
                          </button>
                        )}
                      </div>

                      {downloadSuccess && (
                        <div
                          role="status"
                          style={{
                            marginTop: '4px',
                            color: '#19392B',
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                          }}
                        >
                          <Check size={13} /> {downloadSuccess}
                        </div>
                      )}

                      {downloadError && (
                        <div
                          role="alert"
                          style={{
                            marginTop: '4px',
                            color: '#7A1C28',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                          }}
                        >
                          {downloadError}
                        </div>
                      )}

                      {downloadCount > 0 && (
                        <div
                          style={{ marginTop: '3px', fontSize: '0.68rem', color: theme.textMuted }}
                        >
                          Downloaded {downloadCount} {downloadCount === 1 ? 'time' : 'times'}
                        </div>
                      )}
                    </div>

                    {/* Bottom Card-Turn Button */}
                    {!hideCardTurnControls && (
                      <div className="card-turn-control">
                        <button
                          type="button"
                          onClick={() => handleSelectCard('programme')}
                          className="card-turn-btn"
                          aria-label="Previous: Programme & Venue"
                        >
                          <ArrowLeft size={14} />
                          <span>Programme</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectCard('invitation')}
                          className="card-turn-btn primary"
                          aria-label="Return to Main Invitation"
                        >
                          <RotateCcw size={14} />
                          <span>Invitation</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </LayeredArchFrame>
            </BotanicalBorderFrame>
          </div>
        </CardTilt>
      </div>
    </div>
  );
};
