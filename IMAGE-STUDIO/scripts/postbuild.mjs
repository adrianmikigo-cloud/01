/**
 * Turns `dist/` into the published `app/` folder:
 *   app/studio.html          the React app (Vite output)
 *   app/index.html           tiny landing page that forwards to studio.html
 *   app/projects/<slug>/...  the bundled example project, in the workflow layout
 *
 * GitHub Pages serves the `main` branch root, so committing this folder is the
 * whole deployment — no workflow, no build step on the server.
 */
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const APP = path.join(ROOT, 'app');

if (!existsSync(path.join(DIST, 'studio.html'))) {
  console.error('dist/studio.html missing — run vite build first');
  process.exit(1);
}

// the bundled example project lives in public/projects and Vite copies public/
// into dist/ on its own — nothing to duplicate here

// 2. landing page: /IMAGE-STUDIO/ -> /IMAGE-STUDIO/app/studio.html (the build)
const landing = await readFile(path.join(ROOT, 'index.html'), 'utf8');
await writeFile(path.join(DIST, 'index.html'), landing);

// 3. publish
await rm(APP, { recursive: true, force: true });
await mkdir(APP, { recursive: true });
await cp(DIST, APP, { recursive: true });

// inside app/, index.html sits next to studio.html, so the landing page there
// must forward to ./studio.html instead of ./app/studio.html
await writeFile(path.join(APP, 'index.html'), landing.replaceAll('./app/studio.html', './studio.html'));

const files = [];
const walk = async (dir, base = '') => {
  const { readdir, stat } = await import('node:fs/promises');
  for (const entry of await readdir(dir)) {
    const full = path.join(dir, entry);
    const s = await stat(full);
    if (s.isDirectory()) await walk(full, path.join(base, entry));
    else files.push(path.join(base, entry));
  }
};
await walk(APP);
console.log(`published ${files.length} files to app/`);
