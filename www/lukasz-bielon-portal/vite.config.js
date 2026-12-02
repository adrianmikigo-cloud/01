import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: 'client',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
    proxy: {
      '/api': 'http://localhost:8095',
      '/uploads': 'http://localhost:8095',
      '/sitemap.xml': 'http://localhost:8095',
      '/robots.txt': 'http://localhost:8095'
    }
  },
  build: { outDir: '../dist', emptyOutDir: true }
});
