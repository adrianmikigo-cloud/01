import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import fs from 'node:fs';
import { PORT, ROOT, UPLOAD_DIR, IS_PROD } from './config.js';
import { migrate, one, run } from './db/database.js';
import { getSetting } from './db/database.js';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';
import uploadRoutes from './routes/uploads.js';
import seoRoutes from './routes/seo.js';

migrate();
if (one('SELECT COUNT(*) c FROM users').c === 0) {
  console.log('⚠️  Baza pusta — uruchom: npm run seed');
}

const app = express();
app.set('trust proxy', 1);
app.use(helmet({
  contentSecurityPolicy: IS_PROD ? {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      mediaSrc: ["'self'", 'blob:', 'https:'],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://www.tiktok.com'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      frameSrc: ["'self'", 'https://www.tiktok.com', 'https://www.youtube.com', 'https://www.youtube-nocookie.com', 'https://player.vimeo.com', 'https://www.facebook.com'],
      connectSrc: ["'self'", 'https://api.openai.com']
    }
  } : false,
  crossOriginEmbedderPolicy: false
}));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const apiLimiter = rateLimit({ windowMs: 60 * 1000, limit: 240, standardHeaders: true, legacyHeaders: false });
const strictLimiter = rateLimit({ windowMs: 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { error: 'Za dużo prób. Odczekaj chwilę.' } });
app.use('/api', apiLimiter);
app.use('/api/auth/login', strictLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api', publicRoutes);
app.use(seoRoutes);

app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d', fallthrough: true }));

if (IS_PROD) {
  const dist = path.join(ROOT, 'dist');
  if (fs.existsSync(dist)) {
    app.use(express.static(dist, { maxAge: '1h', index: false }));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
      const indexPath = path.join(dist, 'index.html');
      let html = fs.readFileSync(indexPath, 'utf8');
      const seo = getSetting('seo', {});
      const appearance = getSetting('appearance', {});
      const title = seo.title || 'Łukasz Bielon — portal twórcy';
      const description = seo.description || 'Newsy, TikTok, MMA, PRIME, LIVE i generatory.';
      html = html.replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
        .replace('__META_DESCRIPTION__', description)
        .replace('__OG_TITLE__', title)
        .replace('__OG_DESCRIPTION__', description)
        .replace('__OG_IMAGE__', seo.ogImage || '/media/og-default.svg')
        .replace('__THEME__', appearance.theme || 'black-red')
        .replace('__LAYOUT__', appearance.layout || 'impact');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    });
  }
}

app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint nie istnieje.' }));
app.use((req, res) => res.status(404).json({ error: 'Nie znaleziono zasobu.' }));
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Wewnętrzny błąd serwera.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🥊 Łukasz Bielon Portal API → http://0.0.0.0:${PORT}`);
});
