/**
 * KOCIEWIE LIVE — warstwa danych.
 * Źródło prawdy: /data/*.json (statyczne pliki gotowe dla GitHub Pages).
 * Moduł normalizuje rekordy, wylicza fazę wydarzenia i udostępnia zapytania
 * używane przez wszystkie widoki oraz wszystkie układy.
 */

import {
  todayISO,
  addDays,
  startOfWeek,
  endOfMonth,
  eventPhase,
  parseISO,
  haversineKm,
} from './format.js';
import { getFavorites, getDrafts } from './store.js';
import { freshnessInfo } from './freshness.js';
import { assetRoot } from './dom.js';

const state = {
  config: null,
  events: [],
  categories: [],
  locations: [],
  sources: [],
  news: [],
  ready: false,
  error: null,
};

const fold = (value = '') =>
  String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .toLowerCase();

const rootPrefix = () => assetRoot() || '';

async function fetchJSON(file) {
  const response = await fetch(`${rootPrefix()}data/${file}`, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Nie udało się wczytać data/${file} (${response.status})`);
  return response.json();
}

function normaliseEvent(event, categoriesById, locationsById) {
  const category = categoriesById[event.category] || {
    id: event.category,
    name: event.category,
    label: event.category,
    color: '#3d7bff',
    icon: 'sparkles',
  };
  const categories = (event.categories || [event.category])
    .map((id) => categoriesById[id])
    .filter(Boolean);
  const location = locationsById[event.locationId] || null;
  const searchText = fold(
    [
      event.title,
      event.shortDescription,
      event.description,
      event.city,
      event.venue,
      event.address,
      event.organizer,
      event.sourceName,
      category.label,
      category.name,
      ...categories.map((c) => c.label),
      ...(event.tags || []),
    ].join(' '),
  );

  return {
    ...event,
    slug: event.slug || event.id,
    categories,
    categoryMeta: category,
    locationMeta: location,
    phase: eventPhase(event),
    searchText,
  };
}

export async function loadData() {
  if (state.ready) return state;
  try {
    const [config, events, categories, locations, sources, news, sourceTextData, sourceMediaData] = await Promise.all([
      fetchJSON('config.json'),
      fetchJSON('events.json'),
      fetchJSON('categories.json'),
      fetchJSON('locations.json'),
      fetchJSON('sources.json'),
      fetchJSON('news.json'),
      fetchJSON('source-event-text.json'),
      fetchJSON('source-event-media.json'),
    ]);

    const categoriesById = Object.fromEntries(categories.map((c) => [c.id, c]));
    const locationsById = Object.fromEntries(locations.map((l) => [l.id, l]));

    const base = events.map((event) => {
      const approvedText = sourceTextData.events?.[event.id];
      const sourceArticleText = approvedText?.sourceUrl === event.sourceUrl && typeof approvedText.text === 'string' ? approvedText.text : '';
      const approvedMedia = sourceMediaData.events?.[event.id];
      const approvedImageOrigins = approvedMedia?.sourceUrl === event.sourceUrl && Array.isArray(approvedMedia.imageOrigins)
        ? approvedMedia.imageOrigins.filter((value) => {
          try {
            const origin = new URL(value);
            return origin.protocol === 'https:' && origin.origin === value;
          } catch { return false; }
        })
        : [];
      const sourceArticleImageOrigins = [...new Set([
        new URL(event.sourceUrl).origin,
        ...approvedImageOrigins,
      ])];
      const sourceArticleImages = approvedMedia?.sourceUrl === event.sourceUrl && Array.isArray(approvedMedia.images)
        ? approvedMedia.images.filter((value) => {
          try {
            const image = new URL(value);
            return image.protocol === 'https:' && sourceArticleImageOrigins.includes(image.origin);
          } catch { return false; }
        })
        : [];
      const selectedThumbnail = approvedMedia?.sourceUrl === event.sourceUrl ? approvedMedia.thumbnail : null;
      let sourceArticleThumbnail = null;
      if (selectedThumbnail && typeof selectedThumbnail === 'object' && typeof selectedThumbnail.url === 'string') {
        const sourceImage = selectedThumbnail.type === 'source' && sourceArticleImages.includes(selectedThumbnail.url);
        const placeSourceImage = selectedThumbnail.type === 'place-source' && (approvedMedia.placeImages || []).includes(selectedThumbnail.url) && (() => { try { const image = new URL(selectedThumbnail.url); return image.protocol === 'https:' && sourceArticleImageOrigins.includes(image.origin); } catch { return false; } })();
        const placeImage = selectedThumbnail.type === 'place' && /^assets\/images\/(jpg|webp|avif)\/[a-z0-9-]+\.(jpg|webp|avif)$/i.test(selectedThumbnail.url);
        if (sourceImage || placeSourceImage || placeImage) {
          const crop = (value) => Number.isFinite(Number(value)) ? Math.max(0, Math.min(100, Number(value))) : 50;
          sourceArticleThumbnail = { type: selectedThumbnail.type, url: selectedThumbnail.url, x: crop(selectedThumbnail.x), y: crop(selectedThumbnail.y) };
        }
      }
      const eventSpecificMedia = sourceArticleImages.length
        ? {
          image: { jpg: sourceArticleImages[0] },
          gallery: sourceArticleImages.map((jpg) => ({ jpg })),
        }
        : {};
      return normaliseEvent({ ...event, ...eventSpecificMedia, sourceArticleText, sourceArticleImages, sourceArticleImageOrigins, sourceArticleThumbnail }, categoriesById, locationsById);
    });
    const drafts = getDrafts().map((draft) =>
      normaliseEvent({ ...draft, isDraft: true, sourceName: draft.sourceName || 'Szkic lokalny' }, categoriesById, locationsById),
    );

    state.config = config;
    state.categories = categories;
    state.locations = locations;
    state.sources = sources;
    state.news = news;
    state.events = [...drafts, ...base];
    state.ready = true;
    return state;
  } catch (error) {
    state.error = error;
    throw error;
  }
}

export function getState() {
  return state;
}

export function getConfig() {
  return state.config?.site || {};
}

export function getSiteUrl() {
  return (getConfig().url || `${location.origin}${location.pathname}`).replace(/\/$/, '') + '/';
}

export function allEvents() {
  return state.events;
}

export function baseEvents() {
  return state.events.filter((e) => !e.isDraft);
}

export function categories() {
  return state.categories;
}

export function locations() {
  return state.locations;
}

export function sources() {
  return state.sources;
}

export function news() {
  return state.news;
}

export function categoryById(id) {
  return state.categories.find((c) => c.id === id) || null;
}

export function locationById(id) {
  return state.locations.find((l) => l.id === id) || null;
}

export function eventBySlug(slug) {
  return state.events.find((e) => e.slug === slug || e.id === slug) || null;
}

export function sourceById(id) {
  return state.sources.find((s) => s.id === id) || null;
}

export function newsById(id) {
  return state.news.find((n) => n.id === id) || null;
}

/** Sortowanie listy wydarzeń według wybranego trybu. */
export function sortEvents(items, sort = 'najblizsze', archive = false) {
  const copy = [...items];
  switch (sort) {
    case 'dodane':
      return copy.sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')));
    case 'zweryfikowane':
      return copy.sort((a, b) => String(b.verifiedAt || '').localeCompare(String(a.verifiedAt || '')) || String(a.startDate).localeCompare(String(b.startDate)));
    case 'polecane':
      return copy.sort(
        (a, b) =>
          Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
          String(a.startDate).localeCompare(String(b.startDate)) ||
          String(a.startTime || '99').localeCompare(String(b.startTime || '99')),
      );
    case 'alfabetycznie':
      return copy.sort((a, b) => a.title.localeCompare(b.title, 'pl'));
    case 'najblizsze':
    default:
      return copy.sort((a, b) => {
        const byDate = archive
          ? String(b.startDate).localeCompare(String(a.startDate))
          : String(a.startDate).localeCompare(String(b.startDate));
        if (byDate !== 0) return byDate;
        return String(a.startTime || '99:99').localeCompare(String(b.startTime || '99:99'));
      });
  }
}

/** Zakres dat wynikający z filtra czasowego. */
export function dateRangeFor(data, od, do_, today = todayISO()) {
  switch (data) {
    case 'today':
      return { start: today, end: today };
    case 'tomorrow':
      return { start: addDays(today, 1), end: addDays(today, 1) };
    case 'weekend': {
      let saturday = addDays(startOfWeek(today), 5);
      if (saturday < today) saturday = addDays(saturday, 7);
      return { start: saturday, end: addDays(saturday, 1) };
    }
    case 'week':
      return { start: today, end: addDays(today, 6) };
    case 'month':
      return { start: today, end: endOfMonth(today) };
    case 'custom': {
      const start = /^\d{4}-\d{2}-\d{2}$/.test(od || '') ? od : today;
      const end = /^\d{4}-\d{2}-\d{2}$/.test(do_ || '') ? do_ : start;
      return start <= end ? { start, end } : { start: end, end: start };
    }
    default:
      return null;
  }
}

const overlaps = (event, range) => {
  const end = event.endDate || event.startDate;
  return event.startDate <= range.end && end >= range.start;
};

/**
 * Główne zapytanie listy wydarzeń.
 * @param {object} params parametry z adresu (q, kategoria, miejscowosc, data, od, do, cena, rodzinne, ulubione, sort, widok)
 * @param {{list?: object[], today?: string}} [options]
 */
export function queryEvents(params = {}, options = {}) {
  const today = options.today || todayISO();
  const list = options.list || state.events;
  const favorites = getFavorites();
  const range = dateRangeFor(params.data, params.od, params.do, today);
  const archive = params.data === 'archiwum';
  const q = fold(params.q || '').trim();

  let items = list.filter((event) => {
    if (archive) {
      if (event.phase !== 'past') return false;
    } else if (event.phase === 'past') {
      return false;
    }
    if (params.kategoria && !(event.categories || []).some((c) => c.id === params.kategoria)) return false;
    if (params.miejscowosc && event.locationId !== params.miejscowosc) return false;
    if (params.cena === 'free' && event.isFree !== true) return false;
    if (params.cena === 'paid' && event.isFree === true) return false;
    if (params.rodzinne === '1' && !event.familyFriendly) return false;
    if (params.ulubione === '1' && !favorites.includes(event.slug)) return false;
    if (params.aktualne === '1' && !['fresh', 'recent'].includes(freshnessInfo(event, today).state)) return false;
    if (range && !overlaps(event, range)) return false;
    if (q && !event.searchText.includes(q)) return false;
    return true;
  });

  items = sortEvents(items, params.sort || 'najblizsze', archive);

  return {
    items,
    total: items.length,
    params: { ...params, archive },
    range,
  };
}

export function upcomingEvents(limit = 0, today = todayISO()) {
  const items = sortEvents(
    state.events.filter((e) => e.phase === 'upcoming' || e.phase === 'ongoing'),
    'najblizsze',
  );
  return limit ? items.slice(0, limit) : items;
}

export function featuredEvents(limit = 0) {
  const upcoming = state.events.filter((e) => e.phase === 'upcoming' || e.phase === 'ongoing');
  const featured = upcoming.filter((e) => e.featured);
  const result = [...featured, ...sortEvents(upcoming.filter((e) => !e.featured), 'najblizsze')];
  return limit ? result.slice(0, limit) : result;
}

export function eventsOn(iso) {
  return sortEvents(
    state.events.filter((e) => e.startDate <= iso && (e.endDate || e.startDate) >= iso),
    'najblizsze',
  );
}

export function todayEvents(today = todayISO()) {
  return eventsOn(today);
}

export function weekendEvents(today = todayISO(), limit = 0) {
  const range = dateRangeFor('weekend', null, null, today);
  const items = sortEvents(
    state.events.filter((e) => e.phase !== 'past' && overlaps(e, range)),
    'najblizsze',
  );
  return limit ? items.slice(0, limit) : items;
}

export function archiveEvents(limit = 0, today = todayISO()) {
  const items = sortEvents(state.events.filter((e) => e.phase === 'past'), 'najblizsze', true);
  return limit ? items.slice(0, limit) : items;
}

export function nearbyEvents({ locationId = null, coords = null, limit = 6, today = todayISO() } = {}) {
  const base = locationId ? locationById(locationId) : null;
  const origin = coords || (base ? { lat: base.lat, lng: base.lng } : null);
  if (!origin) return [];
  const upcoming = state.events.filter(
    (e) => (e.phase === 'upcoming' || e.phase === 'ongoing') && typeof e.lat === 'number' && typeof e.lng === 'number',
  );
  const withDistance = upcoming
    .map((e) => ({ event: e, distance: haversineKm(origin.lat, origin.lng, e.lat, e.lng) }))
    .filter((item) => item.distance !== null)
    .sort((a, b) => a.distance - b.distance);
  return limit ? withDistance.slice(0, limit) : withDistance;
}

export function relatedEvents(event, limit = 3) {
  if (!event) return [];
  const candidates = state.events.filter(
    (e) => e.slug !== event.slug && (e.phase === 'upcoming' || e.phase === 'ongoing'),
  );
  const scored = candidates.map((e) => {
    let score = 0;
    if (e.locationId === event.locationId) score += 3;
    if ((e.categories || []).some((c) => (event.categories || []).some((x) => x.id === c.id))) score += 2;
    if (e.familyFriendly === event.familyFriendly) score += 1;
    return { e, score };
  });
  scored.sort(
    (a, b) =>
      b.score - a.score ||
      String(a.e.startDate).localeCompare(String(b.e.startDate)) ||
      String(a.e.startTime || '99').localeCompare(String(b.e.startTime || '99')),
  );
  return scored.slice(0, limit).map((item) => item.e);
}

export function categoryCounts(today = todayISO()) {
  const counts = Object.fromEntries(state.categories.map((c) => [c.id, 0]));
  state.events
    .filter((e) => e.phase === 'upcoming' || e.phase === 'ongoing')
    .forEach((e) => {
      (e.categories || []).forEach((c) => {
        if (counts[c.id] !== undefined) counts[c.id] += 1;
      });
    });
  return counts;
}

export function locationCounts(today = todayISO()) {
  const counts = Object.fromEntries(state.locations.map((l) => [l.id, 0]));
  state.events
    .filter((e) => e.phase === 'upcoming' || e.phase === 'ongoing')
    .forEach((e) => {
      if (counts[e.locationId] !== undefined) counts[e.locationId] += 1;
    });
  return counts;
}

export function getStats(today = todayISO()) {
  const upcoming = state.events.filter((e) => e.phase === 'upcoming' || e.phase === 'ongoing');
  const free = upcoming.filter((e) => e.isFree === true);
  const family = upcoming.filter((e) => e.familyFriendly);
  const weekend = weekendEvents(today, 0);
  return {
    totalEvents: state.events.length,
    upcoming: upcoming.length,
    free: free.length,
    family: family.length,
    weekend: weekend.length,
    locations: state.locations.length,
    categories: state.categories.length,
    sources: state.sources.filter((s) => s.status !== 'documentation').length,
    updatedAt: getConfig().dataUpdatedAt || '',
  };
}

export function filterSummary(params) {
  const parts = [];
  if (params.q) parts.push(`„${params.q}”`);
  if (params.kategoria) parts.push(categoryById(params.kategoria)?.label || params.kategoria);
  if (params.miejscowosc) parts.push(locationById(params.miejscowosc)?.name || params.miejscowosc);
  if (params.data) {
    const labels = {
      today: 'Dziś',
      tomorrow: 'Jutro',
      weekend: 'Weekend',
      week: 'Ten tydzień',
      month: 'Ten miesiąc',
      custom: 'Zakres dat',
      archiwum: 'Archiwum',
    };
    parts.push(labels[params.data] || params.data);
  }
  if (params.cena === 'free') parts.push('Bezpłatne');
  if (params.cena === 'paid') parts.push('Płatne');
  if (params.rodzinne === '1') parts.push('Rodzinne');
  if (params.ulubione === '1') parts.push('Moje ulubione');
  if (params.aktualne === '1') parts.push('Sprawdzone w ciągu 30 dni');
  return parts;
}

export function hasActiveFilters(params) {
  return Boolean(
    params.q ||
      params.kategoria ||
      params.miejscowosc ||
      (params.data && params.data !== '') ||
      params.cena ||
      params.rodzinne ||
      params.ulubione ||
      params.aktualne ||
      params.od ||
      params.do,
  );
}

export function isDateRangeValid(od, do_) {
  if (!od && !do_) return true;
  if (!parseISO(od || '') || !parseISO(do_ || '')) return true;
  return od <= do_;
}
