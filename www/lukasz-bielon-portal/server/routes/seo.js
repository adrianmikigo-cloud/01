import { Router } from 'express';
import { all } from '../db/database.js';
import { PUBLIC_URL } from '../config.js';
import { escapeXml } from '../utils/helpers.js';

const router = Router();
const pub = "(status = 'published' OR (status = 'scheduled' AND publish_at <= datetime('now')))";

router.get('/sitemap.xml', (req, res) => {
  const staticPaths = ['', '/aktualnosci', '/tiktok', '/mma-prime', '/live', '/galeria', '/spolecznosc', '/narzedzia', '/narzedzia/memy', '/narzedzia/shorts', '/narzedzia/generatory'];
  const articles = all(`SELECT slug, updated_at FROM articles WHERE ${pub}`);
  const events = all('SELECT slug, created_at FROM events');
  const urls = [
    ...staticPaths.map((p) => ({ loc: `${PUBLIC_URL}${p || '/'}`, lastmod: null })),
    ...articles.map((a) => ({ loc: `${PUBLIC_URL}/aktualnosci/${a.slug}`, lastmod: a.updated_at })),
    ...events.map((e) => ({ loc: `${PUBLIC_URL}/mma-prime/${e.slug}`, lastmod: e.created_at }))
  ];
  const body = urls.map((u) => `  <url><loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `<lastmod>${escapeXml(String(u.lastmod).slice(0, 10))}</lastmod>` : ''}<changefreq>weekly</changefreq></url>`).join('\n');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`);
});

router.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${PUBLIC_URL}/sitemap.xml\n`);
});

export default router;
