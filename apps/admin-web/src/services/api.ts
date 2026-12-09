import {
  Invitation,
  InvitationStats,
  CreateInvitationInput,
  DeviceView,
  PairingCodeView,
  WeddingSettings,
} from '@wedding/contracts';

const API_BASE = '/api/admin';

// Admin token stored in session or localStorage, or via header
export function getAdminToken(): string {
  return localStorage.getItem('wedding_admin_token') || '';
}

export function setAdminToken(token: string): void {
  localStorage.setItem('wedding_admin_token', token);
}

export class AdminAuthError extends Error {
  constructor(message = 'Admin password required') {
    super(message);
    this.name = 'AdminAuthError';
  }
}

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const token = getAdminToken();
  if (token) {
    headers['x-admin-token'] = token;
  }
  return headers;
}

export async function fetchStats(): Promise<InvitationStats> {
  const res = await fetch(`${API_BASE}/stats`, { headers: getHeaders() });
  if (res.status === 401) throw new AdminAuthError();
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to fetch statistics');
  }
  return data.data;
}

export async function fetchInvitations(params?: {
  search?: string;
  eventType?: string;
}): Promise<Invitation[]> {
  const query = new URLSearchParams();
  if (params?.search) query.append('search', params.search);
  if (params?.eventType) query.append('eventType', params.eventType);

  const res = await fetch(`${API_BASE}/invitations?${query.toString()}`, {
    headers: getHeaders(),
  });
  if (res.status === 401) throw new AdminAuthError();
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to fetch invitations');
  }
  return data.data;
}

export async function createInvitation(payload: CreateInvitationInput): Promise<Invitation> {
  const res = await fetch(`${API_BASE}/invitations`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to create invitation');
  }
  return data.data;
}

export async function deleteInvitation(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/invitations/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to delete invitation');
  }
}

export async function downloadExportCsv(): Promise<void> {
  const res = await fetch(`${API_BASE}/export`, { headers: getHeaders() });
  if (!res.ok) throw new Error('Failed to export CSV');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `wedding-invitations-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function downloadDatabaseBackup(): Promise<void> {
  const res = await fetch(`${API_BASE}/backup`, { headers: getHeaders() });
  if (!res.ok) throw new Error('Failed to download database backup');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `wedding-backup-${new Date().toISOString().slice(0, 10)}.db`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function createPairingCode(): Promise<PairingCodeView> {
  const res = await fetch(`${API_BASE}/devices/pairing-code`, {
    method: 'POST',
    headers: getHeaders(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to generate pairing code');
  }
  return data.data;
}

export async function fetchDevices(): Promise<DeviceView[]> {
  const res = await fetch(`${API_BASE}/devices`, {
    headers: getHeaders(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to fetch devices');
  }
  return data.data;
}

export async function revokeDevice(deviceId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/devices/${deviceId}/revoke`, {
    method: 'POST',
    headers: getHeaders(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to revoke device');
  }
}

// -------------------------------------------------------------
// Wedding Settings Management API
// -------------------------------------------------------------

export async function fetchWeddingSettings(): Promise<{
  settings: WeddingSettings;
  version: number;
}> {
  const res = await fetch(`${API_BASE}/settings`, { headers: getHeaders() });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to fetch wedding settings');
  }
  return data.data;
}

export async function updateWeddingSettings(
  settings: WeddingSettings,
): Promise<{ settings: WeddingSettings; version: number }> {
  const res = await fetch(`${API_BASE}/settings`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(settings),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to update wedding settings');
  }
  return data.data;
}

export async function resetWeddingSettings(): Promise<{
  settings: WeddingSettings;
  version: number;
}> {
  const res = await fetch(`${API_BASE}/settings/reset`, {
    method: 'POST',
    headers: getHeaders(),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to reset wedding settings');
  }
  return data.data;
}

export async function fetchSettingsHistory(): Promise<
  Array<{
    id: string;
    version: number;
    changedBy: string;
    createdAt: string;
    settings: WeddingSettings;
  }>
> {
  const res = await fetch(`${API_BASE}/settings/history`, { headers: getHeaders() });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to fetch settings history');
  }
  return data.data;
}

export interface MobilePasswordConfig {
  mode: 'admin_secret' | 'custom' | 'any';
  customPassword: string;
  hasAdminSecret?: boolean;
}

export async function fetchMobileAppPassword(): Promise<MobilePasswordConfig> {
  const res = await fetch(`${API_BASE}/devices/password`, { headers: getHeaders() });
  if (res.status === 401) throw new AdminAuthError();
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to fetch app password config');
  }
  return data.data;
}

export async function saveMobileAppPassword(password: string): Promise<MobilePasswordConfig> {
  const res = await fetch(`${API_BASE}/devices/password`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify({ password }),
  });
  if (res.status === 401) throw new AdminAuthError();
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to save app password');
  }
  return data.data;
}
