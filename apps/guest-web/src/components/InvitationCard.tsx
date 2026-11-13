import React, { useState } from 'react';
import {
  MapPin,
  Check,
  Navigation,
  CalendarPlus,
  Phone,
  FileText,
  Image as ImageIcon,
  MessageCircle,
  Sparkles,
  Heart,
  Clock,
  Users,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { InvitationPublicView } from '@wedding/contracts';
import { recordDownload } from '../services/api';
import { downloadCardAsPdf, downloadCardAsJpg } from '../services/cardCanvas';
import { CardTilt } from './CardTilt';
import { CountdownTimer } from './CountdownTimer';
import { BotanicalBorderFrame, LayeredArchFrame, OrnateArabesqueDivider } from './ornaments';

interface InvitationCardProps {
  invitation: InvitationPublicView;
  onReplay?: () => void;
}

type CardInsertId = 'invitation' | 'schedule' | 'venue' | 'blessings' | 'keepsake';

/**
 * Royal Botanical Heirloom 3D Physical Card Suite
 * Recreates the physical luxury boxed wedding invitation with 5 distinct physical insert cards,
 * tactile 600gsm cotton cardstock bevels, and smooth 3D card-flip transitions.
 */
export const InvitationCard: React.FC<InvitationCardProps> = ({ invitation, onReplay }) => {
  const [activeCard, setActiveCard] = useState<CardInsertId>('invitation');
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingJpg, setDownloadingJpg] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [downloadCount, setDownloadCount] = useState(invitation.downloadCount);

  const isBaraat = invitation.eventType === 'baraat';
  const eventDetails = invitation.eventDetails;
  const settings = invitation.settings;
  const wording = settings?.wording;
  const couple = settings?.couple;
  const rsvp = settings?.rsvp;

  const family = isBaraat ? settings?.groomFamily : settings?.brideFamily;
  const fallbackFamily = isBaraat ? settings?.brideFamily : settings?.groomFamily;
  const isDemoFallback =
    !family?.fatherName ||
    family.fatherName.includes('Father Name') ||
    family.fatherName.includes('Sample');

  const father = isDemoFallback
    ? isBaraat
      ? 'Dr. Tariq Khan'
      : 'Mr. Anwar Ahmed'
    : family?.fatherName || fallbackFamily?.fatherName || 'Parents & Family';

  const mother = isDemoFallback
    ? isBaraat
      ? 'Mrs. Shazia Khan'
      : 'Mrs. Parveen Ahmed'
    : family?.motherName || fallbackFamily?.motherName || '';

  const familyLine = mother ? `${father} & ${mother}` : father;

  // Safe localized date parsing (immune to UTC timezone shift bugs)
  const parseDateParts = (dStr?: string) => {
    if (!dStr) return { day: '24', month: 'December', year: '2026', suffix: 'th' };
    const parts = dStr.split('-');
    if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
      const year = parts[0];
      const monthIdx = parseInt(parts[1], 10) - 1;
      const dayNum = parseInt(parts[2], 10);
      const suffix =
        dayNum % 10 === 1 && dayNum !== 11
          ? 'st'
          : dayNum % 10 === 2 && dayNum !== 12
            ? 'nd'
            : dayNum % 10 === 3 && dayNum !== 13
              ? 'rd'
              : 'th';
      const monthNames = [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
      ];
      const month = monthNames[monthIdx] || 'December';
      return { day: String(dayNum), month, year, suffix };
    }
    return { day: '24', month: 'December', year: '2026', suffix: 'th' };
  };

  const formatLongDate = (dStr?: string) => {
    if (!dStr) return '';
    const { day, month, year, suffix } = parseDateParts(dStr);
    return `${day}${suffix} ${month} ${year}`;
  };

  const dateParts = parseDateParts(eventDetails.eventDate);

  // Guest greeting and family redundancy protection
  const guestGreetingText = invitation.webGreeting || `Dear ${invitation.guestName}`;
  const alreadyHasFamily = /family/i.test(guestGreetingText);

  // Handle PDF Download
  const handleDownloadPdf = async () => {
    try {
      setDownloadingPdf(true);
      await downloadCardAsPdf(invitation);
      await recordDownload(invitation.token).catch(() => null);
      setDownloadCount((prev) => prev + 1);
      setDownloadSuccess('PDF card downloaded successfully!');
      setTimeout(() => setDownloadSuccess(null), 4000);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('PDF Download error:', err);
    } finally {
      setDownloadingPdf(false);
    }
  };

  // Handle JPG Download
  const handleDownloadJpg = async () => {
    try {
      setDownloadingJpg(true);
      await downloadCardAsJpg(invitation);
      await recordDownload(invitation.token).catch(() => null);
      setDownloadCount((prev) => prev + 1);
      setDownloadSuccess('JPG card image saved!');
      setTimeout(() => setDownloadSuccess(null), 4000);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('JPG Download error:', err);
    } finally {
      setDownloadingJpg(false);
    }
  };

  // Google Calendar helper
  const handleAddToCalendar = () => {
    const title = `${invitation.eventTitle} - ${couple?.coupleDisplayName || 'Hafsha & Zeeshan'}`;
    const location = `${eventDetails.hallName}, ${eventDetails.address}, ${eventDetails.cityStatePin}`;
    const details = `Wedding celebration invitation for ${invitation.guestName}.\nVenue: ${eventDetails.hallName}\nTime: ${eventDetails.time}`;

    const dateStr = (eventDetails.eventDate || '2026-12-24').replace(/-/g, '');
    const startTime = `${dateStr}T143000Z`; // UTC approx 8:00 PM IST
    const endTime = `${dateStr}T183000Z`;

    const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      title,
    )}&dates=${startTime}/${endTime}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(
      location,
    )}`;

    window.open(gcalUrl, '_blank', 'noopener,noreferrer');
  };

  // Universal .ics Calendar helper (Apple Calendar, Outlook, Android)
  const handleDownloadIcs = () => {
    const title = `${invitation.eventTitle} - ${couple?.coupleDisplayName || 'Hafsha & Zeeshan'}`;
    const location = `${eventDetails.hallName}, ${eventDetails.address}, ${eventDetails.cityStatePin}`;
    const description = `Wedding celebration invitation for ${invitation.guestName}.\nVenue: ${eventDetails.hallName}\nTime: ${eventDetails.time}`;
    const dateStr = (eventDetails.eventDate || '2026-12-24').replace(/-/g, '');
    const startTime = `${dateStr}T143000Z`;
    const endTime = `${dateStr}T183000Z`;

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Hafsha & Zeeshan Wedding//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:wedding-${dateStr}-${invitation.token}@wedding`,
      `DTSTAMP:${dateStr}T000000Z`,
      `DTSTART:${startTime}`,
      `DTEND:${endTime}`,
      `SUMMARY:${title}`,
      `DESCRIPTION:${description.replace(/\n/g, '\\n')}`,
      `LOCATION:${location}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Wedding_${invitation.eventType.toUpperCase()}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  // WhatsApp Blessing Helper
  const handleSendWhatsAppBlessing = (phone?: string) => {
    if (!phone) return;
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const blessing = `Dear Family, Warmest congratulations and best wishes for the wedding of ${couple?.coupleDisplayName || 'Hafsha & Zeeshan'}! With love & prayers, — ${invitation.guestName}`;
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(blessing)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const inserts: { id: CardInsertId; num: string; label: string; icon: React.ReactNode }[] = [
    { id: 'invitation', num: 'I', label: 'Invitation', icon: <Heart size={13} /> },
    { id: 'schedule', num: 'II', label: 'Schedule', icon: <Clock size={13} /> },
    { id: 'venue', num: 'III', label: 'Venue', icon: <MapPin size={13} /> },
    { id: 'blessings', num: 'IV', label: 'Blessings', icon: <Users size={13} /> },
    { id: 'keepsake', num: 'V', label: 'Download Card', icon: <Sparkles size={13} /> },
  ];

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '560px',
        margin: '0 auto',
        padding: '0.25rem',
      }}
    >
      {/* Royal Stationery Suite Insert Selector Bar */}
      <nav aria-label="Wedding Card Suite Inserts" className="suite-insert-bar">
        {inserts.map((ins) => {
          const isActive = activeCard === ins.id;
          return (
            <button
              key={ins.id}
              onClick={() => setActiveCard(ins.id)}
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

      {/* 3D Physical Card Deck Container */}
      <div className="card-deck-viewport">
        <CardTilt>
          <div key={activeCard} className="animate-card-3d">
            <BotanicalBorderFrame goldColor="#C6A15B" leafColor="#6A7D63" blossomColor="#C79B79">
              {/* Central Islamic Architectural Arch Frame with 600gsm Cotton Cardstock Texture */}
              <LayeredArchFrame goldColor="#C6A15B">
                {/* ======================================================== */}
                {/* INSERT I: THE WEDDING INVITATION ANNOUNCEMENT */}
                {/* ======================================================== */}
                {activeCard === 'invitation' && (
                  <div>
                    {/* Dignified Secular English Invocation */}
                    <div style={{ margin: '0 auto 0.65rem', textAlign: 'center' }}>
                      <p
                        style={{
                          fontSize: 'clamp(0.78rem, 2.8vw, 0.88rem)',
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          color: '#8C6D33',
                          fontWeight: 600,
                          letterSpacing: '0.8px',
                          textTransform: 'uppercase',
                        }}
                      >
                        ✦ In the name of the Divine, the Most Compassionate ✦
                      </p>
                      <div
                        style={{
                          fontSize: '0.74rem',
                          color: '#7A6B5D',
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          marginTop: '2px',
                        }}
                      >
                        The Most Gracious, the Most Merciful
                      </div>
                    </div>

                    <OrnateArabesqueDivider width="180px" color="#C6A15B" />

                    {/* Event Badge */}
                    <div
                      style={{
                        display: 'inline-block',
                        backgroundColor: isBaraat
                          ? 'rgba(122, 28, 40, 0.08)'
                          : 'rgba(25, 57, 43, 0.08)',
                        color: isBaraat ? '#7A1C28' : '#19392B',
                        padding: '6px 22px',
                        borderRadius: '24px',
                        fontSize: '0.78rem',
                        fontFamily: "var(--font-display, 'Cinzel', serif)",
                        fontWeight: 700,
                        letterSpacing: '1.8px',
                        textTransform: 'uppercase',
                        margin: '0.65rem 0 0.85rem',
                        border: '1.5px solid rgba(198, 161, 91, 0.45)',
                        boxShadow: '0 2px 8px rgba(198, 161, 91, 0.15)',
                      }}
                    >
                      {invitation.eventTitle}
                    </div>

                    {/* Parents Announcement */}
                    <div style={{ margin: '0.65rem 0' }}>
                      <p
                        style={{
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          fontSize: 'clamp(0.95rem, 3.6vw, 1.08rem)',
                          fontWeight: 700,
                          color: '#2C221E',
                          marginBottom: '0.35rem',
                          letterSpacing: '0.6px',
                        }}
                      >
                        {familyLine}
                      </p>
                      <p
                        style={{
                          fontSize: 'clamp(0.82rem, 3vw, 0.88rem)',
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          color: '#554A42',
                          maxWidth: '430px',
                          margin: '0 auto',
                          lineHeight: 1.55,
                        }}
                      >
                        {wording?.familyInvitationParagraph ||
                          'Together with their families and cherished elders, cordially invite you to celebrate the joyous union and wedding ceremony of'}
                      </p>
                    </div>

                    {/* Distinguished Editorial Guest Greeting */}
                    <div
                      style={{
                        margin: '1.15rem auto 0.85rem',
                        padding: '0.85rem 0.5rem',
                        background: 'rgba(198, 161, 91, 0.05)',
                        borderRadius: '16px',
                        border: '1px dashed rgba(198, 161, 91, 0.4)',
                        maxWidth: '440px',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.68rem',
                          textTransform: 'uppercase',
                          letterSpacing: '2.5px',
                          color: '#8C6D33',
                          marginBottom: '0.3rem',
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          fontWeight: 700,
                        }}
                      >
                        ✦ Exclusively Presented To ✦
                      </div>
                      <h2
                        style={{
                          fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                          fontSize: 'clamp(1.4rem, 5.2vw, 1.95rem)',
                          fontWeight: 700,
                          color: '#1A1816',
                          letterSpacing: '0.5px',
                          wordBreak: 'break-word',
                          lineHeight: 1.25,
                          textShadow: '0 1px 2px rgba(140, 109, 51, 0.15)',
                        }}
                      >
                        {guestGreetingText}
                      </h2>
                      {!alreadyHasFamily && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            marginTop: '0.35rem',
                          }}
                        >
                          <div
                            style={{
                              width: '32px',
                              height: '1px',
                              background: 'linear-gradient(90deg, transparent, #C6A15B)',
                            }}
                          />
                          <span
                            style={{
                              color: '#8C6D33',
                              fontSize: '0.84rem',
                              fontStyle: 'italic',
                              fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                              fontWeight: 600,
                            }}
                          >
                            & Family
                          </span>
                          <div
                            style={{
                              width: '32px',
                              height: '1px',
                              background: 'linear-gradient(90deg, #C6A15B, transparent)',
                            }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Couple Names Centerpiece with Living Specular Gold Foil */}
                    <div style={{ margin: '1.25rem 0' }}>
                      <h1
                        className="gold-foil-living"
                        style={{
                          fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                          fontSize: 'clamp(2.1rem, 7.5vw, 2.9rem)',
                          fontStyle: 'italic',
                          fontWeight: 700,
                          lineHeight: 1.15,
                          wordBreak: 'break-word',
                        }}
                      >
                        {couple?.brideDisplayName && couple.brideDisplayName !== 'Bride'
                          ? couple.brideDisplayName
                          : 'Hafsha'}
                      </h1>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '14px',
                          margin: '0.35rem 0',
                        }}
                      >
                        <div
                          style={{
                            width: '48px',
                            height: '1px',
                            background: 'linear-gradient(90deg, transparent, #C6A15B)',
                          }}
                        />
                        <span
                          style={{
                            fontStyle: 'italic',
                            fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                            fontSize: '1.25rem',
                            color: '#8C6D33',
                            fontWeight: 600,
                          }}
                        >
                          weds
                        </span>
                        <div
                          style={{
                            width: '48px',
                            height: '1px',
                            background: 'linear-gradient(90deg, #C6A15B, transparent)',
                          }}
                        />
                      </div>
                      <h1
                        className="gold-foil-living"
                        style={{
                          fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                          fontSize: 'clamp(2.1rem, 7.5vw, 2.9rem)',
                          fontStyle: 'italic',
                          fontWeight: 700,
                          lineHeight: 1.15,
                          wordBreak: 'break-word',
                        }}
                      >
                        {couple?.groomDisplayName && couple.groomDisplayName !== 'Groom'
                          ? couple.groomDisplayName
                          : 'Zeeshan'}
                      </h1>
                    </div>

                    {/* Sacred Quranic Inspirational Verse (English Translation) */}
                    <div
                      style={{
                        maxWidth: '430px',
                        margin: '1rem auto 0.5rem',
                        padding: '0 0.5rem',
                      }}
                    >
                      <p
                        style={{
                          fontSize: 'clamp(0.82rem, 3vw, 0.88rem)',
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          color: '#554A42',
                          lineHeight: 1.6,
                          textAlign: 'center',
                        }}
                      >
                        &ldquo;
                        {wording?.quranicVerse ||
                          'And among His signs is that He created for you companions from among yourselves, that you may find peace in them, and He placed between you love and mercy.'}
                        &rdquo;
                      </p>
                      <div
                        style={{
                          fontSize: '0.72rem',
                          color: '#8C6D33',
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          fontWeight: 600,
                          letterSpacing: '1px',
                          marginTop: '4px',
                          textAlign: 'center',
                        }}
                      >
                        — Holy Qur'an 30:21 —
                      </div>
                    </div>

                    {/* Card-Turn Footer Navigation */}
                    <div className="card-turn-control" style={{ justifyContent: 'center' }}>
                      <button
                        onClick={() => setActiveCard('schedule')}
                        className="card-turn-btn primary"
                      >
                        <span>View Celebration Itinerary</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                )}

                {/* ======================================================== */}
                {/* INSERT II: CELEBRATION ITINERARY & PROGRAMME */}
                {/* ======================================================== */}
                {activeCard === 'schedule' && (
                  <div>
                    <div
                      style={{
                        fontSize: '0.74rem',
                        fontFamily: "var(--font-display, 'Cinzel', serif)",
                        textTransform: 'uppercase',
                        letterSpacing: '2.5px',
                        color: '#8C6D33',
                        fontWeight: 700,
                        marginBottom: '0.35rem',
                      }}
                    >
                      ✦ Celebration Itinerary & Programme ✦
                    </div>

                    {/* Slender Countdown Ribbon */}
                    <CountdownTimer
                      eventDate={eventDetails.eventDate}
                      eventTitle={invitation.eventTitle}
                    />

                    {/* Formal Date Announcement Crest */}
                    <div
                      style={{
                        margin: '1.15rem auto',
                        maxWidth: '420px',
                        textAlign: 'center',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.82rem',
                          color: '#7A6B5D',
                          textTransform: 'uppercase',
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          letterSpacing: '2px',
                          fontWeight: 700,
                        }}
                      >
                        {eventDetails.eventDay}
                      </div>
                      <div
                        className="gold-foil-living"
                        style={{
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          fontSize: 'clamp(2.8rem, 9vw, 3.6rem)',
                          fontWeight: 700,
                          lineHeight: 1,
                          margin: '6px 0',
                        }}
                      >
                        {dateParts.day}
                      </div>
                      <div
                        style={{
                          fontSize: '0.94rem',
                          fontWeight: 700,
                          color: '#2C221E',
                          letterSpacing: '2px',
                          textTransform: 'uppercase',
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                        }}
                      >
                        {dateParts.month} {dateParts.year}
                      </div>
                      <div
                        style={{
                          fontSize: '0.88rem',
                          color: '#554A42',
                          marginTop: '6px',
                        }}
                      >
                        Arrival & Reception: <strong>{eventDetails.time}</strong>
                      </div>
                    </div>

                    <OrnateArabesqueDivider width="200px" color="#C6A15B" />

                    {/* Detailed Programme Itinerary Timeline */}
                    {eventDetails.programme && eventDetails.programme.length > 0 && (
                      <div
                        style={{
                          textAlign: 'left',
                          maxWidth: '430px',
                          margin: '1.15rem auto',
                          padding: '0 0.25rem',
                        }}
                      >
                        <div
                          style={{
                            backgroundColor: '#FAF7F2',
                            borderRadius: '16px',
                            border: '1.5px solid rgba(198, 161, 91, 0.45)',
                            padding: '1rem',
                            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.04)',
                          }}
                        >
                          <h3
                            style={{
                              fontFamily: "var(--font-display, 'Cinzel', serif)",
                              fontSize: '0.86rem',
                              color: '#2C221E',
                              marginBottom: '0.75rem',
                              textAlign: 'center',
                              fontWeight: 700,
                              letterSpacing: '1px',
                              textTransform: 'uppercase',
                            }}
                          >
                            Chronological Order of Events
                          </h3>
                          {eventDetails.programme.map((item, idx) => (
                            <div
                              key={idx}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '10px 8px',
                                borderBottom:
                                  idx === eventDetails.programme.length - 1
                                    ? 'none'
                                    : '1px dashed rgba(198, 161, 91, 0.3)',
                                fontSize: '0.88rem',
                              }}
                            >
                              <span
                                style={{
                                  fontWeight: 700,
                                  color: '#8C6D33',
                                  fontFamily: "var(--font-display, 'Cinzel', serif)",
                                  minWidth: '105px',
                                  fontSize: '0.84rem',
                                }}
                              >
                                {item.time}
                              </span>
                              <span
                                style={{ color: '#3A2E26', textAlign: 'right', fontWeight: 600 }}
                              >
                                {item.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Card-Turn Footer Navigation */}
                    <div className="card-turn-control">
                      <button onClick={() => setActiveCard('invitation')} className="card-turn-btn">
                        <ArrowLeft size={14} />
                        <span>Invitation</span>
                      </button>
                      <button
                        onClick={() => setActiveCard('venue')}
                        className="card-turn-btn primary"
                      >
                        <span>View Venue Pavilion</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                )}

                {/* ======================================================== */}
                {/* INSERT III: THE ROYAL PAVILION & VENUE */}
                {/* ======================================================== */}
                {activeCard === 'venue' && (
                  <div>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        color: '#C6A15B',
                        marginBottom: '0.35rem',
                      }}
                    >
                      <MapPin size={17} />
                      <span
                        style={{
                          fontSize: '0.74rem',
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          textTransform: 'uppercase',
                          letterSpacing: '2px',
                          fontWeight: 700,
                        }}
                      >
                        ✦ The Royal Pavilion & Venue ✦
                      </span>
                    </div>

                    <div
                      style={{
                        backgroundColor: '#FAF7F2',
                        borderRadius: '18px',
                        border: '1.5px solid rgba(198, 161, 91, 0.45)',
                        padding: '1.75rem 1.25rem',
                        maxWidth: '440px',
                        margin: '0.85rem auto',
                        boxShadow: '0 6px 20px rgba(0, 0, 0, 0.05)',
                        textAlign: 'center',
                      }}
                    >
                      <h3
                        style={{
                          fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                          fontSize: 'clamp(1.3rem, 4.8vw, 1.65rem)',
                          color: '#1A1816',
                          fontWeight: 700,
                        }}
                      >
                        {eventDetails.hallName}
                      </h3>
                      <p
                        style={{
                          fontSize: '0.9rem',
                          color: '#554A42',
                          margin: '8px 0 1.5rem',
                          lineHeight: 1.55,
                        }}
                      >
                        {eventDetails.address}
                        <br />
                        <strong>{eventDetails.cityStatePin}</strong>
                      </p>

                      {/* Venue Action Buttons (All >= 44px for touch accessibility) */}
                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                          justifyContent: 'center',
                          flexWrap: 'wrap',
                        }}
                      >
                        <a
                          href={eventDetails.googleMapsUrl || 'https://maps.google.com'}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            padding: '11px 22px',
                            backgroundColor: '#C6A15B',
                            color: '#FFFDF9',
                            borderRadius: '26px',
                            fontSize: '0.84rem',
                            fontWeight: 700,
                            fontFamily: "var(--font-display, 'Cinzel', serif)",
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            textDecoration: 'none',
                            boxShadow: '0 4px 14px rgba(198, 161, 91, 0.4)',
                            minHeight: '44px',
                          }}
                        >
                          <Navigation size={15} />
                          Get Directions
                        </a>

                        <button
                          onClick={handleAddToCalendar}
                          style={{
                            padding: '11px 16px',
                            backgroundColor: '#FFFDF9',
                            color: '#493426',
                            border: '1px solid rgba(198, 161, 91, 0.5)',
                            borderRadius: '26px',
                            fontSize: '0.82rem',
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            cursor: 'pointer',
                            minHeight: '44px',
                          }}
                          title="Add to Google Calendar"
                        >
                          <CalendarPlus size={14} color="#8C6D33" />
                          Google Calendar
                        </button>

                        <button
                          onClick={handleDownloadIcs}
                          style={{
                            padding: '11px 16px',
                            backgroundColor: '#FAF5ED',
                            color: '#5A4B3A',
                            border: '1px solid rgba(198, 161, 91, 0.4)',
                            borderRadius: '26px',
                            fontSize: '0.82rem',
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            cursor: 'pointer',
                            minHeight: '44px',
                          }}
                          title="Download .ics file for Apple Calendar, Outlook, or Android"
                        >
                          <CalendarPlus size={14} color="#8C6D33" />
                          Apple / .ICS
                        </button>
                      </div>
                    </div>

                    {/* Card-Turn Footer Navigation */}
                    <div className="card-turn-control">
                      <button onClick={() => setActiveCard('schedule')} className="card-turn-btn">
                        <ArrowLeft size={14} />
                        <span>Schedule</span>
                      </button>
                      <button
                        onClick={() => setActiveCard('blessings')}
                        className="card-turn-btn primary"
                      >
                        <span>Family & Blessings</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                )}

                {/* ======================================================== */}
                {/* INSERT IV: FAMILY CONTACTS & WARM BLESSINGS */}
                {/* ======================================================== */}
                {activeCard === 'blessings' && (
                  <div>
                    <div
                      style={{
                        fontSize: '0.74rem',
                        fontFamily: "var(--font-display, 'Cinzel', serif)",
                        textTransform: 'uppercase',
                        letterSpacing: '2.5px',
                        color: '#8C6D33',
                        fontWeight: 700,
                        marginBottom: '0.35rem',
                      }}
                    >
                      ✦ Family Contacts & Warm Blessings ✦
                    </div>

                    <p
                      style={{
                        fontSize: '0.86rem',
                        fontStyle: 'italic',
                        fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                        color: '#554A42',
                        maxWidth: '420px',
                        margin: '0 auto 1.35rem',
                        lineHeight: 1.55,
                      }}
                    >
                      Your gracious presence and heartfelt prayers are our greatest treasures.
                      Connect with our families for any assistance.
                    </p>

                    {/* Family Calling Cards */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '12px',
                        maxWidth: '480px',
                        margin: '0 auto 1.25rem',
                      }}
                    >
                      {/* Groom Family Contact */}
                      <div
                        style={{
                          backgroundColor: '#FAF7F2',
                          padding: '1.25rem 0.85rem',
                          borderRadius: '16px',
                          border: '1.5px solid rgba(198, 161, 91, 0.45)',
                          textAlign: 'center',
                          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '0.7rem',
                            fontFamily: "var(--font-display, 'Cinzel', serif)",
                            color: '#8C6D33',
                            fontWeight: 700,
                            letterSpacing: '1px',
                            textTransform: 'uppercase',
                          }}
                        >
                          Groom Family
                        </div>
                        <div
                          style={{
                            fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                            fontWeight: 700,
                            fontSize: '1rem',
                            color: '#1A1816',
                            margin: '4px 0',
                          }}
                        >
                          {rsvp?.groomContactName || 'Dr. Tariq Khan'}
                        </div>
                        <div
                          style={{
                            fontSize: '0.82rem',
                            color: '#554A42',
                            fontFamily: 'monospace',
                            marginBottom: '10px',
                          }}
                        >
                          {rsvp?.groomContactPhone || '+91 98300 12345'}
                        </div>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                          {rsvp?.groomContactPhone && !rsvp.groomContactPhone.includes('*') && (
                            <a
                              href={`tel:${rsvp.groomContactPhone.replace(/\s+/g, '')}`}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '0.78rem',
                                color: '#19392B',
                                padding: '8px 14px',
                                backgroundColor: '#FFFDF9',
                                borderRadius: '18px',
                                border: '1px solid rgba(198, 161, 91, 0.45)',
                                textDecoration: 'none',
                                fontWeight: 600,
                                minHeight: '44px',
                              }}
                            >
                              <Phone size={13} /> Call
                            </a>
                          )}
                          {rsvp?.groomContactWhatsapp &&
                            !rsvp.groomContactWhatsapp.includes('*') && (
                              <button
                                onClick={() =>
                                  handleSendWhatsAppBlessing(rsvp.groomContactWhatsapp)
                                }
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontSize: '0.78rem',
                                  color: '#128C7E',
                                  padding: '8px 14px',
                                  backgroundColor: '#FFFDF9',
                                  borderRadius: '18px',
                                  border: '1px solid rgba(198, 161, 91, 0.45)',
                                  cursor: 'pointer',
                                  fontWeight: 600,
                                  minHeight: '44px',
                                }}
                              >
                                <MessageCircle size={13} /> WhatsApp
                              </button>
                            )}
                        </div>
                      </div>

                      {/* Bride Family Contact */}
                      <div
                        style={{
                          backgroundColor: '#FAF7F2',
                          padding: '1.25rem 0.85rem',
                          borderRadius: '16px',
                          border: '1.5px solid rgba(198, 161, 91, 0.45)',
                          textAlign: 'center',
                          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '0.7rem',
                            fontFamily: "var(--font-display, 'Cinzel', serif)",
                            color: '#8C6D33',
                            fontWeight: 700,
                            letterSpacing: '1px',
                            textTransform: 'uppercase',
                          }}
                        >
                          Bride Family
                        </div>
                        <div
                          style={{
                            fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                            fontWeight: 700,
                            fontSize: '1rem',
                            color: '#1A1816',
                            margin: '4px 0',
                          }}
                        >
                          {rsvp?.brideContactName || 'Mr. Anwar Ahmed'}
                        </div>
                        <div
                          style={{
                            fontSize: '0.82rem',
                            color: '#554A42',
                            fontFamily: 'monospace',
                            marginBottom: '10px',
                          }}
                        >
                          {rsvp?.brideContactPhone || '+91 98300 67890'}
                        </div>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                          {rsvp?.brideContactPhone && !rsvp.brideContactPhone.includes('*') && (
                            <a
                              href={`tel:${rsvp.brideContactPhone.replace(/\s+/g, '')}`}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '0.78rem',
                                color: '#19392B',
                                padding: '8px 14px',
                                backgroundColor: '#FFFDF9',
                                borderRadius: '18px',
                                border: '1px solid rgba(198, 161, 91, 0.45)',
                                textDecoration: 'none',
                                fontWeight: 600,
                                minHeight: '44px',
                              }}
                            >
                              <Phone size={13} /> Call
                            </a>
                          )}
                          {rsvp?.brideContactWhatsapp &&
                            !rsvp.brideContactWhatsapp.includes('*') && (
                              <button
                                onClick={() =>
                                  handleSendWhatsAppBlessing(rsvp.brideContactWhatsapp)
                                }
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontSize: '0.78rem',
                                  color: '#128C7E',
                                  padding: '8px 14px',
                                  backgroundColor: '#FFFDF9',
                                  borderRadius: '18px',
                                  border: '1px solid rgba(198, 161, 91, 0.45)',
                                  cursor: 'pointer',
                                  fontWeight: 600,
                                  minHeight: '44px',
                                }}
                              >
                                <MessageCircle size={13} /> WhatsApp
                              </button>
                            )}
                        </div>
                      </div>
                    </div>

                    <OrnateArabesqueDivider width="200px" color="#C6A15B" />

                    {/* Closing Secular Du'a & Warm Blessings */}
                    <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                      <h3
                        className="gold-foil-living"
                        style={{
                          fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                          fontSize: '1.28rem',
                          fontStyle: 'italic',
                          marginBottom: '0.35rem',
                          fontWeight: 700,
                        }}
                      >
                        Warm Blessings & Gracious Prayers
                      </h3>
                      <p
                        style={{
                          fontSize: '0.86rem',
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          color: '#554A42',
                          maxWidth: '410px',
                          margin: '0 auto',
                          whiteSpace: 'pre-line',
                          lineHeight: 1.55,
                        }}
                      >
                        {wording?.closingPrayer ||
                          'With the blessings of Almighty God\nAwaiting your gracious presence and heartfelt warm wishes to bless the couple.'}
                      </p>
                    </div>

                    {/* Card-Turn Footer Navigation */}
                    <div className="card-turn-control">
                      <button onClick={() => setActiveCard('venue')} className="card-turn-btn">
                        <ArrowLeft size={14} />
                        <span>Venue</span>
                      </button>
                      <button
                        onClick={() => setActiveCard('keepsake')}
                        className="card-turn-btn primary"
                      >
                        <span>Keepsake Card</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                )}

                {/* ======================================================== */}
                {/* INSERT V: THE KEEPSAKE SOUVENIR CARD */}
                {/* ======================================================== */}
                {activeCard === 'keepsake' && (
                  <div>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '2px',
                        color: '#8C6D33',
                        fontFamily: "var(--font-display, 'Cinzel', serif)",
                        marginBottom: '0.35rem',
                      }}
                    >
                      <Sparkles size={14} color="#C6A15B" />
                      Personalized Keepsake Wedding Card
                    </div>
                    <p
                      style={{
                        fontSize: '0.86rem',
                        color: '#554A42',
                        lineHeight: 1.55,
                        maxWidth: '430px',
                        margin: '0 auto 1.35rem',
                      }}
                    >
                      Save your high-resolution traditional portrait card for physical printing on
                      heavy cotton paper or instant sharing to your phone gallery.
                    </p>

                    {/* Keepsake Card Preview Motif (100% English, Pure Secular Elegance) */}
                    <div
                      style={{
                        maxWidth: '380px',
                        margin: '0 auto 1.5rem',
                        backgroundColor: '#FAF7F2',
                        borderRadius: '18px',
                        border: '1.5px solid rgba(198, 161, 91, 0.45)',
                        padding: '1.5rem 1.25rem',
                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.06)',
                        textAlign: 'center',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                          color: '#8C6D33',
                          fontSize: '0.76rem',
                          fontStyle: 'italic',
                          fontWeight: 600,
                          marginBottom: '0.45rem',
                          letterSpacing: '1px',
                          textTransform: 'uppercase',
                        }}
                      >
                        ✦ In the name of the Divine ✦
                      </div>
                      <div
                        className="gold-foil-living"
                        style={{
                          fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                          fontSize: '1.45rem',
                          fontWeight: 700,
                          fontStyle: 'italic',
                          margin: '2px 0',
                        }}
                      >
                        {couple?.coupleDisplayName || 'Hafsha & Zeeshan'}
                      </div>
                      <div
                        style={{
                          fontSize: '0.8rem',
                          color: '#8C6D33',
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          letterSpacing: '1px',
                          textTransform: 'uppercase',
                          fontWeight: 700,
                          marginTop: '6px',
                        }}
                      >
                        ✦ Exclusively For {invitation.guestName} ✦
                      </div>
                      <div
                        style={{
                          fontSize: '0.82rem',
                          color: '#554A42',
                          marginTop: '8px',
                          paddingTop: '8px',
                          borderTop: '1px dashed rgba(198, 161, 91, 0.35)',
                          lineHeight: 1.5,
                        }}
                      >
                        {invitation.eventTitle} &bull; {formatLongDate(eventDetails.eventDate)}
                        <br />
                        <strong>{eventDetails.hallName}</strong>
                      </div>
                    </div>

                    {/* Download Action Buttons */}
                    <div
                      style={{
                        display: 'flex',
                        gap: '12px',
                        justifyContent: 'center',
                        flexWrap: 'wrap',
                      }}
                    >
                      {/* PDF Button */}
                      <button
                        onClick={handleDownloadPdf}
                        disabled={downloadingPdf}
                        style={{
                          backgroundColor: '#C6A15B',
                          color: '#FFFDF9',
                          border: 'none',
                          padding: '12px 24px',
                          borderRadius: '26px',
                          fontSize: '0.88rem',
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          fontWeight: 700,
                          letterSpacing: '0.6px',
                          cursor: downloadingPdf ? 'wait' : 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          boxShadow: '0 4px 16px rgba(198, 161, 91, 0.4)',
                          transition: 'all 0.2s ease',
                          minHeight: '44px',
                        }}
                      >
                        <FileText size={17} />
                        {downloadingPdf ? 'Generating PDF...' : 'Download PDF Card'}
                      </button>

                      {/* JPG Button */}
                      <button
                        onClick={handleDownloadJpg}
                        disabled={downloadingJpg}
                        style={{
                          backgroundColor: '#FFFDF9',
                          color: '#493426',
                          border: '1.5px solid rgba(198, 161, 91, 0.5)',
                          padding: '12px 22px',
                          borderRadius: '26px',
                          fontSize: '0.88rem',
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          fontWeight: 700,
                          letterSpacing: '0.6px',
                          cursor: downloadingJpg ? 'wait' : 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          transition: 'all 0.2s ease',
                          minHeight: '44px',
                        }}
                      >
                        <ImageIcon size={17} color="#8C6D33" />
                        {downloadingJpg ? 'Saving JPG...' : 'Save as JPG'}
                      </button>
                    </div>

                    {downloadSuccess && (
                      <div
                        style={{
                          marginTop: '0.85rem',
                          color: '#19392B',
                          fontSize: '0.84rem',
                          fontWeight: 600,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                        }}
                      >
                        <Check size={16} /> {downloadSuccess}
                      </div>
                    )}

                    {downloadCount > 0 && (
                      <div style={{ marginTop: '0.65rem', fontSize: '0.76rem', color: '#7A6B5D' }}>
                        Downloaded {downloadCount} {downloadCount === 1 ? 'time' : 'times'}
                      </div>
                    )}

                    {/* Replay Envelope Ceremony Button */}
                    {onReplay && (
                      <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                        <button
                          onClick={onReplay}
                          style={{
                            background: 'rgba(198, 161, 91, 0.12)',
                            border: '1px solid rgba(198, 161, 91, 0.45)',
                            color: '#8C6D33',
                            padding: '8px 20px',
                            borderRadius: '24px',
                            fontSize: '0.82rem',
                            fontFamily: "var(--font-display, 'Cinzel', serif)",
                            fontWeight: 700,
                            letterSpacing: '0.8px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            minHeight: '44px',
                          }}
                        >
                          <RotateCcw size={14} />
                          Replay Unboxing Ceremony
                        </button>
                      </div>
                    )}

                    {/* Card-Turn Footer Navigation */}
                    <div className="card-turn-control">
                      <button onClick={() => setActiveCard('blessings')} className="card-turn-btn">
                        <ArrowLeft size={14} />
                        <span>Family & Blessings</span>
                      </button>
                      <button
                        onClick={() => setActiveCard('invitation')}
                        className="card-turn-btn primary"
                      >
                        <span>Back to Invitation</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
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
