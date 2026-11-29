import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: __dirname,
  base: './',
  publicDir: false,
  plugins: [
    react(),
    {
      name: 'serve-app-html-in-dev',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url === '/' || req.url?.startsWith('/?')) {
            req.url = req.url.replace('/', '/app.html');
          }
          next();
        });
      }
    }
  ],
  build: {
    outDir: '.tmp-build',
    emptyOutDir: true,
    assetsDir: 'static',
    rollupOptions: {
      input: path.resolve(__dirname, 'app.html'),
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'gsap-engine': [
            'gsap',
            'gsap/ScrollTrigger',
            'gsap/SplitText',
            'gsap/MorphSVGPlugin',
            'gsap/Flip',
            'gsap/MotionPathPlugin',
            'gsap/CustomEase'
          ],
          'motion-lenis': ['motion/react', 'lenis']
        }
      }
    }
  },
  server: {
    host: '0.0.0.0',
    port: 8093,
    allowedHosts: true
  }
});
