import { Hono } from 'hono';
import { getDatabase } from '../db/client';

export const healthRouter = new Hono();

healthRouter.get('/', (c) => {
  let dbStatus = 'disconnected';
  try {
    const db = getDatabase();
    const result = db.prepare('SELECT 1 as alive').get() as { alive: number } | undefined;
    if (result && result.alive === 1) {
      dbStatus = 'connected';
    }
  } catch {
    dbStatus = 'error';
  }

  return c.json({
    status: dbStatus === 'connected' ? 'ok' : 'degraded',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    database: dbStatus,
  });
});
