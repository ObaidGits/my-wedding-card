import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';

export const invitations = sqliteTable(
  'invitations',
  {
    id: text('id').primaryKey(),
    token: text('token').notNull().unique(),
    guestName: text('guest_name').notNull(),
    eventType: text('event_type').notNull(), // 'baraat' | 'walima'
    maxGuests: integer('max_guests').notNull().default(1),
    status: text('status').notNull().default('created'),
    viewCount: integer('view_count').notNull().default(0),
    downloadCount: integer('download_count').notNull().default(0),
    lastViewedAt: text('last_viewed_at'),
    notes: text('notes'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    index('idx_invitations_token').on(table.token),
    index('idx_invitations_event_type').on(table.eventType),
    index('idx_invitations_guest_name').on(table.guestName),
  ],
);

export const invitationActivities = sqliteTable(
  'invitation_activities',
  {
    id: text('id').primaryKey(),
    invitationId: text('invitation_id')
      .notNull()
      .references(() => invitations.id, { onDelete: 'cascade' }),
    activityType: text('activity_type').notNull(), // 'view' | 'download' | 'share'
    userAgent: text('user_agent'),
    ipHash: text('ip_hash'), // SHA-256 anonymized hash for privacy
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    index('idx_activities_invitation_id').on(table.invitationId),
    index('idx_activities_activity_type').on(table.activityType),
  ],
);
