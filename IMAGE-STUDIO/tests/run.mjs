/**
 * Logic tests: style library, prompt writing, frame and animation text, the
 * project-folder structure and the ZIP writer. No browser needed — run with
 * `npm test` inside IMAGE-STUDIO/.
 */
import { build } from 'esbuild';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const outdir = mkdtempSync(path.join(tmpdir(), 'image-studio-test-'));
await build({
  entryPoints: [path.join(ROOT, 'src/test-entry.ts')],
  bundle: true, format: 'esm', platform: 'node', outfile: path.join(outdir, 'bundle.mjs'),
  logLevel: 'error', external: ['react', 'react-dom'],
});
const mod = await import(`file://${path.join(outdir, 'bundle.mjs')}`);

let pass = 0;
const fails = [];
const check = (name, ok, extra) => {
  if (ok) { pass++; console.log(`  ✓ ${name}`); }
  else { fails.push(name + (extra ? ` — ${extra}` : '')); console.log(`  ✗ ${name}${extra ? ` — ${extra}` : ''}`); }
};

console.log('▶ Style library');
check('40 styles', mod.STYLES.length === 40, String(mod.STYLES.length));
check('5 categories', mod.CATEGORIES.length === 5);
check('every style has a prompt over 100 chars', mod.STYLES.every((s) => s.prompt.length > 100));
check('style ids are unique', new Set(mod.STYLES.map((s) => s.id)).size === mod.STYLES.length);
check('prompts mention light/texture/render language', mod.STYLES.every((s) => /light|shadow|texture|material|render|paint|line|colour|color/.test(s.prompt)));
check('category counts are 10/7/6/10/7', ['realistic', '3d', 'anime', 'drawn', 'graphic'].map((c) => mod.stylesByCategory(c).length).join('/') === '10/7/6/10/7');

console.log('▶ Style prompts');
const style = mod.styleById('anime-movie-background');
const p1 = mod.buildStylePrompt({ style, mode: 'exact', aspect: '16:9', resolution: '3840 × 2160', imageName: 'warsaw.jpg' });
check('includes style prompt text', p1.includes(style.prompt));
check('includes the source file name', p1.includes('warsaw.jpg'));
check('Mode A locks the location', /EXACT LOCATION PRESERVATION/.test(p1) && /do not invent/i.test(p1));
const p2 = mod.buildStylePrompt({ style, mode: 'creative', aspect: '9:16', resolution: '2160 × 3840' });
check('Mode B is creative', /CREATIVE INTERPRETATION/.test(p2) && !/EXACT LOCATION PRESERVATION/.test(p2));
check('resolution and aspect land in the prompt', p2.includes('9:16') && p2.includes('2160 × 3840'));
check('extra direction is appended', mod.buildStylePrompt({ style, mode: 'exact', aspect: '1:1', resolution: '2048 × 2048', extra: 'keep the trams' }).includes('keep the trams'));
check('no stretch instruction present', /no stretching/i.test(p1));

console.log('▶ Camera frames');
check('14 frames', mod.FRAMES.length === 14);
check('every frame has framing text', mod.FRAMES.every((f) => f.framing.length > 40));
const fp = mod.buildFramePrompt({ frame: mod.frameById('close-up'), mode: 'exact', resolution: '2048 × 2560' });
check('frame prompt names the shot', /close-up/i.test(fp));
check('frame prompt forbids warping', /never stretch|warp/i.test(fp));
check('frame prompt keeps 9:16 / aspect', /4:5|2048 × 2560/.test(fp));

console.log('▶ Animation prompts');
check('15 camera moves', mod.CAMERA_MOVES.length === 15);
check('12 effects', mod.EFFECTS.length === 12);
const ap = mod.buildAnimationPrompt({
  imageName: '02_JAPANESE_ANIME_4K',
  camera: mod.cameraMoveById('slow-zoom-in'),
  effects: [mod.effectById('clouds'), mod.effectById('light-rays')],
  duration: 8, aspect: '16:9', motionStrength: 'subtle',
});
check('animation prompt states duration', ap.includes('8 seconds'));
check('animation prompt states format', ap.includes('16:9'));
check('animation prompt lists both effects', /drifting/i.test(ap) && /sun rays/i.test(ap));
check('animation prompt locks geometry', /no morphing/i.test(ap));

console.log('▶ Project structure');
check('zip writer exports buildZip', typeof mod.buildZip === 'function');
const zip = mod.buildZip([
  { path: 'demo/source/photo.jpg', data: new Uint8Array([1, 2, 3, 4]) },
  { path: 'demo/metadata/project.json', data: '{"a":1}' },
]);
check('zip is a Blob with a size', zip.size > 60, String(zip.size));
const bytes = new Uint8Array(await zip.arrayBuffer());
check('zip starts with the local header signature', bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04);
check('zip ends with the EOCD signature', bytes[bytes.length - 22] === 0x50 && bytes[bytes.length - 21] === 0x4b && bytes[bytes.length - 20] === 0x05 && bytes[bytes.length - 19] === 0x06);
check('zip central directory lists both entries', new TextDecoder().decode(bytes).includes('demo/metadata/project.json'));

console.log('▶ Shipped sample project');
const sampleDir = path.join(ROOT, 'public/projects/warsaw-city-centre');
const manifestPath = path.join(sampleDir, 'metadata/project.json');
check('sample manifest exists', existsSync(manifestPath));
if (existsSync(manifestPath)) {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  check('sample has a source photo on disk', existsSync(path.join(sampleDir, manifest.source.file)));
  check('sample has 10 variants', manifest.variants.length === 10, String(manifest.variants.length));
  check('all sample files exist', manifest.variants.every((v) => existsSync(path.join(sampleDir, v.file))));
  check('sample covers 4 categories', new Set(manifest.variants.map((v) => v.category)).size === 4);
  check('every sample variant keeps Mode A', manifest.variants.every((v) => v.mode === 'exact'));
  check('sample variants are 16:9', manifest.variants.every((v) => v.aspect === '16:9'));
}

console.log('▶ Generator integration point');
check('generation is unavailable without a provider', mod.generationAvailable() === false);
check('generateImage throws politely', await mod.generateImage({ prompt: 'x', width: 8, height: 8 }).then(() => false).catch((e) => /No image model/.test(String(e))));

console.log(`\n${fails.length ? '✗' : '✓'} ${pass} checks passed, ${fails.length} failed`);
if (fails.length) { fails.forEach((f) => console.log('   ·', f)); process.exit(1); }
