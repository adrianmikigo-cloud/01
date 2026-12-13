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
  const { render } = await import('../js/views/admin.js');
  await loadData();
  const eventWithSourceMedia = allEvents().find(event => event.id === 'kayah-i-harcerska-orkiestra-deta-ckis-tczew-2027');
  assert.ok(eventWithSourceMedia?.sourceArticleImages?.length, 'approved source images load onto event detail data');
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
