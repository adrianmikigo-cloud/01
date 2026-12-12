// Plansze 4K są wykrywane na stronie przez nazwę pliku: <slug>-4k-left.jpg.
// Ten test pilnuje, aby slug w nazwie odpowiadał wydarzeniu w data/events.json
// (i aby panel miał parę plików), żeby linki na plansze.html nie prowadziły
// do 404 po zmianie nazwy wydarzenia.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const events = JSON.parse(fs.readFileSync(path.join(root, 'data/events.json'), 'utf8'));
const slugs = new Set(events.map((event) => event.slug));
const dir = path.join(root, 'assets/generated/boards');
const left = fs.readdirSync(dir).filter((name) => name.endsWith('-4k-left.jpg'));
const panel = fs.readdirSync(dir).filter((name) => name.endsWith('-4k-panel.jpg'));
const problems = [];

for (const name of left) {
  const slug = name.slice(0, -'-4k-left.jpg'.length);
  if (!slugs.has(slug)) problems.push(`${name}: brak wydarzenia ze slugiem „${slug}”`);
}
for (const name of panel) {
  const slug = name.slice(0, -'-4k-panel.jpg'.length);
  if (!left.includes(`${slug}-4k-left.jpg`)) problems.push(`${name}: brak pary plików dla „${slug}”`);
}
const thumbsDir = path.join(root, 'assets/generated/boards-thumbs');
const thumbs = fs.existsSync(thumbsDir) ? fs.readdirSync(thumbsDir) : [];
for (const name of left) {
  const slug = name.slice(0, -'-4k-left.jpg'.length);
  if (!thumbs.includes(`${slug}-thumb.jpg`)) problems.push(`${name}: brak miniatury „${slug}-thumb.jpg”`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`OK: ${left.length} plansz 4K, nazwy zgodne z data/events.json (${panel.length} wariantów panel, ${thumbs.length} miniatur)`);
