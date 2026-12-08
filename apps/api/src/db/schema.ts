import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';

export const devices = sqliteTable(
  'devices',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    tokenHash: text('token_hash').notNull().unique(),
    status: text('status').notNull().default('active'), // 'active' | 'revoked'
    lastSeenAt: text('last_seen_at'),
    createdAt: text('created_at').notNull(),
    revokedAt: text('revoked_at'),
  },
  (table) => [
    index('idx_devices_token_hash').on(table.tokenHash),
    index('idx_devices_status').on(table.status),
  ],
);

export const pairingCodes = sqliteTable(
  'pairing_codes',
  {
    id: text('id').primaryKey(),
    code: text('code').notNull().unique(),
    expiresAt: text('expires_at').notNull(),
    usedAt: text('used_at'),
    createdAt: text('created_at').notNull(),
  },
  (table) => [index('idx_pairing_codes_code').on(table.code)],
);

export const invitations = sqliteTable(
  'invitations',
  {
    id: text('id').primaryKey(),
    token: text('token').notNull().unique(),
    guestName: text('guest_name').notNull(),
    eventType: text('event_type').notNull(), // 'baraat' | 'walima'
    maxGuests: integer('max_guests').notNull().default(1),
    status: text('status').notNull().default('created'), // 'created' | 'share_opened' | 'viewed' | 'downloaded'
    viewCount: integer('view_count').notNull().default(0),
    downloadCount: integer('download_count').notNull().default(0),
    lastViewedAt: text('last_viewed_at'),
    notes: text('notes'),
    deviceId: text('device_id').references(() => devices.id, { onDelete: 'set null' }),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    index('idx_invitations_token').on(table.token),
    index('idx_invitations_event_type').on(table.eventType),
    index('idx_invitations_guest_name').on(table.guestName),
    index('idx_invitations_guest_event').on(table.guestName, table.eventType),
  ],
);

export const invitationActivities = sqliteTable(
  'invitation_activities',
  {
    id: text('id').primaryKey(),
    invitationId: text('invitation_id')
      .notNull()
      .references(() => invitations.id, { onDelete: 'cascade' }),
    activityType: text('activity_type').notNull(), // 'invitation_created' | 'share_sheet_opened' | 'guest_view' | 'card_download' | 'bot_crawl'
    userAgent: text('user_agent'),
    ipHash: text('ip_hash'), // SHA-256 anonymized hash for privacy
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    index('idx_activities_invitation_id').on(table.invitationId),
    index('idx_activities_activity_type').on(table.activityType),
  ],
);

export const weddingSettings = sqliteTable('wedding_settings', {
  id: text('id').primaryKey(), // 'default' singleton
  version: integer('version').notNull().default(1),
  data: text('data').notNull(), // JSON stringified WeddingSettings
  updatedBy: text('updated_by'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const weddingSettingsHistory = sqliteTable(
  'wedding_settings_history',
  {
    id: text('id').primaryKey(),
    version: integer('version').notNull(),
    data: text('data').notNull(),
    changedBy: text('changed_by'),
    createdAt: text('created_at').notNull(),
  },
  (table) => [index('idx_settings_history_version').on(table.version)],
);

export const appConfig = sqliteTable('app_config', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: text('updated_at').notNull(),
});
