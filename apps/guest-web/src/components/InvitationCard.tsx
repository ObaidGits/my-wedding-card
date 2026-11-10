import React, { useState } from 'react';
import { Calendar, MapPin, Clock, Download, Check, Heart } from 'lucide-react';
import { InvitationPublicView } from '@wedding/contracts';
import { recordDownload } from '../services/api';

interface InvitationCardProps {
  invitation: InvitationPublicView;
}

export const InvitationCard: React.FC<InvitationCardProps> = ({ invitation }) => {
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [downloadCount, setDownloadCount] = useState(invitation.downloadCount);

  const isBaraat = invitation.eventType === 'baraat';

  const handleDownload = async () => {
    try {
      setDownloading(true);
      await recordDownload(invitation.token);
      setDownloadCount((prev) => prev + 1);
      setDownloadSuccess(true);

      // In later phase, triggers real canvas/PDF rendering from physical card photograph
      const blob = new Blob(
        [
          `WEDDING INVITATION\n\nHafsha & Zeeshan\nEvent: ${invitation.eventTitle}\nHonored Guest: ${invitation.guestName}\n\nThank you for joining our celebration!`,
        ],
        { type: 'text/plain' },
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Invitation-${invitation.eventType}-${invitation.guestName.replace(/\s+/g, '_')}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Download error:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: '560px',
        margin: '2rem auto',
        padding: '2.5rem 1.5rem',
        borderRadius: '16px',
        backgroundColor: '#ffffff',
        boxShadow: '0 20px 40px rgba(0,0,0,0.06)',
        border: '1px solid rgba(197, 160, 89, 0.3)',
        textAlign: 'center',
        position: 'relative',
      }}
      className="animate-fade-in"
    >
      {/* Decorative Gold Border Inset */}
      <div
        style={{
          border: '1px solid rgba(197, 160, 89, 0.4)',
          borderRadius: '12px',
          padding: '2rem 1.5rem',
          backgroundColor: '#faf8f5',
        }}
      >
        {/* Arabic Bismillah Calligraphy Placeholder */}
        <div
          style={{
            fontSize: '1.4rem',
            fontFamily: 'var(--font-serif)',
            color: '#c5a059',
            marginBottom: '1rem',
            letterSpacing: '1px',
          }}
        >
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </div>

        <p
          style={{
            fontSize: '0.85rem',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            color: '#777',
            marginBottom: '0.5rem',
          }}
        >
          In the Name of Allah, Most Gracious, Most Merciful
        </p>

        {/* Event Badge */}
        <div
          style={{
            display: 'inline-block',
            backgroundColor: isBaraat ? 'rgba(89, 27, 38, 0.08)' : 'rgba(28, 59, 43, 0.08)',
            color: isBaraat ? '#591b26' : '#1c3b2b',
            padding: '4px 16px',
            borderRadius: '20px',
            fontSize: '0.85rem',
            fontWeight: 600,
            letterSpacing: '1px',
            textTransform: 'uppercase',
            margin: '1rem 0',
          }}
        >
          {invitation.eventTitle}
        </div>

        {/* Personalized Guest Greeting */}
        <div style={{ margin: '1.5rem 0' }}>
          <p style={{ fontSize: '0.95rem', color: '#666', marginBottom: '0.25rem' }}>
            Cordially Inviting
          </p>
          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '2rem',
              color: '#1a1a1a',
              fontWeight: 600,
            }}
          >
            {invitation.guestName}
          </h2>
        </div>

        <p
          style={{
            fontSize: '0.95rem',
            lineHeight: 1.6,
            color: '#555',
            maxWidth: '420px',
            margin: '0 auto 1.75rem',
          }}
        >
          We request the honor of your presence and warm prayers as we celebrate the wedding
          ceremony uniting
        </p>

        {/* Couple Names */}
        <div style={{ margin: '1.5rem 0' }}>
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '2.6rem',
              color: '#c5a059',
              fontWeight: 700,
              lineHeight: 1.2,
            }}
          >
            Hafsha & Zeeshan
          </h1>
          <div style={{ display: 'flex', justifyContent: 'center', margin: '0.5rem 0' }}>
            <Heart size={16} color="#c5a059" fill="#c5a059" />
          </div>
        </div>

        {/* Event Details Placeholders */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '1rem',
            margin: '2rem 0',
            padding: '1rem',
            backgroundColor: '#ffffff',
            borderRadius: '8px',
            border: '1px solid #efe8dc',
          }}
        >
          <div>
            <Calendar size={18} color="#c5a059" style={{ marginBottom: '4px' }} />
            <div style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>
              Date
            </div>
            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
              {isBaraat ? 'Baraat Ceremony' : 'Walima Reception'}
            </div>
          </div>
          <div>
            <Clock size={18} color="#c5a059" style={{ marginBottom: '4px' }} />
            <div style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>
              Time
            </div>
            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>8:00 PM Onwards</div>
          </div>
          <div>
            <MapPin size={18} color="#c5a059" style={{ marginBottom: '4px' }} />
            <div style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>
              Venue
            </div>
            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Banquet Hall</div>
          </div>
        </div>

        {/* Download Invitation Button */}
        <button
          onClick={handleDownload}
          disabled={downloading}
          style={{
            backgroundColor: '#c5a059',
            color: '#ffffff',
            border: 'none',
            padding: '12px 28px',
            borderRadius: '30px',
            fontSize: '0.95rem',
            fontWeight: 600,
            cursor: downloading ? 'wait' : 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 14px rgba(197, 160, 89, 0.4)',
            transition: 'all 0.2s ease',
          }}
        >
          {downloadSuccess ? (
            <>
              <Check size={18} />
              Downloaded
            </>
          ) : (
            <>
              <Download size={18} />
              {downloading ? 'Preparing...' : 'Save Invitation Card'}
            </>
          )}
        </button>

        {downloadCount > 0 && (
          <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: '#999' }}>
            Downloaded {downloadCount} {downloadCount === 1 ? 'time' : 'times'}
          </div>
        )}
      </div>
    </div>
  );
};
