// CI gate for Faza 1 (web-quality / accessibility audit), static checks:
//  1. HTML shell: lang, skip link, landmarks, accessible names for icon controls
//  2. CSS: visible focus ring + prefers-reduced-motion support
//  3. WCAG 2.1 contrast of design tokens used for text (4.5:1) and UI (3:1)
//  4. every <img …> rendered from JS templates carries an alt attribute
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

let fail = 0;
const bad = (msg) => {
  console.error(`[a11y-check] ${msg}`);
  fail = 1;
};

// ——— 1. HTML shell ———
const html = read('index.html');
if (!/<html lang="[a-z]{2}"/.test(html)) bad('index.html: <html lang="…"> missing');
if (!/class="skip-link"/.test(html)) bad('index.html: skip link missing');
if (!/<main[^>]*id="mainContent"/.test(html)) bad('index.html: <main id="mainContent"> missing');
if (!/<header[^>]*role="banner"/.test(html)) bad('index.html: banner landmark missing');
if (!/<nav[^>]*data-i18n-aria="shell\.navAria"/.test(html)) bad('index.html: labelled <nav> missing');
// icon-only shell controls need an accessible name
for (const id of ['btnFontToggle', 'btnSoundToggle']) {
  const tag = html.match(new RegExp(`<button[^>]*id="${id}"[^>]*>`, 's'));
  if (!tag || !/aria-label=/.test(tag[0])) bad(`index.html: #${id} has no aria-label`);
}

// ——— 2. CSS features ———
const css = ['css/base.css', 'css/app.css', 'css/tokens.css'].map(read).join('\n');
if (!/:focus-visible/.test(css)) bad('CSS: :focus-visible styles missing');
if (!/prefers-reduced-motion/.test(css)) bad('CSS: prefers-reduced-motion not honoured');

// ——— 3. keyboard and screen-reader support for interactive mini-games ———
const mathGames = read('js/views/math-games.js');
if (!/for="lineGuess"/.test(mathGames)) bad('Math mini-game: number-line slider needs a visible label');
if (!/for="travelAmount"/.test(mathGames)) bad('Travel mini-game: euro amount field needs a visible label');
if (!/aria-live="polite"/.test(mathGames)) bad('Math mini-game: changing values and feedback need polite announcements');
if (!/role="progressbar"/.test(mathGames)) bad('Math mini-game: round progress needs an accessible progressbar');

// ——— 4. contrast ———
const tokens = {};
for (const m of read('css/tokens.css').matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})/gi)) {
  tokens[m[1]] = m[2];
}
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) =>
    v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
const textPairs = [
  ['ink', 'bg-desk'], ['ink', 'bg-surface'], ['ink', 'bg-warm'], ['ink', 'bg-subtle'],
  ['ink-secondary', 'bg-desk'], ['ink-secondary', 'bg-surface'],
  ['ink-muted', 'bg-desk'], ['ink-muted', 'bg-surface'], ['ink-muted', 'bg-warm'],
  ['sprache-dark', 'sprache-soft'], ['schreiben-dark', 'schreiben-soft'],
  ['lesen-dark', 'lesen-soft'], ['texte-dark', 'texte-soft'], ['mathe-dark', 'mathe-soft'],
  ['accent-plum', 'accent-plum-soft'], ['ok', 'ok-soft'], ['err', 'err-soft'],
  ['sprache', 'bg-surface'], ['mathe', 'bg-surface'], ['lesen', 'bg-surface'],
];
for (const [fg, bg] of textPairs) {
  if (!tokens[fg] || !tokens[bg]) {
    bad(`a11y: unknown token in pair ${fg}/${bg}`);
    continue;
  }
  const r = ratio(tokens[fg], tokens[bg]);
  if (r < 4.5) bad(`contrast ${fg} on ${bg} = ${r.toFixed(2)}:1 (< 4.5:1)`);
}
// large text / UI components: 3:1 minimum
for (const [fg, bg] of [['star', 'bg-desk'], ['star', 'star-soft'], ['border-strong', 'bg-surface']]) {
  const r = ratio(tokens[fg], tokens[bg]);
  if (r < 3) bad(`contrast (UI) ${fg} on ${bg} = ${r.toFixed(2)}:1 (< 3:1)`);
}

// ——— 5. images rendered from JS carry alt text ———
const jsFiles = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.js')) jsFiles.push(p);
  }
})(path.join(root, 'js'));
for (const file of jsFiles) {
  const src = fs.readFileSync(file, 'utf8');
  for (const m of src.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(m[0])) bad(`${path.relative(root, file)}: <img> without alt`);
  }
}

console.log(
  fail
    ? '[a11y-check] FAILED'
    : `[a11y-check] shell landmarks, focus ring, reduced-motion, ${textPairs.length}+ contrast pairs and img alt OK`
);
process.exit(fail);
