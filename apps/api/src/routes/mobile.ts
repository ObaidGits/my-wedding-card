import { Hono, Context } from 'hono';
import { db, getDatabase } from '../db/client';
import { invitations, invitationActivities } from '../db/schema';
import { eq, and, sql, desc } from 'drizzle-orm';
import { createMobileInvitationSchema } from '@wedding/contracts';
import { generateSecureToken, buildInvitationUrl } from '@wedding/shared';
import { deviceAuthMiddleware } from '../middleware/device-auth';
import crypto from 'crypto';

export const mobileRouter = new Hono();

function resolveGuestWebBaseUrl(c: Context): string {
  const configured = process.env.GUEST_WEB_URL?.trim();
  if (configured) return configured;

  const forwardedHost = c.req.header('x-forwarded-host')?.split(',')[0]?.trim();
  const host = forwardedHost || c.req.header('host')?.trim();
  if (host) {
    const forwardedProto = c.req.header('x-forwarded-proto')?.split(',')[0]?.trim();
    const isLocal = host.startsWith('localhost') || host.startsWith('127.');
    const proto = forwardedProto || (isLocal ? 'http' : 'https');
    return `${proto}://${host}`.replace(/:3001$/, ':5173');
  }
  return 'http://localhost:5173';
}

// All mobile routes require device authentication
mobileRouter.use('*', deviceAuthMiddleware);

// Create invitation from paired mobile app
mobileRouter.post('/invitations', async (c) => {
  try {
    const device = c.get('device');
    const body = await c.req.json();
    const parsed = createMobileInvitationSchema.safeParse(body);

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

    const { guestName, eventType, maxGuests, notes, allowDuplicate } = parsed.data;
    const cleanGuestName = guestName.trim();

    // Duplicate check: Check for existing invitation with identical name and event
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

    if (existing && !allowDuplicate) {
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
      deviceId: device.id,
      createdAt: now,
      updatedAt: now,
    };

    // Transactionally persist invitation and audit record
    const sqliteDb = getDatabase();
    sqliteDb.transaction(() => {
      db.insert(invitations).values(newRecord).run();

      db.insert(invitationActivities)
        .values({
          id: crypto.randomUUID(),
          invitationId: id,
          activityType: 'invitation_created',
          userAgent: c.req.header('user-agent') || 'Mobile App',
          ipHash: null,
          createdAt: now,
        })
        .run();
    })();

    const baseUrl = resolveGuestWebBaseUrl(c);
    const invitationUrl = buildInvitationUrl(baseUrl, token);

    return c.json(
      {
        success: true,
        data: {
          invitation: newRecord,
          url: invitationUrl,
        },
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

// Record that parent opened the native share sheet
mobileRouter.post('/invitations/:id/shared', async (c) => {
  const id = c.req.param('id');
  const invitation = await db.select().from(invitations).where(eq(invitations.id, id)).get();

  if (!invitation) {
    return c.json(
      {
        success: false,
        error: { code: 'NOT_FOUND', message: 'Invitation not found.' },
      },
      404,
    );
  }

  const now = new Date().toISOString();

  // Transactionally log share intent activity and update status
  const sqliteDb = getDatabase();
  sqliteDb.transaction(() => {
    // Only advance status if currently created
    if (invitation.status === 'created') {
      db.update(invitations)
        .set({
          status: 'share_opened',
          updatedAt: now,
        })
        .where(eq(invitations.id, id))
        .run();
    }

    db.insert(invitationActivities)
      .values({
        id: crypto.randomUUID(),
        invitationId: id,
        activityType: 'share_sheet_opened',
        userAgent: c.req.header('user-agent') || 'Mobile App',
        ipHash: null,
        createdAt: now,
      })
      .run();
  })();

  return c.json({
    success: true,
    data: {
      id,
      status: invitation.status === 'created' ? 'share_opened' : invitation.status,
    },
  });
});

// List invitations generated by this device
mobileRouter.get('/invitations', async (c) => {
  const device = c.get('device');
  const results = await db
    .select()
    .from(invitations)
    .where(eq(invitations.deviceId, device.id))
    .orderBy(desc(invitations.createdAt))
    .limit(30)
    .all();

  const baseUrl = resolveGuestWebBaseUrl(c);
  const enriched = results.map((row) => ({
    ...row,
    url: buildInvitationUrl(baseUrl, row.token),
  }));

  return c.json({
    success: true,
    data: enriched,
  });
});
