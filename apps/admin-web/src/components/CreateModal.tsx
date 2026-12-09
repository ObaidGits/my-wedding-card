import React, { useState } from 'react';
import { CreateInvitationInput, EventType, Invitation } from '@wedding/contracts';
import { buildInvitationUrl, buildShareMessage, formatGuestNameTitleCase } from '@wedding/shared';
import { X, Check, Copy, MessageCircle } from 'lucide-react';

interface CreateModalProps {
  isOpen: boolean;
  coupleNames?: string;
  onClose: () => void;
  onSubmit: (payload: CreateInvitationInput) => Promise<Invitation>;
}

interface CreatedResultItem {
  guestName: string;
  eventType: EventType;
  url: string;
  message: string;
}

export const CreateModal: React.FC<CreateModalProps> = ({
  isOpen,
  coupleNames = 'Zeeshan & Hafsha',
  onClose,
  onSubmit,
}) => {
  const [entryMode, setEntryMode] = useState<'single' | 'bulk'>('single');
  const [guestName, setGuestName] = useState('');
  const [bulkNames, setBulkNames] = useState('');
  const [eventType, setEventType] = useState<EventType>('baraat');
  const [maxGuests, setMaxGuests] = useState(1);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdItems, setCreatedItems] = useState<CreatedResultItem[]>([]);
  const [copiedFeedback, setCopiedFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const baseUrl = window.location.origin.replace(':5174', ':5173');

  const handleCloseReset = () => {
    setCreatedItems([]);
    setCopiedFeedback(null);
    setError(null);
    onClose();
  };

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFeedback(label);
    setTimeout(() => setCopiedFeedback(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (entryMode === 'single') {
      const trimmed = guestName.trim();
      if (trimmed.length === 1) {
        setError(
          'Guest name must be at least 2 characters long (or leave blank for Honored Guest)',
        );
        return;
      }

      try {
        setLoading(true);
        const normalized = trimmed ? formatGuestNameTitleCase(trimmed) : 'Honored Guest';
        const inv = await onSubmit({
          guestName: normalized,
          eventType,
          maxGuests,
          notes: notes.trim() || undefined,
        });
        const url = buildInvitationUrl(baseUrl, inv.token);
        setCreatedItems([
          {
            guestName: inv.guestName,
            eventType: inv.eventType,
            url,
            message: buildShareMessage(inv.guestName, inv.eventType, url, coupleNames),
          },
        ]);
        setGuestName('');
        setNotes('');
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to create invitation';
        setError(message);
      } finally {
        setLoading(false);
      }
      return;
    }

    // Bulk mode: one name per line
    const parsedNames = bulkNames
      .split(/\r?\n/)
      .map((line) => formatGuestNameTitleCase(line.trim()))
      .filter((line) => line.length >= 2);

    if (parsedNames.length === 0) {
      setError('Enter at least one guest name (minimum 2 characters per line).');
      return;
    }

    setLoading(true);
    const created: CreatedResultItem[] = [];
    const failed: string[] = [];

    for (const name of parsedNames) {
      try {
        const inv = await onSubmit({
          guestName: name,
          eventType,
          maxGuests,
          notes: notes.trim() || undefined,
        });
        const url = buildInvitationUrl(baseUrl, inv.token);
        created.push({
          guestName: inv.guestName,
          eventType: inv.eventType,
          url,
          message: buildShareMessage(inv.guestName, inv.eventType, url, coupleNames),
        });
      } catch (err: unknown) {
        const reason = err instanceof Error ? err.message : 'Failed';
        failed.push(`${name}: ${reason}`);
      }
    }

    setLoading(false);
    if (created.length > 0) {
      setCreatedItems(created);
      setBulkNames('');
      setNotes('');
    }
    if (failed.length > 0) {
      setError(`Some rows failed: ${failed.join(' | ')}`);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        zIndex: 50,
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          width: '100%',
          maxWidth: '500px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '1.5rem',
          boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
          }}
        >
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Create Personalized Invitation</h3>
          <button
            onClick={handleCloseReset}
            aria-label="Close modal"
            style={{ border: 'none', background: 'transparent', padding: '4px', cursor: 'pointer' }}
          >
            <X size={20} color="#64748b" />
          </button>
        </div>

        {error && (
          <div
            style={{
              padding: '0.75rem',
              backgroundColor: '#fef2f2',
              color: '#991b1b',
              borderRadius: '6px',
              fontSize: '0.85rem',
              marginBottom: '1rem',
            }}
          >
            {error}
          </div>
        )}

        {createdItems.length > 0 ? (
          <div>
            <div
              style={{
                padding: '0.85rem',
                borderRadius: '8px',
                backgroundColor: '#f0fdf4',
                border: '1px solid #bbf7d0',
                marginBottom: '1rem',
              }}
            >
              <div style={{ fontWeight: 700, color: '#166534', marginBottom: '0.35rem' }}>
                Created {createdItems.length}{' '}
                {createdItems.length === 1 ? 'Invitation' : 'Invitations'}!
              </div>
              <div style={{ fontSize: '0.85rem', color: '#15803d' }}>
                {createdItems.length === 1 && createdItems[0]
                  ? `${createdItems[0].guestName} — ready to share on WhatsApp.`
                  : 'Use Copy All Messages below to share directly with your guests.'}
              </div>
            </div>

            {createdItems.length === 1 && createdItems[0] ? (
              <div
                style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}
              >
                <button
                  type="button"
                  onClick={() => handleCopyText(createdItems[0]!.message, 'msg')}
                  style={{
                    flex: 1,
                    padding: '0.65rem 1rem',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: '#16a34a',
                    color: '#fff',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                  }}
                >
                  <MessageCircle size={16} />
                  {copiedFeedback === 'msg' ? 'WhatsApp Msg Copied!' : 'Copy WhatsApp Msg'}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyText(createdItems[0]!.url, 'link')}
                  style={{
                    padding: '0.65rem 1rem',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#fff',
                    color: '#334155',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                  }}
                >
                  <Copy size={15} />
                  {copiedFeedback === 'link' ? 'Copied!' : 'Copy Link'}
                </button>
              </div>
            ) : (
              <>
                <div
                  style={{
                    maxHeight: '180px',
                    overflowY: 'auto',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '0.5rem 0.75rem',
                    marginBottom: '0.75rem',
                    fontSize: '0.82rem',
                  }}
                >
                  {createdItems.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.35rem 0',
                        borderBottom:
                          idx === createdItems.length - 1 ? 'none' : '1px solid #f1f5f9',
                      }}
                    >
                      <span style={{ fontWeight: 600, color: '#1e293b' }}>{item.guestName}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyText(item.message, `row-${idx}`)}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '4px',
                          border: '1px solid #86efac',
                          backgroundColor: '#f0fdf4',
                          color: '#15803d',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {copiedFeedback === `row-${idx}` ? 'Copied' : 'Copy Msg'}
                      </button>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        createdItems.map((i) => i.message).join('\n\n---\n\n'),
                        'all-msgs',
                      )
                    }
                    style={{
                      flex: 1,
                      padding: '0.6rem',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: '#16a34a',
                      color: '#fff',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {copiedFeedback === 'all-msgs' ? 'All Messages Copied!' : 'Copy All Messages'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        createdItems.map((i) => `${i.guestName}: ${i.url}`).join('\n'),
                        'all-links',
                      )
                    }
                    style={{
                      flex: 1,
                      padding: '0.6rem',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#fff',
                      color: '#334155',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {copiedFeedback === 'all-links' ? 'All Links Copied!' : 'Copy All Links'}
                  </button>
                </div>
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => setCreatedItems([])}
                style={{
                  padding: '0.55rem 1rem',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#fff',
                  color: '#334155',
                  cursor: 'pointer',
                }}
              >
                + Add More
              </button>
              <button
                type="button"
                onClick={handleCloseReset}
                style={{
                  padding: '0.55rem 1.2rem',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: '#0f172a',
                  color: '#fff',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div
              style={{
                display: 'flex',
                gap: '0.5rem',
                backgroundColor: '#f1f5f9',
                padding: '4px',
                borderRadius: '8px',
                marginBottom: '1rem',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setEntryMode('single');
                  setError(null);
                }}
                style={{
                  flex: 1,
                  padding: '0.45rem 0.75rem',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: entryMode === 'single' ? '#ffffff' : 'transparent',
                  color: entryMode === 'single' ? '#0f172a' : '#64748b',
                  fontWeight: entryMode === 'single' ? 600 : 500,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  boxShadow: entryMode === 'single' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                }}
              >
                Single Guest
              </button>
              <button
                type="button"
                onClick={() => {
                  setEntryMode('bulk');
                  setError(null);
                }}
                style={{
                  flex: 1,
                  padding: '0.45rem 0.75rem',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: entryMode === 'bulk' ? '#ffffff' : 'transparent',
                  color: entryMode === 'bulk' ? '#0f172a' : '#64748b',
                  fontWeight: entryMode === 'bulk' ? 600 : 500,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  boxShadow: entryMode === 'bulk' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                }}
              >
                Multiple Guests (Bulk)
              </button>
            </div>

            {entryMode === 'single' ? (
              <div style={{ marginBottom: '1rem' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    marginBottom: '0.35rem',
                  }}
                >
                  Guest Name (optional — blank shows Honored Guest)
                </label>
                <input
                  type="text"
                  placeholder="Leave blank for Honored Guest, or enter name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.6rem 0.75rem',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                  }}
                />
              </div>
            ) : (
              <div style={{ marginBottom: '1rem' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    marginBottom: '0.35rem',
                  }}
                >
                  Guest Names (one per line)
                </label>
                <textarea
                  rows={4}
                  placeholder={'Uncle Tariq & Family\nDr. Hamza Khan\nMrs. Amina Begum'}
                  value={bulkNames}
                  onChange={(e) => setBulkNames(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.6rem 0.75rem',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    fontFamily: 'inherit',
                  }}
                />
              </div>
            )}

            <div style={{ marginBottom: '1rem' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  marginBottom: '0.35rem',
                }}
              >
                Wedding Event *
              </label>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <label
                  style={{
                    flex: 1,
                    minWidth: '105px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.6rem',
                    border: `2px solid ${eventType === 'baraat' ? '#9f1239' : '#cbd5e1'}`,
                    borderRadius: '6px',
                    backgroundColor: eventType === 'baraat' ? '#fff1f2' : '#fff',
                    cursor: 'pointer',
                    fontWeight: eventType === 'baraat' ? 600 : 400,
                  }}
                >
                  <input
                    type="radio"
                    name="eventType"
                    value="baraat"
                    checked={eventType === 'baraat'}
                    onChange={() => setEventType('baraat')}
                  />
                  <span>
                    Baraat
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.7rem',
                        color: '#64748b',
                        fontWeight: 400,
                      }}
                    >
                      Mr. Md. Imtiaz
                    </span>
                  </span>
                </label>

                <label
                  style={{
                    flex: 1,
                    minWidth: '105px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.6rem',
                    border: `2px solid ${eventType === 'walima' ? '#059669' : '#cbd5e1'}`,
                    borderRadius: '6px',
                    backgroundColor: eventType === 'walima' ? '#ecfdf5' : '#fff',
                    cursor: 'pointer',
                    fontWeight: eventType === 'walima' ? 600 : 400,
                  }}
                >
                  <input
                    type="radio"
                    name="eventType"
                    value="walima"
                    checked={eventType === 'walima'}
                    onChange={() => setEventType('walima')}
                  />
                  <span>
                    Walima
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.7rem',
                        color: '#64748b',
                        fontWeight: 400,
                      }}
                    >
                      Mr. Meraj Khalid
                    </span>
                  </span>
                </label>

                <label
                  style={{
                    flex: 1,
                    minWidth: '105px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.6rem',
                    border: `2px solid ${eventType === 'both' ? '#b48c36' : '#cbd5e1'}`,
                    borderRadius: '6px',
                    backgroundColor: eventType === 'both' ? '#fefce8' : '#fff',
                    cursor: 'pointer',
                    fontWeight: eventType === 'both' ? 600 : 400,
                  }}
                >
                  <input
                    type="radio"
                    name="eventType"
                    value="both"
                    checked={eventType === 'both'}
                    onChange={() => setEventType('both')}
                  />
                  <span>
                    Both
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.7rem',
                        color: '#64748b',
                        fontWeight: 400,
                      }}
                    >
                      Both Fathers
                    </span>
                  </span>
                </label>
              </div>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  marginBottom: '0.35rem',
                }}
              >
                Max Guests / Seat Allocation
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={maxGuests}
                onChange={(e) => setMaxGuests(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                }}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  marginBottom: '0.35rem',
                }}
              >
                Internal Notes (Family/Relationship info, optional)
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Maternal family & relatives (Kolkata)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  resize: 'none',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={handleCloseReset}
                style={{
                  padding: '0.6rem 1rem',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#fff',
                  color: '#475569',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: '0.6rem 1.25rem',
                  border: 'none',
                  backgroundColor: '#1e293b',
                  color: '#fff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                }}
              >
                <Check size={16} />
                {loading
                  ? 'Creating...'
                  : entryMode === 'bulk'
                    ? 'Generate All Links'
                    : 'Generate Invitation'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
