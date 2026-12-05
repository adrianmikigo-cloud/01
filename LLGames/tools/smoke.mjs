#!/usr/bin/env node
/**
 * Test dymny LLGames w jsdom: sprawdza render list, otwarcie pokoju, hotspot, plecak i wyjścia.
 * Uruchomienie: node tools/smoke.mjs   (wymaga `npm i jsdom` — tylko do testów)
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(__dirname);

// jsdom szukamy lokalnie, a jeśli go brak — w katalogu zależności poza repo
const jsdomPaths = [
  'jsdom',
  pathToFileURL(path.join(ROOT, 'node_modules', 'jsdom', 'lib', 'api.js')).href,
  pathToFileURL(path.join(os.tmpdir(), 'node_modules', 'jsdom', 'lib', 'api.js')).href,
  'file:///tmp/node_modules/jsdom/lib/api.js',
];
let JSDOM = null;
for (const p of jsdomPaths) {
  try {
    ({ JSDOM } = await import(p));
    break;
  } catch {
    /* próbujemy następną ścieżkę */
  }
}
if (!JSDOM) {
  console.error('Brak modułu jsdom. Zainstaluj go: npm install (w katalogu LLGames).');
  process.exit(2);
}

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const bledy = [];
const ok = [];
const dom = new JSDOM(html, { url: 'http://localhost/LLGames/index.html', pretendToBeVisual: true });

// minimalne braki jsdom
dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
dom.window.matchMedia = () => ({ matches: false, addEventListener() {} });
dom.window.requestFullscreen = () => {};
dom.window.HTMLElement.prototype.scrollIntoView = () => {};
dom.window.Element.prototype.setPointerCapture = () => {};
dom.window.Element.prototype.releasePointerCapture = () => {};
dom.window.Element.prototype.getBoundingClientRect = function () {
  return { x: 0, y: 0, left: 0, top: 0, right: 1200, bottom: 750, width: 1200, height: 750 };
};
dom.window.PointerEvent = dom.window.PointerEvent || class PointerEvent extends dom.window.MouseEvent {};
global.requestAnimationFrame = (fn) => setTimeout(fn, 16);
global.cancelAnimationFrame = (id) => clearTimeout(id);

const { window } = dom;
global.window = window;
global.document = window.document;
global.localStorage = window.localStorage;
global.HTMLElement = window.HTMLElement;
global.Node = window.Node;
global.Audio = undefined;
global.AudioContext = undefined;

// import modułów danych bezpośrednio (Node ESM)
const chr = await import(pathToFileURL(path.join(ROOT, 'js/chr.js')).href);
const itm = await import(pathToFileURL(path.join(ROOT, 'js/itm.js')).href);
const rms = await import(pathToFileURL(path.join(ROOT, 'js/rms.js')).href);
const wld = await import(pathToFileURL(path.join(ROOT, 'js/wld.js')).href);

function sprawdz(warunek, opis) {
  if (warunek) ok.push(opis);
  else bledy.push(opis);
}

// ── 1. dane
for (const [id, c] of Object.entries(chr.CHR)) {
  sprawdz(fs.existsSync(path.join(ROOT, 'chr', `${id}-radosc.svg`)), `postać ${c.imi}: plik grafiki istnieje`);
  for (const e of chr.EMO) {
    sprawdz(fs.existsSync(path.join(ROOT, 'chr', `${id}-${e}.svg`)), `postać ${c.imi}: emocja ${e}`);
  }
}
for (const [id, r] of Object.entries(rms.RMS)) {
  sprawdz(fs.existsSync(path.join(ROOT, 'rms', `${id}.svg`)), `pomieszczenie ${r.nazwa}: tło istnieje`);
  sprawdz(r.hotspoty.length >= 3, `pomieszczenie ${r.nazwa}: min. 3 hotspoty (${r.hotspoty.length})`);
  sprawdz(r.hotspoty.length <= 6, `pomieszczenie ${r.nazwa}: max. 6 hotspotów (${r.hotspoty.length})`);
  for (const h of r.hotspoty) {
    sprawdz(!!itm.ITM[h.ikona], `hotspot ${h.id} w ${id}: ikona ${h.ikona} istnieje w itm.js`);
    sprawdz(fs.existsSync(path.join(ROOT, 'itm', `${h.ikona}.svg`)), `hotspot ${h.id}: plik ikony itm/${h.ikona}.svg`);
    if (h.przedmiot) sprawdz(!!itm.ITM[h.przedmiot], `hotspot ${h.id}: przedmiot ${h.przedmiot} w itm.js`);
  }
  for (const w of rms.WYJSCIA[id] || []) {
    sprawdz(!!rms.RMS[w], `wyjście z ${id} → ${w} istnieje`);
  }
}
for (const o of wld.OBSZARY) {
  sprawdz(o.pomieszczenia.length >= 2, `obszar ${o.nazwa}: min. 2 pomieszczenia`);
  for (const p of o.pomieszczenia) sprawdz(!!rms.RMS[p], `obszar ${o.nazwa}: pomieszczenie ${p} istnieje`);
}
for (const [id, i] of Object.entries(itm.ITM)) {
  sprawdz(fs.existsSync(path.join(ROOT, 'itm', `${id}.svg`)), `przedmiot ${i.nazwa}: ikona itm/${id}.svg`);
  sprawdz(typeof i.zdanie === 'string' && i.zdanie.length > 3, `przedmiot ${i.nazwa}: ma zdanie`);
}
sprawdz(Object.keys(itm.ITM).length >= 20, `min. 20 przedmiotów (${Object.keys(itm.ITM).length})`);
// symetria wyjść
for (const [a, lista] of Object.entries(rms.WYJSCIA)) {
  for (const b of lista) {
    sprawdz((rms.WYJSCIA[b] || []).includes(a), `wyjście ${a} ↔ ${b} jest dwukierunkowe`);
  }
}

// ── 2. render strony (import main.js po ustawieniu globali)
window.eval('window.__ll = true');
await import(pathToFileURL(path.join(ROOT, 'js/main.js')).href).catch((e) => {
  bledy.push(`import main.js: ${e.message}`);
});
// jsdom nie odpala DOMContentLoaded po imporcie modułu — robimy to ręcznie
window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
await new Promise((r) => setTimeout(r, 120));

const d = window.document;
sprawdz(d.querySelectorAll('#charsGrid .char').length === 4, 'renderuje 4 karty postaci');
sprawdz(d.querySelectorAll('#areasGrid .area').length === 4, 'renderuje 4 obszary świata');
sprawdz(d.querySelectorAll('#galleryGrid .thumb').length === 16, 'renderuje 16 miniatur pomieszczeń');

// wybór postaci
d.querySelectorAll('#charsGrid .char')[0].click();
sprawdz(JSON.parse(window.localStorage.getItem('llgames-stan-v1') || '{}').postac === 'mila', 'klik w postać zapisuje wybór');

// start gry
d.querySelector('#btnStart').click();
sprawdz(d.querySelector('#room').hidden === false, 'przycisk „Zaczynamy” otwiera pokój');

// hotspot
const przedmiotyPrzed = d.querySelectorAll('#roomHotspots .hotspot').length;
sprawdz(przedmiotyPrzed >= 3, `pokój ma hotspoty (${przedmiotyPrzed})`);
d.querySelectorAll('#roomHotspots .hotspot')[1].click();
const stanPoHotspocie = JSON.parse(window.localStorage.getItem('llgames-stan-v1') || '{}');
sprawdz(Array.isArray(stanPoHotspocie.plecak), 'stan ma plecak');
sprawdz(d.querySelectorAll('#bagSlots .slot').length === 5, 'plecak ma 5 slotów');

// wyjścia
sprawdz(d.querySelectorAll('#exits .exit').length >= 1, 'pokój ma przyciski wyjść');
const celId = rms.WYJSCIA.kuchnia[0];
d.querySelectorAll('#exits .exit')[0].click();
sprawdz(d.querySelector('#roomName').textContent === rms.RMS[celId].nazwa, 'przejście do sąsiedniego pokoju działa');

// ── sterowanie postacią
const charBox = d.querySelector('#roomChar');
sprawdz(!!charBox, 'postać jest w pokoju (element #roomChar)');
sprawdz(!!d.querySelector('#roomFloor'), 'istnieje strefa podłogi do chodzenia');
const pozPrzed = JSON.parse(window.localStorage.getItem('llgames-stan-v1') || '{}').poz || {};

// dotknięcie podłogi przesuwa postać i zapisuje pozycję
const floor = d.querySelector('#roomFloor');
const evDown = new window.PointerEvent('pointerdown', { clientX: 900, clientY: 600, bubbles: true });
floor.dispatchEvent(evDown);
const stanPoKroku = JSON.parse(window.localStorage.getItem('llgames-stan-v1') || '{}');
const pozPo = stanPoKroku.poz || {};
sprawdz(Object.keys(pozPo).length >= 1, 'dotknięcie podłogi zapisuje pozycję postaci');
sprawdz(pozPo[stanPoKroku.pokoj] > 50, `postać poszła w prawo (${pozPo[stanPoKroku.pokoj]}%)`);
sprawdz(charBox.style.left !== '', 'postać ma ustawioną pozycję CSS left');

// klawiatura: strzałka w lewo cofa postać
const przed = Number(String(charBox.style.left).replace('%', ''));
d.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
const po = Number(String(charBox.style.left).replace('%', ''));
sprawdz(po < przed, `strzałka ← przesuwa postać (${przed}% → ${po}%)`);

// przeciąganie: pointerdown + pointermove na postaci
charBox.dispatchEvent(new window.PointerEvent('pointerdown', { clientX: 500, clientY: 600, bubbles: true }));
charBox.dispatchEvent(new window.PointerEvent('pointermove', { clientX: 200, clientY: 600, bubbles: true }));
charBox.dispatchEvent(new window.PointerEvent('pointerup', { clientX: 200, clientY: 600, bubbles: true }));
const poDrag = Number(String(charBox.style.left).replace('%', ''));
sprawdz(poDrag < po, `przeciąganie postaci działa (${po}% → ${poDrag}%)`);

// hotspot nadal reaguje (klik po podejściu)
d.querySelectorAll('#roomHotspots .hotspot')[0].click();
await new Promise((r) => setTimeout(r, 200));
sprawdz(!d.querySelector('#toast').hidden || d.querySelectorAll('#bagSlots .slot--full').length >= 1, 'klik w hotspot daje reakcję');

// powrót
d.querySelector('#btnBack').click();
sprawdz(d.querySelector('#room').hidden === true, 'przycisk „Wróć” zamyka pokój');

console.log(`\n✓ testy OK: ${ok.length}`);
if (bledy.length) {
  console.log(`✗ błędy: ${bledy.length}`);
  bledy.forEach((b) => console.log('  -', b));
  process.exit(1);
}
console.log('Wszystko działa.\n');
