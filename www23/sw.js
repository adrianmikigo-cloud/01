/* ==========================================================================
   WYDARZENIA KOCIEWIE – Service Worker (tryb offline dla wcześniej załadowanych danych)
   ========================================================================== */
const CACHE_NAME = 'wydarzenia-kociewie-www23-v1';
const CORE_ASSETS = [
  './index.html',
  './wydarzenia.html',
  './wydarzenie.html',
  './wybor-wygladu.html',
  './css/fonts.css',
  './css/variables.css',
  './css/global.css',
  './css/layout.css',
  './css/components.css',
  './css/calendar.css',
  './css/responsive.css',
  './js/device.js',
  './js/theme.js',
  './js/events.js',
  './js/filters.js',
  './js/search.js',
  './js/calendar.js',
  './js/social.js',
  './js/app.js',
  './data/events.json',
  './data/categories.json',
  './data/locations.json',
  './data/sources.json',
  './assets/icons/favicon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
