import { useState, useEffect } from 'react';
import { InvitationPublicView, DEFAULT_WEDDING_SETTINGS } from '@wedding/contracts';
import { fetchInvitation, fetchPublicSettings } from './services/api';
import { InvitationCard } from './components/InvitationCard';
import { AlertCircle, Loader2 } from 'lucide-react';

export function App() {
  const [token, setToken] = useState<string | null>(null);
  const [invitation, setInvitation] = useState<InvitationPublicView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
            `In Shaa Allah — Celebrating the auspicious wedding ceremony of ${data.coupleNames}.`,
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
            `In Shaa Allah — Celebrating the wedding ceremony of ${coupleNames}.`,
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
            `In Shaa Allah — Celebrating the wedding ceremony of ${coupleNames}.`,
          );
          setLoading(false);
        });
    }
  }, []);

  const coupleDisplayName = invitation?.coupleNames || 'Wedding Celebration';

  return (
    <div
      style={{
        padding: '0.75rem',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#FAF7F2',
      }}
    >
      <header style={{ textAlign: 'center', padding: '1rem 0 0.5rem' }}>
        <h3
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.25rem',
            letterSpacing: '2px',
            color: '#C5A059',
            textTransform: 'uppercase',
            fontWeight: 600,
          }}
        >
          {coupleDisplayName}
        </h3>
      </header>

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {loading ? (
          <div style={{ textAlign: 'center', color: '#C5A059', padding: '3rem' }}>
            <Loader2 size={36} className="animate-spin" style={{ margin: '0 auto 1rem' }} />
            <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>
              Loading your wedding invitation...
            </p>
          </div>
        ) : error ? (
          <div
            style={{
              maxWidth: '440px',
              padding: '2rem',
              backgroundColor: '#fff',
              borderRadius: '16px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
              textAlign: 'center',
              border: '1px solid #EAE0D0',
            }}
          >
            <AlertCircle size={40} color="#591B26" style={{ margin: '0 auto 1rem' }} />
            <h3
              style={{
                fontFamily: 'var(--font-serif)',
                color: '#591B26',
                marginBottom: '0.5rem',
                fontSize: '1.3rem',
              }}
            >
              Invitation Not Found
            </h3>
            <p style={{ color: '#666', fontSize: '0.9rem', lineHeight: 1.5 }}>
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
                  padding: '6px 14px',
                  backgroundColor: '#EFE7DA',
                  borderRadius: '20px',
                  fontSize: '0.75rem',
                  color: '#666',
                  maxWidth: '380px',
                  margin: '0 auto 0.75rem',
                }}
              >
                Template Preview Mode &bull; Open personalized link /invite/:token
              </div>
            )}
            <InvitationCard invitation={invitation} />
          </div>
        ) : null}
      </main>

      <footer
        style={{
          textAlign: 'center',
          padding: '1.5rem',
          fontSize: '0.8rem',
          color: '#7A6B5D',
          fontFamily: 'var(--font-serif)',
        }}
      >
        Wedding Celebration of {coupleDisplayName} &bull; In Shaa Allah &bull; With Prayers & Love
      </footer>
    </div>
  );
}
