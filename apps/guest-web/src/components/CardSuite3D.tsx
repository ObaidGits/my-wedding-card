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
    { id: 4, label: 'V · Download Card' },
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
        maxWidth: '880px',
        margin: '0 auto',
        padding: '0.25rem 0.75rem 3rem',
      }}
    >
      {/* Floating Mode Switcher Button (FAB) at Bottom-Right Corner - Zero Header Clutter */}
      {!webGLFailed && (
        <button
          onClick={() => setViewMode(viewMode === '3d' ? 'classic' : '3d')}
          style={{
            position: 'fixed',
            bottom: '22px',
            right: '22px',
            zIndex: 100,
            backgroundColor: 'rgba(8, 23, 17, 0.94)',
            border: '1.5px solid #C6A15B',
            borderRadius: '28px',
            padding: '9px 18px',
            color: '#F8F2E7',
            fontFamily: "var(--font-display, 'Cinzel', serif)",
            fontSize: '0.76rem',
            fontWeight: 700,
            letterSpacing: '1px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.7), 0 0 16px rgba(198, 161, 91, 0.25)',
            backdropFilter: 'blur(12px)',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
          }}
          title={viewMode === '3d' ? 'Switch to Classic 2D Reader' : 'Switch to 3D Card Studio'}
        >
          {viewMode === '3d' ? (
            <>
              <FileText size={15} color="#C6A15B" />
              <span>Classic Reader</span>
            </>
          ) : (
            <>
              <Compass size={15} color="#C6A15B" />
              <span>3D Studio</span>
            </>
          )}
        </button>
      )}

      {/* Navigation Suite Pills (Card I to V) - Active in 3D Studio Mode */}
      {viewMode === '3d' && !webGLFailed && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '6px',
            flexWrap: 'wrap',
            marginBottom: '1rem',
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
                  padding: '6px 14px',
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
              marginTop: '1.25rem',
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
                  transition: 'all 0.2s ease',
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
                  transition: 'all 0.2s ease',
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
                  transition: 'all 0.2s ease',
                }}
              >
                <Download size={15} color="#C6A15B" />
                <span>{downloadSuccess ? 'Keepsake Saved!' : 'Download Invitation Card'}</span>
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
