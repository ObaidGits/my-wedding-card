import { serve } from '@hono/node-server';
import { createApp } from './app';
import { runMigrations } from './db/migrate';
import { ensureWebBundlesUpToDate } from './utils/ensure-web-bundles';
import dotenv from 'dotenv';
import path from 'path';

// Load container/repo root .env and local apps/api/.env
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config();

const port = Number(process.env.SERVER_PORT || process.env.PORT) || 3001;
const host = process.env.API_HOST || '0.0.0.0';

// Ensure web bundles match synced source before mounting static routes
ensureWebBundlesUpToDate();

// Ensure database schema is migrated
try {
  runMigrations();
} catch (err) {
  // eslint-disable-next-line no-console
  console.error('Failed to run database migrations:', err);
}

const app = createApp();

// eslint-disable-next-line no-console
console.info(`Starting Wedding API server on http://${host}:${port}`);

serve({
  fetch: app.fetch,
  port,
  hostname: host,
});
