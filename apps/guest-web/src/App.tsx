import { useState, useEffect } from 'react';
import { InvitationPublicView, DEFAULT_WEDDING_SETTINGS } from '@wedding/contracts';
import { fetchInvitation, fetchPublicSettings } from './services/api';
import { InvitationCard } from './components/InvitationCard';
import { RoyalEnvelope } from './components/RoyalEnvelope';
import { GoldDustCanvas } from './components/GoldDustCanvas';
import { AmbientAudioToggle } from './components/AmbientAudio';
import { AlertCircle, Loader2 } from 'lucide-react';

export function App() {
  const [token, setToken] = useState<string | null>(null);
  const [invitation, setInvitation] = useState<InvitationPublicView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEnvelopeOpened, setIsEnvelopeOpened] = useState(false);

  // Extract token from path /invite/:token or query string ?token=xyz
  useEffect(() => {
    // Set noindex to protect guest privacy from search engines
    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow');

    const pathname = window.location.pathname;
    const match = pathname.match(/\/invite\/([A-Za-z0-9_-]+)/);
    const queryParams = new URLSearchParams(window.location.search);
    const extractedToken = match?.[1] || queryParams.get('token');

    const updateSocialMeta = (title: string, desc: string) => {
      document.title = title;
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', title);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', desc);
      const twTitle = document.querySelector('meta[name="twitter:title"]');
      if (twTitle) twTitle.setAttribute('content', title);
      const twDesc = document.querySelector('meta[name="twitter:description"]');
      if (twDesc) twDesc.setAttribute('content', desc);
    };

    if (extractedToken) {
      setToken(extractedToken);
      fetchInvitation(extractedToken)
        .then((data) => {
          setInvitation(data);
          updateSocialMeta(
            `${data.eventTitle} | ${data.coupleNames}`,
            `Together with their families, cordially invite you to celebrate the wedding union of ${data.coupleNames}.`,
          );
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message || 'Invitation not found');
          setLoading(false);
        });
    } else {
      // Preview mode if no token provided in URL: fetch runtime settings from API with default fallback
      fetchPublicSettings()
        .then((publicSettings) => {
          const coupleNames = publicSettings.couple.coupleDisplayName;
          const previewInvitation: InvitationPublicView = {
            token: 'DEMO-PREVIEW',
            guestName: 'Honored Guest',
            personalizedGreeting: 'Mr. Honored Guest & Family',
            webGreeting: 'Dear Honored Guest',
            eventType: 'baraat',
            eventTitle: publicSettings.baraat.eventTitle || 'Baraat Celebration',
            coupleNames,
            status: 'created',
            viewCount: 0,
            downloadCount: 0,
            createdAt: new Date().toISOString(),
            eventDetails: {
              eventType: 'baraat',
              eventTitle: publicSettings.baraat.eventTitle || 'Baraat Celebration',
              eventDate: publicSettings.baraat.eventDate,
              eventDay: publicSettings.baraat.eventDay,
              time: publicSettings.baraat.time,
              programme: publicSettings.baraat.programme,
              hallName: publicSettings.baraat.hallName,
              address: publicSettings.baraat.address,
              cityStatePin: publicSettings.baraat.cityStatePin,
              googleMapsUrl: publicSettings.baraat.googleMapsUrl,
              rsvpContact: publicSettings.baraat.rsvpContact,
            },
            settings: publicSettings,
          };
          setInvitation(previewInvitation);
          updateSocialMeta(
            `Wedding Invitation Preview | ${coupleNames}`,
            `Together with their families, cordially invite you to celebrate the wedding union of ${coupleNames}.`,
          );
          setLoading(false);
        })
        .catch(() => {
          // Offline fallback to seeded defaults
          const defaultSettings = DEFAULT_WEDDING_SETTINGS;
          const coupleNames = defaultSettings.couple.coupleDisplayName;
          const fallbackInvitation: InvitationPublicView = {
            token: 'DEMO-PREVIEW',
            guestName: 'Honored Guest',
            personalizedGreeting: 'Mr. Honored Guest & Family',
            webGreeting: 'Dear Honored Guest',
            eventType: 'baraat',
            eventTitle: 'Baraat Celebration',
            coupleNames,
            status: 'created',
            viewCount: 0,
            downloadCount: 0,
            createdAt: new Date().toISOString(),
            eventDetails: {
              eventType: 'baraat',
              eventTitle: 'Baraat Celebration',
              eventDate: defaultSettings.baraat.eventDate,
              eventDay: defaultSettings.baraat.eventDay,
              time: defaultSettings.baraat.time,
              programme: defaultSettings.baraat.programme,
              hallName: defaultSettings.baraat.hallName,
              address: defaultSettings.baraat.address,
              cityStatePin: defaultSettings.baraat.cityStatePin,
              googleMapsUrl: defaultSettings.baraat.googleMapsUrl,
              rsvpContact: defaultSettings.baraat.rsvpContact,
            },
            settings: {
              isDemo: true,
              couple: defaultSettings.couple,
              groomFamily: defaultSettings.groomFamily,
              brideFamily: defaultSettings.brideFamily,
              wording: defaultSettings.wording,
              baraat: defaultSettings.baraat,
              walima: defaultSettings.walima,
              rsvp: defaultSettings.rsvp,
              design: defaultSettings.design,
            },
          };
          setInvitation(fallbackInvitation);
          updateSocialMeta(
            `Wedding Invitation Preview | ${coupleNames}`,
            `Together with their families, cordially invite you to celebrate the wedding union of ${coupleNames}.`,
          );
          setLoading(false);
        });
    }
  }, []);

  const coupleDisplayName =
    invitation?.coupleNames && invitation.coupleNames !== 'Groom & Bride'
      ? invitation.coupleNames
      : 'Hafsha & Zeeshan';

  return (
    <div
      style={{
        padding: '0.75rem',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
      }}
    >
      {/* Living Atmosphere: Floating Gold Embers Particles */}
      <GoldDustCanvas />

      {/* Zero-Cost Ambient Royal Music Synthesizer */}
      <AmbientAudioToggle />

      {/* Royal Header */}
      <header
        style={{
          textAlign: 'center',
          padding: '1rem 3.5rem 0.5rem',
          position: 'relative',
          zIndex: 10,
        }}
      >
        <div
          style={{
            fontFamily: "'Cinzel', serif",
            fontSize: 'clamp(0.65rem, 2.8vw, 0.75rem)',
            letterSpacing: 'clamp(1.5px, 0.6vw, 3px)',
            color: '#D4AF37',
            textTransform: 'uppercase',
            fontWeight: 700,
            marginBottom: '0.2rem',
          }}
        >
          ✦ Royal Wedding Celebration ✦
        </div>
        <h3
          className="gold-foil-text"
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 'clamp(1.15rem, 4.5vw, 1.6rem)',
            letterSpacing: '1px',
            fontWeight: 700,
            fontStyle: 'italic',
          }}
        >
          {coupleDisplayName}
        </h3>
      </header>

      {/* Main Experience Body */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          zIndex: 10,
        }}
      >
        {loading ? (
          <div style={{ textAlign: 'center', color: '#D4AF37', padding: '3rem' }}>
            <Loader2 size={38} className="animate-spin" style={{ margin: '0 auto 1rem' }} />
            <p
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: '1rem',
                letterSpacing: '1px',
                color: '#F7E8AA',
              }}
            >
              Preparing your personalized royal invitation...
            </p>
          </div>
        ) : error ? (
          <div
            style={{
              maxWidth: '440px',
              padding: '2.25rem 1.75rem',
              backgroundColor: '#FFFDFB',
              borderRadius: '16px',
              boxShadow: '0 12px 32px rgba(0,0,0,0.4)',
              textAlign: 'center',
              border: '1.5px solid rgba(197, 160, 89, 0.4)',
            }}
          >
            <AlertCircle size={42} color="#591B26" style={{ margin: '0 auto 1rem' }} />
            <h3
              style={{
                fontFamily: "'Playfair Display', serif",
                color: '#591B26',
                marginBottom: '0.5rem',
                fontSize: '1.35rem',
                fontWeight: 700,
              }}
            >
              Invitation Not Found
            </h3>
            <p style={{ color: '#554A42', fontSize: '0.9rem', lineHeight: 1.55 }}>
              The personalized invitation link you followed may be invalid or has expired. Please
              verify the link provided by the host.
            </p>
          </div>
        ) : invitation ? (
          <div style={{ width: '100%' }}>
            {!token && (
              <div
                style={{
                  textAlign: 'center',
                  padding: '7px 16px',
                  backgroundColor: 'rgba(212, 175, 55, 0.12)',
                  border: '1px solid rgba(212, 175, 55, 0.35)',
                  borderRadius: '24px',
                  fontSize: '0.78rem',
                  fontFamily: "'Cinzel', serif",
                  color: '#F7E8AA',
                  maxWidth: '420px',
                  margin: '0 auto 1rem',
                  letterSpacing: '0.5px',
                  backdropFilter: 'blur(6px)',
                }}
              >
                Template Preview Mode &bull; Open personalized link /invite/:token
              </div>
            )}

            {/* Stage 1: Interactive Royal Envelope Opening Ceremony */}
            {!isEnvelopeOpened ? (
              <RoyalEnvelope
                invitation={invitation}
                onOpen={() => setIsEnvelopeOpened(true)}
                isOpened={false}
              />
            ) : (
              /* Stage 2: Card Unveiled with Smooth Emergence & Replay Controls */
              <div className="animate-card-emerge" style={{ width: '100%' }}>
                <RoyalEnvelope
                  invitation={invitation}
                  onOpen={() => {}}
                  isOpened={true}
                  onReplay={() => setIsEnvelopeOpened(false)}
                />
                <InvitationCard invitation={invitation} />
              </div>
            )}
          </div>
        ) : null}
      </main>

      {/* Royal Footer */}
      <footer
        style={{
          textAlign: 'center',
          padding: '1.5rem 0.5rem',
          fontSize: '0.82rem',
          color: '#C5A059',
          fontFamily: "'Cinzel', serif",
          letterSpacing: '1px',
          position: 'relative',
          zIndex: 10,
        }}
      >
        Wedding Celebration of {coupleDisplayName} &bull; With Blessings, Love & Prayers
      </footer>
    </div>
  );
}
