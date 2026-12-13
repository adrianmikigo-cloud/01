import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const page = await readFile(new URL('../linki-do-wydarzen.html', import.meta.url), 'utf8');
const events = JSON.parse(await readFile(new URL('../data/events.json', import.meta.url), 'utf8'));
assert.equal(events.length, 76, 'the page should cover the complete catalog');
assert.match(page, /fetch\('\.\/data\/events\.json'\)/, 'the page loads the catalog relative to its Pages path');
assert.match(page, /fetch\('\.\/data\/source-event-media\.json'\)/, 'the page loads source image links relative to its Pages path');
assert.match(page, /fetch\('\.\/data\/source-event-text\.json'\)/, 'the page loads approved source text relative to its Pages path');
assert.match(page, /Rozwinięte informacje ze źródła/);
assert.doesNotMatch(page, /source-event-text-review\.json/, 'public listing must not load unapproved source text');
assert.match(page, /Zdjęcia i plakaty ze strony źródłowej/);
assert.match(page, /sourceMedia\[event\.id\]/);
assert.match(page, /\.slice\(0,12\)/, 'the public card can show every manually approved image, up to the schema limit');
assert.match(page, /sourceImages\.length\s*\?\s*\[\]/, 'approved event images suppress stale generic city-gallery assets');
assert.match(page, /allowedImageOrigins\.has\(image\.origin\)/, 'explicitly approved image CDN origins are accepted while unlisted hosts are rejected');
assert.ok(page.indexOf('const sourceImages=') < page.indexOf('const media = sourceImages.length'), 'approved image list is initialized before selecting gallery assets');
assert.match(page, /event\.shortDescription/);
assert.match(page, /event\.description/);
assert.match(page, /event\.gallery/);
assert.match(page, /event\.image/);
assert.match(page, /event\.sourceUrl/);
assert.match(page, /event\.ticketUrl/);
assert.match(page, /loading="lazy"/, 'event images should load lazily');

for (const event of events) {
  assert.ok(event.title && event.sourceUrl, `missing title/source link: ${event.id}`);
  assert.ok(event.image, `missing lead media: ${event.id}`);
  for (const media of [event.image, ...(event.gallery || [])]) {
    const asset = media.jpg || media.webp || media.avif;
    assert.ok(asset, `media entry has no usable image: ${event.id}`);
  }
}
console.log(`OK: event details page covers ${events.length} events with descriptions, source/ticket links and gallery media.`);
