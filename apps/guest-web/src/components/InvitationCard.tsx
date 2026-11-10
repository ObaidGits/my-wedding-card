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
} from 'lucide-react';
import { InvitationPublicView } from '@wedding/contracts';
import { recordDownload } from '../services/api';
import { downloadCardAsPdf, downloadCardAsJpg } from '../services/cardCanvas';
import {
  RibbonBow,
  OrnateDivider,
  CornerFlourish,
  BotanicalFloralHeader,
  KineticArchedBorder,
} from './FloralOrnaments';
import { CardTilt } from './CardTilt';
import { CountdownTimer } from './CountdownTimer';

interface InvitationCardProps {
  invitation: InvitationPublicView;
}

export const InvitationCard: React.FC<InvitationCardProps> = ({ invitation }) => {
  const [activeTab, setActiveTab] = useState<'card' | 'programme' | 'rsvp'>('card');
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

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '580px',
        margin: '0 auto',
        padding: '0.75rem',
      }}
    >
      {/* Booklet Navigation Tabs */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '8px',
          marginBottom: '1.25rem',
          backgroundColor: 'rgba(250, 245, 237, 0.95)',
          padding: '6px',
          borderRadius: '32px',
          border: '1px solid rgba(197, 160, 89, 0.4)',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
        }}
        role="tablist"
      >
        <button
          onClick={() => setActiveTab('card')}
          style={{
            flex: 1,
            padding: '9px 14px',
            borderRadius: '24px',
            border: 'none',
            fontSize: '0.85rem',
            fontFamily: "'Cinzel', serif",
            fontWeight: activeTab === 'card' ? 700 : 600,
            letterSpacing: '0.5px',
            backgroundColor: activeTab === 'card' ? '#C5A059' : 'transparent',
            color: activeTab === 'card' ? '#FFF' : '#5A4B3A',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            boxShadow: activeTab === 'card' ? '0 2px 8px rgba(197, 160, 89, 0.4)' : 'none',
          }}
          role="tab"
          aria-selected={activeTab === 'card'}
        >
          Invitation Card
        </button>
        <button
          onClick={() => setActiveTab('programme')}
          style={{
            flex: 1,
            padding: '9px 14px',
            borderRadius: '24px',
            border: 'none',
            fontSize: '0.85rem',
            fontFamily: "'Cinzel', serif",
            fontWeight: activeTab === 'programme' ? 700 : 600,
            letterSpacing: '0.5px',
            backgroundColor: activeTab === 'programme' ? '#C5A059' : 'transparent',
            color: activeTab === 'programme' ? '#FFF' : '#5A4B3A',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            boxShadow: activeTab === 'programme' ? '0 2px 8px rgba(197, 160, 89, 0.4)' : 'none',
          }}
          role="tab"
          aria-selected={activeTab === 'programme'}
        >
          Schedule & Venue
        </button>
        <button
          onClick={() => setActiveTab('rsvp')}
          style={{
            flex: 1,
            padding: '9px 14px',
            borderRadius: '24px',
            border: 'none',
            fontSize: '0.85rem',
            fontFamily: "'Cinzel', serif",
            fontWeight: activeTab === 'rsvp' ? 700 : 600,
            letterSpacing: '0.5px',
            backgroundColor: activeTab === 'rsvp' ? '#C5A059' : 'transparent',
            color: activeTab === 'rsvp' ? '#FFF' : '#5A4B3A',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            boxShadow: activeTab === 'rsvp' ? '0 2px 8px rgba(197, 160, 89, 0.4)' : 'none',
          }}
          role="tab"
          aria-selected={activeTab === 'rsvp'}
        >
          RSVP & Blessings
        </button>
      </div>

      {/* Main Physical Card Recreation Container with 3D Tilt */}
      <CardTilt>
        <div
          className="glint-container"
          style={{
            position: 'relative',
            backgroundColor: '#FAF7F2',
            borderRadius: '24px',
            padding: '1.25rem',
            boxShadow:
              '0 30px 60px -12px rgba(0, 0, 0, 0.4), 0 12px 24px -8px rgba(197, 160, 89, 0.15)',
            border: '2px solid rgba(197, 160, 89, 0.45)',
            overflow: 'hidden',
          }}
        >
          {/* Outer Botanical Garland Header */}
          <BotanicalFloralHeader color="#C5A059" leafColor="#5A6B56" />

          {/* Central Arched Card Panel */}
          <div
            style={{
              position: 'relative',
              backgroundColor: '#FFFDFB',
              borderRadius: '200px 200px 16px 16px',
              border: '2px solid #C5A059',
              padding: '2.5rem 1.5rem 2rem',
              boxShadow: 'inset 0 0 40px rgba(245, 235, 220, 0.5)',
              textAlign: 'center',
              marginTop: '0.5rem',
            }}
          >
            {/* Kinetic Golden SVG Border - Animates Stroke Drawing upon view */}
            <KineticArchedBorder color="#C5A059" />

            {/* Corner Flourishes */}
            <div
              style={{
                position: 'absolute',
                bottom: '12px',
                left: '12px',
                pointerEvents: 'none',
                zIndex: 3,
              }}
            >
              <CornerFlourish position="bottom-left" size={24} color="#C5A059" />
            </div>
            <div
              style={{
                position: 'absolute',
                bottom: '12px',
                right: '12px',
                pointerEvents: 'none',
                zIndex: 3,
              }}
            >
              <CornerFlourish position="bottom-right" size={24} color="#C5A059" />
            </div>

            {/* Golden Ribbon Bow at the Apex */}
            <div
              style={{
                marginTop: '-1.5rem',
                marginBottom: '0.75rem',
                position: 'relative',
                zIndex: 4,
              }}
            >
              <RibbonBow size={64} color="#C5A059" />
            </div>

            {/* TAB 1: FORMAL INVITATION CARD */}
            {activeTab === 'card' && (
              <div className="animate-fade-in" style={{ position: 'relative', zIndex: 4 }}>
                {/* English Opening Invocation - Refined Secular-Leaning Muslim Warmth */}
                <div
                  style={{
                    fontFamily: "'Cinzel', serif",
                    fontSize: '0.74rem',
                    letterSpacing: '2.5px',
                    color: '#8C6D33',
                    textTransform: 'uppercase',
                    fontWeight: 700,
                    marginBottom: '0.2rem',
                  }}
                >
                  In the Name of the Divine
                </div>
                <p
                  style={{
                    fontSize: '0.88rem',
                    fontStyle: 'italic',
                    fontFamily: 'var(--font-serif)',
                    color: '#5A4B3A',
                    marginBottom: '0.75rem',
                    fontWeight: 500,
                  }}
                >
                  {wording?.bismillahEnglish || 'The Most Compassionate, the Most Merciful'}
                </p>

                <OrnateDivider width="180px" color="#C5A059" />

                {/* Event Badge */}
                <div
                  style={{
                    display: 'inline-block',
                    backgroundColor: isBaraat ? 'rgba(89, 27, 38, 0.08)' : 'rgba(28, 59, 43, 0.08)',
                    color: isBaraat ? '#591B26' : '#1C3B2B',
                    padding: '5px 20px',
                    borderRadius: '20px',
                    fontSize: '0.8rem',
                    fontFamily: "'Cinzel', serif",
                    fontWeight: 700,
                    letterSpacing: '1.5px',
                    textTransform: 'uppercase',
                    margin: '0.65rem 0',
                    border: '1px solid rgba(197, 160, 89, 0.3)',
                  }}
                >
                  {invitation.eventTitle}
                </div>

                {/* Parents Request */}
                <div style={{ margin: '0.75rem 0' }}>
                  <p
                    style={{
                      fontFamily: "'Cinzel', serif",
                      fontSize: '1.05rem',
                      fontWeight: 700,
                      color: '#2C221E',
                      marginBottom: '0.25rem',
                      letterSpacing: '0.5px',
                    }}
                  >
                    {familyLine}
                  </p>
                  <p
                    style={{
                      fontSize: '0.88rem',
                      fontStyle: 'italic',
                      fontFamily: 'var(--font-serif)',
                      color: '#554A42',
                      maxWidth: '430px',
                      margin: '0 auto',
                      lineHeight: 1.5,
                    }}
                  >
                    {wording?.familyInvitationParagraph ||
                      'Together with their families, cordially invite you to celebrate the joyous union and wedding ceremony of'}
                  </p>
                </div>

                {/* Personalized Guest Badge */}
                <div
                  style={{
                    margin: '1.25rem auto',
                    padding: '1.1rem 1rem',
                    backgroundColor: '#FAF5ED',
                    borderRadius: '14px',
                    border: '1.5px solid rgba(197, 160, 89, 0.4)',
                    maxWidth: '440px',
                    boxShadow: '0 4px 16px rgba(90, 70, 30, 0.06)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.7rem',
                      textTransform: 'uppercase',
                      letterSpacing: '2.5px',
                      color: '#8C6D33',
                      marginBottom: '0.25rem',
                      fontFamily: "'Cinzel', serif",
                      fontWeight: 700,
                    }}
                  >
                    Honored Guest
                  </div>
                  <h2
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      fontSize: 'clamp(1.3rem, 5vw, 1.75rem)',
                      fontWeight: 700,
                      color: '#1A1816',
                      letterSpacing: '0.5px',
                      wordBreak: 'break-word',
                      overflowWrap: 'break-word',
                    }}
                  >
                    {invitation.webGreeting || `Dear ${invitation.guestName}`}
                  </h2>
                </div>

                {/* Couple Names with Metallic Gold Foil Shimmer */}
                <div style={{ margin: '1.25rem 0' }}>
                  <h1
                    className="gold-foil-text"
                    style={{
                      fontFamily: "'Playfair Display', var(--font-serif)",
                      fontSize: 'clamp(2rem, 7vw, 2.7rem)',
                      fontStyle: 'italic',
                      fontWeight: 700,
                      lineHeight: 1.15,
                      wordBreak: 'break-word',
                      overflowWrap: 'break-word',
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
                      gap: '12px',
                      margin: '0.35rem 0',
                    }}
                  >
                    <div
                      style={{
                        width: '46px',
                        height: '1px',
                        background: 'linear-gradient(90deg, transparent, #C5A059)',
                      }}
                    />
                    <span
                      style={{
                        fontStyle: 'italic',
                        fontFamily: "'Playfair Display', serif",
                        fontSize: '1.2rem',
                        color: '#8C6D33',
                        fontWeight: 600,
                      }}
                    >
                      weds
                    </span>
                    <div
                      style={{
                        width: '46px',
                        height: '1px',
                        background: 'linear-gradient(90deg, #C5A059, transparent)',
                      }}
                    />
                  </div>
                  <h1
                    className="gold-foil-text"
                    style={{
                      fontFamily: "'Playfair Display', var(--font-serif)",
                      fontSize: 'clamp(2rem, 7vw, 2.7rem)',
                      fontStyle: 'italic',
                      fontWeight: 700,
                      lineHeight: 1.15,
                      wordBreak: 'break-word',
                      overflowWrap: 'break-word',
                    }}
                  >
                    {couple?.groomDisplayName && couple.groomDisplayName !== 'Groom'
                      ? couple.groomDisplayName
                      : 'Zeeshan'}
                  </h1>
                </div>

                {/* Secular-Leaning Inspirational Verse */}
                {wording?.quranicVerse && (
                  <p
                    style={{
                      fontSize: '0.85rem',
                      fontStyle: 'italic',
                      fontFamily: 'var(--font-serif)',
                      color: '#6E6259',
                      maxWidth: '410px',
                      margin: '0.85rem auto',
                      lineHeight: 1.5,
                    }}
                  >
                    {wording.quranicVerse}
                  </p>
                )}

                {/* Date & Venue Snippet */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '1.25rem',
                    fontSize: '0.88rem',
                    color: '#4A3E36',
                    marginTop: '1.25rem',
                    paddingTop: '0.85rem',
                    borderTop: '1px dashed rgba(197, 160, 89, 0.5)',
                  }}
                >
                  <div>
                    <strong>{eventDetails.eventDay}</strong>, {eventDetails.eventDate}
                  </div>
                  <div>&bull;</div>
                  <div>{eventDetails.hallName}</div>
                </div>
              </div>
            )}

            {/* TAB 2: SCHEDULE & VENUE */}
            {activeTab === 'programme' && (
              <div className="animate-fade-in" style={{ padding: '0.5rem 0' }}>
                <div
                  style={{
                    fontSize: '0.75rem',
                    fontFamily: "'Cinzel', serif",
                    textTransform: 'uppercase',
                    letterSpacing: '2.5px',
                    color: '#8C6D33',
                    fontWeight: 700,
                    marginBottom: '0.5rem',
                  }}
                >
                  Event Schedule & Itinerary
                </div>

                {/* Live Countdown Timer */}
                <CountdownTimer
                  eventDate={eventDetails.eventDate}
                  eventTitle={invitation.eventTitle}
                />

                {/* Stepped Date Card */}
                <div
                  style={{
                    backgroundColor: '#FAF7F0',
                    border: '1.5px solid #EAE0D0',
                    borderRadius: '14px',
                    padding: '1.1rem',
                    margin: '0 auto 1.25rem',
                    maxWidth: '380px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.04)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: '#7A6B5D',
                      textTransform: 'uppercase',
                      fontFamily: "'Cinzel', serif",
                      letterSpacing: '1px',
                    }}
                  >
                    {eventDetails.eventDay}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Cinzel', serif",
                      fontSize: '2.6rem',
                      fontWeight: 700,
                      color: '#C5A059',
                      lineHeight: 1,
                      margin: '6px 0',
                    }}
                  >
                    {eventDetails.eventDate.split('-')[2] || '24'}
                  </div>
                  <div
                    style={{
                      fontSize: '0.88rem',
                      fontWeight: 600,
                      color: '#2C221E',
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                    }}
                  >
                    {new Date(eventDetails.eventDate).toLocaleString('default', {
                      month: 'long',
                    }) || 'December'}{' '}
                    {eventDetails.eventDate.split('-')[0] || '2026'}
                  </div>
                  <div style={{ fontSize: '0.88rem', color: '#554A42', marginTop: '6px' }}>
                    Arrival & Reception: <strong>{eventDetails.time}</strong>
                  </div>
                </div>

                {/* Detailed Programme Times */}
                {eventDetails.programme && eventDetails.programme.length > 0 && (
                  <div
                    style={{
                      textAlign: 'left',
                      maxWidth: '420px',
                      margin: '0 auto 1.5rem',
                      padding: '0 0.5rem',
                    }}
                  >
                    <h4
                      style={{
                        fontFamily: "'Cinzel', serif",
                        fontSize: '1rem',
                        color: '#2C221E',
                        marginBottom: '0.75rem',
                        textAlign: 'center',
                        fontWeight: 700,
                        letterSpacing: '1px',
                      }}
                    >
                      Celebration Itinerary
                    </h4>
                    {eventDetails.programme.map((item, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 12px',
                          borderBottom: '1px solid #F0EAE0',
                          fontSize: '0.9rem',
                        }}
                      >
                        <span
                          style={{
                            fontWeight: 700,
                            color: '#C5A059',
                            fontFamily: "'Cinzel', serif",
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

                {/* Venue Card */}
                <div
                  style={{
                    backgroundColor: '#FAF5ED',
                    border: '1.5px solid #EAE0D0',
                    borderRadius: '14px',
                    padding: '1.35rem 1rem',
                    maxWidth: '430px',
                    margin: '0 auto',
                    textAlign: 'center',
                    boxShadow: '0 4px 16px rgba(90, 70, 30, 0.05)',
                  }}
                >
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: '#C5A059',
                    }}
                  >
                    <MapPin size={18} />
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontFamily: "'Cinzel', serif",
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
                      fontFamily: "'Playfair Display', serif",
                      fontSize: '1.45rem',
                      color: '#1A1816',
                      marginTop: '0.5rem',
                      fontWeight: 700,
                    }}
                  >
                    {eventDetails.hallName}
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: '#554A42', margin: '6px 0 1.25rem' }}>
                    {eventDetails.address}
                    <br />
                    {eventDetails.cityStatePin}
                  </p>

                  {/* Venue Action Buttons */}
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
                        padding: '9px 18px',
                        backgroundColor: '#C5A059',
                        color: '#FFF',
                        borderRadius: '24px',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        textDecoration: 'none',
                        boxShadow: '0 3px 10px rgba(197, 160, 89, 0.35)',
                      }}
                    >
                      <Navigation size={15} />
                      Get Directions
                    </a>

                    <button
                      onClick={handleAddToCalendar}
                      style={{
                        padding: '9px 14px',
                        backgroundColor: '#FFF',
                        color: '#4A3E36',
                        border: '1px solid #CBD5E1',
                        borderRadius: '24px',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        cursor: 'pointer',
                      }}
                      title="Open Google Calendar event"
                    >
                      <CalendarPlus size={14} />
                      Google Calendar
                    </button>

                    <button
                      onClick={handleDownloadIcs}
                      style={{
                        padding: '9px 14px',
                        backgroundColor: '#FAF5ED',
                        color: '#5A4B3A',
                        border: '1px solid #EAE0D0',
                        borderRadius: '24px',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        cursor: 'pointer',
                      }}
                      title="Download .ics file for Apple Calendar, Outlook, or Android"
                    >
                      <CalendarPlus size={14} />
                      Download .ICS
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: RSVP & BLESSINGS */}
            {activeTab === 'rsvp' && (
              <div className="animate-fade-in" style={{ padding: '0.5rem 0' }}>
                <div
                  style={{
                    fontSize: '0.75rem',
                    fontFamily: "'Cinzel', serif",
                    textTransform: 'uppercase',
                    letterSpacing: '2.5px',
                    color: '#8C6D33',
                    fontWeight: 700,
                    marginBottom: '0.5rem',
                  }}
                >
                  R.S.V.P. & Warm Wishes
                </div>

                <p
                  style={{
                    fontSize: '0.88rem',
                    fontStyle: 'italic',
                    fontFamily: 'var(--font-serif)',
                    color: '#6E6259',
                    maxWidth: '400px',
                    margin: '0 auto 1.35rem',
                    lineHeight: 1.5,
                  }}
                >
                  Your presence and heartfelt warm wishes are the greatest gifts to our families.
                  Please feel free to connect with us for any assistance.
                </p>

                {/* RSVP Contact Cards */}
                {rsvp?.visibility === 'hidden' ? (
                  <div
                    style={{
                      backgroundColor: '#FAF5ED',
                      padding: '1.35rem',
                      borderRadius: '14px',
                      border: '1px solid #EAE0D0',
                      maxWidth: '420px',
                      margin: '0 auto 1.5rem',
                      textAlign: 'center',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.9rem',
                        color: '#8C6D33',
                        fontWeight: 700,
                        fontFamily: "'Cinzel', serif",
                        marginBottom: '4px',
                      }}
                    >
                      Heartfelt Welcomes & Blessings
                    </div>
                    <p
                      style={{
                        fontSize: '0.88rem',
                        color: '#554A42',
                        margin: 0,
                        fontStyle: 'italic',
                      }}
                    >
                      Your gracious presence and heartfelt prayers are our family’s highest honor.
                    </p>
                  </div>
                ) : (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: '12px',
                      maxWidth: '480px',
                      margin: '0 auto 1.5rem',
                    }}
                  >
                    {/* Groom Side Contact */}
                    <div
                      style={{
                        backgroundColor: '#FAF5ED',
                        padding: '1.1rem',
                        borderRadius: '12px',
                        border: '1.5px solid #EAE0D0',
                        textAlign: 'center',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.72rem',
                          fontFamily: "'Cinzel', serif",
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
                          fontFamily: "'Playfair Display', serif",
                          fontWeight: 700,
                          fontSize: '1.05rem',
                          color: '#1A1816',
                          margin: '4px 0',
                        }}
                      >
                        {rsvp?.groomContactName || 'Family'}
                      </div>
                      <div
                        style={{
                          fontSize: '0.85rem',
                          color: '#554A42',
                          fontFamily: 'monospace',
                          marginBottom: '10px',
                        }}
                      >
                        {rsvp?.groomContactPhone || '+91 ** **** ****'}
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
                              color: '#1C3B2B',
                              padding: '5px 12px',
                              backgroundColor: '#FFF',
                              borderRadius: '16px',
                              border: '1px solid #CBD5E1',
                              textDecoration: 'none',
                              fontWeight: 600,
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
                              padding: '5px 12px',
                              backgroundColor: '#FFF',
                              borderRadius: '16px',
                              border: '1px solid #CBD5E1',
                              cursor: 'pointer',
                              fontWeight: 600,
                            }}
                          >
                            <MessageCircle size={13} /> WhatsApp
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Bride Side Contact */}
                    <div
                      style={{
                        backgroundColor: '#FAF5ED',
                        padding: '1.1rem',
                        borderRadius: '12px',
                        border: '1.5px solid #EAE0D0',
                        textAlign: 'center',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.72rem',
                          fontFamily: "'Cinzel', serif",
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
                          fontFamily: "'Playfair Display', serif",
                          fontWeight: 700,
                          fontSize: '1.05rem',
                          color: '#1A1816',
                          margin: '4px 0',
                        }}
                      >
                        {rsvp?.brideContactName || 'Family'}
                      </div>
                      <div
                        style={{
                          fontSize: '0.85rem',
                          color: '#554A42',
                          fontFamily: 'monospace',
                          marginBottom: '10px',
                        }}
                      >
                        {rsvp?.brideContactPhone || '+91 ** **** ****'}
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
                              color: '#1C3B2B',
                              padding: '5px 12px',
                              backgroundColor: '#FFF',
                              borderRadius: '16px',
                              border: '1px solid #CBD5E1',
                              textDecoration: 'none',
                              fontWeight: 600,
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
                              padding: '5px 12px',
                              backgroundColor: '#FFF',
                              borderRadius: '16px',
                              border: '1px solid #CBD5E1',
                              cursor: 'pointer',
                              fontWeight: 600,
                            }}
                          >
                            <MessageCircle size={13} /> WhatsApp
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Closing Du'a & Warm Blessings */}
                <div style={{ marginTop: '1.25rem' }}>
                  <h3
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      fontSize: '1.4rem',
                      fontStyle: 'italic',
                      color: '#C5A059',
                      marginBottom: '0.35rem',
                      fontWeight: 700,
                    }}
                  >
                    Warm Blessings & Wishes
                  </h3>
                  <p
                    style={{
                      fontSize: '0.88rem',
                      fontStyle: 'italic',
                      fontFamily: 'var(--font-serif)',
                      color: '#6E6259',
                      maxWidth: '410px',
                      margin: '0 auto',
                      whiteSpace: 'pre-line',
                      lineHeight: 1.5,
                    }}
                  >
                    {wording?.closingPrayer ||
                      'With the blessings of Almighty God\nAwaiting your gracious presence and heartfelt warm wishes to bless the couple.'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Keepsake Card Download Section (High Priority Deliverable) */}
          <div
            style={{
              marginTop: '1.25rem',
              padding: '1.35rem 1rem',
              backgroundColor: '#FAF5ED',
              borderRadius: '18px',
              border: '1.5px solid rgba(197, 160, 89, 0.45)',
              textAlign: 'center',
              boxShadow: '0 4px 16px rgba(90, 70, 30, 0.05)',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.78rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                color: '#8C6D33',
                fontFamily: "'Cinzel', serif",
                marginBottom: '0.4rem',
              }}
            >
              <Sparkles size={14} color="#C5A059" />
              Personalized Keepsake Wedding Card
            </div>
            <p
              style={{
                fontSize: '0.86rem',
                color: '#554A42',
                marginBottom: '1rem',
                lineHeight: 1.45,
                maxWidth: '440px',
                margin: '0 auto 1rem',
              }}
            >
              Download your high-resolution traditional portrait card for printing or instant saving
              to your phone gallery.
            </p>

            <div
              style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}
            >
              {/* PDF Button */}
              <button
                onClick={handleDownloadPdf}
                disabled={downloadingPdf}
                style={{
                  backgroundColor: '#C5A059',
                  color: '#FFF',
                  border: 'none',
                  padding: '11px 22px',
                  borderRadius: '24px',
                  fontSize: '0.9rem',
                  fontFamily: "'Cinzel', serif",
                  fontWeight: 700,
                  letterSpacing: '0.5px',
                  cursor: downloadingPdf ? 'wait' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 14px rgba(197, 160, 89, 0.4)',
                  transition: 'all 0.2s ease',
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
                  backgroundColor: '#FFF',
                  color: '#4A3E36',
                  border: '1.5px solid #CBD5E1',
                  padding: '11px 20px',
                  borderRadius: '24px',
                  fontSize: '0.9rem',
                  fontFamily: "'Cinzel', serif",
                  fontWeight: 700,
                  letterSpacing: '0.5px',
                  cursor: downloadingJpg ? 'wait' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.2s ease',
                }}
              >
                <ImageIcon size={17} />
                {downloadingJpg ? 'Saving JPG...' : 'Save as JPG'}
              </button>
            </div>

            {downloadSuccess && (
              <div
                style={{
                  marginTop: '0.85rem',
                  color: '#1C3B2B',
                  fontSize: '0.85rem',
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
              <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#999' }}>
                Downloaded {downloadCount} {downloadCount === 1 ? 'time' : 'times'}
              </div>
            )}
          </div>
        </div>
      </CardTilt>
    </div>
  );
};
