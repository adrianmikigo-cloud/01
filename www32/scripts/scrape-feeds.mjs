#!/usr/bin/env node
/**
 * Pobiera wyłącznie skonfigurowane kanały i strony wydarzeń i zapisuje
 * kandydatów do ręcznej weryfikacji. Nigdy nie publikuje wydarzeń do events.json.
 * Uruchom: node www32/scripts/scrape-feeds.mjs [--source ID | --event SLUG] [--out PATH]
 */
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { calendarLinks, eventDetails } from './event-page.mjs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const USER_AGENT = 'KociewieLive/1.0 (+https://adrianmikigo-cloud.github.io/01/www32/; contact via portal)';
const MAX_BYTES = 4 * 1024 * 1024;
const MAX_IMAGE_DOWNLOADS_PER_EVENT = 3;
const REQUEST_TIMEOUT_MS = 12_000;
const HOST_DELAY_MS = 1_000;

function codePoint(value) {
  return Number.isInteger(value) && value >= 0 && value <= 0x10ffff ? String.fromCodePoint(value) : '\uFFFD';
}

function decodeXml(value = '') {
  return String(value)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([\da-f]+);/gi, (_, hex) => codePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => codePoint(Number.parseInt(dec, 10)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'");
}

function xmlText(value = '') {
  return decodeXml(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function xmlTag(block, names) {
  for (const name of names) {
    const escaped = name.replace(':', ':');
    const match = block.match(new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}\\s*>`, 'i'));
    if (match) return match[1];
  }
  return '';
}

function xmlLink(block) {
  const atom = block.match(/<link\b([^>]*)\/?\s*>/i);
  const href = atom?.[1]?.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
  return xmlText(href || xmlTag(block, ['link', 'guid']));
}

function normaliseUrl(value, baseUrl) {
  if (!value) return '';
  try {
    const url = new URL(value, baseUrl);
    if (url.protocol === 'http:' && url.hostname === new URL(baseUrl).hostname) url.protocol = 'https:';
    if (url.protocol !== 'https:' || url.username || url.password) return '';
    url.hash = '';
    return url.href;
  } catch {
    return '';
  }
}

function parsePublicationDate(value) {
  if (!value) return null;
  const compact = String(value).match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
  if (compact) return new Date(Date.UTC(+compact[1], +compact[2] - 1, ...compact.slice(3).map(Number))).toISOString();
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null;
}

function makeCandidate({ source, title, description, url, externalId, publishedAt, startDate = null, startTime = null, endDate = null, endTime = null, venue = '' }) {
  const canonicalUrl = normaliseUrl(url, source.url);
  const stableId = externalId || canonicalUrl || `${source.id}:${title}`;
  return {
    candidateId: `${source.id}:${stableId}`,
    sourceId: source.id,
    sourceName: source.name,
    feedUrl: source.scrape.url,
    externalId: String(stableId),
    title: xmlText(title).slice(0, 300),
    description: xmlText(description),
    sourceUrl: canonicalUrl,
    publishedAt,
    startDate,
    startTime,
    endDate,
    endTime,
    venue: xmlText(venue).slice(0, 240),
    reviewStatus: 'pending',
    missing: [!title && 'title', !canonicalUrl && 'sourceUrl', !startDate && 'startDate', !venue && 'venue'].filter(Boolean),
  };
}

export function parseRss(xml, source) {
  const blocks = [...xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi)].map((match) => match[2]);
  return blocks.map((block) => {
    const title = xmlText(xmlTag(block, ['title']));
    const link = normaliseUrl(xmlLink(block), source.scrape.url);
    const guid = xmlText(xmlTag(block, ['guid', 'id']));
    const description = xmlTag(block, ['content:encoded', 'content', 'description', 'summary']);
    const date = xmlText(xmlTag(block, ['pubDate', 'published', 'updated', 'dc:date']));
    return makeCandidate({
      source,
      title,
      description,
      url: link,
      externalId: guid || link,
      publishedAt: parsePublicationDate(date),
    });
  }).filter((item) => item.title && item.sourceUrl);
}

function unfoldICalendar(text) {
  return text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
}

function parseIcsDate(property, value) {
  const isDate = /(?:^|;)VALUE=DATE(?:;|$)/i.test(property) || /^\d{8}$/.test(value);
  const match = value.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/);
  if (!match) return { date: null, time: null, allDay: false };
  let [, year, month, day, hour, minute, second, utc] = match;
  if (utc && hour) {
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second || 0)));
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(date).reduce((acc, part) => (acc[part.type] = part.value, acc), {});
    return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}`, allDay: false };
  }
  return {
    date: `${year}-${month}-${day}`,
    time: isDate || !hour ? null : `${hour}:${minute}`,
    allDay: isDate,
  };
}

function unescapeIcs(value = '') {
  return value.replace(/\\[nN]/g, '\n').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\').trim();
}

function addDays(date, amount) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + amount);
  return value.toISOString().slice(0, 10);
}

export function parseICalendar(text, source) {
  const lines = unfoldICalendar(text);
  const blocks = [];
  let current = null;
  for (const line of lines) {
    if (/^BEGIN:VEVENT\s*$/i.test(line)) current = {};
    else if (/^END:VEVENT\s*$/i.test(line)) {
      if (current) blocks.push(current);
      current = null;
    } else if (current) {
      const match = line.match(/^([A-Z0-9-]+)((?:;[^:]*)?):([\s\S]*)$/i);
      if (match) (current[match[1].toUpperCase()] ||= []).push({ params: match[2] || '', value: match[3] });
    }
  }
  return blocks.map((event) => {
    const first = (key) => event[key]?.[0] || { params: '', value: '' };
    const startRaw = first('DTSTART');
    const endRaw = first('DTEND');
    const start = parseIcsDate(startRaw.params, startRaw.value);
    const end = parseIcsDate(endRaw.params, endRaw.value);
    let endDate = end.date;
    // RFC 5545 DTEND for all-day events is exclusive; store the final included day.
    if (end.allDay && endDate) endDate = addDays(endDate, -1);
    const title = unescapeIcs(first('SUMMARY').value);
    const url = unescapeIcs(first('URL').value) || source.scrape.url;
    return makeCandidate({
      source,
      title,
      description: unescapeIcs(first('DESCRIPTION').value),
      url,
      externalId: unescapeIcs(first('UID').value) || url,
      publishedAt: parsePublicationDate(unescapeIcs(first('DTSTAMP').value)),
      startDate: start.date,
      startTime: start.time,
      endDate: endDate || start.date,
      endTime: end.time,
      venue: unescapeIcs(first('LOCATION').value),
    });
  }).filter((item) => item.title && item.sourceUrl);
}

function parseRobotsRules(text) {
  const groups = [];
  let agents = [];
  let rules = [];
  const save = () => { if (agents.length) groups.push({ agents, rules }); };
  for (const line of text.split(/\r?\n/)) {
    const value = line.replace(/#.*$/, '').trim();
    if (!value) continue;
    const colon = value.indexOf(':');
    if (colon < 0) continue;
    const key = value.slice(0, colon).trim().toLowerCase();
    const ruleValue = value.slice(colon + 1).trim();
    if (key === 'user-agent') {
      if (rules.length) { save(); agents = []; rules = []; }
      agents.push(ruleValue.toLowerCase());
    } else if ((key === 'allow' || key === 'disallow') && agents.length && ruleValue) {
      rules.push({ allow: key === 'allow', path: ruleValue });
    }
  }
  save();
  const named = groups.filter((group) => group.agents.some((agent) => agent !== '*'));
  const selected = named.length ? named.filter((group) => group.agents.some((agent) => USER_AGENT.toLowerCase().includes(agent))) : [];
  return (selected.length ? selected : groups.filter((group) => group.agents.includes('*'))).flatMap((group) => group.rules);
}

function robotsPathMatches(pathname, pattern) {
  const anchored = pattern.endsWith('$');
  const raw = anchored ? pattern.slice(0, -1) : pattern;
  const source = [...raw].map((char) => {
    if (char === '*') return '.*';
    return '\\.^$+?()[]{}|'.includes(char) ? `\\${char}` : char;
  }).join('');
  return new RegExp(`^${source}${anchored ? '$' : ''}`).test(pathname);
}

export function isAllowedByRobots(robotsText, url) {
  let pathname;
  try { const parsed = new URL(url); pathname = `${parsed.pathname}${parsed.search}`; } catch { return false; }
  const applicable = parseRobotsRules(robotsText).filter((rule) => robotsPathMatches(pathname, rule.path));
  if (!applicable.length) return true;
  applicable.sort((a, b) => b.path.replace(/[\\*$]/g, '').length - a.path.replace(/[\\*$]/g, '').length || Number(b.allow) - Number(a.allow));
  return applicable[0].allow;
}

export function catalogDetailSource(event, sources) {
  let url;
  try { url = new URL(event?.sourceUrl); } catch { return null; }
  if (url.protocol !== 'https:' || /\.(?:pdf|xml|ics|rss|zip)$/i.test(url.pathname)) return null;
  for (const source of sources) {
    if (!source.scrape?.enabled) continue;
    let feed;
    try { feed = new URL(source.scrape.url); } catch { continue; }
    if (url.origin !== feed.origin) continue;
    const pattern = source.scrape.eventPathPattern || '^/(?:wydarzenie|wydarzenia)/[^/]+/?$';
    try { if (new RegExp(pattern).test(url.pathname)) return source; } catch { /* błędny wzorzec pomijamy */ }
  }
  return null;
}

async function fetchSameHost(url, context, kind, redirects = 0) {
  const { origin, hostLastRequest, robots } = context;
  const headers = { robots: 'text/plain', html: 'text/html', image: 'image/avif,image/webp,image/jpeg,image/png' };
  if (redirects > 3) throw new Error('Przekroczono limit 3 przekierowań.');
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' || parsed.origin !== origin || parsed.username || parsed.password) throw new Error('Adres poza źródłem HTTPS.');
  if (kind !== 'robots' && !isAllowedByRobots(robots, parsed.href)) throw new Error('Blokada robots.txt.');
  const delay = HOST_DELAY_MS - (Date.now() - (hostLastRequest.get(origin) || 0));
  if (delay > 0) await wait(delay);
  hostLastRequest.set(origin, Date.now());
  const response = await fetch(parsed, {
    headers: { 'User-Agent': USER_AGENT, Accept: headers[kind] || 'text/calendar, application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.1' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    redirect: 'manual',
  });
  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get('location');
    if (!location) throw new Error(`Przekierowanie HTTP ${response.status} bez adresu docelowego.`);
    const next = new URL(location, parsed);
    await response.body?.cancel();
    return fetchSameHost(next.href, context, kind, redirects + 1);
  }
  if (kind === 'robots' && response.status === 404) return '';
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const length = Number(response.headers.get('content-length') || 0);
  if (length > MAX_BYTES) throw new Error(`Odpowiedź przekracza limit ${MAX_BYTES} bajtów.`);
  if (!response.body) throw new Error('Brak treści odpowiedzi.');
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new Error(`Odpowiedź przekracza limit ${MAX_BYTES} bajtów.`);
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  if (kind === 'image') {
    const type = response.headers.get('content-type')?.split(';')[0];
    const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' }[type];
    if (typeof ext !== 'string') throw new Error('Nieobsługiwany format grafiki.');
    return { bytes, ext };
  }
  const text = new TextDecoder('utf-8').decode(bytes);
  return kind === 'html' ? { html: text, base: parsed.href } : text;
}

async function wait(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

async function calendarCandidates(source, context) {
  const links = new Map();
  const visited = new Set();
  let url = source.scrape.url;
  while (url && !visited.has(url) && visited.size < 5 && links.size < 50) {
    visited.add(url);
    const { html, base } = await fetchSameHost(url, context, 'html');
    const { events, next } = calendarLinks(html, base, source.scrape);
    for (const [link, title] of events) links.set(link, title || links.get(link));
    url = next;
  }
  if (!links.size) throw new Error('Nie znaleziono linków do wydarzeń w kalendarzu.');
  return [...links].slice(0, 50).map(([url, title]) => makeCandidate({ source, title, url }));
}

function imageFileStem(candidate) {
  const pathPart = (() => {
    try { return new URL(candidate.sourceUrl).pathname; } catch { return ''; }
  })();
  return String(candidate.eventSlug || `${candidate.sourceId}-${pathPart || candidate.title}`)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120) || 'event';
}

async function downloadGallery(candidate, context, out) {
  const dir = path.join(path.dirname(out), 'images');
  await mkdir(dir, { recursive: true });
  candidate.downloads = [];
  const stem = imageFileStem(candidate);
  for (const [index, url] of candidate.images.slice(0, MAX_IMAGE_DOWNLOADS_PER_EVENT).entries()) {
    try {
      const { bytes, ext } = await fetchSameHost(url, context, 'image');
      const file = `${stem}-${index + 1}.${ext}`;
      await writeFile(path.join(dir, file), bytes);
      candidate.downloads.push({ url, file: `images/${file}` });
    } catch (error) {
      candidate.downloads.push({ url, error: error.message });
    }
  }
}

async function scrapeSource(source, hostLastRequest, event, out, sharedContext = null) {
  const feed = new URL(source.scrape.url);
  if (!source.scrape.requiresManualReview || feed.origin !== new URL(source.url).origin) throw new Error('Nieprawidłowa konfiguracja źródła.');
  const context = sharedContext || { origin: feed.origin, hostLastRequest };
  if (context.origin !== feed.origin) throw new Error('Niezgodna domena źródła.');
  if (context.robots === undefined) context.robots = await fetchSameHost(new URL('/robots.txt', feed), context, 'robots');
  let candidates;
  if (event) {
    const candidate = makeCandidate({ source, url: event.sourceUrl, title: event.title });
    candidate.eventSlug = event.slug;
    candidate.catalogEventId = event.id || '';
    candidate.updateExistingEvent = Boolean(event.id);
    candidates = [candidate];
  } else if (source.scrape.adapter === 'calendar') {
    candidates = await calendarCandidates(source, context);
  } else {
    const body = await fetchSameHost(feed.href, context, 'feed');
    candidates = source.scrape.adapter === 'ical' ? parseICalendar(body, source) : parseRss(body, source);
  }
  const pages = new Map();
  for (const item of candidates) {
    try {
      if (!item.sourceUrl || item.sourceUrl === feed.href) throw new Error('Brak linku do szczegółów.');
      if (!pages.has(item.sourceUrl)) {
        if (pages.size >= 50) throw new Error('Limit 50 stron na źródło.');
        pages.set(item.sourceUrl, fetchSameHost(item.sourceUrl, context, 'html').then(({ html, base }) => eventDetails(html, base)));
      }
      const details = await pages.get(item.sourceUrl);
      // Some calendars publish conflicting event dates and article dates. Leave the
      // source dates blank rather than presenting an unreliable date as confirmed.
      if (source.scrape.ignoreSourceDates) {
        for (const key of ['startDate', 'startTime', 'endDate', 'endTime']) details[key] = undefined;
      }
      if (source.scrape.adapter === 'calendar' && details.title) item.title = details.title;
      for (const [key, value] of Object.entries(details)) {
        if (key === 'startTime' && item.startDate && details.startDate !== item.startDate) continue;
        if (key === 'endTime' && item.endDate && details.endDate !== item.endDate) continue;
        if (value && (key === 'description' || !item[key])) item[key] = value;
      }
      // Pobierz kilka najlepszych obrazów także przy imporcie całego kanału,
      // aby plakaty były dołączone do artefaktu razem z kolejką moderacji.
      await downloadGallery(item, context, out);
    } catch (error) {
      item.detailError = error.message;
      console.warn(`! ${item.sourceUrl}: ${error.message}`);
    }
    if (event) {
      for (const key of ['description','venue','address','organizer','price','ticketUrl','startDate','startTime','endDate','endTime']) {
        if (!item[key] && event[key] != null) item[key] = event[key];
      }
    }
    item.title ||= new URL(item.sourceUrl).pathname;
    item.missing = ['startDate', 'venue', 'description', 'images'].filter(key => !item[key]?.length);
  }
  const failures = candidates.filter(item => item.detailError).length;
  return { sourceId: source.id, sourceName: source.name, feedUrl: feed.href, adapter: source.scrape.adapter,
    fetchedAt: new Date().toISOString(), candidateCount: candidates.length, detailFailures: failures, candidates,
    ...(failures && failures === candidates.length ? { error: 'Nie udało się pobrać żadnej strony szczegółów.' } : {}) };
}

async function scrapeCatalogDetails(events, sources, out) {
  const hostLastRequest = new Map();
  const contexts = new Map();
  const stats = new Map();
  const candidates = [];
  const skippedEvents = [];

  for (const event of events) {
    const source = catalogDetailSource(event, sources);
    if (!source) {
      skippedEvents.push({ eventId: event.id, title: event.title, sourceUrl: event.sourceUrl, reason: 'Link nie pasuje do aktywnego źródła ani wzorca strony wydarzenia.' });
      continue;
    }
    const feed = new URL(source.scrape.url);
    let context = contexts.get(feed.origin);
    if (!context) {
      context = { origin: feed.origin, hostLastRequest };
      contexts.set(feed.origin, context);
    }
    const summary = stats.get(source.id) || {
      sourceId: source.id, sourceName: source.name, feedUrl: feed.href,
      adapter: 'catalog-details', candidateCount: 0, detailFailures: 0, requestErrors: 0,
    };
    stats.set(source.id, summary);
    try {
      const result = await scrapeSource(source, hostLastRequest, event, out, context);
      summary.candidateCount += result.candidateCount;
      summary.detailFailures += result.detailFailures;
      candidates.push(...result.candidates);
      console.log(`✓ ${source.id}: odświeżono szczegóły ${event.slug || event.id}`);
    } catch (error) {
      summary.requestErrors += 1;
      skippedEvents.push({ eventId: event.id, title: event.title, sourceUrl: event.sourceUrl, reason: error.message });
      console.warn(`! ${event.sourceUrl}: ${error.message}`);
    }
  }

  return {
    runs: [...stats.values()], candidates, skippedEvents,
    eventsScanned: events.length,
    detailPageCount: candidates.length,
    detailFailures: candidates.filter(candidate => candidate.detailError).length,
  };
}

function readArgs(args) {
  const result = { sourceId: '', catalogDetails: false, out: path.join(root, 'data', 'scrape-inbox', 'latest.json') };
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--source') result.sourceId = args[++i] || '';
    else if (args[i] === '--event') {
      result.slug = (args[++i] || '').split('/wydarzenie/').pop().replace(/\/$/, '');
      if (!/^[a-z0-9-]+$/.test(result.slug)) throw new Error('Podaj slug lub link do wydarzenia w portalu.');
    }
    else if (args[i] === '--catalog-details') result.catalogDetails = true;
    else if (args[i] === '--out') result.out = path.resolve(args[++i] || result.out);
    else if (args[i] === '--help' || args[i] === '-h') result.help = true;
    else throw new Error(`Nieznany argument: ${args[i]}`);
  }
  if (result.catalogDetails && (result.slug || result.sourceId)) throw new Error('--catalog-details nie łączy się z --event ani --source.');
  return result;
}

export async function runScrape(args = process.argv.slice(2)) {
  const options = readArgs(args);
  if (options.help) {
    console.log('Użycie: node www32/scripts/scrape-feeds.mjs [--source ID | --event SLUG | --catalog-details] [--out PATH]');
    return 0;
  }
  const sources = JSON.parse(await readFile(path.join(root, 'data', 'sources.json'), 'utf8'));
  if (options.catalogDetails) {
    const events = JSON.parse(await readFile(path.join(root, 'data', 'events.json'), 'utf8'));
    const refreshed = await scrapeCatalogDetails(events, sources, options.out);
    const output = {
      generatedAt: new Date().toISOString(), mode: 'catalog-details',
      reviewRequired: true, autoPublish: false,
      eventsScanned: refreshed.eventsScanned, detailPageCount: refreshed.detailPageCount,
      detailFailures: refreshed.detailFailures, skippedEvents: refreshed.skippedEvents,
      runs: refreshed.runs, candidates: refreshed.candidates,
    };
    await mkdir(path.dirname(options.out), { recursive: true });
    await writeFile(options.out, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
    console.log(`Zapisano ${refreshed.candidates.length} uzupełnień do ręcznej moderacji; pominięto ${refreshed.skippedEvents.length} rekordów bez rozpoznanej strony szczegółowej.`);
    // Bulk refresh is a report-first operation: unavailable or robots-blocked pages remain
    // visible as per-event failures in the artifact, without discarding successful records.
    return 0;
  }
  let event;
  if (options.slug) {
    const events = JSON.parse(await readFile(path.join(root, 'data', 'events.json'), 'utf8'));
    event = events.find(item => item.slug === options.slug);
    if (!event) throw new Error('Nie znaleziono wydarzenia w events.json.');
    const source = sources.find(item => item.scrape?.enabled && new URL(item.url).origin === new URL(event.sourceUrl).origin);
    if (!source) throw new Error('Źródło wydarzenia nie ma aktywnego adaptera.');
    options.sourceId = source.id;
  }
  const selected = sources.filter((source) => source.scrape?.enabled && (!options.sourceId || source.id === options.sourceId));
  if (!selected.length) throw new Error(options.sourceId ? `Brak aktywnego adaptera scrape dla źródła: ${options.sourceId}` : 'Brak źródeł z włączonym adapterem scrape.');
  const hostLastRequest = new Map();
  const runs = [];
  for (const source of selected) {
    try {
      runs.push(await scrapeSource(source, hostLastRequest, event, options.out));
      console.log(`✓ ${source.id}: pobrano ${runs.at(-1).candidateCount} kandydatów`);
    } catch (error) {
      runs.push({ sourceId: source.id, sourceName: source.name, feedUrl: source.scrape.url, fetchedAt: new Date().toISOString(), candidateCount: 0, error: error.message, candidates: [] });
      console.error(`! ${source.id}: ${error.message}`);
    }
  }
  const candidates = [...new Map(runs.flatMap((run) => run.candidates).map((item) => [item.candidateId, item])).values()];
  const output = { generatedAt: new Date().toISOString(), reviewRequired: true, autoPublish: false, runs: runs.map(({ candidates: _candidates, ...run }) => run), candidates };
  await mkdir(path.dirname(options.out), { recursive: true });
  await writeFile(options.out, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(`Zapisano ${candidates.length} kandydatów do ręcznej weryfikacji: ${options.out}`);
  return runs.some((run) => run.error) ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runScrape().then((code) => { process.exitCode = code; }).catch((error) => { console.error(error.message); process.exitCode = 1; });
}
