import path from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  publicDir: false,
  esbuild: {
    jsx: 'automatic'
  },
  resolve: {
    alias: {
      'next/link': path.resolve(__dirname, 'spa/shims/next-link.tsx'),
      'next/navigation': path.resolve(__dirname, 'spa/shims/next-navigation.ts'),
      '@': path.resolve(__dirname, 'src'),
      '@backend': path.resolve(__dirname, 'backend')
    }
  },
  build: {
    outDir: 'spa-dist',
    assetsDir: 'spa-assets',
    emptyOutDir: true,
    rollupOptions: {
      input: path.resolve(__dirname, 'app-spa.html')
    }
  }
});
