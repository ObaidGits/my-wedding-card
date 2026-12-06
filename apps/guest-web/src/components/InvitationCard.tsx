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
  SlidersHorizontal,
} from 'lucide-react';
import { InvitationPublicView } from '@wedding/contracts';
import { recordDownload } from '../services/api';
import { downloadCardAsPdf, downloadCardAsJpg } from '../services/cardCanvas';
import {
  CARD_THEMES,
  CardThemeId,
  resolveInvitationContent,
} from '../services/invitationContent';
import { CardTilt } from './CardTilt';
import { CountdownTimer } from './CountdownTimer';
import { BotanicalBorderFrame, LayeredArchFrame, OrnateArabesqueDivider } from './ornaments';

interface InvitationCardProps {
  invitation: InvitationPublicView;
  themeId?: CardThemeId;
  onOpenCustomizer?: () => void;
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
  onOpenCustomizer,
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

  const badgeBg = isWalima
    ? theme.badgeWalimaBg
    : isBoth
      ? theme.badgeBothBg
      : theme.badgeBaraatBg;
  const badgeColor = isWalima
    ? theme.badgeWalimaText
    : isBoth
      ? theme.badgeBothText
      : theme.badgeBaraatText;

  const firstSpouse = isBaraat
    ? {
        name: content.couple.brideFullName,
        sub: `D/o ${content.brideFamily.parents} • ${content.brideFamily.address}`,
      }
    : {
        name: content.couple.groomFullName,
        sub: `S/o ${content.groomFamily.parents} • ${content.groomFamily.address}`,
      };

  const secondSpouse = isBaraat
    ? {
        name: content.couple.groomFullName,
        sub: `S/o ${content.groomFamily.parents} • ${content.groomFamily.shortAddress}`,
      }
    : isWalima
      ? {
          name: content.couple.brideFullName,
          sub: `D/o ${content.brideFamily.parents}`,
        }
      : {
          name: content.couple.brideFullName,
          sub: `D/o ${content.brideFamily.parents} • ${content.brideFamily.address}`,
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
                      justifyContent: 'space-between',
                      textAlign: 'center',
                      gap: 'clamp(2px, 0.5cqh, 5px)',
                    }}
                  >
                    {/* Bismillah Invocation */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '1px',
                        margin: '0 auto',
                        maxWidth: '94%',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: "var(--font-arabic, 'Noto Naskh Arabic', serif)",
                          fontSize: 'clamp(0.78rem, 2.5cqmin, 1.08rem)',
                          color: theme.goldDeep,
                          fontWeight: 700,
                          lineHeight: 1.18,
                        }}
                      >
                        {content.wording.bismillahArabic}
                      </div>
                      <div
                        style={{
                          fontSize: 'clamp(0.52rem, 1.75cqmin, 0.72rem)',
                          color: theme.textMuted,
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          lineHeight: 1.2,
                        }}
                      >
                        ✦ {content.wording.bismillahEnglish} ✦
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <OrnateArabesqueDivider width="120px" color={theme.gold} />
                      </div>
                    </div>

                    {/* Event Badge */}
                    <div
                      style={{
                        display: 'inline-block',
                        backgroundColor: badgeBg,
                        color: badgeColor,
                        padding: 'clamp(2px, 0.5cqh, 3px) clamp(10px, 3cqi, 14px)',
                        borderRadius: '20px',
                        fontSize: 'clamp(0.52rem, 1.85cqmin, 0.74rem)',
                        fontFamily: "var(--font-display, 'Cinzel', serif)",
                        fontWeight: 700,
                        letterSpacing: 'clamp(0.4px, 0.25cqi, 1px)',
                        textTransform: 'uppercase',
                        margin: '0 auto',
                        border: `1.2px solid ${theme.gold}75`,
                        maxWidth: '95%',
                      }}
                    >
                      {content.eventBadgeTitle}
                    </div>

                    {/* Hosting Parents Announcement */}
                    <div>
                      <p
                        style={{
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          fontSize: isBoth
                            ? 'clamp(0.58rem, 1.98cqmin, 0.84rem)'
                            : 'clamp(0.68rem, 2.3cqmin, 0.96rem)',
                          fontWeight: 700,
                          color: theme.textPrimary,
                          marginBottom: '2px',
                          letterSpacing: '0.3px',
                          lineHeight: 1.2,
                        }}
                      >
                        {content.hostingHeader}
                      </p>
                      <p
                        style={{
                          fontSize: 'clamp(0.55rem, 1.8cqmin, 0.76rem)',
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          color: theme.textSecondary,
                          maxWidth: '95%',
                          margin: '0 auto',
                          lineHeight: 1.22,
                        }}
                      >
                        {content.hostingIntro}
                      </p>
                    </div>

                    {/* Personalized Guest Greeting */}
                    <div
                      style={{
                        margin: '0 auto',
                        padding: 'clamp(3px, 0.85cqh, 8px) clamp(10px, 2.8cqi, 16px)',
                        background: `${theme.gold}10`,
                        borderRadius: '10px',
                        border: `1px dashed ${theme.gold}75`,
                        maxWidth: '94%',
                      }}
                    >
                      <div
                        style={{
                          fontSize: 'clamp(0.49rem, 1.6cqmin, 0.66rem)',
                          textTransform: 'uppercase',
                          letterSpacing: '1.3px',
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
                          fontSize: 'clamp(0.88rem, 3.2cqmin, 1.42rem)',
                          fontWeight: 700,
                          color: theme.textPrimary,
                          letterSpacing: '0.25px',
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
                            gap: '6px',
                            marginTop: '1px',
                          }}
                        >
                          <div
                            style={{
                              width: '20px',
                              height: '1px',
                              background: `linear-gradient(90deg, transparent, ${theme.gold})`,
                            }}
                          />
                          <span
                            style={{
                              color: theme.goldDeep,
                              fontSize: 'clamp(0.58rem, 1.85cqmin, 0.78rem)',
                              fontStyle: 'italic',
                              fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                              fontWeight: 600,
                            }}
                          >
                            &amp; Family
                          </span>
                          <div
                            style={{
                              width: '20px',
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
                          fontSize: 'clamp(1.26rem, 4.9cqmin, 2.20rem)',
                          fontWeight: 400,
                          lineHeight: 1.06,
                          color: theme.goldDeep,
                          wordBreak: 'break-word',
                        }}
                      >
                        {firstSpouse.name}
                      </h1>
                      <p
                        style={{
                          fontSize: 'clamp(0.49rem, 1.55cqmin, 0.67rem)',
                          color: theme.textMuted,
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          margin: '1px auto',
                          lineHeight: 1.18,
                          maxWidth: '95%',
                        }}
                      >
                        {firstSpouse.sub}
                      </p>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          margin: '1px 0',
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
                            fontStyle: 'italic',
                            fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                            fontSize: 'clamp(0.66rem, 2.1cqmin, 0.92rem)',
                            color: theme.goldDeep,
                            fontWeight: 600,
                          }}
                        >
                          weds
                        </span>
                        <div
                          style={{
                            width: '24px',
                            height: '1px',
                            background: `linear-gradient(90deg, ${theme.gold}, transparent)`,
                          }}
                        />
                      </div>

                      <h1
                        style={{
                          fontFamily: "'Great Vibes', 'Playfair Display', cursive",
                          fontSize: 'clamp(1.26rem, 4.9cqmin, 2.20rem)',
                          fontWeight: 400,
                          lineHeight: 1.06,
                          color: theme.goldDeep,
                          wordBreak: 'break-word',
                        }}
                      >
                        {secondSpouse.name}
                      </h1>
                      <p
                        style={{
                          fontSize: 'clamp(0.49rem, 1.55cqmin, 0.67rem)',
                          color: theme.textMuted,
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          margin: '1px auto',
                          lineHeight: 1.18,
                          maxWidth: '95%',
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
                          fontSize: 'clamp(0.51rem, 1.65cqmin, 0.70rem)',
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          color: theme.textSecondary,
                          lineHeight: 1.18,
                          textAlign: 'center',
                        }}
                      >
                        {isBaraat
                          ? content.wording.brideQuote.replace('\n', ' ')
                          : content.wording.quranicVerse}
                      </p>
                      <div
                        style={{
                          fontSize: 'clamp(0.46rem, 1.45cqmin, 0.62rem)',
                          color: theme.goldDeep,
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          fontWeight: 600,
                          letterSpacing: '0.6px',
                          marginTop: '1px',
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
                        width: '95%',
                        backgroundColor: theme.surfaceTint,
                        border: `1px solid ${theme.gold}65`,
                        borderRadius: '10px',
                        padding: 'clamp(3px, 0.7cqh, 6px) clamp(6px, 1.8cqi, 12px)',
                        fontSize: 'clamp(0.47rem, 1.5cqmin, 0.65rem)',
                        color: theme.textPrimary,
                        lineHeight: 1.24,
                      }}
                    >
                      {isBoth ? (
                        <>
                          <div>
                            <strong style={{ color: theme.goldDeep }}>Nikah &amp; Baraat:</strong>{' '}
                            Sat, {content.baraat.dateFormatted} &bull; {content.baraat.hallName}
                          </div>
                          <div>
                            <strong style={{ color: theme.goldDeep }}>Tuaam-e-Walima:</strong>{' '}
                            Mon, {content.walima.dateFormatted} &bull; {content.walima.hallName}
                          </div>
                        </>
                      ) : isWalima ? (
                        <div>
                          <strong style={{ color: theme.goldDeep }}>
                            {content.walima.day}, {content.walima.dateFormatted} • {content.walima.time}:
                          </strong>{' '}
                          {content.walima.hallName} ({content.walima.cityStatePin})
                        </div>
                      ) : (
                        <div>
                          <strong style={{ color: theme.goldDeep }}>
                            {content.baraat.day}, {content.baraat.dateFormatted} • {content.baraat.time}:
                          </strong>{' '}
                          {content.baraat.hallName} &bull; Nikaah: {content.baraat.nikahVenue}
                        </div>
                      )}
                    </div>

                    {/* Bottom Card-Turn + Customize trigger */}
                    {!hideCardTurnControls && (
                      <div className="card-turn-control" style={{ justifyContent: 'center' }}>
                        {onOpenCustomizer && (
                          <button
                            type="button"
                            onClick={onOpenCustomizer}
                            className="card-turn-btn"
                            aria-label="Customize Name, Event or Colors"
                          >
                            <SlidersHorizontal size={13} />
                            <span>Customize</span>
                          </button>
                        )}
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
                      justifyContent: 'space-evenly',
                      textAlign: 'center',
                      gap: 'clamp(3px, 0.7cqh, 6px)',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 'clamp(0.66rem, 2.0cqmin, 0.80rem)',
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          textTransform: 'uppercase',
                          letterSpacing: '1.4px',
                          color: theme.goldDeep,
                          fontWeight: 700,
                          marginBottom: '2px',
                        }}
                      >
                        ✦ {isBoth ? 'Celebration Programme & Venues' : 'Celebration Programme & Venue'} ✦
                      </div>

                      <CountdownTimer
                        eventDate={content.countdownTargetDate}
                        eventTitle={content.countdownTargetTitle}
                      />
                    </div>

                    {isBoth ? (
                      /* BOTH EVENTS VIEW */
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 'clamp(5px, 1cqh, 9px)',
                          width: '100%',
                          maxWidth: '97%',
                          margin: '0 auto',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'center', margin: '1px 0' }}>
                          <OrnateArabesqueDivider width="130px" color={theme.gold} />
                        </div>
                        {/* Event I: Nikah & Baraat */}
                        <div
                          style={{
                            backgroundColor: theme.surfaceTint,
                            borderRadius: '11px',
                            border: `1.2px solid ${theme.gold}70`,
                            padding: 'clamp(5px, 0.9cqh, 8px) clamp(8px, 2cqi, 12px)',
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
                              marginBottom: '3px',
                            }}
                          >
                            <span
                              style={{
                                fontFamily: "var(--font-display, 'Cinzel', serif)",
                                fontSize: 'clamp(0.60rem, 1.8cqmin, 0.72rem)',
                                fontWeight: 700,
                                color: theme.badgeBaraatText,
                              }}
                            >
                              ✦ NIKAAH &amp; BARAAT
                            </span>
                            <span
                              style={{
                                fontSize: 'clamp(0.56rem, 1.65cqmin, 0.66rem)',
                                fontWeight: 700,
                                color: theme.goldDeep,
                              }}
                            >
                              Sat, {content.baraat.dateFormatted}
                            </span>
                          </div>
                          <div
                            style={{
                              fontSize: 'clamp(0.57rem, 1.65cqmin, 0.68rem)',
                              color: theme.textSecondary,
                              lineHeight: 1.32,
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
                              marginTop: '4px',
                              paddingTop: '4px',
                              borderTop: `1px dashed ${theme.gold}50`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '6px',
                            }}
                          >
                            <div style={{ fontSize: 'clamp(0.56rem, 1.65cqmin, 0.67rem)', color: theme.textPrimary }}>
                              <strong>{content.baraat.hallName}</strong> &bull; {content.baraat.address},{' '}
                              {content.baraat.cityStatePin}
                            </div>
                            <a
                              href={content.baraat.googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                flexShrink: 0,
                                padding: '3px 9px',
                                backgroundColor: theme.gold,
                                color: '#FFFDF9',
                                borderRadius: '14px',
                                fontSize: 'clamp(0.54rem, 1.55cqmin, 0.64rem)',
                                fontWeight: 700,
                                fontFamily: "var(--font-display, 'Cinzel', serif)",
                                textDecoration: 'none',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                              }}
                            >
                              <Navigation size={10} /> Maps
                            </a>
                          </div>
                        </div>

                        {/* Event II: Tuaam-e-Walima */}
                        <div
                          style={{
                            backgroundColor: theme.surfaceTint,
                            borderRadius: '11px',
                            border: `1.2px solid ${theme.gold}70`,
                            padding: 'clamp(5px, 0.9cqh, 8px) clamp(8px, 2cqi, 12px)',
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
                              marginBottom: '3px',
                            }}
                          >
                            <span
                              style={{
                                fontFamily: "var(--font-display, 'Cinzel', serif)",
                                fontSize: 'clamp(0.60rem, 1.8cqmin, 0.72rem)',
                                fontWeight: 700,
                                color: theme.badgeWalimaText,
                              }}
                            >
                              ✦ TUAAM-E-WALIMA
                            </span>
                            <span
                              style={{
                                fontSize: 'clamp(0.56rem, 1.65cqmin, 0.66rem)',
                                fontWeight: 700,
                                color: theme.goldDeep,
                              }}
                            >
                              Mon, {content.walima.dateFormatted}
                            </span>
                          </div>
                          <div
                            style={{
                              fontSize: 'clamp(0.57rem, 1.65cqmin, 0.68rem)',
                              color: theme.textSecondary,
                              lineHeight: 1.32,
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
                              marginTop: '4px',
                              paddingTop: '4px',
                              borderTop: `1px dashed ${theme.gold}50`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '6px',
                            }}
                          >
                            <div style={{ fontSize: 'clamp(0.58rem, 1.7cqmin, 0.69rem)', color: theme.textPrimary }}>
                              <strong>{content.walima.hallName}</strong> &bull; {content.walima.address},{' '}
                              {content.walima.cityStatePin}
                            </div>
                            <a
                              href={content.walima.googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                flexShrink: 0,
                                padding: '3px 9px',
                                backgroundColor: theme.gold,
                                color: '#FFFDF9',
                                borderRadius: '14px',
                                fontSize: 'clamp(0.54rem, 1.55cqmin, 0.64rem)',
                                fontWeight: 700,
                                fontFamily: "var(--font-display, 'Cinzel', serif)",
                                textDecoration: 'none',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                              }}
                            >
                              <Navigation size={10} /> Maps
                            </a>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* SINGLE EVENT VIEW (Baraat OR Walima) */
                      <>
                        {(() => {
                          const ev = isWalima ? content.walima : content.baraat;
                          return (
                            <>
                              <div style={{ margin: '1px auto', textAlign: 'center' }}>
                                <div
                                  style={{
                                    fontSize: 'clamp(0.64rem, 1.9cqmin, 0.76rem)',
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
                                    fontSize: 'clamp(0.88rem, 2.65cqmin, 1.10rem)',
                                    fontWeight: 700,
                                    color: theme.textPrimary,
                                    letterSpacing: '0.7px',
                                    textTransform: 'uppercase',
                                    fontFamily: "var(--font-display, 'Cinzel', serif)",
                                    margin: '1px 0',
                                  }}
                                >
                                  {ev.dateFormatted}
                                </div>
                                <div
                                  style={{
                                    fontSize: 'clamp(0.68rem, 1.95cqmin, 0.80rem)',
                                    color: theme.textSecondary,
                                  }}
                                >
                                  Dinner &amp; Reception: <strong>{ev.time}</strong>
                                </div>
                              </div>

                              <div style={{ display: 'flex', justifyContent: 'center' }}>
                                <OrnateArabesqueDivider width="120px" color={theme.gold} />
                              </div>

                              <div
                                style={{
                                  textAlign: 'left',
                                  maxWidth: '96%',
                                  margin: '0 auto',
                                  width: '100%',
                                  backgroundColor: theme.surfaceTint,
                                  borderRadius: '10px',
                                  border: `1px solid ${theme.gold}70`,
                                  padding: 'clamp(5px, 1cqh, 8px) clamp(9px, 2.2cqi, 13px)',
                                }}
                              >
                                {ev.programme.map((item, idx) => (
                                  <div
                                    key={idx}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      gap: '6px',
                                      padding: 'clamp(3px, 0.6cqh, 5px) 2px',
                                      borderBottom:
                                        idx === ev.programme.length - 1
                                          ? 'none'
                                          : `1px dashed ${theme.gold}45`,
                                      fontSize: 'clamp(0.66rem, 1.95cqmin, 0.80rem)',
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontWeight: 700,
                                        color: theme.goldDeep,
                                        fontFamily: "var(--font-display, 'Cinzel', serif)",
                                        flexShrink: 0,
                                        fontSize: 'clamp(0.62rem, 1.8cqmin, 0.74rem)',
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
                                  borderRadius: '10px',
                                  border: `1.2px solid ${theme.gold}70`,
                                  padding: 'clamp(6px, 1.2cqh, 11px) clamp(9px, 2.2cqi, 13px)',
                                  maxWidth: '96%',
                                  margin: '0 auto',
                                  textAlign: 'center',
                                  width: '100%',
                                }}
                              >
                                <div
                                  style={{
                                    fontSize: 'clamp(0.60rem, 1.75cqmin, 0.70rem)',
                                    color: theme.goldDeep,
                                    fontFamily: "var(--font-display, 'Cinzel', serif)",
                                    letterSpacing: '1.2px',
                                    textTransform: 'uppercase',
                                    fontWeight: 700,
                                  }}
                                >
                                  ✦ Wedding Venue Pavilion ✦
                                </div>
                                <h3
                                  style={{
                                    fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                                    fontSize: 'clamp(0.96rem, 3.0cqmin, 1.26rem)',
                                    color: theme.textPrimary,
                                    fontWeight: 700,
                                    lineHeight: 1.16,
                                    margin: '2px 0',
                                  }}
                                >
                                  {ev.hallName}
                                </h3>
                                <p
                                  style={{
                                    fontSize: 'clamp(0.64rem, 1.85cqmin, 0.76rem)',
                                    color: theme.textSecondary,
                                    margin: '1px 0 6px',
                                    lineHeight: 1.28,
                                  }}
                                >
                                  {ev.address},{' '}
                                  <strong style={{ color: theme.textPrimary }}>{ev.cityStatePin}</strong>
                                </p>

                                <a
                                  href={ev.googleMapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{
                                    padding: '5px 15px',
                                    backgroundColor: theme.gold,
                                    color: '#FFFDF9',
                                    borderRadius: '20px',
                                    fontSize: 'clamp(0.62rem, 1.85cqmin, 0.76rem)',
                                    fontWeight: 700,
                                    fontFamily: "var(--font-display, 'Cinzel', serif)",
                                    letterSpacing: '0.5px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    textDecoration: 'none',
                                    minHeight: '30px',
                                  }}
                                >
                                  <Navigation size={12} />
                                  Get Directions in Google Maps
                                </a>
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
                      justifyContent: 'space-evenly',
                      textAlign: 'center',
                      gap: 'clamp(3px, 0.6cqh, 6px)',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 'clamp(0.66rem, 1.95cqmin, 0.80rem)',
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          textTransform: 'uppercase',
                          letterSpacing: '1.4px',
                          color: theme.goldDeep,
                          fontWeight: 700,
                          marginBottom: '2px',
                        }}
                      >
                        ✦ Family Compliments &amp; R.S.V.P. ✦
                      </div>
                      <p
                        style={{
                          fontSize: 'clamp(0.56rem, 1.65cqmin, 0.68rem)',
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                          color: theme.textPrimary,
                          margin: '0 auto',
                          lineHeight: 1.25,
                        }}
                      >
                        “Barakallahu laka wa baraka ‘alaika wa jama‘a bainakuma fee khair.”
                      </p>
                      <p
                        style={{
                          fontSize: 'clamp(0.50rem, 1.45cqmin, 0.60rem)',
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          color: theme.textSecondary,
                          margin: '1px auto 0',
                        }}
                      >
                        May Allah bless you and unite you both in goodness.
                      </p>
                    </div>

                    {/* Family Host & RSVP Cards (Mode-Aware: Baraat / Walima / Both) */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 'clamp(4px, 0.7cqh, 7px)',
                        width: '100%',
                        maxWidth: '97%',
                        margin: '0 auto',
                      }}
                    >
                      {/* GROOM-SIDE FULL (when Walima or Both — top position matching PDF Page 3) */}
                      {(isWalima || isBoth) && (
                        <div
                          style={{
                            backgroundColor: theme.surfaceTint,
                            borderRadius: '10px',
                            border: `1px solid ${theme.gold}70`,
                            padding: 'clamp(5px, 0.85cqh, 7px) clamp(8px, 2cqi, 12px)',
                          }}
                        >
                          <div
                            style={{
                              fontSize: 'clamp(0.52rem, 1.5cqmin, 0.62rem)',
                              fontFamily: "var(--font-display, 'Cinzel', serif)",
                              color: theme.goldDeep,
                              fontWeight: 700,
                              letterSpacing: '0.9px',
                              textTransform: 'uppercase',
                            }}
                          >
                            With Best Compliments • Groom Side
                          </div>
                          <div
                            style={{
                              fontSize: 'clamp(0.74rem, 2.2cqmin, 0.90rem)',
                              fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                              fontWeight: 700,
                              color: theme.textPrimary,
                            }}
                          >
                            {content.groomFamily.parents}
                          </div>
                          <div
                            style={{
                              fontSize: 'clamp(0.52rem, 1.5cqmin, 0.64rem)',
                              color: theme.textSecondary,
                              lineHeight: 1.25,
                            }}
                          >
                            {content.groomFamily.address}
                          </div>
                          <div
                            style={{
                              fontSize: 'clamp(0.52rem, 1.5cqmin, 0.64rem)',
                              lineHeight: 1.25,
                            }}
                          >
                            <strong style={{ color: theme.goldDeep, whiteSpace: 'nowrap' }}>
                              Mob: {content.groomFamily.phone.replace(/\s+/g, '\u00A0')}
                            </strong>
                          </div>
                          <div
                            style={{
                              marginTop: '3px',
                              padding: '3px 6px',
                              backgroundColor: `${theme.gold}12`,
                              borderRadius: '6px',
                              border: `1px dashed ${theme.gold}55`,
                              fontSize: 'clamp(0.52rem, 1.5cqmin, 0.64rem)',
                              color: theme.textPrimary,
                              lineHeight: 1.26,
                            }}
                          >
                            <strong style={{ color: theme.goldDeep }}>R.S.V.P. (Groom):</strong>{' '}
                            {content.groomFamily.rsvpNames} &bull;{' '}
                            <em>{content.groomFamily.rsvpFooter}</em>
                          </div>
                        </div>
                      )}

                      {/* BRIDE-SIDE FULL (when Baraat or Both) */}
                      {(isBaraat || isBoth) && (
                        <div
                          style={{
                            backgroundColor: theme.surfaceTint,
                            borderRadius: '10px',
                            border: `1px solid ${theme.gold}70`,
                            padding: 'clamp(5px, 0.85cqh, 7px) clamp(8px, 2cqi, 12px)',
                          }}
                        >
                          <div
                            style={{
                              fontSize: 'clamp(0.52rem, 1.5cqmin, 0.62rem)',
                              fontFamily: "var(--font-display, 'Cinzel', serif)",
                              color: theme.goldDeep,
                              fontWeight: 700,
                              letterSpacing: '0.9px',
                              textTransform: 'uppercase',
                            }}
                          >
                            {isBaraat ? 'Hosted With Love • Bride Side' : 'With Warm Regards • Bride Side'}
                          </div>
                          <div
                            style={{
                              fontSize: 'clamp(0.74rem, 2.2cqmin, 0.90rem)',
                              fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                              fontWeight: 700,
                              color: theme.textPrimary,
                            }}
                          >
                            {content.brideFamily.parents}
                          </div>
                          <div
                            style={{
                              fontSize: 'clamp(0.52rem, 1.5cqmin, 0.64rem)',
                              color: theme.textSecondary,
                              lineHeight: 1.25,
                            }}
                          >
                            {content.brideFamily.address}
                          </div>
                          <div
                            style={{
                              marginTop: '3px',
                              padding: '3px 6px',
                              backgroundColor: `${theme.gold}12`,
                              borderRadius: '6px',
                              border: `1px dashed ${theme.gold}55`,
                              fontSize: 'clamp(0.54rem, 1.55cqmin, 0.66rem)',
                              color: theme.textPrimary,
                              lineHeight: 1.26,
                            }}
                          >
                            <strong style={{ color: theme.goldDeep }}>R.S.V.P. (Bride):</strong>{' '}
                            {content.brideFamily.rsvpNames}
                          </div>
                        </div>
                      )}

                      {/* CONCISE SECONDARY FAMILY LINE (for single-event Baraat or Walima) */}
                      {isBaraat && (
                        <div
                          style={{
                            fontSize: 'clamp(0.55rem, 1.6cqmin, 0.67rem)',
                            color: theme.textSecondary,
                            backgroundColor: theme.surfaceTint,
                            borderRadius: '8px',
                            border: `1px solid ${theme.gold}45`,
                            padding: '4px 8px',
                          }}
                        >
                          <strong style={{ color: theme.goldDeep }}>Best Compliments:</strong>{' '}
                          {content.groomFamily.parents} &bull;{' '}
                          <span style={{ whiteSpace: 'nowrap' }}>
                            Mob: {content.groomFamily.phone.replace(/\s+/g, '\u00A0')}
                          </span>
                        </div>
                      )}

                      {isWalima && (
                        <div
                          style={{
                            fontSize: 'clamp(0.55rem, 1.6cqmin, 0.67rem)',
                            color: theme.textSecondary,
                            backgroundColor: theme.surfaceTint,
                            borderRadius: '8px',
                            border: `1px solid ${theme.gold}45`,
                            padding: '4px 8px',
                          }}
                        >
                          <strong style={{ color: theme.goldDeep }}>Warm Regards:</strong>{' '}
                          {content.brideFamily.parents} &amp; Family
                        </div>
                      )}
                    </div>

                    {/* Keepsake Card Customization & Download Box */}
                    <div
                      style={{
                        backgroundColor: theme.surfaceTint,
                        borderRadius: '11px',
                        border: `1.2px solid ${theme.gold}70`,
                        padding: 'clamp(5px, 1.1cqh, 10px) clamp(8px, 2cqi, 13px)',
                        maxWidth: '97%',
                        margin: '0 auto',
                        textAlign: 'center',
                        width: '100%',
                      }}
                    >
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: 'clamp(0.60rem, 1.75cqmin, 0.72rem)',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '1px',
                          color: theme.goldDeep,
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          marginBottom: '3px',
                        }}
                      >
                        <Sparkles size={11} color={theme.gold} />
                        Keepsake for {content.guestDisplay}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          gap: '6px',
                          justifyContent: 'center',
                          flexWrap: 'wrap',
                        }}
                      >
                        {onOpenCustomizer && (
                          <button
                            type="button"
                            onClick={onOpenCustomizer}
                            style={{
                              backgroundColor: theme.paperInner,
                              color: theme.textPrimary,
                              border: `1.2px solid ${theme.gold}80`,
                              padding: '5px 10px',
                              borderRadius: '18px',
                              fontSize: 'clamp(0.58rem, 1.7cqmin, 0.70rem)',
                              fontFamily: "var(--font-display, 'Cinzel', serif)",
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              minHeight: '30px',
                            }}
                          >
                            <SlidersHorizontal size={11} color={theme.goldDeep} />
                            Customize
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={handleDownloadPdf}
                          disabled={downloadingPdf}
                          style={{
                            backgroundColor: theme.gold,
                            color: '#FFFDF9',
                            border: 'none',
                            padding: '5px 12px',
                            borderRadius: '18px',
                            fontSize: 'clamp(0.58rem, 1.7cqmin, 0.70rem)',
                            fontFamily: "var(--font-display, 'Cinzel', serif)",
                            fontWeight: 700,
                            cursor: downloadingPdf ? 'wait' : 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            minHeight: '30px',
                          }}
                        >
                          <FileText size={11} />
                          {downloadingPdf ? 'Preparing PDF...' : 'Download PDF'}
                        </button>

                        <button
                          type="button"
                          onClick={handleDownloadJpg}
                          disabled={downloadingJpg}
                          style={{
                            backgroundColor: theme.paperInner,
                            color: theme.textPrimary,
                            border: `1.2px solid ${theme.gold}70`,
                            padding: '5px 10px',
                            borderRadius: '18px',
                            fontSize: 'clamp(0.58rem, 1.7cqmin, 0.70rem)',
                            fontFamily: "var(--font-display, 'Cinzel', serif)",
                            fontWeight: 700,
                            cursor: downloadingJpg ? 'wait' : 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            minHeight: '30px',
                          }}
                        >
                          <ImageIcon size={11} color={theme.goldDeep} />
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
                              borderRadius: '18px',
                              padding: '5px 10px',
                              fontSize: 'clamp(0.58rem, 1.7cqmin, 0.70rem)',
                              fontWeight: 700,
                              fontFamily: "var(--font-display, 'Cinzel', serif)",
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              cursor: 'pointer',
                              minHeight: '30px',
                            }}
                          >
                            <MessageCircle size={11} />
                            Blessings
                          </button>
                        )}
                      </div>

                      {downloadSuccess && (
                        <div
                          role="status"
                          style={{
                            marginTop: '3px',
                            color: '#19392B',
                            fontSize: '0.70rem',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                          }}
                        >
                          <Check size={12} /> {downloadSuccess}
                        </div>
                      )}

                      {downloadError && (
                        <div
                          role="alert"
                          style={{
                            marginTop: '3px',
                            color: '#7A1C28',
                            fontSize: '0.68rem',
                            fontWeight: 600,
                          }}
                        >
                          {downloadError}
                        </div>
                      )}

                      {downloadCount > 0 && (
                        <div style={{ marginTop: '2px', fontSize: '0.64rem', color: theme.textMuted }}>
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
