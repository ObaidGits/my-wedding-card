import React, { useState } from 'react';
import {
  MapPin,
  Check,
  Navigation,
  CalendarPlus,
  Phone,
  FileText,
  Image as ImageIcon,
} from 'lucide-react';
import { InvitationPublicView } from '@wedding/contracts';
import { recordDownload } from '../services/api';
import { downloadCardAsPdf, downloadCardAsJpg } from '../services/cardCanvas';
import { RibbonBow, OrnateDivider, CornerFlourish, BotanicalFloralHeader } from './FloralOrnaments';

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
  const father = family?.fatherName || fallbackFamily?.fatherName || 'Parents';
  const mother = family?.motherName || fallbackFamily?.motherName || '';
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
    const title = `${invitation.eventTitle} - ${couple?.coupleDisplayName || 'Wedding'}`;
    const location = `${eventDetails.hallName}, ${eventDetails.address}, ${eventDetails.cityStatePin}`;
    const details = `Wedding celebration invitation for ${invitation.guestName}.\nVenue: ${eventDetails.hallName}\nTime: ${eventDetails.time}`;

    // Format ISO date to YYYYMMDD for all-day or evening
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

  // Universal .ics Calendar helper (works on iPhone, Mac, Outlook, Android)
  const handleDownloadIcs = () => {
    const title = `${invitation.eventTitle} - ${couple?.coupleDisplayName || 'Wedding'}`;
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
          marginBottom: '1rem',
          backgroundColor: '#FAF5ED',
          padding: '6px',
          borderRadius: '32px',
          border: '1px solid rgba(197, 160, 89, 0.3)',
        }}
        role="tablist"
      >
        <button
          onClick={() => setActiveTab('card')}
          style={{
            flex: 1,
            padding: '8px 14px',
            borderRadius: '24px',
            border: 'none',
            fontSize: '0.85rem',
            fontWeight: activeTab === 'card' ? 600 : 500,
            backgroundColor: activeTab === 'card' ? '#C5A059' : 'transparent',
            color: activeTab === 'card' ? '#FFF' : '#5A4B3A',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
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
            padding: '8px 14px',
            borderRadius: '24px',
            border: 'none',
            fontSize: '0.85rem',
            fontWeight: activeTab === 'programme' ? 600 : 500,
            backgroundColor: activeTab === 'programme' ? '#C5A059' : 'transparent',
            color: activeTab === 'programme' ? '#FFF' : '#5A4B3A',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          role="tab"
          aria-selected={activeTab === 'programme'}
        >
          Programme & Venue
        </button>
        <button
          onClick={() => setActiveTab('rsvp')}
          style={{
            flex: 1,
            padding: '8px 14px',
            borderRadius: '24px',
            border: 'none',
            fontSize: '0.85rem',
            fontWeight: activeTab === 'rsvp' ? 600 : 500,
            backgroundColor: activeTab === 'rsvp' ? '#C5A059' : 'transparent',
            color: activeTab === 'rsvp' ? '#FFF' : '#5A4B3A',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          role="tab"
          aria-selected={activeTab === 'rsvp'}
        >
          RSVP & Blessings
        </button>
      </div>

      {/* Main Physical Card Recreation Container */}
      <div
        style={{
          position: 'relative',
          backgroundColor: '#FAF7F2',
          borderRadius: '24px',
          padding: '1.25rem',
          boxShadow: '0 20px 48px rgba(90, 70, 30, 0.12), 0 4px 12px rgba(0, 0, 0, 0.04)',
          border: '1px solid #EAE0D0',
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
            boxShadow: 'inset 0 0 40px rgba(245, 235, 220, 0.4)',
            textAlign: 'center',
            marginTop: '0.5rem',
          }}
        >
          {/* Inner hairline gold border */}
          <div
            style={{
              position: 'absolute',
              inset: '8px',
              borderRadius: '192px 192px 12px 12px',
              border: '1px solid rgba(197, 160, 89, 0.4)',
              pointerEvents: 'none',
            }}
          />

          {/* Corner Flourishes */}
          <div
            style={{ position: 'absolute', bottom: '12px', left: '12px', pointerEvents: 'none' }}
          >
            <CornerFlourish position="bottom-left" size={24} color="#C5A059" />
          </div>
          <div
            style={{ position: 'absolute', bottom: '12px', right: '12px', pointerEvents: 'none' }}
          >
            <CornerFlourish position="bottom-right" size={24} color="#C5A059" />
          </div>

          {/* Golden Ribbon Bow at the Apex */}
          <div style={{ marginTop: '-1.5rem', marginBottom: '0.75rem' }}>
            <RibbonBow size={64} color="#C5A059" />
          </div>

          {/* TAB 1: FORMAL INVITATION CARD */}
          {activeTab === 'card' && (
            <div className="animate-fade-in">
              {/* Arabic Bismillah Calligraphy */}
              <div
                style={{
                  fontSize: '1.6rem',
                  fontFamily: 'var(--font-arabic)',
                  color: '#C5A059',
                  marginBottom: '0.25rem',
                  letterSpacing: '1px',
                  direction: 'rtl',
                }}
              >
                {wording?.bismillahArabic || 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'}
              </div>

              {/* English Opening */}
              <p
                style={{
                  fontSize: '0.8rem',
                  fontStyle: 'italic',
                  fontFamily: 'var(--font-serif)',
                  color: '#7A6B5D',
                  marginBottom: '0.75rem',
                }}
              >
                {wording?.bismillahEnglish ||
                  'In the name of Allah, the Most Beneficent & the Merciful'}
              </p>

              <OrnateDivider width="180px" color="#C5A059" />

              {/* Event Badge */}
              <div
                style={{
                  display: 'inline-block',
                  backgroundColor: isBaraat ? 'rgba(89, 27, 38, 0.08)' : 'rgba(28, 59, 43, 0.08)',
                  color: isBaraat ? '#591B26' : '#1C3B2B',
                  padding: '4px 18px',
                  borderRadius: '16px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  letterSpacing: '1.5px',
                  textTransform: 'uppercase',
                  margin: '0.5rem 0',
                }}
              >
                {invitation.eventTitle}
              </div>

              {/* Parents Request */}
              <div style={{ margin: '0.75rem 0' }}>
                <p
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.05rem',
                    fontWeight: 600,
                    color: '#2C221E',
                    marginBottom: '0.2rem',
                  }}
                >
                  {familyLine}
                </p>
                <p
                  style={{
                    fontSize: '0.85rem',
                    fontStyle: 'italic',
                    fontFamily: 'var(--font-serif)',
                    color: '#554A42',
                    maxWidth: '420px',
                    margin: '0 auto',
                    lineHeight: 1.45,
                  }}
                >
                  {wording?.familyInvitationParagraph ||
                    'Request the pleasure of your gracious esteemed presence on the auspicious occasion of the wedding ceremony uniting'}
                </p>
              </div>

              {/* Personalized Guest Badge */}
              <div
                style={{
                  margin: '1.25rem auto',
                  padding: '1rem',
                  backgroundColor: '#FAF5ED',
                  borderRadius: '12px',
                  border: '1px solid #EAE0D0',
                  maxWidth: '440px',
                }}
              >
                <div
                  style={{
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    color: '#8C6D33',
                    marginBottom: '0.25rem',
                    fontWeight: 600,
                  }}
                >
                  Honored Guest
                </div>
                <h2
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 'clamp(1.25rem, 5vw, 1.7rem)',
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

              {/* Couple Names */}
              <div style={{ margin: '1.25rem 0' }}>
                <h1
                  style={{
                    fontFamily: "'Playfair Display', var(--font-serif)",
                    fontSize: 'clamp(1.8rem, 6vw, 2.4rem)',
                    fontStyle: 'italic',
                    color: '#C5A059',
                    fontWeight: 700,
                    lineHeight: 1.15,
                    wordBreak: 'break-word',
                    overflowWrap: 'break-word',
                  }}
                >
                  {couple?.brideDisplayName || 'Bride'}
                </h1>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    margin: '0.35rem 0',
                  }}
                >
                  <div style={{ width: '40px', height: '1px', backgroundColor: '#C5A059' }} />
                  <span
                    style={{
                      fontStyle: 'italic',
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.1rem',
                      color: '#8C6D33',
                    }}
                  >
                    weds
                  </span>
                  <div style={{ width: '40px', height: '1px', backgroundColor: '#C5A059' }} />
                </div>
                <h1
                  style={{
                    fontFamily: "'Playfair Display', var(--font-serif)",
                    fontSize: 'clamp(1.8rem, 6vw, 2.4rem)',
                    fontStyle: 'italic',
                    color: '#C5A059',
                    fontWeight: 700,
                    lineHeight: 1.15,
                    wordBreak: 'break-word',
                    overflowWrap: 'break-word',
                  }}
                >
                  {couple?.groomDisplayName || 'Groom'}
                </h1>
              </div>

              {/* Quranic Verse */}
              {wording?.quranicVerse && (
                <p
                  style={{
                    fontSize: '0.8rem',
                    fontStyle: 'italic',
                    fontFamily: 'var(--font-serif)',
                    color: '#7A6B5D',
                    maxWidth: '380px',
                    margin: '0.75rem auto',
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
                  fontSize: '0.85rem',
                  color: '#4A3E36',
                  marginTop: '1rem',
                  paddingTop: '0.75rem',
                  borderTop: '1px dashed #EAE0D0',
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

          {/* TAB 2: PROGRAMME & VENUE */}
          {activeTab === 'programme' && (
            <div className="animate-fade-in" style={{ padding: '0.5rem 0' }}>
              <div
                style={{
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  color: '#8C6D33',
                  fontWeight: 600,
                  marginBottom: '0.5rem',
                }}
              >
                Event Schedule & Itinerary
              </div>

              {/* Stepped Date Card */}
              <div
                style={{
                  backgroundColor: '#FAF7F0',
                  border: '1px solid #EAE0D0',
                  borderRadius: '12px',
                  padding: '1rem',
                  margin: '0 auto 1.25rem',
                  maxWidth: '380px',
                }}
              >
                <div style={{ fontSize: '0.8rem', color: '#7A6B5D', textTransform: 'uppercase' }}>
                  {eventDetails.eventDay}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '2.5rem',
                    fontWeight: 700,
                    color: '#C5A059',
                    lineHeight: 1,
                    margin: '4px 0',
                  }}
                >
                  {eventDetails.eventDate.split('-')[2] || '24'}
                </div>
                <div
                  style={{
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: '#2C221E',
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                  }}
                >
                  {new Date(eventDetails.eventDate).toLocaleString('default', { month: 'long' }) ||
                    'December'}{' '}
                  {eventDetails.eventDate.split('-')[0] || '2026'}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#554A42', marginTop: '4px' }}>
                  Arrival & Reception: <strong>{eventDetails.time}</strong>
                </div>
              </div>

              {/* Detailed Programme Times */}
              {eventDetails.programme && eventDetails.programme.length > 0 && (
                <div
                  style={{
                    textAlign: 'left',
                    maxWidth: '400px',
                    margin: '0 auto 1.5rem',
                    padding: '0 0.5rem',
                  }}
                >
                  <h4
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.1rem',
                      color: '#2C221E',
                      marginBottom: '0.75rem',
                      textAlign: 'center',
                    }}
                  >
                    Programme Schedule
                  </h4>
                  {eventDetails.programme.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 12px',
                        borderBottom: '1px solid #F0EAE0',
                        fontSize: '0.9rem',
                      }}
                    >
                      <span style={{ fontWeight: 600, color: '#C5A059', minWidth: '90px' }}>
                        {item.time}
                      </span>
                      <span style={{ color: '#3A2E26', textAlign: 'right' }}>{item.title}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Venue Card */}
              <div
                style={{
                  backgroundColor: '#FAF5ED',
                  border: '1px solid #EAE0D0',
                  borderRadius: '12px',
                  padding: '1.25rem 1rem',
                  maxWidth: '420px',
                  margin: '0 auto',
                  textAlign: 'center',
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
                      textTransform: 'uppercase',
                      letterSpacing: '1.5px',
                      fontWeight: 600,
                    }}
                  >
                    Venue Location
                  </span>
                </div>
                <h3
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.4rem',
                    color: '#1A1816',
                    marginTop: '0.5rem',
                  }}
                >
                  {eventDetails.hallName}
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#554A42', margin: '4px 0 1rem' }}>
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
                      padding: '8px 16px',
                      backgroundColor: '#C5A059',
                      color: '#FFF',
                      borderRadius: '20px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      textDecoration: 'none',
                    }}
                  >
                    <Navigation size={15} />
                    Get Directions
                  </a>

                  <button
                    onClick={handleAddToCalendar}
                    style={{
                      padding: '8px 14px',
                      backgroundColor: '#FFF',
                      color: '#4A3E36',
                      border: '1px solid #CBD5E1',
                      borderRadius: '20px',
                      fontSize: '0.82rem',
                      fontWeight: 500,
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
                      padding: '8px 14px',
                      backgroundColor: '#FAF5ED',
                      color: '#5A4B3A',
                      border: '1px solid #EAE0D0',
                      borderRadius: '20px',
                      fontSize: '0.82rem',
                      fontWeight: 500,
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
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  color: '#8C6D33',
                  fontWeight: 600,
                  marginBottom: '0.5rem',
                }}
              >
                R.S.V.P. & Contact
              </div>

              <p
                style={{
                  fontSize: '0.85rem',
                  fontStyle: 'italic',
                  fontFamily: 'var(--font-serif)',
                  color: '#6E6259',
                  maxWidth: '380px',
                  margin: '0 auto 1.25rem',
                }}
              >
                Your prayers and gracious presence are the greatest gifts to our family. Please
                reach out for any assistance.
              </p>

              {/* RSVP Cards */}
              {rsvp?.visibility === 'hidden' ? (
                <div
                  style={{
                    backgroundColor: '#FAF5ED',
                    padding: '1.25rem',
                    borderRadius: '12px',
                    border: '1px solid #EAE0D0',
                    maxWidth: '420px',
                    margin: '0 auto 1.5rem',
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.85rem',
                      color: '#8C6D33',
                      fontWeight: 600,
                      marginBottom: '4px',
                    }}
                  >
                    Warm Welcomes & Blessings
                  </div>
                  <p
                    style={{
                      fontSize: '0.85rem',
                      color: '#554A42',
                      margin: 0,
                      fontStyle: 'italic',
                    }}
                  >
                    Your gracious presence and heartfelt prayers are our family’s greatest honor.
                  </p>
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '12px',
                    maxWidth: '460px',
                    margin: '0 auto 1.5rem',
                  }}
                >
                  {/* Groom Side Contact */}
                  <div
                    style={{
                      backgroundColor: '#FAF5ED',
                      padding: '1rem',
                      borderRadius: '10px',
                      border: '1px solid #EAE0D0',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', color: '#8C6D33', fontWeight: 600 }}>
                      Groom Side
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontWeight: 600,
                        fontSize: '1rem',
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
                        marginBottom: '8px',
                      }}
                    >
                      {rsvp?.groomContactPhone || '+91 ** **** ****'}
                    </div>
                    {rsvp?.groomContactPhone && !rsvp.groomContactPhone.includes('*') && (
                      <a
                        href={`tel:${rsvp.groomContactPhone.replace(/\s+/g, '')}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.75rem',
                          color: '#1C3B2B',
                          padding: '4px 10px',
                          backgroundColor: '#FFF',
                          borderRadius: '12px',
                          border: '1px solid #CBD5E1',
                          textDecoration: 'none',
                        }}
                      >
                        <Phone size={12} /> Call
                      </a>
                    )}
                  </div>

                  {/* Bride Side Contact */}
                  <div
                    style={{
                      backgroundColor: '#FAF5ED',
                      padding: '1rem',
                      borderRadius: '10px',
                      border: '1px solid #EAE0D0',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', color: '#8C6D33', fontWeight: 600 }}>
                      Bride Side
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontWeight: 600,
                        fontSize: '1rem',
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
                        marginBottom: '8px',
                      }}
                    >
                      {rsvp?.brideContactPhone || '+91 ** **** ****'}
                    </div>
                    {rsvp?.brideContactPhone && !rsvp.brideContactPhone.includes('*') && (
                      <a
                        href={`tel:${rsvp.brideContactPhone.replace(/\s+/g, '')}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.75rem',
                          color: '#1C3B2B',
                          padding: '4px 10px',
                          backgroundColor: '#FFF',
                          borderRadius: '12px',
                          border: '1px solid #CBD5E1',
                          textDecoration: 'none',
                        }}
                      >
                        <Phone size={12} /> Call
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Closing Du'a & In Shaa Allah */}
              <div style={{ marginTop: '1rem' }}>
                <h3
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.4rem',
                    fontStyle: 'italic',
                    color: '#C5A059',
                    marginBottom: '0.25rem',
                  }}
                >
                  In Shaa Allah
                </h3>
                <p
                  style={{
                    fontSize: '0.85rem',
                    fontStyle: 'italic',
                    fontFamily: 'var(--font-serif)',
                    color: '#6E6259',
                    maxWidth: '380px',
                    margin: '0 auto',
                    whiteSpace: 'pre-line',
                  }}
                >
                  {wording?.closingPrayer ||
                    'Awaiting your gracious presence to bless the couple with your Du’as.'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Keepsake Card Download Section (High Priority Deliverable) */}
        <div
          style={{
            marginTop: '1.25rem',
            padding: '1.25rem',
            backgroundColor: '#FAF5ED',
            borderRadius: '16px',
            border: '1px solid rgba(197, 160, 89, 0.4)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: '0.8rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              color: '#8C6D33',
              marginBottom: '0.5rem',
            }}
          >
            Personalized Keepsake Wedding Card
          </div>
          <p
            style={{ fontSize: '0.85rem', color: '#554A42', marginBottom: '1rem', lineHeight: 1.4 }}
          >
            Download your high-resolution traditional portrait card for printing or instant saving
            to your phone gallery.
          </p>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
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
                fontWeight: 600,
                cursor: downloadingPdf ? 'wait' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(197, 160, 89, 0.35)',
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
                border: '1px solid #CBD5E1',
                padding: '11px 20px',
                borderRadius: '24px',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: downloadingJpg ? 'wait' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <ImageIcon size={17} />
              {downloadingJpg ? 'Saving JPG...' : 'Save as JPG'}
            </button>
          </div>

          {downloadSuccess && (
            <div
              style={{
                marginTop: '0.75rem',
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
    </div>
  );
};
