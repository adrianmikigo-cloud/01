#!/usr/bin/env node
/**
 * segreguj.mjs — segregacja zdjęć (scen, lokalizacji, postaci) do struktury:
 *
 *   seg/<akt>/<dzielnica>/<kategoria>/<plik>.webp
 *   seg/index.json   — indeks: akt → dzielnica → kategoria → lista plików
 *   seg/SCENY.md     — czytelna tabela: scena → akt → lokalizacja → dzielnica
 *
 * Kategorie: sceny, lokacje, postaci. Akt wynika z numeru sceny (01–04 → Akt I, itd.)
 * albo z pola „act” w assets/data/project.json. Lokalizacje i postacie nie mają aktu —
 * trafiają do aktu wynikającego z powiązań scen (fallback: wszystkie akty).
 *
 * Użycie:
 *   node tools/segreguj.mjs            # buduje seg/ i index.json
 *   node tools/segreguj.mjs --dry      # tylko pokazuje plan
 *   node tools/segreguj.mjs --check    # weryfikuje, czy wszystkie pliki istnieją
 *
 * Źródła pochodnych: <katalogi gry>/<plik>.webp (wygenerowane przez tools/gra-assets.mjs).
 * Oryginałów w assets/img nie ruszamy.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'assets', 'data', 'project.json');
const SEG = path.join(ROOT, 'seg');
const MANIFEST = path.join(ROOT, 'data', 'gra-manifest.json');

const dry = process.argv.includes('--dry');
const check = process.argv.includes('--check');

const projekt = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};

const AKTY = ['akt-1', 'akt-2', 'akt-3', 'akt-4'];
const AKT_NAZWA = { 'akt-1': 'Akt I', 'akt-2': 'Akt II', 'akt-3': 'Akt III', 'akt-4': 'Akt IV' };

const slug = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

/** Akt dla sceny: pole „act” (najbardziej wiarygodne) → numer w id/pliku → kolejność. */
function aktSceny(scena, i) {
  const RZYM = { i: 1, ii: 2, iii: 3, iv: 4 };
  const zPola = String(scena.act || '').toLowerCase().replace(/[^iv]/g, '');
  if (RZYM[zPola]) return AKTY[RZYM[zPola] - 1];

  // brak pola „act”: numer sceny w id lub w nazwie pliku, 3 sceny na akt
  const zId = /(\d+)/.exec(scena.id || '');
  const zPliku = /scene-(\d+)/.exec(scena.file || '');
  const numer = Number(zId?.[1] || zPliku?.[1] || i + 1);
  return AKTY[Math.min(4, Math.max(1, Math.ceil(numer / 3))) - 1];
}

/** Ścieżki pochodnych: katalog gry + nazwa bez rozszerzenia. */
function pochodne(katalog, plik) {
  const baza = path.basename(plik).replace(/\.png$/i, '');
  const webp = `${katalog}/${baza}.webp`;
  return { baza, webp };
}

const plan = [];
const braki = [];

// 1) Sceny
projekt.scenes.forEach((s, i) => {
  const akt = aktSceny(s, i);
  const dzielnica = slug(
    (projekt.locations.find((l) => l.id === s.id) || {}).district ||
      s.district ||
      'srodmiescie'
  ) || 'srodmiescie';
  const p = pochodne('scene', s.file);
  plan.push({
    akt,
    dzielnica,
    kategoria: 'sceny',
    tytul: s.title,
    scena: s.id,
    plik: p.baza,
    pliki: p,
    opis: s.caption || s.logline || '',
  });
});

// 2) Lokalizacje (dzielnica z danych, akt: wszystkie — pojawiają się w każdym akcie)
projekt.locations.forEach((l) => {
  const dz = slug(l.district) || 'srodmiescie';
  const p = pochodne('loc', l.file || l.image);
  AKTY.forEach((akt) => {
    plan.push({ akt, dzielnica: dz, kategoria: 'lokacje', tytul: l.name, scena: null, plik: p.baza, pliki: p, opis: l.role || '' });
  });
});

// 3) Postacie (portrety do kart; pełna sylwetka osobno)
projekt.characters.forEach((c) => {
  const dz = slug(c.district) || 'srodmiescie';
  // portret ma warianty 900 i 320 px: bazą dla awatara jest plik z sufiksem -320
  const p = pochodne('char', c.portrait);
  const awatar = `${p.baza}-320`;
  AKTY.forEach((akt) => {
    plan.push({
      akt,
      dzielnica: dz,
      kategoria: 'postaci',
      tytul: c.name,
      scena: null,
      plik: p.baza,
      pliki: { baza: p.baza, webp: `chars/${p.baza}.webp` },
      avatar: { webp: `chars/${awatar}.webp` },
      opis: `${c.role} · ${c.epithet}`,
    });
  });
});

// deduplikacja: ta sama lokalizacja/postac nie może wystąpić dwa razy w tym samym akcie
const widziane = new Set();
const unikalny = plan.filter((w) => {
  const k = `${w.akt}|${w.dzielnica}|${w.kategoria}|${w.plik}`;
  if (widziane.has(k)) return false;
  widziane.add(k);
  return true;
});

if (dry) {
  unikalny.forEach((w) => console.log(`${w.akt}/${w.dzielnica}/${w.kategoria}/${w.plik}`));
  console.log(`\nPlików w planie: ${unikalny.length}`);
  process.exit(0);
}

// ── budowa katalogów + kopiowanie pochodnych (od zera, żeby nie zostawiać starych wpisów) (twarde linki nie zadziałają na GH Pages, więc kopiujemy)
const index = {};
let skopiowane = 0;
for (const w of unikalny) {
  const dir = path.join(SEG, w.akt, w.dzielnica, w.kategoria);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const katalogZrodla = w.kategoria === 'sceny' ? 'scene' : w.kategoria === 'lokacje' ? 'loc' : 'chars';
  // postacie mają dwa warianty: duży portret i awatar (…-320)
  const zrodla = [{ katalog: katalogZrodla, baza: w.plik }];
  if (w.avatar) zrodla.push({ katalog: 'chars', baza: `${w.plik}-320` });

  for (const z of zrodla) {
    const zrodlo = path.join(ROOT, z.katalog, `${z.baza}.webp`);
    const cel = path.join(dir, `${z.baza}.webp`);
    if (!fs.existsSync(zrodlo)) {
      braki.push(`${z.katalog}/${z.baza}.webp`);
      continue;
    }
    if (check) {
      if (!fs.existsSync(cel)) braki.push(`${w.akt}/${w.dzielnica}/${w.kategoria}/${z.baza}.webp`);
      continue;
    }
    if (!fs.existsSync(cel) || fs.statSync(cel).mtimeMs < fs.statSync(zrodlo).mtimeMs) {
      fs.copyFileSync(zrodlo, cel);
      skopiowane++;
    }
  }
  if (check) continue;

  index[w.akt] ||= {};
  index[w.akt][w.dzielnica] ||= {};
  index[w.akt][w.dzielnica][w.kategoria] ||= [];
  if (!index[w.akt][w.dzielnica][w.kategoria].some((x) => x.plik === w.plik)) {
    index[w.akt][w.dzielnica][w.kategoria].push({
      plik: w.plik,
      tytul: w.tytul,
      opis: w.opis,
      scena: w.scena,
      webp: `seg/${w.akt}/${w.dzielnica}/${w.kategoria}/${w.plik}.webp`,
      avatar: w.avatar || null,
    });
  }
}

if (check) {
  console.log(`Sprawdzone pozycje: ${unikalny.length}`);
  if (braki.length) {
    console.log(`✗ brakuje ${new Set(braki).size} plików pochodnych:`);
    [...new Set(braki)].slice(0, 10).forEach((b) => console.log('  -', b));
    process.exit(1);
  }
  console.log('✓ wszystkie pochodne istnieją (uruchom tools/gra-assets.mjs, jeśli czegoś brakuje)');
  process.exit(0);
}

fs.writeFileSync(path.join(SEG, 'index.json'), `${JSON.stringify({ wygenerowano: new Date().toISOString(), akty: index }, null, 2)}\n`);

// ── SCENY.md: czytelna tabela scen z aktami i dzielnicami
const sceny = projekt.scenes.map((s, i) => ({ ...s, akt: aktSceny(s, i) }));
const wiersze = sceny.map(
  // część scen ma „caption”, pozostałe „logline” — bierzemy to, co jest
  (s) => `| ${s.id} | ${s.title} | ${AKT_NAZWA[s.akt]} | ${s.caption || s.logline || '—'} |`
);
const md = `# Sceny i akty — segregacja zdjęć

Indeks wygenerowany przez \`tools/segreguj.mjs\`. Struktura: \`seg/<akt>/<dzielnica>/<kategoria>/\`.

Kategorie: **sceny** (kadry z odcinka), **lokacje** (plany miejsc), **postaci** (portrety).

| Scena | Tytuł | Akt | Opis |
| --- | --- | --- | --- |
${wiersze.join('\n')}

## Jak to działa

1. Oryginały leżą w \`assets/img/**\` i nigdy nie są modyfikowane.
2. \`tools/gra-assets.mjs\` robi z nich WebP w \`chars/\`, \`loc/\`, \`scene/\`, \`gal/\`.
3. \`tools/segreguj.mjs\` kopiuje je do \`seg/<akt>/<dzielnica>/<kategoria>/\` i buduje \`seg/index.json\`.
4. Gra i strona czytają wyłącznie \`seg/index.json\` — jedno źródło prawdy o segregacji.

Akt sceny wynika z pola \`act\` (albo numeru sceny): scena 01–03 → Akt I, 04–06 → Akt II, 07–09 → Akt III, 10–12 → Akt IV.
Lokalizacje i postacie są powtarzane w każdym akcie, bo mogą wystąpić w dowolnej scenie.
`;
fs.writeFileSync(path.join(SEG, 'SCENY.md'), md);

const licz = Object.entries(index).map(([a, dz]) => {
  const ile = Object.values(dz).reduce((s, kat) => s + Object.values(kat).reduce((n, arr) => n + arr.length, 0), 0);
  return `${AKT_NAZWA[a]}: ${ile}`;
});
console.log(`✓ seg/index.json — ${licz.join(', ')}`);
console.log(`✓ skopiowano ${skopiowane} plików, brakuje ${new Set(braki).size}`);
if (braki.length) [...new Set(braki)].slice(0, 8).forEach((b) => console.log('  -', b));
