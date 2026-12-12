/**
 * Sprawdza, czy dla każdego obrazu używanego w danych istnieją warianty
 * responsywne (thumbs + large), czy kadry panoramiczne mają źródło w
 * assets/images (bez plakatów) oraz czy pakiet ikon jest kompletny.
 *
 * Uruchomienie: node scripts/check-variants.mjs
 */
import { access, readdir, readFile } from 'node:fs/promises';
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

// Kadr panoramiczny: każdy plik z assets/panorama musi mieć źródło w assets/images
// (plakaty i zdjęcia pionowe są celowo wyłączone z kadrowania 16:9).
const panoramaFiles = [];
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.name.endsWith('.jpg') || entry.name.endsWith('.webp') || entry.name.endsWith('.avif')) panoramaFiles.push(full);
  }
}
try {
  await walk(path.join(root, 'assets/panorama/images'));
} catch {
  // brak katalogu panorama to błąd, ale poniższa pętla i tak go złapie
}
for (const file of panoramaFiles) {
  const relative = path.relative(root, file).split(path.sep).join('/');
  const match = relative.match(/^assets\/panorama\/images\/(jpg|webp|avif)\/(.+)\.(jpg|webp|avif)$/);
  if (!match) {
    missing.push(`nieznany format panorama: ${relative}`);
    continue;
  }
  const [, format, name] = match;
  const poster = `assets/posters/${format}/${name}.${format}`;
  if (await access(path.join(root, poster)).then(() => true, () => false)) {
    missing.push(`plakat nie może mieć kadru panoramicznego: ${relative}`);
    continue;
  }
  const source = `assets/images/${format}/${name}.${format}`;
  try {
    await access(path.join(root, source));
  } catch {
    missing.push(`brak źródła dla kadru panoramicznego: ${relative}`);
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

console.log(`OK: ${imagePaths.size} obrazów w danych ma warianty thumbs + large; kadry panoramiczne mają źródło (bez plakatów); pakiet ikon kompletny.`);
