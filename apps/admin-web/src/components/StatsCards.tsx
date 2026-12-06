import React from 'react';
import { InvitationStats } from '@wedding/contracts';
import { Users, Eye, Download, Sparkles } from 'lucide-react';

interface StatsCardsProps {
  stats: InvitationStats | null;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ stats }) => {
  if (!stats) return null;

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    padding: '1.25rem',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  };

  const iconContainer = (bg: string, color: string): React.CSSProperties => ({
    width: '44px',
    height: '44px',
    borderRadius: '8px',
    backgroundColor: bg,
    color,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  });

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem',
      }}
    >
      <div style={cardStyle}>
        <div style={iconContainer('rgba(30, 41, 59, 0.08)', '#1e293b')}>
          <Users size={22} />
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>
            Total Invitations
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>
            {stats.totalInvitations}
          </div>
        </div>
      </div>

      <div style={cardStyle}>
        <div style={iconContainer('rgba(159, 18, 57, 0.08)', '#9f1239')}>
          <Sparkles size={22} />
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>Baraat Guests</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#9f1239' }}>
            {stats.baraatCount}
          </div>
        </div>
      </div>

      <div style={cardStyle}>
        <div style={iconContainer('rgba(5, 150, 105, 0.08)', '#059669')}>
          <Sparkles size={22} />
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>Walima Guests</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#059669' }}>
            {stats.walimaCount}
          </div>
        </div>
      </div>

      <div style={cardStyle}>
        <div style={iconContainer('rgba(180, 140, 54, 0.12)', '#a16207')}>
          <Sparkles size={22} />
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>Both Events</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#a16207' }}>
            {stats.bothCount ?? 0}
          </div>
        </div>
      </div>

      <div style={cardStyle}>
        <div style={iconContainer('rgba(180, 140, 54, 0.1)', '#b48c36')}>
          <Eye size={22} />
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>Total Views</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#b48c36' }}>
            {stats.totalViews}
          </div>
        </div>
      </div>

      <div style={cardStyle}>
        <div style={iconContainer('rgba(2, 132, 199, 0.08)', '#0284c7')}>
          <Download size={22} />
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>
            Card Downloads
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0284c7' }}>
            {stats.totalDownloads}
          </div>
        </div>
      </div>
    </div>
  );
};
