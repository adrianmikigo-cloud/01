import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const events = JSON.parse(await readFile(new URL('../data/events.json', import.meta.url), 'utf8'));
const media = JSON.parse(await readFile(new URL('../data/source-event-media.json', import.meta.url), 'utf8'));
const catalog = new Map(events.map(event => [event.id, event]));
for (const [eventId, record] of Object.entries(media.events || {})) {
  const event = catalog.get(eventId);
  assert.ok(event, `source media must reference an existing event: ${eventId}`);
  assert.equal(record.sourceUrl, event.sourceUrl, `source URL must exactly match catalog for ${eventId}`);
  assert.ok(Array.isArray(record.images) && record.images.length > 0 && record.images.length <= 12, `1–12 manually checked images required for ${eventId}`);
  const source = new URL(event.sourceUrl);
  for (const imageUrl of record.images) {
    const image = new URL(imageUrl);
    assert.equal(image.protocol, 'https:', `source images must use HTTPS: ${imageUrl}`);
    assert.equal(image.origin, source.origin, `source images must be same-origin: ${imageUrl}`);
  }
}
assert.ok(Object.keys(media.events || {}).length > 0, 'at least one manually reviewed source image is included');
assert.ok(media.events['kayah-i-harcerska-orkiestra-deta-ckis-tczew-2027']?.images?.includes('https://kociewie24.eu/wp-content/uploads/2026/11/270108-koncert-noworoczny-kayah-tczew.jpg'), 'Kayah event poster verified on its original event page must be included');
console.log(`OK: ${Object.keys(media.events).length} curated source-media record(s), exact catalog source URL, HTTPS, same-origin, max 12 images.`);
