import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildTextReviewQueue } from './build-source-text-review.mjs';

const catalog = JSON.parse(await readFile(new URL('../data/events.json', import.meta.url), 'utf8'));
const event = catalog.find(item => item.id === 'kayah-i-harcerska-orkiestra-deta-ckis-tczew-2027');
const inbox = { generatedAt: '2026-12-13T12:00:00.000Z', candidates: [
  { catalogEventId: event.id, updateExistingEvent: true, sourceUrl: event.sourceUrl, description: `\n${'Pełny rozwinięty opis całego artykułu wydarzenia. '.repeat(400)}\n\nTwój kod do umieszczenia na własnej stronie WWW:\n<iframe>nie część opisu</iframe>` },
  { catalogEventId: event.id, updateExistingEvent: true, sourceUrl: 'https://kociewie24.eu/wrong/', description: 'Niepasujący źródłowy tekst. '.repeat(20) },
  { catalogEventId: event.id, updateExistingEvent: true, sourceUrl: event.sourceUrl, detailError: 'blocked', description: 'Błąd. '.repeat(50) },
] };
const old = { events: { [event.id]: { sourceUrl: event.sourceUrl, text: 'Poprzedni tekst źródłowy.' } } };
const queue = buildTextReviewQueue(inbox, catalog, old);
assert.equal(queue.reviewRequired, true);
assert.equal(queue.autoPublish, false);
assert.equal(queue.events[event.id].sourceUrl, event.sourceUrl);
assert.ok(queue.events[event.id].text.length > 12000, 'the full source article is not clipped at 12000 characters');
assert.ok(queue.events[event.id].text.startsWith('Pełny rozwinięty'));
assert.doesNotMatch(queue.events[event.id].text, /Twój kod|iframe/);
assert.equal(Object.keys(queue.events).length, 1);
const stableText = 'Niezmieniony pełny tekst artykułu. '.repeat(10);
const stable = buildTextReviewQueue(
  { generatedAt: '2026-12-15T12:00:00.000Z', candidates: [{
    catalogEventId: event.id, updateExistingEvent: true, sourceUrl: event.sourceUrl,
    description: stableText,
  }] },
  catalog,
  { events: { [event.id]: { sourceUrl: event.sourceUrl, updatedAt: '2026-12-13T12:00:00.000Z', text: stableText } } },
);
assert.equal(stable.events[event.id].updatedAt, '2026-12-13T12:00:00.000Z', 'unchanged text keeps its prior version timestamp');
const review = JSON.parse(await readFile(new URL('../data/source-event-text-review.json', import.meta.url), 'utf8'));
assert.equal(review.reviewRequired, true);
assert.equal(review.autoPublish, false);
const approved = JSON.parse(await readFile(new URL('../data/source-event-text.json', import.meta.url), 'utf8'));
assert.ok(Object.keys(approved.events).length > 0, 'manually approved source text is kept in the public approval file');
for (const [eventId, record] of Object.entries(approved.events)) {
  const catalogEvent = catalog.find(item => item.id === eventId);
  assert.ok(catalogEvent, `approved text references an existing event: ${eventId}`);
  assert.equal(record.sourceUrl, catalogEvent.sourceUrl, `approved text must match the exact source URL: ${eventId}`);
  assert.ok(typeof record.text === 'string' && record.text.trim(), `approved text must be non-empty: ${eventId}`);
}
const dataModule = await readFile(new URL('../js/core/data.js', import.meta.url), 'utf8');
assert.match(dataModule, /fetchJSON\('source-event-text\.json'\)/);
assert.match(dataModule, /fetchJSON\('source-event-media\.json'\)/);
assert.match(dataModule, /approvedText\?\.sourceUrl === event\.sourceUrl/);
assert.match(dataModule, /approvedMedia\?\.sourceUrl === event\.sourceUrl/);
const detailView = await readFile(new URL('../js/views/detail.js', import.meta.url), 'utf8');
assert.match(detailView, /event\.sourceArticleText/);
assert.match(detailView, /event\.sourceArticleImages/);
assert.match(detailView, /if \(!unique\.length\) return ''/);
const reviewPage = await readFile(new URL('../source-text-review.html', import.meta.url), 'utf8');
assert.match(reviewPage, /Zatwierdzam poniższy, poprawiony tekst/);
assert.match(reviewPage, /Pobierz JSON/);
assert.match(reviewPage, /localStorage/);
const currentEditSource = reviewPage.match(/function currentEdit\(id,record\)\{[\s\S]*?\n  \}\n  function count/)?.[0].replace(/\n  function count$/, '');
assert.ok(currentEditSource, 'review page has version-aware local decision handling');
const makeCurrentEdit = new Function('edits', `${currentEditSource}; return currentEdit;`);
const decisions = makeCurrentEdit({
  stale: { sourceUrl: 'https://example.test/event', text: 'Stara wersja', selected: true },
  unchanged: { sourceUrl: 'https://example.test/event', text: 'Ta sama wersja', selected: true },
  oldVersion: { sourceUrl: 'https://example.test/event', updatedAt: 'old', text: 'Ta sama wersja', selected: true },
  draft: { sourceUrl: 'https://example.test/event', text: 'Robocza poprawka', selected: false },
});
assert.deepEqual(decisions('stale', { sourceUrl: 'https://example.test/event', updatedAt: 'new', text: 'Nowa wersja' }), { edit: {}, stale: true }, 'old approval cannot be exported as approval of changed text');
assert.equal(decisions('unchanged', { sourceUrl: 'https://example.test/event', updatedAt: 'new', text: 'Ta sama wersja' }).edit.selected, true, 'legacy local approval remains valid when text is unchanged');
assert.equal(decisions('oldVersion', { sourceUrl: 'https://example.test/event', updatedAt: 'new', text: 'Ta sama wersja' }).stale, true, 'version mismatch invalidates approval');
assert.equal(decisions('draft', { sourceUrl: 'https://example.test/event', updatedAt: 'new', text: 'Nowa wersja' }).edit.text, 'Robocza poprawka', 'unsubmitted local draft is not silently discarded');
console.log('OK: expanded source text enters an exact-source manual review queue and is not published without approval.');
