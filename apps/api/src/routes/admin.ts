import { Hono } from 'hono';
import { db } from '../db/client';
import { invitations } from '../db/schema';
import { eq, like, desc } from 'drizzle-orm';
import { createInvitationSchema, InvitationStats } from '@wedding/contracts';
import { generateSecureToken } from '@wedding/shared';
import crypto from 'crypto';

export const adminRouter = new Hono();

// Authorization middleware for admin endpoints
adminRouter.use('*', async (c, next) => {
  const secret = process.env.ADMIN_TOKEN_SECRET;
  const token =
    c.req.header('x-admin-token') || c.req.header('authorization')?.replace(/^Bearer\s+/i, '');

  // In development, allow default if not set, but enforce strictly when configured
  if (secret && token !== secret) {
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

  let query = db.select().from(invitations).$dynamic();

  if (search) {
    query = query.where(like(invitations.guestName, `%${search}%`));
  }
  if (eventType === 'baraat' || eventType === 'walima') {
    query = query.where(eq(invitations.eventType, eventType));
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

// Create a new invitation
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
    const now = new Date().toISOString();
    const token = generateSecureToken(12);
    const id = crypto.randomUUID();

    const newRecord = {
      id,
      token,
      guestName,
      eventType,
      maxGuests: maxGuests ?? 1,
      status: 'created',
      viewCount: 0,
      downloadCount: 0,
      lastViewedAt: null,
      notes: notes || null,
      createdAt: now,
      updatedAt: now,
    };

    await db.insert(invitations).values(newRecord);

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
