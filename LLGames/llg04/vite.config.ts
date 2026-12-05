import { defineConfig } from 'vite';

// Pages uses the legacy root publisher, so the committed game entry remains at
// LLGames/llg04/index.html and loads the generated bundle from ./dist/assets/.
export default defineConfig({
  base: './',
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'assets',
    sourcemap: false,
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      input: 'vite-entry.html',
      output: {
        entryFileNames: 'assets/game.js',
        chunkFileNames: 'assets/chunk-[name].js',
        assetFileNames: 'assets/[name][extname]',
        manualChunks(id) {
          if (id.includes('/node_modules/phaser/')) return 'phaser';
          if (id.includes('/node_modules/gsap/')) return 'gsap';
          if (id.includes('/node_modules/howler/')) return 'howler';
        }
      }
    }
  },
  server: { host: '0.0.0.0', allowedHosts: true }
});
