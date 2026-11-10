import { useState, useEffect, useCallback } from 'react';
import {
  Invitation,
  InvitationStats,
  CreateInvitationInput,
  WeddingSettings,
  DEFAULT_WEDDING_SETTINGS,
} from '@wedding/contracts';
import {
  fetchStats,
  fetchInvitations,
  createInvitation,
  deleteInvitation,
  downloadExportCsv,
  fetchWeddingSettings,
} from './services/api';
import { StatsCards } from './components/StatsCards';
import { InvitationTable } from './components/InvitationTable';
import { CreateModal } from './components/CreateModal';
import { DeviceManagerModal } from './components/DeviceManagerModal';
import { WeddingSettingsModal } from './components/WeddingSettingsModal';
import {
  Plus,
  Download,
  Search,
  RefreshCw,
  Smartphone,
  Settings,
  AlertTriangle,
} from 'lucide-react';

export function App() {
  const [stats, setStats] = useState<InvitationStats | null>(null);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [settings, setSettings] = useState<WeddingSettings>(DEFAULT_WEDDING_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const [statsData, invitationsData, settingsData] = await Promise.all([
        fetchStats().catch(() => null),
        fetchInvitations({ search, eventType: eventTypeFilter }),
        fetchWeddingSettings().catch(() => null),
      ]);
      setStats(statsData);
      setInvitations(invitationsData);
      if (settingsData) {
        setSettings(settingsData.settings);
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [search, eventTypeFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (payload: CreateInvitationInput) => {
    await createInvitation(payload);
    await loadData();
  };

  const handleDelete = async (id: string) => {
    await deleteInvitation(id);
    await loadData();
  };

  const coupleTitle = settings.couple.coupleDisplayName || 'Hafsha & Zeeshan';

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      {/* Demo Banner */}
      {settings.isDemo && (
        <div
          style={{
            backgroundColor: '#FEF3C7',
            border: '1px solid #F59E0B',
            borderRadius: '8px',
            padding: '10px 16px',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#92400E' }}>
            <AlertTriangle size={18} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
              Demonstration Placeholders Active:
            </span>
            <span style={{ fontSize: '0.85rem' }}>
              Names, venues, and timings are currently using demo placeholders until official
              details are published.
            </span>
          </div>
          <button
            onClick={() => setIsSettingsModalOpen(true)}
            style={{
              padding: '4px 12px',
              backgroundColor: '#B45309',
              color: '#FFF',
              border: 'none',
              borderRadius: '4px',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Configure Wedding Details
          </button>
        </div>
      )}

      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0F172A' }}>
            {coupleTitle} &bull; Wedding Admin
          </h1>
          <p style={{ color: '#64748B', fontSize: '0.9rem' }}>
            Guest list tracking, unique invitation tokens, and Baraat / Walima analytics
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setIsSettingsModalOpen(true)}
            style={{
              padding: '0.6rem 1rem',
              backgroundColor: '#FFF',
              border: '1px solid #CBD5E1',
              color: '#0F172A',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 600,
              cursor: 'pointer',
              borderRadius: '6px',
            }}
          >
            <Settings size={16} />
            Wedding Settings
          </button>

          <button
            onClick={() => setIsDeviceModalOpen(true)}
            style={{
              padding: '0.6rem 1rem',
              backgroundColor: '#FFF',
              border: '1px solid #CBD5E1',
              color: '#334155',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 500,
              cursor: 'pointer',
              borderRadius: '6px',
            }}
          >
            <Smartphone size={16} />
            Mobile Devices
          </button>

          <button
            onClick={() => downloadExportCsv()}
            style={{
              padding: '0.6rem 1rem',
              backgroundColor: '#FFF',
              border: '1px solid #CBD5E1',
              color: '#334155',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 500,
              cursor: 'pointer',
              borderRadius: '6px',
            }}
          >
            <Download size={16} />
            Export CSV
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            style={{
              padding: '0.6rem 1.25rem',
              backgroundColor: '#0F172A',
              border: 'none',
              color: '#FFF',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 600,
              cursor: 'pointer',
              borderRadius: '6px',
            }}
          >
            <Plus size={16} />
            New Invitation
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <StatsCards stats={stats} />

      {/* Search and Filters Bar */}
      <div
        style={{
          backgroundColor: '#FFF',
          padding: '1rem',
          borderRadius: '8px',
          border: '1px solid #E2E8F0',
          marginBottom: '1rem',
          display: 'flex',
          gap: '1rem',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
          <Search
            size={18}
            color="#94A3B8"
            style={{
              position: 'absolute',
              left: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
            }}
          />
          <input
            type="text"
            placeholder="Search by guest name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '0.5rem 0.75rem 0.5rem 2.25rem',
              borderRadius: '6px',
              border: '1px solid #CBD5E1',
            }}
          />
        </div>

        <select
          value={eventTypeFilter}
          onChange={(e) => setEventTypeFilter(e.target.value)}
          style={{
            padding: '0.5rem 0.75rem',
            borderRadius: '6px',
            border: '1px solid #CBD5E1',
            backgroundColor: '#FFF',
            color: '#334155',
          }}
        >
          <option value="">All Events (Baraat & Walima)</option>
          <option value="baraat">Baraat Only</option>
          <option value="walima">Walima Only</option>
        </select>

        <button
          onClick={() => loadData()}
          disabled={isRefreshing}
          title="Refresh List"
          style={{
            padding: '0.5rem 0.75rem',
            border: '1px solid #CBD5E1',
            backgroundColor: '#FFF',
            color: '#475569',
            display: 'inline-flex',
            alignItems: 'center',
            borderRadius: '6px',
            cursor: 'pointer',
          }}
        >
          <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Invitations Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#64748B' }}>
          Loading wedding invitations...
        </div>
      ) : (
        <InvitationTable invitations={invitations} onDelete={handleDelete} />
      )}

      {/* Create Modal */}
      <CreateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreate}
      />

      {/* Device Management Modal */}
      <DeviceManagerModal isOpen={isDeviceModalOpen} onClose={() => setIsDeviceModalOpen(false)} />

      {/* Wedding Settings Modal */}
      <WeddingSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        onSettingsUpdated={(updated) => setSettings(updated)}
      />
    </div>
  );
}
