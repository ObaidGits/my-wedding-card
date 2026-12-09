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
  downloadDatabaseBackup,
  fetchWeddingSettings,
  setAdminToken,
  getAdminToken,
  AdminAuthError,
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
  Lock,
  Database,
} from 'lucide-react';

export function App() {
  const [stats, setStats] = useState<InvitationStats | null>(null);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [settings, setSettings] = useState<WeddingSettings>(DEFAULT_WEDDING_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setIsRefreshing(true);
      setAuthError(null);
      const [invitationsData, statsData, settingsData] = await Promise.all([
        fetchInvitations({ search, eventType: eventTypeFilter }),
        fetchStats().catch(() => null),
        fetchWeddingSettings().catch(() => null),
      ]);
      setAuthRequired(false);
      setStats(statsData);
      setInvitations(invitationsData);
      if (settingsData) {
        setSettings(settingsData.settings);
      }
    } catch (err) {
      if (err instanceof AdminAuthError) {
        setAuthRequired(true);
        if (getAdminToken()) {
          setAuthError('Saved password did not match server. Please re-enter Admin Password.');
        }
      } else {
        // eslint-disable-next-line no-console
        console.error('Failed to load dashboard data:', err);
      }
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [search, eventTypeFilter]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = adminPasswordInput.trim();
    if (!cleaned) return;
    setAdminToken(cleaned);
    await loadData();
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (payload: CreateInvitationInput) => {
    const created = await createInvitation(payload);
    await loadData();
    return created;
  };

  const handleDelete = async (id: string) => {
    await deleteInvitation(id);
    await loadData();
  };

  const coupleTitle = settings.couple.coupleDisplayName || 'Zeeshan & Hafsha';

  if (authRequired) {
    return (
      <div
        style={{
          minHeight: '100dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.25rem',
          backgroundColor: '#F8FAFC',
        }}
      >
        <form
          onSubmit={handleAdminLogin}
          style={{
            width: '100%',
            maxWidth: '400px',
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
            padding: '1.75rem',
            boxShadow: '0 10px 25px rgba(15, 23, 42, 0.08)',
          }}
        >
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.5rem' }}
          >
            <Lock size={20} color="#0F172A" />
            <h1 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
              {coupleTitle} &bull; Admin Sign In
            </h1>
          </div>
          <p style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '1.1rem' }}>
            Enter your server Admin Password to open the dashboard.
          </p>
          {authError && (
            <div
              style={{
                padding: '0.65rem',
                borderRadius: '6px',
                backgroundColor: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#B91C1C',
                fontSize: '0.8rem',
                marginBottom: '0.85rem',
              }}
            >
              {authError}
            </div>
          )}
          <input
            type="password"
            placeholder="Enter Admin Password"
            value={adminPasswordInput}
            onChange={(e) => setAdminPasswordInput(e.target.value)}
            autoFocus
            style={{
              width: '100%',
              padding: '0.65rem 0.85rem',
              borderRadius: '6px',
              border: '1px solid #CBD5E1',
              marginBottom: '0.9rem',
            }}
          />
          <button
            type="submit"
            disabled={isRefreshing}
            style={{
              width: '100%',
              padding: '0.7rem',
              backgroundColor: '#0F172A',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {isRefreshing ? 'Connecting...' : 'Open Admin Dashboard'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: 'clamp(1rem, 3vw, 2rem) clamp(0.85rem, 3vw, 1.5rem)',
      }}
    >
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
            onClick={() => downloadDatabaseBackup()}
            title="Download SQLite Database Backup"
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
            <Database size={16} />
            Backup DB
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
          <option value="">All Events (Baraat, Walima &amp; Both)</option>
          <option value="baraat">Baraat Only</option>
          <option value="walima">Walima Only</option>
          <option value="both">Both (Baraat &amp; Walima)</option>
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
        <InvitationTable
          invitations={invitations}
          coupleNames={coupleTitle}
          onDelete={handleDelete}
        />
      )}

      {/* Create Modal */}
      <CreateModal
        isOpen={isModalOpen}
        coupleNames={coupleTitle}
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
