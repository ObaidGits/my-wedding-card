import React, { useState } from 'react';
import { Invitation } from '@wedding/contracts';
import { buildInvitationUrl, buildShareMessage, formatFriendlyDate } from '@wedding/shared';
import { Copy, Check, ExternalLink, Trash2, MessageCircle } from 'lucide-react';

interface InvitationTableProps {
  invitations: Invitation[];
  coupleNames?: string;
  onDelete: (id: string) => Promise<void>;
}

export const InvitationTable: React.FC<InvitationTableProps> = ({
  invitations,
  coupleNames = 'Zeeshan & Hafsha',
  onDelete,
}) => {
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [copiedMsgToken, setCopiedMsgToken] = useState<string | null>(null);

  const resolveUrl = (token: string) => {
    const baseUrl = window.location.origin.replace(':5174', ':5173');
    return buildInvitationUrl(baseUrl, token);
  };

  const handleCopy = (token: string) => {
    navigator.clipboard.writeText(resolveUrl(token));
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const handleCopyMessage = (inv: Invitation) => {
    const msg = buildShareMessage(inv.guestName, inv.eventType, resolveUrl(inv.token), coupleNames);
    navigator.clipboard.writeText(msg);
    setCopiedMsgToken(inv.token);
    setTimeout(() => setCopiedMsgToken(null), 2000);
  };

  const handleOpen = (token: string) => {
    window.open(resolveUrl(token), '_blank');
  };

  if (invitations.length === 0) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '3rem',
          backgroundColor: '#fff',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          color: '#64748b',
        }}
      >
        No invitations found matching the criteria. Click "New Invitation" to create one.
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: '#fff',
        borderRadius: '8px',
        border: '1px solid #e2e8f0',
        overflowX: 'auto',
      }}
    >
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          textAlign: 'left',
          fontSize: '0.875rem',
        }}
      >
        <thead>
          <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
            <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600 }}>
              Guest Name
            </th>
            <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600 }}>Event</th>
            <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600 }}>Status</th>
            <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600 }}>Seats</th>
            <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600 }}>Views</th>
            <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600 }}>
              Downloads
            </th>
            <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600 }}>Created</th>
            <th
              style={{
                padding: '0.75rem 1rem',
                color: '#475569',
                fontWeight: 600,
                textAlign: 'right',
              }}
            >
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {invitations.map((inv) => {
            const isBaraat = inv.eventType === 'baraat';
            const isBoth = inv.eventType === 'both';
            return (
              <tr key={inv.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: '#0f172a' }}>
                  {inv.guestName}
                  {inv.notes && (
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 400 }}>
                      {inv.notes}
                    </div>
                  )}
                </td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      backgroundColor: isBoth ? '#fefce8' : isBaraat ? '#fff1f2' : '#ecfdf5',
                      color: isBoth ? '#a16207' : isBaraat ? '#9f1239' : '#059669',
                      textTransform: 'capitalize',
                    }}
                  >
                    {isBoth ? 'Baraat & Walima' : inv.eventType}
                  </span>
                </td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      backgroundColor:
                        inv.status === 'downloaded'
                          ? '#f0fdf4'
                          : inv.status === 'viewed'
                            ? '#fefce8'
                            : inv.status === 'share_opened'
                              ? '#eff6ff'
                              : '#f8fafc',
                      color:
                        inv.status === 'downloaded'
                          ? '#15803d'
                          : inv.status === 'viewed'
                            ? '#a16207'
                            : inv.status === 'share_opened'
                              ? '#2563eb'
                              : '#64748b',
                    }}
                  >
                    {inv.status === 'share_opened'
                      ? 'Share Opened'
                      : inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
                  </span>
                </td>
                <td style={{ padding: '0.75rem 1rem', color: '#475569' }}>{inv.maxGuests}</td>
                <td style={{ padding: '0.75rem 1rem', color: '#475569' }}>{inv.viewCount}</td>
                <td style={{ padding: '0.75rem 1rem', color: '#475569' }}>{inv.downloadCount}</td>
                <td style={{ padding: '0.75rem 1rem', color: '#64748b', fontSize: '0.8rem' }}>
                  {formatFriendlyDate(inv.createdAt)}
                </td>
                <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', gap: '6px' }}>
                    <button
                      onClick={() => handleCopyMessage(inv)}
                      title="Copy WhatsApp Message + Link"
                      style={{
                        padding: '6px 10px',
                        border: '1px solid #86efac',
                        backgroundColor: copiedMsgToken === inv.token ? '#dcfce7' : '#f0fdf4',
                        color: '#15803d',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      {copiedMsgToken === inv.token ? (
                        <Check size={14} />
                      ) : (
                        <MessageCircle size={14} />
                      )}
                      <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                        {copiedMsgToken === inv.token ? 'Copied' : 'Msg'}
                      </span>
                    </button>

                    <button
                      onClick={() => handleCopy(inv.token)}
                      title="Copy Personalized URL"
                      style={{
                        padding: '6px 10px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#fff',
                        color: copiedToken === inv.token ? '#059669' : '#475569',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      {copiedToken === inv.token ? <Check size={14} /> : <Copy size={14} />}
                      <span style={{ fontSize: '0.75rem' }}>
                        {copiedToken === inv.token ? 'Copied' : 'Link'}
                      </span>
                    </button>

                    <button
                      onClick={() => handleOpen(inv.token)}
                      title="Open Guest View"
                      style={{
                        padding: '6px 8px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#fff',
                        color: '#475569',
                      }}
                    >
                      <ExternalLink size={14} />
                    </button>

                    <button
                      onClick={() => {
                        if (
                          confirm(
                            `Are you sure you want to delete invitation for "${inv.guestName}"?`,
                          )
                        ) {
                          onDelete(inv.id);
                        }
                      }}
                      title="Delete Invitation"
                      style={{
                        padding: '6px 8px',
                        border: '1px solid #fecaca',
                        backgroundColor: '#fff5f5',
                        color: '#dc2626',
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
