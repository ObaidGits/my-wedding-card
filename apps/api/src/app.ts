import { Hono } from 'hono';
import { compress } from 'hono/compress';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { serveStatic } from '@hono/node-server/serve-static';
import fs from 'fs';
import path from 'path';
import { healthRouter } from './routes/health';
import { invitationsRouter } from './routes/invitations';
import { adminRouter } from './routes/admin';
import { authRouter } from './routes/auth';
import { mobileRouter } from './routes/mobile';

export function createApp() {
  const app = new Hono();

  // Gzip/Deflate compression for fast loading on slow networks
  app.use('*', compress());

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

  // Ensure unknown /api/* paths return 404 JSON rather than SPA HTML
  app.all('/api/*', (c) => {
    return c.json(
      { success: false, error: { code: 'NOT_FOUND', message: 'API endpoint not found' } },
      404,
    );
  });

  // Serve built Guest Web & Admin Web in production / standalone deployments
  const repoRoot = path.resolve(__dirname, '../../..');
  const guestDistDir = path.join(repoRoot, 'apps/guest-web/dist');
  const adminDistDir = path.join(repoRoot, 'apps/admin-web/dist');
  const hasBuiltWebApps =
    process.env.NODE_ENV !== 'test' &&
    fs.existsSync(path.join(guestDistDir, 'index.html')) &&
    fs.existsSync(path.join(adminDistDir, 'index.html'));

  if (hasBuiltWebApps) {
    const guestDistRel = path.relative(process.cwd(), guestDistDir) || '.';
    const adminDistRel = path.relative(process.cwd(), adminDistDir) || '.';

    app.use('/assets/*', async (c, next) => {
      await next();
      if (c.res.status === 200) {
        const isHashedBundle = /[.-][a-zA-Z0-9_-]{6,}\.(js|css)$/.test(c.req.path);
        c.header(
          'Cache-Control',
          isHashedBundle
            ? 'public, max-age=31536000, immutable'
            : 'public, max-age=604800, stale-while-revalidate=86400',
        );
      }
    });
    app.use('/fonts/*', async (c, next) => {
      await next();
      if (c.res.status === 200) {
        c.header('Cache-Control', 'public, max-age=2592000');
      }
    });

    app.get('/admin', (c) => c.redirect('/admin/', 302));
    app.use(
      '/admin/*',
      serveStatic({
        root: adminDistRel,
        rewriteRequestPath: (p) => p.replace(/^\/admin/, '') || '/',
      }),
    );
    app.get('/admin/assets/*', (c) => c.text('Asset not found', 404));
    app.get('/admin/*', (c) => {
      c.header('Cache-Control', 'no-cache');
      const html = fs.readFileSync(path.join(adminDistDir, 'index.html'), 'utf-8');
      return c.html(html);
    });

    app.use('/*', serveStatic({ root: guestDistRel }));
    app.get('/assets/*', (c) => c.text('Asset not found', 404));
    app.get('/*', (c) => {
      c.header('Cache-Control', 'no-cache');
      const html = fs.readFileSync(path.join(guestDistDir, 'index.html'), 'utf-8');
      return c.html(html);
    });
  } else {
    // Root Welcome (API-only / test mode)
    app.get('/', (c) => {
      return c.json({
        name: 'Zeeshan & Hafsha Wedding Invitation API',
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
  }

  return app;
}
