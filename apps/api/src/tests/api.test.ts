import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import crypto from 'crypto';
import { createApp } from '../app';
import { runMigrations } from '../db/migrate';
import { getDatabase, closeDatabase } from '../db/client';

describe('API Integration & Architecture Tests', () => {
  let app: ReturnType<typeof createApp>;
  let adminSecret: string;
  let pairingCode: string;
  let deviceToken: string;
  let deviceId: string;
  let testInvitationId: string;
  let testInvitationToken: string;

  beforeAll(() => {
    adminSecret = crypto.randomBytes(16).toString('hex');
    process.env.ADMIN_TOKEN_SECRET = adminSecret;
    process.env.GUEST_WEB_URL = 'https://wedding.example.com';
    process.env.DATABASE_PATH = ':memory:';

    // In-memory test database
    getDatabase(':memory:');
    runMigrations();
    app = createApp();
  });

  afterAll(() => {
    closeDatabase();
  });

  describe('Health & Basics', () => {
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
  });

  describe('Device Pairing & Mobile Authentication', () => {
    it('Admin generates a one-time device pairing code', async () => {
      const res = await app.request('/api/admin/devices/pairing-code', {
        method: 'POST',
        headers: { 'x-admin-token': adminSecret },
      });
      expect(res.status).toBe(200);

      const json = (await res.json()) as {
        success: boolean;
        data: { code: string; expiresAt: string };
      };
      expect(json.success).toBe(true);
      expect(json.data.code).toMatch(/^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);

      pairingCode = json.data.code;
    });

    it('Mobile device pairs using the one-time code', async () => {
      const res = await app.request('/api/auth/pair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pairingCode,
          deviceName: "Dad's Galaxy S24",
        }),
      });
      expect(res.status).toBe(200);

      const json = (await res.json()) as {
        success: boolean;
        data: { deviceId: string; deviceToken: string; deviceName: string };
      };
      expect(json.success).toBe(true);
      expect(json.data.deviceToken).toMatch(/^dt_[0-9a-f]{64}$/);
      expect(json.data.deviceName).toBe("Dad's Galaxy S24");

      deviceId = json.data.deviceId;
      deviceToken = json.data.deviceToken;
    });

    it('Reject reuse of an already-used pairing code', async () => {
      const res = await app.request('/api/auth/pair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pairingCode,
          deviceName: 'Another Phone',
        }),
      });
      expect(res.status).toBe(410);

      const json = (await res.json()) as { success: boolean; error: { code: string } };
      expect(json.success).toBe(false);
      expect(json.error.code).toBe('PAIRING_CODE_USED');
    });

    it('Verify device authentication endpoint', async () => {
      const res = await app.request('/api/auth/verify', {
        headers: { Authorization: `Bearer ${deviceToken}` },
      });
      expect(res.status).toBe(200);

      const json = (await res.json()) as { success: boolean; data: { status: string } };
      expect(json.success).toBe(true);
      expect(json.data.status).toBe('active');
    });

    it('Mobile device pairs using ADMIN_TOKEN_SECRET directly without generating a pairing code', async () => {
      const res = await app.request('/api/auth/pair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: adminSecret,
          deviceName: "Mom's Phone",
        }),
      });
      expect(res.status).toBe(200);
      const json = (await res.json()) as {
        success: boolean;
        data: { deviceToken: string; deviceName: string };
      };
      expect(json.success).toBe(true);
      expect(json.data.deviceToken).toMatch(/^dt_[0-9a-f]{64}$/);
      expect(json.data.deviceName).toBe("Mom's Phone");
    });

    it('Admin sets a custom dynamic mobile password and allows open mode pairing', async () => {
      const customPass = crypto.randomBytes(6).toString('hex');
      const wrongPass = crypto.randomBytes(6).toString('hex');
      const openPass = crypto.randomBytes(6).toString('hex');

      const setRes = await app.request('/api/admin/devices/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminSecret,
        },
        body: JSON.stringify({ password: customPass }),
      });
      expect(setRes.status).toBe(200);

      const pairRes = await app.request('/api/auth/pair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: customPass,
          deviceName: 'Brother Phone',
        }),
      });
      expect(pairRes.status).toBe(200);

      // Wrong password rejected unless open mode
      const badRes = await app.request('/api/auth/pair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: wrongPass,
          deviceName: 'Test Phone',
        }),
      });
      expect(badRes.status).toBe(401);

      // Enable ultra-simple open dynamic password ('*')
      const openRes = await app.request('/api/admin/devices/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminSecret,
        },
        body: JSON.stringify({ password: '*' }),
      });
      expect(openRes.status).toBe(200);

      const openPair = await app.request('/api/auth/pair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: openPass,
          deviceName: 'Uncle Phone',
        }),
      });
      expect(openPair.status).toBe(200);
    });
  });

  describe('Mobile Invitation Creation & Duplicate Prevention', () => {
    it('Creates an invitation from paired mobile device', async () => {
      const res = await app.request('/api/mobile/invitations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${deviceToken}`,
        },
        body: JSON.stringify({
          guestName: 'Uncle Tariq & Family',
          eventType: 'baraat',
          maxGuests: 4,
          notes: 'Paternal uncle',
        }),
      });
      expect(res.status).toBe(201);

      const json = (await res.json()) as {
        success: boolean;
        data: { invitation: { id: string; token: string; status: string }; url: string };
      };
      expect(json.success).toBe(true);
      expect(json.data.invitation.status).toBe('created');
      expect(json.data.url).toContain('/invite/');

      testInvitationId = json.data.invitation.id;
      testInvitationToken = json.data.invitation.token;
    });

    it('Rejects duplicate invitation for same guest and event type', async () => {
      const res = await app.request('/api/mobile/invitations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${deviceToken}`,
        },
        body: JSON.stringify({
          guestName: 'uncle tariq & family', // case-insensitive check
          eventType: 'baraat',
          maxGuests: 4,
        }),
      });
      expect(res.status).toBe(409);

      const json = (await res.json()) as {
        success: boolean;
        error: { code: string; message: string; existing: { token: string } };
      };
      expect(json.success).toBe(false);
      expect(json.error.code).toBe('DUPLICATE_INVITATION');
      expect(json.error.existing.token).toBe(testInvitationToken);
    });

    it('Logs share sheet opened event and advances status to share_opened', async () => {
      const res = await app.request(`/api/mobile/invitations/${testInvitationId}/shared`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${deviceToken}`,
        },
      });
      expect(res.status).toBe(200);

      const json = (await res.json()) as {
        success: boolean;
        data: { status: string };
      };
      expect(json.success).toBe(true);
      expect(json.data.status).toBe('share_opened');
    });

    it('Lists device invitations with enriched canonical guest URLs', async () => {
      const res = await app.request('/api/mobile/invitations', {
        headers: {
          Authorization: `Bearer ${deviceToken}`,
        },
      });
      expect(res.status).toBe(200);

      const json = (await res.json()) as {
        success: boolean;
        data: Array<{ token: string; url: string; status: string }>;
      };
      expect(json.success).toBe(true);
      expect(json.data.length).toBeGreaterThanOrEqual(1);
      expect(json.data[0]?.token).toBe(testInvitationToken);
      expect(json.data[0]?.url).toContain(`/invite/${testInvitationToken}`);
      expect(json.data[0]?.status).toBe('share_opened');
    });

    it('Derives HTTPS domain from forwarded headers when GUEST_WEB_URL is unset', async () => {
      const prevUrl = process.env.GUEST_WEB_URL;
      delete process.env.GUEST_WEB_URL;
      try {
        const res = await app.request('/api/mobile/invitations', {
          headers: {
            Authorization: `Bearer ${deviceToken}`,
            'x-forwarded-host': 'wedding.bot-keep.xyz',
            'x-forwarded-proto': 'https',
          },
        });
        expect(res.status).toBe(200);
        const json = (await res.json()) as { data: Array<{ url: string }> };
        expect(json.data[0]?.url).toBe(
          `https://wedding.bot-keep.xyz/invite/${testInvitationToken}`,
        );
      } finally {
        if (prevUrl !== undefined) process.env.GUEST_WEB_URL = prevUrl;
      }
    });
  });

  describe('WhatsApp Link Preview Bot Crawler vs Human Guest View', () => {
    it('WhatsApp / Facebook link preview crawler DOES NOT increment viewCount', async () => {
      // Simulate WhatsApp link preview bot
      const res = await app.request(`/api/invitations/${testInvitationToken}`, {
        headers: {
          'user-agent':
            'WhatsApp/2.24.12.78 I (facebookexternalhit/1.1; +http://www.facebook.com/externalhit_uatext.php)',
        },
      });
      expect(res.status).toBe(200);

      const json = (await res.json()) as {
        success: boolean;
        data: { viewCount: number; status: string };
      };
      expect(json.success).toBe(true);
      // View count must remain 0 and status must NOT be 'viewed'
      expect(json.data.viewCount).toBe(0);
      expect(json.data.status).toBe('share_opened');
    });

    it('Real guest browser visit DOES increment viewCount and advances status to viewed', async () => {
      // Simulate real user browser (Chrome on Android)
      const res = await app.request(`/api/invitations/${testInvitationToken}`, {
        headers: {
          'user-agent':
            'Mozilla/5.0 (Linux; Android 14; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36',
        },
      });
      expect(res.status).toBe(200);

      const json = (await res.json()) as {
        success: boolean;
        data: { viewCount: number; status: string };
      };
      expect(json.success).toBe(true);
      // View count incremented to 1 and status advanced to 'viewed'
      expect(json.data.viewCount).toBe(1);
      expect(json.data.status).toBe('viewed');
    });

    it('Recording download updates status to downloaded', async () => {
      const res = await app.request(`/api/invitations/${testInvitationToken}/download`, {
        method: 'POST',
      });
      expect(res.status).toBe(200);

      const json = (await res.json()) as {
        success: boolean;
        data: { downloadCount: number; status: string };
      };
      expect(json.success).toBe(true);
      expect(json.data.downloadCount).toBe(1);
      expect(json.data.status).toBe('downloaded');
    });

    it('Blank guestName defaults to Honored Guest and supports eventType both', async () => {
      const createRes = await app.request('/api/admin/invitations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminSecret,
        },
        body: JSON.stringify({
          guestName: '',
          eventType: 'both',
        }),
      });
      expect(createRes.status).toBe(201);
      const createJson = (await createRes.json()) as {
        success: boolean;
        data: { token: string; guestName: string; eventType: string };
      };
      expect(createJson.data.guestName).toBe('Honored Guest');
      expect(createJson.data.eventType).toBe('both');

      const pubRes = await app.request(`/api/invitations/${createJson.data.token}`);
      expect(pubRes.status).toBe(200);
      const pubJson = (await pubRes.json()) as {
        success: boolean;
        data: {
          guestName: string;
          personalizedGreeting: string;
          webGreeting: string;
          eventType: string;
          eventTitle: string;
          settings: {
            rsvp: { brideRsvpNames?: string; groomRsvpNames?: string };
          };
        };
      };
      expect(pubJson.data.guestName).toBe('Honored Guest');
      expect(pubJson.data.personalizedGreeting).toBe('Honored Guest');
      expect(pubJson.data.webGreeting).toBe('Honored Guest');
      expect(pubJson.data.eventType).toBe('both');
      expect(pubJson.data.eventTitle).toBe('Nikaah, Baraat & Tuaam-e-Walima');
      expect(pubJson.data.settings.rsvp.brideRsvpNames).toContain('Rizwan Sadiq');
      expect(pubJson.data.settings.rsvp.groomRsvpNames).toContain('Md Jalal');
    });

    it('Admin list combines search and eventType filters simultaneously', async () => {
      const resBoth = await app.request('/api/admin/invitations?search=Honored&eventType=both', {
        headers: { 'x-admin-token': adminSecret },
      });
      expect(resBoth.status).toBe(200);
      const bothJson = (await resBoth.json()) as {
        success: boolean;
        data: Array<{ guestName: string; eventType: string }>;
      };
      expect(bothJson.data.length).toBeGreaterThanOrEqual(1);
      expect(
        bothJson.data.every((i) => i.eventType === 'both' && /honored/i.test(i.guestName)),
      ).toBe(true);

      const resBaraat = await app.request(
        '/api/admin/invitations?search=Honored&eventType=baraat',
        {
          headers: { 'x-admin-token': adminSecret },
        },
      );
      expect(resBaraat.status).toBe(200);
      const baraatJson = (await resBaraat.json()) as {
        success: boolean;
        data: Array<{ guestName: string; eventType: string }>;
      };
      expect(baraatJson.data).toHaveLength(0);
    });

    it('Downloads a valid WAL-safe SQLite database backup', async () => {
      const res = await app.request('/api/admin/backup', {
        headers: { 'x-admin-token': adminSecret },
      });
      expect(res.status).toBe(200);
      expect(res.headers.get('content-disposition')).toContain('wedding-backup-');
      const buf = new Uint8Array(await res.arrayBuffer());
      const header = new TextDecoder().decode(buf.slice(0, 16));
      expect(header).toBe('SQLite format 3\0');
    });
  });

  describe('Device Revocation by Admin', () => {
    it('Admin lists paired devices', async () => {
      const res = await app.request('/api/admin/devices', {
        headers: { 'x-admin-token': adminSecret },
      });
      expect(res.status).toBe(200);

      const json = (await res.json()) as {
        success: boolean;
        data: Array<{ id: string; name: string; status: string }>;
      };
      expect(json.success).toBe(true);
      expect(json.data.some((d) => d.id === deviceId && d.status === 'active')).toBe(true);
    });

    it('Admin revokes the device', async () => {
      const res = await app.request(`/api/admin/devices/${deviceId}/revoke`, {
        method: 'POST',
        headers: { 'x-admin-token': adminSecret },
      });
      expect(res.status).toBe(200);

      const json = (await res.json()) as {
        success: boolean;
        data: { status: string };
      };
      expect(json.success).toBe(true);
      expect(json.data.status).toBe('revoked');
    });

    it('Subsequent mobile requests with revoked token return 401 DEVICE_REVOKED', async () => {
      const res = await app.request('/api/mobile/invitations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${deviceToken}`,
        },
        body: JSON.stringify({
          guestName: 'Auntie Fatima',
          eventType: 'walima',
        }),
      });
      expect(res.status).toBe(401);

      const json = (await res.json()) as {
        success: boolean;
        error: { code: string };
      };
      expect(json.success).toBe(false);
      expect(json.error.code).toBe('DEVICE_REVOKED');
    });
  });
});
