#!/usr/bin/env node
/**
 * gra-assets.mjs — przygotowuje pochodne grafiki dla scen gry (chars/, loc/, scene/, gal/).
 *
 * Zasady:
 *  - źródłem są oryginalne pliki PNG z assets/img (nigdy ich nie modyfikujemy),
 *  - wynik to zoptymalizowany WebP o stałych szerokościach,
 *  - każdy plik dostaje wpis w data/gra-manifest.json: wymiary, waga, ścieżki.
 *
 * Użycie:
 *   node tools/gra-assets.mjs           # generuje brakujące pochodne
 *   node tools/gra-assets.mjs --force   # nadpisuje istniejące
 *   node tools/gra-assets.mjs --check   # tylko sprawdza, nic nie zapisuje
 *
 * Wymaga `sharp` (dev): npm i sharp
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'assets', 'img');
const OUT = {
  char: path.join(ROOT, 'chars'),
  loc: path.join(ROOT, 'loc'),
  scene: path.join(ROOT, 'scene'),
  gal: path.join(ROOT, 'gal'),
};
const MANIFEST = path.join(ROOT, 'data', 'gra-manifest.json');

let sharp;
try {
  sharp = (await import('sharp')).default;
} catch {
  console.error('Brak modułu sharp. Zainstaluj: npm i sharp');
  process.exit(2);
}

const force = process.argv.includes('--force');
const check = process.argv.includes('--check');

/** Co generujemy: katalog wyjściowy, plik źródłowy, szerokości, jakość */
const PLAN = [
  // postacie — portrety 900 px, awatary 320 px
  { out: 'char', dir: 'characters/portraits', widths: [900, 320], files: ['zosia-wisniewska-portrait.png', 'kuba-nowak-portrait.png', 'mila-kowalczyk-portrait.png', 'antek-zielinski-portrait.png', 'nina-sokolowska-portrait.png'] },
  { out: 'char', dir: 'characters/full-body', widths: [900], files: ['zosia-wisniewska-full-body.png', 'kuba-nowak-full-body.png', 'mila-kowalczyk-full-body.png', 'antek-zielinski-full-body.png', 'nina-sokolowska-full-body.png'] },
  { out: 'char', dir: 'characters/expressions-sheets', widths: [1200], files: ['zosia-wisniewska-expressions.png', 'kuba-nowak-expressions.png'] },
  { out: 'char', dir: 'characters/poses', widths: [1200], files: ['zosia-wisniewska-poses.png', 'kuba-nowak-poses.png'] },
  { out: 'char', dir: 'characters/turnarounds', widths: [1200], files: ['zosia-wisniewska-turnaround.png', 'kuba-nowak-turnaround.png'] },
  { out: 'char', dir: 'characters/expressions', widths: [700], files: ['zosia-wisniewska-determination.png', 'kuba-nowak-laughter.png'] },
  // lokalizacje — 1800 px do hero pokoju, 900 px do kart
  { out: 'loc', dir: 'locations', widths: [1800, 900], files: null },
  // scena + tła — 1800 / 900
  { out: 'scene', dir: 'scenes', widths: [1800, 900], files: null },
  { out: 'scene', dir: 'backgrounds', widths: [1800, 900], files: null },
  // galeria — 1200 px
  { out: 'gal', dir: 'props', widths: [900], files: null },
  { out: 'gal', dir: 'vehicles', widths: [1200], files: null },
  { out: 'gal', dir: 'styles', widths: [1200], files: null },
];

const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
const filtry = { gatunek: 'gra', wersja: 1 };

async function przetworz() {
  let zrobione = 0;
  let pominiete = 0;
  for (const grupa of PLAN) {
    const sourceDir = path.join(SRC, grupa.dir);
    if (!fs.existsSync(sourceDir)) {
      console.log(`  … pomijam brakujący katalog ${grupa.dir}`);
      continue;
    }
    const pliki = (grupa.files || fs.readdirSync(sourceDir).filter((f) => f.toLowerCase().endsWith('.png')))
      .filter((f) => fs.existsSync(path.join(sourceDir, f)));
    for (const plik of pliki) {
      const baza = plik.replace(/\.png$/i, '');
      const src = path.join(sourceDir, plik);
      for (const szer of grupa.widths) {
        const sufiks = szer === grupa.widths[0] ? '' : `-${szer}`;
        const outW = path.join(OUT[grupa.out], `${baza}${sufiks}.webp`);
        const klucz = `${grupa.out}/${baza}${sufiks}`;
        if (check) {
          const ok = fs.existsSync(outW);
          if (!ok) console.log(`  brak: ${path.relative(ROOT, outW)}`);
          if (ok) pominiete++;
          continue;
        }
        if (!force && fs.existsSync(outW)) {
          pominiete++;
          continue;
        }
        const obraz = sharp(src).rotate().resize({ width: szer, withoutEnlargement: true });
        await obraz.clone().webp({ quality: 82, effort: 5 }).toFile(outW);
        const meta = await sharp(outW).metadata();
        manifest[klucz] = {
          zrodlo: `assets/img/${grupa.dir}/${plik}`,
          webp: path.relative(ROOT, outW).replace(/\\/g, '/'),
          width: meta.width,
          height: meta.height,
          bytesWebp: fs.statSync(outW).size,
        };
        zrobione++;
      }
    }
  }
  if (check) {
    console.log(`\n${pominiete} plików obecnych.`);
    return;
  }
  manifest._meta = { ...filtry, aktualizacja: new Date().toISOString().slice(0, 10), generator: 'tools/gra-assets.mjs' };
  fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
  fs.writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  const suma = Object.entries(manifest)
    .filter(([k]) => k !== '_meta')
    .reduce((s, [, v]) => s + (v.bytesWebp || 0), 0);
  console.log(`\n✓ wygenerowano ${zrobione} plików, pominięto ${pominiete} (już były)`);
  console.log(`✓ manifest: ${path.relative(ROOT, MANIFEST)} — ${Object.keys(manifest).length - 1} wpisów, ${(suma / 1048576).toFixed(1)} MB webp`);
}

przetworz().catch((e) => {
  console.error('Błąd:', e.message);
  process.exit(1);
});
