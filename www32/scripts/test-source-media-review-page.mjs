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
assert.ok(queue.events['kiszewski-jarmark-bozonarodzeniowy-2026']?.images?.length >= 2, 'Kiszewski source page candidates must be reviewable');
const main = await readFile(new URL('../linki-do-wydarzen.html', import.meta.url), 'utf8');
assert.doesNotMatch(main, /source-event-media-review\.json/, 'unapproved candidates must never load in the public event gallery');
console.log('OK: review page offers local manual selection/export; public event listing does not load unapproved candidates.');
