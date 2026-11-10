import { EventType, Invitation } from '@wedding/contracts';
import { createMobileInvitation, MobileApiError } from './api';

export interface OutboxItem {
  localId: string;
  guestName: string;
  eventType: EventType;
  maxGuests: number;
  notes?: string;
  status: 'pending_sync' | 'syncing' | 'synced' | 'failed';
  errorMessage?: string;
  createdAt: string;
  syncedInvitation?: Invitation;
  syncedUrl?: string;
}

// In-memory outbox registry
let outboxItems: OutboxItem[] = [];

export function getOutboxItems(): OutboxItem[] {
  return [...outboxItems];
}

export function createLocalDraft(
  guestName: string,
  eventType: EventType,
  maxGuests: number = 1,
  notes?: string,
): OutboxItem {
  const item: OutboxItem = {
    localId: `draft_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    guestName: guestName.trim(),
    eventType,
    maxGuests,
    notes: notes?.trim() || undefined,
    status: 'pending_sync',
    createdAt: new Date().toISOString(),
  };

  outboxItems = [item, ...outboxItems];
  return item;
}

export async function syncOutboxItem(
  localId: string,
  serverUrl: string,
  deviceToken: string,
  allowDuplicate = false,
): Promise<OutboxItem> {
  const item = outboxItems.find((i) => i.localId === localId);
  if (!item) {
    throw new Error('Draft not found in outbox');
  }

  item.status = 'syncing';
  item.errorMessage = undefined;

  try {
    const result = await createMobileInvitation(serverUrl, deviceToken, {
      guestName: item.guestName,
      eventType: item.eventType,
      maxGuests: item.maxGuests,
      notes: item.notes,
      allowDuplicate,
    });

    item.status = 'synced';
    item.syncedInvitation = result.invitation;
    item.syncedUrl = result.url;
    return item;
  } catch (err: unknown) {
    item.status = 'failed';
    if (err instanceof MobileApiError) {
      item.errorMessage = err.message;
    } else if (err instanceof Error) {
      item.errorMessage = err.message;
    } else {
      item.errorMessage = 'Network connection failed. Device is offline.';
    }
    throw err;
  }
}

export function removeOutboxItem(localId: string): void {
  outboxItems = outboxItems.filter((i) => i.localId !== localId);
}
