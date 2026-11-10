import { Hono } from 'hono';
import { db } from '../db/client';
import { invitations, invitationActivities } from '../db/schema';
import { eq, sql } from 'drizzle-orm';
import { isValidToken } from '@wedding/shared';
import { InvitationPublicView, InvitationStatus } from '@wedding/contracts';
import crypto from 'crypto';

export const invitationsRouter = new Hono();

// Helper to hash IP addresses for privacy-preserving analytics
function hashIp(ip?: string | null): string | null {
  if (!ip) return null;
  return crypto.createHash('sha256').update(ip).digest('hex').substring(0, 16);
}

// Public endpoint to retrieve personalized invitation by token
invitationsRouter.get('/:token', async (c) => {
  const token = c.req.param('token');

  if (!isValidToken(token)) {
    return c.json(
      {
        success: false,
        error: { code: 'INVALID_TOKEN', message: 'The invitation token format is invalid.' },
      },
      400,
    );
  }

  const result = await db.select().from(invitations).where(eq(invitations.token, token)).get();

  if (!result) {
    return c.json(
      {
        success: false,
        error: { code: 'NOT_FOUND', message: 'Invitation not found.' },
      },
      404,
    );
  }

  // Record view activity and increment view counter
  const now = new Date().toISOString();
  await db
    .update(invitations)
    .set({
      viewCount: sql`${invitations.viewCount} + 1`,
      lastViewedAt: now,
      status: result.status === 'created' ? 'viewed' : result.status,
      updatedAt: now,
    })
    .where(eq(invitations.id, result.id));

  // Log activity safely
  const clientIp = c.req.header('x-forwarded-for') || c.req.header('cf-connecting-ip');
  await db.insert(invitationActivities).values({
    id: crypto.randomUUID(),
    invitationId: result.id,
    activityType: 'view',
    userAgent: c.req.header('user-agent') || null,
    ipHash: hashIp(clientIp),
    createdAt: now,
  });

  const publicData: InvitationPublicView = {
    token: result.token,
    guestName: result.guestName,
    eventType: result.eventType as 'baraat' | 'walima',
    eventTitle: result.eventType === 'baraat' ? 'Baraat Celebration' : 'Walima Reception',
    coupleNames: 'Hafsha & Zeeshan',
    status: (result.status === 'created' ? 'viewed' : result.status) as InvitationStatus,
    viewCount: result.viewCount + 1,
    downloadCount: result.downloadCount,
    createdAt: result.createdAt,
  };

  return c.json({
    success: true,
    data: publicData,
  });
});

// Record guest card download
invitationsRouter.post('/:token/download', async (c) => {
  const token = c.req.param('token');

  if (!isValidToken(token)) {
    return c.json(
      {
        success: false,
        error: { code: 'INVALID_TOKEN', message: 'The invitation token format is invalid.' },
      },
      400,
    );
  }

  const result = await db.select().from(invitations).where(eq(invitations.token, token)).get();

  if (!result) {
    return c.json(
      {
        success: false,
        error: { code: 'NOT_FOUND', message: 'Invitation not found.' },
      },
      404,
    );
  }

  const now = new Date().toISOString();
  await db
    .update(invitations)
    .set({
      downloadCount: sql`${invitations.downloadCount} + 1`,
      status: 'downloaded',
      updatedAt: now,
    })
    .where(eq(invitations.id, result.id));

  const clientIp = c.req.header('x-forwarded-for') || c.req.header('cf-connecting-ip');
  await db.insert(invitationActivities).values({
    id: crypto.randomUUID(),
    invitationId: result.id,
    activityType: 'download',
    userAgent: c.req.header('user-agent') || null,
    ipHash: hashIp(clientIp),
    createdAt: now,
  });

  return c.json({
    success: true,
    data: {
      downloadCount: result.downloadCount + 1,
      status: 'downloaded',
    },
  });
});
