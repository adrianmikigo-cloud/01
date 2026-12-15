const VERSION = 'kl-www32-v19';
const CORE_CACHE = `${VERSION}-core`;
const DATA_CACHE = `${VERSION}-data`;
const IMAGE_CACHE = `${VERSION}-images`;
const MAX_IMAGES = 120;

const CORE_FILES = [
  './', './index.html', './prosty.html', './manifest.webmanifest', './assets/icons/favicon.svg',
  './assets/vendor/fullcalendar/index.global.min.js', './assets/vendor/fullcalendar/pl.global.min.js',
  './assets/vendor/lenis.min.js', './assets/vendor/leaflet/leaflet.js', './assets/vendor/leaflet/leaflet.css',
  './assets/vendor/leaflet/images/layers.png', './assets/vendor/leaflet/images/layers-2x.png',
  './assets/vendor/leaflet/images/marker-icon.png', './assets/vendor/leaflet/images/marker-icon-2x.png', './assets/vendor/leaflet/images/marker-shadow.png',
  './css/base.css', './css/calendar.css', './css/components.css', './css/fonts.css', './css/layouts.css', './css/map.css', './css/pages.css', './css/responsive.css', './css/tokens.css', './css/views.css', './css/features.css', './css/simple.css', './assets/icons/event-icons.svg',
  './js/app.js', './js/simple.js',
  './js/components/calendar.js', './js/components/cards.js', './js/components/customizer.js', './js/components/filters.js', './js/components/footer.js', './js/components/header.js', './js/components/lightbox.js', './js/components/map.js', './js/components/pagehead.js', './js/components/searchbar.js', './js/components/share.js', './js/components/toast.js',
  './js/core/calendar-export.js', './js/core/data.js', './js/core/dom.js', './js/core/format.js', './js/core/freshness.js', './js/core/i18n.js', './js/core/icons.js', './js/core/motion.js', './js/core/notifications.js', './js/core/router.js', './js/core/store.js',
  './js/views/about.js', './js/views/admin.js', './js/views/calendar.js', './js/views/categories.js', './js/views/contact.js', './js/views/detail.js', './js/views/events.js', './js/views/home.js', './js/views/locations.js', './js/views/map.js', './js/views/news.js', './js/views/notifications.js', './js/views/notfound.js', './js/views/planner.js', './js/views/sources.js', './js/views/submission.js',
  './data/categories.json', './data/config.json', './data/events.json', './data/locations.json', './data/news.json', './data/sources.json', './data/source-event-media.json', './data/source-event-text.json',
];

const scopedUrl = (path) => new URL(path, self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CORE_CACHE);
    await cache.addAll(CORE_FILES.map(scopedUrl));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = new Set([CORE_CACHE, DATA_CACHE, IMAGE_CACHE]);
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith('kl-www32-') && !keep.has(name)).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function trimImageCache(cache) {
  const keys = await cache.keys();
  if (keys.length <= MAX_IMAGES) return;
  await Promise.all(keys.slice(0, keys.length - MAX_IMAGES).map((request) => cache.delete(request)));
}

async function validJSON(response) {
  try { await response.clone().json(); return true; } catch { return false; }
}

async function networkFirst(request, cacheName) {
  let cache;
  try { cache = await caches.open(cacheName); } catch { /* network can still work */ }
  const isJSON = /\.json$/i.test(new URL(request.url).pathname);
  try {
    const response = await fetch(request);
    if (response.ok) {
      if (isJSON && !(await validJSON(response))) throw new Error('Invalid JSON response');
      // A full cache must never prevent a valid network response from reaching the page.
      try { if (cache) await cache.put(request, response.clone()); } catch { /* cache unavailable */ }
    }
    return response;
  } catch {
    const cached = cache ? await cache.match(request, { ignoreSearch: true }) : null;
    if (cached && (!isJSON || await validJSON(cached))) return cached;
    throw new Error('Offline or invalid response and no valid cached data');
  }
}

async function imageFirst(request) {
  const cache = await caches.open(IMAGE_CACHE);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
    await trimImageCache(cache);
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.href.startsWith(scope.href)) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CORE_CACHE);
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        return (await caches.match(request, { ignoreSearch: true })) || (await caches.match(scopedUrl('./index.html')));
      }
    })());
    return;
  }

  if (/\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(url.pathname)) {
    event.respondWith(imageFirst(request).catch(async () => (await caches.match(request, { ignoreSearch: true })) || Response.error()));
    return;
  }

  const cacheName = /\.json$/i.test(url.pathname) ? DATA_CACHE : CORE_CACHE;
  event.respondWith(networkFirst(request, cacheName).catch(async () => {
    // Do not fall back to an unvalidated JSON entry in a different cache.
    if (/\.json$/i.test(url.pathname)) return Response.error();
    return (await caches.match(request, { ignoreSearch: true })) || Response.error();
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = event.notification.data?.url || scopedUrl('./');
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if (client.url.startsWith(self.registration.scope) && 'focus' in client) {
        await client.focus();
        if ('navigate' in client) await client.navigate(target);
        return;
      }
    }
    await self.clients.openWindow(target);
  })());
});
