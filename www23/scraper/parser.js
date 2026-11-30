/**
 * WYDARZENIA KOCIEWIE – Parsery źródeł regionalnych (RSS XML, iCal, WordPress HTML)
 * Bez ciężkich zewnętrznych bibliotek — lekki, deterministyczny parser dla Node.js 18+.
 */

import { sanitizeText, sanitizeHttpUrl, normalizeDateIso, normalizeTimeHm } from './normalize.js';

export function parseRssXml(xml, source) {
  const items = [];
  const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let match;
  while ((match = itemRegex.exec(xml)) !== null) {
    const block = match[1];
    const title = extractXmlTag(block, 'title');
    const link = extractXmlTag(block, 'link');
    const description = extractXmlTag(block, 'description');
    const pubDate = extractXmlTag(block, 'pubDate');
    const combined = `${title || ''} ${description || ''}`;
    const explicitDate = extractPolishDateFromText(combined);
    const startDate = explicitDate || (pubDate ? formatDateFromRfc(pubDate) : null);
    if (!title || !startDate) continue;

    items.push({
      title,
      startDate,
      startTime: normalizeTimeHm(combined),
      city: source.defaultCity,
      locationId: source.defaultLocationId,
      organizer: source.defaultOrganizer,
      description,
      sourceName: source.name,
      sourceUrl: sanitizeHttpUrl(link, source.baseUrl) || source.endpoints[0]
    });
  }
  return items;
}

export function parseIcalFeed(ics, source) {
  const events = [];
  const blocks = String(ics || '').split('BEGIN:VEVENT').slice(1);
  for (const rawBlock of blocks) {
    const unfolded = rawBlock.replace(/\r?\n[ \t]/g, '');
    const summary = matchIcalProp(unfolded, 'SUMMARY');
    const dtStart = matchIcalProp(unfolded, 'DTSTART');
    const dtEnd = matchIcalProp(unfolded, 'DTEND');
    const url = matchIcalProp(unfolded, 'URL');
    const location = matchIcalProp(unfolded, 'LOCATION');
    const description = matchIcalProp(unfolded, 'DESCRIPTION');

    const startDate = normalizeDateIso(dtStart);
    if (!summary || !startDate) continue;

    let startTime = null;
    const timeMatch = String(dtStart || '').match(/T(\d{2})(\d{2})/);
    if (timeMatch) startTime = `${timeMatch[1]}:${timeMatch[2]}`;

    let endTime = null;
    const endTimeMatch = String(dtEnd || '').match(/T(\d{2})(\d{2})/);
    if (endTimeMatch) endTime = `${endTimeMatch[1]}:${endTimeMatch[2]}`;

    events.push({
      title: summary.replace(/\\,/g, ',').replace(/\\n/g, ' '),
      startDate,
      endDate: normalizeDateIso(dtEnd) || startDate,
      startTime,
      endTime,
      city: source.defaultCity,
      locationId: source.defaultLocationId,
      venue: location ? location.replace(/\\,/g, ',') : 'Grodzisko Owidz',
      organizer: source.defaultOrganizer,
      description: description ? description.replace(/\\n/g, ' ').replace(/\\,/g, ',') : null,
      sourceName: source.name,
      sourceUrl: sanitizeHttpUrl(url, source.baseUrl)
    });
  }
  return events;
}

export function parseKociewie24Html(html, source) {
  const events = [];
  // Struktura kart wydarzeń na kociewie24.eu/kalendarz-wydarzen/
  const cardRegex = /<h4[^>]*>\s*<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>\s*<\/h4>([\s\S]*?)(?=<h4|<ul class=["']page-numbers|$)/gi;
  let m;
  while ((m = cardRegex.exec(html)) !== null) {
    const url = sanitizeHttpUrl(m[1], source.baseUrl);
    const title = sanitizeText(m[2]);
    const tail = m[3] || '';
    const dateMatch = tail.match(/Data:\s*(\d{2}\.\d{2}\.\d{4})(?:\s+(\d{1,2}:\d{2}))?(?:\s*-\s*(\d{2}\.\d{2}\.\d{4}))?(?:\s+(\d{1,2}:\d{2}))?/i);
    if (!title || !dateMatch) continue;

    const orgMatch = tail.match(/Organizator:\s*([^<\n]+)/i);
    const imgBefore = html.slice(Math.max(0, m.index - 650), m.index);
    const imgMatch = imgBefore.match(/<img[^>]+src=["']([^"']+\.(?:jpg|jpeg|png|webp))["']/i);
    const cityMatch = imgBefore.match(/<a[^>]*>\s*([A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż -]{2,35})\s*<img/i);

    events.push({
      title,
      startDate: normalizeDateIso(dateMatch[1]),
      endDate: normalizeDateIso(dateMatch[3]) || normalizeDateIso(dateMatch[1]),
      startTime: normalizeTimeHm(dateMatch[2]),
      endTime: normalizeTimeHm(dateMatch[4]),
      city: cityMatch ? sanitizeText(cityMatch[1]) : null,
      organizer: orgMatch ? sanitizeText(orgMatch[1]) : null,
      posterRemote: imgMatch ? sanitizeHttpUrl(imgMatch[1], source.baseUrl) : null,
      description: sanitizeText(tail.replace(/Data:[^\n<]+/i, '').replace(/Więcej/gi, '')),
      sourceName: source.name,
      sourceUrl: url
    });
  }
  return events;
}

export function parseSckHtml(html, source) {
  const events = [];
  const linkRegex = /href=["'](https?:\/\/sck\.starogard\.pl\/wydarzenia\/[^"']+\/)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  const seen = new Set();
  while ((m = linkRegex.exec(html)) !== null) {
    const url = sanitizeHttpUrl(m[1], source.baseUrl);
    if (!url || seen.has(url) || url.endsWith('/wydarzenia/')) continue;
    const windowHtml = html.slice(Math.max(0, m.index - 500), Math.min(html.length, m.index + 900));
    const dateMatch = windowHtml.match(/(\d{2}\.\d{2}\.\d{4})/);
    const timeMatch = windowHtml.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
    const titleCandidate = sanitizeText(m[2]);
    if (!titleCandidate || titleCandidate.length < 4 || /więcej|kup bilet/i.test(titleCandidate) || !dateMatch) continue;
    seen.add(url);
    const imgMatch = windowHtml.match(/<img[^>]+src=["']([^"']+)["']/i);
    events.push({
      title: titleCandidate,
      startDate: normalizeDateIso(dateMatch[1]),
      startTime: timeMatch ? `${String(timeMatch[1]).padStart(2, '0')}:${timeMatch[2]}` : null,
      city: source.defaultCity,
      locationId: source.defaultLocationId,
      organizer: source.defaultOrganizer,
      posterRemote: imgMatch ? sanitizeHttpUrl(imgMatch[1], source.baseUrl) : null,
      sourceName: source.name,
      sourceUrl: url
    });
  }
  return events;
}

export function parseSourcePayload(payload, source) {
  switch (source.parserType) {
    case 'pelplin-rss':
      return parseRssXml(payload, source);
    case 'owidz-ical-or-html':
      return payload.includes('BEGIN:VCALENDAR') ? parseIcalFeed(payload, source) : [];
    case 'kociewie24-html':
      return parseKociewie24Html(payload, source);
    case 'sck-html':
      return parseSckHtml(payload, source);
    default:
      return [];
  }
}

function extractXmlTag(block, tag) {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  if (!m) return null;
  const unwrapped = m[1].replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, '$1');
  return sanitizeText(unwrapped);
}

function matchIcalProp(block, prop) {
  const m = block.match(new RegExp(`^${prop}(?:;[^:]*)?:(.*)$`, 'im'));
  return m ? m[1].trim() : null;
}

function formatDateFromRfc(rfcStr) {
  const d = new Date(rfcStr);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

const PL_MONTHS = {
  stycznia: '01', lutego: '02', marca: '03', kwietnia: '04', maja: '05', czerwca: '06',
  lipca: '07', sierpnia: '08', września: '09', wrzesnia: '09', października: '10',
  pazdziernika: '10', listopada: '11', grudnia: '12'
};

function extractPolishDateFromText(text) {
  const dmy = text.match(/(\d{1,2})\.(\d{1,2})\.(202\d)/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  const verbal = text.toLowerCase().match(/(\d{1,2})\s+(stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|wrzesnia|października|pazdziernika|listopada|grudnia)\s+(202\d)/);
  if (verbal) return `${verbal[3]}-${PL_MONTHS[verbal[2]]}-${verbal[1].padStart(2, '0')}`;
  return null;
}
