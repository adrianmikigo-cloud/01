/**
 * WYDARZENIA KOCIEWIE – Normalizacja i sanityzacja danych wydarzeń
 * ZASADA UCZCIWYCH DANYCH:
 * - Nigdy nie dopisuje fikcyjnych cen ani godzin (zwraca null).
 * - Sanityzuje pobrany tekst (usuwa znaczniki HTML, skrypty, encje i nadmiarowe spacje).
 * - Mapuje wydarzenia do 16 oficjalnych kategorii portalu.
 */

const HTML_ENTITIES = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&quot;': '"',
  '&#039;': "'",
  '&apos;': "'",
  '&lt;': '<',
  '&gt;': '>',
  '&ndash;': '–',
  '&mdash;': '—',
  '&hellip;': '…',
  '&bdquo;': '„',
  '&rdquo;': '”',
  '&#8211;': '–',
  '&#8212;': '—',
  '&#8222;': '„',
  '&#8221;': '”',
  '&#8217;': '’',
  '&#8230;': '…'
};

export function sanitizeText(raw) {
  if (raw === null || raw === undefined) return null;
  let str = String(raw)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  for (const [entity, char] of Object.entries(HTML_ENTITIES)) {
    str = str.split(entity).join(char);
  }
  str = str.replace(/&#(\d+);/g, (_, code) => {
    const n = Number(code);
    return Number.isFinite(n) && n > 31 ? String.fromCharCode(n) : ' ';
  });
  str = str.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
  return str.length ? str : null;
}

export function sanitizeHttpUrl(rawUrl, baseUrl = '') {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const resolved = baseUrl ? new URL(rawUrl.trim(), baseUrl) : new URL(rawUrl.trim());
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return null;
    return resolved.toString();
  } catch {
    return null;
  }
}

export function slugifyPl(text) {
  const map = {
    ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z',
    Ą: 'a', Ć: 'c', Ę: 'e', Ł: 'l', Ń: 'n', Ó: 'o', Ś: 's', Ź: 'z', Ż: 'z'
  };
  return String(text || '')
    .split('')
    .map((ch) => map[ch] || ch)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 88);
}

export function normalizeDateIso(input) {
  if (!input) return null;
  const s = String(input).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const dmy = s.match(/(\d{1,2})\s*[.\-/]\s*(\d{1,2})\s*[.\-/]\s*(\d{4})/);
  if (dmy) {
    const [, d, m, y] = dmy;
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  const ical = s.match(/^(\d{4})(\d{2})(\d{2})/);
  if (ical) {
    return `${ical[1]}-${ical[2]}-${ical[3]}`;
  }
  return null;
}

export function normalizeTimeHm(input) {
  if (!input) return null;
  const m = String(input).trim().match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/);
  if (!m) return null;
  return `${String(m[1]).padStart(2, '0')}:${m[2]}`;
}

const VALID_CATEGORIES = new Set([
  'koncerty',
  'muzyka',
  'festyny',
  'kultura',
  'sport',
  'turnieje',
  'wystawy',
  'teatr',
  'dla-dzieci',
  'warsztaty',
  'edukacja',
  'turystyka',
  'historia',
  'jarmarki',
  'imprezy-rodzinne',
  'inne'
]);

export function classifyCategory(title = '', description = '', explicitCategory = null) {
  if (explicitCategory && VALID_CATEGORIES.has(explicitCategory)) return explicitCategory;
  const text = `${title} ${description}`.toLowerCase();
  if (/jarmark|kiermasz/.test(text)) return 'jarmarki';
  if (/spektakl|teatr|komedi|komedia|scen[ay]/.test(text) && !/koncert/.test(text)) return 'teatr';
  if (/turniej|mistrzostwa|memoriał|memorial|szach|shuto cup/.test(text)) return 'turnieje';
  if (/bieg|maraton|mtb|mecz|koszyk|nordic walking|diabł|diably|spływ|regat/.test(text)) {
    if (/marsz na orientacj|spływ|rajd pieszy|kajak/.test(text)) return 'turystyka';
    return 'sport';
  }
  if (/wystaw|wernisaż|galeria|ekspozycj/.test(text)) return 'wystawy';
  if (/warsztat|malowani|rękodzieł|pracowni/.test(text)) return 'warsztaty';
  if (/wykład|prelekcj|konkurs|edukac|pubquiz|lekcj/.test(text)) return 'edukacja';
  if (/rycer|średniowiecz|niepodległ|rocznic|grodzisk|słowiań|dziady|historia/.test(text)) return 'historia';
  if (/dzieci|maluch|spoko loko|kicia kocia|pikkuli|skarpetek|sensoryczn|mikołajki dla dzieci/.test(text)) return 'dla-dzieci';
  if (/rodzin|alpak|motomikołajki|piknik/.test(text)) return 'imprezy-rodzinne';
  if (/festyn|dni starogardu|dożynk|choink|święto miasta/.test(text)) return 'festyny';
  if (/orkiestr|bardów|jam session|śpiewograni|akordeon|chór/.test(text)) return 'muzyka';
  if (/koncert|filharmoni|recital|widowisko muzyczne|kayah|wiśniewski|mocarta|łydka grubasa/.test(text)) return 'koncerty';
  if (/poboru krwi|wośp|charytatywn/.test(text)) return 'inne';
  return 'kultura';
}

const CITY_TO_LOCATION_ID = [
  { pattern: /owidz/i, locationId: 'owidz', city: 'Owidz' },
  { pattern: /starogard/i, locationId: 'starogard-gdanski', city: 'Starogard Gdański' },
  { pattern: /tczew|swarożyn|swarozyn/i, locationId: 'tczew', city: 'Tczew' },
  { pattern: /pelplin|bielawk/i, locationId: 'pelplin', city: 'Pelplin' },
  { pattern: /skarszew/i, locationId: 'skarszewy', city: 'Skarszewy' },
  { pattern: /gniew/i, locationId: 'gniew', city: 'Gniew' },
  { pattern: /skórcz|skorcz|wielki bukowiec/i, locationId: 'skorcz', city: 'Skórcz' },
  { pattern: /czarna woda|czarnej wodzie/i, locationId: 'czarna-woda', city: 'Czarna Woda' },
  { pattern: /świeci|swieci/i, locationId: 'swiecie', city: 'Świecie' },
  { pattern: /zblew|borzechow|wirt/i, locationId: 'zblewo', city: 'Zblewo' },
  { pattern: /kalisk|płociczn/i, locationId: 'kaliska', city: 'Kaliska' },
  { pattern: /osowo leśne|lubichow|zbyroz/i, locationId: 'osowo-lesne', city: 'Osowo Leśne' },
  { pattern: /osiek/i, locationId: 'osiek', city: 'Osiek' },
  { pattern: /kiszew|kleszczew/i, locationId: 'stara-kiszewa', city: 'Stara Kiszewa' },
  { pattern: /smoląg|smolag|bobow/i, locationId: 'smolag', city: 'Smoląg' }
];

export function resolveLocation(rawCity = '', title = '', venue = '', fallbackLocationId = null) {
  const probe = `${rawCity} ${venue} ${title}`;
  for (const entry of CITY_TO_LOCATION_ID) {
    if (entry.pattern.test(probe)) {
      return {
        locationId: entry.locationId,
        city: sanitizeText(rawCity) || entry.city
      };
    }
  }
  return {
    locationId: fallbackLocationId || null,
    city: sanitizeText(rawCity) || 'Kociewie'
  };
}

export function normalizeEventRecord(raw, locationsById = new Map()) {
  const title = sanitizeText(raw.title);
  const startDate = normalizeDateIso(raw.startDate);
  if (!title || !startDate) return null;

  const endDate = normalizeDateIso(raw.endDate) || startDate;
  const startTime = normalizeTimeHm(raw.startTime);
  const endTime = normalizeTimeHm(raw.endTime);

  const locResolved = resolveLocation(raw.city, title, raw.venue, raw.locationId);
  const locMeta = locResolved.locationId ? locationsById.get(locResolved.locationId) : null;

  // Nigdy nie wymyślamy współrzędnych: jeśli podano dokładne zweryfikowane współrzędne obiektu -> używamy ich,
  // w przeciwnym razie używamy współrzędnych miejscowości z locations.json (z jawnym statusem coordinatePrecision: "city"),
  // a jeśli brak miejscowości -> lat/lng = null (nie pokazujemy markera na mapie).
  const hasExactCoords = typeof raw.lat === 'number' && typeof raw.lng === 'number';
  const lat = hasExactCoords ? raw.lat : (locMeta ? locMeta.lat : null);
  const lng = hasExactCoords ? raw.lng : (locMeta ? locMeta.lng : null);
  const coordinatePrecision = hasExactCoords ? 'venue' : (locMeta ? 'city' : null);

  const category = classifyCategory(title, raw.description || '', raw.category);
  const id = raw.id ? slugifyPl(raw.id) : `${startDate}-${slugifyPl(title)}`;

  return {
    id,
    title,
    startDate,
    endDate,
    startTime: startTime || null,
    endTime: endTime || null,
    city: raw.city ? sanitizeText(raw.city) : locResolved.city,
    locationId: locResolved.locationId,
    venue: sanitizeText(raw.venue),
    address: sanitizeText(raw.address),
    category,
    secondaryCategories: Array.isArray(raw.secondaryCategories)
      ? raw.secondaryCategories.filter((c) => VALID_CATEGORIES.has(c) && c !== category)
      : [],
    organizer: sanitizeText(raw.organizer),
    price: sanitizeText(raw.price), // null jeśli źródło nie podało ceny!
    isFree: typeof raw.isFree === 'boolean' ? raw.isFree : (raw.price ? /bezpłatn|wstęp wolny|darmow|0\s*zł/i.test(raw.price) : null),
    ticketUrl: sanitizeHttpUrl(raw.ticketUrl),
    posterLocal: raw.posterLocal ? String(raw.posterLocal).trim() : null,
    posterRemote: sanitizeHttpUrl(raw.posterRemote),
    venueImageLocal: raw.venueImageLocal ? String(raw.venueImageLocal).trim() : null,
    gallery: Array.isArray(raw.gallery) ? raw.gallery.filter(Boolean) : [],
    shortDescription: sanitizeText(raw.shortDescription) || (sanitizeText(raw.description) ? sanitizeText(raw.description).slice(0, 200) : null),
    description: sanitizeText(raw.description),
    sourceName: sanitizeText(raw.sourceName) || 'Źródło regionalne',
    sourceUrl: sanitizeHttpUrl(raw.sourceUrl),
    additionalSources: Array.isArray(raw.additionalSources) ? raw.additionalSources : [],
    lat,
    lng,
    coordinatePrecision,
    featured: Boolean(raw.featured),
    verifiedAt: raw.verifiedAt || new Date().toISOString().slice(0, 10)
  };
}
