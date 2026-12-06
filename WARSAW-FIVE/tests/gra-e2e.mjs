#!/usr/bin/env node
/**
 * Test end-to-end strony gry (gra.html) w jsdom.
 *
 *   node tests/gra-e2e.mjs                 # serwer startuje sam na porcie 5311
 *   node tests/gra-e2e.mjs http://…/       # test pod wskazanym adresem
 *
 * Sprawdza: dane segregacji, render sekcji, wybór bohatera, wejście do lokacji,
 * zbieranie punktów, budżet, zmianę aktu, lightbox i to, że każdy plik graficzny
 * wskazany przez dane istnieje na dysku.
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const jsdomPaths = [
  pathToFileURL(path.join(ROOT, 'node_modules', 'jsdom', 'lib', 'api.js')).href,
  pathToFileURL(path.join(ROOT, '..', 'node_modules', 'jsdom', 'lib', 'api.js')).href,
  'file:///home/user/01/IMAGE-STUDIO/node_modules/jsdom/lib/api.js',
  'file:///tmp/node_modules/jsdom/lib/api.js',
];
let JSDOM = null;
for (const p of jsdomPaths) {
  try { ({ JSDOM } = await import(p)); break; } catch { /* next */ }
}
if (!JSDOM) {
  console.error('Brak jsdom. Uruchom: npm i jsdom (w katalogu WARSAW-FIVE).');
  process.exit(2);
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

/** Serwer statyczny, gdy nie podano adresu. */
function serwer(port) {
  return new Promise((resolve) => {
    const s = http.createServer((req, res) => {
      const url = decodeURIComponent((req.url || '/').split('?')[0]);
      let file = path.join(ROOT, url);
      if (url.endsWith('/')) file = path.join(file, 'index.html');
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404); res.end('404'); return;
      }
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    s.listen(port, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${port}/`, close: () => s.close() }));
  });
}

const zewnetrzny = process.argv[2];
const srv = zewnetrzny ? null : await serwer(5311);
const BASE = zewnetrzny || srv.url;

let ok = 0;
const bledy = [];
const sprawdz = (warunek, opis) => { if (warunek) ok++; else bledy.push(opis); };

const html = await (await fetch(`${BASE}gra.html`)).text();
const dom = new JSDOM(html.replace(/<script[^>]*src="js\/gra\.js"[^>]*><\/script>/, ''), {
  url: `${BASE}gra.html`,
  pretendToBeVisual: true,
});
const { window } = dom;
const { document } = window;

window.matchMedia = () => ({ matches: false, addEventListener() {} });
window.HTMLElement.prototype.scrollIntoView = () => {};
window.Element.prototype.setPointerCapture = () => {};
window.Element.prototype.releasePointerCapture = () => {};
window.Element.prototype.getBoundingClientRect = function () {
  return { x: 0, y: 0, left: 0, top: 0, right: 1200, bottom: 675, width: 1200, height: 675, toJSON() {} };
};
window.PointerEvent = window.PointerEvent || class PointerEvent extends window.MouseEvent {};

globalThis.window = window;
globalThis.document = document;
globalThis.localStorage = window.localStorage;
globalThis.HTMLElement = window.HTMLElement;
globalThis.Node = window.Node;
globalThis.Element = window.Element;
globalThis.requestAnimationFrame = (fn) => setTimeout(fn, 16);
globalThis.Audio = undefined;

// fetch wewnątrz jsdom → zwykły fetch Node z absolutnym URL
const prawdziwyFetch = globalThis.fetch;
globalThis.fetch = (u, o) => prawdziwyFetch(typeof u === 'string' && u.startsWith('http') ? u : new URL(u, BASE).href, o);
window.fetch = globalThis.fetch;

// ── dane na dysku
const seg = JSON.parse(fs.readFileSync(path.join(ROOT, 'seg/index.json'), 'utf8'));
const projekt = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/project.json'), 'utf8'));
const wszystkie = [];
for (const [akt, dz] of Object.entries(seg.akty)) {
  for (const [dzielnica, kat] of Object.entries(dz)) {
    for (const [kategoria, lista] of Object.entries(kat)) lista.forEach((p) => wszystkie.push({ ...p, akt, dzielnica, kategoria }));
  }
}
sprawdz(wszystkie.length > 80, `seg/index.json ma pozycje (${wszystkie.length})`);
sprawdz(Object.keys(seg.akty).length === 4, '4 akty w segregacji');
const brakujace = wszystkie.filter((p) => !fs.existsSync(path.join(ROOT, p.webp)));
sprawdz(brakujace.length === 0, `wszystkie pliki webp z indeksu istnieją (brak: ${brakujace.length})`);

// postacie i lokacje z projektu
const zosia = projekt.characters.find((c) => c.id === 'zosia');
const kuba = projekt.characters.find((c) => c.id === 'kuba');
sprawdz(Boolean(zosia && kuba), 'Zosia i Kuba są w project.json');
for (const c of [zosia, kuba]) {
  sprawdz(fs.existsSync(path.join(ROOT, 'chars', `${c.slug}-portrait-320.webp`)), `portret ${c.shortName} istnieje`);
  sprawdz(fs.existsSync(path.join(ROOT, 'chars', `${c.slug}-portrait.webp`)), `duży portret ${c.shortName} istnieje`);
}
const praga = projekt.locations.filter((l) => l.district === 'Praga');
const srodm = projekt.locations.filter((l) => l.district === 'Śródmieście');
sprawdz(praga.length >= 3, `lokalizacje Praga (${praga.length})`);
sprawdz(srodm.length >= 3, `lokalizacje Śródmieście (${srodm.length})`);
for (const l of [...praga, ...srodm]) {
  const baza = (l.file || l.image).split('/').pop().replace(/\.png$/i, '');
  sprawdz(fs.existsSync(path.join(ROOT, 'loc', `${baza}.webp`)), `tło lokacji ${l.name} istnieje`);
}

// ── uruchom stronę
await import(pathToFileURL(path.join(ROOT, 'js', 'gra.js')).href).catch((e) => bledy.push(`import gra.js: ${e.message}`));
window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
await new Promise((r) => setTimeout(r, 400));

const d = document;
sprawdz(d.querySelectorAll('#castGrid .cast-card').length === 5, `karty bohaterów (${d.querySelectorAll('#castGrid .cast-card').length})`);
sprawdz(d.querySelectorAll('#locGrid .loc-card').length >= 20, `karty lokacji (${d.querySelectorAll('#locGrid .loc-card').length})`);
// 37 unikalnych grafik (12 scen + 20 lokacji + 5 portretów); te same pliki leżą w kilku aktach
sprawdz(d.querySelectorAll('#galleryGrid figure').length === 37, `kafle segregacji (${d.querySelectorAll('#galleryGrid figure').length})`);
sprawdz(d.querySelectorAll('#galleryFilter .chip').length === 4, 'filtry kategorii (wszystko + 3)');
sprawdz(d.querySelector('#galleryFilter .chip').textContent.includes('(37)'), 'licznik w filtrze galerii');
sprawdz(d.querySelectorAll('#actsGrid .act-card').length === 4, '4 karty aktów');
// plansza ma 8 kafli i musi mieć obie dzielnice (regresja: 7 Pragi wypychało Śródmieście)
{
  const pokoje = window.WF_GRA.gra.pokoje();
  const dzielnice = new Set(pokoje.map((p) => p.dzielnica));
  sprawdz(pokoje.length === 8, `8 kafli planszy (${pokoje.length})`);
  sprawdz(dzielnice.has('Praga') && dzielnice.has('Śródmieście'), `obie dzielnice na planszy (${[...dzielnice].join(', ')})`);
}
sprawdz(d.querySelectorAll('#sceneRows .scene-row').length === 12, `12 wierszy scen (${d.querySelectorAll('#sceneRows .scene-row').length})`);
// scena 05 musi być przed 06 — kolejność wierszy idzie za numerem sceny, nie za kolejnością aktów w JSON
sprawdz(
  [...d.querySelectorAll('#sceneRows .scene-row')].map((r) => r.dataset.zoom).join('|').includes('scene-05-the-river-keeps-it.webp|seg') &&
    [...d.querySelectorAll('#sceneRows .scene-row')].findIndex((r) => r.dataset.zoom.includes('scene-05')) <
      [...d.querySelectorAll('#sceneRows .scene-row')].findIndex((r) => r.dataset.zoom.includes('scene-06')),
  'kolejność scen 05 przed 06'
);
// akt II musi mieć własne sceny (regresja: dzielenie numeru aktu przez 3 wrzucało je do Aktu I)
const akty = d.querySelectorAll('#actsGrid .act-card');
sprawdz(akty.length === 4 && akty[1].textContent.includes('pozycji'), 'karty aktów z licznikami');
sprawdz(d.querySelector('#artCount').textContent !== '—', 'licznik grafik uzupełniony');

// filtr dzielnic
const chipPraga = Array.from(d.querySelectorAll('#locFilter .chip')).find((c) => c.dataset.dz === 'Praga');
chipPraga.click();
sprawdz(d.querySelectorAll('#locGrid .loc-card').length === praga.length, 'filtr „Praga” zawęża listę lokacji');

// wybór bohatera
d.querySelector('#castGrid [data-postac="zosia"]').click();
sprawdz(JSON.parse(d.defaultView.localStorage.getItem('wf-gra-v1')).postac === 'zosia', 'wybór Zosi zapisany');
d.querySelector('#castGrid [data-postac="kuba"]').click();
sprawdz(JSON.parse(d.defaultView.localStorage.getItem('wf-gra-v1')).postac === 'kuba', 'wybór Kuby zapisany');

// start gry
d.querySelector('#graStartInline').click();
await new Promise((r) => setTimeout(r, 120));
sprawdz(d.querySelector('#graStart').hasAttribute('hidden'), 'ekran startowy znika po starcie');
sprawdz(d.querySelectorAll('#graSpots .spot').length >= 2, `hotspoty w grze (${d.querySelectorAll('#graSpots .spot').length})`);
sprawdz(d.querySelector('#graPostac').src.includes('kuba-nowak'), 'postać w grze to wybrany bohater');

// zbieranie punktu → budżet
const przed = Number(String(d.querySelector('#graBudzet').textContent).replace(/\D/g, ''));
d.querySelectorAll('#graSpots .spot')[0].click();
await new Promise((r) => setTimeout(r, 120));
const po = Number(String(d.querySelector('#graBudzet').textContent).replace(/\D/g, ''));
sprawdz(po > przed, `budżet rośnie po zebraniu punktu (${przed} → ${po})`);
sprawdz(d.querySelectorAll('#graBag .slot--full').length === 1, 'przedmiot trafia do teczki');

// zmiana aktu → inne hotspoty
const aktSel = d.querySelector('#graAkt');
aktSel.value = 'akt-3';
aktSel.dispatchEvent(new window.Event('change', { bubbles: true }));
await new Promise((r) => setTimeout(r, 60));
sprawdz(d.querySelectorAll('#graSpots .spot').length >= 1, 'po zmianie aktu hotspoty są nadal dostępne');

// wyjście do innej lokacji
const wyjscie = d.querySelector('#graExits .exit-btn');
sprawdz(Boolean(wyjscie), 'są przyciski wyjść');
if (wyjscie) {
  const tytulPrzed = d.querySelector('#graTytul').textContent;
  wyjscie.click();
  await new Promise((r) => setTimeout(r, 80));
  sprawdz(d.querySelector('#graTytul').textContent !== tytulPrzed, `przejście zmienia tytuł lokacji (${tytulPrzed} → ${d.querySelector('#graTytul').textContent})`);
}

// lightbox
const fig = d.querySelector('#galleryGrid figure');
fig.click();
sprawdz(!d.querySelector('#lightbox').hidden, 'lightbox otwiera się po kliknięciu kadru');
d.querySelector('#lbClose').click();
sprawdz(d.querySelector('#lightbox').hidden, 'lightbox zamyka się');

// reset
d.querySelector('#graReset').click();
await new Promise((r) => setTimeout(r, 60));
sprawdz(String(d.querySelector('#graBudzet').textContent).startsWith('0'), 'reset czyści budżet');

srv?.close();
window.close?.();
console.log(`\n✓ testy OK: ${ok}`);
if (bledy.length) {
  console.log(`✗ błędy: ${bledy.length}`);
  bledy.forEach((b) => console.log('  -', b));
  process.exit(1);
}
console.log('Gra działa.\n');
process.exit(0);
