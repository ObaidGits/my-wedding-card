import {
  CreateMobileInvitationInput,
  PairDeviceInput,
  PairDeviceResponse,
  Invitation,
  PublicWeddingSettings,
} from '@wedding/contracts';

export class MobileApiError extends Error {
  code: string;
  details?: unknown;
  status: number;

  constructor(code: string, message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'MobileApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export async function pairDevice(
  serverUrl: string,
  input: PairDeviceInput,
): Promise<PairDeviceResponse> {
  const res = await fetch(`${serverUrl}/api/auth/pair`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok || !data?.success) {
    throw new MobileApiError(
      data?.error?.code || 'PAIRING_FAILED',
      data?.error?.message || `Pairing failed (HTTP ${res.status})`,
      res.status,
      data?.error?.details,
    );
  }

  return data.data;
}

export type DeviceVerificationState = 'valid' | 'revoked' | 'offline';

export interface MobileInvitationListItem extends Invitation {
  url?: string;
}

export async function verifyDeviceStatus(
  serverUrl: string,
  deviceToken: string,
): Promise<DeviceVerificationState> {
  try {
    const res = await fetch(`${serverUrl}/api/auth/verify`, {
      headers: { Authorization: `Bearer ${deviceToken}` },
    });
    if (res.status === 200) return 'valid';
    if (res.status === 401 || res.status === 403) return 'revoked';
    return 'offline';
  } catch {
    return 'offline';
  }
}

export async function verifyDevice(serverUrl: string, deviceToken: string): Promise<boolean> {
  return (await verifyDeviceStatus(serverUrl, deviceToken)) === 'valid';
}

export async function fetchMobileInvitations(
  serverUrl: string,
  deviceToken: string,
): Promise<MobileInvitationListItem[]> {
  const res = await fetch(`${serverUrl}/api/mobile/invitations`, {
    headers: { Authorization: `Bearer ${deviceToken}` },
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.success || !Array.isArray(data.data)) {
    if (res.status === 401 || res.status === 403) {
      throw new MobileApiError(
        data?.error?.code || 'DEVICE_REVOKED',
        data?.error?.message || 'Device authorization expired or revoked.',
        res.status,
      );
    }
    return [];
  }
  return data.data as MobileInvitationListItem[];
}

export async function fetchPublicWeddingSettings(
  serverUrl: string,
): Promise<PublicWeddingSettings | null> {
  try {
    const res = await fetch(`${serverUrl}/api/settings/public`);
    const data = await res.json().catch(() => null);
    if (res.ok && data?.success) {
      return data.data;
    }
  } catch {
    // Non-blocking fallback for offline situations
  }
  return null;
}

export async function createMobileInvitation(
  serverUrl: string,
  deviceToken: string,
  input: CreateMobileInvitationInput,
): Promise<{ invitation: Invitation; url: string }> {
  const res = await fetch(`${serverUrl}/api/mobile/invitations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${deviceToken}`,
    },
    body: JSON.stringify(input),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok || !data?.success) {
    throw new MobileApiError(
      data?.error?.code || 'INVITATION_CREATION_FAILED',
      data?.error?.message || `Failed to create invitation (HTTP ${res.status})`,
      res.status,
      data?.error?.existing,
    );
  }

  return data.data;
}

export async function recordShareSheetOpened(
  serverUrl: string,
  deviceToken: string,
  invitationId: string,
): Promise<void> {
  try {
    await fetch(`${serverUrl}/api/mobile/invitations/${invitationId}/shared`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${deviceToken}`,
      },
    });
  } catch {
    // Non-blocking telemetry
  }
}
