import { useState, useEffect } from 'react';
import { InvitationPublicView, DEFAULT_WEDDING_SETTINGS } from '@wedding/contracts';
import { fetchInvitation, fetchPublicSettings } from './services/api';
import { CardThemeId } from './services/invitationContent';
import { RoyalEnvelope } from './components/RoyalEnvelope';
import { RoyalPreloader } from './components/RoyalPreloader';
import { AlertCircle, Loader2 } from 'lucide-react';

function buildPublicPreview(
  publicSettings: InvitationPublicView['settings'],
): InvitationPublicView {
  const coupleNames = publicSettings.couple.coupleDisplayName || 'Zeeshan & Hafsha';
  return {
    token: 'PUBLIC-INVITE',
    guestName: 'Honored Guest',
    personalizedGreeting: 'Honored Guest',
    webGreeting: 'Honored Guest',
    eventType: 'both',
    eventTitle: 'Nikaah, Baraat & Tuaam-e-Walima',
    coupleNames,
    status: 'created',
    viewCount: 0,
    downloadCount: 0,
    createdAt: new Date().toISOString(),
    eventDetails: {
      eventType: 'both',
      eventTitle: 'Nikaah, Baraat & Tuaam-e-Walima',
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
}

function extractInitialToken(): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.pathname.match(/\/invite\/([A-Za-z0-9_-]+)/);
  const queryParams = new URLSearchParams(window.location.search);
  return match?.[1] || queryParams.get('token');
}

// Start API fetch immediately on module load (runs in parallel with asset decode)
const initialToken = extractInitialToken();
const initialInvitationPromise = initialToken ? fetchInvitation(initialToken) : null;
const initialPublicSettingsPromise = !initialToken ? fetchPublicSettings() : null;

export function App() {
  const hasInviteToken = Boolean(initialToken);

  const [invitation, setInvitation] = useState<InvitationPublicView | null>(() =>
    hasInviteToken ? null : buildPublicPreview(DEFAULT_WEDDING_SETTINGS),
  );
  const [loading, setLoading] = useState(hasInviteToken);
  const [error, setError] = useState<string | null>(null);
  const [isEnvelopeOpened, setIsEnvelopeOpened] = useState(false);
  const [isCardArriving, setIsCardArriving] = useState(false);
  const themeId: CardThemeId = 'royal-ivory';

  const handleEnvelopeOpenComplete = () => {
    setIsEnvelopeOpened(true);
    setIsCardArriving(true);
    setTimeout(() => {
      setIsCardArriving(false);
    }, 1100);
  };

  const handleReplay = () => {
    setIsEnvelopeOpened(false);
    setIsCardArriving(false);
  };

  // Extract token from path /invite/:token or query string ?token=xyz
  useEffect(() => {
    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow');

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

    if (initialInvitationPromise) {
      initialInvitationPromise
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
    } else if (initialPublicSettingsPromise) {
      // Render immediately with default settings and sync live settings asynchronously in background
      initialPublicSettingsPromise
        .then((publicSettings) => {
          const previewInvitation = buildPublicPreview(publicSettings);
          setInvitation(previewInvitation);
          updateSocialMeta(
            `Wedding Invitation | ${previewInvitation.coupleNames}`,
            `Together with their families, cordially invite you to celebrate the wedding union of ${previewInvitation.coupleNames}.`,
          );
        })
        .catch(() => {
          // Keep instant default preview cleanly on offline/slow connections
        });
    }
  }, []);

  const effectiveInvitation = invitation;

  const coupleDisplayName =
    effectiveInvitation?.coupleNames && effectiveInvitation.coupleNames !== 'Groom & Bride'
      ? effectiveInvitation.coupleNames
      : 'Zeeshan & Hafsha';

  const isReady = Boolean(effectiveInvitation && !loading && !error);

  return (
    <div
      style={{
        width: '100%',
        height: '100dvh',
        backgroundColor: '#03140D',
        overflow: isReady ? 'hidden' : 'auto',
        position: 'relative',
      }}
    >
      <RoyalPreloader coupleNames={coupleDisplayName} isDataReady={!loading} />

      {isReady && effectiveInvitation ? (
        <RoyalEnvelope
          invitation={effectiveInvitation}
          themeId={themeId}
          onOpen={handleEnvelopeOpenComplete}
          isOpened={isEnvelopeOpened}
          onReplay={handleReplay}
          isCardArriving={isCardArriving}
        />
      ) : loading ? (
        <div
          style={{
            minHeight: '100dvh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
        >
          <div style={{ textAlign: 'center', color: '#C6A15B' }}>
            <Loader2
              size={38}
              className="animate-spin"
              style={{ margin: '0 auto 1rem', color: '#D4AF37' }}
            />
            <p
              style={{
                fontFamily: "var(--font-display, 'Cinzel', serif)",
                fontSize: '0.95rem',
                letterSpacing: '1.5px',
                color: '#F8F2E7',
              }}
            >
              Preparing your royal invitation...
            </p>
          </div>
        </div>
      ) : error ? (
        <div
          style={{
            minHeight: '100dvh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
        >
          <div
            style={{
              maxWidth: '440px',
              padding: '2.5rem 2rem',
              backgroundColor: '#FFFDF9',
              borderRadius: '16px',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)',
              textAlign: 'center',
              border: '1.5px solid rgba(198, 161, 91, 0.5)',
            }}
          >
            <AlertCircle size={44} color="#7A1C28" style={{ margin: '0 auto 1rem' }} />
            <h3
              style={{
                fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                color: '#7A1C28',
                marginBottom: '0.6rem',
                fontSize: '1.35rem',
                fontWeight: 700,
              }}
            >
              Invitation Not Found
            </h3>
            <p style={{ color: '#493426', fontSize: '0.92rem', lineHeight: 1.6 }}>
              The personalized invitation link you followed may be invalid or has expired. Please
              verify the link provided by the host.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
