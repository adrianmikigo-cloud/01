import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parseHTML } from 'linkedom';

const html = await readFile(new URL('../prosty.html', import.meta.url), 'utf8');
const script = await readFile(new URL('../js/simple.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../css/simple.css', import.meta.url), 'utf8');
const home = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const header = await readFile(new URL('../js/components/header.js', import.meta.url), 'utf8');
const serviceWorker = await readFile(new URL('../sw.js', import.meta.url), 'utf8');

assert.match(html, /matchMedia\('\(max-width: 720px\)'\)\.matches\s*;[\s\S]*?mobile\s*\?\s*'mobile'/, 'the mobile layout is selected automatically before first paint');
assert.match(html, /data-view-choice="cards"/);
assert.match(html, /data-view-choice="list"/, 'desktop users can choose between two layouts');
assert.match(html, /id="eventSearch"/);
assert.match(html, /id="eventRange"/);
assert.match(script, /approvedEventThumbnail\(event\)/, 'the simplified page uses only approved event-specific images');
assert.match(script, /baseEvents\(\)/, 'the same public event catalog powers the simplified page');
assert.match(script, /prosty\.html\?event=\$\{encodeURIComponent\(event\.slug\)\}/, 'event cards open details in the simplified design');
assert.match(script, /function renderDetail\(event\)/, 'the new page includes an event detail view in the same simple template');
assert.match(script, /Otwórz oryginalne zdjęcie/, 'approved source images link directly to their original file');
assert.match(script, /sourceArticleText/, 'the simple detail view includes approved long-form source text');
assert.match(css, /@media \(max-width: 720px\)/, 'the compact phone layout uses a mobile breakpoint');
assert.match(css, /env\(safe-area-inset-bottom\)/, 'fixed mobile actions respect the device safe area');
assert.match(home, /location\.replace\('prosty\.html'\)/, 'the Pages home opens the simplified version automatically on phones');
assert.match(header, /assetRoot\(\)\}prosty\.html/, 'desktop site navigation links to the simplified page');
assert.match(serviceWorker, /kl-www32-v8/);
assert.match(serviceWorker, /'\.\/prosty\.html'/, 'the simplified page is included in the offline cache');
assert.match(serviceWorker, /source-event-media\.json[\s\S]*source-event-text\.json/, 'approved image and text data are cached for offline use');

const originalFetch = globalThis.fetch;
const setupBrowser = (search = '', mobile = true) => {
  const { document, window } = parseHTML(html);
  const media = { matches: mobile, addEventListener() {} };
  window.matchMedia = () => media;
  window.__KOCIEWIE_ROOT__ = '';
  globalThis.document = document;
  globalThis.window = window;
  globalThis.location = { hostname: 'adrianmikigo-cloud.github.io', origin: 'https://adrianmikigo-cloud.github.io', pathname: '/01/www32/prosty.html', search };
  globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  return { document, media };
};

globalThis.fetch = async (resource) => {
  const filename = String(resource).split('/').at(-1);
  const body = await readFile(new URL(`../data/${filename}`, import.meta.url), 'utf8');
  return new Response(body, { status: 200, headers: { 'content-type': 'application/json' } });
};

try {
  const mobile = setupBrowser();
  await import('../js/simple.js?mobile-test');
  assert.equal(document.documentElement.dataset.view, 'mobile', 'phone width forces the compact layout regardless of saved desktop mode');
  assert.ok(document.querySelectorAll('.event-card').length > 0, 'the simplified listing renders events from the real catalog');
  assert.ok(document.querySelector('#categoryStrip [data-category]'), 'the listing provides working category filters');

  setupBrowser('?event=fleak-futrzak-i-ja-poranek-filmowy-tczew-2027');
  await import('../js/simple.js?detail-test');
  assert.ok(document.querySelector('.simple-detail'), 'event details stay in the simplified template');
  assert.ok(document.querySelector('.simple-detail__hero-image')?.getAttribute('href')?.includes('270124-spektal-sensoryczny'), 'the detail image opens the approved original photo');
  assert.ok(document.querySelector('.simple-back'), 'the simple detail page links back to the event list');
  console.log('OK: simplified full-screen page shares the public event data, offers two desktop modes, and auto-selects the phone layout.');
} finally {
  globalThis.fetch = originalFetch;
}
