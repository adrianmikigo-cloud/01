/**
 * Generuje pakiet ikon PNG/ICO do wykorzystania jako favicon, ikona PWA
 * i apple-touch-icon. Źródłem jest assets/icons/favicon.svg.
 *
 * Wymaga `sharp` (npm install --no-save sharp). Skrypt nie dodaje zależności
 * do projektu — ikony są plikami statycznymi w repozytorium.
 *
 * Uruchomienie: node scripts/build-icons.mjs
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const iconsDir = path.resolve(here, '../assets/icons');
const source = path.join(iconsDir, 'favicon.svg');
const background = '#0d0f14';

const targets = [
  { name: 'favicon-16.png', size: 16, flatten: false },
  { name: 'favicon-32.png', size: 32, flatten: false },
  { name: 'favicon-48.png', size: 48, flatten: false },
  { name: 'apple-touch-icon.png', size: 180, flatten: true },
  { name: 'icon-192.png', size: 192, flatten: false },
  { name: 'icon-512.png', size: 512, flatten: false },
  { name: 'maskable-512.png', size: 512, flatten: true, maskable: true },
];

for (const { name, size, flatten, maskable } of targets) {
  const output = path.join(iconsDir, name);
  let pipeline = sharp(source).resize(size, size);
  if (maskable) {
    pipeline = sharp({
      create: { width: size, height: size, channels: 4, background },
    }).composite([{ input: source, gravity: 'centre' }]);
  }
  if (flatten) pipeline = pipeline.flatten({ background });
  await pipeline.png().toFile(output);
  console.log(`${name}: ${size}x${size}`);
}

// Klasyczny favicon.ico z trzech najpopularniejszych rozmiarów.
const ico = path.join(iconsDir, 'favicon.ico');
if (existsSync('/usr/bin/convert')) {
  execFileSync('/usr/bin/convert', [
    path.join(iconsDir, 'favicon-16.png'),
    path.join(iconsDir, 'favicon-32.png'),
    path.join(iconsDir, 'favicon-48.png'),
    ico,
  ]);
  console.log('favicon.ico: 16/32/48');
} else {
  console.log('favicon.ico: pominięte (brak ImageMagick)');
}
