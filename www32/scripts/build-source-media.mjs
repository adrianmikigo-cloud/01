#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cleanUrl = value => {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.href.length > 2048) return null;
    url.hash = '';
    return url.href;
  } catch { return null; }
};

export function mergeSourceMedia(inbox, events, current = {}) {
  const catalog = new Map(events.map(event => [event.id, event]));
  const output = { generatedAt: inbox.generatedAt || new Date().toISOString(), events: { ...(current.events || {}) } };
  for (const candidate of inbox.candidates || []) {
    if (!candidate.updateExistingEvent || candidate.detailError || !candidate.catalogEventId) continue;
    const event = catalog.get(candidate.catalogEventId);
    if (!event) continue;
    const expectedSource = cleanUrl(event.sourceUrl);
    const candidateSource = cleanUrl(candidate.sourceUrl);
    if (!expectedSource || candidateSource !== expectedSource) continue;
    const sourceOrigin = new URL(expectedSource).origin;
    const images = [...new Set((candidate.images || []).map(cleanUrl).filter(Boolean))]
      .filter(image => new URL(image).origin === sourceOrigin)
      .slice(0, 3);
    if (!images.length) continue;
    output.events[event.id] = {
      sourceUrl: expectedSource,
      updatedAt: inbox.generatedAt || new Date().toISOString(),
      images,
    };
  }
  return output;
}

async function main(args) {
  const inboxIndex = args.indexOf('--inbox');
  const outIndex = args.indexOf('--out');
  const inboxPath = inboxIndex >= 0 ? args[inboxIndex + 1] : '';
  const outPath = outIndex >= 0 ? args[outIndex + 1] : path.join(root, 'data', 'source-event-media.json');
  if (!inboxPath || !outPath) throw new Error('Użycie: node build-source-media.mjs --inbox latest.json [--out file.json]');
  const [inbox, events] = await Promise.all([
    readFile(path.resolve(inboxPath), 'utf8').then(JSON.parse),
    readFile(path.join(root, 'data', 'events.json'), 'utf8').then(JSON.parse),
  ]);
  let current = {};
  try { current = JSON.parse(await readFile(path.resolve(outPath), 'utf8')); } catch { /* first approved source-image batch */ }
  const result = mergeSourceMedia(inbox, events, current);
  await writeFile(path.resolve(outPath), `${JSON.stringify(result, null, 2)}\n`, 'utf8');
  console.log(`Zapisano grafiki źródłowe dla ${Object.keys(result.events).length} wydarzeń: ${path.resolve(outPath)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
}
