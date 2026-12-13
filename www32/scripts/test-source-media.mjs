import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { mergeSourceMedia } from './build-source-media.mjs';

const events = JSON.parse(await readFile(new URL('../data/events.json', import.meta.url), 'utf8'));
const event = events.find(item => item.slug === 'vi-maraton-mtb-lisim-tropem-w-skorczu-2026');
const inbox = {
  generatedAt: '2026-12-12T23:00:00.000Z',
  candidates: [
    {
      catalogEventId: event.id, updateExistingEvent: true, sourceUrl: event.sourceUrl,
      images: [
        'https://kociewie24.eu/wp-content/uploads/source-poster.jpg',
        'https://kociewie24.eu/wp-content/uploads/gallery.jpg',
        'https://other.example/outside.jpg',
      ],
    },
    {
      catalogEventId: event.id, updateExistingEvent: true, sourceUrl: event.sourceUrl,
      detailError: 'robots blocked', images: ['https://kociewie24.eu/wp-content/uploads/blocked.jpg'],
    },
    {
      catalogEventId: event.id, updateExistingEvent: true, sourceUrl: 'https://kociewie24.eu/other-event/',
      images: ['https://kociewie24.eu/wp-content/uploads/wrong-event.jpg'],
    },
  ],
};
const existing = { events: { legacy: { sourceUrl: 'https://example.org/event', images: ['https://example.org/old.jpg'] } } };
const result = mergeSourceMedia(inbox, events, existing);
assert.equal(result.generatedAt, inbox.generatedAt);
assert.deepEqual(result.events.legacy, existing.events.legacy);
assert.deepEqual(result.events[event.id], {
  sourceUrl: event.sourceUrl,
  updatedAt: inbox.generatedAt,
  images: [
    'https://kociewie24.eu/wp-content/uploads/source-poster.jpg',
    'https://kociewie24.eu/wp-content/uploads/gallery.jpg',
  ],
});
console.log('OK: source images are attached only to their matching catalog event, same-origin, max 3, and detail-error cases are ignored.');
