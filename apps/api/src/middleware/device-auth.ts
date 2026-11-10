import { MiddlewareHandler } from 'hono';
import { db } from '../db/client';
import { devices } from '../db/schema';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';

export interface DeviceContext {
  id: string;
  name: string;
  status: string;
  createdAt: string;
}

declare module 'hono' {
  interface ContextVariableMap {
    device: DeviceContext;
  }
}

export function hashDeviceToken(token: string): string {
  return crypto.createHash('sha256').update(token.trim()).digest('hex');
}

export const deviceAuthMiddleware: MiddlewareHandler = async (c, next) => {
  const authHeader = c.req.header('authorization');
  const tokenHeader = c.req.header('x-device-token');

  let token = tokenHeader;
  if (!token && authHeader?.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  }

  if (!token) {
    return c.json(
      {
        success: false,
        error: {
          code: 'DEVICE_UNAUTHORIZED',
          message: 'Device authentication token is missing. Please pair this device first.',
        },
      },
      401,
    );
  }

  const tokenHash = hashDeviceToken(token);
  const device = await db.select().from(devices).where(eq(devices.tokenHash, tokenHash)).get();

  if (!device || device.status !== 'active') {
    return c.json(
      {
        success: false,
        error: {
          code: 'DEVICE_REVOKED',
          message: 'This device is not paired or its access has been revoked by the administrator.',
        },
      },
      401,
    );
  }

  // Update last seen timestamp
  const now = new Date().toISOString();
  await db.update(devices).set({ lastSeenAt: now }).where(eq(devices.id, device.id));

  c.set('device', {
    id: device.id,
    name: device.name,
    status: device.status,
    createdAt: device.createdAt,
  });

  return await next();
};
