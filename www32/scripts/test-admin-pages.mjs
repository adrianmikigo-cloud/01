import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parseHTML } from 'linkedom';

const { document, window } = parseHTML('<!doctype html><html><head></head><body></body></html>');
globalThis.document = document;
globalThis.window = window;
globalThis.location = {
  hostname: 'adrianmikigo-cloud.github.io',
  origin: 'https://adrianmikigo-cloud.github.io',
  pathname: '/01/index.html',
};
window.__KOCIEWIE_ROOT__ = '';
globalThis.localStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const originalFetch = globalThis.fetch;
globalThis.fetch = async (resource) => {
  const filename = String(resource).split('/').at(-1);
  const body = await readFile(new URL(`../data/${filename}`, import.meta.url), 'utf8');
  return new Response(body, { status: 200, headers: { 'content-type': 'application/json' } });
};

try {
  const { loadData, allEvents } = await import('../js/core/data.js');
  const { eventCard } = await import('../js/components/cards.js');
  const { render } = await import('../js/views/admin.js');
  await loadData();
  const eventWithSourceMedia = allEvents().find(event => event.id === 'kayah-i-harcerska-orkiestra-deta-ckis-tczew-2027');
  assert.ok(eventWithSourceMedia?.sourceArticleImages?.length, 'approved source images load onto event detail data');
  assert.equal(eventWithSourceMedia.image.jpg, eventWithSourceMedia.sourceArticleImages[0], 'approved event image replaces a generic catalog cover');
  assert.deepEqual(eventWithSourceMedia.gallery.map(item => item.jpg), eventWithSourceMedia.sourceArticleImages, 'approved source images replace stale generic gallery images');
  const fleak = allEvents().find(event => event.id === 'fleak-futrzak-i-ja-poranek-filmowy-tczew-2027');
  assert.equal(fleak.image.jpg, fleak.sourceArticleImages[0], 'Fleak uses its approved event poster instead of the Tczew bridge cover');
  const fleakCard = eventCard(fleak);
  assert.ok(fleakCard.includes(fleak.sourceArticleImages[0]), 'event thumbnails render the approved source image');
  assert.doesNotMatch(fleakCard, /tczew-most-kociewie\.jpg/, 'event thumbnails never show the unrelated Tczew bridge');
  const czarnaWoda = allEvents().find(event => event.id === 'koncert-swiateczny-w-czarnej-wodzie-2026');
  assert.ok(czarnaWoda.sourceArticleImages.includes('https://cms-v2-files.idcom-jst.pl/sites/160/wydarzenia/9850/files/koncert_2.png'), 'officially linked event attachment is loaded from its explicitly approved CDN origin');
  assert.ok(eventCard(czarnaWoda).includes('https://cms-v2-files.idcom-jst.pl/sites/160/wydarzenia/9850/files/koncert_2.png'), 'event card uses the working official attachment link');
  const staticEventPage = await readFile(new URL('../wydarzenia/koncert-swiateczny-w-czarnej-wodzie-2026.html', import.meta.url), 'utf8');
  assert.ok(staticEventPage.includes('og:image\" content=\"https://cms-v2-files.idcom-jst.pl/sites/160/wydarzenia/9850/files/koncert_2.png'), 'static Pages metadata points to the verified event photo');
  const unapprovedEvent = allEvents().find(event => !event.sourceArticleImages?.length);
  if (unapprovedEvent) {
    assert.ok(!eventCard(unapprovedEvent).includes(unapprovedEvent.image.jpg), 'unapproved generic images are omitted from event thumbnails');
  }
  const root = document.createElement('main');
  render(root, { path: 'moderacja' });

  assert.match(root.textContent, /Weryfikacja kandydatów/);
  assert.ok(root.querySelector('[data-scrape-file]'));
  assert.ok(root.querySelector('[data-scrape-drop]'));
  assert.equal(root.querySelector('[data-scrape-run-form]'), null, 'Pages shows GitHub Actions guidance instead of the local-server form');
  console.log('OK: moderation view renders on GitHub Pages without a local scraper form.');
} finally {
  globalThis.fetch = originalFetch;
}
