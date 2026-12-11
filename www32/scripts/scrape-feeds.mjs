#!/usr/bin/env node
/**
 * Pobiera wyłącznie jawnie skonfigurowane kanały RSS/iCal i zapisuje
 * kandydatów do ręcznej weryfikacji. Nigdy nie publikuje wydarzeń do events.json.
 * Uruchom: node www32/scripts/scrape-feeds.mjs [--source ID] [--out PATH]
 */
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const USER_AGENT = 'KociewieLiveEventIndexer/1.0 (+https://adrianmikigo-cloud.github.io/01/www32/; contact via portal)';
const MAX_BYTES = 4 * 1024 * 1024;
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
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    url.hash = '';
    return url.href;
  } catch {
    return '';
  }
}

function parsePublicationDate(value) {
  if (!value) return null;
  const compact = String(value).match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
  if (compact) return new Date(Date.UTC(...compact.slice(1).map(Number))).toISOString();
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
    description: xmlText(description).slice(0, 1200),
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
    const link = xmlLink(block);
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

async function fetchSameHost(url, trustedHost, headers = {}, redirects = 0, allowMissing = false) {
  if (redirects > 3) throw new Error('Przekroczono limit 3 przekierowań.');
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' || parsed.hostname !== trustedHost) throw new Error('Dozwolone są tylko adresy HTTPS z hosta źródła.');
  const response = await fetch(parsed, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'text/calendar, application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.1', ...headers },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    redirect: 'manual',
  });
  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get('location');
    if (!location) throw new Error(`Przekierowanie HTTP ${response.status} bez adresu docelowego.`);
    const next = new URL(location, parsed);
    if (next.hostname !== trustedHost || next.protocol !== 'https:') throw new Error('Zablokowano przekierowanie poza host źródła.');
    return fetchSameHost(next.href, trustedHost, headers, redirects + 1, allowMissing);
  }
  if (allowMissing && response.status === 404) return '';
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const length = Number(response.headers.get('content-length') || 0);
  if (length > MAX_BYTES) throw new Error(`Odpowiedź przekracza limit ${MAX_BYTES} bajtów.`);
  if (!response.body) return '';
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
  return new TextDecoder('utf-8').decode(bytes);
}

async function wait(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

async function scrapeSource(source, hostLastRequest) {
  const feed = new URL(source.scrape.url);
  const sourcePage = new URL(source.url);
  if (!source.scrape.requiresManualReview) throw new Error('Źródło musi wymagać ręcznej weryfikacji kandydatów.');
  if (feed.protocol !== 'https:' || sourcePage.protocol !== 'https:' || feed.hostname !== sourcePage.hostname) {
    throw new Error('Kanał musi korzystać z HTTPS i hosta głównego źródła.');
  }
  if (hostLastRequest.has(feed.hostname)) {
    const delay = HOST_DELAY_MS - (Date.now() - hostLastRequest.get(feed.hostname));
    if (delay > 0) await wait(delay);
  }
  const robotsUrl = new URL('/robots.txt', feed.origin).href;
  const robots = await fetchSameHost(robotsUrl, feed.hostname, { Accept: 'text/plain' }, 0, true);
  if (!isAllowedByRobots(robots, feed.href)) throw new Error('robots.txt zabrania pobierania skonfigurowanego kanału.');
  hostLastRequest.set(feed.hostname, Date.now());
  await wait(HOST_DELAY_MS);
  const body = await fetchSameHost(feed.href, feed.hostname);
  const candidates = source.scrape.adapter === 'ical' ? parseICalendar(body, source) : parseRss(body, source);
  return { sourceId: source.id, sourceName: source.name, feedUrl: feed.href, adapter: source.scrape.adapter, fetchedAt: new Date().toISOString(), candidateCount: candidates.length, candidates };
}

function readArgs(args) {
  const result = { sourceId: '', out: path.join(root, 'data', 'scrape-inbox', 'latest.json') };
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--source') result.sourceId = args[++i] || '';
    else if (args[i] === '--out') result.out = path.resolve(args[++i] || result.out);
    else if (args[i] === '--help' || args[i] === '-h') result.help = true;
    else throw new Error(`Nieznany argument: ${args[i]}`);
  }
  return result;
}

export async function runScrape(args = process.argv.slice(2)) {
  const options = readArgs(args);
  if (options.help) {
    console.log('Użycie: node www32/scripts/scrape-feeds.mjs [--source ID] [--out PATH]');
    return 0;
  }
  const sources = JSON.parse(await readFile(path.join(root, 'data', 'sources.json'), 'utf8'));
  const selected = sources.filter((source) => source.scrape?.enabled && (!options.sourceId || source.id === options.sourceId));
  if (!selected.length) throw new Error(options.sourceId ? `Brak aktywnego adaptera scrape dla źródła: ${options.sourceId}` : 'Brak źródeł z włączonym adapterem scrape.');
  const hostLastRequest = new Map();
  const runs = [];
  for (const source of selected) {
    try {
      runs.push(await scrapeSource(source, hostLastRequest));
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
