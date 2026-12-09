import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Share,
  Alert,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { EventType } from '@wedding/contracts';
import { buildShareMessage } from '@wedding/shared';
import {
  getDeviceCredentials,
  saveDeviceCredentials,
  clearDeviceCredentials,
  getServerUrl,
  saveServerUrl,
  DeviceCredentials,
} from './services/storage';
import {
  pairDevice,
  recordShareSheetOpened,
  MobileApiError,
  fetchPublicWeddingSettings,
} from './services/api';
import { createLocalDraft, syncOutboxItem, OutboxItem, getOutboxItems } from './services/outbox';

export default function App() {
  const [credentials, setCredentials] = useState<DeviceCredentials | null>(null);
  const [serverUrl, setServerUrlState] = useState<string>(
    process.env.EXPO_PUBLIC_API_URL || 'https://wedding.bot-keep.xyz',
  );
  const [initialLoading, setInitialLoading] = useState(true);
  const [weddingTitle, setWeddingTitle] = useState('Zeeshan & Hafsha');
  const [walimaDisplayLabel, setWalimaDisplayLabel] = useState('Walima');

  // Pairing State
  const [pairingCode, setPairingCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [deviceName, setDeviceName] = useState("Parent's Phone");
  const [pairingLoading, setPairingLoading] = useState(false);
  const [customServerUrl, setCustomServerUrl] = useState('');
  const [showAdvancedUrl, setShowAdvancedUrl] = useState(false);

  // Invitation Form State
  const [guestName, setGuestName] = useState('');
  const [eventType, setEventType] = useState<EventType>('baraat');
  const [actionLoading, setActionLoading] = useState(false);
  const [activeItem, setActiveItem] = useState<OutboxItem | null>(null);
  const [copied, setCopied] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<{
    id?: string;
    token?: string;
    guestName?: string;
    eventType?: string;
    message?: string;
  } | null>(null);

  // Initialize storage & dynamic settings
  useEffect(() => {
    async function init() {
      try {
        const [creds, url] = await Promise.all([getDeviceCredentials(), getServerUrl()]);
        setCredentials(creds);
        setServerUrlState(url);
        setCustomServerUrl(url);

        fetchPublicWeddingSettings(url).then((s) => {
          if (s) {
            if (s.couple?.coupleDisplayName) setWeddingTitle(s.couple.coupleDisplayName);
            if (s.walima?.displayLabel) setWalimaDisplayLabel(s.walima.displayLabel);
          }
        });
      } finally {
        setInitialLoading(false);
      }
    }
    init();
  }, []);

  // Handle Pairing
  const handlePairDevice = async () => {
    const code = pairingCode.trim();
    if (code.length < 4) {
      Alert.alert(
        'Enter Password',
        'Please enter the app password (at least 4 characters). Check the Admin Dashboard under Mobile Devices.',
      );
      return;
    }

    setPairingLoading(true);
    try {
      const targetUrl = (customServerUrl.trim() || serverUrl).replace(/\/+$/, '');
      const res = await pairDevice(targetUrl, {
        password: code,
        deviceName: deviceName.trim() || "Parent's Phone",
      });

      const newCreds: DeviceCredentials = {
        deviceId: res.deviceId,
        deviceToken: res.deviceToken,
        deviceName: res.deviceName,
      };

      await Promise.all([saveDeviceCredentials(newCreds), saveServerUrl(targetUrl)]);
      setCredentials(newCreds);
      setServerUrlState(targetUrl);
      Alert.alert('Device Paired!', `Phone is now registered as "${res.deviceName}".`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Pairing failed';
      Alert.alert('Pairing Error', msg);
    } finally {
      setPairingLoading(false);
    }
  };

  const handleUnpair = () => {
    Alert.alert(
      'Unpair Device',
      'Are you sure you want to remove this phone registration? You will need a new pairing code to reconnect.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unpair',
          style: 'destructive',
          onPress: async () => {
            await clearDeviceCredentials();
            setCredentials(null);
            setActiveItem(null);
          },
        },
      ],
    );
  };

  // Create & Sync Invitation
  const handleCreateInvitation = async (forceAllowDuplicate = false) => {
    const trimmed = guestName.trim();
    if (trimmed.length === 1) {
      Alert.alert('Enter Guest Name', 'Guest name must be at least 2 characters, or leave blank for Honored Guest.');
      return;
    }
    const effectiveGuestName = trimmed || 'Honored Guest';

    if (!credentials) {
      Alert.alert('Device Not Paired', 'Please pair this device before creating invitations.');
      return;
    }

    setActionLoading(true);
    setCopied(false);
    setDuplicateWarning(null);

    // 1. Create offline draft first (Outbox strategy)
    const draft = createLocalDraft(effectiveGuestName, eventType, 1);
    setActiveItem(draft);

    // 2. Attempt immediate synchronization with server
    try {
      const synced = await syncOutboxItem(
        draft.localId,
        serverUrl,
        credentials.deviceToken,
        forceAllowDuplicate,
      );
      setActiveItem({ ...synced });
    } catch (err: unknown) {
      if (err instanceof MobileApiError && err.code === 'DUPLICATE_INVITATION') {
        setDuplicateWarning(
          err.details as {
            id?: string;
            token?: string;
            guestName?: string;
            eventType?: string;
            message?: string;
          },
        );
      }
      // Re-read draft from outbox to update status
      const updated = getOutboxItems().find((i) => i.localId === draft.localId);
      if (updated) {
        setActiveItem({ ...updated });
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Retry Syncing an Outbox Item
  const handleRetrySync = async () => {
    if (!activeItem || !credentials) return;
    setActionLoading(true);
    try {
      const synced = await syncOutboxItem(
        activeItem.localId,
        serverUrl,
        credentials.deviceToken,
        true,
      );
      setActiveItem({ ...synced });
      setDuplicateWarning(null);
    } catch (err: unknown) {
      const updated = getOutboxItems().find((i) => i.localId === activeItem.localId);
      if (updated) setActiveItem({ ...updated });
    } finally {
      setActionLoading(false);
    }
  };

  // Open Native Android Share Sheet
  const handleShare = async () => {
    if (!activeItem?.syncedUrl || !credentials) return;

    try {
      const message = buildShareMessage(
        activeItem.guestName,
        activeItem.eventType,
        activeItem.syncedUrl,
      );

      // Log share sheet invocation to server audit trail in background
      if (activeItem.syncedInvitation) {
        recordShareSheetOpened(
          serverUrl,
          credentials.deviceToken,
          activeItem.syncedInvitation.id,
        ).catch(() => {});
      }

      const eventLabel =
        activeItem.eventType === 'baraat'
          ? 'Baraat'
          : activeItem.eventType === 'walima'
            ? 'Walima'
            : 'Baraat & Walima';
      await Share.share({
        message,
        title: `Wedding Invitation - ${eventLabel}`,
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Could not open share sheet';
      Alert.alert('Share error', msg);
    }
  };

  // Copy Link Only
  const handleCopy = async () => {
    if (!activeItem?.syncedUrl) return;
    await Clipboard.setStringAsync(activeItem.syncedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleReset = () => {
    setGuestName('');
    setActiveItem(null);
    setCopied(false);
    setDuplicateWarning(null);
  };

  if (initialLoading) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#C5A059" />
      </SafeAreaView>
    );
  }

  // ----------------------------------------------------------------------
  // VIEW A: Unpaired Device Setup Screen
  // ----------------------------------------------------------------------
  if (!credentials) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#FAF7F2" />
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.headerEmblem}>H ❦ Z</Text>
            <Text style={styles.headerTitle}>{weddingTitle}</Text>
            <Text style={styles.headerSubtitle}>Parent Device Activation</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.pairingTitle}>Connect Your Phone</Text>
            <Text style={styles.pairingNotice}>
              Enter the wedding app password set in the Admin Dashboard (or your Admin Password) to
              connect. No temporary pairing code needed.
            </Text>

            <Text style={styles.label}>1. App Password</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={[styles.input, styles.codeInput, { flex: 1, borderWidth: 0 }]}
                placeholder="Enter password (min 4 characters)"
                placeholderTextColor="#999"
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry={!showPassword}
                value={pairingCode}
                onChangeText={setPairingCode}
              />
              <TouchableOpacity
                onPress={() => setShowPassword((prev) => !prev)}
                activeOpacity={0.7}
                style={styles.showPassBtn}
              >
                <Text style={styles.showPassText}>{showPassword ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.label, { marginTop: 14 }]}>2. Your Name / Phone</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Parent's Phone"
              placeholderTextColor="#999"
              value={deviceName}
              onChangeText={setDeviceName}
            />

            <TouchableOpacity
              onPress={() => setShowAdvancedUrl((prev) => !prev)}
              activeOpacity={0.7}
              style={{ marginTop: 12 }}
            >
              <Text style={styles.hint}>
                {showAdvancedUrl
                  ? '▾ Hide Server URL'
                  : `▸ Connected server: ${customServerUrl || serverUrl} (Tap to change)`}
              </Text>
            </TouchableOpacity>

            {showAdvancedUrl && (
              <>
                <Text style={[styles.label, { marginTop: 10 }]}>Server Address</Text>
                <TextInput
                  style={[styles.input, { fontSize: 14 }]}
                  placeholder="https://wedding.bot-keep.xyz"
                  placeholderTextColor="#999"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={customServerUrl}
                  onChangeText={setCustomServerUrl}
                />
              </>
            )}

            <TouchableOpacity
              style={[styles.primaryButton, pairingLoading && styles.buttonDisabled]}
              onPress={handlePairDevice}
              disabled={pairingLoading}
              activeOpacity={0.85}
            >
              {pairingLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>Connect Phone</Text>
              )}
            </TouchableOpacity>

            <View style={styles.securityNote}>
              <Text style={styles.securityNoteText}>
                🔒 One-time setup: your phone stays connected automatically across restarts.
              </Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ----------------------------------------------------------------------
  // VIEW B: Paired Invitation Generator & Outbox
  // ----------------------------------------------------------------------
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF7F2" />
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Device Status Bar */}
        <View style={styles.topBar}>
          <View style={styles.deviceBadge}>
            <View style={styles.onlineDot} />
            <Text style={styles.deviceNameText}>Paired: {credentials.deviceName}</Text>
          </View>
          <TouchableOpacity onPress={handleUnpair} activeOpacity={0.7}>
            <Text style={styles.unpairText}>Disconnect</Text>
          </TouchableOpacity>
        </View>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerEmblem}>H ❦ Z</Text>
          <Text style={styles.headerTitle}>{weddingTitle}</Text>
          <Text style={styles.headerSubtitle}>Wedding Invitation Generator</Text>
        </View>

        {/* Input Card */}
        <View style={styles.card}>
          <Text style={styles.label}>1. Guest Name (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Leave blank for Honored Guest"
            placeholderTextColor="#999"
            value={guestName}
            onChangeText={setGuestName}
            returnKeyType="done"
          />
          <Text style={styles.hint}>
            Tip: Tap the microphone icon on your keyboard to speak the name.
          </Text>

          {/* Event Selection */}
          <Text style={[styles.label, { marginTop: 20 }]}>2. Select Wedding Event</Text>
          <View style={styles.eventRow}>
            <TouchableOpacity
              style={[styles.eventButton, eventType === 'baraat' && styles.eventButtonActiveBaraat]}
              onPress={() => setEventType('baraat')}
              activeOpacity={0.8}
            >
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  styles.eventButtonText,
                  eventType === 'baraat' && styles.eventButtonTextActive,
                ]}
              >
                Baraat
              </Text>
              <Text style={styles.eventSubText} numberOfLines={1}>
                Bride Side
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.eventButton, eventType === 'walima' && styles.eventButtonActiveWalima]}
              onPress={() => setEventType('walima')}
              activeOpacity={0.8}
            >
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  styles.eventButtonText,
                  eventType === 'walima' && styles.eventButtonTextActive,
                ]}
              >
                {walimaDisplayLabel}
              </Text>
              <Text style={styles.eventSubText} numberOfLines={1}>
                Groom Side
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.eventButton, eventType === 'both' && styles.eventButtonActiveBoth]}
              onPress={() => setEventType('both')}
              activeOpacity={0.8}
            >
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  styles.eventButtonText,
                  eventType === 'both' && styles.eventButtonTextActive,
                ]}
              >
                Both
              </Text>
              <Text style={styles.eventSubText} numberOfLines={1}>
                All Events
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.hint}>
            {eventType === 'baraat'
              ? 'Card Host: Bride’s Father (Mr. Md. Imtiaz) • Alisha Ashiyana'
              : eventType === 'walima'
                ? 'Card Host: Groom’s Father (Mr. Meraj Khalid) • Gulshan Hall'
                : 'Card Hosts: Both (Mr. Md. Imtiaz & Mr. Meraj Khalid)'}
          </Text>

          {/* Generate Button */}
          <TouchableOpacity
            style={[styles.primaryButton, actionLoading && styles.buttonDisabled]}
            onPress={() => handleCreateInvitation(false)}
            disabled={actionLoading}
            activeOpacity={0.85}
          >
            {actionLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>Create Invitation Link</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Duplicate Warning Prompt */}
        {duplicateWarning && (
          <View style={[styles.card, styles.warningCard]}>
            <Text style={styles.warningTitle}>⚠️ Duplicate Invitation Warning</Text>
            <Text style={styles.warningText}>
              An active invitation for "{duplicateWarning.guestName}" already exists on the server!
            </Text>
            <TouchableOpacity
              style={styles.duplicateButton}
              onPress={() => handleCreateInvitation(true)}
              activeOpacity={0.85}
            >
              <Text style={styles.duplicateButtonText}>Force Create Separate Link Anyway</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Result & Outbox Status Card */}
        {activeItem && (
          <View
            style={[
              styles.card,
              activeItem.status === 'synced' ? styles.resultCardSynced : styles.resultCardOffline,
            ]}
          >
            {activeItem.status === 'synced' ? (
              <>
                <View style={styles.statusPillSynced}>
                  <Text style={styles.statusPillText}>✓ Verified on Server</Text>
                </View>
                <Text style={styles.resultTitle}>Ready for {activeItem.guestName}!</Text>
                <Text style={styles.resultUrl} numberOfLines={2}>
                  {activeItem.syncedUrl}
                </Text>

                {/* Share via WhatsApp / Native Share */}
                <TouchableOpacity
                  style={styles.whatsappButton}
                  onPress={handleShare}
                  activeOpacity={0.85}
                >
                  <Text style={styles.whatsappButtonText}>
                    Open Share Sheet (WhatsApp / Messages)
                  </Text>
                </TouchableOpacity>

                {/* Copy Button */}
                <TouchableOpacity
                  style={styles.copyButton}
                  onPress={handleCopy}
                  activeOpacity={0.85}
                >
                  <Text style={styles.copyButtonText}>
                    {copied ? 'Link Copied to Clipboard!' : 'Copy Link Only'}
                  </Text>
                </TouchableOpacity>

                <Text style={styles.shareDisclaimer}>
                  Note: Share Sheet Invocation opens your phone's sharing menu. WhatsApp delivery
                  depends on sending the message.
                </Text>
              </>
            ) : (
              <>
                <View style={styles.statusPillOffline}>
                  <Text style={styles.statusPillOfflineText}>
                    {activeItem.status === 'syncing'
                      ? '⏳ Syncing...'
                      : '⚠️ Saved in Outbox (Offline)'}
                  </Text>
                </View>
                <Text style={styles.resultTitle}>Saved as Draft: {activeItem.guestName}</Text>
                <Text style={styles.offlineNotice}>
                  No public invitation URL is generated until this draft is synced with the server.
                  Links cannot be sent via WhatsApp while offline to prevent broken links for
                  guests.
                </Text>
                {activeItem.errorMessage && (
                  <Text style={styles.errorText}>Reason: {activeItem.errorMessage}</Text>
                )}

                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={handleRetrySync}
                  disabled={actionLoading}
                  activeOpacity={0.85}
                >
                  {actionLoading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.retryButtonText}>🔄 Sync & Connect Now</Text>
                  )}
                </TouchableOpacity>
              </>
            )}

            {/* Reset / Create Another */}
            <TouchableOpacity style={styles.resetButton} onPress={handleReset} activeOpacity={0.7}>
              <Text style={styles.resetButtonText}>+ Create Another Invitation</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF7F2',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  deviceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#059669',
    marginRight: 6,
  },
  deviceNameText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#065F46',
  },
  unpairText: {
    fontSize: 12,
    color: '#991B1B',
    fontWeight: '500',
  },
  header: {
    alignItems: 'center',
    marginVertical: 14,
  },
  headerEmblem: {
    fontSize: 16,
    color: '#C5A059',
    letterSpacing: 2,
    fontWeight: '700',
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#2A2A2A',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#777',
    marginTop: 2,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#EFE8DC',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 20,
  },
  pairingTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 6,
  },
  pairingNotice: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: 16,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2A2A2A',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#D8CEBF',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1A1A1A',
  },
  codeInput: {
    fontSize: 17,
    letterSpacing: 1,
    fontWeight: '600',
    color: '#1E293B',
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#D8CEBF',
    borderRadius: 10,
    paddingRight: 8,
  },
  showPassBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#EFE8DC',
  },
  showPassText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5C441A',
  },
  eventSubText: {
    fontSize: 11,
    color: '#78685B',
    marginTop: 2,
  },
  hint: {
    fontSize: 12,
    color: '#888888',
    marginTop: 6,
    fontStyle: 'italic',
  },
  eventRow: {
    flexDirection: 'row',
    gap: 12,
  },
  eventButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#E2D7C5',
    backgroundColor: '#FAF8F5',
    alignItems: 'center',
  },
  eventButtonActiveBaraat: {
    borderColor: '#591B26',
    backgroundColor: '#FFF1F2',
  },
  eventButtonActiveWalima: {
    borderColor: '#1C3B2B',
    backgroundColor: '#ECFDF5',
  },
  eventButtonActiveBoth: {
    borderColor: '#C5A059',
    backgroundColor: '#FEF9EC',
  },
  eventButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  eventButtonTextActive: {
    color: '#1A1A1A',
    fontWeight: '700',
  },
  primaryButton: {
    backgroundColor: '#C5A059',
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 22,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  securityNote: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  securityNoteText: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 16,
  },
  resultCardSynced: {
    borderColor: '#10B981',
    borderWidth: 1.5,
    backgroundColor: '#F0FDF4',
  },
  resultCardOffline: {
    borderColor: '#F59E0B',
    borderWidth: 1.5,
    backgroundColor: '#FFFBEB',
  },
  statusPillSynced: {
    alignSelf: 'flex-start',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065F46',
  },
  statusPillOffline: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  statusPillOfflineText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 8,
  },
  resultUrl: {
    fontSize: 13,
    color: '#475569',
    backgroundColor: '#E2E8F0',
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
  },
  offlineNotice: {
    fontSize: 13,
    color: '#92400E',
    lineHeight: 18,
    marginBottom: 14,
  },
  errorText: {
    fontSize: 12,
    color: '#DC2626',
    marginBottom: 12,
  },
  retryButton: {
    backgroundColor: '#D97706',
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 10,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  whatsappButton: {
    backgroundColor: '#25D366',
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 10,
  },
  whatsappButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  copyButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#C5A059',
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 10,
  },
  copyButtonText: {
    color: '#C5A059',
    fontSize: 14,
    fontWeight: '600',
  },
  shareDisclaimer: {
    fontSize: 11,
    color: '#94A3B8',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 6,
  },
  warningCard: {
    borderColor: '#F59E0B',
    backgroundColor: '#FFFBEB',
  },
  warningTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#B45309',
    marginBottom: 6,
  },
  warningText: {
    fontSize: 13,
    color: '#78350F',
    marginBottom: 12,
  },
  duplicateButton: {
    backgroundColor: '#B45309',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: 'center',
  },
  duplicateButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  resetButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  resetButtonText: {
    color: '#777',
    fontSize: 14,
  },
});
