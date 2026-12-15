import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const page = await readFile(new URL('../source-media-review.html', import.meta.url), 'utf8');
const queue = JSON.parse(await readFile(new URL('../data/source-event-media-review.json', import.meta.url), 'utf8'));
assert.match(page, /fetch\('\.\/data\/source-event-media-review\.json'\)/);
assert.match(page, /Uznaj za pasujące/);
assert.match(page, /Pobierz JSON/);
assert.match(page, /Sam wybór nie zmienia strony wydarzeń/);
assert.match(page, /sourceOrigin/);
assert.match(page, /localStorage/);
assert.equal(queue.reviewRequired, true);
assert.equal(queue.autoPublish, false);
const catalog = JSON.parse(await readFile(new URL('../data/events.json', import.meta.url), 'utf8'));
const byId = new Map(catalog.map(event => [event.id, event]));
for (const [id, record] of Object.entries(queue.events || {})) {
  const event = byId.get(id);
  assert.ok(event, `review candidates must refer to a catalog event: ${id}`);
  assert.equal(record.sourceUrl, event.sourceUrl, `review source URL must match catalog: ${id}`);
  const origin = new URL(record.sourceUrl).origin;
  for (const imageUrl of record.images || []) {
    const image = new URL(imageUrl);
    assert.equal(image.protocol, 'https:', `review image must use HTTPS: ${imageUrl}`);
    assert.equal(image.origin, origin, `review image must be same-origin: ${imageUrl}`);
  }
}
assert.ok(Object.keys(queue.events).length > 0, 'source page candidates must be reviewable');
const approved = JSON.parse(await readFile(new URL('../data/source-event-media.json', import.meta.url), 'utf8'));
for (const [id, record] of Object.entries(queue.events || {})) {
  const approvedImages = new Set(approved.events?.[id]?.images || []);
  for (const imageUrl of record.images || []) {
    assert.ok(!approvedImages.has(imageUrl), `already approved image must not reappear in review: ${imageUrl}`);
  }
}
const main = await readFile(new URL('../linki-do-wydarzen.html', import.meta.url), 'utf8');
assert.doesNotMatch(main, /source-event-media-review\.json/, 'unapproved candidates must never load in the public event gallery');
console.log('OK: review page offers local manual selection/export; public event listing does not load unapproved candidates.');
