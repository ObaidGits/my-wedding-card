import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createLocalDraft, getOutboxItems, removeOutboxItem, syncOutboxItem } from './outbox';
import * as mobileApi from './api';

describe('Mobile Outbox & Offline Invariant', () => {
  beforeEach(() => {
    for (const item of getOutboxItems()) {
      removeOutboxItem(item.localId);
    }
    vi.restoreAllMocks();
  });

  it('creates a pending draft without emitting a public URL before server confirmation', () => {
    const draft = createLocalDraft('Honored Guest', 'both', 1);
    expect(draft.status).toBe('pending_sync');
    expect(draft.guestName).toBe('Honored Guest');
    expect(draft.eventType).toBe('both');
    expect(draft.syncedUrl).toBeUndefined();
    expect(draft.syncedInvitation).toBeUndefined();
  });

  it('syncs a draft and attaches the server-confirmed URL', async () => {
    const spy = vi.spyOn(mobileApi, 'createMobileInvitation').mockResolvedValue({
      invitation: {
        id: 'inv-1',
        token: 'AbCdEf123456',
        guestName: 'Honored Guest',
        eventType: 'both',
        maxGuests: 1,
        status: 'created',
        viewCount: 0,
        downloadCount: 0,
        lastViewedAt: null,
        notes: null,
        createdAt: '2026-12-06T00:00:00.000Z',
        updatedAt: '2026-12-06T00:00:00.000Z',
      },
      url: 'https://hafsha-zeeshan.wedding/invite/AbCdEf123456',
    });

    const draft = createLocalDraft('Honored Guest', 'both', 1);
    const synced = await syncOutboxItem(draft.localId, 'http://localhost:3001', 'dt_test', false);

    expect(spy).toHaveBeenCalledWith('http://localhost:3001', 'dt_test', {
      guestName: 'Honored Guest',
      eventType: 'both',
      maxGuests: 1,
      notes: undefined,
      allowDuplicate: false,
    });
    expect(synced.status).toBe('synced');
    expect(synced.syncedUrl).toBe('https://hafsha-zeeshan.wedding/invite/AbCdEf123456');
  });

  it('marks draft as failed without URL on duplicate conflict or offline error', async () => {
    vi.spyOn(mobileApi, 'createMobileInvitation').mockRejectedValue(
      new mobileApi.MobileApiError('DUPLICATE_INVITATION', 'Duplicate exists', 409),
    );

    const draft = createLocalDraft('Zoya Parveen', 'walima', 2);
    await expect(
      syncOutboxItem(draft.localId, 'http://localhost:3001', 'dt_test', false),
    ).rejects.toThrow('Duplicate exists');

    const stored = getOutboxItems().find((i) => i.localId === draft.localId);
    expect(stored?.status).toBe('failed');
    expect(stored?.syncedUrl).toBeUndefined();
    expect(stored?.errorMessage).toBe('Duplicate exists');
  });

  it('verifies device token status cleanly across valid, revoked, and offline responses', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(null, { status: 200 })));
    expect(await mobileApi.verifyDeviceStatus('https://example.com', 'dt_ok')).toBe('valid');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(null, { status: 401 })));
    expect(await mobileApi.verifyDeviceStatus('https://example.com', 'dt_bad')).toBe('revoked');

    vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new Error('Network offline')));
    expect(await mobileApi.verifyDeviceStatus('https://example.com', 'dt_off')).toBe('offline');
    vi.unstubAllGlobals();
  });
});
