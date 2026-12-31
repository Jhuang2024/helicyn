/// <reference types="vitest/config" />
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { localizeJsx } from './scripts/localize-jsx';
import { fileURLToPath, URL } from 'node:url';
import { Readable } from 'node:stream';
// The same server-side function is mounted for local development.
// @ts-expect-error The JavaScript Netlify handler has no declaration file.
import reportHandler from './netlify/functions/technical-report.mjs';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [localizeJsx(), react(), {
    name: 'helicyn-protected-report-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url || '/', 'http://localhost');
        if (url.pathname !== '/.netlify/functions/technical-report') return next();
        const headers = new Headers();
        for (const [key, value] of Object.entries(req.headers)) {
          if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
        }
        const response: Response = await reportHandler(new Request(url, { method: req.method, headers }));
        res.writeHead(response.status, Object.fromEntries(response.headers));
        if (response.body) Readable.fromWeb(response.body).pipe(res); else res.end();
      });
    },
  }],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsInlineLimit: 2048,
    rollupOptions: {
      output: {
        manualChunks: {
          // Keep the router/react runtime in a shared vendor chunk so marketing
          // pages do not pull in the Control Plane simulation bundle.
          'vendor-react': ['react', 'react-dom', 'react-router-dom', 'react-helmet-async'],
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['e2e/**', 'node_modules/**'],
    css: false,
  },
});
