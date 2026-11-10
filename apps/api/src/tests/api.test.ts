import { describe, it, expect, beforeAll } from 'vitest';
import { createApp } from '../app';
import { runMigrations } from '../db/migrate';
import { getDatabase } from '../db/client';

describe('API Integration Tests', () => {
  let app: ReturnType<typeof createApp>;

  beforeAll(() => {
    // Initialize in-memory or test database
    getDatabase(':memory:');
    runMigrations();
    app = createApp();
  });

  it('GET /health returns status ok and database connection', async () => {
    const res = await app.request('/health');
    expect(res.status).toBe(200);

    const json = (await res.json()) as { status: string; database: string; version: string };
    expect(json.status).toBe('ok');
    expect(json.database).toBe('connected');
    expect(json.version).toBe('1.0.0');
  });

  it('GET / returns welcome metadata', async () => {
    const res = await app.request('/');
    expect(res.status).toBe(200);

    const json = (await res.json()) as { name: string; status: string };
    expect(json.name).toContain('Wedding Invitation API');
    expect(json.status).toBe('active');
  });

  it('GET /api/invitations/invalid-token returns 400', async () => {
    const res = await app.request('/api/invitations/short');
    expect(res.status).toBe(400);

    const json = (await res.json()) as { success: boolean; error: { code: string } };
    expect(json.success).toBe(false);
    expect(json.error.code).toBe('INVALID_TOKEN');
  });

  it('GET /api/invitations/ValidNonExistent123 returns 404', async () => {
    const res = await app.request('/api/invitations/ValidNonExistent123');
    expect(res.status).toBe(404);

    const json = (await res.json()) as { success: boolean; error: { code: string } };
    expect(json.success).toBe(false);
    expect(json.error.code).toBe('NOT_FOUND');
  });
});
