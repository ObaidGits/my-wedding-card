import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/admin/',
  plugins: [
    react(),
    {
      name: 'redirect-root-to-admin',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url === '/' || req.url === '/admin') {
            res.statusCode = 302;
            res.setHeader('Location', '/admin/');
            res.end();
            return;
          }
          next();
        });
      },
    },
  ],
  server: {
    port: 5174,
    host: true,
    proxy: {
      '/api': {
        target: process.env.API_BASE_URL || 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
