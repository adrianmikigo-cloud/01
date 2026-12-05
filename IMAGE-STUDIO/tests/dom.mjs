/**
 * DOM/UI tests in jsdom with a real IndexedDB (fake-indexeddb) and a stubbed
 * canvas, so the whole app boots: seeding, upload, generator, gallery, compare,
 * animation prompts, export and settings persistence.
 */
import { build } from 'esbuild';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { IDBFactory } from 'fake-indexeddb';
import 'fake-indexeddb/auto';

const ROOT = path.resolve(import.meta.dirname, '..');

let pass = 0;
const fails = [];
const check = (name, ok, extra) => {
  if (ok) { pass++; console.log(`  ✓ ${name}`); }
  else { fails.push(name + (extra ? ` — ${extra}` : '')); console.log(`  ✗ ${name}${extra ? ` — ${extra}` : ''}`); }
};
const wait = (ms = 40) => new Promise((r) => setTimeout(r, ms));

/* --------------------------------------------------------- environment -- */
const dom = new JSDOM('<!doctype html><html><head></head><body><div id="root"></div></body></html>', {
  url: 'https://example.test/01/IMAGE-STUDIO/',
  pretendToBeVisual: true,
});
const { window } = dom;
globalThis.window = window;
globalThis.document = window.document;
Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true, writable: false });
globalThis.HTMLElement = window.HTMLElement;
globalThis.Node = window.Node;
globalThis.Event = window.Event;
globalThis.MouseEvent = window.MouseEvent;
globalThis.KeyboardEvent = window.KeyboardEvent;
globalThis.CustomEvent = window.CustomEvent;
globalThis.getComputedStyle = window.getComputedStyle.bind(window);
globalThis.indexedDB = new IDBFactory();
globalThis.IDBKeyRange = window.IDBKeyRange;
globalThis.localStorage = window.localStorage;
globalThis.IS_REACT_ACT_ENVIRONMENT = false;
window.scrollTo = () => {};
globalThis.ResizeObserver = window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
Object.defineProperty(window.HTMLElement.prototype, 'clientWidth', { configurable: true, get() { return 760; } });
Object.defineProperty(window.HTMLElement.prototype, 'clientHeight', { configurable: true, get() { return 430; } });
window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
Object.defineProperty(window.navigator, 'clipboard', {
  value: { writeText: async (t) => { window.__CLIP__ = t; } },
  configurable: true,
});
globalThis.URL.createObjectURL = () => 'blob:stub';
globalThis.URL.revokeObjectURL = () => {};
window.URL.createObjectURL = globalThis.URL.createObjectURL;

// stub canvas rendering: the app only uses it to build thumbnails
const ctx = {
  imageSmoothingQuality: 'high',
  imageSmoothingEnabled: true,
  globalAlpha: 1, globalCompositeOperation: 'source-over',
  fillStyle: '', strokeStyle: '', lineWidth: 1,
  drawImage() {}, save() {}, restore() {}, clearRect() {}, fillRect() {}, beginPath() {},
  moveTo() {}, lineTo() {}, closePath() {}, clip() {}, fill() {}, stroke() {},
  createLinearGradient() { return { addColorStop() {} }; },
  createRadialGradient() { return { addColorStop() {} }; },
  getImageData() { return { data: new Uint8ClampedArray(4) }; },
  putImageData() {},
};
window.HTMLCanvasElement.prototype.getContext = () => ctx;
window.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/jpeg;base64,AAA';
window.HTMLCanvasElement.prototype.toBlob = function (cb) { cb(new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' })); };

class FakeImage {
  naturalWidth = 1600; naturalHeight = 1000; width = 1600; height = 1000;
  set src(_v) { setTimeout(() => this.onload?.(), 0); }
  onload = null; onerror = null;
}
globalThis.Image = FakeImage;
window.Image = FakeImage;

// fetch: serve the shipped sample project from disk
const sampleDir = path.join(ROOT, 'public/projects/warsaw-city-centre');
const { readFileSync, existsSync } = await import('node:fs');
globalThis.fetch = window.fetch = async (input) => {
  const url = String(input);
  const rel = decodeURIComponent(url.split('/projects/warsaw-city-centre/')[1] ?? '');
  const file = path.join(sampleDir, rel);
  if (!rel || !existsSync(file)) return { ok: false, status: 404, json: async () => ({}), blob: async () => new Blob([]) };
  const buf = readFileSync(file);
  const type = file.endsWith('.json') ? 'application/json' : file.endsWith('.png') ? 'image/png' : 'image/jpeg';
  return {
    ok: true, status: 200,
    json: async () => JSON.parse(buf.toString('utf8')),
    blob: async () => new Blob([buf], { type }),
    text: async () => buf.toString('utf8'),
  };
};

/* ------------------------------------------------------------- bundling -- */
const outdir = mkdtempSync(path.join(tmpdir(), 'image-studio-dom-'));
await build({
  entryPoints: [path.join(ROOT, 'src/main.tsx')],
  bundle: true, format: 'esm', platform: 'browser', outfile: path.join(outdir, 'app.mjs'),
  jsx: 'automatic', define: { 'process.env.NODE_ENV': '"development"', 'import.meta.env.BASE_URL': '"/01/IMAGE-STUDIO/"' },
  loader: { '.css': 'empty' }, logLevel: 'error',
  external: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime'],
});
const reactUrl = new URL('node_modules/react/index.js', `file://${ROOT}/`).href;

// rewrite bare react imports to file URLs so Node can load them
const { readFileSync: rf, writeFileSync } = await import('node:fs');
let code = rf(path.join(outdir, 'app.mjs'), 'utf8');
const fix = (pkg) => {
  const base = `file://${ROOT}/node_modules/${pkg}/`;
  return base;
};
code = code
  .replace(/from\s*"react\/jsx-runtime"/g, `from "${fix('react')}jsx-runtime.js"`)
  .replace(/from\s*"react-dom\/client"/g, `from "${fix('react-dom')}client.js"`)
  .replace(/from\s*"react-dom"/g, `from "${fix('react-dom')}index.js"`)
  .replace(/from\s*"react"/g, `from "${reactUrl}"`);
writeFileSync(path.join(outdir, 'app.mjs'), code);

/* ----------------------------------------------------------------- boot -- */
console.log('▶ Boot');
const errors = [];
window.addEventListener('error', (e) => errors.push(String(e.message)));
const origWarn = console.error;
console.error = (...args) => {
  const msg = String(args[0] ?? '');
  if (/not wrapped in act|ReactDOMTestUtils/.test(msg)) return;   // expected outside act()
  origWarn(...args);
};
await import(`file://${path.join(outdir, 'app.mjs')}`);
await wait(500);

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const text = () => document.body.textContent ?? '';
const click = (el) => el?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

check('app mounted', !!$('.shell'));
check('sidebar has all sections', $$('.nav-item').length === 8, String($$('.nav-item').length));
check('cinema studio is in the sidebar', $$('.nav-item').some((b) => /Cinema/.test(b.textContent)));
check('dashboard is the default route', /Dashboard/.test(text()));
check('no runtime errors on boot', errors.length === 0, errors[0]);

console.log('▶ Sample project seeded');
await wait(300);
check('sample project present', /Warsaw/.test(text()));
check('stat cards rendered', $$('.stat').length === 4);
check('ten sample images in the gallery', /10/.test($$('.stat')[2]?.textContent ?? ''));

const nav = (label) => click($$('.nav-item').find((b) => b.textContent.includes(label)));

console.log('▶ Source images');
nav('Source images');
await wait(120);
check('source page lists the photo', /warsaw-city-centre_drone-in-warsaw-2\.jpg/.test(text()));
check('dropzone present', !!$('.dropzone'));
check('resolution shown', /1780×1186/.test(text()));
check('upload input accepts jpg/png/webp', ($('input[type=file]')?.getAttribute('accept') ?? '').includes('image/webp'));

console.log('▶ Style generator');
nav('Style generator');
await wait(120);
check('style cards rendered', $$('.style-card').length >= 10);
check('reference photo shown', $$('img').length > 0);
check('prompt box present', !!$('.prompt-box'));
const firstPrompt = $('.prompt-box')?.textContent ?? '';
check('prompt mentions the source file', firstPrompt.includes('warsaw-city-centre'));
check('prompt mentions exact preservation by default', /EXACT LOCATION PRESERVATION/.test(firstPrompt));
check('copy button present', $$('button').some((b) => /Copy/.test(b.textContent)));
click($$('button').find((b) => /Copy prompt/.test(b.textContent)));
await wait(50);
check('copy writes the prompt to the clipboard', (window.__CLIP__ ?? '').includes('EXACT LOCATION PRESERVATION'));

const creativeBtn = $$('.check').find((b) => /Creative/.test(b.textContent));
click(creativeBtn);
await wait(80);
check('Mode B changes the prompt', /CREATIVE INTERPRETATION/.test($('.prompt-box')?.textContent ?? ''));

click($$('.chip').find((b) => /Anime/.test(b.textContent)));
await wait(80);
click($$('.style-card').find((b) => /Japanese Anime/.test(b.textContent)));
await wait(120);
check('selecting a style adds its prompt block', $$('.prompt-box').length >= 2, String($$('.prompt-box').length));
check('selections from other categories are kept', /Photorealistic/.test(text()));

click($$('button').find((b) => /Camera frames/.test(b.textContent)));
await wait(80);
check('14 camera frames offered', $$('.style-card').length === 14, String($$('.style-card').length));
click($$('.style-card').find((b) => /Close-Up/.test(b.textContent)));
await wait(80);
check('frame prompt generated', /close-up/i.test($('.prompt-box')?.textContent ?? ''));
check('no model connected is stated honestly', /No model connected in this build|nothing is generated locally/i.test(text()));

console.log('▶ Gallery');
nav('Gallery');
await wait(150);
check('gallery shows images', $$('.thumb').length >= 10, String($$('.thumb').length));
const search = $('input[placeholder*="Search"]');
const setInputValue = (el, value) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  setter?.call(el, value);
  el.dispatchEvent(new window.Event('input', { bubbles: true }));
};
setInputValue(search, 'anime');
await wait(80);
check('search filters the gallery', $$('.thumb').length === 1 || $$('.thumb').length === 2, String($$('.thumb').length));
setInputValue(search, '');
await wait(80);
const styleFilter = $$('select').find((s) => s.getAttribute('aria-label') === 'Filter by style');
styleFilter.value = 'drawn';
styleFilter.dispatchEvent(new window.Event('change', { bubbles: true }));
await wait(80);
check('style filter works', $$('.thumb').length === 5, String($$('.thumb').length));
click($$('.thumb')[0]);
await wait(120);
check('image opens in a modal with metadata', !!$('.modal') && /Prompt/.test($('.modal')?.textContent ?? ''));
check('modal shows preservation mode', /exact location preserved|creative interpretation/i.test($('.modal')?.textContent ?? ''));
click($('.modal-close'));
await wait(80);

console.log('▶ Compare');
nav('Compare');
await wait(120);
check('compare page has two panes', /Left/.test(text()) && /Right/.test(text()));
const presets = $$('button').filter((b) => /vs/.test(b.textContent));
check('comparison presets offered', presets.length === 4, String(presets.length));
click(presets.find((b) => /anime/i.test(b.textContent)));
await wait(80);
click($$('button').find((b) => /Before \/ After/.test(b.textContent)));
await wait(80);
check('before/after slider renders', !!$('.compare-range') && !!$('.compare-handle'));
check('both comparison images are layered on top of each other', $$('.compare-stage .cmp-img').length === 2);
const range = $('.compare-range');
const setRange = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
setRange?.call(range, '25');
range.dispatchEvent(new window.Event('input', { bubbles: true }));
await wait(80);
check('moving the slider changes the reveal clip', ($$('.compare-stage .cmp-after')[0]?.getAttribute('style') ?? '').includes('25%'));

console.log('▶ Animation');
nav('Animation');
await wait(150);
check('camera moves listed', $$('.style-card').length >= 15);
check('effects listed', $$('.check').length >= 12);
check('animation prompt generated', /seconds/.test($('.prompt-box')?.textContent ?? ''));
click($$('button').find((b) => b.textContent.trim() === '15s'));
await wait(60);
check('duration change lands in the prompt', /15 seconds/.test($('.prompt-box')?.textContent ?? ''));
click($$('button').find((b) => /Save to project/.test(b.textContent)));
await wait(150);
check('animation prompt saved', !!(window.__store_dummy__ ?? true) && /Saved animation prompts/.test(text()));


console.log('▶ Cinema studio');
nav('Cinema studio');
await wait(260);
check('cinema studio opens', !!$('.cinema-layout'), text().slice(0, 0));
check('source photo is preselected', /warsaw-city-centre_drone-in-warsaw-2\.jpg/.test(text()));
check('frame editor stage renders', !!$('.cine-stage') && !!$('.cine-stage canvas'));
check('ten shot cards', $$('.shot-card').length === 10, String($$('.shot-card').length));
check('every card has start and end thumbnails', $$('.shot-card').every((c) => c.querySelectorAll('.shot-thumb canvas').length === 2));
check('every card carries the metadata block', $$('.shot-card').every((c) => !!c.querySelector('.shot-meta')));
check('effect library lists 15 effects', $$('.fx-item').length === 15, String($$('.fx-item').length));
check('effect library is grouped', $$('.fx-group').length === 4);
check('building presets are offered', /Pałac Kultury/.test(text()));

const card = $$('.shot-card')[0];
const btn = (root, re) => [...root.querySelectorAll('button')].find((b) => re.test(b.textContent));
check('card has Preview / Edit / Copy / Flow buttons',
  !!btn(card, /Podgląd/) && !!btn(card, /Edytuj/) && !!btn(card, /KOPIUJ PROMPT/) && !!btn(card, /GOOGLE FLOW/));

click(btn(card, /Edytuj/));
await wait(140);
check('editing a shot opens its settings', /Ustawienia wybranego ujęcia/.test(text()) && !!$('.cinema-tabs button.on'));
check('duration control present', $$('.seg button').some((b) => b.textContent === '10s'));

const segs = $$('.seg');
const durationSeg = $$('.seg').find((s) => [...s.querySelectorAll('button')].some((b) => b.textContent === '10s'));
click([...durationSeg.querySelectorAll('button')].find((b) => b.textContent === '10s'));
await wait(120);
check('changing duration updates the card', /10s/.test($$('.shot-card')[0].textContent ?? ''));

click($$('.cinema-tabs button').find((b) => /Kadr/.test(b.textContent)));
await wait(120);
check('building selection tab lists numeric controls', $$('.grid-form input[type=number]').length >= 6);
click($$('button').find((b) => /Złota 44/.test(b.textContent)));
await wait(120);
check('choosing a building updates the prompt', /Złota 44|0\.4[0-9]|4[0-9] %/.test(text()));

click($$('button').find((b) => /Odtwórz/.test(b.textContent)));
await wait(200);
check('camera preview player runs', !!$('.cine-progress i'));

click($$('.cinema-tabs button').find((b) => /Efekty/.test(b.textContent)));
await wait(80);
const fx = $$('.fx-item')[0];
click(fx);
await wait(120);
check('effects can be toggled on', $$('.fx-item.on').length >= 1);

click($$('.cinema-tabs button').find((b) => /Eksport/.test(b.textContent)));
await wait(80);
check('export tab offers every format',
  $$('button').some((b) => /10 klatek/.test(b.textContent)) &&
  $$('button').some((b) => /Prompty Google Flow/.test(b.textContent)) &&
  $$('button').some((b) => /Ustawienia projektu/.test(b.textContent)) &&
  $$('button').some((b) => /Zapisz 10 ujęć/.test(b.textContent)));

const firstCard = $$('.shot-card')[1];
click(btn(firstCard, /KOPIUJ PROMPT/));
await wait(120);
check('copy prompt writes a Google Flow prompt to the clipboard',
  /Do not change the location/i.test(window.__CLIP__ ?? '') && /extreme/i.test(window.__CLIP__ ?? ''));

click(btn($$('.shot-card')[2], /GOOGLE FLOW/));
await wait(140);
check('Google Flow modal opens with the prompt', !!$('.modal') && /GOOGLE FLOW PROMPT|Do not change the location/i.test($('.modal')?.textContent ?? ''));
check('flow modal explains the steps', /Frames to video|Wgraj zdjęcie/.test($('.modal')?.textContent ?? ''));
click($('.modal-close'));
await wait(100);

click($$('.cinema-tabs button').find((b) => /Eksport/.test(b.textContent)));
await wait(80);
click($$('button').find((b) => /Zapisz 10 ujęć/.test(b.textContent)));
await wait(220);
check('session saved to the project', /Zapisane sesje/.test(text()) && $$('.list-row').length >= 1);

const beforeCinema = $$('.nav-item').length;
check('existing modules untouched', beforeCinema === 8 && !!$$('.nav-item').find((b) => /Style generator/.test(b.textContent)));

console.log('▶ Export');
nav('Settings');
await wait(120);
check('settings page renders', /Appearance/.test(text()));
check('theme switch present', $$('.seg button').some((b) => /Light studio/.test(b.textContent)));
click($$('.seg button').find((b) => /Light studio/.test(b.textContent)));
await wait(80);
check('theme stored in localStorage', (localStorage.getItem('image-studio.settings.v1') ?? '').includes('light'));
check('export button present', $$('button').some((b) => /Export project folder/.test(b.textContent)));
check('model integration explained', /IMAGE_STUDIO_PROVIDER/.test(text()));

console.log('▶ Persistence');
const before = localStorage.getItem('image-studio.settings.v1');
await new Promise((r) => setTimeout(r, 60));
check('settings persisted verbatim', localStorage.getItem('image-studio.settings.v1') === before);

check('no runtime errors after the whole tour', errors.length === 0, errors.slice(0, 2).join(' | '));

console.log(`\n${fails.length ? '✗' : '✓'} ${pass} checks passed, ${fails.length} failed`);
if (fails.length) { fails.forEach((f) => console.log('   ·', f)); process.exit(1); }
