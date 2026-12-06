import { Hono } from 'hono';
import { db, getDatabase } from '../db/client';
import { invitations, invitationActivities } from '../db/schema';
import { eq, sql } from 'drizzle-orm';
import { isValidToken } from '@wedding/shared';
import { InvitationPublicView, InvitationStatus, EventType } from '@wedding/contracts';
import { getCurrentSettings, resolveEventDetails, toPublicSettings } from '../services/settings';
import crypto from 'crypto';

export const invitationsRouter = new Hono();

// Helper to hash IP addresses for privacy-preserving analytics
function hashIp(ip?: string | null): string | null {
  if (!ip) return null;
  return crypto.createHash('sha256').update(ip).digest('hex').substring(0, 16);
}

// Regex to detect link preview crawlers (WhatsApp, Facebook, Telegram, etc.)
export const BOT_USER_AGENT_REGEX =
  /facebookexternalhit|WhatsApp|TelegramBot|Twitterbot|LinkedInBot|bingbot|Googlebot|Baiduspider|YandexBot|Applebot|Slackbot|Discordbot/i;

export function isBotCrawler(userAgent: string | undefined | null): boolean {
  if (!userAgent) return false;
  return BOT_USER_AGENT_REGEX.test(userAgent);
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

  const userAgent = c.req.header('user-agent') || null;
  const isBot = isBotCrawler(userAgent);
  const now = new Date().toISOString();
  const clientIp = c.req.header('x-forwarded-for') || c.req.header('cf-connecting-ip');

  let newViewCount = result.viewCount;
  let newStatus = result.status;

  const sqliteDb = getDatabase();

  if (isBot) {
    // PREVIEW BOT: Record crawl event for diagnostics, but DO NOT count as human guest visit
    sqliteDb.transaction(() => {
      db.insert(invitationActivities)
        .values({
          id: crypto.randomUUID(),
          invitationId: result.id,
          activityType: 'bot_crawl',
          userAgent,
          ipHash: hashIp(clientIp),
          createdAt: now,
        })
        .run();
    })();
  } else {
    // REAL GUEST BROWSER: Increment view count and update status
    newViewCount = result.viewCount + 1;
    newStatus =
      result.status === 'created' || result.status === 'share_opened' ? 'viewed' : result.status;

    sqliteDb.transaction(() => {
      db.update(invitations)
        .set({
          viewCount: sql`${invitations.viewCount} + 1`,
          lastViewedAt: now,
          status: newStatus,
          updatedAt: now,
        })
        .where(eq(invitations.id, result.id))
        .run();

      db.insert(invitationActivities)
        .values({
          id: crypto.randomUUID(),
          invitationId: result.id,
          activityType: 'guest_view',
          userAgent,
          ipHash: hashIp(clientIp),
          createdAt: now,
        })
        .run();
    })();
  }

  const { settings } = await getCurrentSettings();
  const resolvedType = (result.eventType as EventType) || 'baraat';
  const { eventTitle, coupleNames, personalizedGreeting, webGreeting, eventDetails } =
    resolveEventDetails(resolvedType, settings, result.guestName);

  const publicData: InvitationPublicView = {
    token: result.token,
    guestName: result.guestName,
    personalizedGreeting,
    webGreeting,
    eventType: resolvedType,
    eventTitle,
    coupleNames,
    status: newStatus as InvitationStatus,
    viewCount: newViewCount,
    downloadCount: result.downloadCount,
    createdAt: result.createdAt,
    eventDetails,
    settings: toPublicSettings(settings),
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
  const clientIp = c.req.header('x-forwarded-for') || c.req.header('cf-connecting-ip');

  const sqliteDb = getDatabase();
  sqliteDb.transaction(() => {
    db.update(invitations)
      .set({
        downloadCount: sql`${invitations.downloadCount} + 1`,
        status: 'downloaded',
        updatedAt: now,
      })
      .where(eq(invitations.id, result.id))
      .run();

    db.insert(invitationActivities)
      .values({
        id: crypto.randomUUID(),
        invitationId: result.id,
        activityType: 'card_download',
        userAgent: c.req.header('user-agent') || null,
        ipHash: hashIp(clientIp),
        createdAt: now,
      })
      .run();
  })();

  return c.json({
    success: true,
    data: {
      downloadCount: result.downloadCount + 1,
      status: 'downloaded',
    },
  });
});
