#!/usr/bin/env node
/**
 * KOCIEWIE LIVE — walidacja danych przed publikacją.
 * Uruchomienie: node www32/scripts/check-data.mjs
 * Kod wyjścia 1 = znaleziono błędy blokujące publikację.
 */

import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = async (file) => JSON.parse(await readFile(path.join(root, 'data', file), 'utf8'));

const [events, categories, locations, sources, config] = await Promise.all([
  read('events.json'),
  read('categories.json'),
  read('locations.json'),
  read('sources.json'),
  read('config.json'),
]);

const errors = [];
const warnings = [];
const catIds = new Set(categories.map((category) => category.id));
const locIds = new Set(locations.map((location) => location.id));
const sourceNames = new Set(sources.map((source) => source.name));
const normaliseName = (value = '') => String(value).toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9ąćęłńóśźż]+/g, ' ').trim();
const sourceNamesNormalised = [...sourceNames].map(normaliseName);
for (const [index, category] of categories.entries()) {
  if (category.cover) {
    const where = `categories[${index}] (${category.id})`;
    const cover = category.cover;
    if (!cover.startsWith('assets/covers/')) {
      errors.push(`${where}: cover musi zaczynać się od assets/covers/`);
    } else {
      try {
        await access(path.join(root, cover));
      } catch {
        errors.push(`${where}: brak pliku okładki ${cover}`);
      }
    }
  }
}

const ids = new Set();
const slugs = new Set();
const isoDate = /^\d{4}-\d{2}-\d{2}$/;
const isoTime = /^\d{2}:\d{2}$/;

if (!config.site || !config.site.url) errors.push('config.json: brak site.url');
if (!Array.isArray(events) || events.length === 0) errors.push('events.json: brak wydarzeń');

for (const [index, event] of events.entries()) {
  const where = `events[${index}] (${event.slug || event.id || 'bez id'})`;
  if (!event.id) errors.push(`${where}: brak id`);
  if (!event.slug) errors.push(`${where}: brak slug`);
  if (ids.has(event.id)) errors.push(`${where}: duplikat id "${event.id}"`);
  if (slugs.has(event.slug)) errors.push(`${where}: duplikat slug "${event.slug}"`);
  ids.add(event.id);
  slugs.add(event.slug);

  if (!event.title || event.title.length < 4) errors.push(`${where}: zbyt krótki tytuł`);
  if (!isoDate.test(event.startDate || '')) errors.push(`${where}: nieprawidłowa startDate`);
  if (event.endDate && !isoDate.test(event.endDate)) errors.push(`${where}: nieprawidłowa endDate`);
  if (event.endDate && event.endDate < event.startDate) errors.push(`${where}: endDate przed startDate`);
  if (event.startTime && !isoTime.test(event.startTime)) errors.push(`${where}: nieprawidłowa startTime`);
  if (event.endTime && !isoTime.test(event.endTime)) errors.push(`${where}: nieprawidłowa endTime`);
  if (event.timezone !== 'Europe/Warsaw') warnings.push(`${where}: timezone != Europe/Warsaw`);

  if (!catIds.has(event.category)) errors.push(`${where}: nieznana kategoria "${event.category}"`);
  for (const category of event.categories || []) {
    if (!catIds.has(category)) errors.push(`${where}: nieznana kategoria dodatkowa "${category}"`);
  }
  if (!locIds.has(event.locationId)) errors.push(`${where}: nieznana miejscowość "${event.locationId}"`);
  if (!event.city) errors.push(`${where}: brak city`);

  if (!event.sourceUrl || !/^https?:\/\//.test(event.sourceUrl)) errors.push(`${where}: brak poprawnego sourceUrl`);
  if (!event.sourceName) errors.push(`${where}: brak sourceName`);
  else {
    const needle = normaliseName(event.sourceName);
    const known = sourceNamesNormalised.some((name) => name.includes(needle) || needle.includes(name));
    if (!known) warnings.push(`${where}: źródło "${event.sourceName}" nie występuje w sources.json`);
  }

  if (!event.image?.jpg || !event.image?.webp || !event.image?.avif) errors.push(`${where}: niepełny zestaw obrazów (jpg/webp/avif)`);
  if (event.lat != null && !Number.isFinite(event.lat)) errors.push(`${where}: lat nie jest liczbą`);
  if (event.lng != null && !Number.isFinite(event.lng)) errors.push(`${where}: lng nie jest liczbą`);
  if ((event.lat == null) !== (event.lng == null)) errors.push(`${where}: tylko jedna współrzędna`);
  if (!event.startTime) warnings.push(`${where}: brak godziny rozpoczęcia (dozwolone, jeśli źródło jej nie podaje)`);
  if (!event.price && event.isFree !== true) warnings.push(`${where}: brak ceny (dozwolone)`);
  if (!event.description) warnings.push(`${where}: brak opisu`);
}

for (const location of locations) {
  if (!Number.isFinite(location.lat) || !Number.isFinite(location.lng)) errors.push(`locations: ${location.id} bez współrzędnych`);
}

for (const source of sources) {
  if (!/^https?:\/\//.test(source.url || '')) errors.push(`sources: ${source.id} bez poprawnego url`);
  if (source.scrape?.enabled) {
    let feedUrl;
    let sourceUrl;
    try { feedUrl = new URL(source.scrape.url); sourceUrl = new URL(source.url); } catch { /* raport poniżej */ }
    if (!['rss', 'ical', 'calendar'].includes(source.scrape.adapter)) errors.push(`sources: ${source.id} ma nieobsługiwany adapter scrape`);
    if (!feedUrl || feedUrl.protocol !== 'https:' || !sourceUrl || sourceUrl.protocol !== 'https:' || feedUrl.hostname !== sourceUrl.hostname) {
      errors.push(`sources: ${source.id} kanał scrape musi być HTTPS na hoście źródła`);
    }
    if (source.scrape.requiresManualReview !== true) errors.push(`sources: ${source.id} scraping musi wymagać ręcznej weryfikacji`);
  }
}

const future = events.filter((event) => event.startDate >= new Date().toISOString().slice(0, 10));
const summary = {
  events: events.length,
  future: future.length,
  past: events.length - future.length,
  categories: categories.length,
  locations: locations.length,
  sources: sources.length,
  errors: errors.length,
  warnings: warnings.length,
};

console.log('KOCIEWIE LIVE — kontrola danych');
console.table(summary);
if (warnings.length) {
  console.log(`\nOstrzeżenia (${warnings.length}):`);
  warnings.slice(0, 40).forEach((warning) => console.log(` - ${warning}`));
  if (warnings.length > 40) console.log(` … i ${warnings.length - 40} więcej`);
}
if (errors.length) {
  console.error(`\nBłędy (${errors.length}):`);
  errors.forEach((error) => console.error(` ✗ ${error}`));
  process.exit(1);
}
console.log('\n✓ Dane przeszły walidację — można publikować.');
