/**
 * Exports every piece of game content to public/data/game-data.json so the
 * content can be inspected, diffed and served without a build step.
 * Run: node tools/export-data.mjs
 */
import { build } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lwa-export-'));
const entry = path.join(tmp, 'data.ts');
fs.writeFileSync(entry, `
export { LOCATIONS } from '${ROOT}/src/game/data/locations.ts';
export { ITEMS } from '${ROOT}/src/game/data/items.ts';
export { DIALOGUES } from '${ROOT}/src/game/data/dialogues.ts';
export { PUZZLES } from '${ROOT}/src/systems/Puzzles.ts';
export { QUESTS } from '${ROOT}/src/game/data/quests.ts';
export { ACHIEVEMENTS } from '${ROOT}/src/game/data/achievements.ts';
`);
const outDir = path.join(tmp, 'out');
const stubs = path.join(tmp, 'stubs');
fs.mkdirSync(stubs, { recursive: true });
fs.writeFileSync(path.join(stubs, 'howler.js'), 'export class Howl { play(){} stop(){} pause(){} volume(){return 0} fade(){} playing(){return false} }\nexport const Howler={volume(){},ctx:null};\n');
fs.writeFileSync(path.join(stubs, 'gsap.js'), 'export const gsap={to(){},from(){},fromTo(){},set(){},timeline(){return{to(){return this}}}};export default gsap;\n');
await build({
  root: ROOT, logLevel: 'error',
  resolve: { alias: { howler: path.join(stubs, 'howler.js'), gsap: path.join(stubs, 'gsap.js') } },
  build: { outDir, emptyOutDir: true, lib: { entry, formats: ['es'], fileName: 'data' }, rollupOptions: { external: ['phaser'] }, minify: false },
});
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const mod = await import(`data:text/javascript;base64,${Buffer.from(fs.readFileSync(path.join(outDir, 'data.js'), 'utf8')).toString('base64')}`);

const strip = (obj) => JSON.parse(JSON.stringify(obj, (key, value) => (typeof value === 'function' ? undefined : value)));
const payload = {
  episode: { id: 'lwa-ep01', title: 'The Missing Key', version: 1 },
  generatedAt: new Date().toISOString(),
  locations: strip(mod.LOCATIONS),
  items: strip(mod.ITEMS),
  dialogues: strip(mod.DIALOGUES),
  puzzles: Object.values(mod.PUZZLES).map((p) => ({
    id: p.id, title: p.title, kind: p.kind, intro: p.intro,
    hint: p.hint, clues: (p.clues ?? []).map((c) => ({ text: c.text })),
    data: strip(p.data),
  })),
  quests: mod.QUESTS.map((q) => ({
    id: q.id, title: q.title, kind: q.kind, description: q.description,
    requires: q.requires ?? null, hidden: !!q.hidden,
    objectives: q.objectives.map((o) => ({ id: o.id, text: o.text })),
  })),
  achievements: mod.ACHIEVEMENTS,
};
const dst = path.join(ROOT, 'public', 'data', 'game-data.json');
fs.writeFileSync(dst, JSON.stringify(payload, null, 2));
fs.rmSync(tmp, { recursive: true, force: true });
console.log('wrote', path.relative(ROOT, dst), `${(fs.statSync(dst).size / 1024).toFixed(1)} kB`);
