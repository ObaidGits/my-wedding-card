import { z } from 'zod';

export const EVENT_TYPES = ['baraat', 'walima'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const INVITATION_STATUSES = ['created', 'sent', 'viewed', 'downloaded'] as const;
export type InvitationStatus = (typeof INVITATION_STATUSES)[number];

export const ACTIVITY_TYPES = ['view', 'download', 'share'] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

// Input Validation Schemas
export const createInvitationSchema = z.object({
  guestName: z
    .string()
    .trim()
    .min(2, { message: 'Guest name must be at least 2 characters long' })
    .max(100, { message: 'Guest name must be 100 characters or fewer' }),
  eventType: z.enum(EVENT_TYPES, {
    errorMap: () => ({ message: 'Event type must be either "baraat" or "walima"' }),
  }),
  maxGuests: z.number().int().positive().max(20).default(1),
  notes: z.string().trim().max(500).optional(),
});

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;

export const updateInvitationSchema = createInvitationSchema.partial().extend({
  status: z.enum(INVITATION_STATUSES).optional(),
});

export type UpdateInvitationInput = z.infer<typeof updateInvitationSchema>;

// Invitation Entity Model
export interface Invitation {
  id: string;
  token: string;
  guestName: string;
  eventType: EventType;
  maxGuests: number;
  status: InvitationStatus;
  viewCount: number;
  downloadCount: number;
  lastViewedAt: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

// Public-safe view for guest web (Never exposes sensitive database IDs or internal notes)
export interface InvitationPublicView {
  token: string;
  guestName: string;
  eventType: EventType;
  eventTitle: string;
  coupleNames: string;
  status: InvitationStatus;
  viewCount: number;
  downloadCount: number;
  createdAt: string;
}

// Analytics and summary statistics
export interface InvitationStats {
  totalInvitations: number;
  baraatCount: number;
  walimaCount: number;
  totalViews: number;
  totalDownloads: number;
  recentCreatedCount: number;
}

// Activity Log Model
export interface InvitationActivity {
  id: string;
  invitationId: string;
  activityType: ActivityType;
  userAgent?: string | null;
  ipHash?: string | null;
  createdAt: string;
}

// API Response Envelopes
export interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
