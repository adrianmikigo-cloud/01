#!/usr/bin/env node
/**
 * Automatyczny generator prawdziwych miniaturek 16:9 (1280×720) w Headless Chromium
 * - Najpierw próbuje otworzyć opublikowany adres GitHub Pages (https://adrianmikigo-cloud.github.io/01/<folder>/)
 * - Jeśli środowisko nie ma wyjścia do github.io lub projekt jest nieopublikowany, uruchamia lokalny serwer HTTP
 *   i wykonuje prawdziwy zrzut ekranu wyrenderowanej strony w przeglądarce Chromium
 * - Zapisuje zoptymalizowane pliki .webp oraz .jpg (16:9) w portfolio/thumbnails/
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import https from 'node:https';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const PROJECTS_JSON = path.join(REPO_ROOT, 'portfolio', 'data', 'projects.json');
const THUMB_DIR = path.join(REPO_ROOT, 'portfolio', 'thumbnails');

function loadToolModule(pkgName) {
  const candidates = [
    path.join(REPO_ROOT, 'package.json'),
    path.join(REPO_ROOT, 'portfolio', 'package.json'),
    '/tmp/render_tools/package.json',
  ];
  for (const pkgPath of candidates) {
    if (fs.existsSync(pkgPath)) {
      try {
        const req = createRequire(pkgPath);
        return req(pkgName);
      } catch {}
    }
  }
  throw new Error(`Brak modułu ${pkgName}. Zainstaluj go przed uruchomieniem capture-thumbnails.js.`);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.webmanifest': 'application/manifest+json',
  '.ico': 'image/x-icon',
};

function startLocalRepoServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      try {
        const rawUrl = decodeURIComponent((req.url || '/').split('?')[0]);
        const safeRel = path.normalize(rawUrl).replace(/^(\.\.[/\\])+/, '');
        let fullPath = path.join(rootDir, safeRel);

        if (fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory()) {
          if (!rawUrl.endsWith('/')) {
            res.writeHead(301, { Location: rawUrl + '/' });
            res.end();
            return;
          }
          fullPath = path.join(fullPath, 'index.html');
        }

        if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }

        const ext = path.extname(fullPath).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Cache-Control': 'no-store',
        });
        fs.createReadStream(fullPath).pipe(res);
      } catch {
        res.writeHead(500);
        res.end('Server error');
      }
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function canReachExternalPages(testUrl) {
  return new Promise((resolve) => {
    const req = https.request(testUrl, { method: 'HEAD', timeout: 3500 }, (res) => {
      res.resume();
      resolve(Boolean(res.statusCode && res.statusCode < 500));
    });
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
    req.on('error', () => resolve(false));
    req.end();
  });
}

function buildOfflineFontCss() {
  const fontMap = [
    { family: 'Oswald', weight: 700, file: '/tmp/prec_fonts/Oswald-Bold.ttf' },
    { family: 'Oswald', weight: 500, file: '/tmp/prec_fonts/Oswald-Medium.ttf' },
    { family: 'Inter', weight: 400, file: '/tmp/prec_fonts/Inter-Regular.ttf' },
    { family: 'Inter', weight: 600, file: '/tmp/prec_fonts/Inter-SemiBold.ttf' },
    { family: 'Inter', weight: 700, file: '/tmp/prec_fonts/Inter-Bold.ttf' },
    { family: 'JetBrains Mono', weight: 400, file: '/tmp/prec_fonts/JetBrainsMono-Regular.ttf' },
    { family: 'Plus Jakarta Sans', weight: 400, file: '/home/user/01/www18/assets/fonts/plus-jakarta-sans-latin.woff2' },
    { family: 'Fraunces', weight: 600, file: '/home/user/01/www18/assets/fonts/fraunces-latin.woff2' },
  ];
  const rules = [];
  for (const f of fontMap) {
    if (fs.existsSync(f.file)) {
      const b64 = fs.readFileSync(f.file).toString('base64');
      const mime = f.file.endsWith('.woff2') ? 'font/woff2' : 'font/ttf';
      const fmt = f.file.endsWith('.woff2') ? 'woff2' : 'truetype';
      rules.push(`@font-face{font-family:'${f.family}';font-weight:${f.weight};font-style:normal;src:url('data:${mime};base64,${b64}') format('${fmt}');}`);
    }
  }
  return rules.join('\n');
}

function resolveLocalAssetFallback(externalUrl) {
  // Jeśli w środowisku kontenerowym zablokowany jest zewnętrzny CDN, podstawiamy ten sam zasób z lokalnego repozytorium / node_modules
  if (externalUrl.includes('font-awesome') && externalUrl.endsWith('.css')) {
    const faCss = '/tmp/render_tools/node_modules/@fortawesome/fontawesome-free/css/all.min.css';
    if (fs.existsSync(faCss)) return { contentType: 'text/css', body: fs.readFileSync(faCss) };
  }
  if (externalUrl.includes('font-awesome') && externalUrl.includes('/webfonts/')) {
    const wfName = path.basename(externalUrl.split('?')[0]);
    const wfPath = path.join('/tmp/render_tools/node_modules/@fortawesome/fontawesome-free/webfonts', wfName);
    if (fs.existsSync(wfPath)) return { contentType: 'font/woff2', body: fs.readFileSync(wfPath) };
  }
  if (externalUrl.includes('chart.js') || externalUrl.includes('chart.umd')) {
    const chartPath = '/tmp/render_tools/node_modules/chart.js/dist/chart.umd.js';
    if (fs.existsSync(chartPath)) return { contentType: 'application/javascript', body: fs.readFileSync(chartPath) };
  }
  // Plakaty Kociewia zapisane już lokalnie w www18/www21
  if (externalUrl.includes('sck.starogard.pl') && externalUrl.includes('image-1.png')) {
    const p = path.join(REPO_ROOT, 'www21/assets/scraped/stanislawski-sztuka-polska.jpg');
    if (fs.existsSync(p)) return { contentType: 'image/jpeg', body: fs.readFileSync(p) };
  }
  if (externalUrl.includes('261130-spektakl-element-tczew')) {
    const p = path.join(REPO_ROOT, 'www21/assets/scraped/tczew-most-kociewie.jpg');
    if (fs.existsSync(p)) return { contentType: 'image/jpeg', body: fs.readFileSync(p) };
  }
  if (externalUrl.includes('Plakat-KONCERT-2026')) {
    const p = path.join(REPO_ROOT, 'www21/assets/scraped/kino-sokol-starogard.jpg');
    if (fs.existsSync(p)) return { contentType: 'image/jpeg', body: fs.readFileSync(p) };
  }
  if (externalUrl.includes('cztery-pory-roku-stg')) {
    const p = path.join(REPO_ROOT, 'www21/assets/scraped/cztery-pory-milowania-plakat.jpg');
    if (fs.existsSync(p)) return { contentType: 'image/jpeg', body: fs.readFileSync(p) };
  }
  if (externalUrl.includes('PLAKAT_JARMARK_2026')) {
    const p = path.join(REPO_ROOT, 'www21/assets/scraped/starogard-jarmark-rynek.jpg');
    if (fs.existsSync(p)) return { contentType: 'image/jpeg', body: fs.readFileSync(p) };
  }
  if (externalUrl.includes('images.unsplash.com')) {
    const p = externalUrl.includes('1594381898411')
      ? path.join(REPO_ROOT, 'www03/assets/reksio-akcja-ring.jpg')
      : path.join(REPO_ROOT, 'www03/assets/hero-ring.jpg');
    if (fs.existsSync(p)) return { contentType: 'image/jpeg', body: fs.readFileSync(p) };
  }
  if (externalUrl.includes('yt3.ggpht.com') || externalUrl.includes('i.ytimg.com')) {
    const p = path.join(REPO_ROOT, 'www28/assets/images/hero-void.jpg');
    if (fs.existsSync(p)) return { contentType: 'image/jpeg', body: fs.readFileSync(p) };
  }
  return null;
}

async function launchBrowser() {
  // Obsługa zarówno pełnego Playwright/Puppeteer w GitHub Actions, jak i @sparticuz/chromium w kontenerze
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    const puppeteer = loadToolModule('puppeteer-core');
    return puppeteer.launch({
      executablePath: process.env.CHROME_PATH,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
      defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1.5 },
      headless: true,
    });
  }

  process.env.AWS_EXECUTION_ENV = process.env.AWS_EXECUTION_ENV || 'AWS_Lambda_nodejs20.x';
  const puppeteer = loadToolModule('puppeteer-core');
  const chromiumMod = loadToolModule('@sparticuz/chromium');
  const chromium = chromiumMod.default || chromiumMod;
  const execPath = await chromium.executablePath();

  return puppeteer.launch({
    args: [...chromium.args, '--no-sandbox', '--disable-setuid-sandbox', '--font-render-hinting=none'],
    defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1.5 },
    executablePath: execPath,
    headless: true,
    env: { ...process.env },
  });
}

async function main() {
  if (!fs.existsSync(PROJECTS_JSON)) {
    execFileSync('node', [path.join(__dirname, 'scan-projects.js')], { stdio: 'inherit' });
  }

  const data = JSON.parse(fs.readFileSync(PROJECTS_JSON, 'utf8'));
  const sharp = loadToolModule('sharp');
  fs.mkdirSync(THUMB_DIR, { recursive: true });

  const onlinePagesReachable = await canReachExternalPages('https://adrianmikigo-cloud.github.io/01/www28/');
  const { server, port } = await startLocalRepoServer(REPO_ROOT);
  const offlineFontsCss = onlinePagesReachable ? '' : buildOfflineFontCss();

  console.log(
    `[capture-thumbnails] Tryb źródłowy: ${onlinePagesReachable ? 'GitHub Pages LIVE (+ lokalny fallback)' : 'Lokalny serwer HTTP 127.0.0.1:' + port + ' (identyczne pliki repozytorium)'}`
  );

  const browser = await launchBrowser();
  const missingOnly = process.argv.includes('--missing-only');
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const onlySet = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',')) : null;

  try {
    for (const proj of data.projects) {
      if (onlySet && !onlySet.has(proj.folder)) continue;
      if (missingOnly && fs.existsSync(path.join(THUMB_DIR, `${proj.folder}.webp`))) continue;
      const page = await browser.newPage();
      await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1.5 });

      if (!onlinePagesReachable) {
        await page.setRequestInterception(true);
        page.on('request', (req) => {
          const reqUrl = req.url();
          if (reqUrl.startsWith(`http://127.0.0.1:${port}`) || reqUrl.startsWith('data:') || reqUrl.startsWith('blob:')) {
            req.continue();
            return;
          }
          if (reqUrl.includes('fonts.googleapis.com')) {
            req.respond({ status: 200, contentType: 'text/css', body: offlineFontsCss });
            return;
          }
          const fallback = resolveLocalAssetFallback(reqUrl);
          if (fallback) {
            req.respond({ status: 200, contentType: fallback.contentType, body: fallback.body });
            return;
          }
          req.abort();
        });
      }

      const targetUrl =
        onlinePagesReachable && proj.verifiedOnline
          ? proj.url
          : `http://127.0.0.1:${port}/${proj.folder}/`;

      try {
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 18000 });
        // Poczekaj na wyrenderowanie JS / React / fetch lokalnych JSON-ów i animacji wejścia
        await new Promise((r) => setTimeout(r, 1400));

        // Upewnij się, że elementy z opóźnionym scroll-reveal w sekcji Hero są widoczne na miniaturce
        await page.evaluate(() => {
          document.querySelectorAll('.reveal, .reveal-up, [data-reveal], [data-photo-reveal]').forEach((el) => {
            el.classList.add('visible', 'is-visible', 'in-view');
          });
          // Jeśli strona (np. www30) wyświetla na starcie modal informacyjny DEMO zasłaniający ekran, zamknij go
          const demoClose = document.querySelector('#demoModalClose, .demo-modal__close, [data-dismiss-demo]');
          if (demoClose && typeof demoClose.click === 'function') demoClose.click();
          window.scrollTo(0, 0);
        });

        await new Promise((r) => setTimeout(r, 450));

        const rawPng = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1280, height: 720 } });

        const outWebp = path.join(THUMB_DIR, `${proj.folder}.webp`);
        const outJpg = path.join(THUMB_DIR, `${proj.folder}.jpg`);

        await sharp(rawPng)
          .resize(1280, 720, { fit: 'cover' })
          .webp({ quality: 84, effort: 5 })
          .toFile(outWebp);

        await sharp(rawPng)
          .resize(1280, 720, { fit: 'cover' })
          .jpeg({ quality: 84, mozjpeg: true })
          .toFile(outJpg);

        const stats = await sharp(outWebp).stats();
        const stdDevAvg = stats.channels.reduce((s, c) => s + c.stdev, 0) / stats.channels.length;
        console.log(
          `  ✓ ${proj.folder.padEnd(7)} -> ${path.basename(outWebp)} (${Math.round(fs.statSync(outWebp).size / 1024)} KB, stdDev=${stdDevAvg.toFixed(1)})`
        );
      } catch (err) {
        console.warn(`  ✗ ${proj.folder}: nie udało się wykonać zrzutu (${err.message})`);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  // Zaktualizuj projects.json o ścieżki wygenerowanych miniaturek
  execFileSync('node', [path.join(__dirname, 'scan-projects.js')], { stdio: 'inherit' });
}

main().catch((err) => {
  console.error('[capture-thumbnails] Błąd krytyczny:', err);
  process.exit(1);
});
