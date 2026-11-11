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
} from 'lucide-react';
import { InvitationPublicView } from '@wedding/contracts';
import { recordDownload } from '../services/api';
import { downloadCardAsPdf, downloadCardAsJpg } from '../services/cardCanvas';
import { CardTilt } from './CardTilt';
import { CountdownTimer } from './CountdownTimer';
import {
  BismillahCalligraphy,
  BotanicalBorderFrame,
  LayeredArchFrame,
  OrnateArabesqueDivider,
} from './ornaments';

interface InvitationCardProps {
  invitation: InvitationPublicView;
  onReplay?: () => void;
}

type ChapterTab = 'card' | 'programme' | 'family' | 'keepsake';

/**
 * Royal Botanical Heirloom Wedding Keepsake Card
 * Recreates the physical wedding invitation as an editorial luxury stationery booklet.
 */
export const InvitationCard: React.FC<InvitationCardProps> = ({ invitation, onReplay }) => {
  const [activeTab, setActiveTab] = useState<ChapterTab>('card');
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

  const chapters: { id: ChapterTab; label: string; icon: React.ReactNode }[] = [
    { id: 'card', label: 'Invitation', icon: <Heart size={14} /> },
    { id: 'programme', label: 'Schedule', icon: <Clock size={14} /> },
    { id: 'family', label: 'Blessings', icon: <Users size={14} /> },
    { id: 'keepsake', label: 'Keepsake', icon: <Sparkles size={14} /> },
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
      {/* Chapter Story Navigation Bar */}
      <nav aria-label="Invitation Chapters" className="invitation-nav-grid">
        {chapters.map((ch) => {
          const isActive = activeTab === ch.id;
          return (
            <button
              key={ch.id}
              onClick={() => setActiveTab(ch.id)}
              className={`nav-chapter-btn ${isActive ? 'active' : ''}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px',
                padding: '8px 6px',
                borderRadius: '20px',
                border: isActive ? '1px solid #C6A15B' : '1px solid transparent',
                fontSize: '0.78rem',
                fontFamily: "var(--font-display, 'Cinzel', serif)",
                fontWeight: isActive ? 700 : 600,
                letterSpacing: '0.5px',
                backgroundColor: isActive ? '#C6A15B' : 'transparent',
                color: isActive ? '#FFFDF9' : '#5A4B3A',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                boxShadow: isActive ? '0 3px 10px rgba(198, 161, 91, 0.35)' : 'none',
                minHeight: '44px',
              }}
              role="tab"
              aria-selected={isActive}
            >
              {ch.icon}
              <span>{ch.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Physical Card Recreation Container with 3D Tilt */}
      <CardTilt>
        <BotanicalBorderFrame goldColor="#C6A15B" leafColor="#6A7D63" blossomColor="#C79B79">
          {/* Central Islamic Architectural Arch Frame */}
          <LayeredArchFrame goldColor="#C6A15B" backgroundColor="#FFFDF9">
            {/* CHAPTER 1: THE INVITATION CARD */}
            {activeTab === 'card' && (
              <div className="animate-fade-in" style={{ padding: '0.25rem 0' }}>
                {/* Authentic Arabic Bismillah Calligraphy */}
                <BismillahCalligraphy color="#C6A15B" height={52} />

                {/* Poetic English Invocation */}
                <p
                  style={{
                    fontSize: '0.84rem',
                    fontStyle: 'italic',
                    fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                    color: '#5A4B3A',
                    marginTop: '0.35rem',
                    marginBottom: '0.5rem',
                    fontWeight: 500,
                    letterSpacing: '0.2px',
                  }}
                >
                  {wording?.bismillahEnglish ||
                    'In the name of Allah, the Most Gracious, the Most Merciful'}
                </p>

                <OrnateArabesqueDivider width="200px" color="#C6A15B" />

                {/* Event Badge */}
                <div
                  style={{
                    display: 'inline-block',
                    backgroundColor: isBaraat
                      ? 'rgba(122, 28, 40, 0.08)'
                      : 'rgba(25, 57, 43, 0.08)',
                    color: isBaraat ? '#7A1C28' : '#19392B',
                    padding: '6px 20px',
                    borderRadius: '24px',
                    fontSize: '0.76rem',
                    fontFamily: "var(--font-display, 'Cinzel', serif)",
                    fontWeight: 700,
                    letterSpacing: '1.5px',
                    textTransform: 'uppercase',
                    margin: '0.45rem 0 0.75rem',
                    border: '1.5px solid rgba(198, 161, 91, 0.4)',
                  }}
                >
                  {invitation.eventTitle}
                </div>

                {/* Parents Announcement */}
                <div style={{ margin: '0.65rem 0' }}>
                  <p
                    style={{
                      fontFamily: "var(--font-display, 'Cinzel', serif)",
                      fontSize: '1.02rem',
                      fontWeight: 700,
                      color: '#2C221E',
                      marginBottom: '0.2rem',
                      letterSpacing: '0.5px',
                    }}
                  >
                    {familyLine}
                  </p>
                  <p
                    style={{
                      fontSize: '0.86rem',
                      fontStyle: 'italic',
                      fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                      color: '#554A42',
                      maxWidth: '430px',
                      margin: '0 auto',
                      lineHeight: 1.5,
                    }}
                  >
                    {wording?.familyInvitationParagraph ||
                      'Together with their families and cherished elders, cordially invite you to celebrate the joyous union and wedding ceremony of'}
                  </p>
                </div>

                {/* Distinguished Editorial Guest Greeting */}
                <div style={{ margin: '1.15rem auto 0.85rem' }}>
                  <div
                    style={{
                      fontSize: '0.7rem',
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
                      fontSize: 'clamp(1.35rem, 5vw, 1.85rem)',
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
                        marginTop: '0.3rem',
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
                          fontSize: '0.82rem',
                          fontStyle: 'italic',
                          fontFamily: "var(--font-serif, 'Playfair Display', serif)",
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

                {/* Couple Names Centerpiece with Metallic Gold Foil */}
                <div style={{ margin: '1.15rem 0' }}>
                  <h1
                    className="gold-foil-text"
                    style={{
                      fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                      fontSize: 'clamp(2rem, 7vw, 2.75rem)',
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
                      margin: '0.3rem 0',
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
                        fontSize: '1.2rem',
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
                    className="gold-foil-text"
                    style={{
                      fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                      fontSize: 'clamp(2rem, 7vw, 2.75rem)',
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

                {/* Sacred Quranic Verse */}
                {wording?.quranicVerse && (
                  <p
                    style={{
                      fontSize: '0.84rem',
                      fontStyle: 'italic',
                      fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                      color: '#554A42',
                      maxWidth: '420px',
                      margin: '0.75rem auto',
                      lineHeight: 1.5,
                    }}
                  >
                    {wording.quranicVerse}
                  </p>
                )}

                {/* Date & Venue Teaser (Responsive stacked layout) */}
                <div
                  style={{
                    fontSize: '0.86rem',
                    color: '#493426',
                    marginTop: '1.15rem',
                    paddingTop: '0.75rem',
                    borderTop: '1px dashed rgba(198, 161, 91, 0.55)',
                    fontWeight: 600,
                    textAlign: 'center',
                    lineHeight: 1.5,
                  }}
                >
                  <div>
                    <strong>{eventDetails.eventDay}</strong> &bull;{' '}
                    {formatLongDate(eventDetails.eventDate)}
                  </div>
                  <div style={{ color: '#8C6D33', fontSize: '0.82rem', marginTop: '2px' }}>
                    {eventDetails.hallName}
                  </div>
                </div>
              </div>
            )}

            {/* CHAPTER 2: SCHEDULE & VENUE */}
            {activeTab === 'programme' && (
              <div className="animate-fade-in" style={{ padding: '0.25rem 0' }}>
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
                  Event Schedule & Itinerary
                </div>

                {/* Slender Countdown Ribbon */}
                <CountdownTimer
                  eventDate={eventDetails.eventDate}
                  eventTitle={invitation.eventTitle}
                />

                {/* Formal Date Announcement Crest */}
                <div
                  style={{
                    margin: '0 auto 1.25rem',
                    maxWidth: '420px',
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.78rem',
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
                    style={{
                      fontFamily: "var(--font-display, 'Cinzel', serif)",
                      fontSize: 'clamp(2.4rem, 8vw, 3rem)',
                      fontWeight: 700,
                      color: '#C6A15B',
                      lineHeight: 1,
                      margin: '4px 0',
                    }}
                  >
                    {dateParts.day}
                  </div>
                  <div
                    style={{
                      fontSize: '0.88rem',
                      fontWeight: 700,
                      color: '#2C221E',
                      letterSpacing: '1.5px',
                      textTransform: 'uppercase',
                      fontFamily: "var(--font-display, 'Cinzel', serif)",
                    }}
                  >
                    {dateParts.month} {dateParts.year}
                  </div>
                  <div
                    style={{
                      fontSize: '0.86rem',
                      color: '#554A42',
                      marginTop: '4px',
                    }}
                  >
                    Arrival & Reception: <strong>{eventDetails.time}</strong>
                  </div>
                </div>

                <OrnateArabesqueDivider width="220px" color="#C6A15B" />

                {/* Detailed Programme Itinerary Timeline */}
                {eventDetails.programme && eventDetails.programme.length > 0 && (
                  <div
                    style={{
                      textAlign: 'left',
                      maxWidth: '420px',
                      margin: '1rem auto 1.5rem',
                      padding: '0 0.5rem',
                    }}
                  >
                    <h3
                      style={{
                        fontFamily: "var(--font-display, 'Cinzel', serif)",
                        fontSize: '0.9rem',
                        color: '#2C221E',
                        marginBottom: '0.65rem',
                        textAlign: 'center',
                        fontWeight: 700,
                        letterSpacing: '1px',
                        textTransform: 'uppercase',
                      }}
                    >
                      Celebration Programme
                    </h3>
                    {eventDetails.programme.map((item, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '9px 10px',
                          borderBottom: '1px solid rgba(198, 161, 91, 0.2)',
                          fontSize: '0.88rem',
                        }}
                      >
                        <span
                          style={{
                            fontWeight: 700,
                            color: '#8C6D33',
                            fontFamily: "var(--font-display, 'Cinzel', serif)",
                            minWidth: '95px',
                          }}
                        >
                          {item.time}
                        </span>
                        <span style={{ color: '#3A2E26', textAlign: 'right', fontWeight: 500 }}>
                          {item.title}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Integrated Venue Section */}
                <div
                  style={{
                    padding: '1.15rem 1rem',
                    maxWidth: '440px',
                    margin: '0 auto',
                    textAlign: 'center',
                    borderTop: '1px dashed rgba(198, 161, 91, 0.45)',
                  }}
                >
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: '#C6A15B',
                    }}
                  >
                    <MapPin size={17} />
                    <span
                      style={{
                        fontSize: '0.74rem',
                        fontFamily: "var(--font-display, 'Cinzel', serif)",
                        textTransform: 'uppercase',
                        letterSpacing: '1.5px',
                        fontWeight: 700,
                      }}
                    >
                      Venue Location
                    </span>
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                      fontSize: '1.35rem',
                      color: '#1A1816',
                      marginTop: '0.4rem',
                      fontWeight: 700,
                    }}
                  >
                    {eventDetails.hallName}
                  </h3>
                  <p
                    style={{
                      fontSize: '0.86rem',
                      color: '#554A42',
                      margin: '4px 0 1.15rem',
                      lineHeight: 1.45,
                    }}
                  >
                    {eventDetails.address}
                    <br />
                    {eventDetails.cityStatePin}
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
                        padding: '10px 18px',
                        backgroundColor: '#C6A15B',
                        color: '#FFFDF9',
                        borderRadius: '24px',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        fontFamily: "var(--font-display, 'Cinzel', serif)",
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        textDecoration: 'none',
                        boxShadow: '0 3px 10px rgba(198, 161, 91, 0.35)',
                        minHeight: '44px',
                      }}
                    >
                      <Navigation size={15} />
                      Get Directions
                    </a>

                    <button
                      onClick={handleAddToCalendar}
                      style={{
                        padding: '10px 14px',
                        backgroundColor: '#FFFDF9',
                        color: '#493426',
                        border: '1px solid rgba(198, 161, 91, 0.5)',
                        borderRadius: '24px',
                        fontSize: '0.8rem',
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
                        padding: '10px 14px',
                        backgroundColor: '#FAF5ED',
                        color: '#5A4B3A',
                        border: '1px solid rgba(198, 161, 91, 0.4)',
                        borderRadius: '24px',
                        fontSize: '0.8rem',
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
                      Apple / Outlook .ICS
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* CHAPTER 3: FAMILY CONTACTS & BLESSINGS */}
            {activeTab === 'family' && (
              <div className="animate-fade-in" style={{ padding: '0.25rem 0' }}>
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
                  Family Contacts & Warm Blessings
                </div>

                <p
                  style={{
                    fontSize: '0.86rem',
                    fontStyle: 'italic',
                    fontFamily: "var(--font-serif, 'Noto Serif', serif)",
                    color: '#554A42',
                    maxWidth: '410px',
                    margin: '0 auto 1.25rem',
                    lineHeight: 1.5,
                  }}
                >
                  Your presence and heartfelt prayers are the greatest gifts to our families. Please
                  feel free to connect with our families for any assistance.
                </p>

                {/* Family Calling Cards */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                    gap: '12px',
                    maxWidth: '480px',
                    margin: '0 auto 1.25rem',
                  }}
                >
                  {/* Groom Family Contact */}
                  <div
                    style={{
                      backgroundColor: '#FAF7F2',
                      padding: '1.15rem 0.85rem',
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
                            fontSize: '0.76rem',
                            color: '#19392B',
                            padding: '8px 12px',
                            backgroundColor: '#FFFDF9',
                            borderRadius: '16px',
                            border: '1px solid rgba(198, 161, 91, 0.4)',
                            textDecoration: 'none',
                            fontWeight: 600,
                            minHeight: '44px',
                          }}
                        >
                          <Phone size={13} /> Call
                        </a>
                      )}
                      {rsvp?.groomContactWhatsapp && !rsvp.groomContactWhatsapp.includes('*') && (
                        <button
                          onClick={() => handleSendWhatsAppBlessing(rsvp.groomContactWhatsapp)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '0.76rem',
                            color: '#128C7E',
                            padding: '8px 12px',
                            backgroundColor: '#FFFDF9',
                            borderRadius: '16px',
                            border: '1px solid rgba(198, 161, 91, 0.4)',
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
                      padding: '1.15rem 0.85rem',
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
                            fontSize: '0.76rem',
                            color: '#19392B',
                            padding: '8px 12px',
                            backgroundColor: '#FFFDF9',
                            borderRadius: '16px',
                            border: '1px solid rgba(198, 161, 91, 0.4)',
                            textDecoration: 'none',
                            fontWeight: 600,
                            minHeight: '44px',
                          }}
                        >
                          <Phone size={13} /> Call
                        </a>
                      )}
                      {rsvp?.brideContactWhatsapp && !rsvp.brideContactWhatsapp.includes('*') && (
                        <button
                          onClick={() => handleSendWhatsAppBlessing(rsvp.brideContactWhatsapp)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '0.76rem',
                            color: '#128C7E',
                            padding: '8px 12px',
                            backgroundColor: '#FFFDF9',
                            borderRadius: '16px',
                            border: '1px solid rgba(198, 161, 91, 0.4)',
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

                {/* Closing Du'a & Warm Blessings */}
                <div style={{ marginTop: '1rem' }}>
                  <h3
                    style={{
                      fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                      fontSize: '1.35rem',
                      fontStyle: 'italic',
                      color: '#C6A15B',
                      marginBottom: '0.35rem',
                      fontWeight: 700,
                    }}
                  >
                    Warm Blessings & Prayers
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
              </div>
            )}

            {/* CHAPTER 4: KEEPSAKE CARD DOWNLOAD */}
            {activeTab === 'keepsake' && (
              <div className="animate-fade-in" style={{ padding: '0.25rem 0' }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '1.5px',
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
                    lineHeight: 1.5,
                    maxWidth: '430px',
                    margin: '0 auto 1.25rem',
                  }}
                >
                  Save your high-resolution traditional portrait card for physical printing on heavy
                  cotton paper or instant sharing to your phone gallery.
                </p>

                {/* Keepsake Card Preview Motif */}
                <div
                  style={{
                    maxWidth: '360px',
                    margin: '0 auto 1.35rem',
                    backgroundColor: '#FAF7F2',
                    borderRadius: '16px',
                    border: '1.5px solid rgba(198, 161, 91, 0.45)',
                    padding: '1.25rem 1rem',
                    boxShadow: '0 6px 18px rgba(0, 0, 0, 0.06)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'Noto Naskh Arabic', serif",
                      color: '#C6A15B',
                      fontSize: '1rem',
                      fontWeight: 700,
                      marginBottom: '0.25rem',
                    }}
                  >
                    بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
                  </div>
                  <div
                    className="gold-foil-text"
                    style={{
                      fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                      fontSize: '1.35rem',
                      fontWeight: 700,
                      fontStyle: 'italic',
                      margin: '2px 0',
                    }}
                  >
                    {couple?.coupleDisplayName || 'Hafsha & Zeeshan'}
                  </div>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: '#8C6D33',
                      fontFamily: "var(--font-display, 'Cinzel', serif)",
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                      fontWeight: 700,
                      marginTop: '4px',
                    }}
                  >
                    ✦ Exclusively For {invitation.guestName} ✦
                  </div>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: '#554A42',
                      marginTop: '6px',
                      paddingTop: '6px',
                      borderTop: '1px dashed rgba(198, 161, 91, 0.35)',
                    }}
                  >
                    {invitation.eventTitle} &bull; {formatLongDate(eventDetails.eventDate)}
                    <br />
                    {eventDetails.hallName}
                  </div>
                </div>

                {/* Download Action Buttons */}
                <div
                  style={{
                    display: 'flex',
                    gap: '12px',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    marginTop: '0.25rem',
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
                      letterSpacing: '0.5px',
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
                      letterSpacing: '0.5px',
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

                <div
                  style={{
                    marginTop: '1.15rem',
                    fontSize: '0.74rem',
                    color: '#7A6B5D',
                    fontStyle: 'italic',
                    maxWidth: '380px',
                    margin: '1.15rem auto 0',
                    lineHeight: 1.45,
                  }}
                >
                  Print Recommendation: Print on 300 GSM warm ivory or textured cotton paper for an
                  authentic royal heirloom finish.
                </div>
              </div>
            )}
          </LayeredArchFrame>
        </BotanicalBorderFrame>
      </CardTilt>

      {/* Discreet Replay Ceremony Control */}
      {onReplay && (
        <div style={{ textAlign: 'center', marginTop: '1.15rem' }}>
          <button
            onClick={onReplay}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#919780',
              fontSize: '0.76rem',
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              letterSpacing: '1px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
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
            title="Replay the royal envelope unboxing ceremony"
          >
            <RotateCcw size={13} />
            <span>Replay Royal Envelope Ceremony</span>
          </button>
        </div>
      )}
    </div>
  );
};
