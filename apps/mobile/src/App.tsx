import React, { useState, useEffect, useCallback } from 'react';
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
  Linking,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { EventType } from '@wedding/contracts';
import { buildShareMessage, buildInvitationUrl, formatGuestNameTitleCase } from '@wedding/shared';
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
  verifyDeviceStatus,
  recordShareSheetOpened,
  MobileApiError,
  fetchPublicWeddingSettings,
  fetchMobileInvitations,
  MobileInvitationListItem,
} from './services/api';
import { createLocalDraft, syncOutboxItem, OutboxItem, getOutboxItems } from './services/outbox';

const SEAT_OPTIONS = [
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5+' },
];

export default function App() {
  const [credentials, setCredentials] = useState<DeviceCredentials | null>(null);
  const [serverUrl, setServerUrlState] = useState<string>(
    process.env.EXPO_PUBLIC_API_URL || 'https://wedding.bot-keep.xyz',
  );
  const [initialLoading, setInitialLoading] = useState(true);
  const [weddingTitle, setWeddingTitle] = useState('Zeeshan & Hafsha');
  const [walimaDisplayLabel, setWalimaDisplayLabel] = useState('Walima');
  const [hostInfo, setHostInfo] = useState({
    brideFather: 'Mr. Md. Imtiaz',
    groomFather: 'Mr. Meraj Khalid',
    baraatHall: 'Alisha Ashiyana',
    walimaHall: 'Gulshan Hall',
  });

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
  const [maxGuests, setMaxGuests] = useState<number>(2);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeItem, setActiveItem] = useState<OutboxItem | null>(null);
  const [copied, setCopied] = useState(false);
  const [recentInvites, setRecentInvites] = useState<MobileInvitationListItem[]>([]);
  const [recentLoading, setRecentLoading] = useState(false);
  const [serverOnline, setServerOnline] = useState<boolean>(true);
  const [recentQuery, setRecentQuery] = useState('');
  const [recentFilter, setRecentFilter] = useState<'all' | 'pending' | 'viewed'>('all');
  const [duplicateWarning, setDuplicateWarning] = useState<{
    id?: string;
    token?: string;
    guestName?: string;
    eventType?: string;
    message?: string;
  } | null>(null);

  const loadRecentInvites = useCallback(async (url: string, token: string) => {
    setRecentLoading(true);
    try {
      const items = await fetchMobileInvitations(url, token);
      setRecentInvites(items);
      setServerOnline(true);
    } catch (err: unknown) {
      if (err instanceof MobileApiError && (err.status === 401 || err.status === 403)) {
        await clearDeviceCredentials();
        setCredentials(null);
      } else {
        setServerOnline(false);
      }
    } finally {
      setRecentLoading(false);
    }
  }, []);

  const syncPublicSettings = useCallback((url: string) => {
    fetchPublicWeddingSettings(url).then((s) => {
      if (s) {
        if (s.couple?.coupleDisplayName) setWeddingTitle(s.couple.coupleDisplayName);
        if (s.walima?.displayLabel) setWalimaDisplayLabel(s.walima.displayLabel);
        setHostInfo((prev) => ({
          brideFather: s.brideFamily?.fatherName || prev.brideFather,
          groomFather: s.groomFamily?.fatherName || prev.groomFather,
          baraatHall: s.baraat?.hallName || prev.baraatHall,
          walimaHall: s.walima?.hallName || prev.walimaHall,
        }));
      }
    });
  }, []);

  // Initialize storage, verify active device credentials & fetch live wedding metadata
  useEffect(() => {
    async function init() {
      try {
        const [creds, url] = await Promise.all([getDeviceCredentials(), getServerUrl()]);
        setServerUrlState(url);
        setCustomServerUrl(url);
        syncPublicSettings(url);

        if (creds) {
          const status = await verifyDeviceStatus(url, creds.deviceToken);
          if (status === 'revoked') {
            await clearDeviceCredentials();
            setCredentials(null);
          } else {
            setCredentials(creds);
            setServerOnline(status === 'valid');
            if (status === 'valid') {
              void loadRecentInvites(url, creds.deviceToken);
            }
          }
        }
      } finally {
        setInitialLoading(false);
      }
    }
    void init();
  }, [loadRecentInvites, syncPublicSettings]);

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
      syncPublicSettings(targetUrl);
      void loadRecentInvites(targetUrl, newCreds.deviceToken);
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
      'Disconnect Device',
      'Are you sure you want to disconnect this phone? You can reconnect anytime using the app password.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: async () => {
            await clearDeviceCredentials();
            setCredentials(null);
            setActiveItem(null);
            setRecentInvites([]);
          },
        },
      ],
    );
  };

  const handleRevokedError = async (err: unknown): Promise<boolean> => {
    if (err instanceof MobileApiError && (err.status === 401 || err.status === 403)) {
      await clearDeviceCredentials();
      setCredentials(null);
      setActiveItem(null);
      setRecentInvites([]);
      Alert.alert(
        'Device Disconnected',
        'This phone session expired or was revoked in Admin. Please reconnect using the app password.',
      );
      return true;
    }
    return false;
  };

  // Create & Sync Invitation
  const handleCreateInvitation = async (forceAllowDuplicate = false) => {
    const trimmed = guestName.trim();
    if (trimmed.length === 1) {
      Alert.alert(
        'Enter Guest Name',
        'Guest name must be at least 2 characters, or leave blank for Honored Guest.',
      );
      return;
    }
    const effectiveGuestName = trimmed ? formatGuestNameTitleCase(trimmed) : 'Honored Guest';
    if (trimmed) {
      setGuestName(effectiveGuestName);
    }

    if (!credentials) {
      Alert.alert('Device Not Paired', 'Please pair this device before creating invitations.');
      return;
    }

    setActionLoading(true);
    setCopied(false);
    setDuplicateWarning(null);

    // 1. Create offline draft first (Outbox strategy)
    const draft = createLocalDraft(effectiveGuestName, eventType, maxGuests);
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
      setServerOnline(true);
      void loadRecentInvites(serverUrl, credentials.deviceToken);
    } catch (err: unknown) {
      if (await handleRevokedError(err)) return;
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
      void loadRecentInvites(serverUrl, credentials.deviceToken);
    } catch (err: unknown) {
      if (await handleRevokedError(err)) return;
      const updated = getOutboxItems().find((i) => i.localId === activeItem.localId);
      if (updated) setActiveItem({ ...updated });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckConnection = async () => {
    if (!credentials) return;
    const status = await verifyDeviceStatus(serverUrl, credentials.deviceToken);
    if (status === 'revoked') {
      await clearDeviceCredentials();
      setCredentials(null);
      setActiveItem(null);
      setRecentInvites([]);
      return;
    }
    const online = status === 'valid';
    setServerOnline(online);
    if (online) {
      syncPublicSettings(serverUrl);
      void loadRecentInvites(serverUrl, credentials.deviceToken);
    }
  };

  // Open WhatsApp directly or Native Share Sheet for any synced invitation
  const shareInvitationUrl = async (
    targetGuest: string,
    targetEvent: EventType,
    targetUrl: string,
    targetId?: string,
    directWhatsApp = false,
  ) => {
    if (!credentials) return;
    try {
      const message = buildShareMessage(targetGuest, targetEvent, targetUrl, weddingTitle);

      if (targetId) {
        recordShareSheetOpened(serverUrl, credentials.deviceToken, targetId).catch(() => {});
      }

      if (directWhatsApp) {
        const waUrl = `whatsapp://send?text=${encodeURIComponent(message)}`;
        const canOpenWa = await Linking.canOpenURL(waUrl).catch(() => false);
        if (canOpenWa) {
          await Linking.openURL(waUrl);
          return;
        }
      }

      const eventLabel =
        targetEvent === 'baraat'
          ? 'Baraat'
          : targetEvent === 'walima'
            ? walimaDisplayLabel
            : 'Baraat & Walima';
      await Share.share({
        message,
        title: `${weddingTitle} Invitation - ${eventLabel}`,
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Could not open share sheet';
      Alert.alert('Share error', msg);
    }
  };

  const handleShare = async (directWhatsApp = true) => {
    if (!activeItem?.syncedUrl) return;
    await shareInvitationUrl(
      activeItem.guestName,
      activeItem.eventType,
      activeItem.syncedUrl,
      activeItem.syncedInvitation?.id,
      directWhatsApp,
    );
  };

  const handleCopyUrl = async (targetUrl: string) => {
    await Clipboard.setStringAsync(targetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenPreview = async (targetUrl: string) => {
    try {
      await Linking.openURL(targetUrl);
    } catch {
      Alert.alert('Preview Unavailable', 'Could not open browser for this link.');
    }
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
          <TouchableOpacity
            style={[styles.deviceBadge, !serverOnline && styles.deviceBadgeOffline]}
            onPress={handleCheckConnection}
            activeOpacity={0.75}
          >
            <View style={[styles.onlineDot, !serverOnline && styles.offlineDot]} />
            <Text style={[styles.deviceNameText, !serverOnline && styles.deviceNameOffline]}>
              {serverOnline
                ? `Connected • ${serverUrl.replace(/^https?:\/\//, '').split('/')[0]}`
                : 'Offline — Tap to Retry'}
            </Text>
          </TouchableOpacity>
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
            onBlur={() => {
              if (guestName.trim().length > 1) {
                setGuestName(formatGuestNameTitleCase(guestName));
              }
            }}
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
              ? `Card Host: Bride’s Father (${hostInfo.brideFather}) • ${hostInfo.baraatHall}`
              : eventType === 'walima'
                ? `Card Host: Groom’s Father (${hostInfo.groomFather}) • ${hostInfo.walimaHall}`
                : `Card Hosts: Both (${hostInfo.brideFather} & ${hostInfo.groomFather})`}
          </Text>

          {/* Guest Seat Count */}
          <Text style={[styles.label, { marginTop: 18 }]}>3. Invited Seats / Guests</Text>
          <View style={styles.seatRow}>
            {SEAT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[styles.seatButton, maxGuests === opt.value && styles.seatButtonActive]}
                onPress={() => setMaxGuests(opt.value)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.seatButtonText,
                    maxGuests === opt.value && styles.seatButtonTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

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

                {/* Direct 1-Tap WhatsApp + Fallback Share */}
                <TouchableOpacity
                  style={styles.whatsappButton}
                  onPress={() => handleShare(true)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.whatsappButtonText}>Send Directly on WhatsApp</Text>
                </TouchableOpacity>

                <View style={styles.secondaryActionRow}>
                  <TouchableOpacity
                    style={[styles.copyButton, { flex: 1, marginBottom: 0 }]}
                    onPress={() => activeItem.syncedUrl && handleCopyUrl(activeItem.syncedUrl)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.copyButtonText}>{copied ? 'Copied!' : 'Copy Link'}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.previewButton, { flex: 1 }]}
                    onPress={() => activeItem.syncedUrl && handleOpenPreview(activeItem.syncedUrl)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.previewButtonText}>Preview</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.previewButton, { flex: 0.9 }]}
                    onPress={() => handleShare(false)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.previewButtonText}>More</Text>
                  </TouchableOpacity>
                </View>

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

        {/* Recent Invitations Created by This Phone */}
        <View style={styles.card}>
          <View style={styles.recentHeader}>
            <Text style={styles.recentTitle}>Recent Invites ({recentInvites.length})</Text>
            <TouchableOpacity
              onPress={() => credentials && loadRecentInvites(serverUrl, credentials.deviceToken)}
              disabled={recentLoading}
              activeOpacity={0.7}
            >
              <Text style={styles.refreshText}>{recentLoading ? 'Refreshing...' : 'Refresh'}</Text>
            </TouchableOpacity>
          </View>

          {recentInvites.length > 0 && (
            <View style={styles.recentFilterBlock}>
              <TextInput
                style={styles.recentSearchInput}
                placeholder="Search guest name..."
                placeholderTextColor="#94A3B8"
                value={recentQuery}
                onChangeText={setRecentQuery}
              />
              <View style={styles.recentFilterRow}>
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'pending', label: 'Pending' },
                    { id: 'viewed', label: 'Viewed' },
                  ] as const
                ).map((pill) => {
                  const active = recentFilter === pill.id;
                  return (
                    <TouchableOpacity
                      key={pill.id}
                      onPress={() => setRecentFilter(pill.id)}
                      style={[styles.filterPill, active && styles.filterPillActive]}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>
                        {pill.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {(() => {
            const q = recentQuery.trim().toLowerCase();
            const filtered = recentInvites.filter((inv) => {
              if (q && !inv.guestName.toLowerCase().includes(q)) return false;
              if (recentFilter === 'pending') {
                return inv.status === 'created' || inv.status === 'share_opened';
              }
              if (recentFilter === 'viewed') {
                return inv.status === 'viewed' || inv.status === 'downloaded';
              }
              return true;
            });

            if (filtered.length === 0) {
              return (
                <Text style={styles.recentEmptyText}>
                  {recentLoading
                    ? 'Loading invitations...'
                    : recentInvites.length === 0
                      ? 'No invitations created from this phone yet.'
                      : 'No guests match your search/filter.'}
                </Text>
              );
            }

            return filtered.slice(0, 15).map((inv) => {
              const targetUrl = inv.url || buildInvitationUrl(serverUrl, inv.token);
              const eventTag =
                inv.eventType === 'baraat'
                  ? 'Baraat'
                  : inv.eventType === 'walima'
                    ? walimaDisplayLabel
                    : 'Both';
              const statusLabel =
                inv.status === 'downloaded'
                  ? 'Saved'
                  : inv.status === 'viewed'
                    ? 'Viewed'
                    : inv.status === 'share_opened'
                      ? 'Shared'
                      : 'Created';
              const isPositive = inv.status === 'viewed' || inv.status === 'downloaded';
              return (
                <View key={inv.id} style={styles.recentItem}>
                  <View style={styles.recentMeta}>
                    <Text style={styles.recentGuest} numberOfLines={1}>
                      {inv.guestName}
                    </Text>
                    <View style={styles.recentSubRow}>
                      <View
                        style={[styles.statusMiniPill, isPositive && styles.statusMiniPillGreen]}
                      >
                        <Text
                          style={[styles.statusMiniText, isPositive && styles.statusMiniTextGreen]}
                        >
                          {statusLabel}
                        </Text>
                      </View>
                      <Text style={styles.recentSub}>
                        {eventTag} • {inv.maxGuests} seat{inv.maxGuests === 1 ? '' : 's'} (
                        {inv.viewCount} views)
                      </Text>
                    </View>
                  </View>
                  <View style={styles.recentActions}>
                    <TouchableOpacity
                      style={styles.recentActionChip}
                      onPress={() =>
                        shareInvitationUrl(inv.guestName, inv.eventType, targetUrl, inv.id, true)
                      }
                      activeOpacity={0.8}
                    >
                      <Text style={styles.recentActionText}>WhatsApp</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.recentActionChipMuted}
                      onPress={() => handleCopyUrl(targetUrl)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.recentActionTextMuted}>Copy</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.recentActionChipMuted}
                      onPress={() => handleOpenPreview(targetUrl)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.recentActionTextMuted}>View</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            });
          })()}
        </View>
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
  deviceBadgeOffline: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FCD34D',
  },
  offlineDot: {
    backgroundColor: '#D97706',
  },
  deviceNameOffline: {
    color: '#92400E',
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
    marginTop: 6,
  },
  resetButtonText: {
    color: '#777',
    fontSize: 14,
  },
  seatRow: {
    flexDirection: 'row',
    gap: 8,
  },
  seatButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E2D7C5',
    backgroundColor: '#FAF8F5',
    alignItems: 'center',
  },
  seatButtonActive: {
    borderColor: '#C5A059',
    backgroundColor: '#FEF9EC',
  },
  seatButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  seatButtonTextActive: {
    color: '#5C441A',
    fontWeight: '700',
  },
  secondaryActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  previewButton: {
    backgroundColor: '#F5EFE6',
    borderWidth: 1.5,
    borderColor: '#D8CEBF',
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: 'center',
  },
  previewButtonText: {
    color: '#5C441A',
    fontSize: 14,
    fontWeight: '600',
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  recentTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2A2A2A',
  },
  refreshText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8C6823',
  },
  recentEmptyText: {
    fontSize: 13,
    color: '#888',
    fontStyle: 'italic',
  },
  recentItem: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3ECE2',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  recentMeta: {
    flex: 1,
  },
  recentGuest: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
  },
  recentSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    textTransform: 'capitalize',
  },
  recentActions: {
    flexDirection: 'row',
    gap: 6,
  },
  recentActionChip: {
    backgroundColor: '#25D366',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  recentActionText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  recentActionChipMuted: {
    backgroundColor: '#F3ECE2',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 14,
  },
  recentActionTextMuted: {
    color: '#5C441A',
    fontSize: 11,
    fontWeight: '600',
  },
  recentFilterBlock: {
    marginBottom: 10,
    gap: 8,
  },
  recentSearchInput: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#E2D7C5',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: '#1E293B',
  },
  recentFilterRow: {
    flexDirection: 'row',
    gap: 6,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: '#F5EFE6',
    borderWidth: 1,
    borderColor: '#E2D7C5',
  },
  filterPillActive: {
    backgroundColor: '#0D3828',
    borderColor: '#0D3828',
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5C441A',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
  },
  recentSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 3,
  },
  statusMiniPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  statusMiniPillGreen: {
    backgroundColor: '#DCFCE7',
  },
  statusMiniText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92400E',
  },
  statusMiniTextGreen: {
    color: '#166534',
  },
});
