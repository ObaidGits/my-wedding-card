import React, { useState } from 'react';
import { CreateInvitationInput, EventType } from '@wedding/contracts';
import { X, Check } from 'lucide-react';

interface CreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateInvitationInput) => Promise<void>;
}

export const CreateModal: React.FC<CreateModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [guestName, setGuestName] = useState('');
  const [eventType, setEventType] = useState<EventType>('baraat');
  const [maxGuests, setMaxGuests] = useState(1);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = guestName.trim();
    if (trimmed.length === 1) {
      setError('Guest name must be at least 2 characters long (or leave blank for Honored Guest)');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await onSubmit({
        guestName: trimmed || 'Honored Guest',
        eventType,
        maxGuests,
        notes: notes.trim() || undefined,
      });
      setGuestName('');
      setNotes('');
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create invitation';
      setError(message);
    } finally {
      setLoading(false);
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
          maxWidth: '480px',
          padding: '1.5rem',
          boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.25rem',
          }}
        >
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Create Personalized Invitation</h3>
          <button
            onClick={onClose}
            style={{ border: 'none', background: 'transparent', padding: '4px' }}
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

        <form onSubmit={handleSubmit}>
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
              onClick={onClose}
              style={{
                padding: '0.6rem 1rem',
                border: '1px solid #cbd5e1',
                backgroundColor: '#fff',
                color: '#475569',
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
              }}
            >
              <Check size={16} />
              {loading ? 'Creating...' : 'Generate Invitation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
