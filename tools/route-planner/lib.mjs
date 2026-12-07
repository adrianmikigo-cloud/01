/* ==========================================================================
   AUTOMATIC ROUTE PLANNER (Google Maps ready) — biblioteka
   --------------------------------------------------------------------------
   Czyta adresy z całego projektu (JSON, JS, HTML, LD+JSON), normalizuje je do
   postaci zrozumiałej dla Google Maps, usuwa duplikaty, porządkuje
   geograficznie (heurystyka NN + 2-opt z js/route-plan.js) i buduje sprawdzone
   linki Google Maps Directions (max 9 punktów pośrednich na link).
   Nie wymyśla współrzędnych: brak danych = oznaczenie „do weryfikacji”.
   ========================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import { planOptimizedOrder, sequenceKm, driveMinutesFor } from '../../www34/js/route-plan.js';

export const GMAPS_MAX_WAYPOINTS = 9; // Google Maps: origin + destination + 9 waypoints = 11 punktów
export const DEFAULT_SPEED_KMH = 50;
const MINUTE_PER_MIN = 1;

/* --------------------------------------------------------------------------
   1. Normalizacja polskich adresów
   -------------------------------------------------------------------------- */

/**
 * Minibaza miejscowości regionu (Kociewie / Trójmiasto) — współrzędne z
 * danych projektu (www23, www34). Używana wyłącznie jako fallback: gdy punkt
 * ma tylko nazwę miejscowości, przypisujemy centroid miejscowości i wyraźnie
 * oznaczamy to w raporcie jako „przybliżone”.
 */
export const CITY_GAZETTEER = {
  'starogard gdański': { lat: 53.9672, lng: 18.5260 },
  'gdańsk': { lat: 54.3520, lng: 18.6466 },
  'pruszcz gdański': { lat: 54.2622, lng: 18.6363 },
  'tczew': { lat: 54.0886, lng: 18.7963 },
  'pelplin': { lat: 53.9268, lng: 18.6974 },
  'gniew': { lat: 53.8354, lng: 18.8235 },
  'skarszewy': { lat: 54.0695, lng: 18.4457 },
  'zblewo': { lat: 53.9333, lng: 18.3211 },
  'kaliska': { lat: 53.9022, lng: 18.2105 },
  'stara kiszewa': { lat: 53.9869, lng: 18.1656 },
  'czarna woda': { lat: 53.8872, lng: 18.0919 },
  'osiek': { lat: 53.7966, lng: 18.5261 },
  'skórcz': { lat: 53.7966, lng: 18.5261 },
  'owidz': { lat: 53.9417, lng: 18.5753 },
  'swarożyn': { lat: 54.0272, lng: 18.6594 },
  'bielawki': { lat: 53.9478, lng: 18.6741 },
  'borzechowo': { lat: 53.8581, lng: 18.2938 },
  'osowo leśne': { lat: 53.8511, lng: 18.3964 },
  'kleszczewo kościerskie': { lat: 54.0022, lng: 18.1622 },
  'smoląg': { lat: 53.9075, lng: 18.4547 },
  'swarożyn-kociewie': { lat: 54.0272, lng: 18.6594 },
  'świecie': { lat: 53.4095, lng: 18.4474 },
  'sopot': { lat: 54.4416, lng: 18.5601 },
  'gdynia': { lat: 54.5189, lng: 18.5305 },
  'kartuzy': { lat: 54.3342, lng: 18.1978 },
  'rumia': { lat: 54.5712, lng: 18.3879 },
  'bydgoszcz': { lat: 53.1235, lng: 18.0084 },
  'banino': { lat: 54.3972, lng: 18.4131 },
  'warszawa': { lat: 52.2297, lng: 21.0122 },
};

const STREET_PREFIX = /^(?:ul\.?|al\.?|aleja|alei|pl\.?|plac|os\.?|rondo|rynek)\s*/i;

export function normalizeStreet(raw) {
  let street = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!street) return '';
  street = street
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/,\s*(?:powiat|gmina|gm\.)[^,]*/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/,\s*$/, '')
    .trim();
  if (!street) return '';

  // Samodzielne nazwy placów: „Rynek”, „Plac”, „Rondo” zostają bez prefiksu „ul.”
  if (/^(rynek|plac|rondo|skwer|park)$/i.test(street)) {
    return street.charAt(0).toUpperCase() + street.slice(1).toLowerCase();
  }
  if (/^alej[aei]\s+/i.test(street)) street = street.replace(/^alej[aei]\s+/i, 'al. ');
  if (!STREET_PREFIX.test(street)) {
    if (/^rynek\s+\S/i.test(street)) street = street.replace(/^rynek\s+/i, 'Rynek ');
    else if (/^plac\s+\S/i.test(street)) street = street.replace(/^plac\s+/i, 'pl. ');
    else if (/^rondo\s+\S/i.test(street)) street = street.replace(/^rondo\s+/i, 'rondo ');
    else if (/^(centrum|park|stadion|hala|skwer|bulwar)\b/i.test(street)) street = street; // opis miejsca
    else street = `ul. ${street}`;
  }
  return street.replace(/\s*,\s*$/, '').trim();
}

export function normalizePostal(raw) {
  const m = String(raw || '').match(/(\d{2})-?(\d{3})/);
  return m ? `${m[1]}-${m[2]}` : '';
}

/**
 * Adres jednej linii: „ul. Grunwaldzka 112, 80-244 Gdańsk" (format przyjazny
 * Google Maps). Gdy „ulica” to w rzeczywistości nazwa miejscowości, zostaje
 * pominięta, a kod pocztowy/miasto wyciągane są z pola street.
 */
export function buildAddressLine(rawStreet, rawPostal, rawCity) {
  const parts = splitStreet(rawStreet, rawCity, rawPostal);
  let st = normalizeStreet(parts.street);
  let pc = parts.postal;
  let ct = parts.city;

  // „Rynek, 83-200 Starogard Gdański” zapisane w jednym polu
  const inlinePostal = normalizePostal(st);
  if (!pc && inlinePostal) pc = inlinePostal;
  st = st.replace(/\b\d{2}-\d{3}\b\s*/g, '').replace(/,\s*$/, '').trim();
  if (ct && st.toLowerCase().endsWith(cleanCity(ct).toLowerCase())) {
    st = st.slice(0, st.length - ct.length).replace(/,\s*$/, '').trim();
  }
  if (st && ct) {
    const bareStreet = st.replace(STREET_PREFIX, '').replace(/\s+\d.*$/, '').trim().toLowerCase();
    if (bareStreet === cleanCity(ct).toLowerCase()) st = ''; // pole „street” zawiera tylko nazwę miasta
  }
  if (/^ul\.?$/i.test(st)) st = '';
  const cityLine = [pc, ct].filter(Boolean).join(' ');
  return [st, cityLine].filter(Boolean).join(', ');
}

function cleanCity(raw) {
  const cleaned = String(raw || '')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/^(gm\.|gmina)\s+/i, '')
    .replace(/\s+/g, ' ')
    .replace(/,+$/, '')
    .trim();
  return canonicalCity(cleaned);
}

/** Rozbija „ul. X 1, 83-200 Miasto” zapisane w jednym polu na części. */
export function splitStreet(rawStreet, city, postal) {
  let st = String(rawStreet || '').replace(/\s+/g, ' ').trim();
  let pc = normalizePostal(postal);
  let ct = cleanCity(city);

  const tail = st.match(/^(.*?),\s*(?:(\d{2}-\d{3})\s*)?([A-ZŁŚŻŹĆĄĘÓŃ][\wąćęłńóśźż.\- ]*)$/);
  if (tail) {
    const rest = cleanCity(tail[3]);
    if (!ct || rest.toLowerCase().startsWith(ct.toLowerCase()) || ct.toLowerCase().startsWith(rest.toLowerCase())) {
      st = tail[1].trim();
      pc = pc || tail[2] || '';
      ct = ct || rest;
    }
  }
  const inline = st.match(/\b(\d{2}-\d{3})\b\s*(.*)$/);
  if (inline) {
    pc = pc || inline[1];
    st = st.slice(0, inline.index).trim();
    if (!ct) ct = cleanCity(inline[2]);
  }
  return { street: st, postal: pc, city: canonicalCity(ct) };
}

/** Gminy/wsie bez numeru domu — Google Maps znajduje miejscowość, ale nie punkt. */
export function classifyAddress(addr) {
  const parts = splitStreet(addr.street, addr.city, addr.postal);
  const street = normalizeStreet(parts.street);
  const city = parts.city;
  const streetWithoutCity = city
    ? street.replace(new RegExp(`,?\\s*${city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'), '').trim()
    : street;
  const hasNumber = /\b\d+[a-zA-Z]?\b/.test(streetWithoutCity);
  const isPlace = /^(rynek|plac|centrum|park|stadion|skwer|bulwar|hala|osiedle|os\.)/i.test(streetWithoutCity)
    || /^(rynek|plac|centrum|park|stadion|skwer|bulwar|hala|osiedle|os\.)/i.test(streetWithoutCity.replace(STREET_PREFIX, ''));
  const multiStreet = (streetWithoutCity.match(/\bul\./g) || []).length > 1 || /,/.test(streetWithoutCity);
  const bare = streetWithoutCity.replace(STREET_PREFIX, '').replace(/\s*,\s*$/, '').trim();

  if (!city) return { level: 'invalid', reason: 'brak miasta' };
  if (!streetWithoutCity) return { level: 'locality', reason: 'tylko miejscowość (bez ulicy i numeru)' };
  if (streetWithoutCity.toLowerCase() === city.toLowerCase()) {
    return { level: 'locality', reason: 'tylko miejscowość (bez ulicy i numeru)' };
  }
  if (multiStreet) {
    return { level: 'street', reason: 'adres opisowy (kilka ulic w jednym polu) — do weryfikacji' };
  }
  if (!hasNumber && isPlace) {
    return { level: 'place', reason: 'plac / rynek / park — pozycja przybliżona' };
  }
  if (!hasNumber) return { level: 'street', reason: 'ulica bez numeru domu' };
  return { level: 'exact', reason: '' };
}

function addressQuality(rec) {
  const street = String(rec.street || '');
  let score = 0;
  if (/\b\d+[a-zA-Z]?\b/.test(street)) score += 3;
  if (normalizePostal(rec.postal)) score += 2;
  if (rec.lat != null) score += 4;
  if (street && street.length > 4) score += 1;
  score -= (street.match(/\//g) || []).length * 2;
  return score;
}

export function addressKey(addr) {
  const street = normalizeStreet(addr.street).toLowerCase();
  const city = cleanCity(addr.city).toLowerCase();
  // klucz zawsze zawiera miasto — inaczej „Rynek” scala się między miejscowościami
  return `${street}${normalizePostal(addr.postal) ? `|${normalizePostal(addr.postal)}` : ''}|${city}`;
}

/** Łączy rekordy tego samego obiektu (różne zapisy, ta sama lokalizacja). */
function mergeDuplicates(records) {
  const byKey = new Map();
  records.forEach((rec) => {
    const key = addressKey(rec);
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, { ...rec, sources: [rec.source], aliases: [] });
      return;
    }
    // Łączenie: uzupełniamy brakujące dane, zbieramy źródła i aliasy nazw
    existing.postal = existing.postal || rec.postal;
    existing.city = existing.city.length >= rec.city.length ? existing.city : rec.city;
    existing.lat = existing.lat ?? rec.lat;
    existing.lng = existing.lng ?? rec.lng;
    if (rec.name && rec.name !== existing.name) {
      existing.aliases.push(rec.name);
    }
    if (!existing.sources.includes(rec.source)) existing.sources.push(rec.source);
    // Preferujemy „czystszy” zapis: numer domu + kod pocztowy + współrzędne
    if (addressQuality(rec) > addressQuality(existing)) {
      const sources = existing.sources;
      const aliases = [...existing.aliases, existing.name];
      Object.assign(existing, rec, { sources, aliases: [...new Set(aliases.filter(Boolean))] });
    }
    if ((rec.priority ?? 9) < (existing.priority ?? 9)) {
      existing.name = rec.name;
      existing.priority = rec.priority;
    }
  });
  return [...byKey.values()];
}

/* --------------------------------------------------------------------------
   2. Skanowanie projektu (JSON / ESM / dane window.* w JS / HTML + LD+JSON)
   -------------------------------------------------------------------------- */

const SKIP_DIRS = new Set(['node_modules', '.git', '.agents', '.claude', 'dist', 'build', 'coverage', 'assets', 'tests', 'test', 'fixtures', 'e2e', '__tests__', 'out', 'tmp', '.cache']);
const SCAN_EXT = new Set(['.json', '.js', '.mjs', '.html']);

function walk(dir, root, out = []) {
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  entries.forEach((entry) => {
    if (entry.name.startsWith('.')) return;
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) return;
      walk(abs, root, out);
      return;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (entry.name === 'tests' || entry.name === 'test' || entry.name === 'fixtures') return;
    if (/\.(?:test|spec)\./.test(entry.name)) return;
    if (SCAN_EXT.has(ext) && !entry.name.includes('.min.')) out.push(path.relative(root, abs));
  });
  return out;
}

function pushRecord(records, data, source) {
  if (!data || typeof data !== 'object') return;
  const name = String(data.name || data.title || data.venue || data.label || '').trim();
  const street = String(data.street || data.streetAddress || data.address || '').trim();
  const city = cleanCity(data.city || data.addressLocality || '');
  const postal = normalizePostal(data.postal || data.postalCode || data.zip || '');
  if (!street && !city) return;

  let lat = Number(data.lat ?? data.latitude);
  let lng = Number(data.lng ?? data.lng ?? data.lon ?? data.longitude);
  if (!Number.isFinite(lat) || Math.abs(lat) > 90) lat = null;
  if (!Number.isFinite(lng) || Math.abs(lng) > 180) lng = null;
  if (lat != null && lng != null && lat === 0 && lng === 0) { lat = null; lng = null; }

  records.push({
    name: name || street,
    street,
    city,
    postal,
    lat,
    lng,
    isDemo: Boolean(data.isDemo || data.demo),
    source,
    priority: data.priority ?? 5,
  });
}

/** Wyciąga rekordy adresowe z obiektu (rekurencyjnie po tablicach). */
function harvestWithDemo(obj, source, records) {
  const before = records.length;
  harvest(obj, source, records);
  for (let i = before; i < records.length; i += 1) {
    if (records[i].isDemo == null) records[i].isDemo = true;
    records[i].isDemo = true;
  }
}

function harvest(obj, source, records) {
  if (!obj) return;
  if (Array.isArray(obj)) {
    obj.forEach((item) => harvest(item, source, records));
    return;
  }
  if (typeof obj !== 'object') return;
  if (obj['@graph']) harvest(obj['@graph'], source, records);
  if (obj.location) harvest(obj.location, source, records);

  const hasAddressShape = ['street', 'streetAddress', 'address', 'city', 'addressLocality', 'postal', 'postalCode']
    .some((k) => typeof obj[k] === 'string' && String(obj[k]).trim());
  if (hasAddressShape) pushRecord(records, obj, source);

  // typowe kontenery danych
  ['clients', 'shops', 'locations', 'events', 'venues', 'points', 'stops', 'places'].forEach((key) => {
    if (Array.isArray(obj[key])) harvest(obj[key], source, records);
  });
}

function parseJsSources(src) {
  const results = [];
  const seen = new Set();
  const looksLikeAddressData = (chunk) => /(?:street|streetAddress|address|postalCode|postal|city|addressLocality|lat|latitude)\s*[:=]/.test(chunk);

  // a) window.NAZWA = { ... } / const NAZWA = [ ... ]
  const assignRe = /(?:window\.)?([A-Za-z_$][\w$]*)\s*=\s*([\[{])/g;
  let m;
  while ((m = assignRe.exec(src))) {
    const start = src.indexOf(m[2], m.index + m[0].length - m[2].length);
    if (seen.has(start)) continue;
    const chunk = sliceBalanced(src, start);
    if (!chunk || chunk.length > 3_000_000) continue;
    if (!looksLikeAddressData(chunk)) continue;
    seen.add(start);
    results.push({ name: m[1], text: chunk });
  }
  return results;
}

/** Wycina z tekstu zbalansowany literał JSON/obiekt JS (nawiasy [] {}). */
function sliceBalanced(src, start) {
  const open = src[start];
  const close = open === '[' ? ']' : '}';
  let depth = 0;
  let inStr = null;
  let escaped = false;
  for (let i = start; i < src.length; i += 1) {
    const ch = src[i];
    if (inStr) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { inStr = ch; continue; }
    if (ch === open) depth += 1;
    else if (ch === close) {
      depth -= 1;
      if (depth === 0) return src.slice(start, i + 1);
    }
  }
  return null;
}

/** Zamienia literał JS (klucze bez cudzysłowów, przecinki końcowe) na JSON. */
function literalToJson(text) {
  try {
    return JSON.parse(text);
  } catch { /* dalej: łagodna naprawa */ }
  const cleaned = text
    .replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":')
    .replace(/,\s*([\]}])/g, '$1')
    .replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, (mm, inner) => `"${inner.replace(/"/g, '\\"')}"`);
  try {
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

/**
 * Wyciąga z dowolnego pliku JS obiekty zawierające pola adresowe — działa też
 * dla danych zdefiniowanych wewnątrz funkcji (np. seedów DEMO w www34).
 */
function harvestObjectsFromJs(text, source, records, isDemoFile = false) {
  const marker = /[{,]\s*(?:street|streetAddress|address)\s*:\s*['"`]/g;
  let m;
  const seen = new Set();
  while ((m = marker.exec(text))) {
    const braceIdx = text.lastIndexOf('{', m.index);
    if (braceIdx < 0 || seen.has(braceIdx)) continue;
    seen.add(braceIdx);
    const chunk = sliceBalanced(text, braceIdx);
    if (!chunk || chunk.length > 20_000) continue;
    const parsed = literalToJson(chunk);
    if (!parsed) continue;
    if (isDemoFile) parsed.isDemo = true;
    harvest(parsed, source, records);
  }
}

function extractLdJson(htmlText) {
  const out = [];
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(htmlText))) {
    try {
      out.push(JSON.parse(m[1].trim()));
    } catch { /* pomijamy uszkodzone bloki */ }
  }
  return out;
}

/**
 * Skanuje projekt i zwraca unikalne lokalizacje z informacją o źródle.
 * @param {string} root katalog projektu
 * @param {{includeAssets?: boolean}} options
 */
export function scanProject(root = process.cwd()) {
  const files = walk(root, root);
  const records = [];
  const stats = { files: files.length, withAddress: 0, ignoredDemo: 0 };

  files.forEach((rel) => {
    // nie czytamy własnych raportów (rekurencyjne duplikaty przy kolejnych uruchomieniach)
    if (/^tools\/route-planner\//.test(rel)) return;
    const abs = path.join(root, rel);
    let text = '';
    try {
      text = fs.readFileSync(abs, 'utf8');
    } catch {
      return;
    }
    if (text.length > 4_000_000) return;

    const ext = path.extname(rel).toLowerCase();
    if (ext === '.json') {
      try {
        harvest(JSON.parse(text), rel, records);
      } catch { /* pomijamy */ }
      return;
    }
    if (ext === '.html') {
      extractLdJson(text).forEach((data) => harvest(data, rel, records));
      return;
    }
    // JS/ESM: literały `NAZWA = [...]` + pojedyncze obiekty z polami adresowymi
    const isDemoFile = /(?:^|\/)(?:demo|seed)[^/]*\.(?:js|mjs)$/i.test(rel)
      || /demoMode\s*:\s*true/.test(text)
      || /isDemo\s*:\s*true/.test(text);
    parseJsSources(text).forEach(({ text: chunk }) => {
      const parsed = literalToJson(chunk);
      if (!parsed) return;
      if (isDemoFile) harvestWithDemo(parsed, rel, records);
      else harvest(parsed, rel, records);
    });
    harvestObjectsFromJs(text, rel, records, isDemoFile);
  });

  stats.withAddress = records.length;
  const unique = mergeDuplicates(records);
  const keepDemo = process.env.ROUTE_INCLUDE_DEMO === '1';
  const filtered = keepDemo ? unique : unique.filter((rec) => {
    if (rec.isDemo) stats.ignoredDemo += 1;
    return !rec.isDemo;
  });

  const NOISE = /\b(gmina|gm\.|powiat|całe|caly|cały)\b/i;
  const isRealAddress = (rec) => {
    const city = cleanCity(rec.city);
    const bare = normalizeStreet(rec.street).replace(STREET_PREFIX, '').replace(city, '').trim();
    const RESERVED = new Set(['all', 'none', 'null', 'undefined', 'true', 'false', 'centrum']);
    if (city.length < 3 || RESERVED.has(city.toLowerCase())) return false;
    if (/,/.test(city)) return false; // lista miast, nie adres
    if (NOISE.test(rec.street || '') || NOISE.test(city)) return false;
    if (/^(brak|none|n\/a|-+)$/i.test(city)) return false;
    if (/^(start|stop|meta|cel|punkt|default)$/i.test(city) && !rec.street) return false;
    if (/^(start|stop|meta|cel|punkt|default)$/i.test(rec.name || '') && !rec.street) return false;
    if (!rec.street || bare.length < 2) {
      // dozwolone: sama miejscowość, ale tylko gdy nazwa wygląda jak miejscowość
      return !rec.street && /^[A-ZŁŚŻŹĆĄĘÓŃ][\wąćęłńóśźż-]+(?:\s+[A-ZŁŚŻŹĆĄĘÓŃ][\wąćęłńóśźż-]+)*$/.test(city);
    }
    return true;
  };

  const splitMerged = mergeByLocation(filtered.filter(isRealAddress));

  const enriched = splitMerged
    .map((rec) => {
    const classification = classifyAddress(rec);
    if (classification.level === 'locality') {
      const generic = !rec.name || /^(start|stop|all|miasto|centrum)$/i.test(rec.name);
      if (generic && rec.lat == null) classification.skipped = true;
      if (/sources\.json$|meta|config/i.test(rec.source || '')) classification.skipped = true;
    }
    if (classification.skipped) return null;
    const parts = splitStreet(rec.street, rec.city, rec.postal);
    const addressLine = buildAddressLine(rec.street, rec.postal, rec.city);
    return {
      ...rec,
      street: parts.street,
      postal: parts.postal || normalizePostal(addressLine),
      city: parts.city,
      addressLine,
      level: classification.level,
      verification: classification.reason,
      verified: classification.level === 'exact' || classification.level === 'place',
      region: regionOf(rec),
      geocoded: false,
      geocodeNote: '',
      project: datasetOf(rec.sources || [rec.source]),
    };
    })
    .filter(Boolean);

  if (process.env.ROUTE_DEBUG === '1') {
    console.log('RAW (pre-filter):');
    filtered.forEach((r) => console.log(' ', JSON.stringify({ s: r.street, c: r.city, p: r.postal, src: r.source })));
  }

  // Fallback geokodowania: tylko miejscowość → centroid miejscowości (oznaczony).
  enriched.forEach((loc) => {
    if (loc.lat != null && loc.lng != null) return;
    if (loc.level !== 'locality' && loc.level !== 'street') return;
    const centroid = cityCentroid(loc.city);
    if (!centroid) return;
    loc.lat = centroid.lat;
    loc.lng = centroid.lng;
    loc.geocoded = true;
    loc.geocodeNote = loc.level === 'locality'
      ? `centroid miejscowości ${loc.city} — przed nawigacją potwierdź punkt`
      : `centroid miejscowości ${loc.city} (ulica bez numeru) — potwierdź numer`;
  });

  const byRegion = new Map();
  enriched.forEach((loc) => {
    if (!byRegion.has(loc.region)) byRegion.set(loc.region, []);
    byRegion.get(loc.region).push(loc);
  });

  return {
    root,
    files: files.length,
    stats,
    locations: enriched,
    regions: [...byRegion.entries()].map(([region, items]) => ({
      region,
      count: items.length,
      withCoords: items.filter((l) => l.lat != null).length,
    })).sort((a, b) => b.count - a.count),
    datasets: groupByDataset(enriched),
  };
}

/**
 * Scala różne nazwy tego samego fizycznego miejsca, np. „Park Miejski”,
 * „Plac Hallera / Park Miejski” i „ul. Hallera / Park Miejski” → jeden punkt.
 */
export function mergeByLocation(records) {
  const LOCATION_ALIASES = [/park miejski/i, /rynek/i, /pl\.? hallera/i, /stadion miejski/i, /cmentarz/i];
  const groups = [];
  records.forEach((rec) => {
    const parts = splitStreet(rec.street, rec.city, rec.postal);
    const streetNorm = normalizeStreet(parts.street).toLowerCase();
    const known = LOCATION_ALIASES.find((alias) => alias.test(streetNorm));
    const groupKey = known ? `${known.source}|${parts.city.toLowerCase()}` : null;
    const target = groupKey ? groups.find((g) => g.groupKey === groupKey) : null;
    if (target) {
      target.items.push({ ...rec, street: parts.street, postal: parts.postal || rec.postal, city: parts.city });
      return;
    }
    groups.push({ groupKey, items: [{ ...rec, street: parts.street, postal: parts.postal || rec.postal, city: parts.city }] });
  });

  const merged = groups.map(({ items }) => {
    const best = items.reduce((a, b) => (addressQuality(b) > addressQuality(a) ? b : a));
    const aliases = [...new Set(items.flatMap((it) => [it.name, ...(it.aliases || [])]).filter(Boolean))]
      .filter((n) => n !== best.name);
    const sources = [...new Set(items.flatMap((it) => it.sources || [it.source]))];
    const lat = best.lat ?? items.find((it) => it.lat != null)?.lat ?? null;
    const lng = best.lng ?? items.find((it) => it.lng != null)?.lng ?? null;
    return { ...best, lat, lng, sources, aliases: aliases.slice(0, 6) };
  });

  // Druga deduplikacja: różne zapisy tego samego adresu sklejone z różnych plików
  // (np. „ul. Paderewskiego 1” i „ul. Paderewskiego 1 (przy Rynku)”) mają ten sam klucz.
  const byKey = new Map();
  merged.forEach((rec) => {
    const key = addressKey(rec);
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, { ...rec, sources: [...(rec.sources || [])] });
      return;
    }
    if (addressQuality(rec) > addressQuality(existing)) {
      const sources = [...new Set([...existing.sources, ...(rec.sources || [])])];
      const aliases = [...new Set([...(existing.aliases || []), existing.name, ...(rec.aliases || [])])].filter(Boolean);
      Object.assign(existing, rec, { sources, aliases: aliases.filter((a) => a !== rec.name).slice(0, 6) });
    } else {
      existing.sources = [...new Set([...existing.sources, ...(rec.sources || [])])];
      existing.aliases = [...new Set([...(existing.aliases || []), rec.name])].filter((a) => a && a !== existing.name).slice(0, 6);
    }
    existing.lat = existing.lat ?? rec.lat;
    existing.lng = existing.lng ?? rec.lng;
  });

  // „al. Jana Pawła II 2–3” → duplikat, gdy występują osobno „…2” i „…3”
  return [...byKey.values()].filter((rec) => {
    const range = String(rec.street || '').match(/^(.*?)(\d+)\s*[–-]\s*(\d+)$/);
    if (!range) return true;
    const [, base, from, to] = range;
    const hasBoth = [...byKey.values()].some((other) => other !== rec
      && new RegExp(`^${base.trim()}\\s*${from}$`, 'i').test(other.street || '')
      && other.city === rec.city)
      && [...byKey.values()].some((other) => other !== rec
        && new RegExp(`^${base.trim()}\\s*${to}$`, 'i').test(other.street || '')
        && other.city === rec.city);
    return !hasBoth;
  });
}

/** Projekt (katalog), z którego pochodzi lokalizacja — do grupowania raportów. */
export function datasetOf(sources) {
  const first = (sources || [])[0] || '';
  const top = String(first).split('/')[0];
  return top || 'root';
}

export function groupByDataset(locations) {
  const map = new Map();
  locations.forEach((loc) => {
    const key = loc.project || 'root';
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(loc);
  });
  return [...map.entries()]
    .map(([project, items]) => ({
      project,
      count: items.length,
      withCoords: items.filter((l) => l.lat != null && l.lng != null).length,
      demo: items.some((l) => l.isDemo),
      locations: items,
    }))
    .sort((a, b) => b.count - a.count);
}

/* --------------------------------------------------------------------------
   3. Geografia: baza, grupowanie, optymalizacja, linki Google Maps
   -------------------------------------------------------------------------- */

export function cityCentroid(city) {
  const key = String(city || '').toLowerCase().trim();
  return CITY_GAZETTEER[key] || null;
}

/** Gmina/powiat → region, po którym grupujemy trasy (Kociewie / Trójmiasto / inne). */
export function regionOf(loc) {
  const city = String(loc.city || '').toLowerCase();
  if (/starogard/.test(city)) return 'Kociewie'; // uwaga: „Starogard Gdański” zawiera „gdańsk”
  if (/\bgdańsk\b|sopot|gdynia|pruszcz|kartuzy|rumia|banino|żukowo/.test(city)) return 'Trójmiasto';
  if (/tczew|pelplin|gniew|skarszewy|zblewo|kaliska|kiszewa|czarna woda|osiek|skórcz|owidz|swarożyn|bielawki|borzechowo|osowo|kleszczewo|smoląg/.test(city)) return 'Kociewie';
  if (/świecie/.test(city)) return 'Świecie';
  return 'Reszta';
}

/** Ujednolica nazwy miast („Starogard” → „Starogard Gdański”), żeby duplikaty się scalały. */
export function canonicalCity(city) {
  const raw = String(city || '').trim();
  const key = raw.toLowerCase();
  if (!key) return raw;
  if (CITY_GAZETTEER[key]) return raw;
  const hit = Object.keys(CITY_GAZETTEER).find((k) => k.startsWith(key) || key.startsWith(k));
  if (!hit) return raw;
  return hit.replace(/(^|\s)\p{L}/gu, (m) => m.toUpperCase());
}

export function haversineKm(a, b) {
  if (!a || !b) return null;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function withCoords(loc) {
  return loc.lat != null && loc.lng != null ? { lat: loc.lat, lng: loc.lng } : null;
}

/**
 * Dobiera bazę startową: największe skupisko punktów (mediana najbliższych
 * sąsiadów). Zwraca punkt i uzasadnienie (bez zmyślania danych).
 */
export function chooseBase(locations, overrideCoords = null, overrideLabel = '') {
  if (overrideCoords && Number.isFinite(overrideCoords.lat) && Number.isFinite(overrideCoords.lng)) {
    return { lat: overrideCoords.lat, lng: overrideCoords.lng, label: overrideLabel || 'Punkt startowy (podany)', assumed: false, kind: 'explicit' };
  }
  const pts = locations.filter(withCoords);
  if (!pts.length) return { lat: null, lng: null, label: 'Brak współrzędnych', assumed: true, kind: 'none' };
  if (pts.length === 1) {
    return { ...withCoords(pts[0]), label: pts[0].addressLine, assumed: true, kind: 'single', source: pts[0] };
  }

  let best = null;
  pts.forEach((p) => {
    const dists = pts
      .filter((q) => q !== p)
      .map((q) => haversineKm(withCoords(p), withCoords(q)))
      .sort((a, b) => a - b);
    const k = Math.min(3, dists.length);
    const score = dists.slice(0, k).reduce((s, d) => s + d, 0) / k;
    if (!best || score < best.score) best = { point: p, score };
  });

  return {
    ...withCoords(best.point),
    label: best.point.addressLine || best.point.name,
    source: best.point,
    assumed: true,
    kind: 'cluster',
    spreadKm: Math.round(best.score * 10) / 10,
  };
}

/** Dzieli punkty na klastry geograficzne (zachłannie, promień w km). */
export function clusterLocations(locations, radiusKm = 35) {
  const pts = locations.filter(withCoords);
  const noCoords = locations.filter((l) => !withCoords(l));
  const clusters = [];
  const remaining = [...pts];
  while (remaining.length) {
    const seed = remaining.shift();
    const group = [seed];
    let added = true;
    while (added) {
      added = false;
      for (let i = remaining.length - 1; i >= 0; i -= 1) {
        if (haversineKm(withCoords(seed), withCoords(remaining[i])) <= radiusKm) {
          group.push(remaining.splice(i, 1)[0]);
          added = true;
        }
      }
    }
    clusters.push(group);
  }
  if (noCoords.length) clusters.push(noCoords);
  return clusters.sort((a, b) => b.length - a.length);
}

function visitFor(loc, idx) {
  const coords = withCoords(loc);
  return {
    id: `stop-${idx + 1}`,
    date: '1970-01-01',
    time: '09:00',
    status: 'planned',
    clientId: `loc-${idx + 1}`,
    coords: coords || null,
    ref: loc,
  };
}

/**
 * Układa kolejność przystanków (NN + 2-opt) od bazy startowej.
 * Liczone są dwa warianty: z powrotem do bazy i otwarty (koniec w ostatnim punkcie).
 */
export function optimizeStops(locations, base) {
  const prepared = locations.map((loc, idx) => ({ loc, visit: visitFor(loc, idx) }));
  const clients = new Map(prepared.map((p) => [p.visit.clientId, p.visit.coords || {}]));
  const start = base.lat != null ? { lat: base.lat, lng: base.lng } : null;
  const withPoint = prepared.filter((p) => p.visit.coords);
  const withoutPoint = prepared.filter((p) => !p.visit.coords);

  const orderedWith = withPoint.length >= 2
    ? planOptimizedOrder(withPoint.map((p) => p.visit), clients, start, { returnToStart: false }).ordered
    : withPoint.map((p) => p.visit);

  const byId = new Map(prepared.map((p) => [p.visit.id, p.loc]));
  const orderedLocs = orderedWith.map((v) => byId.get(v.id));
  const openLocs = withoutPoint.map((p) => p.loc);

  const legs = [];
  let prev = start;
  orderedLocs.forEach((loc) => {
    const km = prev ? Math.max(1, Math.round(haversineKm(prev, withCoords(loc)) * 1.26)) : null;
    legs.push(km);
    prev = withCoords(loc);
  });
  const closedLeg = prev && start ? Math.max(1, Math.round(haversineKm(prev, start) * 1.26)) : null;

  const sum = (arr) => arr.reduce((s, x) => s + (x || 0), 0);
  return {
    ordered: orderedLocs,
    pending: openLocs,
    legs,
    closedLeg,
    openKm: sum(legs),
    closedKm: sum(legs) + (closedLeg || 0),
  };
}

/** Punkt Google Maps: współrzędne (najdokładniejsze) albo adres tekstowy. */
export function gmapsPoint(loc) {
  if (withCoords(loc)) return `${Number(loc.lat).toFixed(6)},${Number(loc.lng).toFixed(6)}`;
  return loc.addressLine || loc.city || loc.name;
}

/**
 * Buduje link Google Maps Directions. Google przyjmuje origin, destination
 * i do 9 punktów pośrednich — dłuższe trasy dzielimy na sekcje „od drzwi do drzwi”.
 */
export function buildMapsUrl({ points, travelmode = 'driving' }) {
  if (!points || points.length < 2) return null;
  const origin = points[0];
  const destination = points[points.length - 1];
  const waypoints = points.slice(1, -1);
  const params = new URLSearchParams();
  params.set('api', '1');
  params.set('origin', origin);
  params.set('destination', destination);
  if (waypoints.length) params.set('waypoints', waypoints.join('|'));
  params.set('travelmode', travelmode);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/** Dzieli trasę na sekcje po max 9 punktów pośrednich (każda sekcja kończy się tam, gdzie zaczyna następna). */
/**
 * Tnie listę punktów na kawałki mieszczące się w limicie Google Maps.
 * Ostatni punkt kawałka jest jednocześnie pierwszym następnego, więc trasa
 * jest ciągła. `closingPoint` (np. baza) jest doklejany tylko do ostatniej
 * sekcji — dzięki temu permutacja sekcji nie gubi powrotu.
 * @returns {Array<{points: string[], index: number, isLast: boolean}>}
 */
export function splitRoute(points, { closingPoint = null, maxWaypoints = GMAPS_MAX_WAYPOINTS } = {}) {
  const body = closingPoint ? points.slice(0, -1) : points.slice();
  const mustClose = Boolean(closingPoint);
  const limit = maxWaypoints + 2; // origin + destination + waypointy
  const sections = [];
  let i = 0;
  while (i < body.length) {
    let end = Math.min(i + limit, body.length);
    if (mustClose && body.length - end === 1) end -= 1; // nie zostawiaj 1-punktowej ogonówki
    if (end <= i) end = Math.min(i + limit, body.length);
    const chunk = body.slice(i, end);
    sections.push(chunk);
    if (end >= body.length) break;
    i = end - 1;
  }
  if (!sections.length) sections.push([]);
  return sections.map((chunk, idx) => {
    const isLast = idx === sections.length - 1;
    const pts = [...chunk];
    if (mustClose && isLast && closingPoint) pts.push(closingPoint);
    const start = body.indexOf(chunk[0]);
    return {
      points: pts,
      index: idx + 1,
      isLast,
      // nowe przystanki w tej sekcji (body[0] to punkt startowy/baza)
      stopFrom: start === 0 ? 1 : start + 1,
      stopTo: body.indexOf(chunk[chunk.length - 1]),
    };
  });
}

/** Zgodność wstecz: zwraca same listy punktów. */
export function buildSections(points, maxWaypoints = GMAPS_MAX_WAYPOINTS) {
  return splitRoute(points, { maxWaypoints }).map((s) => s.points);
}

export function estimatePlan({ stops, base, speedKmh = DEFAULT_SPEED_KMH, closed = true, serviceMin = 0 }) {
  const km = closed ? stops.closedKm : stops.openKm;
  const driveMinutes = stops.legs.reduce((s, l) => s + driveMinutesFor(l, speedKmh), 0)
    + (closed && stops.closedLeg ? driveMinutesFor(stops.closedLeg, speedKmh) : 0);
  return {
    km,
    driveMinutes,
    serviceMin: serviceMin * stops.ordered.length,
    totalMinutes: driveMinutes + serviceMin * stops.ordered.length,
    stops: stops.ordered.length,
    pending: stops.pending.length,
    closed,
    speedKmh,
  };
}

export function formatDuration(minutes) {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  return h ? `${h} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`;
}
