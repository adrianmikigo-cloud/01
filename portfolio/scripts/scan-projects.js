#!/usr/bin/env node
/**
 * Automatyczny skaner repozytorium projektów WWW -> portfolio/data/projects.json
 * - Skanuje wszystkie katalogi w repozytorium (nie tylko www*)
 * - Nie modyfikuje żadnych oryginalnych projektów
 * - Analizuje zawartość plików HTML, CSS, JS, JSX, TS, TSX, JSON, SQL/Prisma
 * - Weryfikuje status publikacji na GitHub Pages (HTTP HEAD/GET + fallback GitHub Pages API)
 */

import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const PORTFOLIO_DIR = path.join(REPO_ROOT, 'portfolio');
const OUTPUT_JSON = path.join(PORTFOLIO_DIR, 'data', 'projects.json');
const THUMB_DIR = path.join(PORTFOLIO_DIR, 'thumbnails');

const PAGES_BASE_URL = 'https://adrianmikigo-cloud.github.io/01';
const GITHUB_REPO = 'adrianmikigo-cloud/01';
const REPO_TREE_BASE = `https://github.com/${GITHUB_REPO}/tree/main`;

// Katalogi systemowe / narzędziowe pomijane podczas wykrywania projektów stron WWW
const IGNORED_ROOT_DIRS = new Set([
  '.git',
  '.github',
  '.agents',
  '.claude',
  '.vscode',
  'node_modules',
  'skills',
  'portfolio',
  'multimedia',
  'Unselected files',
]);

const IGNORED_SUBDIRS = new Set([
  'node_modules',
  '.git',
  '.next',
  'dist',
  'build',
  'coverage',
  '.cache',
]);

function decodeHtmlEntities(str = '') {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&middot;/g, '·')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html = '') {
  return decodeHtmlEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  );
}

function walkProjectFiles(dirPath, relBase = '', depth = 0, acc = []) {
  if (depth > 5) return acc;
  let entries = [];
  try {
    entries = fs.readdirSync(dirPath, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const entry of entries) {
    if (entry.name.startsWith('.') && entry.name !== '.nojekyll') continue;
    if (IGNORED_SUBDIRS.has(entry.name)) continue;
    const full = path.join(dirPath, entry.name);
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      walkProjectFiles(full, rel, depth + 1, acc);
    } else if (entry.isFile()) {
      let size = 0;
      try {
        size = fs.statSync(full).size;
      } catch {}
      acc.push({ full, rel, name: entry.name, ext: path.extname(entry.name).toLowerCase(), size });
    }
  }
  return acc;
}

function safeReadText(filePath, maxBytes = 350_000) {
  try {
    const stat = fs.statSync(filePath);
    if (stat.size > maxBytes) {
      const fd = fs.openSync(filePath, 'r');
      const buf = Buffer.alloc(maxBytes);
      fs.readSync(fd, buf, 0, maxBytes, 0);
      fs.closeSync(fd);
      return buf.toString('utf8');
    }
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return '';
  }
}

function resolvePrimaryHtml(projectDir, htmlFiles) {
  const indexFile = path.join(projectDir, 'index.html');
  if (fs.existsSync(indexFile)) {
    const raw = safeReadText(indexFile);
    // Sprawdź czy index.html jest natychmiastowym przekierowaniem (np. www08/joga.html, www09/joga.html)
    const refreshMatch =
      raw.match(/http-equiv=["']refresh["'][^>]*content=["'][^"']*url=([^"'\s>]+)/i) ||
      raw.match(/location\.replace\(\s*["']([^"'?#]+)/i);
    if (refreshMatch && refreshMatch[1]) {
      const targetRel = refreshMatch[1].replace(/^\.\//, '');
      const targetFull = path.join(projectDir, targetRel);
      if (fs.existsSync(targetFull)) {
        return { entryHtml: 'index.html', contentHtml: targetRel, raw: safeReadText(targetFull), redirectFromIndex: targetRel };
      }
    }
    return { entryHtml: 'index.html', contentHtml: 'index.html', raw, redirectFromIndex: null };
  }
  if (htmlFiles.length > 0) {
    const first = htmlFiles[0];
    return { entryHtml: first.rel, contentHtml: first.rel, raw: safeReadText(first.full), redirectFromIndex: null };
  }
  return { entryHtml: null, contentHtml: null, raw: '', redirectFromIndex: null };
}

function extractTitleAndDescription(projectDir, primaryHtml, readmeText, pkgJson) {
  const html = primaryHtml.raw || '';
  let title = '';
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch) title = decodeHtmlEntities(titleMatch[1]);

  if (!title && readmeText) {
    const h1Md = readmeText.match(/^#\s+(.+)$/m);
    if (h1Md) title = decodeHtmlEntities(h1Md[1].replace(/`/g, ''));
  }
  if (!title && html) {
    const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    if (h1Match) title = stripTags(h1Match[1]);
  }
  if (!title && pkgJson?.name) title = pkgJson.name;

  let description = '';
  const metaDesc =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([\s\S]*?)["']/i) ||
    html.match(/<meta[^>]+content=["']([\s\S]*?)["'][^>]+name=["']description["']/i) ||
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([\s\S]*?)["']/i);
  if (metaDesc) {
    description = decodeHtmlEntities(metaDesc[1]);
  }
  if (!description && readmeText) {
    const lines = readmeText
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#') && !l.startsWith('```') && !l.startsWith('|') && !l.startsWith('>') && !l.startsWith('-'));
    if (lines[0]) description = lines[0].replace(/\*\*/g, '').replace(/`/g, '').trim();
  }
  if (!description && html) {
    const pMatch = html.match(/<p[^>]*>([\s\S]{35,320}?)<\/p>/i);
    if (pMatch) description = stripTags(pMatch[1]);
  }
  if (description.length > 240) {
    description = description.slice(0, 237).replace(/\s+\S*$/, '') + '…';
  }

  return {
    title: title || path.basename(projectDir).toUpperCase(),
    description: description || 'Projekt strony internetowej w repozytorium GitHub.',
  };
}

function buildStructureSummary(projectDir) {
  const entries = fs.readdirSync(projectDir, { withFileTypes: true })
    .filter((e) => !IGNORED_SUBDIRS.has(e.name) && (!e.name.startsWith('.') || e.name === '.nojekyll') && !e.name.endsWith('.zip'))
    .sort((a, b) => {
      if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

  return entries.map((entry) => {
    const full = path.join(projectDir, entry.name);
    if (entry.isDirectory()) {
      const subFiles = walkProjectFiles(full);
      const sample = fs.readdirSync(full)
        .filter((n) => !n.startsWith('.') && !IGNORED_SUBDIRS.has(n))
        .slice(0, 8);
      const totalKB = Math.round(subFiles.reduce((s, f) => s + f.size, 0) / 1024);
      return {
        name: `${entry.name}/`,
        type: 'dir',
        fileCount: subFiles.length,
        sizeKB: totalKB,
        children: sample,
      };
    }
    let sizeKB = 0;
    try {
      sizeKB = Math.max(1, Math.round(fs.statSync(full).size / 1024));
    } catch {}
    return {
      name: entry.name,
      type: 'file',
      sizeKB,
    };
  });
}

function detectTechAndFeatures(files, primaryHtml, pkgJson) {
  const htmlCorpus = [];
  const cssCorpus = [];
  const codeCorpus = [];
  const jsonNames = [];

  for (const f of files) {
    // Pomijamy wygenerowane dziesiątki podstron SEO wydarzeń przy skanowaniu korpusu, zostawiając reprezentatywne 2
    if (f.rel.startsWith('wydarzenia/') && htmlCorpus.length > 6) continue;
    if (['.html', '.htm'].includes(f.ext)) {
      htmlCorpus.push(safeReadText(f.full, 200_000));
    } else if (['.css', '.scss'].includes(f.ext)) {
      cssCorpus.push(safeReadText(f.full, 200_000));
    } else if (['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx'].includes(f.ext)) {
      // Nie ładujemy zminifikowanych megabajtowych vendor bundle'i powyżej 180 KB w całości
      codeCorpus.push(safeReadText(f.full, 180_000));
    } else if (f.ext === '.json' && f.name !== 'package-lock.json') {
      jsonNames.push(f.rel);
    }
  }

  const allHtml = htmlCorpus.join('\n');
  const allCss = cssCorpus.join('\n');
  const allCode = codeCorpus.join('\n');
  const deps = {
    ...(pkgJson?.dependencies || {}),
    ...(pkgJson?.devDependencies || {}),
  };
  const depKeys = Object.keys(deps).join(' ').toLowerCase();

  // 1. Zastosowane technologie
  const technologies = [];
  if (files.some((f) => f.ext === '.html')) technologies.push('HTML5');
  if (files.some((f) => f.ext === '.css') || /<style/i.test(allHtml)) technologies.push('CSS3');
  if (/--[a-z0-9-]+\s*:/i.test(allCss) || /var\(--/i.test(allCss)) technologies.push('CSS Variables');
  if (files.some((f) => ['.js', '.mjs'].includes(f.ext)) || /<script/i.test(allHtml)) {
    technologies.push('JavaScript');
  }
  if (files.some((f) => ['.ts', '.tsx'].includes(f.ext)) || deps.typescript) {
    technologies.push('TypeScript');
  }
  if (deps.react || /react-vendor|createRoot|React\.createElement/i.test(allCode + allHtml)) {
    technologies.push('React');
  }
  if (deps.next || files.some((f) => f.name.startsWith('next.config'))) {
    technologies.push('Next.js');
  }
  if (deps.vite || files.some((f) => f.name.startsWith('vite.config'))) {
    technologies.push('Vite');
  }
  if (deps.tailwindcss || /@tailwindcss|tailwindcss/i.test(depKeys + allCss)) {
    technologies.push('Tailwind CSS');
  }
  if (deps.gsap || /(?:from\s*|require\s*\(\s*)['"]gsap(?:\/|['"])|<script[^>]+gsap(?:\.min)?\.js/i.test(allCode + allHtml)) {
    technologies.push('GSAP');
  }
  if (deps.motion || deps['framer-motion'] || deps.lenis || /motion-lenis|Lenis/i.test(allCode + allHtml)) {
    technologies.push('Motion & Lenis');
  }
  if (deps.prisma || deps['@prisma/client'] || files.some((f) => f.rel.includes('prisma/schema.prisma'))) {
    technologies.push('PostgreSQL & Prisma');
  }
  if (deps['chart.js'] || deps.recharts || /new\s+Chart\s*\(|(?:from\s*|require\s*\(\s*)['"](?:chart\.js|recharts)['"]|<script[^>]+chart(?:\.umd|\.min)?\.js/i.test(allCode + allHtml)) {
    technologies.push('Chart.js / Recharts');
  }
  if (deps.leaflet || /(?:from\s*|require\s*\(\s*)['"]leaflet['"]|<script[^>]+leaflet(?:\.min)?\.js|\bL\.map\s*\(/i.test(allCode + allHtml)) {
    technologies.push('Leaflet Maps');
  }
  if (files.some((f) => f.name === 'manifest.webmanifest' || f.name === 'sw.js')) {
    technologies.push('PWA');
  }
  if (jsonNames.some((n) => !n.endsWith('package.json') && !n.endsWith('tsconfig.json'))) {
    technologies.push('JSON Data');
  }

  // 2. Rzeczywiście zaimplementowane funkcje w kodzie
  const features = [];
  const featureDetails = [];

  const addFeature = (name, evidence) => {
    if (!features.includes(name)) {
      features.push(name);
      featureDetails.push({ name, evidence });
    }
  };

  if (/@media\s*\(/i.test(allCss) || /meta[^>]+viewport/i.test(allHtml)) {
    const mediaCount = (allCss.match(/@media\s*\(/gi) || []).length;
    addFeature('Responsywny design', `Meta viewport + ${mediaCount} reguł @media w arkuszach CSS`);
  }

  if (/<nav[\s>]/i.test(allHtml) || /navbar|topbar|mobile-menu|hamburger|mobileDrawer/i.test(allHtml + allCode)) {
    addFeature('Nawigacja', 'Semantyczna nawigacja z obsługą sekcji i widoków mobilnych');
  }

  if (/<form[\s>]/i.test(allHtml) && /submit|checkValidity|validate/i.test(allCode + allHtml) && /name=["'](?:email|message|wiadomosc)["']|type=["']email["']/i.test(allHtml + allCode)) {
    addFeature('Formularze kontaktowe', 'Formularz kontaktowy HTML z obsługą zdarzeń i walidacją pól w JS');
  }

  if (
    /type=["']search["']/i.test(allHtml) ||
    /(searchInput|search-input|szukaj|searchQuery|filterBySearch)/i.test(allHtml + allCode)
  ) {
    addFeature('Wyszukiwarka', 'Wyszukiwanie dynamiczne po frazach i opisach w czasie rzeczywistym');
  }

  if (
    /data-filter|data-cat|data-category|activeCategory|filterEvents|filterItems|categoryFilter/i.test(allHtml + allCode)
  ) {
    addFeature('Filtrowanie', 'Wielokryterialne filtrowanie kategorii i tagów bez przeładowania');
  }

  if (
    /@keyframes/i.test(allCss) ||
    /IntersectionObserver|requestAnimationFrame|gsap|ScrollTrigger|clip-path/i.test(allCode + allCss)
  ) {
    addFeature('Animacje', 'Animacje CSS @keyframes, IntersectionObserver / rAF lub choreografia ruchu');
  }

  if (/\b(lightbox|galeria|gallery-grid|photo-grid|openLightbox|openPhoto|lookbook-grid)\b/i.test(allHtml + allCode)) {
    addFeature('Galerie zdjęć', 'Galeria wizualna z powiększaniem kadrów lub Lightboxem');
  }

  if (
    /addEventListener\(\s*['"](click|input|keydown|pointerdown)['"]/i.test(allCode) ||
    /\b(modal|drawer|accordion|tabs|slider|carousel)\b/i.test(allCode + allHtml)
  ) {
    addFeature('Interaktywne elementy', 'Modale, szuflady, zakładki, slidery lub skróty klawiaturowe');
  }

  if (
    /\b(kalendarz|calendarGrid|calendar-grid|renderCalendar|downloadICS)\b|text\/calendar|grafik\s+zaj[eę][cć]|harmonogram\s+zaj[eę][cć]/i.test(
      allHtml + allCode
    )
  ) {
    addFeature('Kalendarz', 'Interaktywny kalendarz wydarzeń, eksport .ics lub grafik zajęć');
  }

  if (
    /data-theme|data-palette|data-variant|theme-switcher|studio-switcher|wybor-wygladu/i.test(allHtml + allCode + allCss)
  ) {
    addFeature('Przełącznik motywów i układów', 'Dynamiczna zmiana wariantów stylistycznych lub palet barw');
  }

  if (/localStorage\.(getItem|setItem)/i.test(allCode + allHtml)) {
    addFeature('Zapisywanie danych', 'Trwały zapis preferencji, ulubionych lub koszyka w localStorage');
  }

  if (
    /\bfetch\s*\(|XMLHttpRequest|googleapis\.com\/youtube|leaflet|openstreetmap|navigator\.geolocation/i.test(allCode)
  ) {
    addFeature('Integracje z API i danymi', 'Pobieranie danych przez Fetch API, RSS/JSON, geolokalizację lub mapy');
  }

  if (/new Chart\(|Recharts|\b(bankroll|kelly|calculator|kalkulator|price_history|breathTimer)\b/i.test(allCode + allHtml)) {
    addFeature('Wykresy i kalkulatory', 'Wizualizacja statystyk, wykresy danych lub interaktywne kalkulatory');
  }

  if (
    /\b(panel-sprzedawcy|sellerModal|adminPanel|admin-panel|feedImporter|moderationQueue)\b/i.test(allCode + allHtml) ||
    files.some((f) => /(^|\/)admin(\/|\.)/i.test(f.rel))
  ) {
    addFeature('Moduły administracyjne', 'Panel administracyjny, panel sprzedawcy lub moduł importu feedów');
  }

  if (
    files.some((f) => /(^|\/)(auth|login|users)(\/|\.)/i.test(f.rel)) ||
    /\b(NextAuth|passwordHash|authorizeRole)\b/i.test(allCode)
  ) {
    addFeature('System użytkowników', 'Obsługa ról użytkowników, sesji lub autoryzacji');
  }

  if (
    /<(video|audio)[\s>]|youtube(-nocookie)?\.com\/embed|new\s+Audio\s*\(|\b(sequencePlayer|breathTimer|sessionTimer)\b/i.test(
      allCode + allHtml
    )
  ) {
    addFeature('Odtwarzacz multimediów i sesji', 'Wbudowany odtwarzacz wideo/audio, YouTube Shorts lub zegar sesji');
  }

  const htmlSubpages = files.filter((f) => f.ext === '.html');
  if (htmlSubpages.length > 1 || files.some((f) => f.name === 'sitemap.xml')) {
    addFeature('Podstrony i SEO Open Graph', `${htmlSubpages.length} plików HTML, metadane Open Graph / mapa strony`);
  }

  return { technologies, features, featureDetails, subpageCount: htmlSubpages.length };
}

function getLastUpdated(folderName, projectDir) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', folderName], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (out) return out;
  } catch {}
  try {
    return fs.statSync(projectDir).mtime.toISOString();
  } catch {
    return new Date().toISOString();
  }
}

function checkHttpUrl(url, timeoutMs = 4500) {
  return new Promise((resolve) => {
    const req = https.request(url, { method: 'HEAD', timeout: timeoutMs }, (res) => {
      res.resume();
      if (res.statusCode && res.statusCode >= 200 && res.statusCode < 400) {
        resolve({ reachable: true, ok: true, statusCode: res.statusCode });
      } else if (res.statusCode === 404) {
        resolve({ reachable: true, ok: false, statusCode: 404 });
      } else {
        resolve({ reachable: true, ok: false, statusCode: res.statusCode || 0 });
      }
    });
    req.on('timeout', () => {
      req.destroy();
      resolve({ reachable: false, ok: false, statusCode: 0 });
    });
    req.on('error', () => {
      resolve({ reachable: false, ok: false, statusCode: 0 });
    });
    req.end();
  });
}

function getPublishedMainFoldersViaGitOrGh() {
  // 1. Sprawdź przez gh api stan GitHub Pages oraz drzewo gałęzi źródłowej (main)
  try {
    const pagesRaw = execFileSync('gh', ['api', `repos/${GITHUB_REPO}/pages`], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const pagesInfo = JSON.parse(pagesRaw);
    const branch = pagesInfo?.source?.branch || 'main';
    const treeRaw = execFileSync('gh', ['api', `repos/${GITHUB_REPO}/git/trees/${branch}?recursive=1`], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 20 * 1024 * 1024,
    });
    const tree = JSON.parse(treeRaw);
    const publishedSet = new Set();
    const repoFoldersSet = new Set();
    for (const item of tree.tree || []) {
      const parts = item.path.split('/');
      if (parts.length >= 1) repoFoldersSet.add(parts[0]);
      if (parts.length === 2 && parts[1] === 'index.html') {
        publishedSet.add(parts[0]);
      }
    }
    return { pagesActive: pagesInfo?.status === 'built' || Boolean(pagesInfo?.html_url), branch, publishedSet, repoFoldersSet, source: 'github-pages-api' };
  } catch {
    // 2. Fallback do origin/main w lokalnym repozytorium git
    try {
      const out = execFileSync('git', ['ls-tree', '-r', '--name-only', 'origin/main'], {
        cwd: REPO_ROOT,
        encoding: 'utf8',
      });
      const publishedSet = new Set();
      const repoFoldersSet = new Set();
      for (const line of out.split('\n')) {
        const parts = line.trim().split('/');
        if (parts[0]) repoFoldersSet.add(parts[0]);
        if (parts.length === 2 && parts[1] === 'index.html') {
          publishedSet.add(parts[0]);
        }
      }
      return { pagesActive: true, branch: 'main', publishedSet, repoFoldersSet, source: 'git-origin-main' };
    } catch {
      return { pagesActive: false, branch: 'main', publishedSet: new Set(), repoFoldersSet: new Set(), source: 'none' };
    }
  }
}

async function main() {
  const rootEntries = fs.readdirSync(REPO_ROOT, { withFileTypes: true });
  const pagesFallback = getPublishedMainFoldersViaGitOrGh();

  const candidateDirs = rootEntries
    .filter((e) => e.isDirectory() && !IGNORED_ROOT_DIRS.has(e.name) && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, 'pl', { numeric: true }));

  const projects = [];
  const skippedDirs = [];

  for (const folder of candidateDirs) {
    const projectDir = path.join(REPO_ROOT, folder);
    const files = walkProjectFiles(projectDir);
    const htmlFiles = files.filter((f) => f.ext === '.html' || f.ext === '.htm');
    const pkgPath = path.join(projectDir, 'package.json');
    const pkgJson = fs.existsSync(pkgPath) ? JSON.parse(safeReadText(pkgPath) || '{}') : null;

    const isWebProject =
      htmlFiles.length > 0 ||
      Boolean(pkgJson?.dependencies?.react || pkgJson?.dependencies?.next || pkgJson?.devDependencies?.vite);

    if (!isWebProject) {
      skippedDirs.push({ folder, reason: 'Brak plików HTML / aplikacji webowej (katalog mediów lub zasobów)' });
      continue;
    }

    const primaryHtml = resolvePrimaryHtml(projectDir, htmlFiles);
    const readmePath = path.join(projectDir, 'README.md');
    const readmeText = fs.existsSync(readmePath) ? safeReadText(readmePath, 80_000) : '';
    const { title, description } = extractTitleAndDescription(projectDir, primaryHtml, readmeText, pkgJson);
    const { technologies, features, featureDetails, subpageCount } = detectTechAndFeatures(files, primaryHtml, pkgJson);
    const structure = buildStructureSummary(projectDir);
    const lastUpdated = getLastUpdated(folder, projectDir);

    const url = `${PAGES_BASE_URL}/${folder}/`;
    const httpCheck = await checkHttpUrl(url);

    let verifiedOnline = false;
    let verificationMethod = 'http-head';
    if (httpCheck.reachable) {
      verifiedOnline = httpCheck.ok;
      verificationMethod = `http-${httpCheck.statusCode}`;
    } else {
      verifiedOnline = pagesFallback.pagesActive && pagesFallback.publishedSet.has(folder);
      verificationMethod = pagesFallback.source;
    }

    let status = 'published';
    let statusLabel = 'Opublikowany';
    if (!primaryHtml.entryHtml) {
      status = 'incomplete';
      statusLabel = 'Niekompletny';
    } else if (!verifiedOnline) {
      status = 'unpublished';
      statusLabel = 'Niedostępny online';
    } else if (primaryHtml.raw.trim().length < 120) {
      status = 'needs-check';
      statusLabel = 'Wymaga sprawdzenia';
    }

    const thumbWebp = path.join(THUMB_DIR, `${folder}.webp`);
    const thumbJpg = path.join(THUMB_DIR, `${folder}.jpg`);
    const hasThumb = fs.existsSync(thumbWebp) || fs.existsSync(thumbJpg);

    const inMainRepo = pagesFallback.repoFoldersSet.has(folder);
    const repoUrl = inMainRepo ? `${REPO_TREE_BASE}/${folder}` : null;

    const totalSizeKB = Math.round(
      files.filter((f) => !f.name.endsWith('.zip')).reduce((s, f) => s + f.size, 0) / 1024
    );

    projects.push({
      folder,
      displayCode: folder.toUpperCase(),
      title,
      description,
      url,
      repoUrl,
      thumbnail: fs.existsSync(thumbWebp)
        ? `portfolio/thumbnails/${folder}.webp`
        : fs.existsSync(thumbJpg)
        ? `portfolio/thumbnails/${folder}.jpg`
        : null,
      thumbnailFallback: fs.existsSync(thumbJpg) ? `portfolio/thumbnails/${folder}.jpg` : null,
      hasThumbnail: hasThumb,
      entryFile: primaryHtml.entryHtml,
      redirectTarget: primaryHtml.redirectFromIndex,
      technologies,
      features,
      featureDetails,
      structure,
      stats: {
        htmlFiles: htmlFiles.length,
        cssFiles: files.filter((f) => f.ext === '.css').length,
        jsFiles: files.filter((f) => ['.js', '.mjs', '.jsx', '.ts', '.tsx'].includes(f.ext)).length,
        jsonFiles: files.filter((f) => f.ext === '.json' && f.name !== 'package-lock.json').length,
        totalFiles: files.filter((f) => !f.name.endsWith('.zip')).length,
        totalSizeKB,
        subpages: subpageCount,
      },
      status,
      statusLabel,
      verifiedOnline,
      verificationMethod,
      lastUpdated,
    });
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    repository: GITHUB_REPO,
    pagesBaseUrl: `${PAGES_BASE_URL}/`,
    summary: {
      totalDetected: projects.length,
      publishedCount: projects.filter((p) => p.status === 'published').length,
      unpublishedCount: projects.filter((p) => p.status === 'unpublished').length,
      thumbnailsCount: projects.filter((p) => p.hasThumbnail).length,
      skippedDirectories: skippedDirs,
    },
    projects,
  };

  fs.mkdirSync(path.dirname(OUTPUT_JSON), { recursive: true });
  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(payload, null, 2) + '\n', 'utf8');

  console.log(
    `[scan-projects] Wykryto projektów: ${payload.summary.totalDetected} | Opublikowanych: ${payload.summary.publishedCount} | Niedostępnych online: ${payload.summary.unpublishedCount} | Miniatur: ${payload.summary.thumbnailsCount}`
  );
}

main().catch((err) => {
  console.error('[scan-projects] Błąd:', err);
  process.exit(1);
});
