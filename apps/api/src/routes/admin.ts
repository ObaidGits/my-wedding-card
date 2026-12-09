import { Hono } from 'hono';
import { db, getDatabase } from '../db/client';
import {
  invitations,
  invitationActivities,
  pairingCodes,
  devices,
  weddingSettingsHistory,
  appConfig,
} from '../db/schema';
import { eq, like, desc, and, sql } from 'drizzle-orm';
import { createInvitationSchema, InvitationStats, DeviceView } from '@wedding/contracts';
import { generateSecureToken, generatePairingCode } from '@wedding/shared';
import { getCurrentSettings, updateSettings, resetSettingsToDefault } from '../services/settings';
import crypto from 'crypto';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';

export const adminRouter = new Hono();

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// Authorization middleware for admin endpoints
adminRouter.use('*', async (c, next) => {
  const secret = process.env.ADMIN_TOKEN_SECRET?.trim() || '';
  const token = (
    c.req.header('x-admin-token') ||
    c.req.header('authorization')?.replace(/^Bearer\s+/i, '') ||
    ''
  ).trim();

  // Fail closed in production when secret is missing; verify with constant-time compare when configured
  const requiresAuth = Boolean(secret) || process.env.NODE_ENV === 'production';
  if (requiresAuth && (!secret || !token || !constantTimeEquals(token, secret))) {
    return c.json(
      {
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Valid admin credentials are required.' },
      },
      401,
    );
  }

  return await next();
});

// List all invitations with optional search and filtering
adminRouter.get('/invitations', async (c) => {
  const search = c.req.query('search')?.trim();
  const eventType = c.req.query('eventType')?.trim();

  const conditions = [];
  if (search) {
    conditions.push(like(invitations.guestName, `%${search}%`));
  }
  if (eventType === 'baraat' || eventType === 'walima' || eventType === 'both') {
    conditions.push(eq(invitations.eventType, eventType));
  }

  let query = db.select().from(invitations).$dynamic();
  if (conditions.length > 0) {
    query = query.where(and(...conditions));
  }

  const results = await query.orderBy(desc(invitations.createdAt)).all();

  return c.json({
    success: true,
    data: results,
    meta: {
      total: results.length,
    },
  });
});

// Create a new invitation (with duplicate check)
adminRouter.post('/invitations', async (c) => {
  try {
    const body = await c.req.json();
    const parsed = createInvitationSchema.safeParse(body);

    if (!parsed.success) {
      return c.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid invitation payload',
            details: parsed.error.format(),
          },
        },
        400,
      );
    }

    const { guestName, eventType, maxGuests, notes } = parsed.data;
    const cleanGuestName = guestName.trim();

    // Check for duplicate invitation
    const existing = await db
      .select()
      .from(invitations)
      .where(
        and(
          sql`LOWER(${invitations.guestName}) = LOWER(${cleanGuestName})`,
          eq(invitations.eventType, eventType),
        ),
      )
      .get();

    if (existing && !body.allowDuplicate) {
      return c.json(
        {
          success: false,
          error: {
            code: 'DUPLICATE_INVITATION',
            message: `An invitation for "${cleanGuestName}" (${eventType}) already exists.`,
            existing: {
              id: existing.id,
              token: existing.token,
              guestName: existing.guestName,
              eventType: existing.eventType,
              status: existing.status,
              createdAt: existing.createdAt,
            },
          },
        },
        409,
      );
    }

    const now = new Date().toISOString();
    const token = generateSecureToken(12);
    const id = crypto.randomUUID();

    const newRecord = {
      id,
      token,
      guestName: cleanGuestName,
      eventType,
      maxGuests: maxGuests ?? 1,
      status: 'created',
      viewCount: 0,
      downloadCount: 0,
      lastViewedAt: null,
      notes: notes || null,
      deviceId: null,
      createdAt: now,
      updatedAt: now,
    };

    const sqliteDb = getDatabase();
    sqliteDb.transaction(() => {
      db.insert(invitations).values(newRecord).run();

      db.insert(invitationActivities)
        .values({
          id: crypto.randomUUID(),
          invitationId: id,
          activityType: 'invitation_created',
          userAgent: 'Admin Dashboard',
          ipHash: null,
          createdAt: now,
        })
        .run();
    })();

    return c.json(
      {
        success: true,
        data: newRecord,
      },
      201,
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create invitation';
    return c.json(
      {
        success: false,
        error: { code: 'INTERNAL_ERROR', message },
      },
      500,
    );
  }
});

// Analytics & Dashboard Stats
adminRouter.get('/stats', async (c) => {
  const allInvitations = await db.select().from(invitations).all();

  const stats: InvitationStats = {
    totalInvitations: allInvitations.length,
    baraatCount: allInvitations.filter((i) => i.eventType === 'baraat').length,
    walimaCount: allInvitations.filter((i) => i.eventType === 'walima').length,
    bothCount: allInvitations.filter((i) => i.eventType === 'both').length,
    totalViews: allInvitations.reduce((sum, i) => sum + i.viewCount, 0),
    totalDownloads: allInvitations.reduce((sum, i) => sum + i.downloadCount, 0),
    recentCreatedCount: allInvitations.filter((i) => {
      const created = new Date(i.createdAt).getTime();
      const past24h = Date.now() - 24 * 60 * 60 * 1000;
      return created >= past24h;
    }).length,
  };

  return c.json({
    success: true,
    data: stats,
  });
});

// CSV Export
adminRouter.get('/export', async (c) => {
  const items = await db.select().from(invitations).orderBy(desc(invitations.createdAt)).all();

  const headers = [
    'Token',
    'Guest Name',
    'Event Type',
    'Max Guests',
    'Status',
    'Views',
    'Downloads',
    'Created At',
  ];
  const rows = items.map((i) => [
    i.token,
    `"${i.guestName.replace(/"/g, '""')}"`,
    i.eventType,
    i.maxGuests,
    i.status,
    i.viewCount,
    i.downloadCount,
    i.createdAt,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

  c.header('Content-Type', 'text/csv');
  c.header('Content-Disposition', 'attachment; filename="invitations-export.csv"');
  return c.text(csvContent);
});

// Safe WAL-consistent SQLite Database Backup
adminRouter.get('/backup', async (c) => {
  const tmpFile = path.join(os.tmpdir(), `wedding-backup-${crypto.randomUUID()}.db`);
  try {
    await getDatabase().backup(tmpFile);
    const buffer = await fs.readFile(tmpFile);
    const stamp = new Date().toISOString().slice(0, 10);
    return c.body(new Uint8Array(buffer), 200, {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="wedding-backup-${stamp}.db"`,
      'Cache-Control': 'no-store',
    });
  } finally {
    await fs.unlink(tmpFile).catch(() => {});
  }
});

// Delete / Revoke invitation
adminRouter.delete('/invitations/:id', async (c) => {
  const id = c.req.param('id');
  const existing = await db.select().from(invitations).where(eq(invitations.id, id)).get();

  if (!existing) {
    return c.json(
      {
        success: false,
        error: { code: 'NOT_FOUND', message: 'Invitation not found.' },
      },
      404,
    );
  }

  await db.delete(invitations).where(eq(invitations.id, id));

  return c.json({
    success: true,
    data: { id, deleted: true },
  });
});

// -------------------------------------------------------------
// Device Management Endpoints
// -------------------------------------------------------------

// Generate a one-time pairing code for parents (expires in 15 minutes)
adminRouter.post('/devices/pairing-code', async (c) => {
  const code = generatePairingCode();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 15 * 60 * 1000).toISOString(); // 15 mins

  await db.insert(pairingCodes).values({
    id: crypto.randomUUID(),
    code,
    expiresAt,
    usedAt: null,
    createdAt: now.toISOString(),
  });

  return c.json({
    success: true,
    data: {
      code,
      expiresAt,
    },
  });
});

// List all paired devices
adminRouter.get('/devices', async (c) => {
  const allDevices = await db.select().from(devices).orderBy(desc(devices.createdAt)).all();

  const formatted: DeviceView[] = allDevices.map((d) => ({
    id: d.id,
    name: d.name,
    status: d.status as 'active' | 'revoked',
    lastSeenAt: d.lastSeenAt,
    createdAt: d.createdAt,
    revokedAt: d.revokedAt,
  }));

  return c.json({
    success: true,
    data: formatted,
  });
});

// Revoke a device's access immediately
adminRouter.post('/devices/:id/revoke', async (c) => {
  const id = c.req.param('id');
  const device = await db.select().from(devices).where(eq(devices.id, id)).get();

  if (!device) {
    return c.json(
      {
        success: false,
        error: { code: 'NOT_FOUND', message: 'Device not found.' },
      },
      404,
    );
  }

  const now = new Date().toISOString();
  await db
    .update(devices)
    .set({
      status: 'revoked',
      revokedAt: now,
    })
    .where(eq(devices.id, id));

  return c.json({
    success: true,
    data: {
      id,
      status: 'revoked',
      revokedAt: now,
    },
  });
});

// Get simple mobile app password configuration
adminRouter.get('/devices/password', async (c) => {
  let stored: string | null = null;
  try {
    const row = await db
      .select()
      .from(appConfig)
      .where(eq(appConfig.key, 'mobile_app_password'))
      .get();
    stored = row?.value ?? null;
  } catch {
    stored = null;
  }

  return c.json({
    success: true,
    data: {
      mode: stored === '*' ? 'any' : stored ? 'custom' : 'admin_secret',
      customPassword: stored && stored !== '*' ? stored : '',
      hasAdminSecret: Boolean(process.env.ADMIN_TOKEN_SECRET?.trim()),
    },
  });
});

// Configure reusable dynamic mobile app password (or '*' to allow any dynamic password)
adminRouter.put('/devices/password', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as { password?: string };
  const raw = typeof body.password === 'string' ? body.password.trim() : '';

  if (raw.length > 0 && raw !== '*' && raw.length < 4) {
    return c.json(
      {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Password must be at least 4 characters (or leave empty / "*" for open).',
        },
      },
      400,
    );
  }

  const now = new Date().toISOString();
  if (!raw) {
    await db.delete(appConfig).where(eq(appConfig.key, 'mobile_app_password'));
  } else {
    await db
      .insert(appConfig)
      .values({ key: 'mobile_app_password', value: raw, updatedAt: now })
      .onConflictDoUpdate({
        target: appConfig.key,
        set: { value: raw, updatedAt: now },
      });
  }

  return c.json({
    success: true,
    data: {
      mode: raw === '*' ? 'any' : raw ? 'custom' : 'admin_secret',
      customPassword: raw && raw !== '*' ? raw : '',
    },
  });
});

// -------------------------------------------------------------
// Wedding Settings Management Endpoints (Single Source of Truth)
// -------------------------------------------------------------

// Retrieve current wedding configuration
adminRouter.get('/settings', async (c) => {
  const { settings, version } = await getCurrentSettings();
  return c.json({
    success: true,
    data: {
      settings,
      version,
    },
  });
});

// Update wedding configuration
adminRouter.put('/settings', async (c) => {
  try {
    const body = await c.req.json();
    const adminUser = c.req.header('x-admin-user') || 'admin';
    const result = await updateSettings(body, adminUser);

    return c.json({
      success: true,
      data: result,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update wedding settings';
    return c.json(
      {
        success: false,
        error: { code: 'VALIDATION_ERROR', message },
      },
      400,
    );
  }
});

// Reset configuration to seeded default
adminRouter.post('/settings/reset', async (c) => {
  const adminUser = c.req.header('x-admin-user') || 'admin_reset';
  const result = await resetSettingsToDefault(adminUser);
  return c.json({
    success: true,
    data: result,
  });
});

// Settings modification audit history
adminRouter.get('/settings/history', async (c) => {
  const history = await db
    .select()
    .from(weddingSettingsHistory)
    .orderBy(desc(weddingSettingsHistory.version))
    .limit(20)
    .all();

  return c.json({
    success: true,
    data: history.map((h) => ({
      id: h.id,
      version: h.version,
      changedBy: h.changedBy,
      createdAt: h.createdAt,
      settings: JSON.parse(h.data),
    })),
  });
});
