import { getDatabase } from './client';
import { DEFAULT_WEDDING_SETTINGS } from '@wedding/contracts';
import crypto from 'crypto';

export function runMigrations(customDb?: ReturnType<typeof getDatabase>) {
  const db = customDb || getDatabase();

  db.exec(`
    CREATE TABLE IF NOT EXISTS devices (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'active',
      last_seen_at TEXT,
      created_at TEXT NOT NULL,
      revoked_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_devices_token_hash ON devices(token_hash);
    CREATE INDEX IF NOT EXISTS idx_devices_status ON devices(status);

    CREATE TABLE IF NOT EXISTS pairing_codes (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_pairing_codes_code ON pairing_codes(code);

    CREATE TABLE IF NOT EXISTS invitations (
      id TEXT PRIMARY KEY,
      token TEXT NOT NULL UNIQUE,
      guest_name TEXT NOT NULL,
      event_type TEXT NOT NULL,
      max_guests INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'created',
      view_count INTEGER NOT NULL DEFAULT 0,
      download_count INTEGER NOT NULL DEFAULT 0,
      last_viewed_at TEXT,
      notes TEXT,
      device_id TEXT REFERENCES devices(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_invitations_token ON invitations(token);
    CREATE INDEX IF NOT EXISTS idx_invitations_event_type ON invitations(event_type);
    CREATE INDEX IF NOT EXISTS idx_invitations_guest_name ON invitations(guest_name);
    CREATE INDEX IF NOT EXISTS idx_invitations_guest_event ON invitations(guest_name, event_type);

    CREATE TABLE IF NOT EXISTS invitation_activities (
      id TEXT PRIMARY KEY,
      invitation_id TEXT NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
      activity_type TEXT NOT NULL,
      user_agent TEXT,
      ip_hash TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_activities_invitation_id ON invitation_activities(invitation_id);
    CREATE INDEX IF NOT EXISTS idx_activities_activity_type ON invitation_activities(activity_type);

    CREATE TABLE IF NOT EXISTS wedding_settings (
      id TEXT PRIMARY KEY,
      version INTEGER NOT NULL DEFAULT 1,
      data TEXT NOT NULL,
      updated_by TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS wedding_settings_history (
      id TEXT PRIMARY KEY,
      version INTEGER NOT NULL,
      data TEXT NOT NULL,
      changed_by TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_settings_history_version ON wedding_settings_history(version);

    CREATE TABLE IF NOT EXISTS app_config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // Safe additive check for device_id column on existing databases
  const columns = db.pragma('table_info(invitations)') as Array<{ name: string }>;
  const hasDeviceId = columns.some((col) => col.name === 'device_id');
  if (!hasDeviceId) {
    db.exec(
      'ALTER TABLE invitations ADD COLUMN device_id TEXT REFERENCES devices(id) ON DELETE SET NULL;',
    );
  }

  // Seed default wedding settings if none exist
  const existingSettings = db
    .prepare('SELECT id FROM wedding_settings WHERE id = ?')
    .get('default');
  if (!existingSettings) {
    const now = new Date().toISOString();
    db.prepare(
      `
      INSERT INTO wedding_settings (id, version, data, updated_by, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    ).run('default', 1, JSON.stringify(DEFAULT_WEDDING_SETTINGS), 'system_seed', now, now);

    db.prepare(
      `
      INSERT INTO wedding_settings_history (id, version, data, changed_by, created_at)
      VALUES (?, ?, ?, ?, ?)
    `,
    ).run(crypto.randomUUID(), 1, JSON.stringify(DEFAULT_WEDDING_SETTINGS), 'system_seed', now);
  }

  return true;
}

if (require.main === module) {
  // eslint-disable-next-line no-console
  console.info('Running database migrations...');
  runMigrations();
  // eslint-disable-next-line no-console
  console.info('Database migrations completed successfully.');
}
