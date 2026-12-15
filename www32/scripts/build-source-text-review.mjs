#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const safeHttps = value => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && url.href.length <= 2048 ? url.href : '';
  } catch { return ''; }
};
const BOILERPLATE_LINES = new Set([
  'Przejdź do treści', 'Strona główna', 'Wydarzenia', 'Kalendarz wydarzeń',
  'Menu', 'Szukaj', 'Udostępnij', 'Do pobrania',
]);
const RELATED_SECTION = /^(?:zobacz również|podobne wydarzenia|inne wydarzenia|polecane wydarzenia|wydarzenia powiązane|warto zobaczyć|rekomendowane):?$/i;
const cleanText = value => {
  const lines = String(value || '')
    .replace(/\r/g, '')
    .replace(/\n\s*Twój kod do umieszczenia na własnej stronie WWW:[\s\S]*$/i, '')
    .split('\n')
    .map(line => line.trimEnd());
  const related = lines.findIndex(line => RELATED_SECTION.test(line.trim()));
  if (related >= 0) lines.length = related;
  while (lines.length && /^Portal turystyczny Kociewie24\.eu\b/i.test(lines.at(-1).trim())) lines.pop();
  return lines
    .filter(line => !BOILERPLATE_LINES.has(line.trim()))
    .join('\n')
    .replace(/[\t ]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

export function buildTextReviewQueue(inbox, catalog, existing = {}) {
  const eventsById = new Map(catalog.map(event => [event.id, event]));
  const result = {
    generatedAt: inbox.generatedAt || new Date().toISOString(),
    reviewRequired: true,
    autoPublish: false,
    events: {},
  };
  for (const [eventId, oldRecord] of Object.entries(existing.events || {})) {
    const event = eventsById.get(eventId);
    const sourceUrl = safeHttps(event?.sourceUrl);
    const text = cleanText(oldRecord.text);
    if (event && sourceUrl && safeHttps(oldRecord.sourceUrl) === sourceUrl && text) {
      result.events[eventId] = { title: event.title, sourceUrl, updatedAt: oldRecord.updatedAt || result.generatedAt, text };
    }
  }
  for (const candidate of inbox.candidates || []) {
    if (!candidate.updateExistingEvent || candidate.detailError || !candidate.catalogEventId) continue;
    const event = eventsById.get(candidate.catalogEventId);
    if (!event?.sourceUrl || !candidate.description) continue;
    const sourceUrl = safeHttps(event.sourceUrl);
    if (!sourceUrl || safeHttps(candidate.sourceUrl) !== sourceUrl) continue;
    const text = cleanText(candidate.description);
    if (text.length < 80) continue;
    const previous = result.events[event.id];
    const unchanged = previous?.sourceUrl === sourceUrl && previous?.text === text;
    result.events[event.id] = {
      title: event.title,
      sourceUrl,
      // Keep the prior version timestamp when a refresh produced identical
      // text; only genuinely changed article bodies need a new moderation pass.
      updatedAt: unchanged ? previous.updatedAt : (inbox.generatedAt || new Date().toISOString()),
      text,
    };
  }
  return result;
}

async function main(args) {
  const arg = name => { const index = args.indexOf(name); return index < 0 ? '' : args[index + 1] || ''; };
  const inboxPath = arg('--inbox');
  const outPath = arg('--out') || path.join(root, 'data', 'source-event-text-review.json');
  const fresh = args.includes('--fresh');
  if (!inboxPath) throw new Error('Użycie: node build-source-text-review.mjs --inbox latest.json [--out file.json]');
  const [inbox, catalog] = await Promise.all([
    readFile(path.resolve(inboxPath), 'utf8').then(JSON.parse),
    readFile(path.join(root, 'data', 'events.json'), 'utf8').then(JSON.parse),
  ]);
  let existing = {};
  if (!fresh) {
    try { existing = JSON.parse(await readFile(path.resolve(outPath), 'utf8')); } catch { /* first review batch */ }
  }
  const output = buildTextReviewQueue(inbox, catalog, existing);
  await writeFile(path.resolve(outPath), `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(`Zapisano rozwinięte teksty źródłowe do ręcznej weryfikacji dla ${Object.keys(output.events).length} wydarzeń.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
}
