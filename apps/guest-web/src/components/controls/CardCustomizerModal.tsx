import React, { useEffect, useRef } from 'react';
import { EventType } from '@wedding/contracts';
import { X, Check, FileText, Image as ImageIcon, Palette, User, Calendar } from 'lucide-react';
import { CARD_THEME_LIST, CardThemeId } from '../../services/invitationContent';

interface CardCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  guestNameInput: string;
  onGuestNameChange: (name: string) => void;
  selectedEvents: { baraat: boolean; walima: boolean };
  onSelectedEventsChange: (next: { baraat: boolean; walima: boolean }) => void;
  eventType: EventType;
  themeId: CardThemeId;
  onThemeChange: (themeId: CardThemeId) => void;
  onDownloadPdf?: () => Promise<void>;
  onDownloadJpg?: () => Promise<void>;
  downloadingPdf?: boolean;
  downloadingJpg?: boolean;
}

export const CardCustomizerModal: React.FC<CardCustomizerModalProps> = ({
  isOpen,
  onClose,
  guestNameInput,
  onGuestNameChange,
  selectedEvents,
  onSelectedEventsChange,
  eventType,
  themeId,
  onThemeChange,
  onDownloadPdf,
  onDownloadJpg,
  downloadingPdf = false,
  downloadingJpg = false,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const isBaraatChecked = selectedEvents.baraat;
  const isWalimaChecked = selectedEvents.walima;
  const isNeitherSelected = !isBaraatChecked && !isWalimaChecked;

  const handleToggleEvent = (target: 'baraat' | 'walima') => {
    if (target === 'baraat') {
      onSelectedEventsChange({ baraat: !isBaraatChecked, walima: isWalimaChecked });
    } else {
      onSelectedEventsChange({ baraat: isBaraatChecked, walima: !isWalimaChecked });
    }
  };

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="customizer-title"
      style={{
        margin: 'auto',
        padding: 0,
        border: '1.5px solid rgba(198, 161, 91, 0.7)',
        borderRadius: '20px',
        backgroundColor: '#FFFDF9',
        color: '#2C221E',
        width: 'min(94vw, 480px)',
        maxHeight: '90dvh',
        overflowY: 'auto',
        boxShadow: '0 28px 70px rgba(0, 0, 0, 0.75), 0 0 30px rgba(198, 161, 91, 0.25)',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '1rem 1.25rem',
          background: 'linear-gradient(135deg, #0D3828 0%, #072015 100%)',
          color: '#FFFDF9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1.5px solid rgba(198, 161, 91, 0.5)',
        }}
      >
        <div>
          <h2
            id="customizer-title"
            style={{
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontSize: '1.05rem',
              fontWeight: 700,
              letterSpacing: '0.8px',
              color: '#F8E7B9',
              margin: 0,
            }}
          >
            Customize Your Wedding Card
          </h2>
          <p style={{ fontSize: '0.74rem', color: '#D6C29E', marginTop: '2px' }}>
            Updates both your live web card &amp; downloadable 3-page PDF
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close customization dialog"
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            border: '1px solid rgba(198, 161, 91, 0.5)',
            background: 'rgba(255, 255, 255, 0.08)',
            color: '#F8E7B9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Body */}
      <div
        style={{
          padding: '1.15rem 1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.1rem',
        }}
      >
        {/* 1. Guest Name */}
        <div>
          <label
            htmlFor="custom-guest-name"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.7px',
              color: '#8C6D33',
              textTransform: 'uppercase',
              marginBottom: '0.4rem',
            }}
          >
            <User size={14} />
            Name on Card (Optional)
          </label>
          <input
            id="custom-guest-name"
            type="text"
            value={guestNameInput}
            onChange={(e) => onGuestNameChange(e.target.value)}
            placeholder="Leave blank for Honored Guest"
            maxLength={80}
            style={{
              width: '100%',
              padding: '0.65rem 0.85rem',
              borderRadius: '10px',
              border: '1.4px solid rgba(198, 161, 91, 0.55)',
              backgroundColor: '#FAF7F2',
              color: '#2C221E',
              fontFamily: "var(--font-serif, 'Noto Serif', serif)",
              fontSize: '0.92rem',
              outline: 'none',
            }}
          />
          <p style={{ fontSize: '0.72rem', color: '#78685B', marginTop: '4px' }}>
            Currently displayed as:{' '}
            <strong style={{ color: '#2C221E' }}>{guestNameInput.trim() || 'Honored Guest'}</strong>
          </p>
        </div>

        {/* 2. Event Selection (Checkboxes + Both) */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.7px',
              color: '#8C6D33',
              textTransform: 'uppercase',
              marginBottom: '0.45rem',
            }}
          >
            <Calendar size={14} />
            Ceremonies &amp; Family Details
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                padding: '0.65rem 0.75rem',
                borderRadius: '12px',
                border: `1.6px solid ${isBaraatChecked ? '#7A1C28' : 'rgba(198, 161, 91, 0.4)'}`,
                backgroundColor: isBaraatChecked ? 'rgba(122, 28, 40, 0.06)' : '#FAF7F2',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={isBaraatChecked}
                onChange={() => handleToggleEvent('baraat')}
                style={{ marginTop: '3px', accentColor: '#7A1C28' }}
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.84rem', color: '#2C221E' }}>
                  Nikaah &amp; Baraat
                </div>
                <div style={{ fontSize: '0.70rem', color: '#6E6155', lineHeight: 1.3 }}>
                  Sat, 2 Jan • Bride&apos;s Father: <strong>Mr. Md. Imtiaz</strong>
                </div>
              </div>
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                padding: '0.65rem 0.75rem',
                borderRadius: '12px',
                border: `1.6px solid ${isWalimaChecked ? '#19392B' : 'rgba(198, 161, 91, 0.4)'}`,
                backgroundColor: isWalimaChecked ? 'rgba(25, 57, 43, 0.07)' : '#FAF7F2',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={isWalimaChecked}
                onChange={() => handleToggleEvent('walima')}
                style={{ marginTop: '3px', accentColor: '#19392B' }}
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.84rem', color: '#2C221E' }}>
                  Tuaam-e-Walima
                </div>
                <div style={{ fontSize: '0.70rem', color: '#6E6155', lineHeight: 1.3 }}>
                  Mon, 4 Jan • Groom&apos;s Father: <strong>Mr. Meraj Khalid</strong>
                </div>
              </div>
            </label>
          </div>

          <button
            type="button"
            onClick={() => onSelectedEventsChange({ baraat: true, walima: true })}
            style={{
              marginTop: '0.5rem',
              width: '100%',
              padding: '0.45rem 0.75rem',
              borderRadius: '10px',
              border: `1.4px solid ${eventType === 'both' ? '#C6A15B' : 'rgba(198, 161, 91, 0.35)'}`,
              backgroundColor: eventType === 'both' ? 'rgba(198, 161, 91, 0.16)' : '#FFFDF9',
              color: '#5C441A',
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            {eventType === 'both' && <Check size={13} />}
            Include Both Ceremonies (Mr. Md. Imtiaz &amp; Mr. Meraj Khalid)
          </button>
          <p style={{ fontSize: '0.70rem', color: '#5E5146', marginTop: '4px', fontWeight: 500 }}>
            {isNeitherSelected
              ? 'Default: Both ceremonies shown (Mr. Md. Imtiaz & Mr. Meraj Khalid).'
              : eventType === 'baraat'
                ? 'Card & PDF show Nikaah & Baraat only • Bride’s Father: Mr. Md. Imtiaz.'
                : eventType === 'walima'
                  ? 'Card & PDF show Tuaam-e-Walima Reception only • Groom’s Father: Mr. Meraj Khalid.'
                  : 'Card & PDF show both ceremonies • Hosts: Mr. Md. Imtiaz & Mr. Meraj Khalid.'}
          </p>
        </div>

        {/* 3. Theme / Color Swatches */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.7px',
              color: '#8C6D33',
              textTransform: 'uppercase',
              marginBottom: '0.45rem',
            }}
          >
            <Palette size={14} />
            Card Theme &amp; Colors
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
            {CARD_THEME_LIST.map((theme) => {
              const active = theme.id === themeId;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onThemeChange(theme.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '0.55rem 0.65rem',
                    borderRadius: '11px',
                    border: `1.8px solid ${active ? theme.goldDeep : 'rgba(198, 161, 91, 0.35)'}`,
                    backgroundColor: active ? theme.surfaceTint : '#FFFDF9',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      flexShrink: 0,
                      background: `linear-gradient(135deg, ${theme.paperBase} 0%, ${theme.swatchPrimary} 55%, ${theme.swatchSecondary} 100%)`,
                      border: '1.5px solid rgba(0,0,0,0.18)',
                    }}
                  />
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: active ? 700 : 600,
                      color: '#2C221E',
                      lineHeight: 1.2,
                    }}
                  >
                    {theme.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Actions */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.55rem',
            paddingTop: '0.45rem',
            borderTop: '1px solid rgba(198, 161, 91, 0.3)',
          }}
        >
          {onDownloadPdf && (
            <div style={{ display: 'flex', gap: '0.55rem' }}>
              <button
                type="button"
                onClick={onDownloadPdf}
                disabled={downloadingPdf}
                style={{
                  flex: 1,
                  padding: '0.68rem 0.9rem',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #C6A15B 0%, #98732D 100%)',
                  color: '#FFFDF9',
                  fontFamily: "var(--font-display, 'Cinzel', serif)",
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: downloadingPdf ? 'wait' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <FileText size={14} />
                {downloadingPdf ? 'Preparing PDF...' : 'Download 3-Page PDF'}
              </button>

              {onDownloadJpg && (
                <button
                  type="button"
                  onClick={onDownloadJpg}
                  disabled={downloadingJpg}
                  style={{
                    padding: '0.68rem 0.9rem',
                    borderRadius: '12px',
                    border: '1.4px solid rgba(198, 161, 91, 0.6)',
                    backgroundColor: '#FAF7F2',
                    color: '#493426',
                    fontFamily: "var(--font-display, 'Cinzel', serif)",
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    cursor: downloadingJpg ? 'wait' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <ImageIcon size={14} />
                  {downloadingJpg ? 'Saving Image...' : 'Save as Image'}
                </button>
              )}
            </div>
          )}

          {onDownloadPdf && (
            <p style={{ fontSize: '0.71rem', color: '#6E6259', textAlign: 'center', margin: 0 }}>
              Saves directly to your phone Gallery or computer Downloads folder
            </p>
          )}

          <button
            type="button"
            onClick={onClose}
            style={{
              width: '100%',
              padding: '0.55rem',
              borderRadius: '10px',
              border: '1px solid rgba(198, 161, 91, 0.4)',
              backgroundColor: 'transparent',
              color: '#554A42',
              fontFamily: "var(--font-display, 'Cinzel', serif)",
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Done &amp; View Cards
          </button>
        </div>
      </div>
    </dialog>
  );
};
