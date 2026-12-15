import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildReviewQueue } from './build-source-media-review.mjs';

const catalog = JSON.parse(await readFile(new URL('../data/events.json', import.meta.url), 'utf8'));
const event = catalog.find(item => item.id === 'kayah-i-harcerska-orkiestra-deta-ckis-tczew-2027');
const oldReview = { events: { [event.id]: {
  sourceUrl: event.sourceUrl, images: ['https://kociewie24.eu/wp-content/uploads/2020/old.jpg'],
} } };
const approved = { events: { [event.id]: {
  sourceUrl: event.sourceUrl, images: ['https://kociewie24.eu/wp-content/uploads/2024/approved.jpg'],
} } };
const inbox = { generatedAt: '2026-12-13T10:00:00.000Z', candidates: [
  { catalogEventId: event.id, updateExistingEvent: true, sourceUrl: event.sourceUrl, images: [
    'https://kociewie24.eu/wp-content/uploads/2024/approved.jpg',
    'https://kociewie24.eu/wp-content/uploads/2026/current-poster.jpg',
    'https://kociewie24.eu/wp-content/uploads/2021/sidebar-photo.jpg',
    'http://kociewie24.eu/insecure.jpg',
    'https://other.example/foreign.jpg',
  ] },
  { catalogEventId: event.id, updateExistingEvent: true, sourceUrl: 'https://kociewie24.eu/wrong/', images: ['https://kociewie24.eu/wrong.jpg'] },
  { catalogEventId: event.id, updateExistingEvent: true, sourceUrl: event.sourceUrl, detailError: 'blocked', images: ['https://kociewie24.eu/error.jpg'] },
] };
const result = buildReviewQueue(inbox, catalog, approved, oldReview);
assert.equal(result.reviewRequired, true);
assert.equal(result.autoPublish, false);
assert.deepEqual(result.events[event.id].images, [
  'https://kociewie24.eu/wp-content/uploads/2020/old.jpg',
  'https://kociewie24.eu/wp-content/uploads/2026/current-poster.jpg',
  'https://kociewie24.eu/wp-content/uploads/2021/sidebar-photo.jpg',
]);
assert.equal(Object.keys(result.events).length, 1);
console.log('OK: review queue retains all same-origin HTTPS candidates, subtracts approved images and rejects source mismatches/errors without publishing.');
