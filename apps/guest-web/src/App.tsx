import { useState, useEffect, useMemo } from 'react';
import { InvitationPublicView, DEFAULT_WEDDING_SETTINGS, EventType } from '@wedding/contracts';
import { fetchInvitation, fetchPublicSettings, recordDownload } from './services/api';
import { downloadCardAsPdf, downloadCardAsJpg } from './services/cardCanvas';
import { CardThemeId } from './services/invitationContent';
import { RoyalEnvelope } from './components/RoyalEnvelope';
import { RoyalPreloader } from './components/RoyalPreloader';
import { CardCustomizerModal } from './components/controls/CardCustomizerModal';
import { AlertCircle, Loader2 } from 'lucide-react';

export function App() {
  const [invitation, setInvitation] = useState<InvitationPublicView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEnvelopeOpened, setIsEnvelopeOpened] = useState(false);
  const [isCardArriving, setIsCardArriving] = useState(false);

  // Live customization state (Name, Event selection Baraat/Walima/Both, Theme Palette)
  const [customGuestName, setCustomGuestName] = useState<string>('');
  const [selectedEvents, setSelectedEvents] = useState<{ baraat: boolean; walima: boolean }>({
    baraat: false,
    walima: false,
  });
  const customEventType: EventType =
    selectedEvents.baraat && !selectedEvents.walima
      ? 'baraat'
      : !selectedEvents.baraat && selectedEvents.walima
        ? 'walima'
        : 'both';
  const [themeId, setThemeId] = useState<CardThemeId>('royal-ivory');
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingJpg, setDownloadingJpg] = useState(false);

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
      fetchInvitation(extractedToken)
        .then((data) => {
          setInvitation(data);
          const ev = data.eventType || 'both';
          setSelectedEvents({
            baraat: ev === 'baraat' || ev === 'both',
            walima: ev === 'walima' || ev === 'both',
          });
          setCustomGuestName(
            /^honou?red guest$/i.test((data.guestName || '').trim()) ? '' : data.guestName || '',
          );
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
      // Unselected / normal website: default to 'both' events & 'Honored Guest'
      fetchPublicSettings()
        .then((publicSettings) => {
          const coupleNames = publicSettings.couple.coupleDisplayName;
          const previewInvitation: InvitationPublicView = {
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
          setInvitation(previewInvitation);
          setSelectedEvents({ baraat: false, walima: false });
          setCustomGuestName('');
          updateSocialMeta(
            `Wedding Invitation | ${coupleNames}`,
            `Together with their families, cordially invite you to celebrate the wedding union of ${coupleNames}.`,
          );
          setLoading(false);
        })
        .catch(() => {
          const defaultSettings = DEFAULT_WEDDING_SETTINGS;
          const coupleNames = defaultSettings.couple.coupleDisplayName;
          const fallbackInvitation: InvitationPublicView = {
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
              isDemo: false,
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
          setSelectedEvents({ baraat: false, walima: false });
          setCustomGuestName('');
          updateSocialMeta(
            `Wedding Invitation | ${coupleNames}`,
            `Request the pleasure of your company on the auspicious occasion of the Marriage ceremony of ${coupleNames}.`,
          );
          setLoading(false);
        });
    }
  }, []);

  // Derive live effective invitation reflecting user's Name & Event customizations
  const effectiveInvitation = useMemo<InvitationPublicView | null>(() => {
    if (!invitation) return null;
    const trimmedName = customGuestName.trim();
    const effectiveName = trimmedName.length > 0 ? trimmedName : 'Honored Guest';
    const settings = invitation.settings;
    const isWalima = customEventType === 'walima';
    const isBoth = customEventType === 'both';
    const eventCfg = isWalima ? settings.walima : settings.baraat;
    const eventTitle = isBoth
      ? 'Nikaah, Baraat & Tuaam-e-Walima'
      : isWalima
        ? eventCfg.displayLabel || eventCfg.eventTitle || 'Tuaam-e-Walima'
        : eventCfg.eventTitle || 'Nikaah & Baraat Ceremony';

    return {
      ...invitation,
      guestName: effectiveName,
      personalizedGreeting: effectiveName,
      webGreeting: effectiveName,
      eventType: customEventType,
      eventTitle,
      eventDetails: {
        ...invitation.eventDetails,
        eventType: customEventType,
        eventTitle,
        eventDate: eventCfg.eventDate,
        eventDay: eventCfg.eventDay,
        time: eventCfg.time,
        programme: eventCfg.programme,
        hallName: eventCfg.hallName,
        address: eventCfg.address,
        cityStatePin: eventCfg.cityStatePin,
        googleMapsUrl: eventCfg.googleMapsUrl,
        rsvpContact: eventCfg.rsvpContact,
      },
    };
  }, [invitation, customGuestName, customEventType]);

  const handleModalDownloadPdf = async () => {
    if (!effectiveInvitation) return;
    try {
      setDownloadingPdf(true);
      await downloadCardAsPdf(effectiveInvitation, themeId);
      if (effectiveInvitation.token && effectiveInvitation.token !== 'PUBLIC-INVITE') {
        await recordDownload(effectiveInvitation.token).catch(() => null);
      }
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleModalDownloadJpg = async () => {
    if (!effectiveInvitation) return;
    try {
      setDownloadingJpg(true);
      await downloadCardAsJpg(effectiveInvitation, themeId);
      if (effectiveInvitation.token && effectiveInvitation.token !== 'PUBLIC-INVITE') {
        await recordDownload(effectiveInvitation.token).catch(() => null);
      }
    } finally {
      setDownloadingJpg(false);
    }
  };

  const coupleDisplayName =
    effectiveInvitation?.coupleNames && effectiveInvitation.coupleNames !== 'Groom & Bride'
      ? effectiveInvitation.coupleNames
      : 'Obaidullah & Hafsha';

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
        <>
          <RoyalEnvelope
            invitation={effectiveInvitation}
            themeId={themeId}
            onOpenCustomizer={() => setIsCustomizerOpen(true)}
            onOpen={handleEnvelopeOpenComplete}
            isOpened={isEnvelopeOpened}
            onReplay={handleReplay}
            isCardArriving={isCardArriving}
          />
          <CardCustomizerModal
            isOpen={isCustomizerOpen}
            onClose={() => setIsCustomizerOpen(false)}
            guestNameInput={customGuestName}
            onGuestNameChange={setCustomGuestName}
            selectedEvents={selectedEvents}
            onSelectedEventsChange={setSelectedEvents}
            eventType={customEventType}
            themeId={themeId}
            onThemeChange={setThemeId}
            onDownloadPdf={handleModalDownloadPdf}
            onDownloadJpg={handleModalDownloadJpg}
            downloadingPdf={downloadingPdf}
            downloadingJpg={downloadingJpg}
          />
        </>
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
