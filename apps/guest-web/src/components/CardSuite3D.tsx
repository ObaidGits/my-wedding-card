import React, { useState } from 'react';
import { InvitationPublicView } from '@wedding/contracts';
import { ThreeCanvasCard } from './ThreeCanvasCard';
import { InvitationCard } from './InvitationCard';
import { Compass, FileText, MapPin, Download, CalendarPlus } from 'lucide-react';
import { recordDownload } from '../services/api';

interface CardSuite3DProps {
  invitation: InvitationPublicView;
}

export const CardSuite3D: React.FC<CardSuite3DProps> = ({ invitation }) => {
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'3d' | 'classic'>('3d');
  const [webGLFailed, setWebGLFailed] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const cardTabs = [
    { id: 0, label: 'I · Invitation' },
    { id: 1, label: 'II · Schedule' },
    { id: 2, label: 'III · Venue' },
    { id: 3, label: 'IV · Blessings' },
    { id: 4, label: 'V · Keepsake' },
  ];

  const handleWebGLFallback = () => {
    setWebGLFailed(true);
    setViewMode('classic');
  };

  const handleDownloadKeepsake = async () => {
    try {
      if (invitation.token) {
        await recordDownload(invitation.token);
      }
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
      window.print();
    } catch {
      window.print();
    }
  };

  const coupleNames =
    invitation.coupleNames && invitation.coupleNames !== 'Groom & Bride'
      ? invitation.coupleNames
      : invitation.settings?.couple?.coupleDisplayName || 'Hafsha & Zeeshan';

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '560px',
        margin: '0 auto',
        padding: '0.5rem 0.75rem 3rem',
      }}
    >
      {/* Top Bar: View Mode Switcher [3D Studio / Classic Reader] */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '1rem',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            backgroundColor: 'rgba(8, 23, 17, 0.85)',
            border: '1.2px solid rgba(198, 161, 91, 0.45)',
            borderRadius: '24px',
            padding: '3px',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
          }}
        >
          {!webGLFailed && (
            <button
              onClick={() => setViewMode('3d')}
              style={{
                backgroundColor: viewMode === '3d' ? 'rgba(198, 161, 91, 0.28)' : 'transparent',
                border: viewMode === '3d' ? '1px solid #C6A15B' : '1px solid transparent',
                borderRadius: '20px',
                color: viewMode === '3d' ? '#F8F2E7' : '#919780',
                padding: '6px 14px',
                fontSize: '0.74rem',
                fontFamily: "var(--font-display, 'Cinzel', serif)",
                fontWeight: 700,
                letterSpacing: '1px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s ease',
              }}
            >
              <Compass size={13} color={viewMode === '3d' ? '#C6A15B' : '#919780'} />
              <span>3D Studio</span>
            </button>
          )}

          <button
            onClick={() => setViewMode('classic')}
            style={{
              backgroundColor: viewMode === 'classic' ? 'rgba(198, 161, 91, 0.28)' : 'transparent',
              border: viewMode === 'classic' ? '1px solid #C6A15B' : '1px solid transparent',
              borderRadius: '20px',
              color: viewMode === 'classic' ? '#F8F2E7' : '#919780',
              padding: '6px 14px',
              fontSize: '0.74rem',
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontWeight: 700,
              letterSpacing: '1px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
            }}
          >
            <FileText size={13} color={viewMode === 'classic' ? '#C6A15B' : '#919780'} />
            <span>Classic Reader</span>
          </button>
        </div>
      </div>

      {/* Navigation Suite Pills (Card I to V) - Active in 3D Studio Mode */}
      {viewMode === '3d' && !webGLFailed && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '6px',
            flexWrap: 'wrap',
            marginBottom: '1.25rem',
            padding: '0 4px',
          }}
        >
          {cardTabs.map((tab) => {
            const isActive = activeCardIndex === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveCardIndex(tab.id)}
                style={{
                  backgroundColor: isActive
                    ? 'rgba(198, 161, 91, 0.22)'
                    : 'rgba(255, 255, 255, 0.04)',
                  border: isActive ? '1.5px solid #C6A15B' : '1px solid rgba(198, 161, 91, 0.25)',
                  color: isActive ? '#F8F2E7' : '#CBD5E1',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  fontSize: '0.72rem',
                  fontFamily: "var(--font-display, 'Cinzel', serif)",
                  fontWeight: isActive ? 700 : 500,
                  letterSpacing: '0.8px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  minHeight: '36px',
                  boxShadow: isActive ? '0 0 12px rgba(198, 161, 91, 0.35)' : 'none',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Card View: 3D Studio Canvas OR Classic Reader */}
      {viewMode === '3d' && !webGLFailed ? (
        <div>
          {/* Three.js 3D Viewport */}
          <ThreeCanvasCard
            invitation={invitation}
            activeCardIndex={activeCardIndex}
            onCardChange={setActiveCardIndex}
            onFallback={handleWebGLFallback}
          />

          {/* Contextual Action Bar below 3D Card */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px',
              marginTop: '1.5rem',
            }}
          >
            {activeCardIndex === 0 && (
              <a
                href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
                  `Wedding of ${coupleNames}`,
                )}&dates=20261120T133000Z/20261120T180000Z&details=${encodeURIComponent(
                  'Wedding Celebration of Hafsha & Zeeshan',
                )}&location=${encodeURIComponent('The Grand Imperial Palace, Hyderabad')}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 22px',
                  backgroundColor: 'rgba(198, 161, 91, 0.16)',
                  border: '1.2px solid #C6A15B',
                  borderRadius: '24px',
                  color: '#F8F2E7',
                  fontSize: '0.82rem',
                  fontFamily: "var(--font-display, 'Cinzel', serif)",
                  fontWeight: 700,
                  letterSpacing: '1px',
                  textDecoration: 'none',
                }}
              >
                <CalendarPlus size={15} color="#C6A15B" />
                <span>Add Celebration to Calendar</span>
              </a>
            )}

            {activeCardIndex === 2 && (
              <a
                href="https://maps.google.com/?q=The+Grand+Imperial+Palace+Hyderabad"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 22px',
                  backgroundColor: 'rgba(198, 161, 91, 0.16)',
                  border: '1.2px solid #C6A15B',
                  borderRadius: '24px',
                  color: '#F8F2E7',
                  fontSize: '0.82rem',
                  fontFamily: "var(--font-display, 'Cinzel', serif)",
                  fontWeight: 700,
                  letterSpacing: '1px',
                  textDecoration: 'none',
                }}
              >
                <MapPin size={15} color="#C6A15B" />
                <span>Open Venue in Google Maps</span>
              </a>
            )}

            {activeCardIndex === 4 && (
              <button
                onClick={handleDownloadKeepsake}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 22px',
                  background:
                    'linear-gradient(135deg, rgba(198, 161, 91, 0.25) 0%, rgba(16, 37, 30, 0.95) 100%)',
                  border: '1.5px solid #C6A15B',
                  borderRadius: '24px',
                  color: '#F8F2E7',
                  fontSize: '0.82rem',
                  fontFamily: "var(--font-display, 'Cinzel', serif)",
                  fontWeight: 700,
                  letterSpacing: '1px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
                }}
              >
                <Download size={15} color="#C6A15B" />
                <span>{downloadSuccess ? 'Keepsake Saved!' : 'Download Keepsake Pass'}</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Classic Reader View (Robust Fallback & Easy Reading) */
        <InvitationCard invitation={invitation} />
      )}
    </div>
  );
};
