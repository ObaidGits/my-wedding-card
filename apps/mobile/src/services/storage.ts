import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY_DEVICE_TOKEN = 'wedding_device_token';
const KEY_DEVICE_ID = 'wedding_device_id';
const KEY_DEVICE_NAME = 'wedding_device_name';
const KEY_SERVER_URL = 'wedding_server_url';

// In-memory fallback for environments where SecureStore is unavailable
const memoryFallback: Record<string, string> = {};

export interface DeviceCredentials {
  deviceId: string;
  deviceToken: string;
  deviceName: string;
}

export async function saveDeviceCredentials(creds: DeviceCredentials): Promise<void> {
  if (Platform.OS === 'web') {
    memoryFallback[KEY_DEVICE_ID] = creds.deviceId;
    memoryFallback[KEY_DEVICE_TOKEN] = creds.deviceToken;
    memoryFallback[KEY_DEVICE_NAME] = creds.deviceName;
    try {
      localStorage.setItem(KEY_DEVICE_ID, creds.deviceId);
      localStorage.setItem(KEY_DEVICE_TOKEN, creds.deviceToken);
      localStorage.setItem(KEY_DEVICE_NAME, creds.deviceName);
    } catch {
      // ignore
    }
    return;
  }

  // Android Keystore & iOS Keychain
  await SecureStore.setItemAsync(KEY_DEVICE_ID, creds.deviceId);
  await SecureStore.setItemAsync(KEY_DEVICE_TOKEN, creds.deviceToken);
  await SecureStore.setItemAsync(KEY_DEVICE_NAME, creds.deviceName);
}

export async function getDeviceCredentials(): Promise<DeviceCredentials | null> {
  try {
    if (Platform.OS === 'web') {
      const id = localStorage.getItem(KEY_DEVICE_ID) || memoryFallback[KEY_DEVICE_ID];
      const token = localStorage.getItem(KEY_DEVICE_TOKEN) || memoryFallback[KEY_DEVICE_TOKEN];
      const name = localStorage.getItem(KEY_DEVICE_NAME) || memoryFallback[KEY_DEVICE_NAME];
      if (id && token && name) {
        return { deviceId: id, deviceToken: token, deviceName: name };
      }
      return null;
    }

    const [deviceId, deviceToken, deviceName] = await Promise.all([
      SecureStore.getItemAsync(KEY_DEVICE_ID),
      SecureStore.getItemAsync(KEY_DEVICE_TOKEN),
      SecureStore.getItemAsync(KEY_DEVICE_NAME),
    ]);

    if (deviceId && deviceToken && deviceName) {
      return { deviceId, deviceToken, deviceName };
    }
  } catch {
    // If Keystore read fails, treat as unpaired
  }
  return null;
}

export async function clearDeviceCredentials(): Promise<void> {
  if (Platform.OS === 'web') {
    delete memoryFallback[KEY_DEVICE_ID];
    delete memoryFallback[KEY_DEVICE_TOKEN];
    delete memoryFallback[KEY_DEVICE_NAME];
    try {
      localStorage.removeItem(KEY_DEVICE_ID);
      localStorage.removeItem(KEY_DEVICE_TOKEN);
      localStorage.removeItem(KEY_DEVICE_NAME);
    } catch {
      // ignore
    }
    return;
  }

  await Promise.all([
    SecureStore.deleteItemAsync(KEY_DEVICE_ID),
    SecureStore.deleteItemAsync(KEY_DEVICE_TOKEN),
    SecureStore.deleteItemAsync(KEY_DEVICE_NAME),
  ]);
}

export async function saveServerUrl(url: string): Promise<void> {
  const clean = url.replace(/\/+$/, '');
  if (Platform.OS === 'web') {
    memoryFallback[KEY_SERVER_URL] = clean;
    try {
      localStorage.setItem(KEY_SERVER_URL, clean);
    } catch {
      // ignore
    }
    return;
  }
  await SecureStore.setItemAsync(KEY_SERVER_URL, clean);
}

export async function getServerUrl(): Promise<string> {
  const defaultUrl = process.env.EXPO_PUBLIC_API_URL || 'https://wedding.bot-keep.xyz';
  try {
    if (Platform.OS === 'web') {
      return localStorage.getItem(KEY_SERVER_URL) || memoryFallback[KEY_SERVER_URL] || defaultUrl;
    }
    const saved = await SecureStore.getItemAsync(KEY_SERVER_URL);
    return saved || defaultUrl;
  } catch {
    return defaultUrl;
  }
}
