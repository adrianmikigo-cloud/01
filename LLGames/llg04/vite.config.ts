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
        format: 'iife',
        name: 'LittleWorldAdventure',
        entryFileNames: 'assets/game.js',
        chunkFileNames: 'assets/chunk-[name].js',
        assetFileNames: 'assets/[name][extname]'
      }
    }
  },
  server: { host: '0.0.0.0', allowedHosts: true }
});
