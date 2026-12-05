import { defineConfig } from 'vite';

declare const process: { env: Record<string, string | undefined> };

/**
 * The game is published from a sub-directory of the GitHub Pages repository:
 *   https://adrianmikigo-cloud.github.io/01/LLGames/llg01/
 * Pages serves the `main` branch root, so `base` must point at the folder the
 * production bundle is published into (`app/`). Override with VITE_BASE when
 * deploying to a different host or path.
 */
export default defineConfig(({ mode }) => ({
  base: process.env.VITE_BASE ?? (mode === 'production' ? '/01/LLGames/llg01/app/' : '/'),
  build: {
    outDir: 'dist',
    assetsDir: 'build',
    target: 'es2020',
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/phaser')) return 'phaser';
          return undefined;
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: false,
    // allow the Arena sandbox preview host (and any *.e2b.app domain)
    allowedHosts: ['.e2b.app', '.arena.ai', 'localhost', '127.0.0.1'],
  },
  preview: { host: '0.0.0.0', port: 4173, allowedHosts: ['.e2b.app', '.arena.ai', 'localhost', '127.0.0.1'] },
}));
