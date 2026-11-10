import { getDatabase } from './client';

export function runMigrations(customDb?: ReturnType<typeof getDatabase>) {
  const db = customDb || getDatabase();

  db.exec(`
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
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_invitations_token ON invitations(token);
    CREATE INDEX IF NOT EXISTS idx_invitations_event_type ON invitations(event_type);
    CREATE INDEX IF NOT EXISTS idx_invitations_guest_name ON invitations(guest_name);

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
  `);

  return true;
}

if (require.main === module) {
  // eslint-disable-next-line no-console
  console.info('Running database migrations...');
  runMigrations();
  // eslint-disable-next-line no-console
  console.info('Database migrations completed successfully.');
}
