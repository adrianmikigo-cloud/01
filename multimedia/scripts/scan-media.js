#!/usr/bin/env node
/**
 * MULTIMEDIA PORTFOLIO — Automatic Repository Media Scanner & Project Grouper
 * - Skanuje całe repozytorium rekurencyjnie
 * - Wyklucza wszystkie katalogi zaczynające się od "www" na każdym poziomie zagnieżdżenia
 * - Wyklucza katalogi techniczne (node_modules, .git, dist, build, vendor, cache, skills, portfolio, multimedia)
 * - Unika duplikatów plików na podstawie skrótu SHA-1 zawartości
 * - Kategoryzuje pliki do 11 kategorii multimedialnych + obsługuje ręczne nadpisania (category-overrides.json)
 * - Grupuje pliki w projekty multimedialne według struktury katalogów
 * - Generuje miniatury WebP, klatki wideo, waveformy audio, podglądy PDF/PSD i plik multimedia/data/media-index.json
 * - Nie modyfikuje ani nie przenosi oryginalnych plików w repozytorium
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const MULTIMEDIA_DIR = path.join(REPO_ROOT, 'multimedia');
const OUTPUT_JSON = path.join(MULTIMEDIA_DIR, 'data', 'media-index.json');
const THUMB_DIR = path.join(MULTIMEDIA_DIR, 'thumbnails');
const OVERRIDES_PATH = path.join(MULTIMEDIA_DIR, 'config', 'category-overrides.json');
const PREVIEW_PY = path.join(__dirname, 'generate-previews.py');

const GITHUB_REPO = process.env.GITHUB_REPOSITORY || 'adrianmikigo-cloud/01';
const [REPO_OWNER, REPO_NAME] = GITHUB_REPO.split('/');
const PAGES_BASE_URL = `https://${REPO_OWNER}.github.io/${REPO_NAME}`;
const REPO_BLOB_BASE = `https://github.com/${GITHUB_REPO}/blob/main`;
const REPO_TREE_BASE = `https://github.com/${GITHUB_REPO}/tree/main`;

// Wykluczane katalogi techniczne (na każdym poziomie)
const TECHNICAL_DIRS = new Set([
  '.git',
  '.github',
  '.agents',
  '.claude',
  '.vscode',
  '.idea',
  '.next',
  '.nuxt',
  '.vite',
  '.cache',
  '.parcel-cache',
  '.turbo',
  '.venv',
  'venv',
  '__pycache__',
  'node_modules',
  'dist',
  'build',
  'out',
  'target',
  'vendor',
  'cache',
  'coverage',
  'skills',
  'portfolio',
  'multimedia',
  'work',
  'Unselected files',
  'fonts',
]);

// Obsługiwane rozszerzenia multimedialne
const EXT_GROUPS = {
  image: new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'avif', 'bmp']),
  video: new Set(['mp4', 'webm', 'mov', 'm4v']),
  audio: new Set(['mp3', 'wav', 'ogg', 'm4a', 'flac']),
  document: new Set(['pdf', 'docx', 'pptx', 'txt', 'md']),
  '3d': new Set(['glb', 'gltf', 'obj', 'stl', 'blend']),
  design: new Set(['psd', 'ai']),
};

const ALL_CATEGORIES = [
  'PHOTOGRAPHY',
  'GRAPHIC DESIGN',
  'DIGITAL ART',
  'VIDEO',
  'MUSIC & AUDIO',
  'ANIMATION',
  'LOGOS & BRANDING',
  '3D PROJECTS',
  'DOCUMENTS',
  'PRESENTATIONS',
  'OTHER CREATIVE WORK',
];

function isWwwDirName(name) {
  return /^www/i.test(name);
}

function getMediaType(ext) {
  const clean = ext.toLowerCase().replace(/^\./, '');
  for (const [type, set] of Object.entries(EXT_GROUPS)) {
    if (set.has(clean)) return type;
  }
  return null;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  return `${val >= 10 || idx === 0 ? Math.round(val) : val.toFixed(1)} ${units[idx]}`;
}

function humanizeSlug(raw) {
  return raw
    .replace(/\.[^.]+$/, '')
    .replace(/^[0-9]{1,2}[a-z]?[_-]+/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function loadOverrides() {
  try {
    if (fs.existsSync(OVERRIDES_PATH)) {
      return JSON.parse(fs.readFileSync(OVERRIDES_PATH, 'utf8'));
    }
  } catch (err) {
    console.warn('[scan-media] Ostrzeżenie: nie udało się wczytać category-overrides.json:', err.message);
  }
  return { directoryCategories: {}, fileCategories: {}, projectTitles: {} };
}

function getGitLastModifiedMap() {
  const map = new Map();
  try {
    const out = execFileSync(
      'git',
      ['log', '--all', '--format=__COMMIT__%cI', '--name-only'],
      { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }
    );
    let currentIso = null;
    for (const line of out.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (trimmed.startsWith('__COMMIT__')) {
        currentIso = trimmed.slice('__COMMIT__'.length);
      } else if (currentIso && !map.has(trimmed)) {
        map.set(trimmed, currentIso);
      }
    }
  } catch {
    // Fallback na fs.statSync().mtime
  }
  return map;
}

function classifyCategory(item, overrides) {
  const relPath = item.relPath;
  const dirPath = item.dirPath;
  const ext = item.ext.toLowerCase();
  const lowerPath = relPath.toLowerCase();
  const lowerName = item.fileName.toLowerCase();

  // 1. Ręczne nadpisanie dla pliku
  if (overrides.fileCategories && overrides.fileCategories[relPath]) {
    return overrides.fileCategories[relPath];
  }
  // 2. Ręczne nadpisanie dla katalogu (dokładne lub prefiksowe)
  if (overrides.directoryCategories) {
    if (overrides.directoryCategories[dirPath]) {
      return overrides.directoryCategories[dirPath];
    }
    for (const [dirPrefix, cat] of Object.entries(overrides.directoryCategories)) {
      if (dirPath.startsWith(`${dirPrefix}/`)) return cat;
    }
  }

  // 3. Inteligentna reguła oparta na rozszerzeniu, katalogu, nazwie i metadanych
  if (item.mediaType === 'video') return 'VIDEO';
  if (item.mediaType === 'audio') return 'MUSIC & AUDIO';
  if (item.mediaType === '3d') return '3D PROJECTS';

  if (ext === 'gif' || (item.metadata && item.metadata.animated)) {
    return 'ANIMATION';
  }
  if (ext === 'pptx') {
    return 'PRESENTATIONS';
  }
  if (ext === 'pdf') {
    if (/brand[_-]?book|prezentacja|presentation|pitch|deck|slides/i.test(lowerPath)) {
      return 'PRESENTATIONS';
    }
    if (/plakat|poster|ulotka|wizytowk|rollup|print|katalog|techpack/i.test(lowerPath)) {
      return 'GRAPHIC DESIGN';
    }
    return 'DOCUMENTS';
  }
  if (item.mediaType === 'document') {
    return 'DOCUMENTS';
  }
  if (item.mediaType === 'design') {
    if (/logo/i.test(lowerName)) return 'LOGOS & BRANDING';
    return 'GRAPHIC DESIGN';
  }

  // Obrazy / grafiki wektorowe i rastrowe
  if (/\/(logo|logo_variants|logos|icons|brand_identity\/colors|brand_identity\/typography)(\/|$)/i.test(`/${lowerPath}`) || /(^|[_-])(logo|monogram|avatar|favicon|seal|symbol)([_-]|\.)/i.test(lowerName)) {
    return 'LOGOS & BRANDING';
  }
  if (/\/(patterns|digital_art|illustrations|art|textures)(\/|$)/i.test(`/${lowerPath}`) || /(pattern|tekstura|accretion|astrolabium|singularity|orbital_grid)/i.test(lowerName)) {
    return 'DIGITAL ART';
  }
  if (/\/(mockups|photography|photos|sesja|portraits)(\/|$)/i.test(`/${lowerPath}`) || /(mockup_model|na_modelu|studio_front|streetwear|wizualizacja_na_modelu|photo)/i.test(lowerName)) {
    return 'PHOTOGRAPHY';
  }
  if (/\/(banners|posters|campaigns|advertisements|social_media|apparel|marketing|exports)(\/|$)/i.test(`/${lowerPath}`) || /(baner|plakat|ulotka|rollup|billboard|post|stories|reels|techpack|ads|miniatura)/i.test(lowerName)) {
    return 'GRAPHIC DESIGN';
  }
  if (ext === 'svg') {
    return 'GRAPHIC DESIGN';
  }
  if (['jpg', 'jpeg', 'avif'].includes(ext)) {
    return 'PHOTOGRAPHY';
  }
  if (['png', 'webp', 'bmp'].includes(ext)) {
    return 'GRAPHIC DESIGN';
  }
  return 'OTHER CREATIVE WORK';
}

function getFilterGroups(item) {
  const groups = new Set();
  if (item.mediaType === 'image') groups.add('images');
  if (item.mediaType === 'video') groups.add('videos');
  if (item.mediaType === 'audio') groups.add('audio');
  if (item.mediaType === 'document' || item.category === 'DOCUMENTS' || item.category === 'PRESENTATIONS') {
    groups.add('documents');
  }
  if (
    item.mediaType === 'design' ||
    item.ext === 'svg' ||
    item.category === 'GRAPHIC DESIGN' ||
    item.category === 'LOGOS & BRANDING' ||
    item.category === 'DIGITAL ART'
  ) {
    groups.add('graphics');
  }
  if (item.ext === 'gif' || item.category === 'ANIMATION') {
    groups.add('animations');
  }
  if (item.mediaType === '3d' || item.category === '3D PROJECTS') {
    groups.add('3d');
  }
  return Array.from(groups);
}

function scanDirectoryTree(baseRoot, relDir, state) {
  const currentAbs = relDir ? path.join(baseRoot, relDir) : baseRoot;
  if (!fs.existsSync(currentAbs)) return;

  const entries = fs.readdirSync(currentAbs, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  for (const entry of entries) {
    const entryName = entry.name;
    const entryRel = relDir ? `${relDir}/${entryName}` : entryName;

    if (entry.isDirectory()) {
      if (isWwwDirName(entryName)) {
        state.excludedWwwDirs.add(entryRel);
        continue;
      }
      if (TECHNICAL_DIRS.has(entryName) || entryName.startsWith('.')) {
        state.excludedTechDirs.add(entryRel);
        continue;
      }
      scanDirectoryTree(baseRoot, entryRel, state);
      continue;
    }

    if (!entry.isFile()) continue;

    // Pomiń pliki w samym katalogu głównym (np. README.md repozytorium, index.html, skills-lock.json)
    if (!relDir) continue;

    // Zapisz README.md z podkatalogu jako źródło prawdziwego opisu projektu, nie jako osobny kafelek
    if (/^readme\.md$/i.test(entryName)) {
      state.readmeByDir.set(relDir, path.join(currentAbs, entryName));
      continue;
    }

    const ext = path.extname(entryName).slice(1).toLowerCase();
    if (!ext) continue;
    const mediaType = getMediaType(ext);
    if (!mediaType) continue;

    const absPath = path.join(currentAbs, entryName);
    const stat = fs.statSync(absPath);
    if (stat.size === 0) continue;

    // Unikaj zduplikowanych ścieżek (gdy skanujemy katalog główny + extra-stage)
    if (state.seenRelPaths.has(entryRel)) continue;
    state.seenRelPaths.add(entryRel);

    const buf = fs.readFileSync(absPath);
    const sha1 = crypto.createHash('sha1').update(buf).digest('hex');

    if (state.seenHashes.has(sha1)) {
      state.duplicatesSkipped.push({
        skippedPath: entryRel,
        originalPath: state.seenHashes.get(sha1),
        sha1: sha1.slice(0, 12),
        sizeBytes: stat.size,
      });
      continue;
    }
    state.seenHashes.set(sha1, entryRel);

    const shortId = crypto
      .createHash('sha1')
      .update(entryRel)
      .digest('hex')
      .slice(0, 12);

    const lastModified =
      state.gitDates.get(entryRel) || stat.mtime.toISOString();

    state.rawItems.push({
      id: `m_${shortId}`,
      title: humanizeSlug(entryName) || entryName,
      fileName: entryName,
      relPath: entryRel,
      absPath,
      dirPath: relDir,
      rootFolder: entryRel.split('/')[0],
      ext,
      mediaType,
      sizeBytes: stat.size,
      sizeFormatted: formatBytes(stat.size),
      sha1: sha1.slice(0, 12),
      lastModified,
    });
  }
}

function readRealFolderDescription(dirPath, readmeByDir) {
  // Szukaj README.md w bieżącym katalogu (bez wymyślania treści)
  const readmeAbs = readmeByDir.get(dirPath);
  if (!readmeAbs || !fs.existsSync(readmeAbs)) return null;
  try {
    const raw = fs.readFileSync(readmeAbs, 'utf8');
    const lines = raw
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    let title = null;
    let description = null;
    for (const ln of lines) {
      if (!title && ln.startsWith('#')) {
        title = ln.replace(/^#+\s*/, '').replace(/`/g, '').trim();
      } else if (
        !description &&
        !ln.startsWith('#') &&
        !ln.startsWith('```') &&
        !ln.startsWith('|') &&
        !ln.startsWith('-') &&
        ln.length > 20
      ) {
        description = ln.replace(/[*_`]/g, '').trim();
      }
      if (title && description) break;
    }
    return { title, description };
  } catch {
    return null;
  }
}

function runPythonPreviewGenerator(rawItems) {
  if (!fs.existsSync(PREVIEW_PY) || !rawItems.length) return {};
  fs.mkdirSync(THUMB_DIR, { recursive: true });
  const env = { ...process.env };
  if (fs.existsSync('/tmp/py_tools')) {
    env.PYTHONPATH = env.PYTHONPATH
      ? `/tmp/py_tools:${env.PYTHONPATH}`
      : '/tmp/py_tools';
  }
  const proc = spawnSync(
    'python3',
    [PREVIEW_PY],
    {
      input: JSON.stringify({ thumbDir: THUMB_DIR, items: rawItems }),
      encoding: 'utf8',
      env,
      maxBuffer: 64 * 1024 * 1024,
      timeout: 240000,
    }
  );
  if (proc.status !== 0) {
    console.warn('[scan-media] Ostrzeżenie generatora miniatur:', proc.stderr || proc.error);
    return {};
  }
  try {
    return JSON.parse(proc.stdout || '{}');
  } catch (err) {
    console.warn('[scan-media] Nie udało się sparsować odpowiedzi generatora miniatur:', err.message);
    return {};
  }
}

function buildProjectTitle(dirPath, overrides, readmeMeta) {
  if (overrides.projectTitles && overrides.projectTitles[dirPath]) {
    return overrides.projectTitles[dirPath];
  }
  if (readmeMeta && readmeMeta.title) {
    return readmeMeta.title;
  }
  const segments = dirPath.split('/');
  if (segments.length === 1) {
    return segments[0].toUpperCase();
  }
  const root = segments[0].toUpperCase();
  const rest = segments
    .slice(1)
    .map((s) => s.replace(/[_-]+/g, ' '))
    .join(' · ');
  return `${root} — ${rest}`;
}

function chooseProjectCover(assets) {
  // Preferuj obrazy rastrowe (JPG/PNG/WEBP), następnie klatkę wideo, podgląd PDF/PSD, SVG, a na końcu audio
  const score = (a) => {
    if (!a.thumbnail) return 0;
    if (a.mediaType === 'image' && ['jpg', 'jpeg', 'webp', 'png'].includes(a.ext)) return 100;
    if (a.mediaType === 'video') return 90;
    if (a.ext === 'pdf') return 80;
    if (a.ext === 'psd') return 75;
    if (a.ext === 'svg') return 70;
    if (a.mediaType === 'audio') return 60;
    return 40;
  };
  const sorted = [...assets].sort((a, b) => score(b) - score(a));
  return sorted[0] || assets[0];
}

function parseCliArgs() {
  const args = process.argv.slice(2);
  let extraStage = null;
  for (const arg of args) {
    if (arg.startsWith('--extra-stage=')) {
      extraStage = arg.slice('--extra-stage='.length);
    }
  }
  return { extraStage };
}

function main() {
  const { extraStage } = parseCliArgs();
  const overrides = loadOverrides();
  const gitDates = getGitLastModifiedMap();

  const state = {
    excludedWwwDirs: new Set(),
    excludedTechDirs: new Set(),
    seenRelPaths: new Set(),
    seenHashes: new Map(),
    duplicatesSkipped: [],
    readmeByDir: new Map(),
    rawItems: [],
    gitDates,
  };

  // 1. Skanuj repozytorium główne
  scanDirectoryTree(REPO_ROOT, '', state);

  // 2. Opcjonalny katalog przejściowy (np. pliki z origin/main podczas testów na rozwidlonej gałęzi)
  if (extraStage && fs.existsSync(extraStage)) {
    scanDirectoryTree(path.resolve(extraStage), '', state);
  }

  // 3. Wygeneruj miniatury i odczytaj metadane techniczne (wymiary, czas trwania, strony PDF, waveform)
  const previewMap = runPythonPreviewGenerator(state.rawItems);

  // 4. Zbuduj finalną tablicę zasobów multimedialnych (bez absPath)
  const items = state.rawItems.map((raw) => {
    const prev = previewMap[raw.id] || { metadata: {}, thumbnail: null, previewSupported: false };
    const enriched = {
      id: raw.id,
      title: raw.title,
      fileName: raw.fileName,
      relPath: raw.relPath,
      url: `../${raw.relPath.split('/').map(encodeURIComponent).join('/')}`,
      pagesUrl: `${PAGES_BASE_URL}/${raw.relPath.split('/').map(encodeURIComponent).join('/')}`,
      repoBlobUrl: `${REPO_BLOB_BASE}/${raw.relPath.split('/').map(encodeURIComponent).join('/')}`,
      dirPath: raw.dirPath,
      rootFolder: raw.rootFolder,
      ext: raw.ext,
      mediaType: raw.mediaType,
      sizeBytes: raw.sizeBytes,
      sizeFormatted: raw.sizeFormatted,
      sha1: raw.sha1,
      lastModified: raw.lastModified,
      thumbnail: prev.thumbnail
        ? `../${prev.thumbnail.split('/').map(encodeURIComponent).join('/')}`
        : null,
      thumbnailRepoPath: prev.thumbnail || null,
      previewSupported: Boolean(prev.previewSupported),
      metadata: prev.metadata || {},
    };
    enriched.category = classifyCategory(enriched, overrides);
    enriched.filterGroups = getFilterGroups(enriched);
    return enriched;
  });

  // 5. Zgrupuj zasoby w projekty według struktury katalogów (dirPath)
  const byDir = new Map();
  for (const item of items) {
    if (!byDir.has(item.dirPath)) {
      byDir.set(item.dirPath, []);
    }
    byDir.get(item.dirPath).push(item);
  }

  const projects = [];
  for (const [dirPath, dirItems] of byDir.entries()) {
    const readmeMeta =
      readRealFolderDescription(dirPath, state.readmeByDir) ||
      readRealFolderDescription(dirPath.split('/')[0], state.readmeByDir);

    const projectId = `proj_${crypto.createHash('sha1').update(dirPath).digest('hex').slice(0, 10)}`;
    const categories = Array.from(new Set(dirItems.map((i) => i.category)));
    const mediaTypes = Array.from(new Set(dirItems.map((i) => i.mediaType)));
    const filterGroups = Array.from(new Set(dirItems.flatMap((i) => i.filterGroups)));
    const extensions = Array.from(new Set(dirItems.map((i) => i.ext.toUpperCase())));
    const totalBytes = dirItems.reduce((acc, i) => acc + i.sizeBytes, 0);
    const latestDate = dirItems
      .map((i) => i.lastModified)
      .sort()
      .slice(-1)[0];

    const coverAsset = chooseProjectCover(dirItems);
    const title = buildProjectTitle(dirPath, overrides, dirPath.includes('/') ? null : readmeMeta);

    // Wyłącznie faktyczny opis (z README katalogu lub precyzyjne podsumowanie zawartości — bez halucynacji AI)
    const factualSummary = `Katalog źródłowy ${dirPath} — ${dirItems.length} ${
      dirItems.length === 1 ? 'plik' : dirItems.length < 5 ? 'pliki' : 'plików'
    } (${extensions.join(', ')}) o łącznym rozmiarze ${formatBytes(totalBytes)}.`;
    const description =
      !dirPath.includes('/') && readmeMeta && readmeMeta.description
        ? readmeMeta.description
        : factualSummary;

    for (const asset of dirItems) {
      asset.projectId = projectId;
      asset.projectTitle = title;
    }

    projects.push({
      id: projectId,
      title,
      sourceDir: dirPath,
      rootFolder: dirPath.split('/')[0],
      repoDirUrl: `${REPO_TREE_BASE}/${dirPath.split('/').map(encodeURIComponent).join('/')}`,
      description,
      fileCount: dirItems.length,
      totalBytes,
      totalSizeFormatted: formatBytes(totalBytes),
      categories,
      primaryCategory: categories[0] || 'OTHER CREATIVE WORK',
      mediaTypes,
      filterGroups,
      extensions,
      lastModified: latestDate,
      coverThumbnail: coverAsset ? coverAsset.thumbnail : null,
      coverMediaType: coverAsset ? coverAsset.mediaType : 'other',
      coverExt: coverAsset ? coverAsset.ext : '',
      coverAssetId: coverAsset ? coverAsset.id : null,
      assetIds: dirItems.map((i) => i.id),
    });
  }

  projects.sort((a, b) => a.sourceDir.localeCompare(b.sourceDir));

  // Statystyki kategorii i formatów
  const categoryCounts = {};
  for (const cat of ALL_CATEGORIES) categoryCounts[cat] = 0;
  const formatCounts = {};
  const mediaTypeCounts = {};

  for (const item of items) {
    categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
    const upExt = item.ext.toUpperCase();
    formatCounts[upExt] = (formatCounts[upExt] || 0) + 1;
    mediaTypeCounts[item.mediaType] = (mediaTypeCounts[item.mediaType] || 0) + 1;
  }

  const totalBytesAll = items.reduce((s, i) => s + i.sizeBytes, 0);

  const indexPayload = {
    generatedAt: new Date().toISOString(),
    repository: GITHUB_REPO,
    pagesBaseUrl: `${PAGES_BASE_URL}/`,
    summary: {
      totalFiles: items.length,
      totalProjects: projects.length,
      totalBytes: totalBytesAll,
      totalSizeFormatted: formatBytes(totalBytesAll),
      excludedWwwCount: state.excludedWwwDirs.size,
      excludedWwwDirectories: Array.from(state.excludedWwwDirs).sort(),
      duplicatesSkippedCount: state.duplicatesSkipped.length,
      duplicatesSkipped: state.duplicatesSkipped,
      supportedFormatsDetected: Object.keys(formatCounts).sort(),
      categoryCounts,
      formatCounts,
      mediaTypeCounts,
    },
    categories: ALL_CATEGORIES,
    projects,
    items,
  };

  fs.mkdirSync(path.dirname(OUTPUT_JSON), { recursive: true });
  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(indexPayload, null, 2) + '\n', 'utf8');

  console.log(
    `[scan-media] Plików multimedialnych: ${items.length} | Projektów: ${projects.length} | Wykluczonych www*: ${state.excludedWwwDirs.size} | Pominiętych duplikatów: ${state.duplicatesSkipped.length}`
  );
}

main();
