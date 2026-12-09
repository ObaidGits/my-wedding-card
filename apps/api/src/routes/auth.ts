import { Hono } from 'hono';
import { db, getDatabase } from '../db/client';
import { pairingCodes, devices, appConfig } from '../db/schema';
import { eq } from 'drizzle-orm';
import { pairDeviceSchema } from '@wedding/contracts';
import { generateDeviceToken } from '@wedding/shared';
import { hashDeviceToken, deviceAuthMiddleware } from '../middleware/device-auth';
import crypto from 'crypto';

export const authRouter = new Hono();

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// Pair a mobile device using a dynamic password OR a one-time pairing code
authRouter.post('/pair', async (c) => {
  try {
    const body = await c.req.json();
    const parsed = pairDeviceSchema.safeParse(body);

    if (!parsed.success) {
      return c.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid connection request. Enter at least 4 characters for password.',
            details: parsed.error.format(),
          },
        },
        400,
      );
    }

    const rawSecret = (parsed.data.password ?? parsed.data.pairingCode ?? '').trim();
    const deviceName = parsed.data.deviceName.trim();
    const cleanCode = rawSecret.toUpperCase().replace(/\s+/g, '');

    const sqliteDb = getDatabase();
    const result = sqliteDb.transaction(() => {
      const now = new Date().toISOString();

      // 1. Check if input matches an explicit legacy one-time pairing code
      const codeRecord = db
        .select()
        .from(pairingCodes)
        .where(eq(pairingCodes.code, cleanCode))
        .get();

      if (codeRecord) {
        if (codeRecord.usedAt) {
          throw new Error('PAIRING_CODE_USED');
        }
        if (new Date(codeRecord.expiresAt).getTime() < Date.now()) {
          throw new Error('PAIRING_CODE_EXPIRED');
        }
        db.update(pairingCodes)
          .set({ usedAt: now })
          .where(eq(pairingCodes.id, codeRecord.id))
          .run();
      } else {
        // 2. Dynamic / Reusable App Password check (Admin-configured, env, or open simple mode '*')
        let dbAppPassword: string | null = null;
        try {
          const cfg = db
            .select()
            .from(appConfig)
            .where(eq(appConfig.key, 'mobile_app_password'))
            .get();
          dbAppPassword = cfg?.value ?? null;
        } catch {
          dbAppPassword = null;
        }

        const envMobilePassword = process.env.MOBILE_APP_PASSWORD?.trim();
        const adminSecret = process.env.ADMIN_TOKEN_SECRET?.trim();

        const isOpenDynamicMode = dbAppPassword === '*';
        const matchesDbPassword = Boolean(
          dbAppPassword && dbAppPassword !== '*' && constantTimeEquals(rawSecret, dbAppPassword),
        );
        const matchesEnvMobile = Boolean(
          envMobilePassword && constantTimeEquals(rawSecret, envMobilePassword),
        );
        const matchesAdminSecret = Boolean(
          adminSecret && constantTimeEquals(rawSecret, adminSecret),
        );

        if (!isOpenDynamicMode && !matchesDbPassword && !matchesEnvMobile && !matchesAdminSecret) {
          throw new Error('PAIRING_CODE_INVALID');
        }
      }

      // Issue permanent revocable device credential
      const deviceToken = generateDeviceToken();
      const tokenHash = hashDeviceToken(deviceToken);
      const deviceId = crypto.randomUUID();

      db.insert(devices)
        .values({
          id: deviceId,
          name: deviceName,
          tokenHash,
          status: 'active',
          lastSeenAt: now,
          createdAt: now,
        })
        .run();

      return {
        deviceId,
        deviceToken,
        deviceName,
      };
    })();

    return c.json({
      success: true,
      data: result,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';

    if (msg === 'PAIRING_CODE_INVALID') {
      return c.json(
        {
          success: false,
          error: {
            code: 'PAIRING_CODE_INVALID',
            message: 'Incorrect app password or pairing code.',
          },
        },
        401,
      );
    }
    if (msg === 'PAIRING_CODE_USED') {
      return c.json(
        {
          success: false,
          error: {
            code: 'PAIRING_CODE_USED',
            message: 'This pairing code has already been redeemed.',
          },
        },
        410,
      );
    }
    if (msg === 'PAIRING_CODE_EXPIRED') {
      return c.json(
        {
          success: false,
          error: {
            code: 'PAIRING_CODE_EXPIRED',
            message: 'This pairing code has expired. Please request a new code from admin.',
          },
        },
        410,
      );
    }

    return c.json(
      {
        success: false,
        error: { code: 'INTERNAL_ERROR', message: msg },
      },
      500,
    );
  }
});

// Verify device token status (called by mobile app on startup to test auth)
authRouter.get('/verify', deviceAuthMiddleware, (c) => {
  const device = c.get('device');
  return c.json({
    success: true,
    data: {
      deviceId: device.id,
      deviceName: device.name,
      status: device.status,
    },
  });
});
