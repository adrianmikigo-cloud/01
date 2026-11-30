/* ==========================================================================
   WYDARZENIA KOCIEWIE – Warstwa Danych JSON, Cache Offline i Sanityzacja
   Oddziela dane (/data/*.json) od interfejsu i zapewnia działanie offline!
   ========================================================================== */
(function () {
  'use strict';

  const OFFLINE_CACHE_KEY = 'wk_portal_offline_dataset_v1';
  const REFERENCE_TODAY = '2026-11-29';

  const PL_MONTHS_GEN = [
    'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca',
    'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'
  ];
  const PL_MONTHS_NOM = [
    'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
    'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'
  ];
  const PL_WEEKDAYS = [
    'Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'
  ];
  const PL_WEEKDAYS_SHORT = ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sb'];

  let store = null;
  let loadPromise = null;

  function getRootPrefix() {
    if (typeof window.__ASSET_PREFIX__ === 'string') return window.__ASSET_PREFIX__;
    return document.body && document.body.dataset.rootPrefix ? document.body.dataset.rootPrefix : '';
  }

  function resolveAssetUrl(relPath) {
    if (!relPath) return null;
    if (/^https?:\/\//i.test(relPath)) return relPath;
    return `${getRootPrefix()}${relPath.replace(/^\.?\//, '')}`;
  }

  function buildPictureHtml(localJpgPath, remoteUrl, altText, eager = false) {
    const esc = window.WKUtils.esc;
    const loadingAttr = eager ? 'eager' : 'lazy';
    const fetchPrio = eager ? ' fetchpriority="high"' : '';

    if (localJpgPath && /assets\/(images|posters)\/jpg\/([^/]+)\.jpg$/i.test(localJpgPath)) {
      const m = localJpgPath.match(/assets\/(images|posters)\/jpg\/([^/]+)\.jpg$/i);
      const folder = m[1];
      const baseName = m[2];
      const avif = resolveAssetUrl(`assets/${folder}/avif/${baseName}.avif`);
      const webp = resolveAssetUrl(`assets/${folder}/webp/${baseName}.webp`);
      const jpg = resolveAssetUrl(localJpgPath);
      return `<picture>
        <source srcset="${esc(avif)}" type="image/avif">
        <source srcset="${esc(webp)}" type="image/webp">
        <img src="${esc(jpg)}" alt="${esc(altText)}" loading="${loadingAttr}" decoding="async"${fetchPrio}>
      </picture>`;
    }

    if (localJpgPath) {
      return `<img src="${esc(resolveAssetUrl(localJpgPath))}" alt="${esc(altText)}" loading="${loadingAttr}" decoding="async"${fetchPrio}>`;
    }

    if (remoteUrl) {
      return `<img src="${esc(remoteUrl)}" alt="${esc(altText)}" loading="${loadingAttr}" decoding="async" referrerpolicy="no-referrer" data-remote-poster="1">`;
    }

    return '';
  }

  function getReferenceTodayIso() {
    // Używamy bieżącej daty systemowej z bezpiecznym odniesieniem do kalendarza 2026/2027
    try {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      const iso = `${y}-${m}-${d}`;
      if (iso >= '2026-01-01' && iso <= '2027-12-31') return iso;
    } catch {
      // fallback
    }
    return REFERENCE_TODAY;
  }

  function parseIsoDateLocal(isoStr) {
    const [y, m, d] = String(isoStr || REFERENCE_TODAY).split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
  }

  function toIsoDate(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatDateHuman(startDate, endDate) {
    if (!startDate) return '';
    const s = parseIsoDateLocal(startDate);
    const dayName = PL_WEEKDAYS_SHORT[s.getDay()];
    const d1 = s.getDate();
    const m1 = PL_MONTHS_GEN[s.getMonth()];
    const y1 = s.getFullYear();
    if (!endDate || endDate === startDate) {
      return `${dayName}, ${d1} ${m1} ${y1}`;
    }
    const e = parseIsoDateLocal(endDate);
    if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) {
      return `${d1}–${e.getDate()} ${m1} ${y1}`;
    }
    return `${d1} ${m1} – ${e.getDate()} ${PL_MONTHS_GEN[e.getMonth()]} ${e.getFullYear()}`;
  }

  function formatDateBadge(startDate, endDate) {
    if (!startDate) return '';
    const [, m1, d1] = startDate.split('-');
    if (!endDate || endDate === startDate) return `${d1}.${m1}`;
    const [, m2, d2] = endDate.split('-');
    return m1 === m2 ? `${d1}–${d2}.${m1}` : `${d1}.${m1}–${d2}.${m2}`;
  }

  function formatFullWeekdayDate(isoDate) {
    const d = parseIsoDateLocal(isoDate);
    return `${PL_WEEKDAYS[d.getDay()]}, ${d.getDate()} ${PL_MONTHS_GEN[d.getMonth()]} ${d.getFullYear()}`;
  }

  function getMonthLabel(year, monthZeroIndexed) {
    return `${PL_MONTHS_NOM[monthZeroIndexed]} ${year}`;
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function eventOccursOnDate(ev, isoDate) {
    const start = ev.startDate;
    const end = ev.endDate || ev.startDate;
    return isoDate >= start && isoDate <= end;
  }

  function eventOverlapsRange(ev, fromIso, toIso) {
    const start = ev.startDate;
    const end = ev.endDate || ev.startDate;
    return start <= toIso && end >= fromIso;
  }

  function getEventHref(ev) {
    return `${getRootPrefix()}wydarzenie.html?id=${encodeURIComponent(ev.id)}`;
  }

  function sanitizeDataset(rawData) {
    const categories = Array.isArray(rawData.categories) ? rawData.categories : [];
    const locations = Array.isArray(rawData.locations) ? rawData.locations : [];
    const sources = Array.isArray(rawData.sources) ? rawData.sources : [];
    const catMap = new Map(categories.map((c) => [c.id, c]));
    const locMap = new Map(locations.map((l) => [l.id, l]));

    const events = (Array.isArray(rawData.events) ? rawData.events : []).map((ev) => {
      const cat = catMap.get(ev.category) || { id: 'inne', name: 'INNE', icon: 'sparkles', color: '#64748b' };
      const loc = locMap.get(ev.locationId) || null;
      const searchBlob = window.WKUtils.normalizeSearchText(
        [
          ev.title,
          ev.city,
          loc ? loc.name : '',
          ev.venue || '',
          cat.name,
          ev.organizer || '',
          ev.startDate,
          formatDateBadge(ev.startDate, ev.endDate)
        ].join(' ')
      );
      return {
        ...ev,
        priceText: ev.price || ev.priceText || null,
        fallbackImage:
          ev.venueImageLocal ||
          ev.fallbackImage ||
          (loc && loc.image) ||
          'assets/images/jpg/starogard-rynek-ratusz.jpg',
        categoryMeta: cat,
        locationMeta: loc,
        _searchBlob: searchBlob
      };
    });

    return { events, categories, locations, sources, catMap, locMap, isOfflineFallback: Boolean(rawData.isOfflineFallback) };
  }

  async function loadAllData() {
    if (store) return store;
    if (loadPromise) return loadPromise;

    const prefix = getRootPrefix();
    loadPromise = (async () => {
      try {
        const [eventsRes, catsRes, locsRes, sourcesRes] = await Promise.all([
          fetch(`${prefix}data/events.json`),
          fetch(`${prefix}data/categories.json`),
          fetch(`${prefix}data/locations.json`),
          fetch(`${prefix}data/sources.json`)
        ]);
        if (!eventsRes.ok || !catsRes.ok || !locsRes.ok) {
          throw new Error('Błąd HTTP podczas ładowania plików JSON');
        }
        const [events, categories, locations, sources] = await Promise.all([
          eventsRes.json(),
          catsRes.json(),
          locsRes.json(),
          sourcesRes.ok ? sourcesRes.json() : []
        ]);

        const payload = { events, categories, locations, sources, cachedAt: new Date().toISOString() };
        try {
          window.localStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(payload));
        } catch {
          // przekroczony limit storage lub tryb prywatny
        }
        store = sanitizeDataset(payload);
        return store;
      } catch (err) {
        // Fallback offline z wcześniej zapisanych danych w localStorage
        try {
          const cached = window.localStorage.getItem(OFFLINE_CACHE_KEY);
          if (cached) {
            const parsed = JSON.parse(cached);
            parsed.isOfflineFallback = true;
            store = sanitizeDataset(parsed);
            return store;
          }
        } catch {
          // brak cache
        }
        throw err;
      }
    })();

    return loadPromise;
  }

  // Rejestracja Service Workera dla pełnej odporności offline na GitHub Pages / HTTPS / localhost
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      const swUrl = `${getRootPrefix()}sw.js`;
      navigator.serviceWorker.register(swUrl).catch(() => {});
    });
  }

  window.WKEvents = {
    loadAllData,
    getStore: () => store,
    getRootPrefix,
    resolveAssetUrl,
    buildPictureHtml,
    getReferenceTodayIso,
    parseIsoDateLocal,
    toIsoDate,
    formatDateHuman,
    formatDateBadge,
    formatFullWeekdayDate,
    getMonthLabel,
    haversineKm,
    eventOccursOnDate,
    eventOverlapsRange,
    getEventHref
  };
})();
