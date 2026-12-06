import React, { useState, useEffect } from 'react';
import {
  WeddingSettings,
  DEFAULT_WEDDING_SETTINGS,
  weddingSettingsSchema,
} from '@wedding/contracts';
import {
  fetchWeddingSettings,
  updateWeddingSettings,
  resetWeddingSettings,
  fetchSettingsHistory,
} from '../services/api';
import {
  X,
  Save,
  RotateCcw,
  Download,
  Upload,
  AlertTriangle,
  CheckCircle,
  Eye,
  History,
  Sliders,
  Calendar,
  Users,
  FileText,
  Heart,
  Palette,
} from 'lucide-react';

interface WeddingSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsUpdated?: (settings: WeddingSettings) => void;
}

export const WeddingSettingsModal: React.FC<WeddingSettingsModalProps> = ({
  isOpen,
  onClose,
  onSettingsUpdated,
}) => {
  const [settings, setSettings] = useState<WeddingSettings>(DEFAULT_WEDDING_SETTINGS);
  const [version, setVersion] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<
    | 'couple'
    | 'family'
    | 'wording'
    | 'baraat'
    | 'walima'
    | 'rsvp'
    | 'design'
    | 'preview'
    | 'history'
  >('couple');
  const [previewTab, setPreviewTab] = useState<'website' | 'baraat' | 'walima' | 'pdf'>('baraat');
  const [webPreviewStep, setWebPreviewStep] = useState<'card' | 'programme' | 'rsvp'>('card');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [historyList, setHistoryList] = useState<
    Array<{
      id: string;
      version: number;
      changedBy: string;
      createdAt: string;
      settings: WeddingSettings;
    }>
  >([]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await fetchWeddingSettings();
      setSettings(data.settings);
      setVersion(data.version);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load settings';
      setStatusMessage({ type: 'error', text: msg });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadSettings();
      setStatusMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = async () => {
    try {
      setSaving(true);
      setStatusMessage(null);
      const res = await updateWeddingSettings({ ...settings, isDemo: false });
      setSettings(res.settings);
      setVersion(res.version);
      setStatusMessage({
        type: 'success',
        text: `Wedding settings successfully published (v${res.version})!`,
      });
      if (onSettingsUpdated) {
        onSettingsUpdated(res.settings);
      }
      setTimeout(() => setStatusMessage(null), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Save failed';
      setStatusMessage({ type: 'error', text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (
      !window.confirm(
        'Are you sure you want to restore all wedding settings to the official published wedding defaults?',
      )
    ) {
      return;
    }
    try {
      setSaving(true);
      const res = await resetWeddingSettings();
      setSettings(res.settings);
      setVersion(res.version);
      setStatusMessage({ type: 'success', text: 'Restored official default wedding settings.' });
      if (onSettingsUpdated) onSettingsUpdated(res.settings);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Reset failed';
      setStatusMessage({ type: 'error', text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    const jsonStr = JSON.stringify(settings, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wedding-settings-v${version}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        const validated = weddingSettingsSchema.safeParse(parsed);
        if (!validated.success) {
          setStatusMessage({
            type: 'error',
            text: `Invalid settings format: ${JSON.stringify(validated.error.format())}`,
          });
          return;
        }
        setSettings(validated.data);
        setStatusMessage({
          type: 'success',
          text: `Settings imported from "${file.name}". Click "Publish & Save" to persist changes to the database.`,
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to parse JSON file';
        setStatusMessage({ type: 'error', text: msg });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const loadHistory = async () => {
    try {
      const h = await fetchSettingsHistory();
      setHistoryList(h);
      setActiveSection('history');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch history';
      setStatusMessage({ type: 'error', text: msg });
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1rem',
      }}
    >
      <div
        style={{
          backgroundColor: '#FFF',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '1100px',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 24px 60px rgba(0,0,0,0.25)',
          overflow: 'hidden',
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '1.25rem 1.75rem',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#0F172A',
            color: '#FFF',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                Single Source of Truth: Wedding Settings
              </h2>
              <span
                style={{
                  fontSize: '0.75rem',
                  backgroundColor: '#334155',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  color: '#94A3B8',
                }}
              >
                v{version}
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: '2px' }}>
              Changes made here automatically update the guest web portal, parent mobile app, and
              PDF downloads.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={handleExportJson}
              title="Export Settings as JSON Backup"
              style={{
                padding: '6px 12px',
                backgroundColor: '#1E293B',
                color: '#CBD5E1',
                border: '1px solid #334155',
                borderRadius: '6px',
                fontSize: '0.8rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                cursor: 'pointer',
              }}
            >
              <Download size={14} /> Backup JSON
            </button>
            <label
              title="Restore Settings from JSON Backup"
              style={{
                padding: '6px 12px',
                backgroundColor: '#1E293B',
                color: '#CBD5E1',
                border: '1px solid #334155',
                borderRadius: '6px',
                fontSize: '0.8rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                cursor: 'pointer',
              }}
            >
              <Upload size={14} /> Restore JSON
              <input
                type="file"
                accept=".json"
                onChange={handleImportJson}
                style={{ display: 'none' }}
              />
            </label>
            <button
              onClick={onClose}
              style={{
                backgroundColor: 'transparent',
                border: 'none',
                color: '#94A3B8',
                cursor: 'pointer',
                padding: '4px',
              }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Status Notification Banner */}
        {statusMessage && (
          <div
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: statusMessage.type === 'success' ? '#DCFCE7' : '#FEE2E2',
              color: statusMessage.type === 'success' ? '#166534' : '#991B1B',
              fontSize: '0.85rem',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle size={16} />
            ) : (
              <AlertTriangle size={16} />
            )}
            {statusMessage.text}
          </div>
        )}

        {/* Modal Body with Sidebar and Form Pane */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left Navigation Sidebar */}
          <div
            style={{
              width: '240px',
              borderRight: '1px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
              padding: '1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <button
              onClick={() => setActiveSection('couple')}
              style={{
                textAlign: 'left',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: activeSection === 'couple' ? '#0F172A' : 'transparent',
                color: activeSection === 'couple' ? '#FFF' : '#334155',
                fontSize: '0.85rem',
                fontWeight: activeSection === 'couple' ? 600 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Heart size={15} /> Couple Info
            </button>

            <button
              onClick={() => setActiveSection('family')}
              style={{
                textAlign: 'left',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: activeSection === 'family' ? '#0F172A' : 'transparent',
                color: activeSection === 'family' ? '#FFF' : '#334155',
                fontSize: '0.85rem',
                fontWeight: activeSection === 'family' ? 600 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Users size={15} /> Families & Guardians
            </button>

            <button
              onClick={() => setActiveSection('wording')}
              style={{
                textAlign: 'left',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: activeSection === 'wording' ? '#0F172A' : 'transparent',
                color: activeSection === 'wording' ? '#FFF' : '#334155',
                fontSize: '0.85rem',
                fontWeight: activeSection === 'wording' ? 600 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <FileText size={15} /> Wording & Bismillah
            </button>

            <button
              onClick={() => setActiveSection('baraat')}
              style={{
                textAlign: 'left',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: activeSection === 'baraat' ? '#0F172A' : 'transparent',
                color: activeSection === 'baraat' ? '#FFF' : '#334155',
                fontSize: '0.85rem',
                fontWeight: activeSection === 'baraat' ? 600 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Calendar size={15} /> Baraat Event
            </button>

            <button
              onClick={() => setActiveSection('walima')}
              style={{
                textAlign: 'left',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: activeSection === 'walima' ? '#0F172A' : 'transparent',
                color: activeSection === 'walima' ? '#FFF' : '#334155',
                fontSize: '0.85rem',
                fontWeight: activeSection === 'walima' ? 600 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Calendar size={15} /> Reception / Walima
            </button>

            <button
              onClick={() => setActiveSection('rsvp')}
              style={{
                textAlign: 'left',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: activeSection === 'rsvp' ? '#0F172A' : 'transparent',
                color: activeSection === 'rsvp' ? '#FFF' : '#334155',
                fontSize: '0.85rem',
                fontWeight: activeSection === 'rsvp' ? 600 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Sliders size={15} /> RSVP & Personalization
            </button>

            <button
              onClick={() => setActiveSection('design')}
              style={{
                textAlign: 'left',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: activeSection === 'design' ? '#0F172A' : 'transparent',
                color: activeSection === 'design' ? '#FFF' : '#334155',
                fontSize: '0.85rem',
                fontWeight: activeSection === 'design' ? 600 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Palette size={15} /> Design & Colors
            </button>

            <div style={{ height: '1px', backgroundColor: '#E2E8F0', margin: '0.5rem 0' }} />

            <button
              onClick={() => setActiveSection('preview')}
              style={{
                textAlign: 'left',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: activeSection === 'preview' ? '#0F172A' : 'transparent',
                color: activeSection === 'preview' ? '#FFF' : '#334155',
                fontSize: '0.85rem',
                fontWeight: activeSection === 'preview' ? 600 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Eye size={15} /> Live Card Preview
            </button>

            <button
              onClick={loadHistory}
              style={{
                textAlign: 'left',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: activeSection === 'history' ? '#0F172A' : 'transparent',
                color: activeSection === 'history' ? '#FFF' : '#334155',
                fontSize: '0.85rem',
                fontWeight: activeSection === 'history' ? 600 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <History size={15} /> Audit History
            </button>
          </div>

          {/* Right Main Form Content */}
          <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#64748B' }}>
                Loading settings...
              </div>
            ) : (
              <>
                {/* SECTION: COUPLE INFORMATION */}
                {activeSection === 'couple' && (
                  <div>
                    <h3
                      style={{
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        color: '#0F172A',
                        marginBottom: '1rem',
                      }}
                    >
                      Couple Information
                    </h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Groom Full Name
                        </label>
                        <input
                          type="text"
                          value={settings.couple.groomFullName}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              couple: { ...settings.couple, groomFullName: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                            marginTop: '4px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Groom Display Name (Script Card Title)
                        </label>
                        <input
                          type="text"
                          value={settings.couple.groomDisplayName}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              couple: { ...settings.couple, groomDisplayName: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                            marginTop: '4px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Bride Full Name
                        </label>
                        <input
                          type="text"
                          value={settings.couple.brideFullName}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              couple: { ...settings.couple, brideFullName: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                            marginTop: '4px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Bride Display Name (Script Card Title)
                        </label>
                        <input
                          type="text"
                          value={settings.couple.brideDisplayName}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              couple: { ...settings.couple, brideDisplayName: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                            marginTop: '4px',
                          }}
                        />
                      </div>

                      <div style={{ gridColumn: 'span 2' }}>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Couple Combined Display Name (e.g. "Hafsha & Zeeshan")
                        </label>
                        <input
                          type="text"
                          value={settings.couple.coupleDisplayName}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              couple: { ...settings.couple, coupleDisplayName: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                            marginTop: '4px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Wedding Title
                        </label>
                        <input
                          type="text"
                          value={settings.couple.weddingTitle}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              couple: { ...settings.couple, weddingTitle: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                            marginTop: '4px',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* SECTION: FAMILIES & GUARDIANS */}
                {activeSection === 'family' && (
                  <div>
                    <h3
                      style={{
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        color: '#0F172A',
                        marginBottom: '1rem',
                      }}
                    >
                      Family & Guardian Information
                    </h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                      {/* Groom Family */}
                      <div
                        style={{
                          backgroundColor: '#F8FAFC',
                          padding: '1rem',
                          borderRadius: '8px',
                          border: '1px solid #E2E8F0',
                        }}
                      >
                        <h4
                          style={{
                            fontSize: '0.95rem',
                            fontWeight: 600,
                            color: '#0F172A',
                            marginBottom: '0.75rem',
                          }}
                        >
                          Groom's Family
                        </h4>

                        <div style={{ marginBottom: '0.75rem' }}>
                          <label
                            style={{
                              display: 'block',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              color: '#475569',
                            }}
                          >
                            Father's Name
                          </label>
                          <input
                            type="text"
                            value={settings.groomFamily.fatherName}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                groomFamily: {
                                  ...settings.groomFamily,
                                  fatherName: e.target.value,
                                },
                              })
                            }
                            style={{
                              width: '100%',
                              padding: '6px 10px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '4px',
                            }}
                          />
                        </div>

                        <div style={{ marginBottom: '0.75rem' }}>
                          <label
                            style={{
                              display: 'block',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              color: '#475569',
                            }}
                          >
                            Mother's Name
                          </label>
                          <input
                            type="text"
                            value={settings.groomFamily.motherName}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                groomFamily: {
                                  ...settings.groomFamily,
                                  motherName: e.target.value,
                                },
                              })
                            }
                            style={{
                              width: '100%',
                              padding: '6px 10px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '4px',
                            }}
                          />
                        </div>

                        <div style={{ marginBottom: '0.75rem' }}>
                          <label
                            style={{
                              display: 'block',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              color: '#475569',
                            }}
                          >
                            Guardians / Elders
                          </label>
                          <input
                            type="text"
                            value={settings.groomFamily.guardianNames || ''}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                groomFamily: {
                                  ...settings.groomFamily,
                                  guardianNames: e.target.value,
                                },
                              })
                            }
                            style={{
                              width: '100%',
                              padding: '6px 10px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '4px',
                            }}
                          />
                        </div>

                        <div>
                          <label
                            style={{
                              display: 'block',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              color: '#475569',
                            }}
                          >
                            Family Address / City
                          </label>
                          <input
                            type="text"
                            value={settings.groomFamily.familyAddress || ''}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                groomFamily: {
                                  ...settings.groomFamily,
                                  familyAddress: e.target.value,
                                },
                              })
                            }
                            style={{
                              width: '100%',
                              padding: '6px 10px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '4px',
                            }}
                          />
                        </div>
                      </div>

                      {/* Bride Family */}
                      <div
                        style={{
                          backgroundColor: '#F8FAFC',
                          padding: '1rem',
                          borderRadius: '8px',
                          border: '1px solid #E2E8F0',
                        }}
                      >
                        <h4
                          style={{
                            fontSize: '0.95rem',
                            fontWeight: 600,
                            color: '#0F172A',
                            marginBottom: '0.75rem',
                          }}
                        >
                          Bride's Family
                        </h4>

                        <div style={{ marginBottom: '0.75rem' }}>
                          <label
                            style={{
                              display: 'block',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              color: '#475569',
                            }}
                          >
                            Father's Name
                          </label>
                          <input
                            type="text"
                            value={settings.brideFamily.fatherName}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                brideFamily: {
                                  ...settings.brideFamily,
                                  fatherName: e.target.value,
                                },
                              })
                            }
                            style={{
                              width: '100%',
                              padding: '6px 10px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '4px',
                            }}
                          />
                        </div>

                        <div style={{ marginBottom: '0.75rem' }}>
                          <label
                            style={{
                              display: 'block',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              color: '#475569',
                            }}
                          >
                            Mother's Name
                          </label>
                          <input
                            type="text"
                            value={settings.brideFamily.motherName}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                brideFamily: {
                                  ...settings.brideFamily,
                                  motherName: e.target.value,
                                },
                              })
                            }
                            style={{
                              width: '100%',
                              padding: '6px 10px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '4px',
                            }}
                          />
                        </div>

                        <div style={{ marginBottom: '0.75rem' }}>
                          <label
                            style={{
                              display: 'block',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              color: '#475569',
                            }}
                          >
                            Guardians / Elders
                          </label>
                          <input
                            type="text"
                            value={settings.brideFamily.guardianNames || ''}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                brideFamily: {
                                  ...settings.brideFamily,
                                  guardianNames: e.target.value,
                                },
                              })
                            }
                            style={{
                              width: '100%',
                              padding: '6px 10px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '4px',
                            }}
                          />
                        </div>

                        <div>
                          <label
                            style={{
                              display: 'block',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              color: '#475569',
                            }}
                          >
                            Family Address / City
                          </label>
                          <input
                            type="text"
                            value={settings.brideFamily.familyAddress || ''}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                brideFamily: {
                                  ...settings.brideFamily,
                                  familyAddress: e.target.value,
                                },
                              })
                            }
                            style={{
                              width: '100%',
                              padding: '6px 10px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '4px',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* SECTION: WORDING */}
                {activeSection === 'wording' && (
                  <div>
                    <h3
                      style={{
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        color: '#0F172A',
                        marginBottom: '1rem',
                      }}
                    >
                      Invitation Wording & Religious Motifs
                    </h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Opening Arabic Text (Optional)
                        </label>
                        <input
                          type="text"
                          dir="rtl"
                          value={settings.wording.bismillahArabic}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              wording: { ...settings.wording, bismillahArabic: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                            fontSize: '1.2rem',
                            fontFamily: "'Noto Naskh Arabic', 'Amiri', serif",
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          English Opening Translation
                        </label>
                        <input
                          type="text"
                          value={settings.wording.bismillahEnglish}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              wording: { ...settings.wording, bismillahEnglish: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Family Invitation Formal Paragraph
                        </label>
                        <textarea
                          rows={3}
                          value={settings.wording.familyInvitationParagraph}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              wording: {
                                ...settings.wording,
                                familyInvitationParagraph: e.target.value,
                              },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Quranic Verse / Islamic Blessing Reference
                        </label>
                        <input
                          type="text"
                          value={settings.wording.quranicVerse || ''}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              wording: { ...settings.wording, quranicVerse: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Closing Prayer / Du'a
                        </label>
                        <textarea
                          rows={2}
                          value={settings.wording.closingPrayer}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              wording: { ...settings.wording, closingPrayer: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* SECTION: BARAAT EVENT */}
                {activeSection === 'baraat' && (
                  <div>
                    <h3
                      style={{
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        color: '#0F172A',
                        marginBottom: '1rem',
                      }}
                    >
                      Baraat Event Details
                    </h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Event Title
                        </label>
                        <input
                          type="text"
                          value={settings.baraat.eventTitle}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              baraat: { ...settings.baraat, eventTitle: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Event Date (YYYY-MM-DD)
                        </label>
                        <input
                          type="date"
                          value={settings.baraat.eventDate}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              baraat: { ...settings.baraat, eventDate: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Day of the Week (e.g. Thursday)
                        </label>
                        <input
                          type="text"
                          value={settings.baraat.eventDay}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              baraat: { ...settings.baraat, eventDay: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Arrival / Reception Time
                        </label>
                        <input
                          type="text"
                          value={settings.baraat.time}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              baraat: { ...settings.baraat, time: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div style={{ gridColumn: 'span 2' }}>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Venue / Banquet Hall Name
                        </label>
                        <input
                          type="text"
                          value={settings.baraat.hallName}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              baraat: { ...settings.baraat, hallName: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div style={{ gridColumn: 'span 2' }}>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Complete Street Address
                        </label>
                        <input
                          type="text"
                          value={settings.baraat.address}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              baraat: { ...settings.baraat, address: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          City, State & PIN Code
                        </label>
                        <input
                          type="text"
                          value={settings.baraat.cityStatePin}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              baraat: { ...settings.baraat, cityStatePin: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Google Maps URL (Directions)
                        </label>
                        <input
                          type="url"
                          value={settings.baraat.googleMapsUrl}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              baraat: { ...settings.baraat, googleMapsUrl: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* SECTION: RECEPTION / WALIMA EVENT */}
                {activeSection === 'walima' && (
                  <div>
                    <h3
                      style={{
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        color: '#0F172A',
                        marginBottom: '1rem',
                      }}
                    >
                      Reception / Walima Event Details
                    </h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Preferred Public Display Label
                        </label>
                        <select
                          value={settings.walima.displayLabel}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              walima: { ...settings.walima, displayLabel: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        >
                          <option value="Reception (Walima)">Reception (Walima)</option>
                          <option value="Walima">Walima</option>
                          <option value="Reception">Reception</option>
                          <option value="Dawat-e-Walima">Dawat-e-Walima</option>
                        </select>
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Event Title
                        </label>
                        <input
                          type="text"
                          value={settings.walima.eventTitle}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              walima: { ...settings.walima, eventTitle: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Event Date (YYYY-MM-DD)
                        </label>
                        <input
                          type="date"
                          value={settings.walima.eventDate}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              walima: { ...settings.walima, eventDate: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Day of the Week (e.g. Saturday)
                        </label>
                        <input
                          type="text"
                          value={settings.walima.eventDay}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              walima: { ...settings.walima, eventDay: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Reception Time
                        </label>
                        <input
                          type="text"
                          value={settings.walima.time}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              walima: { ...settings.walima, time: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div style={{ gridColumn: 'span 2' }}>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Venue / Banquet Hall Name
                        </label>
                        <input
                          type="text"
                          value={settings.walima.hallName}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              walima: { ...settings.walima, hallName: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div style={{ gridColumn: 'span 2' }}>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Complete Street Address
                        </label>
                        <input
                          type="text"
                          value={settings.walima.address}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              walima: { ...settings.walima, address: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          City, State & PIN Code
                        </label>
                        <input
                          type="text"
                          value={settings.walima.cityStatePin}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              walima: { ...settings.walima, cityStatePin: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Google Maps URL
                        </label>
                        <input
                          type="url"
                          value={settings.walima.googleMapsUrl}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              walima: { ...settings.walima, googleMapsUrl: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* SECTION: RSVP & PERSONALIZATION */}
                {activeSection === 'rsvp' && (
                  <div>
                    <h3
                      style={{
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        color: '#0F172A',
                        marginBottom: '1rem',
                      }}
                    >
                      RSVP Contacts & Personalization Rules
                    </h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Personalized Greeting Style
                        </label>
                        <select
                          value={settings.rsvp.greetingStyle}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              rsvp: {
                                ...settings.rsvp,
                                greetingStyle: e.target.value as
                                  'formal_family' | 'formal_individual' | 'cordial',
                              },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        >
                          <option value="formal_family">
                            Formal with Family ("Mr. [Guest Name] & Family")
                          </option>
                          <option value="formal_individual">
                            Formal Individual ("Mr. [Guest Name]")
                          </option>
                          <option value="cordial">Cordial Name Only ("[Guest Name]")</option>
                        </select>
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          RSVP Visibility
                        </label>
                        <select
                          value={settings.rsvp.visibility}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              rsvp: {
                                ...settings.rsvp,
                                visibility: e.target.value as 'public' | 'hidden',
                              },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        >
                          <option value="public">Public (Visible on Guest Web & Card)</option>
                          <option value="hidden">Hidden</option>
                        </select>
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Groom Contact Name
                        </label>
                        <input
                          type="text"
                          value={settings.rsvp.groomContactName}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              rsvp: { ...settings.rsvp, groomContactName: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Groom Contact Phone (Supports Masking)
                        </label>
                        <input
                          type="text"
                          value={settings.rsvp.groomContactPhone}
                          placeholder="+91 ** **** ****"
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              rsvp: { ...settings.rsvp, groomContactPhone: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Bride Contact Name
                        </label>
                        <input
                          type="text"
                          value={settings.rsvp.brideContactName}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              rsvp: { ...settings.rsvp, brideContactName: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Bride Contact Phone (Supports Masking)
                        </label>
                        <input
                          type="text"
                          value={settings.rsvp.brideContactPhone}
                          placeholder="+91 ** **** ****"
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              rsvp: { ...settings.rsvp, brideContactPhone: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                          }}
                        />
                      </div>

                      <div style={{ gridColumn: '1 / -1' }}>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Groom Family R.S.V.P. Names
                        </label>
                        <textarea
                          rows={2}
                          value={settings.rsvp.groomRsvpNames || ''}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              rsvp: { ...settings.rsvp, groomRsvpNames: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                            marginTop: '4px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Groom R.S.V.P. Footer Line
                        </label>
                        <input
                          type="text"
                          value={settings.rsvp.groomRsvpFooter || ''}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              rsvp: { ...settings.rsvp, groomRsvpFooter: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                            marginTop: '4px',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >
                          Bride Family R.S.V.P. Names
                        </label>
                        <input
                          type="text"
                          value={settings.rsvp.brideRsvpNames || ''}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              rsvp: { ...settings.rsvp, brideRsvpNames: e.target.value },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                            marginTop: '4px',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* SECTION: DESIGN & THEME */}
                {activeSection === 'design' && (
                  <div>
                    <h3
                      style={{
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        color: '#0F172A',
                        marginBottom: '0.25rem',
                      }}
                    >
                      Design & Theme Preferences
                    </h3>
                    <p style={{ color: '#64748B', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                      Configure the royal Islamic wedding aesthetic colors and ornamental motif
                      variant.
                    </p>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: '1rem',
                      }}
                    >
                      {/* Primary Color */}
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                            marginBottom: '4px',
                          }}
                        >
                          Primary Color (Antique Gold / Calligraphy)
                        </label>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <input
                            type="color"
                            value={settings.design.primaryColor || '#C5A059'}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                design: { ...settings.design, primaryColor: e.target.value },
                              })
                            }
                            style={{
                              width: '42px',
                              height: '38px',
                              padding: 2,
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                              cursor: 'pointer',
                            }}
                          />
                          <input
                            type="text"
                            value={settings.design.primaryColor || '#C5A059'}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                design: { ...settings.design, primaryColor: e.target.value },
                              })
                            }
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '6px',
                              fontFamily: 'monospace',
                            }}
                          />
                        </div>
                      </div>

                      {/* Secondary Color */}
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                            marginBottom: '4px',
                          }}
                        >
                          Secondary Color (Sage / Olive Botanical)
                        </label>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <input
                            type="color"
                            value={settings.design.secondaryColor || '#5A6B56'}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                design: { ...settings.design, secondaryColor: e.target.value },
                              })
                            }
                            style={{
                              width: '42px',
                              height: '38px',
                              padding: 2,
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                              cursor: 'pointer',
                            }}
                          />
                          <input
                            type="text"
                            value={settings.design.secondaryColor || '#5A6B56'}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                design: { ...settings.design, secondaryColor: e.target.value },
                              })
                            }
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '6px',
                              fontFamily: 'monospace',
                            }}
                          />
                        </div>
                      </div>

                      {/* Background Color */}
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                            marginBottom: '4px',
                          }}
                        >
                          Background Color (Parchment / Ivory)
                        </label>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <input
                            type="color"
                            value={settings.design.backgroundColor || '#FAF7F2'}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                design: { ...settings.design, backgroundColor: e.target.value },
                              })
                            }
                            style={{
                              width: '42px',
                              height: '38px',
                              padding: 2,
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                              cursor: 'pointer',
                            }}
                          />
                          <input
                            type="text"
                            value={settings.design.backgroundColor || '#FAF7F2'}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                design: { ...settings.design, backgroundColor: e.target.value },
                              })
                            }
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '6px',
                              fontFamily: 'monospace',
                            }}
                          />
                        </div>
                      </div>

                      {/* Text Color */}
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                            marginBottom: '4px',
                          }}
                        >
                          Text Color (Deep Espresso)
                        </label>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <input
                            type="color"
                            value={settings.design.textColor || '#2C221E'}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                design: { ...settings.design, textColor: e.target.value },
                              })
                            }
                            style={{
                              width: '42px',
                              height: '38px',
                              padding: 2,
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                              cursor: 'pointer',
                            }}
                          />
                          <input
                            type="text"
                            value={settings.design.textColor || '#2C221E'}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                design: { ...settings.design, textColor: e.target.value },
                              })
                            }
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '6px',
                              fontFamily: 'monospace',
                            }}
                          />
                        </div>
                      </div>

                      {/* Accent Color */}
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                            marginBottom: '4px',
                          }}
                        >
                          Floral Accent Color (Muted Peach)
                        </label>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <input
                            type="color"
                            value={settings.design.accentColor || '#E8C5B0'}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                design: { ...settings.design, accentColor: e.target.value },
                              })
                            }
                            style={{
                              width: '42px',
                              height: '38px',
                              padding: 2,
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                              cursor: 'pointer',
                            }}
                          />
                          <input
                            type="text"
                            value={settings.design.accentColor || '#E8C5B0'}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                design: { ...settings.design, accentColor: e.target.value },
                              })
                            }
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '6px',
                              fontFamily: 'monospace',
                            }}
                          />
                        </div>
                      </div>

                      {/* Motif Variant */}
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#475569',
                            marginBottom: '4px',
                          }}
                        >
                          Motif & Frame Variant
                        </label>
                        <select
                          value={settings.design.motifVariant || 'classic_arched'}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              design: {
                                ...settings.design,
                                motifVariant: e.target.value as
                                  'classic_arched' | 'floral_deluxe' | 'minimal_royal',
                              },
                            })
                          }
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                            backgroundColor: '#FFF',
                          }}
                        >
                          <option value="classic_arched">
                            Classic Arched (Physical Card Reference)
                          </option>
                          <option value="floral_deluxe">
                            Floral Deluxe (Botanical Vine Garland)
                          </option>
                          <option value="minimal_royal">
                            Minimal Royal (Antique Gold Lineage)
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* SECTION: LIVE MULTI-VIEW PREVIEW */}
                {activeSection === 'preview' && (
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '1rem',
                        flexWrap: 'wrap',
                        gap: '8px',
                      }}
                    >
                      <h3
                        style={{
                          fontSize: '1.1rem',
                          fontWeight: 700,
                          color: '#0F172A',
                          margin: 0,
                        }}
                      >
                        Live Settings Preview
                      </h3>

                      {/* 4-Way Preview Switcher */}
                      <div
                        style={{
                          display: 'flex',
                          backgroundColor: '#F1F5F9',
                          borderRadius: '8px',
                          padding: '3px',
                          gap: '2px',
                        }}
                      >
                        <button
                          onClick={() => setPreviewTab('website')}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: previewTab === 'website' ? '#FFF' : 'transparent',
                            color: previewTab === 'website' ? '#0F172A' : '#64748B',
                            fontWeight: previewTab === 'website' ? 600 : 500,
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            boxShadow:
                              previewTab === 'website' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                          }}
                        >
                          Guest Website
                        </button>
                        <button
                          onClick={() => setPreviewTab('baraat')}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: previewTab === 'baraat' ? '#FFF' : 'transparent',
                            color: previewTab === 'baraat' ? '#0F172A' : '#64748B',
                            fontWeight: previewTab === 'baraat' ? 600 : 500,
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            boxShadow:
                              previewTab === 'baraat' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                          }}
                        >
                          Baraat Card
                        </button>
                        <button
                          onClick={() => setPreviewTab('walima')}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: previewTab === 'walima' ? '#FFF' : 'transparent',
                            color: previewTab === 'walima' ? '#0F172A' : '#64748B',
                            fontWeight: previewTab === 'walima' ? 600 : 500,
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            boxShadow:
                              previewTab === 'walima' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                          }}
                        >
                          Reception Card
                        </button>
                        <button
                          onClick={() => setPreviewTab('pdf')}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: previewTab === 'pdf' ? '#FFF' : 'transparent',
                            color: previewTab === 'pdf' ? '#0F172A' : '#64748B',
                            fontWeight: previewTab === 'pdf' ? 600 : 500,
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            boxShadow: previewTab === 'pdf' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                          }}
                        >
                          Downloadable PDF
                        </button>
                      </div>
                    </div>

                    {/* PREVIEW VIEW 1: GUEST WEBSITE INTERACTIVE */}
                    {previewTab === 'website' && (
                      <div
                        style={{
                          backgroundColor: settings.design.backgroundColor || '#FAF7F2',
                          borderRadius: '16px',
                          padding: '1.25rem',
                          border: '1px solid #EAE0D0',
                          maxWidth: '520px',
                          margin: '0 auto',
                        }}
                      >
                        {/* Booklet Tabs */}
                        <div
                          style={{
                            display: 'flex',
                            gap: '6px',
                            marginBottom: '1rem',
                            backgroundColor: '#FAF5ED',
                            padding: '4px',
                            borderRadius: '24px',
                            border: '1px solid rgba(197, 160, 89, 0.3)',
                          }}
                        >
                          <button
                            onClick={() => setWebPreviewStep('card')}
                            style={{
                              flex: 1,
                              padding: '6px',
                              borderRadius: '18px',
                              border: 'none',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              backgroundColor:
                                webPreviewStep === 'card'
                                  ? settings.design.primaryColor
                                  : 'transparent',
                              color: webPreviewStep === 'card' ? '#FFF' : '#5A4B3A',
                              cursor: 'pointer',
                            }}
                          >
                            Card
                          </button>
                          <button
                            onClick={() => setWebPreviewStep('programme')}
                            style={{
                              flex: 1,
                              padding: '6px',
                              borderRadius: '18px',
                              border: 'none',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              backgroundColor:
                                webPreviewStep === 'programme'
                                  ? settings.design.primaryColor
                                  : 'transparent',
                              color: webPreviewStep === 'programme' ? '#FFF' : '#5A4B3A',
                              cursor: 'pointer',
                            }}
                          >
                            Programme & Venue
                          </button>
                          <button
                            onClick={() => setWebPreviewStep('rsvp')}
                            style={{
                              flex: 1,
                              padding: '6px',
                              borderRadius: '18px',
                              border: 'none',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              backgroundColor:
                                webPreviewStep === 'rsvp'
                                  ? settings.design.primaryColor
                                  : 'transparent',
                              color: webPreviewStep === 'rsvp' ? '#FFF' : '#5A4B3A',
                              cursor: 'pointer',
                            }}
                          >
                            RSVP
                          </button>
                        </div>

                        {/* Card Interior */}
                        <div
                          style={{
                            backgroundColor: '#FFFDFB',
                            borderRadius: '160px 160px 12px 12px',
                            border: `2px solid ${settings.design.primaryColor || '#C5A059'}`,
                            padding: '1.75rem 1.25rem 1.5rem',
                            textAlign: 'center',
                          }}
                        >
                          {webPreviewStep === 'card' && (
                            <div>
                              {settings.wording.bismillahArabic ? (
                                <div
                                  style={{
                                    fontSize: '1.4rem',
                                    fontFamily: "'Noto Naskh Arabic', 'Amiri', serif",
                                    color: settings.design.primaryColor,
                                    marginBottom: '4px',
                                    direction: 'rtl',
                                  }}
                                >
                                  {settings.wording.bismillahArabic}
                                </div>
                              ) : null}
                              <div
                                style={{
                                  fontSize: '0.75rem',
                                  fontStyle: 'italic',
                                  color: '#7A6B5D',
                                  marginBottom: '8px',
                                }}
                              >
                                {settings.wording.bismillahEnglish}
                              </div>
                              <div
                                style={{
                                  display: 'inline-block',
                                  backgroundColor: 'rgba(89, 27, 38, 0.08)',
                                  color: '#591B26',
                                  padding: '3px 12px',
                                  borderRadius: '12px',
                                  fontSize: '0.75rem',
                                  fontWeight: 600,
                                  textTransform: 'uppercase',
                                  marginBottom: '6px',
                                }}
                              >
                                {settings.baraat.eventTitle}
                              </div>
                              <div
                                style={{ fontSize: '0.85rem', color: '#2C221E', fontWeight: 600 }}
                              >
                                {settings.groomFamily.fatherName} &{' '}
                                {settings.groomFamily.motherName}
                              </div>
                              <div
                                style={{
                                  margin: '8px 0',
                                  padding: '6px',
                                  backgroundColor: '#FAF5ED',
                                  borderRadius: '8px',
                                  border: '1px solid #EAE0D0',
                                }}
                              >
                                <div
                                  style={{
                                    fontSize: '0.65rem',
                                    color: '#8C6D33',
                                    textTransform: 'uppercase',
                                    fontWeight: 600,
                                  }}
                                >
                                  Honored Guest
                                </div>
                                <div
                                  style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1A1816' }}
                                >
                                  Dear MD Faizan
                                </div>
                              </div>
                              <div
                                style={{
                                  fontSize: '1.8rem',
                                  fontStyle: 'italic',
                                  color: settings.design.primaryColor,
                                  fontWeight: 700,
                                  margin: '4px 0',
                                }}
                              >
                                {settings.couple.brideDisplayName} weds{' '}
                                {settings.couple.groomDisplayName}
                              </div>
                            </div>
                          )}

                          {webPreviewStep === 'programme' && (
                            <div>
                              <div
                                style={{
                                  fontSize: '0.75rem',
                                  color: '#8C6D33',
                                  textTransform: 'uppercase',
                                  fontWeight: 600,
                                  marginBottom: '6px',
                                }}
                              >
                                Venue & Timings
                              </div>
                              <h4 style={{ fontSize: '1.2rem', color: '#1A1816', margin: '4px 0' }}>
                                {settings.baraat.hallName}
                              </h4>
                              <p
                                style={{
                                  fontSize: '0.8rem',
                                  color: '#554A42',
                                  marginBottom: '8px',
                                }}
                              >
                                {settings.baraat.address}, {settings.baraat.cityStatePin}
                              </p>
                              <div
                                style={{
                                  fontSize: '0.8rem',
                                  color: settings.design.primaryColor,
                                  fontWeight: 600,
                                }}
                              >
                                {settings.baraat.eventDay}, {settings.baraat.eventDate} •{' '}
                                {settings.baraat.time}
                              </div>
                            </div>
                          )}

                          {webPreviewStep === 'rsvp' && (
                            <div>
                              <div
                                style={{
                                  fontSize: '0.75rem',
                                  color: '#8C6D33',
                                  textTransform: 'uppercase',
                                  fontWeight: 600,
                                  marginBottom: '6px',
                                }}
                              >
                                R.S.V.P. & Warm Blessings
                              </div>
                              <div
                                style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1A1816' }}
                              >
                                {settings.rsvp.groomContactName}: {settings.rsvp.groomContactPhone}
                              </div>
                              <div
                                style={{
                                  fontSize: '0.9rem',
                                  fontWeight: 600,
                                  color: '#1A1816',
                                  marginTop: '4px',
                                }}
                              >
                                {settings.rsvp.brideContactName}: {settings.rsvp.brideContactPhone}
                              </div>
                              <div
                                style={{
                                  fontSize: '1.2rem',
                                  fontStyle: 'italic',
                                  color: settings.design.primaryColor,
                                  marginTop: '12px',
                                }}
                              >
                                Warm Blessings & Wishes
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* PREVIEW VIEW 2: BARAAT CARD */}
                    {previewTab === 'baraat' && (
                      <div
                        style={{
                          padding: '1.5rem',
                          backgroundColor: settings.design.backgroundColor || '#FAF7F2',
                          borderRadius: '12px',
                          border: '1px solid #EAE0D0',
                          textAlign: 'center',
                          maxWidth: '500px',
                          margin: '0 auto',
                        }}
                      >
                        {settings.wording.bismillahArabic ? (
                          <div
                            style={{
                              fontSize: '1.4rem',
                              fontFamily: "'Noto Naskh Arabic', 'Amiri', serif",
                              color: settings.design.primaryColor,
                              marginBottom: '4px',
                              direction: 'rtl',
                            }}
                          >
                            {settings.wording.bismillahArabic}
                          </div>
                        ) : null}
                        <div
                          style={{
                            fontSize: '0.8rem',
                            fontStyle: 'italic',
                            color: '#7A6B5D',
                            marginBottom: '8px',
                          }}
                        >
                          {settings.wording.bismillahEnglish}
                        </div>
                        <div
                          style={{
                            display: 'inline-block',
                            backgroundColor: 'rgba(89, 27, 38, 0.08)',
                            color: '#591B26',
                            padding: '3px 12px',
                            borderRadius: '12px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            marginBottom: '8px',
                          }}
                        >
                          {settings.baraat.eventTitle}
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#554A42', margin: '4px 0' }}>
                          {settings.groomFamily.fatherName} & {settings.groomFamily.motherName}
                        </div>
                        <div
                          style={{
                            margin: '12px 0',
                            padding: '8px',
                            backgroundColor: '#FFF',
                            borderRadius: '8px',
                            border: '1px solid #EAE0D0',
                          }}
                        >
                          <div
                            style={{
                              fontSize: '0.7rem',
                              color: '#8C6D33',
                              textTransform: 'uppercase',
                            }}
                          >
                            Honored Guest Preview
                          </div>
                          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1A1816' }}>
                            Mr. MD Faizan & Family
                          </div>
                        </div>
                        <div
                          style={{
                            fontSize: '1.8rem',
                            fontStyle: 'italic',
                            color: settings.design.primaryColor,
                            margin: '8px 0',
                            fontWeight: 700,
                          }}
                        >
                          {settings.couple.coupleDisplayName}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#554A42', marginTop: '8px' }}>
                          <strong>{settings.baraat.eventDay}</strong>, {settings.baraat.eventDate}{' '}
                          &bull; {settings.baraat.time}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#554A42', marginTop: '4px' }}>
                          {settings.baraat.hallName}, {settings.baraat.cityStatePin}
                        </div>
                      </div>
                    )}

                    {/* PREVIEW VIEW 3: RECEPTION / WALIMA CARD */}
                    {previewTab === 'walima' && (
                      <div
                        style={{
                          padding: '1.5rem',
                          backgroundColor: settings.design.backgroundColor || '#FAF7F2',
                          borderRadius: '12px',
                          border: '1px solid #EAE0D0',
                          textAlign: 'center',
                          maxWidth: '500px',
                          margin: '0 auto',
                        }}
                      >
                        {settings.wording.bismillahArabic ? (
                          <div
                            style={{
                              fontSize: '1.4rem',
                              fontFamily: "'Noto Naskh Arabic', 'Amiri', serif",
                              color: settings.design.primaryColor,
                              marginBottom: '4px',
                              direction: 'rtl',
                            }}
                          >
                            {settings.wording.bismillahArabic}
                          </div>
                        ) : null}
                        <div
                          style={{
                            fontSize: '0.8rem',
                            fontStyle: 'italic',
                            color: '#7A6B5D',
                            marginBottom: '8px',
                          }}
                        >
                          {settings.wording.bismillahEnglish}
                        </div>
                        <div
                          style={{
                            display: 'inline-block',
                            backgroundColor: 'rgba(28, 59, 43, 0.08)',
                            color: '#1C3B2B',
                            padding: '3px 12px',
                            borderRadius: '12px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            marginBottom: '8px',
                          }}
                        >
                          {settings.walima.displayLabel || settings.walima.eventTitle}
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#554A42', margin: '4px 0' }}>
                          {settings.brideFamily.fatherName} & {settings.brideFamily.motherName}
                        </div>
                        <div
                          style={{
                            margin: '12px 0',
                            padding: '8px',
                            backgroundColor: '#FFF',
                            borderRadius: '8px',
                            border: '1px solid #EAE0D0',
                          }}
                        >
                          <div
                            style={{
                              fontSize: '0.7rem',
                              color: '#8C6D33',
                              textTransform: 'uppercase',
                            }}
                          >
                            Honored Guest Preview
                          </div>
                          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1A1816' }}>
                            Mr. MD Faizan & Family
                          </div>
                        </div>
                        <div
                          style={{
                            fontSize: '1.8rem',
                            fontStyle: 'italic',
                            color: settings.design.primaryColor,
                            margin: '8px 0',
                            fontWeight: 700,
                          }}
                        >
                          {settings.couple.coupleDisplayName}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#554A42', marginTop: '8px' }}>
                          <strong>{settings.walima.eventDay}</strong>, {settings.walima.eventDate}{' '}
                          &bull; {settings.walima.time}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#554A42', marginTop: '4px' }}>
                          {settings.walima.hallName}, {settings.walima.cityStatePin}
                        </div>
                      </div>
                    )}

                    {/* PREVIEW VIEW 4: DOWNLOADABLE PDF CARD */}
                    {previewTab === 'pdf' && (
                      <div
                        style={{
                          padding: '1.5rem',
                          backgroundColor: '#FFF',
                          borderRadius: '12px',
                          border: '2px solid #C5A059',
                          textAlign: 'center',
                          maxWidth: '460px',
                          margin: '0 auto',
                          boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '0.75rem',
                            color: '#8C6D33',
                            fontWeight: 600,
                            letterSpacing: '1px',
                            textTransform: 'uppercase',
                          }}
                        >
                          Print-Ready PDF Specification
                        </div>
                        <p style={{ fontSize: '0.85rem', color: '#64748B', margin: '4px 0 1rem' }}>
                          Native PDF-1.4 binary stream • 300 DPI high resolution • Double gold
                          border • Arabic Naskh Calligraphy
                        </p>
                        <div
                          style={{
                            border: '1px solid #EAE0D0',
                            borderRadius: '8px',
                            backgroundColor: '#FAF7F2',
                            padding: '1rem',
                            marginBottom: '1rem',
                          }}
                        >
                          <div
                            style={{
                              color: settings.design.primaryColor,
                              fontWeight: 700,
                              fontSize: '1.2rem',
                              marginBottom: '4px',
                            }}
                          >
                            {settings.couple.coupleDisplayName}
                          </div>
                          <div style={{ fontSize: '0.85rem', color: '#1A1816', fontWeight: 600 }}>
                            Keepsake Invitation for Mr. MD Faizan & Family
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#554A42', marginTop: '4px' }}>
                            {settings.baraat.eventTitle} • {settings.baraat.eventDate} •{' '}
                            {settings.baraat.hallName}
                          </div>
                        </div>
                        <div
                          style={{
                            fontSize: '0.8rem',
                            color: '#166534',
                            backgroundColor: '#DCFCE7',
                            padding: '6px',
                            borderRadius: '6px',
                          }}
                        >
                          ✓ PDF engine validated with zero external commercial dependencies
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* SECTION: AUDIT HISTORY */}
                {activeSection === 'history' && (
                  <div>
                    <h3
                      style={{
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        color: '#0F172A',
                        marginBottom: '1rem',
                      }}
                    >
                      Settings Audit History
                    </h3>
                    {historyList.length === 0 ? (
                      <p style={{ color: '#64748B', fontSize: '0.9rem' }}>
                        No previous revisions found.
                      </p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {historyList.map((h) => (
                          <div
                            key={h.id}
                            style={{
                              padding: '10px 14px',
                              backgroundColor: '#F8FAFC',
                              border: '1px solid #E2E8F0',
                              borderRadius: '8px',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <div>
                              <strong style={{ color: '#0F172A' }}>Version {h.version}</strong>
                              <span
                                style={{ fontSize: '0.8rem', color: '#64748B', marginLeft: '8px' }}
                              >
                                by {h.changedBy} on {new Date(h.createdAt).toLocaleString()}
                              </span>
                              <div
                                style={{ fontSize: '0.8rem', color: '#475569', marginTop: '2px' }}
                              >
                                Couple: {h.settings.couple.coupleDisplayName} &bull; Baraat:{' '}
                                {h.settings.baraat.hallName}
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                setSettings(h.settings);
                                setActiveSection('couple');
                                setStatusMessage({
                                  type: 'success',
                                  text: `Loaded settings from Version ${h.version}. Click "Save & Publish" to activate.`,
                                });
                              }}
                              style={{
                                padding: '4px 10px',
                                backgroundColor: '#FFF',
                                border: '1px solid #CBD5E1',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                cursor: 'pointer',
                              }}
                            >
                              Restore
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Modal Footer with Actions */}
        <div
          style={{
            padding: '1rem 1.75rem',
            borderTop: '1px solid #E2E8F0',
            backgroundColor: '#F8FAFC',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <button
            onClick={handleReset}
            disabled={saving}
            style={{
              padding: '8px 14px',
              backgroundColor: '#FFF',
              border: '1px solid #CBD5E1',
              color: '#DC2626',
              borderRadius: '6px',
              fontSize: '0.85rem',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <RotateCcw size={15} /> Reset to Official Defaults
          </button>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={onClose}
              style={{
                padding: '8px 16px',
                backgroundColor: '#FFF',
                border: '1px solid #CBD5E1',
                color: '#475569',
                borderRadius: '6px',
                fontSize: '0.85rem',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>

            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                padding: '8px 20px',
                backgroundColor: '#0F172A',
                border: 'none',
                color: '#FFF',
                borderRadius: '6px',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: saving ? 'wait' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 2px 6px rgba(15, 23, 42, 0.2)',
              }}
            >
              <Save size={16} />
              {saving ? 'Publishing...' : 'Save & Publish Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
