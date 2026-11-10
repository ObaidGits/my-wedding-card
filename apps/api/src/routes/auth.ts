import { Hono } from 'hono';
import { db, getDatabase } from '../db/client';
import { pairingCodes, devices } from '../db/schema';
import { eq } from 'drizzle-orm';
import { pairDeviceSchema } from '@wedding/contracts';
import { generateDeviceToken } from '@wedding/shared';
import { hashDeviceToken, deviceAuthMiddleware } from '../middleware/device-auth';
import crypto from 'crypto';

export const authRouter = new Hono();

// Pair a new mobile device using a one-time pairing code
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
            message: 'Invalid pairing request',
            details: parsed.error.format(),
          },
        },
        400,
      );
    }

    const { pairingCode, deviceName } = parsed.data;
    const cleanCode = pairingCode.toUpperCase().replace(/\s+/g, '');

    // Execute pairing inside an atomic transaction
    const sqliteDb = getDatabase();
    const result = sqliteDb.transaction(() => {
      // Find code
      const codeRecord = db
        .select()
        .from(pairingCodes)
        .where(eq(pairingCodes.code, cleanCode))
        .get();

      if (!codeRecord) {
        throw new Error('PAIRING_CODE_INVALID');
      }

      if (codeRecord.usedAt) {
        throw new Error('PAIRING_CODE_USED');
      }

      if (new Date(codeRecord.expiresAt).getTime() < Date.now()) {
        throw new Error('PAIRING_CODE_EXPIRED');
      }

      const now = new Date().toISOString();

      // Mark code as used
      db.update(pairingCodes).set({ usedAt: now }).where(eq(pairingCodes.id, codeRecord.id)).run();

      // Generate revocable device token
      const deviceToken = generateDeviceToken();
      const tokenHash = hashDeviceToken(deviceToken);
      const deviceId = crypto.randomUUID();

      db.insert(devices)
        .values({
          id: deviceId,
          name: deviceName.trim(),
          tokenHash,
          status: 'active',
          lastSeenAt: now,
          createdAt: now,
        })
        .run();

      return {
        deviceId,
        deviceToken,
        deviceName: deviceName.trim(),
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
          error: { code: 'PAIRING_CODE_INVALID', message: 'Pairing code is not recognized.' },
        },
        404,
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
