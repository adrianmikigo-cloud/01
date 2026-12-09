// CI gate for Faza 1 (PWA): manifests, service worker precache list and HTML wiring.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const rel = (p) => path.join(root, p.replace(/^\.\//, ''));

let fail = 0;
const bad = (msg) => {
  console.error(`[pwa-check] ${msg}`);
  fail = 1;
};

// ——— manifests: one per UI language, valid JSON, icons on disk ———
for (const lang of ['pl', 'de', 'en']) {
  const file = `manifest.${lang}.webmanifest`;
  if (!fs.existsSync(rel(`./${file}`))) {
    bad(`missing ${file}`);
    continue;
  }
  const man = JSON.parse(fs.readFileSync(rel(`./${file}`), 'utf8'));
  if (man.lang !== lang) bad(`${file}: lang must be "${lang}"`);
  if (!man.name || !man.short_name || !man.description) bad(`${file}: name/short_name/description required`);
  if (!man.start_url) bad(`${file}: start_url required`);
  if (!Array.isArray(man.icons) || man.icons.length < 2) bad(`${file}: needs at least 2 icons`);
  for (const icon of man.icons || []) {
    if (!fs.existsSync(rel(icon.src))) bad(`${file}: icon missing on disk: ${icon.src}`);
  }
  if (!man.icons?.some((i) => i.purpose === 'maskable')) bad(`${file}: needs a maskable icon`);
}

// ——— service worker: every precached asset must exist ———
const swSrc = fs.readFileSync(rel('./sw.js'), 'utf8');
const listMatch = swSrc.match(/const CORE_ASSETS = (\[[\s\S]*?\]);/);
if (!listMatch) bad('sw.js: CORE_ASSETS list not found');
else {
  // eslint-disable-next-line no-new-func
  const assets = new Function(`return ${listMatch[1]};`)();
  if (!Array.isArray(assets) || assets.length < 20) bad('sw.js: CORE_ASSETS looks too short');
  for (const a of assets) {
    if (!fs.existsSync(rel(a))) bad(`sw.js: precached asset missing: ${a}`);
  }
  for (const gameAsset of ['./js/core/mini-games.js', './js/views/math-games.js', './js/views/spiele.js']) {
    if (!assets.includes(gameAsset)) bad(`sw.js: mini-game asset is not precached: ${gameAsset}`);
  }
  console.log(`[pwa-check] sw.js precaches ${assets.length} assets (all present)`);
}

// ——— index.html wiring ———
const html = fs.readFileSync(rel('./index.html'), 'utf8');
if (!/<link rel="manifest"[^>]*id="manifestLink"/.test(html)) bad('index.html: manifest link with #manifestLink missing');
if (!/theme-color/.test(html)) bad('index.html: theme-color meta missing');

// ——— app.js registers the service worker ———
const app = fs.readFileSync(rel('./js/app.js'), 'utf8');
if (!/navigator\.serviceWorker[\s\S]{0,120}?\.register\('\.\/sw\.js'\)/.test(app))
  bad('app.js: service worker registration missing');
if (!/controllerchange/.test(app)) bad('app.js: controllerchange reload hardening missing');

// ——— new mini-game is reachable from both the hub and a direct hash route ———
const gameHub = fs.readFileSync(rel('./js/views/spiele.js'), 'utf8');
if (!/mountFahrkartenFox/.test(gameHub) || !/data-game="travel"/.test(gameHub))
  bad('spiele.js: Fahrkarten-Fuchs is not wired into the game hub');
if (!/initialGame:\s*\[[^\]]*'travel'/.test(app))
  bad('app.js: direct #spiele/travel route is not allowed');

console.log(fail ? '[pwa-check] FAILED' : '[pwa-check] manifests + service worker + wiring OK (pl/de/en)');
process.exit(fail);
