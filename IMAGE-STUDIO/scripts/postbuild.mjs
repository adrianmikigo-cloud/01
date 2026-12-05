/**
 * Publishes `dist/` as `app/` for GitHub Pages (legacy branch deploy of `main`):
 *
 *   IMAGE-STUDIO/index.html      landing page -> ./app/
 *   IMAGE-STUDIO/app/index.html  the studio (renamed from dist/app.html)
 *   IMAGE-STUDIO/app/assets/     bundled JS + CSS
 *   IMAGE-STUDIO/app/projects/   bundled example project
 *
 * No server-side build step is needed: committing app/ is the deployment.
 */
import { cp, mkdir, rename, rm, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const APP = path.join(ROOT, 'app');

if (!existsSync(path.join(DIST, 'app.html'))) {
  console.error('dist/app.html missing — run vite build first');
  process.exit(1);
}

// the built app becomes app/index.html so …/IMAGE-STUDIO/app/ opens directly
await rename(path.join(DIST, 'app.html'), path.join(DIST, 'index.html'));

await rm(APP, { recursive: true, force: true });
await mkdir(APP, { recursive: true });
await cp(DIST, APP, { recursive: true });

const files = [];
const walk = async (dir, base = '') => {
  const { readdir } = await import('node:fs/promises');
  for (const entry of await readdir(dir)) {
    const full = path.join(dir, entry);
    if ((await stat(full)).isDirectory()) await walk(full, path.join(base, entry));
    else files.push(path.join(base, entry));
  }
};
await walk(APP);
console.log(`published ${files.length} files to app/`);
