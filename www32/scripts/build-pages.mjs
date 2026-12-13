#!/usr/bin/env node
/**
 * KOCIEWIE LIVE — generator statycznych podstron wydarzeń, sitemapy i manifestu.
 * Uruchomienie: node www32/scripts/build-pages.mjs
 * Wynik: www32/wydarzenia/<slug>.html, sitemap.xml, robots.txt, manifest.webmanifest
 *
 * Strony są w pełni statyczne (SEO, Open Graph, JSON-LD Event) i korzystają
 * z tego samego CSS/JS co aplikacja. Po wejściu app.js renderuje widok karty
 * na podstawie window.__PRELOADED_EVENT_ID__.
 */

import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');

const readJSON = async (file) => JSON.parse(await readFile(path.join(root, 'data', file), 'utf8'));
const events = await readJSON('events.json');
const sourceMediaData = await readJSON('source-event-media.json');
const config = await readJSON('config.json');
const site = config.site;
const siteUrl = site.url.replace(/\/$/, '') + '/';

const eventImageUrl = (event) => {
  const record = sourceMediaData.events?.[event.id];
  if (record?.sourceUrl === event.sourceUrl && Array.isArray(record.images)) {
    const allowedOrigins = new Set([new URL(event.sourceUrl).origin]);
    for (const value of record.imageOrigins || []) {
      try {
        const origin = new URL(value);
        if (origin.protocol === 'https:' && origin.origin === value) allowedOrigins.add(origin.origin);
      } catch { /* ignore malformed manually approved origin */ }
    }
    const thumbnail = record.thumbnail;
    if (thumbnail?.type === 'source' && record.images.includes(thumbnail.url)) {
      try {
        const image = new URL(thumbnail.url);
        if (image.protocol === 'https:' && allowedOrigins.has(image.origin)) return image.href;
      } catch { /* fall through to first approved image */ }
    }
    if (thumbnail?.type === 'place-source' && (record.placeImages || []).includes(thumbnail.url)) {
      try {
        const image = new URL(thumbnail.url);
        if (image.protocol === 'https:' && allowedOrigins.has(image.origin)) return image.href;
      } catch { /* fall through to first approved image */ }
    }
    if (thumbnail?.type === 'place' && /^assets\/images\/(jpg|webp|avif)\/[a-z0-9-]+\.(jpg|webp|avif)$/i.test(thumbnail.url || '')) return `${siteUrl}${thumbnail.url}`;
    const approved = record.images.find((value) => {
      try {
        const image = new URL(value);
        return image.protocol === 'https:' && allowedOrigins.has(image.origin);
      } catch { return false; }
    });
    if (approved) return approved;
  }
  return `${siteUrl}${event.image.jpg}`;
};

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const warsawOffset = (date) => {
  const probe = new Date(`${date}T12:00:00Z`);
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Warsaw', timeZoneName: 'longOffset' }).formatToParts(probe);
  return (parts.find((part) => part.type === 'timeZoneName')?.value || 'GMT+01:00').replace('GMT', '') || '+01:00';
};

const eventSchema = (event) => {
  const startTime = event.startTime || '00:00';
  const endTime = event.endTime || event.startTime || '23:59';
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    description: event.shortDescription || event.description,
    startDate: `${event.startDate}T${startTime}:00${warsawOffset(event.startDate)}`,
    endDate: `${event.endDate || event.startDate}T${endTime}:00${warsawOffset(event.endDate || event.startDate)}`,
    eventStatus: event.status === 'cancelled' ? 'https://schema.org/EventCancelled' : 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    inLanguage: 'pl-PL',
    url: `${siteUrl}wydarzenia/${event.slug}.html`,
    image: [eventImageUrl(event)],
    isAccessibleForFree: event.isFree === true,
    location: {
      '@type': 'Place',
      name: event.venue || event.city,
      address: {
        '@type': 'PostalAddress',
        streetAddress: event.address || '',
        addressLocality: event.city,
        addressCountry: 'PL',
      },
      ...(Number.isFinite(event.lat) && Number.isFinite(event.lng)
        ? { geo: { '@type': 'GeoCoordinates', latitude: event.lat, longitude: event.lng } }
        : {}),
    },
    organizer: event.organizer ? { '@type': 'Organization', name: event.organizer } : undefined,
    publisher: { '@type': 'Organization', name: site.name, url: siteUrl },
  };
};

const pageTemplate = (event) => {
  const description = (event.shortDescription || event.description || '').slice(0, 300);
  const canonical = `${siteUrl}wydarzenia/${event.slug}.html`;
  const dateLabel = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${event.startDate}T12:00:00Z`));
  return `<!DOCTYPE html>
<html lang="pl" data-layout="event-premium" data-theme="midnight">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${escapeHtml(event.title)} — ${escapeHtml(event.city)} | KOCIEWIE LIVE</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="theme-color" content="#0b0e16">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" href="../assets/icons/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="../assets/icons/favicon.ico" sizes="16x16 32x32 48x48">
  <link rel="apple-touch-icon" href="../assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="../manifest.webmanifest">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="KOCIEWIE LIVE">
  <meta property="og:locale" content="pl_PL">
  <meta property="og:title" content="${escapeHtml(event.title)} — ${escapeHtml(event.city)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${eventImageUrl(event)}">
  <meta property="og:image:alt" content="${escapeHtml(event.title)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(event.title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${eventImageUrl(event)}">
  <script>
    (function () {
      try {
        var layout = localStorage.getItem('kl_layout_v1');
        var theme = localStorage.getItem('kl_theme_v1');
        var layouts = ['event-premium', 'modern-city', 'dark-nightlife', 'editorial-magazine', 'immersive-cinematic', 'local-community', 'minimal-pro', 'dynamic-discovery'];
        var themes = ['midnight', 'sunset', 'forest', 'royal', 'light-premium', 'neon', 'warm-editorial'];
        if (layouts.indexOf(layout) === -1) layout = 'event-premium';
        if (themes.indexOf(theme) === -1) theme = 'midnight';
        document.documentElement.setAttribute('data-layout', layout);
        document.documentElement.setAttribute('data-theme', theme);
      } catch (error) {}
      window.__KOCIEWIE_ROOT__ = '../';
      window.__PRELOADED_EVENT_ID__ = ${JSON.stringify(event.slug)};
    })();
  </script>
  <link rel="preload" href="../assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=Fraunces:opsz,wght@9..144,400;9..144,600&display=swap">
  <link rel="stylesheet" href="../css/fonts.css">
  <link rel="stylesheet" href="../css/tokens.css">
  <link rel="stylesheet" href="../css/base.css">
  <link rel="stylesheet" href="../css/components.css">
  <link rel="stylesheet" href="../css/calendar.css">
  <link rel="stylesheet" href="../css/map.css">
  <link rel="stylesheet" href="../css/views.css">
  <link rel="stylesheet" href="../css/layouts.css">
  <link rel="stylesheet" href="../css/pages.css">
  <link rel="stylesheet" href="../css/responsive.css">
  <link rel="stylesheet" href="../css/features.css">
  <link rel="stylesheet" href="../assets/vendor/leaflet/leaflet.css">
  <script type="application/ld+json">${JSON.stringify(eventSchema(event))}</script>
  <script>document.documentElement.classList.add('js');</script>
</head>
<body>
  <a class="skip-link" href="#main">Przejdź do treści</a>
  <div class="scroll-progress" aria-hidden="true"><span class="scroll-progress__bar" id="scrollProgressBar"></span></div>
  <header class="site-header" id="siteHeader">
    <div class="container site-header__inner">
      <a class="brand" href="../index.html" aria-label="KOCIEWIE LIVE — strona główna">
        <span class="brand__mark">K</span>
        <span class="brand__text"><span class="brand__name">KOCIEWIE<b>·</b>LIVE</span><span class="brand__tag">Wydarzenia, które są obok Ciebie</span></span>
      </a>
    </div>
  </header>
  <main id="main" tabindex="-1">
    <noscript>
      <div class="container util-block-2">
        <h1>${escapeHtml(event.title)}</h1>
        <p>${escapeHtml(dateLabel)} · ${escapeHtml(event.city)} · ${escapeHtml(event.venue || '')}</p>
        <p>${escapeHtml(event.shortDescription || '')}</p>
        <p><a href="${escapeHtml(event.sourceUrl)}" rel="noopener noreferrer">Źródło: ${escapeHtml(event.sourceName)}</a></p>
      </div>
    </noscript>
    <div class="container boot-skeleton" aria-live="polite">
      <p class="boot-skeleton__label">Wczytywanie karty wydarzenia…</p>
      <div class="boot-skeleton__grid"><span class="boot-skeleton__card"></span><span class="boot-skeleton__card"></span></div>
    </div>
  </main>
  <footer class="site-footer" id="siteFooter"></footer>
  <div class="drawer-scrim" id="siteScrim"></div>
  <div id="customizerRoot"></div>
  <script src="../assets/vendor/lenis.min.js" defer></script>
  <script src="../assets/vendor/leaflet/leaflet.js" defer></script>
  <script type="module" src="../js/app.js"></script>
</body>
</html>
`;
};

const outDir = path.join(root, 'wydarzenia');
await mkdir(outDir, { recursive: true });
for (const event of events) {
  await writeFile(path.join(outDir, `${event.slug}.html`), pageTemplate(event), 'utf8');
}

// Usuń osierocone podstrony (np. po zmianie sluga).
const known = new Set(events.map((event) => `${event.slug}.html`));
for (const file of await readdir(outDir)) {
  if (file.endsWith('.html') && !known.has(file)) {
    console.warn(`Osierocona podstrona: wydarzenia/${file} (nie usuwam automatycznie)`);
  }
}

const lastmod = site.dataUpdatedAt || '2026-12-01';
const urls = [
  { loc: siteUrl, priority: '1.0', changefreq: 'daily' },
  ...events.map((event) => ({
    loc: `${siteUrl}wydarzenia/${event.slug}.html`,
    priority: event.featured ? '0.8' : '0.6',
    changefreq: event.status === 'cancelled' ? 'yearly' : 'weekly',
    image: eventImageUrl(event),
    title: event.title,
  })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
${entry.image ? `    <image:image><image:loc>${entry.image}</image:loc><image:title>${escapeHtml(entry.title || '')}</image:title></image:image>` : ''}
  </url>`,
  )
  .join('\n')}
</urlset>
`;
await writeFile(path.join(root, 'sitemap.xml'), sitemap, 'utf8');

await writeFile(
  path.join(root, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /data/\n\nSitemap: ${siteUrl}sitemap.xml\n`,
  'utf8',
);

await writeFile(
  path.join(root, 'manifest.webmanifest'),
  `${JSON.stringify(
    {
      id: './',
      name: site.name,
      short_name: site.shortName || site.name,
      description: site.description,
      lang: 'pl-PL',
      dir: 'ltr',
      start_url: './',
      scope: './',
      display: 'standalone',
      display_override: ['standalone', 'minimal-ui'],
      background_color: '#0b0e16',
      theme_color: '#0b0e16',
      categories: ['events', 'travel', 'lifestyle'],
      icons: [
        { src: 'assets/icons/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' },
        { src: 'assets/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: 'assets/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: 'assets/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
      shortcuts: [
        { name: 'Planer weekendowy', short_name: 'Plan weekend', url: './index.html#/planer', icons: [{ src: 'assets/icons/favicon.svg', sizes: 'any', type: 'image/svg+xml' }] },
        { name: 'Ulubione wydarzenia', short_name: 'Ulubione', url: './index.html#/wydarzenia?ulubione=1', icons: [{ src: 'assets/icons/favicon.svg', sizes: 'any', type: 'image/svg+xml' }] },
      ],
    },
    null,
    2,
  )}\n`,
  'utf8',
);

console.log(`Wygenerowano ${events.length} podstron w wydarzenia/ + sitemap.xml, robots.txt, manifest.webmanifest.`);
