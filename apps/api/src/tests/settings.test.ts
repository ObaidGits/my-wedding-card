/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { createApp } from '../app';
import { getDatabase, closeDatabase } from '../db/client';
import { runMigrations } from '../db/migrate';
import { clearSettingsCache } from '../services/settings';
import { DEFAULT_WEDDING_SETTINGS } from '@wedding/contracts';

describe('Wedding Settings & Single Source of Truth Tests', () => {
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    // Reset to isolated memory database
    closeDatabase();
    getDatabase(':memory:');
    runMigrations();
    clearSettingsCache();
    app = createApp();
  });

  afterAll(() => {
    closeDatabase();
  });

  it('GET /api/settings/public returns public settings with demo flag and sanitized data', async () => {
    const res = await app.request('/api/settings/public');
    expect(res.status).toBe(200);

    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.isDemo).toBe(false);
    expect(body.data.couple.coupleDisplayName).toBe('Zeeshan & Hafsha');
    expect(body.data.baraat.hallName).toBe('ALISHA ASHIYANA');
    expect(body.data.walima.hallName).toBe('GULSHAN HALL');
  });

  it('GET /api/admin/settings returns the complete wedding settings and version', async () => {
    const res = await app.request('/api/admin/settings');
    expect(res.status).toBe(200);

    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.version).toBe(1);
    expect(body.data.settings.couple.groomFullName).toBe('Obaidullah Zeeshan');
    expect(body.data.settings.couple.brideFullName).toBe('Hafsha Imtiaz');
    expect(body.data.settings.couple.groomDisplayName).toBe('Zeeshan');
    expect(body.data.settings.couple.brideDisplayName).toBe('Hafsha');
  });

  it('PUT /api/admin/settings updates settings, increments version, and stores audit history', async () => {
    const updated = {
      ...DEFAULT_WEDDING_SETTINGS,
      isDemo: false,
      couple: {
        ...DEFAULT_WEDDING_SETTINGS.couple,
        groomFullName: 'Zeeshan Ahmed',
        groomDisplayName: 'Zeeshan',
        brideFullName: 'Hafsha Khatoon',
        brideDisplayName: 'Hafsha',
        coupleDisplayName: 'Hafsha & Zeeshan',
      },
      baraat: {
        ...DEFAULT_WEDDING_SETTINGS.baraat,
        hallName: 'Royal Palace Banquet',
        address: '8A Park Street',
        cityStatePin: 'Kolkata - 700016',
      },
    };

    const putRes = await app.request('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-user': 'chief_editor',
      },
      body: JSON.stringify(updated),
    });

    expect(putRes.status).toBe(200);
    const putBody = (await putRes.json()) as any;
    expect(putBody.success).toBe(true);
    expect(putBody.data.version).toBe(2);
    expect(putBody.data.settings.couple.coupleDisplayName).toBe('Hafsha & Zeeshan');
    expect(putBody.data.settings.isDemo).toBe(false);

    // Verify history recorded
    const histRes = await app.request('/api/admin/settings/history');
    expect(histRes.status).toBe(200);
    const histBody = (await histRes.json()) as any;
    expect(histBody.success).toBe(true);
    expect(histBody.data.length).toBeGreaterThanOrEqual(1);
    expect(histBody.data[0].version).toBe(2);
    expect(histBody.data[0].changedBy).toBe('chief_editor');
  });

  it('GET /api/invitations/:token dynamically reflects updated settings without changing invitation records', async () => {
    // 1. Create an invitation
    const createRes = await app.request('/api/admin/invitations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guestName: 'Dr. Tariq Anwar',
        eventType: 'baraat',
      }),
    });
    expect(createRes.status).toBe(201);
    const createBody = (await createRes.json()) as any;
    const token = createBody.data.token;

    // 2. Fetch invitation before settings change: reflects default demo values
    const guestRes1 = await app.request(`/api/invitations/${token}`);
    expect(guestRes1.status).toBe(200);
    const guestData1 = ((await guestRes1.json()) as any).data;
    expect(guestData1.coupleNames).toBe('Zeeshan & Hafsha');
    expect(guestData1.eventDetails.hallName).toBe('ALISHA ASHIYANA');
    expect(guestData1.personalizedGreeting).toBe('Dr. Tariq Anwar & Family');
    expect(guestData1.webGreeting).toBe('Dear Dr. Tariq Anwar');

    // 3. Update settings in Admin
    const updated = {
      ...DEFAULT_WEDDING_SETTINGS,
      couple: {
        ...DEFAULT_WEDDING_SETTINGS.couple,
        coupleDisplayName: 'Zeeshan Weds Hafsha',
      },
      baraat: {
        ...DEFAULT_WEDDING_SETTINGS.baraat,
        hallName: 'Gulshan Garden Banquet',
      },
      rsvp: {
        ...DEFAULT_WEDDING_SETTINGS.rsvp,
        greetingStyle: 'cordial',
        visibility: 'hidden',
        groomContactPhone: '+91 98765 43210',
      },
    };

    await app.request('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    });

    // 4. Re-fetch invitation: dynamically shows updated couple name, hall name, greeting style, and masked RSVP!
    const guestRes2 = await app.request(`/api/invitations/${token}`);
    expect(guestRes2.status).toBe(200);
    const guestData2 = ((await guestRes2.json()) as any).data;
    expect(guestData2.coupleNames).toBe('Zeeshan Weds Hafsha');
    expect(guestData2.eventDetails.hallName).toBe('Gulshan Garden Banquet');
    expect(guestData2.personalizedGreeting).toBe('Dr. Tariq Anwar');
    expect(guestData2.webGreeting).toBe('Dear Dr. Tariq Anwar');
    // RSVP masked because visibility is hidden
    expect(guestData2.settings.rsvp.groomContactPhone).toBe('+91 ** **** ****');
    expect(guestData2.eventDetails.rsvpContact).toBe('+91 ** **** ****');
  });

  it('POST /api/admin/settings/reset restores default demo settings', async () => {
    // Make a change
    const mod = {
      ...DEFAULT_WEDDING_SETTINGS,
      couple: {
        ...DEFAULT_WEDDING_SETTINGS.couple,
        coupleDisplayName: 'Custom Couple',
      },
    };
    await app.request('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mod),
    });

    // Reset
    const resetRes = await app.request('/api/admin/settings/reset', { method: 'POST' });
    expect(resetRes.status).toBe(200);
    const resetBody = (await resetRes.json()) as any;
    expect(resetBody.data.settings.couple.coupleDisplayName).toBe('Zeeshan & Hafsha');
    expect(resetBody.data.settings.isDemo).toBe(false);
  });
});
