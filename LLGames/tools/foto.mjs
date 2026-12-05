#!/usr/bin/env node
/**
 * foto.mjs — porządkowanie zdjęć lokali (Praga / Śródmieście) dla nowej gry i strony.
 *
 * Bezpieczeństwo: domyślnie NIC nie kopiuje i nie usuwa. Tylko skanuje, tworzy katalogi
 * i zapisuje mapowanie. Kopiowanie wymaga jawnej flagi --copy.
 *
 * Użycie:
 *   node tools/foto.mjs --scan     # raport: co jest w bibliotece, co przypisane, czego brakuje
 *   node tools/foto.mjs --init     # tworzy strukturę foto/ (bez ruszania biblioteki)
 *   node tools/foto.mjs --map      # zapisuje foto/mapowanie.json na podstawie tabeli poniżej
 *   node tools/foto.mjs --check    # waliduje mapowanie i cenniki
 *   node tools/foto.mjs --copy     # kopiuje zdjęcia do foto/<lok>/<pom>/ (jawna decyzja!)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LL = path.dirname(__dirname);          // …/LLGames
const REPO = path.dirname(LL);               // katalog repo
const LIB = path.join(REPO, 'LokiStudio/01-WEBSITES/LOKI-STUDIO/assets/images');
const FOTO = path.join(LL, 'foto');
const MAPA = path.join(FOTO, 'mapowanie.json');

const POMIESZCZENIA = ['salon', 'kuchnia', 'sypialnia', 'lazienka', 'przedpokoj'];
const LOKALIZACJE = ['praga', 'srodmiescie'];
const NAZWY = { salon: 'Salon', kuchnia: 'Kuchnia', sypialnia: 'Sypialnia', lazienka: 'Łazienka', przedpokoj: 'Przedpokój' };

// Przypisania: plik → lokalizacja / pomieszczenie / cena (PLN, 0 = do ustalenia)
const PRZYPISANIA = [
  ['portfolio/living-ivory-oak.jpg', 'praga', 'salon', 0],
  ['portfolio/living-charcoal-stone.jpg', 'praga', 'salon', 0],
  ['portfolio/living-terracotta-pebble.jpg', 'praga', 'salon', 0],
  ['portfolio/attic-lounge.jpg', 'praga', 'salon', 0],
  ['portfolio/living-walnut-olive.jpg', 'srodmiescie', 'salon', 0],
  ['portfolio/living-warm-sand.jpg', 'srodmiescie', 'salon', 0],
  ['portfolio/living-slate-ochre.jpg', 'srodmiescie', 'salon', 0],

  ['portfolio/living-petal-gallery.jpg', 'srodmiescie', 'salon', 0],
  ['portfolio/kitchen-walnut.jpg', 'srodmiescie', 'kuchnia', 0],
  ['portfolio/kitchen-travertine.jpg', 'praga', 'kuchnia', 0],
  ['portfolio/apartment-dining.jpg', 'praga', 'kuchnia', 0],
  ['portfolio/bedroom-ivory.jpg', 'srodmiescie', 'sypialnia', 0],
  ['portfolio/bedroom-suite.jpg', 'praga', 'sypialnia', 0],
  ['portfolio/attic-study-builtin.jpg', 'praga', 'sypialnia', 0],
  ['portfolio/attic-study-minimal.jpg', 'srodmiescie', 'sypialnia', 0],
  ['portfolio/bathroom-spa.jpg', 'praga', 'lazienka', 0],
  ['portfolio/bathroom-vanity.jpg', 'srodmiescie', 'lazienka', 0],
  ['portfolio/house-terrace.jpg', 'praga', 'przedpokoj', 0],
  ['portfolio/living-ivory-oak.jpg', 'praga', 'salon', 0],
  ['details/det-dining-arch.jpg', 'srodmiescie', 'przedpokoj', 0],
  ['details/det-walnut-dining.jpg', 'praga', 'przedpokoj', 0],
  // kadry dodatkowe — do nagłówków i kart (przypisane do lokalu, bez pomieszczenia)
  ['hero/hero-01.jpg', 'praga', null, 0],
  ['hero/hero-02.jpg', 'srodmiescie', null, 0],
  ['services/svc-apartments.jpg', 'praga', null, 0],
  ['services/svc-interior.jpg', 'srodmiescie', null, 0],
];

const args = new Set(process.argv.slice(2));
const ma = (f) => args.has(f);

function istniejacyPlik(rel) {
  const abs = path.join(LIB, rel);
  return fs.existsSync(abs) ? abs : null;
}

function listaKatalogu(rel) {
  const dir = path.join(LIB, rel);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f)).sort();
}

function init() {
  fs.mkdirSync(path.join(FOTO, 'mix'), { recursive: true });
  for (const lok of LOKALIZACJE) {
    for (const pom of POMIESZCZENIA) {
      fs.mkdirSync(path.join(FOTO, lok, pom), { recursive: true });
      fs.writeFileSync(path.join(FOTO, lok, pom, '.gitkeep'), '');
    }
    const cennik = {
      lokalizacja: lok === 'praga' ? 'Praga' : 'Śródmieście',
      waluta: 'PLN',
      aktualizacja: new Date().toISOString().slice(0, 10),
      pomieszczenia: POMIESZCZENIA.map((id) => ({ id, nazwa: NAZWY[id], cena: 0, zdjec: 0 })),
    };
    fs.writeFileSync(path.join(FOTO, lok, 'cennik.json'), `${JSON.stringify(cennik, null, 2)}\n`);
  }
  console.log('✓ struktura foto/ gotowa');
}

function map() {
  fs.mkdirSync(FOTO, { recursive: true });
  const wpisy = [];
  const brakujace = [];
  for (const [plik, lok, pom, cena] of PRZYPISANIA) {
    const abs = istniejacyPlik(plik);
    if (!abs) { brakujace.push(plik); continue; }
    wpisy.push({ plik, zrodlo: `LokiStudio/01-WEBSITES/LOKI-STUDIO/assets/images/${plik}`, lokalizacja: lok, pomieszczenie: pom, cena });
  }
  const dane = {
    aktualizacja: new Date().toISOString().slice(0, 10),
    zrodlo: 'LokiStudio/01-WEBSITES/LOKI-STUDIO/assets/images',
    lokalizacje: LOKALIZACJE,
    pomieszczenia: POMIESZCZENIA,
    zdjecia: wpisy,
  };
  fs.writeFileSync(MAPA, `${JSON.stringify(dane, null, 2)}\n`);
  console.log(`✓ foto/mapowanie.json — ${wpisy.length} zdjęć przypisanych`);
  // aktualizacja liczników w cennikach (ceny zostają do uzupełnienia ręcznie)
  for (const lok of LOKALIZACJE) {
    const plik = path.join(FOTO, lok, 'cennik.json');
    if (!fs.existsSync(plik)) continue;
    const cennik = JSON.parse(fs.readFileSync(plik, 'utf8'));
    cennik.aktualizacja = dane.aktualizacja;
    for (const pom of cennik.pomieszczenia) {
      pom.zdjec = wpisy.filter((w) => w.lokalizacja === lok && w.pomieszczenie === pom.id).length;
    }
    fs.writeFileSync(plik, `${JSON.stringify(cennik, null, 2)}\n`);
  }
  if (brakujace.length) {
    console.log(`  uwaga: nie znaleziono ${brakujace.length} plików:`);
    brakujace.forEach((p) => console.log('   -', p));
  }
}

function scan() {
  console.log('Biblioteka:', path.relative(REPO, LIB));
  for (const katalog of ['portfolio', 'hero', 'services', 'details', 'materials', 'inspiration']) {
    const pliki = listaKatalogu(katalog);
    console.log(`\n${katalog}/ — ${pliki.length} plików`);
    pliki.slice(0, 12).forEach((f) => {
      const uzyty = PRZYPISANIA.find(([p]) => p === `${katalog}/${f}`);
      console.log(`  ${uzyty ? '✓' : ' '} ${f}${uzyty ? ` → ${uzyty[1]}/${uzyty[2] || '—'}` : ''}`);
    });
    if (pliki.length > 12) console.log(`  … i ${pliki.length - 12} więcej`);
  }
  const nieprzypisane = listaKatalogu('portfolio').filter((f) => !PRZYPISANIA.some(([p]) => p === `portfolio/${f}`));
  console.log(`\nNieprzypisane z portfolio/: ${nieprzypisane.length}`);
  nieprzypisane.forEach((f) => console.log('  -', f));
  console.log('\nBezpieczeństwo: --scan niczego nie zmienia. Katalogi tworzy --init, mapę zapisuje --map.');
}

function check() {
  if (!fs.existsSync(MAPA)) {
    console.log('Brak foto/mapowanie.json — uruchom najpierw: node tools/foto.mjs --map');
    process.exit(1);
  }
  const dane = JSON.parse(fs.readFileSync(MAPA, 'utf8'));
  const bledy = [];
  const licz = Object.fromEntries(LOKALIZACJE.map((l) => [l, {}]));
  for (const z of dane.zdjecia) {
    if (!LOKALIZACJE.includes(z.lokalizacja)) bledy.push(`${z.plik}: zła lokalizacja ${z.lokalizacja}`);
    if (z.pomieszczenie && !POMIESZCZENIA.includes(z.pomieszczenie)) bledy.push(`${z.plik}: złe pomieszczenie ${z.pomieszczenie}`);
    if (typeof z.cena !== 'number' || z.cena < 0) bledy.push(`${z.plik}: zła cena ${z.cena}`);
    if (z.pomieszczenie) {
      licz[z.lokalizacja][z.pomieszczenie] = (licz[z.lokalizacja][z.pomieszczenie] || 0) + 1;
    }
  }
  for (const lok of LOKALIZACJE) {
    for (const pom of POMIESZCZENIA) {
      if (!licz[lok][pom]) bledy.push(`${lok}/${pom}: brak zdjęć`);
    }
  }
  console.log(`Zdjęć w mapie: ${dane.zdjecia.length}`);
  for (const lok of LOKALIZACJE) {
    const opis = POMIESZCZENIA.map((p) => `${p}:${licz[lok][p] || 0}`).join('  ');
    console.log(`  ${lok.padEnd(12)} ${opis}`);
  }
  if (bledy.length) {
    console.log(`\n✗ ${bledy.length} problemów:`);
    bledy.forEach((b) => console.log('  -', b));
    process.exit(1);
  }
  console.log('\n✓ mapowanie spójne: każde zdjęcie ma lokalizację, pomieszczenie i cenę; każde pomieszczenie ma zdjęcia.');
}

function copy() {
  if (!fs.existsSync(MAPA)) {
    console.log('Brak mapy — najpierw --map');
    process.exit(1);
  }
  const dane = JSON.parse(fs.readFileSync(MAPA, 'utf8'));
  let n = 0;
  for (const z of dane.zdjecia) {
    if (!z.pomieszczenie) continue;
    const src = path.join(REPO, z.zrodlo);
    const dstDir = path.join(FOTO, z.lokalizacja, z.pomieszczenie);
    fs.mkdirSync(dstDir, { recursive: true });
    const nazwa = `${z.pomieszczenie}-${z.lokalizacja}-${String(++n).padStart(2, '0')}${path.extname(z.plik)}`;
    fs.copyFileSync(src, path.join(dstDir, nazwa));
  }
  console.log(`✓ skopiowano ${n} zdjęć do foto/<lokalizacja>/<pomieszczenie>/`);
}

if (ma('--init')) init();
if (ma('--map')) map();
if (ma('--scan')) scan();
if (ma('--check')) check();
if (ma('--copy')) copy();
if (!['--init', '--map', '--scan', '--check', '--copy'].some(ma)) {
  console.log('Użycie: node tools/foto.mjs [--scan|--init|--map|--check|--copy]');
}
