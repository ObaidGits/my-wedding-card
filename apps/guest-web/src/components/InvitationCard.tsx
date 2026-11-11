import React, { useState, useEffect } from 'react';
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
  ChevronDown,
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
  onTriggerShower?: () => void;
}

type ChapterId = 'invitation' | 'itinerary' | 'pavilion' | 'blessings' | 'keepsake';

/**
 * Royal Botanical Heirloom Continuous Wedding Suite
 * Recreates the physical luxury wedding invitation as a seamless, unfolding royal stationery scroll.
 */
export const InvitationCard: React.FC<InvitationCardProps> = ({
  invitation,
  onReplay,
  onTriggerShower,
}) => {
  const [activeChapter, setActiveChapter] = useState<ChapterId>('invitation');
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

  // Scrollspy observer to highlight the active floating chapter pill
  useEffect(() => {
    const chapters: ChapterId[] = ['invitation', 'itinerary', 'pavilion', 'blessings', 'keepsake'];
    const handleScroll = () => {
      const scrollPos = window.scrollY + 220;
      for (const id of chapters) {
        const el = document.getElementById(`chapter-${id}`);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveChapter(id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToChapter = (id: ChapterId) => {
    setActiveChapter(id);
    const target = document.getElementById(`chapter-${id}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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
  const handleSendWhatsAppBlessing = (phone?: string, customText?: string) => {
    const targetPhone =
      phone ||
      (isBaraat ? rsvp?.groomContactWhatsapp : rsvp?.brideContactWhatsapp) ||
      rsvp?.groomContactPhone ||
      '+919830012345';
    const cleanPhone = targetPhone.replace(/[^0-9]/g, '');
    const defaultText = `Dear Family, Warmest congratulations and best wishes for the wedding of ${couple?.coupleDisplayName || 'Hafsha & Zeeshan'}! With love & prayers, — ${invitation.guestName}`;
    const message = customText || defaultText;

    if (onTriggerShower) {
      onTriggerShower();
    }

    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  // Pre-composed heartfelt blessings
  const quickBlessings = [
    {
      emoji: '🌸',
      label: 'Eternal Love & Peace',
      text: `Heartfelt congratulations & prayers for Hafsha & Zeeshan! May your union be blessed with lifelong love, happiness & abundance! — ${invitation.guestName}`,
    },
    {
      emoji: '✨',
      label: 'Family Congratulations',
      text: `Wishing both families immense happiness on this blessed wedding! Excited to celebrate with you all! — ${invitation.guestName}`,
    },
    {
      emoji: '🤍',
      label: 'Warmest Prayers',
      text: `Warmest wishes and heartfelt prayers for the lovely couple Hafsha & Zeeshan! Blessed to be part of your special day. — ${invitation.guestName}`,
    },
  ];

  const chapters: { id: ChapterId; label: string; icon: React.ReactNode }[] = [
    { id: 'invitation', label: 'Invitation', icon: <Heart size={13} /> },
    { id: 'itinerary', label: 'Schedule', icon: <Clock size={13} /> },
    { id: 'pavilion', label: 'Venue', icon: <MapPin size={13} /> },
    { id: 'blessings', label: 'Blessings', icon: <Users size={13} /> },
    { id: 'keepsake', label: 'Keepsake', icon: <Sparkles size={13} /> },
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
      {/* Floating Glassmorphic Chapter Navigation Pill Bar */}
      <nav aria-label="Invitation Chapters" className="floating-chapter-bar">
        {chapters.map((ch) => {
          const isActive = activeChapter === ch.id;
          return (
            <button
              key={ch.id}
              onClick={() => scrollToChapter(ch.id)}
              className={`floating-chapter-btn ${isActive ? 'active' : ''}`}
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
          {/* Central Islamic Architectural Arch Frame with Handmade Cotton Rag Texture */}
          <LayeredArchFrame goldColor="#C6A15B">
            {/* ======================================================== */}
            {/* CHAPTER 1: THE INVITATION ARCH */}
            {/* ======================================================== */}
            <section
              id="chapter-invitation"
              className="invitation-chapter-section"
              style={{ padding: '0.5rem 0 1.5rem' }}
            >
              {/* Dignified Secular Invocation (100% English, Pure Elegance) */}
              <div style={{ margin: '0 auto 0.75rem', textAlign: 'center' }}>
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
                  backgroundColor: isBaraat ? 'rgba(122, 28, 40, 0.08)' : 'rgba(25, 57, 43, 0.08)',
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
                  margin: '1rem auto 1.25rem',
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

              {/* Scroll Down Cue */}
              <div
                onClick={() => scrollToChapter('itinerary')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: '#8C6D33',
                  fontSize: '0.78rem',
                  fontFamily: "var(--font-display, 'Cinzel', serif)",
                  fontWeight: 600,
                  letterSpacing: '1px',
                  cursor: 'pointer',
                  padding: '8px 14px',
                  borderRadius: '16px',
                  background: 'rgba(198, 161, 91, 0.08)',
                  marginTop: '0.5rem',
                }}
              >
                <span>Explore Celebration Itinerary</span>
                <ChevronDown size={14} className="animate-bounce" />
              </div>
            </section>

            <OrnateArabesqueDivider width="240px" color="#C6A15B" />

            {/* ======================================================== */}
            {/* CHAPTER 2: CELESTIAL ITINERARY & PROGRAMME */}
            {/* ======================================================== */}
            <section
              id="chapter-itinerary"
              className="invitation-chapter-section"
              style={{ padding: '2rem 0 1.5rem' }}
            >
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
                  margin: '1.25rem auto',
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

              {/* Detailed Programme Itinerary Timeline */}
              {eventDetails.programme && eventDetails.programme.length > 0 && (
                <div
                  style={{
                    textAlign: 'left',
                    maxWidth: '430px',
                    margin: '1.25rem auto',
                    padding: '0 0.5rem',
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
                        <span style={{ color: '#3A2E26', textAlign: 'right', fontWeight: 600 }}>
                          {item.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <OrnateArabesqueDivider width="240px" color="#C6A15B" />

            {/* ======================================================== */}
            {/* CHAPTER 3: THE ROYAL PAVILION & VENUE */}
            {/* ======================================================== */}
            <section
              id="chapter-pavilion"
              className="invitation-chapter-section"
              style={{ padding: '2rem 0 1.5rem' }}
            >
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
                  padding: '1.5rem 1.25rem',
                  maxWidth: '440px',
                  margin: '0.75rem auto',
                  boxShadow: '0 6px 20px rgba(0, 0, 0, 0.05)',
                  textAlign: 'center',
                }}
              >
                <h3
                  style={{
                    fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                    fontSize: 'clamp(1.25rem, 4.5vw, 1.55rem)',
                    color: '#1A1816',
                    fontWeight: 700,
                  }}
                >
                  {eventDetails.hallName}
                </h3>
                <p
                  style={{
                    fontSize: '0.88rem',
                    color: '#554A42',
                    margin: '6px 0 1.35rem',
                    lineHeight: 1.5,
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
                      padding: '11px 20px',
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
            </section>

            <OrnateArabesqueDivider width="240px" color="#C6A15B" />

            {/* ======================================================== */}
            {/* CHAPTER 4: HEARTFELT BLESSINGS & FAMILY CALLING CARDS */}
            {/* ======================================================== */}
            <section
              id="chapter-blessings"
              className="invitation-chapter-section"
              style={{ padding: '2rem 0 1.5rem' }}
            >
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
                  margin: '0 auto 1.25rem',
                  lineHeight: 1.55,
                }}
              >
                Your gracious presence and heartfelt prayers are our greatest treasures. Connect
                with our families or send your blessings with a single tap.
              </p>

              {/* Interactive 1-Tap Quick Blessing Chips */}
              <div style={{ maxWidth: '440px', margin: '0 auto 1.5rem', textAlign: 'left' }}>
                <div
                  style={{
                    fontSize: '0.72rem',
                    fontFamily: "var(--font-display, 'Cinzel', serif)",
                    color: '#8C6D33',
                    fontWeight: 700,
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                    marginBottom: '0.5rem',
                    textAlign: 'center',
                  }}
                >
                  Tap to Send Instant Blessing via WhatsApp
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {quickBlessings.map((b, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendWhatsAppBlessing(undefined, b.text)}
                      className="blessing-quick-chip"
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '0.84rem',
                            fontWeight: 700,
                            color: '#19392B',
                            fontFamily: "var(--font-display, 'Cinzel', serif)",
                          }}
                        >
                          {b.emoji} {b.label}
                        </span>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            color: '#128C7E',
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <MessageCircle size={13} /> Send
                        </span>
                      </div>
                      <p
                        style={{
                          fontSize: '0.78rem',
                          color: '#554A42',
                          fontStyle: 'italic',
                          lineHeight: 1.4,
                          margin: 0,
                        }}
                      >
                        &ldquo;{b.text}&rdquo;
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Family Calling Cards */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '12px',
                  maxWidth: '480px',
                  margin: '0 auto',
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
                    {rsvp?.groomContactWhatsapp && !rsvp.groomContactWhatsapp.includes('*') && (
                      <button
                        onClick={() => handleSendWhatsAppBlessing(rsvp.groomContactWhatsapp)}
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
                    {rsvp?.brideContactWhatsapp && !rsvp.brideContactWhatsapp.includes('*') && (
                      <button
                        onClick={() => handleSendWhatsAppBlessing(rsvp.brideContactWhatsapp)}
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

              {/* Closing Secular Du'a & Warm Blessings */}
              <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
                <h3
                  className="gold-foil-living"
                  style={{
                    fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                    fontSize: '1.35rem',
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
            </section>

            <OrnateArabesqueDivider width="240px" color="#C6A15B" />

            {/* ======================================================== */}
            {/* CHAPTER 5: THE DIGITAL KEEPSAKE SOUVENIR */}
            {/* ======================================================== */}
            <section
              id="chapter-keepsake"
              className="invitation-chapter-section"
              style={{ padding: '2rem 0 1.5rem' }}
            >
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
                Save your high-resolution traditional portrait card for physical printing on heavy
                cotton paper or instant sharing to your phone gallery.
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
                <div style={{ marginTop: '1.75rem' }}>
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
            </section>
          </LayeredArchFrame>
        </BotanicalBorderFrame>
      </CardTilt>
    </div>
  );
};
