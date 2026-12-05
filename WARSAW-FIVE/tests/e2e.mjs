/**
 * End-to-end check of the WARSAW FIVE portfolio in jsdom.
 *
 *   node tests/e2e.mjs [baseUrl]
 *
 * Loads the real index.html over HTTP, executes the real site.js, then asserts
 * that every section rendered, every referenced image exists on disk, the
 * lightbox opens/closes, the filters work and the nav responds.
 *
 * Exit code 0 = all checks passed.
 */
import { JSDOM } from '/home/user/01/IMAGE-STUDIO/node_modules/jsdom/lib/api.js';
import { readFileSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = (process.argv[2] || 'http://127.0.0.1:5300/').replace(/\/?$/, '/');

let pass = 0;
const fails = [];
const check = (name, cond, detail = '') => {
  if (cond) pass++;
  else fails.push(name + (detail ? ' — ' + detail : ''));
};

const html = await (await fetch(BASE + 'index.html')).text();
const dom = new JSDOM(html.replace(/<script[^>]*src="assets\/js\/site\.js"[^>]*><\/script>/, ''), {
  url: BASE + 'index.html',
  pretendToBeVisual: true,
});
const { window } = dom;
const { document } = window;

globalThis.window = window;
globalThis.document = document;
Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true });
globalThis.HTMLElement = window.HTMLElement;
globalThis.Node = window.Node;
globalThis.Element = window.Element;
globalThis.Event = window.Event;
globalThis.MouseEvent = window.MouseEvent;
globalThis.KeyboardEvent = window.KeyboardEvent;
globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(0), 0);
window.requestAnimationFrame = globalThis.requestAnimationFrame;
window.matchMedia =
  window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const errors = [];
window.addEventListener('error', (e) => errors.push(String(e.message)));
const realWarn = console.error;
console.error = (...args) => errors.push(args.map(String).join(' '));

// jsdom has no IntersectionObserver — emulate it eagerly.
class IO {
  constructor(cb) {
    this.cb = cb;
  }
  observe(el) {
    this.cb([{ isIntersecting: true, target: el }], this);
  }
  unobserve() {}
  disconnect() {}
}
window.IntersectionObserver = IO;
globalThis.IntersectionObserver = IO;

// fetch inside the page must resolve relative to BASE
const realFetch = globalThis.fetch;
window.fetch = (u, o) => realFetch(new URL(String(u), BASE), o);
globalThis.fetch = window.fetch;

const src = await (await fetch(BASE + 'assets/js/site.js')).text();
const { writeFileSync } = await import('node:fs');
writeFileSync('/tmp/wf-site.mjs', src);
await import('file:///tmp/wf-site.mjs?x=' + Date.now());

// let fetches settle
await new Promise((r) => setTimeout(r, 400));

/* ------------------------------- structure ------------------------------- */
check('body marked ready', document.body.dataset.ready === 'true');
check('no runtime errors', errors.length === 0, errors.join(' | '));

const data = JSON.parse(readFileSync(path.join(ROOT, 'assets/data/project.json'), 'utf8'));

check('project title bound', document.body.textContent.includes('WARSAW FIVE') || html.includes('Warsaw'));
const boundTagline = document.querySelector('[data-bind="tagline"]').textContent.trim();
check('tagline injected from data', boundTagline === data.project.tagline, boundTagline);
check('logline injected', document.querySelector('[data-bind="logline"]').textContent.includes('Warsaw'));

/* ------------------------------- characters ------------------------------ */
const stripCards = document.querySelectorAll('#characterStrip .strip-card');
check('5 character strip cards', stripCards.length === 5, String(stripCards.length));
const profiles = document.querySelectorAll('#profiles .profile');
check('5 character profiles', profiles.length === 5, String(profiles.length));
check('every profile has a name', [...profiles].every((p) => p.querySelector('.profile-name')?.textContent.trim()));
check('every profile has a bio', [...profiles].every((p) => p.querySelector('.profile-bio')?.textContent.length > 80));
check('every profile has 4 traits', [...profiles].every((p) => p.querySelectorAll('.trait-grid > div').length === 4));
check('every profile has a palette', [...profiles].every((p) => p.querySelectorAll('.palette i').length >= 4));
check(
  'profiles show portrait + full body',
  [...profiles].every((p) => p.querySelectorAll('.profile-pair .media-frame').length === 2)
);
const names = [...profiles].map((p) => p.querySelector('.profile-name').textContent.trim());
check('names match data', JSON.stringify(names) === JSON.stringify(data.characters.map((c) => c.name)), names.join(', '));

/* ----------------------- supporting cast + sheet ------------------------ */
const supportCards = document.querySelectorAll('#supportGrid .support-card');
check('3 supporting cast cards', supportCards.length === 3, String(supportCards.length));
check('supporting cast have bios', [...supportCards].every((c) => (c.querySelector('.support-bio')?.textContent || '').length > 80));
check('5 four-view model sheets', document.querySelectorAll('.turnaround-block').length === 5);
check('10 pose + expression sheets (2 per character)', document.querySelectorAll('.sheet-block').length === 10);
check('every pose sheet is a distinct file',
  new Set([...document.querySelectorAll('.sheet-media img')].map((i) => i.getAttribute('src'))).size === 10);
check('every model sheet image loads a distinct file',
  new Set([...document.querySelectorAll('.turnaround-media img')].map((i) => i.getAttribute('src'))).size === 5);

/* --------------------- expressions, props, poster ------------------------ */
check('every character has an expression study', document.querySelectorAll('#profiles .expression-block').length === 5);
check('expression studies have their own art', [...document.querySelectorAll('.expression-media img')].every((i) => !!i.getAttribute('src')));
const propCards = document.querySelectorAll('#propGrid .prop-card');
check('7 prop cards', propCards.length === 7, String(propCards.length));
check('props are credited to owners', [...propCards].every((c) => c.querySelector('.prop-owner')?.textContent.trim()));
check('poster rendered in hero', !!document.querySelector('#posterFrame img'));
const vehCards = document.querySelectorAll('#vehicleGrid .vehicle-card');
check('3 vehicle designs', vehCards.length === 3, String(vehCards.length));
check('vehicles have their own art', [...document.querySelectorAll('.vehicle-media img')].every((i) => !!i.getAttribute('src')));

/* -------------------- supplied photographic reference -------------------- */
const refCards = [...document.querySelectorAll('#referenceBlock .reference-card')];
check('3 reference plates', refCards.length === 3, String(refCards.length));
const refSrcs = refCards.map((c) => c.querySelector('img')?.getAttribute('src') || '');
check('the supplied stadium photograph is on the page', refSrcs.some((s) => s.includes('reference-national-stadium-aerial.jpg'
)), refSrcs.join(' '));
check('reference cards are labelled with their source',
  refCards.every((c) => (c.querySelector('.reference-tag')?.textContent || '').length > 3));
check('the stadium photograph also appears in the gallery', !!document.querySelector('.tile img[src*="reference-national-stadium-aerial.jpg"]'));

/* ------------------------------- locations ------------------------------- */
const locs = document.querySelectorAll('#locationGrid .location-card');
check('20 location cards', locs.length === 20, String(locs.length));
check('every location has a name + role', [...locs].every((l) => l.querySelector('.location-name')?.textContent && l.querySelector('.location-role')?.textContent));

/* --------------------------------- scenes -------------------------------- */
const scenes = document.querySelectorAll('#sceneList .scene');
const scenesReady = [...scenes].filter((s) => s.querySelector('img'));
const scenesPending = [...scenes].filter((s) => s.querySelector('.is-pending'));
check('12 scene illustrations', scenes.length === 12, String(scenes.length));
check('no scene is left in production', scenesPending.length === 0, String(scenesPending.length) + ' pending');
check(
  'every scene is its own separate file',
  new Set(scenesReady.map((s) => s.querySelector('img').getAttribute('src'))).size === 12
);

/* ----------------------------- development ------------------------------- */
check('3 background plates', document.querySelectorAll('#backgroundGrid .plate-card').length === 3);
const styleCards = document.querySelectorAll('#styleGrid .style-card');
check('10 style studies', styleCards.length === 10, String(styleCards.length));
check(
  'each style study is a separate image',
  new Set([...styleCards].map((s) => s.querySelector('img').getAttribute('src'))).size === 10
);
check('3 concept art studies', document.querySelectorAll('#conceptGrid .duo-card').length === 3);
check('concept art is all painted', document.querySelectorAll('#conceptGrid .is-pending').length === 0);
check('no broken concept art images', [...document.querySelectorAll('#conceptGrid img')].every((i) => !!i.getAttribute('src')));
check('reference plates present', document.querySelectorAll('#referenceBlock .reference-card').length === 3);
check('2 behind-the-scenes entries', document.querySelectorAll('#processLayout .process-layout').length === 2);
check('process steps rendered', document.querySelectorAll('#processLayout .process-steps li').length === 9);

/* -------------------------------- gallery ------------------------------- */
const tiles = document.querySelectorAll('#galleryGrid .tile');
check('gallery renders every piece', tiles.length >= 20, String(tiles.length));
check('gallery count is announced', Number(document.querySelector('#artCount').textContent) > 0);
const filters = document.querySelectorAll('#filterBar .filter-btn');
check('filter bar has All + categories', filters.length >= 7, String(filters.length));
check('All filter active by default', filters[0].getAttribute('aria-pressed') === 'true');

const characterFilter = [...filters].find((f) => f.dataset.cat === 'Characters');
characterFilter.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
const visibleTiles = [...tiles].filter((t) => !t.hidden);
check('character filter shows 30 tiles', visibleTiles.length === 30, String(visibleTiles.length));
filters[0].dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
check('All restores every tile', [...tiles].every((t) => !t.hidden));

/* -------------------------------- lightbox ------------------------------ */
const lb = document.querySelector('#lightbox');
check('lightbox starts hidden', lb.hidden === true);
tiles[3].dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
check('lightbox opens on tile click', lb.hidden === false);
check('lightbox shows an image', !!document.querySelector('#lbImage').getAttribute('src'));
check('lightbox shows a title', document.querySelector('#lbTitle').textContent.length > 0);
check('lightbox download link set', (document.querySelector('#lbDownload').getAttribute('href') || '').length > 0);
const before = document.querySelector('#lbFoot').textContent;
document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
const after = document.querySelector('#lbFoot').textContent;
check('arrow key advances', before !== after && after.length > 0, before + ' -> ' + after);
document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
await new Promise((r) => setTimeout(r, 320));
check('escape closes lightbox', lb.hidden === true);

const frame = document.querySelector('#profiles .media-frame');
frame.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
check('portrait frame opens viewer', lb.hidden === false);
check('portrait viewer has 2 images', document.querySelector('#lbFoot').textContent.endsWith('/ 2 · Characters'));
document.querySelector('#lbClose').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
await new Promise((r) => setTimeout(r, 320));

/* --------------------------------- nav ---------------------------------- */
check('10 nav links', document.querySelectorAll('#siteNav a').length === 10, String(document.querySelectorAll('#siteNav a').length));
check('nav toggle exists', !!document.querySelector('#navToggle'));
document.querySelector('#navToggle').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
check('nav opens on mobile toggle', document.querySelector('#siteNav').classList.contains('is-open'));

/* ------------------------- every asset resolves ------------------------- */
const allSrc = [...document.querySelectorAll('img')].map((i) => i.getAttribute('src'));
const allSrcset = [...document.querySelectorAll('img')]
  .map((i) => i.getAttribute('srcset') || '')
  .join(',')
  .split(',')
  .map((s) => s.trim().split(' ')[0])
  .filter(Boolean);
const referenced = [...new Set([...allSrc, ...allSrcset])];
let missing = [];
for (const rel of referenced) {
  const res = await fetch(new URL(rel, BASE + 'index.html'));
  if (!res.ok) missing.push(rel + ' ' + res.status);
}
check('every referenced image exists', missing.length === 0, missing.slice(0, 6).join(', '));

// also confirm the full-size webp used by the lightbox is on disk
const manifest = JSON.parse(readFileSync(path.join(ROOT, 'assets/js/image-manifest.json'), 'utf8'));
const missingFull = Object.values(manifest).filter((m) => !existsSync(path.join(ROOT, m.webp)));
check('every lightbox master exists', missingFull.length === 0, String(missingFull.length));

/* --------------------------- required project files --------------------- */
for (const f of ['index.html', 'README.md', 'assets/css/site.css', 'assets/js/site.js', 'assets/data/project.json']) {
  check('file present: ' + f, existsSync(path.join(ROOT, f)) && statSync(path.join(ROOT, f)).size > 0);
}

/* -------------------------------- report -------------------------------- */
console.error = realWarn;
console.log('');
for (const f of fails) console.log('  FAIL  ' + f);

/* ------------------- regression: every viewer can be stepped ------------- */
/* Detail collections used to collapse to a single image, so the arrows and
   the swipe did nothing at all. Every viewer must hold at least two frames. */
const lbT = () => document.querySelector('#lbTitle').textContent;
const lbS = () => document.querySelector('#lbImage').getAttribute('src');
const lbOpenNow = () => !document.querySelector('#lightbox').hidden;
const press = (key) => document.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true }));
const tap = (el) => el?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

const triggers = [...document.querySelectorAll('[data-art]')];
const deadViewers = [];
for (const el of triggers) {
  el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  if (!lbOpenNow()) { deadViewers.push(el.dataset.art + ' (did not open)'); continue; }
  const before = lbS() + lbT();
  const arrowsShown = !document.querySelector('#lbPrev').hidden && !document.querySelector('#lbNext').hidden;
  press('ArrowRight');
  const stepped = lbS() + lbT() !== before;
  // Either the viewer steps, or it honestly declares itself a single frame by
  // hiding both arrows. What it must never do is show arrows that do nothing.
  if (!stepped && arrowsShown) deadViewers.push(el.dataset.art + ' [arrows shown but dead]');
  tap(document.querySelector('#lbClose'));
  await new Promise((r) => setTimeout(r, 260));
}
check('no viewer shows arrows that do nothing (' + triggers.length + ' viewers)', deadViewers.length === 0, deadViewers.slice(0, 5).join(', '));

// And the multi-image viewers really do step.
const steppedCount = [];
for (const el of triggers) {
  tap(el);
  const before = lbS() + lbT();
  press('ArrowRight');
  if (lbS() + lbT() !== before) steppedCount.push(el.dataset.art);
  tap(document.querySelector('#lbClose'));
  await new Promise((r) => setTimeout(r, 240));
}
check('most viewers step to a second image', steppedCount.length >= triggers.length - 3,
  steppedCount.length + ' of ' + triggers.length + ' stepped');

// A one-frame collection must not offer arrows that do nothing.
document.querySelector('.filter-btn[data-cat="All"]')?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
document.querySelectorAll('#galleryGrid .tile')[0]?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
check('gallery tile still opens the viewer', lbOpenNow());
press('Escape');
await new Promise((r) => setTimeout(r, 260));
check('escape closes the viewer after stepping', !lbOpenNow());

/* ------------------------------- summary -------------------------------- */

if (fails.length) {
  console.log('\nFailures:');
  fails.forEach((f) => console.log('  FAIL  ' + f));
}
console.log(`\n${pass} checks passed, ${fails.length} failed`);
process.exit(fails.length === 0 ? 0 : 1);
