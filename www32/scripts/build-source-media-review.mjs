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

export function buildReviewQueue(inbox, catalog, approved = {}, existing = {}) {
  const eventsById = new Map(catalog.map(event => [event.id, event]));
  const result = {
    generatedAt: inbox.generatedAt || new Date().toISOString(),
    reviewRequired: true,
    autoPublish: false,
    events: {},
  };
  const approvedFor = (event, sourceUrl) => new Set((approved.events?.[event.id]?.sourceUrl === sourceUrl
    ? approved.events[event.id].images || [] : []).map(safeHttps));
  const pendingImages = (urls, origin, approvedSet) => [...new Set((urls || []).map(safeHttps)
    .filter(url => url && new URL(url).origin === origin && !approvedSet.has(url)))];

  // Keep pending candidates from earlier runs, but drop removed catalog records,
  // mismatched source URLs, and anything that has since been approved.
  for (const [eventId, previous] of Object.entries(existing.events || {})) {
    const event = eventsById.get(eventId);
    const expectedSource = safeHttps(event?.sourceUrl);
    if (!event || !expectedSource || safeHttps(previous.sourceUrl) !== expectedSource) continue;
    const approvedSet = approvedFor(event, expectedSource);
    const images = pendingImages(previous.images, new URL(expectedSource).origin, approvedSet);
    if (images.length) result.events[eventId] = {
      title: event.title, sourceUrl: expectedSource, updatedAt: previous.updatedAt || result.generatedAt,
      reviewRequired: true, images,
    };
  }

  for (const candidate of inbox.candidates || []) {
    if (!candidate.updateExistingEvent || candidate.detailError || !candidate.catalogEventId) continue;
    const event = eventsById.get(candidate.catalogEventId);
    if (!event || !event.sourceUrl) continue;
    const expectedSource = safeHttps(event.sourceUrl);
    if (!expectedSource || safeHttps(candidate.sourceUrl) !== expectedSource) continue;
    const approvedSet = approvedFor(event, expectedSource);
    const origin = new URL(expectedSource).origin;
    const previousImages = result.events[event.id]?.images || [];
    const images = pendingImages([...previousImages, ...(candidate.images || [])], origin, approvedSet);
    if (!images.length) continue;
    result.events[event.id] = {
      title: event.title,
      sourceUrl: expectedSource,
      updatedAt: inbox.generatedAt || new Date().toISOString(),
      reviewRequired: true,
      images,
    };
  }
  return result;
}

async function main(args) {
  const arg = name => {
    const index = args.indexOf(name);
    return index < 0 ? '' : args[index + 1] || '';
  };
  const inboxPath = arg('--inbox');
  const outPath = arg('--out') || path.join(root, 'data', 'source-event-media-review.json');
  const fresh = args.includes('--fresh');
  if (!inboxPath) throw new Error('Użycie: node build-source-media-review.mjs --inbox latest.json [--out file.json]');
  const [inbox, catalog, approved] = await Promise.all([
    readFile(path.resolve(inboxPath), 'utf8').then(JSON.parse),
    readFile(path.join(root, 'data', 'events.json'), 'utf8').then(JSON.parse),
    readFile(path.join(root, 'data', 'source-event-media.json'), 'utf8').then(JSON.parse),
  ]);
  let existing = {};
  if (!fresh) {
    try { existing = JSON.parse(await readFile(path.resolve(outPath), 'utf8')); } catch { /* first review batch */ }
  }
  const output = buildReviewQueue(inbox, catalog, approved, existing);
  await writeFile(path.resolve(outPath), `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(`Zapisano kandydatów do ręcznej weryfikacji dla ${Object.keys(output.events).length} wydarzeń.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
}
