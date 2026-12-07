/* ==========================================================================
   www34 — Service Worker (tryb offline PWA dla pracy przedstawiciela w terenie)
   ========================================================================== */

const CACHE_NAME = 'handlowiec-pro-www34-v2';
const SHELL_ASSETS = [
  './',
  './index.html',
  './favicon.svg',
  './manifest.webmanifest',
  './css/tokens.css',
  './css/base.css',
  './css/app.css',
  './js/early.js',
  './js/utils.js',
  './js/route-plan.js',
  './js/domains.js',
  './js/seed.js',
  './js/store.js',
  './js/charts.js',
  './js/modals.js',
  './js/forms.js',
  './js/app.js',
  './js/views/dashboard.js',
  './js/views/route.js',
  './js/views/audit.js',
  './js/views/clients.js',
  './js/views/catalog.js',
  './js/views/pipeline.js',
  './js/views/orders.js',
  './js/views/tasks.js',
  './js/views/map.js',
  './js/views/reports.js',
  './js/views/settings.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first z fallbackiem do cache (zawsze świeży kod online, pełna praca offline)
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html'))),
  );
});
