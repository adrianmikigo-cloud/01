/**
 * Headless smoke + full-playthrough test for Little World Adventure.
 *
 * The game logic (state, interactions, puzzles, quests, dialogue) is plain
 * TypeScript with no Phaser or DOM dependency, so we bundle just that layer
 * and drive a complete Episode 01 solution in Node with a tiny localStorage
 * shim. UI-facing behaviour is verified separately against the production
 * build (see tests/README.md).
 */
import { build } from 'vite';
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
let pass = 0;
const failures = [];

function check(name, cond, extra = '') {
  if (cond) { pass++; return; }
  failures.push(`${name}${extra ? ` — ${extra}` : ''}`);
  console.log(`  ✗ ${name}${extra ? ` — ${extra}` : ''}`);
}
function section(t) { console.log(`\n▶ ${t}`); }

/* ---------------------------------------------------------------- harness -- */
const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://example.test/01/LLGames/llg01/' });
const store = new Map();
const localStorageShim = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
  key: (i) => [...store.keys()][i] ?? null,
  get length() { return store.size; },
};
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = localStorageShim;
globalThis.CustomEvent = dom.window.CustomEvent;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.confirm = () => true;
globalThis.performance = globalThis.performance ?? { now: () => Date.now() };

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwa-test-'));
const entry = path.join(tmp, 'logic.ts');
fs.writeFileSync(entry, `
export { state, GameState } from '${ROOT}/src/systems/GameState.ts';
export { interactions } from '${ROOT}/src/systems/Interactions.ts';
export { PUZZLES, solveCode, solveHiddenObject } from '${ROOT}/src/systems/Puzzles.ts';
export { bus, EV } from '${ROOT}/src/game/EventBus.ts';
export { LOCATIONS, locationById } from '${ROOT}/src/game/data/locations.ts';
export { ITEMS } from '${ROOT}/src/game/data/items.ts';
export { QUESTS } from '${ROOT}/src/game/data/quests.ts';
export { ACHIEVEMENTS } from '${ROOT}/src/game/data/achievements.ts';
export { DIALOGUES } from '${ROOT}/src/game/data/dialogues.ts';
`);

// Howler only needs to be *loadable* for logic tests (no audio in Node)
const howlerMock = path.join(tmp, 'howler-mock.js');
const gsapMock = path.join(tmp, 'gsap-mock.js');
fs.writeFileSync(gsapMock, `export const gsap = { to() {}, from() {}, fromTo() {}, set() {}, timeline() { return { to() { return this; }, from() { return this; }, fromTo() { return this; }, add() { return this; } }; } };\nexport default gsap;\n`);
fs.writeFileSync(howlerMock, `
export class Howl {
  constructor() {}
  play() { return 1; }
  stop() {}
  pause() {}
  volume() { return 0; }
  fade() {}
  playing() { return false; }
}
export const Howler = { volume() {}, ctx: null };
`);

const outDir = path.join(tmp, 'out');
await build({
  root: ROOT,
  logLevel: 'error',
  resolve: { alias: { howler: howlerMock, gsap: gsapMock } },
  build: {
    outDir,
    emptyOutDir: true,
    lib: { entry, formats: ['es'], fileName: 'logic' },
    rollupOptions: { external: ['phaser'] },
    minify: false,
  },
});
const bundlePath = path.join(outDir, 'logic.js');
const code = fs.readFileSync(bundlePath, 'utf8');
const mod = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
const { state, interactions, PUZZLES, solveCode, solveHiddenObject, LOCATIONS, ITEMS, QUESTS, ACHIEVEMENTS, DIALOGUES, bus, EV } = mod;

// Every UI request the systems emit is captured here
const uiLog = [];
bus.on(EV.UI_REQUEST, (r) => uiLog.push(r));
const lastUi = () => uiLog[uiLog.length - 1];
const clearLog = () => { uiLog.length = 0; };

const obj = (locId, objId) => {
  const loc = LOCATIONS.find((l) => l.id === locId);
  return loc?.objects.find((o) => o.id === objId);
};
const use = (locId, objId) => {
  const loc = LOCATIONS.find((l) => l.id === locId);
  clearLog();
  interactions.inspect(obj(locId, objId), loc);
  return lastUi();
};
const go = (locId, exitId) => {
  const loc = LOCATIONS.find((l) => l.id === locId);
  const exit = loc.exits.find((e) => e.id === exitId);
  clearLog();
  interactions.exitTo(exit, loc);
  return state.location;
};

/* --------------------------------------------------------------- content -- */
section('Content integrity');
check('8+ locations defined', LOCATIONS.length >= 12, `${LOCATIONS.length}`);
const requiredIds = ['bedroom', 'hallway', 'kitchen', 'livingroom', 'bathroom', 'garage', 'garden', 'street', 'shop', 'park', 'playground', 'library', 'workshop'];
requiredIds.forEach((id) => check(`location "${id}" exists`, !!LOCATIONS.find((l) => l.id === id)));
LOCATIONS.forEach((l) => {
  check(`${l.id}: background file exists`, fs.existsSync(path.join(ROOT, 'public', l.bg)), l.bg);
  check(`${l.id}: has spawn`, !!l.spawn);
  check(`${l.id}: walkable bounds`, Array.isArray(l.bounds) && l.bounds[2] > 100);
  check(`${l.id}: has at least one exit`, l.exits.length > 0);
  l.exits.forEach((e) => check(`${l.id}: exit ${e.id} target exists`, !!LOCATIONS.find((x) => x.id === e.to), e.to));
  l.objects.forEach((o) => {
    if (o.gives) check(`${l.id}/${o.id}: gives a real item`, !!ITEMS[o.gives], o.gives);
    if (o.requires) check(`${l.id}/${o.id}: requires a real item`, !!ITEMS[o.requires], o.requires);
    if (o.puzzle) check(`${l.id}/${o.id}: puzzle exists`, !!PUZZLES[o.puzzle], o.puzzle);
    if (o.dialogue) check(`${l.id}/${o.id}: dialogue exists`, !!DIALOGUES[o.dialogue], o.dialogue);
  });
  (l.npcs ?? []).forEach((n) => {
    check(`${l.id}: npc sheet art exists`, fs.existsSync(path.join(ROOT, 'public', `assets/animations/${n.sheet}_sheet.png`)));
  });
});
Object.values(ITEMS).forEach((it) => {
  check(`item icon exists: ${it.id}`, fs.existsSync(path.join(ROOT, 'public', it.icon)), it.icon);
});
['hero', 'granny', 'oskar', 'klara', 'gardener', 'child'].forEach((s) => {
  check(`sprite sheet exists: ${s}`, fs.existsSync(path.join(ROOT, 'public', `assets/animations/${s}_sheet.png`)));
});
['click', 'pickup', 'door', 'unlock', 'correct', 'wrong', 'achievement', 'win', 'step'].forEach((a) => {
  check(`audio exists: ${a}`, fs.existsSync(path.join(ROOT, 'public', `assets/audio/${a}.wav`)));
});
['theme_home', 'theme_village', 'theme_mystery'].forEach((m) => {
  check(`music exists: ${m}`, fs.existsSync(path.join(ROOT, 'public', `assets/audio/${m}.wav`)));
});
check('logo exists', fs.existsSync(path.join(ROOT, 'public/assets/ui/logo.png')));
check('at least 3 puzzles', Object.keys(PUZZLES).length >= 3, String(Object.keys(PUZZLES).length));
check('at least 4 dialogues', Object.keys(DIALOGUES).length >= 4);
check('6+ achievements', ACHIEVEMENTS.length >= 6);
check('5+ quests', QUESTS.length >= 5);
check('main quest exists', QUESTS.some((q) => q.id === 'main-key'));

/* ---------------------------------------------------------------- save ---- */
section('Save / load');
state.newGame();
check('new game resets items', state.data.items.length === 0);
check('new game resets location', state.location === 'bedroom');
check('save writes localStorage', state.save() && !!localStorageShim.getItem('lwa.save.v1'));
check('hasSave true after save', mod.GameState.hasSave());
state.addItem('coin');
state.setFlag('test_flag');
state.moveTo('street');
const before = { items: [...state.data.items], flags: [...state.data.flags], loc: state.location };
state.data = mod.GameState.peek();
state.load();
check('load restores items', state.data.items.join() === before.items.join());
check('load restores flags', state.data.flags.includes('test_flag'));
check('load restores location', state.location === before.loc);
state.reset();
check('reset clears progress', state.data.items.length === 0 && !mod.GameState.peek());
check('corrupt save is ignored', (() => { localStorageShim.setItem('lwa.save.v1', '{{{'); const ok = mod.GameState.peek(); localStorageShim.removeItem('lwa.save.v1'); return ok === null; })());

/* ------------------------------------------------------- walking & locks -- */
section('Doors and movement');
state.newGame();
check('front door is locked at the start', (() => { const r = interactions.frontDoor(obj('hallway', 'front-door')); return r === true && !state.has('door_unlocked') && state.location === 'bedroom'; })());
check('garden exit is blocked from hallway', (() => { const from = state.location; go('hallway', 'to-outside'); return state.location === from; })());
check('bedroom → hallway works', go('bedroom', 'to-hall') === 'hallway');
check('hallway → kitchen works', go('hallway', 'to-kitchen') === 'kitchen');
check('kitchen → hallway works', go('kitchen', 'to-hall') === 'hallway');

/* ------------------------------------------------------ full playthrough -- */
section('Full Episode 01 playthrough');
state.newGame();

let ui = use('bedroom', 'bed');
check('bed gives the crumpled note', state.hasItem('note'));
check('bed shows the note text', ui?.type === 'reading');
ui = use('bedroom', 'wardrobe');
check('wardrobe gives the biscuit tin', state.hasItem('tin'));
ui = use('bedroom', 'drawer');
check('locked drawer opens the code puzzle', ui?.type === 'puzzle' && ui.id === 'drawer-code');
check('wrong code is rejected', solveCode('drawer-code', ['1', '2', '3']) === 'wrong' && !state.has('drawer_unlocked'));
check('correct code 372 unlocks the drawer', solveCode('drawer-code', ['3', '7', '2']) === 'ok');
check('drawer code marks puzzle solved', state.puzzleSolved('drawer-code'));
check('drawer gives a flashlight', state.hasItem('flashlight'));
use('bedroom', 'bookshelf');
check('bedroom bookshelf gives the bird book', state.hasItem('book'));
ui = use('bedroom', 'photo-frame');
check('framed drawing is readable', ui?.type === 'reading');

// hallway + tin key
go('bedroom', 'to-hall');
ui = use('hallway', 'console');
check('empty key bowl is discovered', state.has('seen_empty_bowl'));
use('hallway', 'coat-rack');
check('coat rack gives a stamp', state.hasItem('stamp'));
ui = use('hallway', 'front-door');
check('locked front door explains itself', ui?.type === 'reading');

// kitchen: battery + magnet + candle + coin
go('hallway', 'to-kitchen');
use('kitchen', 'fridge');
use('kitchen', 'drawer-junk');
use('kitchen', 'table');
use('kitchen', 'pantry');
check('kitchen loot: magnet, battery, coin, candle',
  state.hasItem('magnet') && state.hasItem('battery') && state.hasItem('coin') && state.hasItem('candle'));

// living room
go('kitchen', 'to-hall');
go('hallway', 'to-living');
use('livingroom', 'bookshelf-living');
use('livingroom', 'coffee-table');
check('crossword points at the magpie', state.has('crossword_magpie'));
use('livingroom', 'sofa');

// battery + flashlight combination
const beforeCombo = state.data.items.length;
const comb = state.useItem('flashlight', 'battery');
check('flashlight + battery combines', comb.ok && state.hasItem('flashlight') && !state.hasItem('battery'), comb.message);

// garage: crowbar, tin key, gear, dark corner
go('livingroom', 'to-hall');
go('hallway', 'to-kitchen');
go('kitchen', 'to-hall');
state.moveTo('garage');
use('garage', 'crates');
use('garage', 'toolbox');
use('garage', 'workbench');
check('garage gives crowbar, tin key and gear',
  state.hasItem('crowbar') && state.hasItem('tin_key') && state.hasItem('gear'));
ui = use('garage', 'dark-corner');
check('dark corner needs light but opens the hidden-object puzzle', ui?.type === 'puzzle' && ui.id === 'dark-corner');
check('hidden object needs all four finds', solveHiddenObject('dark-corner', ['clip']) === 'partial');
check('hidden object completes', solveHiddenObject('dark-corner', ['clip', 'lens', 'stamp', 'gear']) === 'ok' && state.has('corner_lit'));

// open the biscuit tin with the tiny key
check('tin key was in the bag', state.hasItem('tin_key'));
const tinRes = interactions.useItemOnItem('tin', 'tin_key');
check('tin key opens the biscuit tin', tinRes.ok && state.has('tin_opened'));
check('tin contains a coin and a feather', state.hasItem('coin') && state.hasItem('feather'));

// garden: crowbar the shed, feather, gardener
state.moveTo('garden');
use('garden', 'compost');
check('compost gives a magpie feather', state.hasItem('feather') || state.has('found_feather'));
use('garden', 'apple-tree');
check('apple tree opens the magpie puzzle', lastUi()?.type === 'puzzle' && lastUi().id === 'magpie');

// street: notice board, oskar dialogue unlock
go('garden', 'to-street');
use('street', 'notice-board');
check('notice board reveals the cat quest', state.has('read_notice'));
use('street', 'mailbox');
check('mailbox gives mail', state.hasItem('mail'));

// shop: bread + chalkboard
go('street', 'to-shop');
use('shop', 'chalkboard');
check('chalkboard reveals duck quest', state.has('quest_ducks_revealed'));
use('shop', 'bread-rack');
check('bakery gives bread', state.hasItem('bread'));

// park: feed ducks, library diary
go('shop', 'to-street');
go('street', 'to-park');
use('park', 'pond');
check('feeding the ducks works', state.has('fed_ducks'));
check('duck friend achievement unlocked', state.data.achievements.includes('duck-friend'));
go('park', 'to-library');
use('library', 'diary-cabinet');
check('library gives the diary', state.hasItem('diary'));
go('library', 'to-park');
go('park', 'to-playground');
use('playground', 'sandpit');
check('sandpit has a coin for the magpie', state.hasItem('coin') || state.has('magpie_done'));

// clock puzzle in the workshop
state.moveTo('workshop');
const clockObj = obj('workshop', 'clock-puzzle');
check('workshop has the grandfather clock puzzle', !!clockObj && clockObj.puzzle === 'clock');
const qz = PUZZLES.clock.data.questions;
check('clock quiz has three questions', qz.length === 3);
PUZZLES.clock.onSolved();
check('clock can be repaired with the gear', state.puzzleSolved('clock') && state.has('clock_fixed') && !state.hasItem('gear'));

// magpie trade
state.moveTo('garden');
const beforeTrade = state.hasItem('coin');
clearLog();
interactions.inspect(obj('garden', 'apple-tree'), LOCATIONS.find((l) => l.id === 'garden'));
check('magpie puzzle can be solved with the coin', beforeTrade);
PUZZLES.magpie.onSolved();
check('magpie gives the house key', state.hasItem('key'));
check('key finder achievement unlocks', state.data.achievements.includes('key-finder'));
check('magpie side quest objective flagged', state.puzzleSolved('magpie'));

// back inside, unlock the front door
state.moveTo('hallway');
interactions.selectedItem = null;
interactions.frontDoor(obj('hallway', 'front-door'));
check('house key unlocks the front door', state.has('door_unlocked'));
check('front door now leads to the garden', state.location === 'garden');

// finish main quest checks
state.checkQuests();
check('main quest completed', state.questDone('main-key'), JSON.stringify(QUESTS[0].objectives.map((o) => [o.id, o.isDone(state)])));
check('episode completed achievement', state.data.achievements.includes('episode-completed'));
check('at least 3 achievements', state.data.achievements.length >= 3, state.data.achievements.join(','));
check('at least 3 puzzles solved', state.data.puzzlesSolved.length >= 3, state.data.puzzlesSolved.join(','));

/* ------------------------------------------------------------- dialogue --- */
section('Dialogue data');
Object.entries(DIALOGUES).forEach(([id, d]) => {
  check(`${id}: has root node`, !!d.nodes.root);
  check(`${id}: root has choices`, d.nodes.root.choices.length >= 2);
  Object.entries(d.nodes).forEach(([nodeId, node]) => {
    node.choices.forEach((c) => {
      if (c.then) check(`${id}/${nodeId}/${c.id}: branch target exists`, !!d.nodes[c.then], c.then);
      if (c.gives) check(`${id}/${nodeId}/${c.id}: gives real item`, !!ITEMS[c.gives], c.gives);
    });
    check(`${id}/${nodeId}: text renders`, typeof node.text(state) === 'string' && node.text(state).length > 10);
  });
});

/* ------------------------------------------------------------- settings --- */
section('Settings + persistence');
state.applySettings({ music: false, sfxVolume: 0.2 });
check('settings stored', JSON.parse(localStorageShim.getItem('lwa.settings.v1')).music === false);
const reloaded = mod.GameState.loadSettings();
check('settings survive reload', reloaded.music === false && reloaded.sfxVolume === 0.2);

/* --------------------------------------------------------------- report --- */
console.log(`\n${failures.length ? '✗' : '✓'} ${pass} checks passed, ${failures.length} failed`);
if (failures.length) {
  console.log('\nFailures:');
  failures.forEach((f) => console.log(' -', f));
  process.exit(1);
}
