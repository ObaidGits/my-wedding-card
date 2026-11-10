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

export async function verifyDevice(serverUrl: string, deviceToken: string): Promise<boolean> {
  try {
    const res = await fetch(`${serverUrl}/api/auth/verify`, {
      headers: { Authorization: `Bearer ${deviceToken}` },
    });
    return res.status === 200;
  } catch {
    return false;
  }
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
