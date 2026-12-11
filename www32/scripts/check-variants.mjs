/**
 * Sprawdza, czy dla każdego obrazu używanego w danych istnieją warianty
 * responsywne (thumbs + large) oraz pliki ikon.
 *
 * Uruchomienie: node scripts/check-variants.mjs
 */
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = async (file) => JSON.parse(await readFile(path.join(root, 'data', file), 'utf8'));

const collections = [
  ...(await read('events.json')),
  ...(await read('locations.json')),
  ...(await read('news.json')),
];

const imagePaths = new Set();
for (const item of collections) {
  const image = item.image;
  if (!image) continue;
  const formats = typeof image === 'string' ? ['jpg'] : Object.keys(image);
  for (const format of formats) {
    const value = typeof image === 'string' ? image : image[format];
    if (value) imagePaths.add(value);
  }
  for (const entry of item.gallery || []) {
    if (entry?.jpg) imagePaths.add(entry.jpg);
  }
}

const missing = [];
for (const src of imagePaths) {
  const match = src.match(/^(assets\/(?:images|posters))\/(jpg|webp|avif)\/(.+)\.(jpg|webp|avif)$/);
  if (!match) {
    missing.push(`nieznany format: ${src}`);
    continue;
  }
  const [, base, format, name] = match;
  for (const tier of ['thumbs', 'large']) {
    const derivative = `assets/${tier}/${base.replace(/^assets\//, '')}/${format}/${name}.${format}`;
    try {
      await access(path.join(root, derivative));
    } catch {
      missing.push(derivative);
    }
  }
}

for (const icon of ['favicon.svg', 'favicon-16.png', 'favicon-32.png', 'favicon-48.png', 'favicon.ico', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'maskable-512.png']) {
  try {
    await access(path.join(root, 'assets/icons', icon));
  } catch {
    missing.push(`assets/icons/${icon}`);
  }
}

if (missing.length) {
  console.error(`Brak wariantów obrazów (${missing.length}):`);
  missing.slice(0, 40).forEach((item) => console.error(` - ${item}`));
  if (missing.length > 40) console.error(` … i ${missing.length - 40} więcej`);
  process.exit(1);
}

console.log(`OK: ${imagePaths.size} obrazów w danych ma warianty thumbs + large; pakiet ikon kompletny.`);
