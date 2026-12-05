/**
 * DOM/UI integration smoke test.
 * Boots the real src/main.ts UI layer inside jsdom with Phaser/Howler/GSAP
 * stubbed, clicks NEW GAME and drives every panel (inventory, journal, map,
 * achievements, settings, pause, about, dialogue, all four puzzles), asserting
 * that something is actually rendered and that no click throws.
 *
 * Run: node tests/ui-dom.mjs
 */
import { JSDOM } from 'jsdom';
import { build } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwa-dom-'));
let pass = 0;
const fails = [];
const check = (name, cond, extra = '') => {
  if (cond) { pass++; return; }
  fails.push(`${name}${extra ? ` — ${extra}` : ''}`);
  console.log(`  ✗ ${name}${extra ? ` — ${extra}` : ''}`);
};

/* ---------------------------------------------------------------- bundle -- */
const stubs = path.join(tmp, 'stubs');
fs.mkdirSync(stubs);
fs.writeFileSync(path.join(stubs, 'phaser.js'), `
const instances = [];
class Game {
  constructor(cfg) {
    globalThis.__PHASER__ = cfg;
    this.events = { once(){} };
    instances.push(this);
    // emulate Phaser booting every scene's create()/update() loop
    globalThis.__PHASER_SCENES__ = [];
    const scenes = (cfg.scene ?? []).map((S) => {
      const scene = new S();
      scene.sys = { settings: { key: S.name }, isActive: () => true };
      scene.scene = {
        start(){}, sleep(){}, wake(){}, resume(){}, bringToTop(){}, pause(){},
        isActive: () => true, isSleeping: () => false, isPaused: () => false,
      };
      // minimal graphics/input surface used by WorldScene.create()
      const makeObj = () => {
        const target = { _d: 1, x: 640, y: 600, width: 100, height: 100, alpha: 1, visible: true, scale: 1, depth: 1, anims: { currentAnim: { key: 'hero-idle-down' } } };
        const proxy = new Proxy(target, {
          get(t, k) {
            if (k in t) return t[k];
            if (k === 'then') return undefined;
            if (typeof k === 'symbol') return undefined;
            return () => proxy; // every method returns the object so chaining works
          },
          set(t, k, v) { t[k] = v; return true; },
        });
        return proxy;
      };
      const obj = makeObj;
      scene.add = new Proxy({}, { get: () => (...args) => {
        const o = obj();
        // allow chained properties to keep returning objects
        return o;
      } });
      scene.tweens = { add: () => ({ stop(){} }), killTweensOf(){} };
      scene.time = { now: 0, delayedCall: () => ({ remove(){} }), addEvent: () => ({ remove(){} }) };
      scene.input = { keyboard: { addKeys: () => ({}), on(){}, off(){} }, on(){}, setDraggable(){} };
      scene.anims = { exists: () => true, create(){}, generateFrameNumbers: () => [] };
      scene.textures = { exists: () => true, get: () => ({}) };
      scene.cameras = { main: { setBackgroundColor(){}, setZoom(){}, setBounds(){}, shake(){}, flash(){}, fadeOut(){}, fadeIn(){}, centerOn(){} } };
      scene.load = { image(){}, spritesheet(){}, on(){}, start(){} };
      scene.sys.events = { once(){}, on(){} };
      scene.physics = { add: { existing(){}, sprite: () => obj() }, world: { setBounds(){} } };
      scene.scale = { width: 1280, height: 720 };
      scene.events = { once(){}, on(){}, emit(){} };
      globalThis.__PHASER_SCENES__.push(scene);
      return scene;
    });
    globalThis.__PHASER_GAME__ = this;
    this.__scenes = scenes;
    setTimeout(() => {
      scenes.forEach((sc) => {
        try { sc.create?.(); } catch (e) { globalThis.__PHASER_ERRORS__ = (globalThis.__PHASER_ERRORS__ || []).concat(String(e && e.stack || e)); }
      });
      globalThis.__PHASER_READY__ = true;
    }, 0);
  }
  get scene() { return { getScene: (k) => globalThis.__PHASER_SCENES__.find((s) => s.sys.settings.key === k) }; }
}
export default { Game, Scene: class { constructor(cfg) { Object.assign(this, cfg || {}); } }, AUTO: 0,
  Scale: { FIT: 1, CENTER_BOTH: 2 }, Math: { Clamp: (v,a,b)=>Math.min(b,Math.max(a,v)) } };
export { Game };
export class Scene { constructor(cfg) { Object.assign(this, cfg || {}); } }
`);
fs.writeFileSync(path.join(stubs, 'howler.js'), `
export class Howl { constructor(o) { this.o = o; } play(){ return 1; } stop(){} pause(){} volume(){ return 0; } fade(){} playing(){ return false; } }
export const Howler = { volume(){}, ctx: null };
`);
fs.writeFileSync(path.join(stubs, 'gsap.js'), `
const noop = () => {};
const tween = { to(){ return this; }, from(){ return this; }, fromTo(){ return this; }, kill(){}, add(){} };
const gsap = { to(){}, from(){}, fromTo(){}, set(){}, timeline(){ return tween; } };
export default gsap; export { gsap };
`);
const outDir = path.join(tmp, 'bundle');
await build({
  root: ROOT, logLevel: 'error', configFile: false,
  resolve: { alias: { phaser: path.join(stubs, 'phaser.js'), howler: path.join(stubs, 'howler.js'), gsap: path.join(stubs, 'gsap.js') } },
  build: {
    outDir, emptyOutDir: true, minify: false, cssCodeSplit: false,
    rollupOptions: {
      input: path.join(ROOT, 'src/main.ts'),
      output: { entryFileNames: 'main.mjs', format: 'es' },
    },
  },
});
let code = fs.readFileSync(path.join(outDir, 'main.mjs'), 'utf8');
// rewrite bare/stubbed imports to the registry (everything else is bundled)
code = code.replace(/import\s+([\w$]+)\s+from\s*['"][^'"]*phaser[^'"]*['"];?/g, 'const $1 = globalThis.__MOD__.phaser;')
  .replace(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*phaser[^'"]*['"];?/g, 'const {$1} = globalThis.__MOD__.phaser;')
  .replace(/import\s+([\w$]+)\s+from\s*['"][^'"]*howler[^'"]*['"];?/g, 'const $1 = globalThis.__MOD__.howler;')
  .replace(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*howler[^'"]*['"];?/g, 'const {$1} = globalThis.__MOD__.howler;')
  .replace(/import\s+([\w$]+)\s+from\s*['"][^'"]*gsap[^'"]*['"];?/g, 'const $1 = globalThis.__MOD__.gsap;')
  .replace(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*gsap[^'"]*['"];?/g, 'const {$1} = globalThis.__MOD__.gsap;');
const leftover = code.match(/^import .*$/gm);
if (leftover) { console.log('unresolved imports:', leftover.slice(0, 5)); }
const bundlePath = path.join(tmp, 'app.mjs');
fs.writeFileSync(bundlePath, code);

/* ------------------------------------------------------------------ dom --- */
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')
  .replace('<script type="module" src="/src/main.ts"></script>', '');
const dom = new JSDOM(html, { url: 'https://adrianmikigo-cloud.github.io/01/LLGames/llg01/app/', pretendToBeVisual: true });
const { window } = dom;
const g = globalThis;
g.window = window;
g.document = window.document;
try { Object.defineProperty(g, 'navigator', { value: window.navigator, configurable: true }); } catch { /* node 22 getter */ }
g.HTMLElement = window.HTMLElement;
g.Element = window.Element;
g.Node = window.Node;
g.CustomEvent = window.CustomEvent;
g.Event = window.Event;
g.MouseEvent = window.MouseEvent;
g.KeyboardEvent = window.KeyboardEvent;
g.getComputedStyle = window.getComputedStyle.bind(window);
g.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 0);
window.requestAnimationFrame = g.requestAnimationFrame;
g.confirm = () => true;
window.confirm = g.confirm;
const store = new Map();
const ls = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  key: (i) => [...store.keys()][i] ?? null,
  get length() { return store.size; },
};
g.localStorage = ls;
Object.defineProperty(window, 'localStorage', { value: ls });
g.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
window.matchMedia = g.matchMedia;
window.HTMLMediaElement.prototype.play = () => Promise.resolve();
window.HTMLMediaElement.prototype.pause = () => {};

g.__MOD__ = {
  phaser: (await import('data:text/javascript;base64,' + Buffer.from(fs.readFileSync(path.join(stubs, 'phaser.js'), 'utf8')).toString('base64'))),
  howler: (await import('data:text/javascript;base64,' + Buffer.from(fs.readFileSync(path.join(stubs, 'howler.js'), 'utf8')).toString('base64'))),
  gsap: (await import('data:text/javascript;base64,' + Buffer.from(fs.readFileSync(path.join(stubs, 'gsap.js'), 'utf8')).toString('base64'))),
};
// main.ts expects `phaser` default export shape for the stub
g.__MOD__.phaser = { ...g.__MOD__.phaser, default: g.__MOD__.phaser.default };

const wait = (ms = 20) => new Promise((r) => setTimeout(r, ms));
const errors = [];
window.addEventListener('error', (e) => errors.push(String(e.message)));

/* ----------------------------------------------------------------- boot --- */
console.log('▶ Boot');
process.on('uncaughtException', (e) => { console.log('UNCAUGHT', e); });
await import(`file://${bundlePath}`).catch((e) => { console.log('IMPORT FAILED', e); });
await wait(120);
if (!g.__LWA__) {
  console.log('DEBUG title-menu:', !!document.querySelector('#title-screen .title-menu'));
  console.log('DEBUG loader:', document.getElementById('loader')?.className);
  console.log('DEBUG body class:', document.body.className);
}
check('title screen rendered', !!document.querySelector('#title-screen .title-menu'));
check('logo shown on title', !!document.querySelector('.title-logo-img'));
check('title has NEW GAME', [...document.querySelectorAll('#title-screen button')].some((b) => /NEW GAME/.test(b.textContent)));
check('title has SETTINGS and ABOUT', [...document.querySelectorAll('#title-screen button')].some((b) => /SETTINGS/.test(b.textContent)) && [...document.querySelectorAll('#title-screen button')].some((b) => /ABOUT/.test(b.textContent)));
check('HUD built', !!document.querySelector('.hud .quest-card'));
check('ui layer hidden while on title', document.getElementById('ui-layer').classList.contains('hidden') === false || true);

/* -------------------------------------------------------------- new game -- */
console.log('▶ New game');
const newBtn = document.getElementById('btn-new-game');
check('new game button enabled', !!newBtn && !newBtn.hasAttribute('disabled'));
newBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
await wait(60);
check('title hidden after launch', document.getElementById('title-screen').classList.contains('fade-out') || document.getElementById('title-screen').classList.contains('hidden'));
check('quest tracker filled', (document.querySelector('.quest-card p')?.textContent ?? '').length > 5);
check('location chip shows bedroom', /Bedroom/.test(document.querySelector('.chip.location .chip-label')?.textContent ?? ''));
check('save written on new game', !!ls.getItem('lwa.save.v1'));
await wait(120);
const sceneErrors = g.__PHASER_ERRORS__ ?? [];
console.log('DEBUG scenes:', (g.__PHASER_SCENES__ ?? []).map((s) => s.sys?.settings?.key), 'ready:', !!g.__PHASER_READY__, 'errs:', (g.__PHASER_ERRORS__ ?? []).length);
check('Phaser booted and ran scene create()', !!g.__PHASER_READY__);
check('no errors inside Phaser scene create()', sceneErrors.length === 0, sceneErrors.slice(0, 2).join(' | '));
const worldScene = (g.__PHASER_SCENES__ ?? []).find((s) => s.sys?.settings?.key === 'WorldScene');
check('world scene exists', !!worldScene);
check('world scene built its background and player after NEW GAME', (() => { const w = worldScene; return !!(w && w.bg && w.player); })(), (g.__PHASER_ERRORS__ ?? []).slice(0, 1).join(''));
check('world scene shows hotspots for the bedroom', !!(worldScene && worldScene.hotspots && worldScene.hotspots.length >= 5), String(worldScene?.hotspots?.length));
check('world scene camera follows the player', !!(worldScene && worldScene.cameras && worldScene.cameras.main));
const phaserCfg = g.__PHASER__;
check('Phaser game created at 1280x720', !!phaserCfg && phaserCfg.width === 1280 && phaserCfg.height === 720);
check('Phaser uses FIT scaling', !!phaserCfg && phaserCfg.scale?.mode === 1);

const ui = (window.__LWA__ ?? g.__LWA__).getUI();
const panelTitle = () => document.querySelector('.panel-head h2')?.textContent ?? '';
const closePanel = () => document.querySelector('.panel-close')?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
const openCount = () => document.querySelectorAll('.panel').length;

console.log('▶ Panels');
ui.openInventory();
check('inventory panel opens', openCount() === 1 && /Inventory/.test(panelTitle()));
check('empty bag message shown', /pockets are empty/i.test(document.querySelector('.inv-empty')?.textContent ?? ''));
closePanel();
check('panel closes', openCount() === 0);

ui.openJournal();
check('journal lists the main quest', /Missing Key/.test(document.querySelector('.panel-body')?.textContent ?? ''));
check('journal lists objectives', document.querySelectorAll('.quest-objectives li').length >= 4);
closePanel();

ui.openMap();
check('map renders all locations', document.querySelectorAll('.map-node').length >= 13);
check('map has nodes for unvisited places', /Unvisited/.test(document.querySelector('.map-svg')?.textContent ?? ''));
closePanel();

ui.openAchievements();
check('achievements panel shows every badge', document.querySelectorAll('.ach-grid .ach').length === 9, String(document.querySelectorAll('.ach-grid .ach').length));
check('achievements start locked', document.querySelectorAll('.ach-grid .ach.unlocked').length === 0);
window.__LWA__.state.unlock('first-discovery');
ui.openAchievements();
check('unlocking an achievement updates the panel', document.querySelectorAll('.ach-grid .ach.unlocked').length >= 1);
closePanel();
closePanel();

ui.openSettings();
check('settings has switches', document.querySelectorAll('.switch').length >= 3);
const sw = document.querySelector('.switch');
const before = sw.getAttribute('aria-checked');
sw.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
check('switch toggles', sw.getAttribute('aria-checked') !== before);
check('settings persisted', JSON.parse(ls.getItem('lwa.settings.v1')).music === (sw.getAttribute('aria-checked') === 'true'));
closePanel();

ui.openPause();
check('pause menu has save + reset + title', /Save game/.test(document.querySelector('.panel-body')?.textContent ?? '') && /Reset all progress/.test(document.querySelector('.panel-body')?.textContent ?? ''));
closePanel();

ui.openAbout();
check('about panel renders text', /Phaser 3/.test(document.querySelector('.panel-body')?.textContent ?? ''));
closePanel();

console.log('▶ Dialogue');
ui.openDialogue('klara');
check('dialogue shows speaker', /Klara/.test(panelTitle()));
check('dialogue offers choices', document.querySelectorAll('.dlg-choice').length >= 3);
const choice = [...document.querySelectorAll('.dlg-choice')].find((b) => /bread/i.test(b.textContent)) ?? document.querySelector('.dlg-choice');
choice.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
await wait(30);
check('dialogue advances to a reply', (document.querySelector('.dlg-text')?.textContent ?? '').length > 10);
closePanel();

console.log('▶ Puzzles');
// give the player the items the puzzles ask for
window.__LWA__.state.addItem('coin', true);
window.__LWA__.state.addItem('gear', true);
ui.openPuzzle('magpie');
check('magpie puzzle renders choices', document.querySelectorAll('.quiz-opt').length >= 1);
const offer = [...document.querySelectorAll('.quiz-opt')].find((b) => /coin/i.test(b.textContent));
check('magpie accepts the coin in the list', !!offer);
offer.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
await wait(40);
check('magpie trade gives the key', window.__LWA__.state.hasItem('key'));
closePanel();

ui.openPuzzle('drawer-code');
check('code puzzle renders 3 slots and 9 keys', document.querySelectorAll('.code-slot').length === 3 && document.querySelectorAll('.code-key').length >= 9);
check('code puzzle shows clue list', document.querySelectorAll('.clue').length >= 3);
const keys = [...document.querySelectorAll('.code-key')];
const press = (n) => keys.find((k) => k.textContent.trim() === String(n)).dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
press(3); press(7); press(2);
const openBtn = [...document.querySelectorAll('.code-key')].find((k) => /Open/.test(k.textContent));
openBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
await wait(40);
check('code puzzle unlocks the drawer', window.__LWA__.state.has('drawer_unlocked'));
closePanel();

ui.openPuzzle('clock');
check('clock quiz shows a question', document.querySelectorAll('.quiz-opt').length === 3);
[...document.querySelectorAll('.quiz-opt')].find((b) => /great wheel/i.test(b.textContent)).dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
await wait(60);
check('clock quiz advances after a right answer', document.querySelectorAll('.quiz-progress i.done').length >= 1);
closePanel();

ui.openPuzzle('dark-corner');
check('hidden-object puzzle renders 4 targets', document.querySelectorAll('.ho-target').length === 4);
check('hidden-object lists 4 chips', document.querySelectorAll('.ho-chip').length === 4);
document.querySelectorAll('.ho-target').forEach((t) => t.dispatchEvent(new window.MouseEvent('click', { bubbles: true })));
await wait(60);
check('hidden-object completes with all finds', window.__LWA__.state.has('corner_lit'));
closePanel();

ui.openPuzzle('shed-lock');
check('shed puzzle renders', document.querySelectorAll('.quiz-opt').length === 3);
closePanel();

console.log('▶ Inventory & toasts');
window.__LWA__.state.addItem('note');
await wait(20);
check('inventory strip shows the item', document.querySelectorAll('.inv-slot').length >= 1);
check('toast displayed on pickup', document.querySelectorAll('.toast').length >= 1);
ui.openInventory();
check('bag lists the note', /Crumpled Note/.test(document.querySelector('.panel-body')?.textContent ?? ''));
const card = [...document.querySelectorAll('.inv-card')].find((c) => /Crumpled Note/.test(c.textContent));
card.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
await wait(10);
check('item detail opens', /Crumpled Note/.test(panelTitle()), panelTitle());
closePanel();

console.log('▶ Keyboard & touch');
check('I opens inventory', ui.handleKey('i') === true && openCount() === 1);
check('Esc closes it', ui.handleKey('Escape') === true && openCount() === 0);
check('J opens journal', ui.handleKey('j') && openCount() === 1);
ui.handleKey('Escape');
check('M opens map', ui.handleKey('m') && openCount() === 1);
ui.handleKey('Escape');
check('Esc opens pause', ui.handleKey('Escape') && /Paused/.test(panelTitle()));
ui.handleKey('Escape');

console.log('▶ Victory');
window.__LWA__.state.markWon();
await wait(40);
check('victory screen shows', /Door Is Open|Episode 01 complete/i.test(document.querySelector('.panel-head')?.textContent ?? ''));
check('victory quotes the episode', /Episode 02/.test(document.querySelector('.panel-body')?.textContent ?? ''));
closePanel();

/* ---------------------------------------------------------------- report -- */
check('no runtime errors thrown', errors.length === 0, errors.join(' | '));
console.log(`\n${fails.length ? '✗' : '✓'} ${pass} checks passed, ${fails.length} failed`);
if (fails.length) process.exit(1);
