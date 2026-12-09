import React, { useState, useEffect, Suspense, lazy } from 'react';
import { createPortal } from 'react-dom';
import { InvitationPublicView } from '@wedding/contracts';
import { InvitationCard } from './InvitationCard';

const ThreeCanvasCard = lazy(() =>
  import('./ThreeCanvasCard').then((m) => ({ default: m.ThreeCanvasCard })),
);
import {
  MapPin,
  Download,
  Image as ImageIcon,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Check,
} from 'lucide-react';
import { recordDownload } from '../services/api';
import { downloadCardAsPdf, downloadCardAsJpg } from '../services/cardCanvas';
import { CardThemeId, resolveInvitationContent } from '../services/invitationContent';

interface CardSuite3DProps {
  invitation: InvitationPublicView;
  themeId?: CardThemeId;
  onOpenCustomizer?: () => void;
  onReplay?: () => void;
}

export const CardSuite3D: React.FC<CardSuite3DProps> = ({
  invitation,
  themeId = 'royal-ivory',
  onOpenCustomizer,
  onReplay: _onReplay,
}) => {
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'3d' | 'classic'>('classic');
  const [webGLFailed, setWebGLFailed] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingImg, setDownloadingImg] = useState(false);

  const resolved = resolveInvitationContent(invitation);

  const handleWebGLFallback = () => {
    setWebGLFailed(true);
    setViewMode('classic');
  };

  const handleDownloadKeepsake = async () => {
    try {
      setDownloadingPdf(true);
      await downloadCardAsPdf(invitation, themeId);
      if (invitation.token && invitation.token !== 'PUBLIC-INVITE') {
        await recordDownload(invitation.token).catch(() => null);
      }
      setDownloadSuccess(`PDF saved for ${resolved.guestDisplay}!`);
      setTimeout(() => setDownloadSuccess(null), 4500);
    } catch (err) {
      console.error('3D PDF Download error:', err);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadImage = async () => {
    try {
      setDownloadingImg(true);
      await downloadCardAsJpg(invitation, themeId);
      if (invitation.token && invitation.token !== 'PUBLIC-INVITE') {
        await recordDownload(invitation.token).catch(() => null);
      }
      setDownloadSuccess(`Image saved for ${resolved.guestDisplay}!`);
      setTimeout(() => setDownloadSuccess(null), 4500);
    } catch (err) {
      console.error('3D Image Download error:', err);
    } finally {
      setDownloadingImg(false);
    }
  };

  // Keyboard Navigation: Arrow Left / Arrow Right to turn pages
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setActiveCardIndex((prev) => Math.min(2, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveCardIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        margin: '0 auto',
        padding: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Floating 2D / 3D Mode Toggle Button (Symmetrical 42px Circle at Top Left matching Top Right Audio) */}
      {!webGLFailed &&
        createPortal(
          <button
            onClick={() => setViewMode(viewMode === '3d' ? 'classic' : '3d')}
            aria-label={viewMode === '3d' ? 'Switch to 2D Classic Reader' : 'Switch to 3D Card Studio'}
            title={viewMode === '3d' ? 'Switch to 2D Classic Reader' : 'Switch to 3D Card Studio'}
            style={{
              position: 'fixed',
              top: 'clamp(8px, 1.5dvh, 16px)',
              left: 'clamp(8px, 2.5vw, 24px)',
              zIndex: 100,
              width: 'clamp(36px, 4.5vw, 42px)',
              height: 'clamp(36px, 4.5vw, 42px)',
              borderRadius: '50%',
              backgroundColor: 'rgba(8, 23, 17, 0.94)',
              border: '1.5px solid #C6A15B',
              color: '#F8F2E7',
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontSize: '0.80rem',
              fontWeight: 700,
              letterSpacing: '0.5px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.7), 0 0 16px rgba(198, 161, 91, 0.3)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              cursor: 'pointer',
              padding: 0,
              transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {viewMode === '3d' ? '2D' : '3D'}
          </button>,
          document.body,
        )}

      {/* Main Card Row: Large-screen Left Arrow + 2D/3D Card + Large-screen Right Arrow */}
      <div className="card-suite-stage-row">
        <button
          type="button"
          className="desktop-card-nav-arrow"
          onClick={() => setActiveCardIndex((prev) => Math.max(0, prev - 1))}
          disabled={activeCardIndex === 0}
          aria-label="Previous invitation card"
          title="Previous card"
        >
          <ChevronLeft size={22} />
        </button>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {viewMode === '3d' && !webGLFailed ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {/* Three.js 3D Viewport (Lazy-loaded only when user switches to 3D Studio) */}
              <Suspense
                fallback={
                  <div
                    style={{
                      width: 'var(--card-3d-width)',
                      height: 'var(--card-3d-height)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#DFC373',
                      fontFamily: "var(--font-display, 'Cinzel', serif)",
                      fontSize: '0.88rem',
                      letterSpacing: '1px',
                    }}
                  >
                    Loading 3D Card Studio...
                  </div>
                }
              >
                <ThreeCanvasCard
                  invitation={invitation}
                  themeId={themeId}
                  activeCardIndex={activeCardIndex}
                  onCardChange={setActiveCardIndex}
                  onFallback={handleWebGLFallback}
                />
              </Suspense>

              {/* Mobile-only 3D Card-Turn Navigation (Desktop uses Left/Right side arrows) */}
              <div
                className="mobile-3d-turn-nav"
                style={{
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  marginTop: 'clamp(6px, 1dvh, 10px)',
                  width: '100%',
                  flexWrap: 'wrap',
                }}
              >
                {activeCardIndex > 0 && (
                  <button
                    onClick={() => setActiveCardIndex(activeCardIndex - 1)}
                    className="card-turn-btn"
                    style={{
                      minHeight: '34px',
                      padding: '6px 14px',
                      fontSize: '0.75rem',
                      color: '#F8F2E7',
                      backgroundColor: 'rgba(16, 37, 30, 0.88)',
                      border: '1.2px solid rgba(198, 161, 91, 0.65)',
                    }}
                  >
                    <ArrowLeft size={14} />
                    <span>Previous</span>
                  </button>
                )}
                {activeCardIndex < 2 ? (
                  <button
                    onClick={() => setActiveCardIndex(activeCardIndex + 1)}
                    className="card-turn-btn primary"
                    style={{ minHeight: '34px', padding: '6px 16px', fontSize: '0.75rem' }}
                  >
                    <span>
                      {activeCardIndex === 0 ? 'View Programme & Venue' : 'View Family Blessings'}
                    </span>
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <button
                    onClick={() => setActiveCardIndex(0)}
                    className="card-turn-btn primary"
                    style={{ minHeight: '34px', padding: '6px 16px', fontSize: '0.75rem' }}
                  >
                    <RotateCcw size={14} />
                    <span>Return to Invitation</span>
                  </button>
                )}
              </div>

              {/* Contextual Maps Bar below 3D Card on Programme & Venue page */}
              {activeCardIndex === 1 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    marginTop: '8px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'center',
                      gap: '8px',
                    }}
                  >
                    {invitation.eventType === 'both' ? (
                      <>
                        <a
                          href={
                            invitation.settings?.baraat?.googleMapsUrl ||
                            'https://maps.google.com/?q=Alisha+Ashiyana+Kolkata'
                          }
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 14px',
                            backgroundColor: 'rgba(198, 161, 91, 0.16)',
                            border: '1.2px solid #C6A15B',
                            borderRadius: '24px',
                            color: '#F8F2E7',
                            fontSize: '0.72rem',
                            fontFamily: "var(--font-display, 'Cinzel', serif)",
                            fontWeight: 700,
                            letterSpacing: '0.6px',
                            textDecoration: 'none',
                          }}
                        >
                          <MapPin size={13} color="#C6A15B" />
                          <span>Baraat Map (Alisha Ashiyana)</span>
                        </a>
                        <a
                          href={
                            invitation.settings?.walima?.googleMapsUrl ||
                            'https://maps.google.com/?q=Gulshan+Hall+Kolkata'
                          }
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 14px',
                            backgroundColor: 'rgba(198, 161, 91, 0.16)',
                            border: '1.2px solid #C6A15B',
                            borderRadius: '24px',
                            color: '#F8F2E7',
                            fontSize: '0.72rem',
                            fontFamily: "var(--font-display, 'Cinzel', serif)",
                            fontWeight: 700,
                            letterSpacing: '0.6px',
                            textDecoration: 'none',
                          }}
                        >
                          <MapPin size={13} color="#C6A15B" />
                          <span>Walima Map (Gulshan Hall)</span>
                        </a>
                      </>
                    ) : (
                      <a
                        href={
                          invitation.eventDetails?.googleMapsUrl ||
                          'https://maps.google.com/?q=Alisha+Ashiyana+Kolkata'
                        }
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '6px 16px',
                          backgroundColor: 'rgba(198, 161, 91, 0.16)',
                          border: '1.2px solid #C6A15B',
                          borderRadius: '24px',
                          color: '#F8F2E7',
                          fontSize: '0.76rem',
                          fontFamily: "var(--font-display, 'Cinzel', serif)",
                          fontWeight: 700,
                          letterSpacing: '0.8px',
                          textDecoration: 'none',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <MapPin size={14} color="#C6A15B" />
                        <span>Open Venue in Google Maps</span>
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Classic Reader View (Unified 2D Card with full touch swipe & internal card turners) */
            <InvitationCard
              invitation={invitation}
              themeId={themeId}
              onOpenCustomizer={onOpenCustomizer}
              activeCardIndex={activeCardIndex}
              onCardChange={setActiveCardIndex}
              hideTabBar={true}
              hideCardTurnControls={false}
            />
          )}
        </div>

        <button
          type="button"
          className="desktop-card-nav-arrow"
          onClick={() => setActiveCardIndex((prev) => Math.min(2, prev + 1))}
          disabled={activeCardIndex === 2}
          aria-label="Next invitation card"
          title="Next card"
        >
          <ChevronRight size={22} />
        </button>
      </div>

      {/* Highlighted Stage Keepsake Action & Page Navigation Dock (Always Visible Above Fold) */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '6px',
          margin: 'clamp(5px, 0.8dvh, 9px) auto 0',
          maxWidth: '96vw',
          userSelect: 'none',
        }}
      >
        {/* Clear Labeled Page Tabs */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            flexWrap: 'wrap',
          }}
          role="tablist"
          aria-label="Invitation card pages"
        >
          {['I · Invitation', 'II · Programme', 'III · R.S.V.P.'].map((label, idx) => {
            const isActive = activeCardIndex === idx;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCardIndex(idx)}
                style={{
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontFamily: "var(--font-display, 'Cinzel', serif)",
                  fontSize: 'clamp(0.66rem, 1.8vw, 0.76rem)',
                  fontWeight: 700,
                  letterSpacing: '0.5px',
                  cursor: 'pointer',
                  border: isActive
                    ? '1.4px solid #F7E8AA'
                    : '1px solid rgba(198, 161, 91, 0.38)',
                  backgroundColor: isActive ? '#C6A15B' : 'rgba(8, 25, 18, 0.78)',
                  color: isActive ? '#122219' : '#DFC373',
                  boxShadow: isActive ? '0 0 14px rgba(198, 161, 91, 0.45)' : 'none',
                  transition: 'all 0.22s ease',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Highlighted Card Download & Customize Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <button
            type="button"
            onClick={handleDownloadKeepsake}
            disabled={downloadingPdf}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '8px 18px',
              background: 'linear-gradient(135deg, #E2BE70 0%, #C6A15B 55%, #A37D34 100%)',
              border: '1.5px solid #FFF2C6',
              borderRadius: '26px',
              color: '#17281F',
              fontSize: 'clamp(0.72rem, 1.9vw, 0.82rem)',
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontWeight: 700,
              letterSpacing: '0.6px',
              cursor: downloadingPdf ? 'wait' : 'pointer',
              boxShadow: '0 6px 20px rgba(198, 161, 91, 0.42)',
              transition: 'all 0.2s ease',
            }}
          >
            <Download size={15} />
            <span>{downloadingPdf ? 'Preparing PDF...' : 'Download PDF Card'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadImage}
            disabled={downloadingImg}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '8px 16px',
              backgroundColor: 'rgba(10, 32, 22, 0.92)',
              border: '1.4px solid #C6A15B',
              borderRadius: '26px',
              color: '#FFF2C6',
              fontSize: 'clamp(0.72rem, 1.9vw, 0.82rem)',
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontWeight: 700,
              letterSpacing: '0.6px',
              cursor: downloadingImg ? 'wait' : 'pointer',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.45)',
              transition: 'all 0.2s ease',
            }}
          >
            <ImageIcon size={15} color="#E2BE70" />
            <span>{downloadingImg ? 'Saving Image...' : 'Save as Image'}</span>
          </button>

          {onOpenCustomizer && (
            <button
              type="button"
              onClick={onOpenCustomizer}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                backgroundColor: 'rgba(10, 32, 22, 0.84)',
                border: '1.2px solid rgba(198, 161, 91, 0.58)',
                borderRadius: '26px',
                color: '#F8F2E7',
                fontSize: 'clamp(0.70rem, 1.8vw, 0.80rem)',
                fontFamily: "var(--font-display, 'Cinzel', serif)",
                fontWeight: 700,
                letterSpacing: '0.5px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              <SlidersHorizontal size={14} color="#C6A15B" />
              <span>Customize</span>
            </button>
          )}
        </div>

        {downloadSuccess && (
          <div
            role="status"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '3px 12px',
              borderRadius: '14px',
              backgroundColor: 'rgba(16, 57, 43, 0.92)',
              border: '1px solid #C6A15B',
              fontSize: '0.76rem',
              color: '#FFF2C6',
              fontWeight: 600,
            }}
          >
            <Check size={13} color="#E2BE70" />
            <span>{downloadSuccess}</span>
          </div>
        )}
      </div>
    </div>
  );
};
