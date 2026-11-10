import { InvitationPublicView, PublicWeddingSettings } from '@wedding/contracts';

const API_BASE = '/api';

export async function fetchInvitation(token: string): Promise<InvitationPublicView> {
  const res = await fetch(`${API_BASE}/invitations/${encodeURIComponent(token)}`);
  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to load invitation');
  }

  return data.data;
}

export async function fetchPublicSettings(): Promise<PublicWeddingSettings> {
  const res = await fetch(`${API_BASE}/settings/public`);
  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to load public settings');
  }

  return data.data;
}

export async function recordDownload(token: string): Promise<{ downloadCount: number }> {
  const res = await fetch(`${API_BASE}/invitations/${encodeURIComponent(token)}/download`, {
    method: 'POST',
  });
  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Failed to record download');
  }

  return data.data;
}
