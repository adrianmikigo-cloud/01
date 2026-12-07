/* ==========================================================================
   Deutsch 4 · Lernstudio — Service Worker (Faza 1: PWA / offline)
   Strategy: precache app shell at install; navigations fall back to the cached
   index.html; same-origin static assets are served cache-first with runtime fill.
   ========================================================================== */
const CACHE_NAME = 'deutsch4-lernstudio-v1';

const CORE_ASSETS = [
    "./index.html",
    "./manifest.pl.webmanifest",
    "./manifest.de.webmanifest",
    "./manifest.en.webmanifest",
    "./css/app.css",
    "./css/base.css",
    "./css/tokens.css",
    "./js/app.js",
    "./js/core/diff.js",
    "./js/core/i18n.js",
    "./js/core/icons.js",
    "./js/core/math-utils.js",
    "./js/core/sound.js",
    "./js/core/speech.js",
    "./js/core/store.js",
    "./js/core/syllables.js",
    "./js/data/fiszki.js",
    "./js/data/hefte.js",
    "./js/data/lesen.js",
    "./js/data/mathe.js",
    "./js/data/schreiben.js",
    "./js/data/sprache.js",
    "./js/data/texte.js",
    "./js/views/exercise.js",
    "./js/views/fiszki.js",
    "./js/views/heft.js",
    "./js/views/home.js",
    "./js/views/lesen.js",
    "./js/views/mathe.js",
    "./js/views/portfolio.js",
    "./js/views/texte.js",
    "./assets/favicon.svg",
    "./assets/icon-192.png",
    "./assets/icon-512.png",
    "./assets/icon-maskable-512.png",
    "./assets/mascot-duo.jpg",
    "./assets/mascot-duo.webp",
    "./assets/reading-elbe.jpg",
    "./assets/reading-elbe.webp",
    "./assets/reading-fabel.jpg",
    "./assets/reading-fabel.webp"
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
  if (url.origin !== self.location.origin) return; // fonts/CDN go to the network

  // Navigations: network first, offline fallback to the cached app shell.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', clone));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Static assets: cache first, refresh the cache in the background.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
});
