import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

declare const process: { env: Record<string, string | undefined> };

/**
 * Published from a sub-directory of the repository:
 *   https://adrianmikigo-cloud.github.io/01/IMAGE-STUDIO/
 * Pages serves the `main` branch root, so:
 *   index.html — small landing page that forwards into the studio
 *   app/       — the built React app (app/index.html + app/assets + app/projects)
 * `app.html` is only the Vite entry; postbuild renames it to app/index.html.
 * `VITE_BASE` overrides the path for another host; the trailing slash matters.
 */
const prodBase = process.env.VITE_BASE ?? '/01/IMAGE-STUDIO/app/';

export default defineConfig(({ command }) => ({
  // dev/preview serve from the server root; the published build lives under /app/
  base: command === 'build' ? prodBase : '/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      input: { app: path.resolve(import.meta.dirname, 'app.html') },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5180,
    strictPort: false,
    allowedHosts: ['.e2b.app', '.arena.ai', 'localhost', '127.0.0.1'],
  },
  preview: {
    host: '0.0.0.0',
    port: 4180,
    allowedHosts: ['.e2b.app', '.arena.ai', 'localhost', '127.0.0.1'],
  },
  appType: 'mpa',
}));
