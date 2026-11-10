import { useState, useEffect } from 'react';
import { InvitationPublicView } from '@wedding/contracts';
import { fetchInvitation } from './services/api';
import { InvitationCard } from './components/InvitationCard';
import { AlertCircle, Loader2 } from 'lucide-react';

export function App() {
  const [token, setToken] = useState<string | null>(null);
  const [invitation, setInvitation] = useState<InvitationPublicView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Extract token from path /invite/:token or query string ?token=xyz
  useEffect(() => {
    const pathname = window.location.pathname;
    const match = pathname.match(/\/invite\/([A-Za-z0-9_-]+)/);
    const queryParams = new URLSearchParams(window.location.search);
    const extractedToken = match?.[1] || queryParams.get('token');

    if (extractedToken) {
      setToken(extractedToken);
      fetchInvitation(extractedToken)
        .then((data) => {
          setInvitation(data);
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message || 'Invitation not found');
          setLoading(false);
        });
    } else {
      // Preview mode if no token provided in URL
      setInvitation({
        token: 'DEMO-PREVIEW',
        guestName: 'Honored Guest',
        eventType: 'baraat',
        eventTitle: 'Baraat Celebration',
        coupleNames: 'Hafsha & Zeeshan',
        status: 'created',
        viewCount: 0,
        downloadCount: 0,
        createdAt: new Date().toISOString(),
      });
      setLoading(false);
    }
  }, []);

  return (
    <div style={{ padding: '1rem', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{ textAlign: 'center', padding: '1.5rem 0' }}>
        <h3
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.3rem',
            letterSpacing: '2px',
            color: '#c5a059',
            textTransform: 'uppercase',
          }}
        >
          Hafsha & Zeeshan
        </h3>
      </header>

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {loading ? (
          <div style={{ textAlign: 'center', color: '#c5a059', padding: '3rem' }}>
            <Loader2 size={36} className="animate-spin" style={{ margin: '0 auto 1rem' }} />
            <p>Loading your wedding invitation...</p>
          </div>
        ) : error ? (
          <div
            style={{
              maxWidth: '440px',
              padding: '2rem',
              backgroundColor: '#fff',
              borderRadius: '12px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
              textAlign: 'center',
            }}
          >
            <AlertCircle size={40} color="#591b26" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ color: '#591b26', marginBottom: '0.5rem' }}>Invitation Not Found</h3>
            <p style={{ color: '#666', fontSize: '0.9rem', lineHeight: 1.5 }}>
              The invitation link you followed may be invalid or has expired. Please verify the link
              provided by the host.
            </p>
          </div>
        ) : invitation ? (
          <div>
            {!token && (
              <div
                style={{
                  textAlign: 'center',
                  padding: '8px 16px',
                  backgroundColor: '#efe8dc',
                  borderRadius: '20px',
                  fontSize: '0.8rem',
                  color: '#666',
                  maxWidth: '380px',
                  margin: '0 auto 1rem',
                }}
              >
                Template Preview Mode (Open personalized link /invite/:token)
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
          color: '#888',
        }}
      >
        Wedding Celebration of Hafsha & Zeeshan &bull; With Prayers & Love
      </footer>
    </div>
  );
}
