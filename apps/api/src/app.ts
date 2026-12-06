import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { healthRouter } from './routes/health';
import { invitationsRouter } from './routes/invitations';
import { adminRouter } from './routes/admin';
import { authRouter } from './routes/auth';
import { mobileRouter } from './routes/mobile';

export function createApp() {
  const app = new Hono();

  // Request logging
  app.use('*', logger());

  // CORS configuration
  app.use('*', async (c, next) => {
    const corsMiddleware = cors({
      origin: (origin) => {
        const allowed = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:5174')
          .split(',')
          .map((o) => o.trim());
        if (!origin || allowed.includes(origin) || allowed.includes('*')) {
          return origin || '*';
        }
        return allowed[0] || 'http://localhost:5173';
      },
      allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'Authorization', 'x-admin-token', 'x-device-token'],
      exposeHeaders: ['Content-Disposition'],
      credentials: true,
    });
    return corsMiddleware(c, next);
  });

  // Security Headers
  app.use('*', async (c, next) => {
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('X-Frame-Options', 'DENY');
    c.header('X-XSS-Protection', '1; mode=block');
    c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    await next();
  });

  // Global Error Handler
  app.onError((err, c) => {
    // eslint-disable-next-line no-console
    console.error('Unhandled API Error:', err);
    return c.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
        },
      },
      500,
    );
  });

  // Mount Routes
  app.route('/health', healthRouter);
  app.route('/api/auth', authRouter);
  app.route('/api/mobile', mobileRouter);
  app.route('/api/invitations', invitationsRouter);
  app.route('/api/admin', adminRouter);

  // Public Wedding Settings
  app.get('/api/settings/public', async (c) => {
    const { getCurrentSettings, toPublicSettings } = await import('./services/settings');
    const { settings } = await getCurrentSettings();
    return c.json({
      success: true,
      data: toPublicSettings(settings),
    });
  });

  // Root Welcome
  app.get('/', (c) => {
    return c.json({
      name: 'Obaidullah & Hafsha Wedding Invitation API',
      status: 'active',
      endpoints: {
        health: '/health',
        publicInvitation: '/api/invitations/:token',
        devicePairing: '/api/auth/pair',
        mobileInvitations: '/api/mobile/invitations',
        adminInvitations: '/api/admin/invitations',
        adminStats: '/api/admin/stats',
      },
    });
  });

  return app;
}
