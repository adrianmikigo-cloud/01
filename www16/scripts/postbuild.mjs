import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const tmpBuildDir = path.join(rootDir, '.tmp-build');
const outStaticDir = path.join(rootDir, 'static');

if (!fs.existsSync(tmpBuildDir)) {
  throw new Error('.tmp-build directory missing after vite build');
}

if (fs.existsSync(outStaticDir)) {
  fs.rmSync(outStaticDir, { recursive: true, force: true });
}

fs.cpSync(path.join(tmpBuildDir, 'static'), outStaticDir, { recursive: true });
fs.copyFileSync(path.join(tmpBuildDir, 'app.html'), path.join(rootDir, 'index.html'));
fs.rmSync(tmpBuildDir, { recursive: true, force: true });

console.log('Postbuild complete: www16/index.html + www16/static/ ready for static hosting.');
