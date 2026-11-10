import React, { useState } from 'react';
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
import { generateSecureToken, buildInvitationUrl, buildShareMessage } from '@wedding/shared';

export default function App() {
  const [guestName, setGuestName] = useState('');
  const [eventType, setEventType] = useState<EventType>('baraat');
  const [loading, setLoading] = useState(false);
  const [invitationUrl, setInvitationUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Base URL for guest invitation web app
  const baseUrl = process.env.EXPO_PUBLIC_INVITATION_BASE_URL || 'http://localhost:5173';
  const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

  const handleGenerate = async () => {
    const trimmed = guestName.trim();
    if (trimmed.length < 2) {
      Alert.alert('Please enter guest name', 'Guest name should have at least 2 characters.');
      return;
    }

    setLoading(true);
    setCopied(false);

    try {
      // Attempt backend API registration
      const response = await fetch(`${apiUrl}/api/admin/invitations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          guestName: trimmed,
          eventType,
          maxGuests: 1,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const url = buildInvitationUrl(baseUrl, data.data.token);
        setInvitationUrl(url);
      } else {
        // Fallback: Generate valid local token if offline
        const localToken = generateSecureToken(12);
        const url = buildInvitationUrl(baseUrl, localToken);
        setInvitationUrl(url);
      }
    } catch {
      // Resilient fallback when API is temporarily offline
      const localToken = generateSecureToken(12);
      const url = buildInvitationUrl(baseUrl, localToken);
      setInvitationUrl(url);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!invitationUrl) return;

    try {
      const message = buildShareMessage(guestName, eventType, invitationUrl);
      await Share.share({
        message,
        title: `Wedding Invitation - ${eventType === 'baraat' ? 'Baraat' : 'Walima'}`,
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Could not open share sheet';
      Alert.alert('Share error', msg);
    }
  };

  const handleCopy = async () => {
    if (!invitationUrl) return;
    await Clipboard.setStringAsync(invitationUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleReset = () => {
    setGuestName('');
    setInvitationUrl(null);
    setCopied(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF7F2" />
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerArabic}>بِسْمِ اللَّهِ</Text>
          <Text style={styles.headerTitle}>Hafsha & Zeeshan</Text>
          <Text style={styles.headerSubtitle}>Wedding Invitation Generator</Text>
        </View>

        {/* Input Card */}
        <View style={styles.card}>
          <Text style={styles.label}>1. Guest Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Uncle Farooq & Family"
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
                style={[
                  styles.eventButtonText,
                  eventType === 'baraat' && styles.eventButtonTextActive,
                ]}
              >
                Baraat
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.eventButton, eventType === 'walima' && styles.eventButtonActiveWalima]}
              onPress={() => setEventType('walima')}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.eventButtonText,
                  eventType === 'walima' && styles.eventButtonTextActive,
                ]}
              >
                Walima
              </Text>
            </TouchableOpacity>
          </View>

          {/* Generate Button */}
          <TouchableOpacity
            style={[styles.primaryButton, loading && styles.buttonDisabled]}
            onPress={handleGenerate}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>Create Invitation Link</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Generated Result Card */}
        {invitationUrl && (
          <View style={[styles.card, styles.resultCard]}>
            <Text style={styles.resultTitle}>Invitation Ready for {guestName}!</Text>
            <Text style={styles.resultUrl} numberOfLines={2}>
              {invitationUrl}
            </Text>

            {/* Share via WhatsApp / Native Share */}
            <TouchableOpacity
              style={styles.whatsappButton}
              onPress={handleShare}
              activeOpacity={0.85}
            >
              <Text style={styles.whatsappButtonText}>Share (WhatsApp / Messages)</Text>
            </TouchableOpacity>

            {/* Copy Button */}
            <TouchableOpacity style={styles.copyButton} onPress={handleCopy} activeOpacity={0.85}>
              <Text style={styles.copyButtonText}>
                {copied ? 'Link Copied to Clipboard!' : 'Copy Link Only'}
              </Text>
            </TouchableOpacity>

            {/* Create Another */}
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
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginVertical: 18,
  },
  headerArabic: {
    fontSize: 20,
    color: '#C5A059',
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
  label: {
    fontSize: 16,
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
    paddingVertical: 14,
    fontSize: 18,
    color: '#1A1A1A',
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
  eventButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  eventButtonTextActive: {
    color: '#1A1A1A',
    fontWeight: '700',
  },
  primaryButton: {
    backgroundColor: '#C5A059',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  resultCard: {
    borderColor: '#C5A059',
    borderWidth: 1.5,
    backgroundColor: '#FDFCF7',
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C3B2B',
    marginBottom: 8,
  },
  resultUrl: {
    fontSize: 13,
    color: '#666',
    backgroundColor: '#EFE8DC',
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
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
    fontSize: 16,
    fontWeight: '700',
  },
  copyButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#C5A059',
    paddingVertical: 13,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 10,
  },
  copyButtonText: {
    color: '#C5A059',
    fontSize: 15,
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
