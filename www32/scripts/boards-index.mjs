// Generuje www32/data/boards.json — indeks istniejących plansz 4K.
// Strona plansz nie może wykryć pliku przez fetch/HEAD: GitHub Pages odpowiada
// 200 także dla nieistniejącej ścieżki. Indeks jest budowany z katalogu
// assets/generated/boards/ i trafia do artefaktu Pages jako zwykły plik JSON.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'assets/generated/boards');
const outPath = path.join(root, 'data/boards.json');
const variants = ['left', 'panel'];
const index = {};

for (const name of fs.readdirSync(dir).sort()) {
  const match = /^(.+)-4k-(left|panel)\.jpg$/.exec(name);
  if (!match) continue;
  const [, slug, variant] = match;
  (index[slug] ??= []).push(variant);
}

const normalized = Object.fromEntries(
  Object.entries(index)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([slug, list]) => [slug, variants.filter((variant) => list.includes(variant))])
);
const content = `${JSON.stringify(normalized, null, 2)}\n`;

if (process.argv.includes('--check')) {
  const current = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8') : '';
  if (current !== content) {
    console.error('data/boards.json jest nieaktualne — uruchom: node scripts/boards-index.mjs');
    process.exit(1);
  }
  console.log(`OK: indeks obejmuje ${Object.keys(normalized).length} plansz`);
} else {
  fs.writeFileSync(outPath, content);
  console.log(`Zapisano data/boards.json (${Object.keys(normalized).length} plansz)`);
}
