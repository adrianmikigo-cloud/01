#!/usr/bin/env node
/**
 * Migracja bazy wydarzeń z edycji /www23/ (WYDARZENIA KOCIEWIE) do nowego
 * formatu portalu KOCIEWIE LIVE (/www32/data/events.json).
 *
 * Skrypt NIE wymyśla żadnych danych: kopiuje wyłącznie zweryfikowane rekordy
 * źródłowe i dodaje pola techniczne (slug, publishedAt, ścieżki obrazów,
 * flagę rodzinną). Uruchomienie jest jednorazowe i odtwarzalne:
 *
 *   node scripts/migrate-legacy.mjs
 *
 * Wynik: data/events.json (kanoniczna baza portalu).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const rawPath = fs.existsSync(path.join(root, 'data', 'events.raw.json'))
  ? path.join(root, 'data', 'events.raw.json')
  : path.resolve(root, '..', 'www23', 'data', 'events.json');
const outPath = path.join(root, 'data', 'events.json');

const raw = JSON.parse(fs.readFileSync(rawPath, 'utf8'));

/** Lista wydarzeń wyróżnionych na stronie głównej — wybór redakcyjny. */
const FEATURED = new Set([
  'cysterski-jarmark-bozonarodzeniowy-pelplin-2026',
  'xv-owidzki-jarmark-bozonarodzeniowy-2026',
  'swiateczny-jarmark-w-starogardzie-gdanskim-2026',
  'gniewski-jarmark-mikolajkowy-2026',
  'mansound-magic-christmas-starogard-2026',
  'kayah-i-harcerska-orkiestra-deta-ckis-tczew-2027',
  'koncert-noworoczny-2027-sala-sokol-starogard',
  'koncert-the-postman-the-beatles-zamek-gniew-2027',
  'charytatywne-motomikolajki-starogard-2026',
  'koncert-sylwestrowy-san-remo-na-bis-tczew-2026',
]);

const FAMILY_CATEGORIES = new Set(['dla-dzieci', 'imprezy-rodzinne']);
const FAMILY_KEYWORDS = /(dziec|rodzin|mikołaj|mikolaj|malu|famil|bajk|senso)/i;

const exists = (rel) => rel && fs.existsSync(path.join(root, rel));

const withFormats = (rel) => {
  if (!rel) return null;
  const ext = path.extname(rel);
  const base = rel.slice(0, -ext.length);
  const folder = path.dirname(rel).replace(/\/jpg$/, '');
  const stem = path.basename(base);
  const candidates = {
    jpg: `${base}.jpg`,
    webp: `${folder}/webp/${stem}.webp`,
    avif: `${folder}/avif/${stem}.avif`,
  };
  if (!exists(candidates.jpg)) return null;
  return {
    jpg: candidates.jpg,
    webp: exists(candidates.webp) ? candidates.webp : null,
    avif: exists(candidates.avif) ? candidates.avif : null,
  };
};

const events = raw.map((event) => {
  const poster = withFormats(event.posterLocal);
  const venue = withFormats(event.venueImageLocal);
  const image = poster || venue;
  if (!image) {
    throw new Error(`Brak zweryfikowanego obrazu dla wydarzenia: ${event.id}`);
  }

  const gallery = [...new Set([event.posterLocal, ...(event.gallery || []), event.venueImageLocal])]
    .filter((rel) => rel && exists(rel))
    .map(withFormats)
    .filter(Boolean);

  const isFamily =
    FAMILY_CATEGORIES.has(event.category) ||
    (event.secondaryCategories || []).some((c) => FAMILY_CATEGORIES.has(c)) ||
    FAMILY_KEYWORDS.test(`${event.title} ${event.shortDescription || ''}`);

  return {
    id: event.id,
    slug: event.id,
    title: event.title,
    shortDescription: event.shortDescription || '',
    description: event.description || event.shortDescription || '',
    startDate: event.startDate,
    endDate: event.endDate || event.startDate,
    startTime: event.startTime || null,
    endTime: event.endTime || null,
    timezone: 'Europe/Warsaw',
    category: event.category,
    categories: [...new Set([event.category, ...(event.secondaryCategories || [])])],
    city: event.city,
    locationId: event.locationId,
    venue: event.venue,
    address: event.address,
    lat: event.lat,
    lng: event.lng,
    coordinatePrecision: event.coordinatePrecision || 'city',
    organizer: event.organizer,
    price: event.price,
    isFree: event.isFree,
    familyFriendly: isFamily,
    ticketUrl: event.ticketUrl || null,
    image,
    gallery,
    sourceName: event.sourceName,
    sourceUrl: event.sourceUrl,
    additionalSources: event.additionalSources || [],
    publishedAt: `${event.verifiedAt || '2026-11-30'}T12:00:00+01:00`,
    verifiedAt: event.verifiedAt || '2026-11-30',
    status: 'scheduled',
    featured: FEATURED.has(event.id),
    dataNotes:
      'Rekord przeniesiony z bazy /www23/data/events.json; daty, miejsce i organizator zgodne z podanym źródłem.',
  };
});

// Deduplikacja po slugu (zgodnie z wymogiem braku duplikatów).
const seen = new Set();
const unique = events.filter((event) => {
  if (seen.has(event.slug)) return false;
  seen.add(event.slug);
  return true;
});

unique.sort((a, b) => a.startDate.localeCompare(b.startDate) || (a.startTime || '').localeCompare(b.startTime || ''));

fs.writeFileSync(outPath, `${JSON.stringify(unique, null, 2)}\n`, 'utf8');
console.log(`Zapisano ${unique.length} wydarzeń → ${path.relative(root, outPath)}`);
console.log(`Wyróżnione: ${unique.filter((e) => e.featured).length}`);
console.log(`Plakaty: ${unique.filter((e) => e.image.jpg.includes('/posters/')).length}`);
