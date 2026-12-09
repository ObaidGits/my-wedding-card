import React, { useState, useEffect, useCallback } from 'react';
import { DeviceView, PairingCodeView } from '@wedding/contracts';
import { formatFriendlyDate } from '@wedding/shared';
import {
  createPairingCode,
  fetchDevices,
  revokeDevice,
  fetchMobileAppPassword,
  saveMobileAppPassword,
} from '../services/api';
import { X, Smartphone, Key, Copy, Check, ShieldAlert, RefreshCw } from 'lucide-react';

interface DeviceManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeviceManagerModal: React.FC<DeviceManagerModalProps> = ({ isOpen, onClose }) => {
  const [devices, setDevices] = useState<DeviceView[]>([]);
  const [loading, setLoading] = useState(false);
  const [pairingCode, setPairingCode] = useState<PairingCodeView | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [appPasswordInput, setAppPasswordInput] = useState('');
  const [allowAnyPassword, setAllowAnyPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordSavedMsg, setPasswordSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDevices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [data, pwdCfg] = await Promise.all([
        fetchDevices(),
        fetchMobileAppPassword().catch(() => null),
      ]);
      setDevices(data);
      if (pwdCfg) {
        setAllowAnyPassword(pwdCfg.mode === 'any');
        setAppPasswordInput(pwdCfg.customPassword || '');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load devices');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSaveAppPassword = async () => {
    try {
      setSavingPassword(true);
      setError(null);
      setPasswordSavedMsg(null);
      const target = allowAnyPassword ? '*' : appPasswordInput.trim();
      await saveMobileAppPassword(target);
      setPasswordSavedMsg(
        allowAnyPassword
          ? 'Open pairing enabled! Any 4+ character password connects phones.'
          : target
            ? `App Password saved! Parents can now connect using "${target}".`
            : 'Using server Admin Password directly for mobile app login.',
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save app password');
    } finally {
      setSavingPassword(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadDevices();
      setPairingCode(null);
    }
  }, [isOpen, loadDevices]);

  const handleGenerateCode = async () => {
    try {
      setIsGenerating(true);
      setError(null);
      const codeData = await createPairingCode();
      setPairingCode(codeData);
      setCopiedCode(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to generate code');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyCode = () => {
    if (!pairingCode) return;
    navigator.clipboard.writeText(pairingCode.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleRevoke = async (id: string, name: string) => {
    if (
      !window.confirm(
        `Are you sure you want to revoke access for "${name}"? This phone will immediately be logged out.`,
      )
    ) {
      return;
    }
    try {
      setError(null);
      await revokeDevice(id);
      await loadDevices();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to revoke device');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        zIndex: 50,
      }}
    >
      <div
        style={{
          backgroundColor: '#fff',
          borderRadius: '12px',
          maxWidth: '680px',
          width: '100%',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Smartphone size={20} color="#0f172a" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 600, color: '#0f172a', margin: 0 }}>
              Parent Mobile Devices
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              color: '#64748b',
              padding: '4px',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div
          style={{
            padding: '1.5rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem',
          }}
        >
          {error && (
            <div
              style={{
                padding: '0.75rem 1rem',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '6px',
                color: '#b91c1c',
                fontSize: '0.875rem',
              }}
            >
              {error}
            </div>
          )}

          {/* Section 1: Simple Mobile App Password */}
          <div
            style={{
              padding: '1.25rem',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
            }}
          >
            <h3
              style={{
                fontSize: '0.95rem',
                fontWeight: 600,
                color: '#1e293b',
                margin: '0 0 0.4rem',
              }}
            >
              Simple Mobile App Password (Recommended)
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0 0 0.85rem 0' }}>
              No one-time codes needed! Set any simple reusable password for family phones, or leave
              blank to use your main Admin Password directly.
            </p>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.84rem',
                fontWeight: 500,
                color: '#0f172a',
                marginBottom: '0.75rem',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={allowAnyPassword}
                onChange={(e) => setAllowAnyPassword(e.target.checked)}
              />
              Allow any dynamic password (4+ characters — ultra-simple setup)
            </label>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <input
                type="text"
                disabled={allowAnyPassword}
                placeholder={
                  allowAnyPassword
                    ? 'Open mode enabled (any password works)'
                    : 'Enter a shared pass (leave empty for Admin Password)'
                }
                value={allowAnyPassword ? '' : appPasswordInput}
                onChange={(e) => setAppPasswordInput(e.target.value)}
                style={{
                  flex: 1,
                  minWidth: '210px',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: allowAnyPassword ? '#f1f5f9' : '#fff',
                }}
              />
              <button
                type="button"
                onClick={handleSaveAppPassword}
                disabled={savingPassword}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#059669',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: savingPassword ? 'wait' : 'pointer',
                }}
              >
                {savingPassword ? 'Saving...' : 'Save Setting'}
              </button>
            </div>

            {passwordSavedMsg && (
              <div
                style={{
                  marginTop: '0.65rem',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '6px',
                  backgroundColor: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  color: '#065f46',
                  fontSize: '0.8rem',
                }}
              >
                {passwordSavedMsg}
              </div>
            )}

            <details style={{ marginTop: '0.9rem' }}>
              <summary style={{ fontSize: '0.78rem', color: '#64748b', cursor: 'pointer' }}>
                Optional: Generate single-use 8-character pairing code
              </summary>
              <div style={{ marginTop: '0.6rem' }}>
                <button
                  onClick={handleGenerateCode}
                  disabled={isGenerating}
                  style={{
                    padding: '0.45rem 0.85rem',
                    backgroundColor: '#1e293b',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: isGenerating ? 'not-allowed' : 'pointer',
                  }}
                >
                  <Key size={14} />
                  {isGenerating ? 'Generating...' : 'Generate 1-Time Code'}
                </button>
              </div>
            </details>

            {pairingCode && (
              <div
                style={{
                  backgroundColor: '#fff',
                  border: '2px dashed #3b82f6',
                  borderRadius: '8px',
                  padding: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: '0.75rem',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>
                    ONE-TIME PAIRING CODE (EXPIRES IN 15 MINS)
                  </div>
                  <div
                    style={{
                      fontSize: '1.75rem',
                      fontFamily: 'monospace',
                      fontWeight: 700,
                      color: '#1d4ed8',
                      letterSpacing: '3px',
                      marginTop: '4px',
                    }}
                  >
                    {pairingCode.code}
                  </div>
                </div>
                <button
                  onClick={handleCopyCode}
                  style={{
                    padding: '0.5rem 0.75rem',
                    backgroundColor: copiedCode ? '#f0fdf4' : '#f1f5f9',
                    border: `1px solid ${copiedCode ? '#86efac' : '#cbd5e1'}`,
                    borderRadius: '6px',
                    color: copiedCode ? '#15803d' : '#334155',
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  {copiedCode ? <Check size={14} /> : <Copy size={14} />}
                  {copiedCode ? 'Copied' : 'Copy'}
                </button>
              </div>
            )}
          </div>

          {/* Section 2: Authorized Devices List */}
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.75rem',
              }}
            >
              <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#1e293b', margin: 0 }}>
                Authorized Devices ({devices.length})
              </h3>
              <button
                onClick={loadDevices}
                disabled={loading}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '0.8rem',
                }}
              >
                <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>

            {loading && devices.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '1.5rem',
                  color: '#94a3b8',
                  fontSize: '0.875rem',
                }}
              >
                Loading devices...
              </div>
            ) : devices.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '2rem',
                  backgroundColor: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  color: '#64748b',
                  fontSize: '0.875rem',
                }}
              >
                No mobile devices connected yet. Open the Android app and enter your App Password to
                connect.
              </div>
            ) : (
              <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.825rem' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                      <th
                        style={{ padding: '0.6rem 0.75rem', textAlign: 'left', color: '#475569' }}
                      >
                        Device Name
                      </th>
                      <th
                        style={{ padding: '0.6rem 0.75rem', textAlign: 'left', color: '#475569' }}
                      >
                        Status
                      </th>
                      <th
                        style={{ padding: '0.6rem 0.75rem', textAlign: 'left', color: '#475569' }}
                      >
                        Last Active
                      </th>
                      <th
                        style={{ padding: '0.6rem 0.75rem', textAlign: 'left', color: '#475569' }}
                      >
                        Paired On
                      </th>
                      <th
                        style={{ padding: '0.6rem 0.75rem', textAlign: 'right', color: '#475569' }}
                      >
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {devices.map((device) => {
                      const isActive = device.status === 'active';
                      return (
                        <tr key={device.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td
                            style={{ padding: '0.6rem 0.75rem', fontWeight: 600, color: '#0f172a' }}
                          >
                            {device.name}
                          </td>
                          <td style={{ padding: '0.6rem 0.75rem' }}>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '2px 8px',
                                borderRadius: '10px',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                backgroundColor: isActive ? '#f0fdf4' : '#fef2f2',
                                color: isActive ? '#15803d' : '#b91c1c',
                              }}
                            >
                              {isActive ? 'Active' : 'Revoked'}
                            </span>
                          </td>
                          <td style={{ padding: '0.6rem 0.75rem', color: '#64748b' }}>
                            {device.lastSeenAt ? formatFriendlyDate(device.lastSeenAt) : 'Never'}
                          </td>
                          <td style={{ padding: '0.6rem 0.75rem', color: '#64748b' }}>
                            {formatFriendlyDate(device.createdAt)}
                          </td>
                          <td style={{ padding: '0.6rem 0.75rem', textAlign: 'right' }}>
                            {isActive ? (
                              <button
                                onClick={() => handleRevoke(device.id, device.name)}
                                style={{
                                  padding: '4px 8px',
                                  backgroundColor: '#fff',
                                  border: '1px solid #fca5a5',
                                  borderRadius: '4px',
                                  color: '#dc2626',
                                  fontSize: '0.75rem',
                                  fontWeight: 500,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '3px',
                                }}
                              >
                                <ShieldAlert size={12} />
                                Revoke
                              </button>
                            ) : (
                              <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>Revoked</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '1rem 1.5rem',
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#f1f5f9',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              color: '#334155',
              fontSize: '0.875rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
