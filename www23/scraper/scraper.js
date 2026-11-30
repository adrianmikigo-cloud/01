#!/usr/bin/env node
/**
 * WYDARZENIA KOCIEWIE – Główny moduł scrapera i walidatora danych (Node.js 18+)
 *
 * Tryby uruchomienia:
 *   node scraper/scraper.js --validate        # Walidacja i deduplikacja istniejącej bazy /data/events.json + generowanie SEO/OG/sitemap
 *   node scraper/scraper.js                   # Pobranie danych ze źródeł (z poszanowaniem robots.txt, cache i rate-limit) + bezpieczny merge
 *
 * Zabezpieczenia:
 *   1. Sprawdza robots.txt każdej domeny przed pobraniem.
 *   2. Utrzymuje lokalny cache HTTP w scraper/.cache/ (brak nadmiarowego odpytywania serwerów).
 *   3. Stosuje opóźnienie (rate-limit) pomiędzy zapytaniami.
 *   4. Nigdy nie kasuje działającej bazy /data/events.json, jeśli źródło zwróci błąd sieci lub timeout.
 *   5. Generuje statyczne strony SEO/OpenGraph w /wydarzenia/<id>.html oraz aktualizuje sitemap.xml.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { SCRAPER_CONFIG, SCRAPER_SOURCES } from './sources.js';
import { normalizeEventRecord } from './normalize.js';
import { deduplicateEvents } from './deduplicate.js';
import { parseSourcePayload } from './parser.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const CACHE_DIR = path.join(__dirname, '.cache');
const STATIC_EVENTS_DIR = path.join(ROOT_DIR, 'wydarzenia');
const BASE_SITE_URL = 'https://adrianmikigo-cloud.github.io/01/www23';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function checkRobotsAllowed(targetUrl) {
  try {
    const u = new URL(targetUrl);
    const robotsUrl = `${u.origin}/robots.txt`;
    const body = await fetchWithCache(robotsUrl, true);
    if (!body) return true;
    const lines = body.split(/\r?\n/);
    let appliesToStar = false;
    for (const rawLine of lines) {
      const line = rawLine.split('#')[0].trim();
      if (!line) continue;
      if (/^user-agent:\s*\*/i.test(line)) {
        appliesToStar = true;
      } else if (/^user-agent:/i.test(line)) {
        appliesToStar = false;
      } else if (appliesToStar && /^disallow:/i.test(line)) {
        const rule = line.replace(/^disallow:\s*/i, '').trim();
        if (rule === '/') return false;
        if (rule && u.pathname.startsWith(rule)) return false;
      }
    }
    return true;
  } catch {
    return true;
  }
}

async function fetchWithCache(url, quiet = false) {
  await fs.mkdir(CACHE_DIR, { recursive: true });
  const hash = crypto.createHash('sha1').update(url).digest('hex');
  const cacheFile = path.join(CACHE_DIR, `${hash}.txt`);

  try {
    const stat = await fs.stat(cacheFile);
    if (Date.now() - stat.mtimeMs < SCRAPER_CONFIG.cacheTtlMs) {
      return await fs.readFile(cacheFile, 'utf8');
    }
  } catch {
    // brak w cache
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SCRAPER_CONFIG.requestTimeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': SCRAPER_CONFIG.userAgent,
        Accept: 'text/html,application/xhtml+xml,application/xml,text/calendar;q=0.9,*/*;q=0.8'
      },
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    await fs.writeFile(cacheFile, text, 'utf8');
    return text;
  } catch (err) {
    if (!quiet) {
      console.warn(`[WARN] Nie udało się pobrać ${url}: ${err.message} (zachowuję dotychczasowe dane)`);
    }
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function generateStaticSeoArtifacts(events, categories, locations) {
  await fs.mkdir(STATIC_EVENTS_DIR, { recursive: true });
  const catMap = new Map(categories.map((c) => [c.id, c]));
  const locMap = new Map(locations.map((l) => [l.id, l]));

  for (const ev of events) {
    const cat = catMap.get(ev.category) || { name: 'WYDARZENIE', color: '#f97316' };
    const loc = locMap.get(ev.locationId);
    const ogImage = ev.posterLocal
      ? `${BASE_SITE_URL}/${ev.posterLocal}`
      : (ev.posterRemote || (loc ? `${BASE_SITE_URL}/${loc.image}` : `${BASE_SITE_URL}/assets/images/jpg/starogard-rynek-ratusz.jpg`));
    const canonicalUrl = `${BASE_SITE_URL}/wydarzenie.html?id=${encodeURIComponent(ev.id)}`;
    const staticPageUrl = `${BASE_SITE_URL}/wydarzenia/${encodeURIComponent(ev.id)}.html`;
    const metaDesc = ev.shortDescription || ev.description || `${ev.title} – ${ev.city} (${ev.startDate}). Szczegóły wydarzenia na portalu WYDARZENIA KOCIEWIE.`;

    const schemaOrg = {
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: ev.title,
      startDate: ev.startTime ? `${ev.startDate}T${ev.startTime}:00+01:00` : ev.startDate,
      endDate: ev.endTime ? `${ev.endDate || ev.startDate}T${ev.endTime}:00+01:00` : (ev.endDate || ev.startDate),
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      description: metaDesc,
      image: [ogImage],
      url: staticPageUrl,
      location: {
        '@type': 'Place',
        name: ev.venue || ev.city,
        address: {
          '@type': 'PostalAddress',
          streetAddress: ev.address || undefined,
          addressLocality: ev.city,
          addressRegion: 'Pomorskie',
          addressCountry: 'PL'
        },
        ...(typeof ev.lat === 'number' && typeof ev.lng === 'number'
          ? { geo: { '@type': 'GeoCoordinates', latitude: ev.lat, longitude: ev.lng } }
          : {})
      },
      ...(ev.organizer
        ? { organizer: { '@type': 'Organization', name: ev.organizer, url: ev.sourceUrl || undefined } }
        : {}),
      ...(ev.isFree === true
        ? { isAccessibleForFree: true }
        : {})
    };

    const html = `<!DOCTYPE html>
<html lang="pl" data-variant="v1-portal" data-palette="dark-premium">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover, interactive-widget=resizes-content">
  <title>${escapeHtml(ev.title.toUpperCase())} | ${escapeHtml(ev.city)} (${escapeHtml(ev.startDate)}) – WYDARZENIA KOCIEWIE</title>
  <meta name="description" content="${escapeHtml(metaDesc.slice(0, 165))}">
  <meta name="theme-color" content="#0d0f14">
  <link rel="canonical" href="${escapeHtml(staticPageUrl)}">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="pl_PL">
  <meta property="og:site_name" content="WYDARZENIA KOCIEWIE">
  <meta property="og:title" content="${escapeHtml(ev.title.toUpperCase())} – ${escapeHtml(ev.city)}">
  <meta property="og:description" content="${escapeHtml(metaDesc.slice(0, 195))}">
  <meta property="og:image" content="${escapeHtml(ogImage)}">
  <meta property="og:url" content="${escapeHtml(staticPageUrl)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(ev.title.toUpperCase())} – ${escapeHtml(ev.city)}">
  <meta name="twitter:description" content="${escapeHtml(metaDesc.slice(0, 195))}">
  <meta name="twitter:image" content="${escapeHtml(ogImage)}">
  <link rel="icon" type="image/svg+xml" href="../assets/icons/favicon.svg">
  <link rel="stylesheet" href="../css/fonts.css">
  <link rel="stylesheet" href="../css/variables.css">
  <link rel="stylesheet" href="../css/global.css">
  <link rel="stylesheet" href="../css/layout.css">
  <link rel="stylesheet" href="../css/components.css">
  <link rel="stylesheet" href="../css/calendar.css">
  <link rel="stylesheet" href="../css/responsive.css">
  <link rel="stylesheet" href="../assets/vendor/leaflet/leaflet.css">
  <script type="application/ld+json">${JSON.stringify(schemaOrg)}</script>
  <script>
    (function(){
      try {
        var v = localStorage.getItem('wk_portal_variant_v1');
        var p = localStorage.getItem('wk_portal_palette_v1');
        if (v) document.documentElement.setAttribute('data-variant', v);
        if (p) document.documentElement.setAttribute('data-palette', p);
      } catch (e) {}
    })();
    window.__PRELOADED_EVENT_ID__ = ${JSON.stringify(ev.id)};
    window.__ASSET_PREFIX__ = '../';
  </script>
</head>
<body data-page="detail" data-root-prefix="../">
  <a href="#page-main" class="skip-link">Przejdź do głównej treści</a>
  <div id="site-header-mount"></div>
  <main id="page-main" tabindex="-1">
    <div class="container section">
      <article style="max-width:780px;margin:0 auto;padding:1.5rem;border-radius:var(--radius-lg);background:var(--bg-surface);border:1px solid var(--border-subtle);">
        <p style="margin-bottom:0.75rem;"><a href="../wydarzenia.html">← Powrót do wszystkich wydarzeń na Kociewiu</a></p>
        <h1 class="detail-title">${escapeHtml(ev.title.toUpperCase())}</h1>
        <p><strong>Data:</strong> ${escapeHtml(ev.startDate)}${ev.startTime ? ` · godz. ${escapeHtml(ev.startTime)}` : ''}</p>
        <p><strong>Miejscowość:</strong> ${escapeHtml(ev.city)}${ev.venue ? ` — ${escapeHtml(ev.venue)}` : ''}</p>
        <p><strong>Kategoria:</strong> ${escapeHtml(cat.name)}</p>
        ${ev.organizer ? `<p><strong>Organizator:</strong> ${escapeHtml(ev.organizer)}</p>` : ''}
        ${ev.price ? `<p><strong>Wstęp / bilety:</strong> ${escapeHtml(ev.price)}</p>` : ''}
        <p style="margin-top:0.85rem;">${escapeHtml(ev.description || metaDesc)}</p>
        ${ev.sourceUrl ? `<p style="margin-top:0.85rem;"><a href="${escapeHtml(ev.sourceUrl)}" rel="noopener noreferrer">Przejdź do oficjalnego źródła (${escapeHtml(ev.sourceName)}) ↗</a></p>` : ''}
      </article>
    </div>
  </main>
  <div id="site-footer-mount"></div>
  <script src="../assets/vendor/leaflet/leaflet.js"></script>
  <script src="../js/device.js"></script>
  <script src="../js/theme.js"></script>
  <script src="../js/events.js"></script>
  <script src="../js/filters.js" ></script>
  <script src="../js/search.js"></script>
  <script src="../js/calendar.js"></script>
  <script src="../js/social.js"></script>
  <script src="../js/app.js"></script>
</body>
</html>
`;
    await fs.writeFile(path.join(STATIC_EVENTS_DIR, `${ev.id}.html`), html, 'utf8');
  }

  // Generowanie sitemap.xml
  const today = '2026-11-29';
  const staticPages = [
    { loc: `${BASE_SITE_URL}/index.html`, priority: '1.0', changefreq: 'daily' },
    { loc: `${BASE_SITE_URL}/wydarzenia.html`, priority: '0.9', changefreq: 'daily' },
    { loc: `${BASE_SITE_URL}/wybor-wygladu.html`, priority: '0.7', changefreq: 'weekly' }
  ];
  const eventUrls = events.map((ev) => ({
    loc: `${BASE_SITE_URL}/wydarzenia/${encodeURIComponent(ev.id)}.html`,
    priority: ev.featured ? '0.8' : '0.7',
    changefreq: 'weekly'
  }));

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticPages, ...eventUrls]
  .map(
    (u) => `  <url>
    <loc>${escapeHtml(u.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  await fs.writeFile(path.join(ROOT_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
}

async function main() {
  const validateOnly = process.argv.includes('--validate');
  const locationsRaw = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'locations.json'), 'utf8'));
  const categoriesRaw = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'categories.json'), 'utf8'));
  const locationsById = new Map(locationsRaw.map((l) => [l.id, l]));

  let existingEvents = [];
  const eventsPath = path.join(DATA_DIR, 'events.json');
  try {
    existingEvents = JSON.parse(await fs.readFile(eventsPath, 'utf8'));
  } catch {
    existingEvents = [];
  }

  const collected = [...existingEvents];

  if (!validateOnly) {
    for (const source of SCRAPER_SOURCES) {
      for (const endpoint of source.endpoints) {
        const allowed = await checkRobotsAllowed(endpoint);
        if (!allowed) {
          console.log(`[SKIP] robots.txt zabrania pobierania ${endpoint}`);
          continue;
        }
        const payload = await fetchWithCache(endpoint);
        if (payload) {
          const parsed = parseSourcePayload(payload, source);
          console.log(`[OK] ${source.name} (${endpoint}) -> rozpoznano ${parsed.length} pozycji`);
          collected.push(...parsed);
        }
        await sleep(SCRAPER_CONFIG.requestDelayMs);
      }
    }
  }

  const normalized = collected
    .map((item) => normalizeEventRecord(item, locationsById))
    .filter(Boolean);

  const deduplicated = deduplicateEvents(normalized);

  if (deduplicated.length === 0 && existingEvents.length > 0) {
    console.error('[ABORT] Wynik pusty — zachowano istniejący plik data/events.json bez nadpisywania.');
    process.exitCode = 1;
    return;
  }

  await fs.writeFile(eventsPath, `${JSON.stringify(deduplicated, null, 2)}\n`, 'utf8');
  await generateStaticSeoArtifacts(deduplicated, categoriesRaw, locationsRaw);
  console.log(`[DONE] Zapisano ${deduplicated.length} zdeduplikowanych wydarzeń do data/events.json oraz wygenerowano strony SEO i sitemap.xml.`);
}

main().catch((err) => {
  console.error('[ERROR]', err);
  process.exitCode = 1;
});
