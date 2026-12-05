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


console.log('▶ Cinematic shots — library');
check('10 shots', mod.CINEMA_SHOTS.length === 10, String(mod.CINEMA_SHOTS.length));
check('shot numbers 01..10', mod.CINEMA_SHOTS.map((s) => s.index).join(',') === '1,2,3,4,5,6,7,8,9,10');
check('15 cinematic effects', mod.CINEMA_EFFECTS.length === 15, String(mod.CINEMA_EFFECTS.length));
check('every shot has framing + camera text', mod.CINEMA_SHOTS.every((s) => s.framing.length > 40 && s.cameraText.length > 40));
check('every shot has a guard clause', mod.CINEMA_SHOTS.every((s) => s.guard.length > 20));
check('no shot turns on every effect', mod.CINEMA_SHOTS.every((s) => s.effects.length < mod.CINEMA_EFFECTS.length));

console.log('▶ Cinematic camera geometry');
const IR = 1780 / 1186;
const CTX = { imageRatio: IR, subject: { x: 0.635, y: 0.02, w: 0.30, h: 0.66 }, focus: { x: 0.82, y: 0.12 } };
check('base frame for 16:9 keeps the photo width', Math.abs(mod.baseFrame(IR, 16 / 9).w - 1) < 1e-9);
check('base frame for 9:16 is a vertical slice', mod.baseFrame(IR, 9 / 16).w < 0.5);
const vis = mod.visibleRect({ cx: 0.5, cy: 0.5, zoom: 2 }, IR, 16 / 9);
check('zoom 2 halves the visible width', Math.abs(vis.w - 0.5) < 1e-9);
check('visible rect stays inside the photo', mod.visibleRect({ cx: 0, cy: 1, zoom: 3 }, IR, 16 / 9).x === 0);
check('camera clamps to the photograph', (() => {
  const c = mod.clampCamera({ cx: 5, cy: -3, zoom: 3 }, IR, 16 / 9);
  return c.cx <= 1 && c.cy >= 0;
})());
check('retargeting 16:9 -> 9:16 keeps the subject', (() => {
  const a = { cx: 0.7, cy: 0.4, zoom: 2.2 };
  const b = mod.retargetCamera(a, IR, 16 / 9, 9 / 16);
  return Math.abs(b.cx - 0.7) < 0.2 && b.zoom > 1;
})());
check('cameraForRect fits a drawn box', (() => {
  const cam = mod.cameraForRect({ x: 0.6, y: 0.1, w: 0.2, h: 0.5 }, IR, 16 / 9);
  const v = mod.visibleRect(cam, IR, 16 / 9);
  return v.w <= 0.2 + 1e-6 || v.h <= 0.5 + 1e-6;
})());
check('easing is monotonic and pinned at both ends', (() => {
  const xs = [0, 0.25, 0.5, 0.75, 1].map((t) => mod.ease(t, 'in-out'));
  return xs[0] === 0 && Math.abs(xs[4] - 1) < 1e-9 && xs.every((v, i) => i === 0 || v >= xs[i - 1]);
})());
check('zoom interpolation is geometric', Math.abs(mod.lerpZoom(1, 4, 0.5) - 2) < 1e-9);
check('cameraAt lands exactly on both cameras', (() => {
  const a = { cx: 0.2, cy: 0.3, zoom: 1 };
  const b = { cx: 0.7, cy: 0.5, zoom: 6 };
  const s = mod.cameraAt(a, b, 0, 'linear');
  const e = mod.cameraAt(a, b, 1, 'linear');
  return s.cx === 0.2 && Math.abs(e.zoom - 6) < 1e-9;
})());
check('shot sizes grow with zoom', mod.shotSize(1) === 'wide' && mod.shotSize(9) === 'extreme-detail');
check('motion words describe a push in', mod.motionWords({ cx: 0.5, cy: 0.5, zoom: 1 }, { cx: 0.5, cy: 0.5, zoom: 3 }).direction === 'push in');

console.log('▶ Cinematic plans — 10 different moves from one photo');
const cfgs = mod.allConfigs('16:9', [], {});
check('ten configurations', Object.keys(cfgs).length === 10);
const plans = mod.CINEMA_SHOTS.map((s) => mod.planShot(s, CTX, mod.settingsOf(cfgs[s.id])));
check('every start camera is inside the photograph', plans.every((p) =>
  p.start.cx >= 0 && p.start.cx <= 1 && p.start.cy >= 0 && p.start.cy <= 1 && p.start.zoom >= 1));
check('every end camera is inside the photograph', plans.every((p) =>
  p.end.cx >= 0 && p.end.cx <= 1 && p.end.cy >= 0 && p.end.cy <= 1 && p.end.zoom >= 1));
check('every shot actually moves', plans.every((p) =>
  Math.abs(Math.log(p.end.zoom / p.start.zoom)) > 0.05 || Math.hypot(p.end.cx - p.start.cx, p.end.cy - p.start.cy) > 0.02));
check('all ten start/end pairs are distinct', new Set(plans.map((p) => [
  p.start.cx, p.start.cy, p.start.zoom, p.end.cx, p.end.cy, p.end.zoom].map((n) => n.toFixed(3)).join('|'))).size === 10);
check('extreme detail ends much tighter than it starts', plans[1].end.zoom > plans[1].start.zoom * 1.6);
check('crop-in opens on the whole photograph', plans[2].start.zoom === 1);
check('pan shot starts left of where it ends', plans[4].start.cx < plans[4].end.cx);
check('tilt shot climbs the facade', plans[5].start.cy > plans[5].end.cy);
check('hero shot is nearly locked off', Math.abs(Math.log(plans[9].end.zoom / plans[9].start.zoom)) < 0.5);
check('vertical session keeps every shot vertical-safe', mod.CINEMA_SHOTS.every((s) => {
  const cfg = mod.configFor(s, '9:16', []);
  const p = mod.planShot(s, CTX, mod.settingsOf(cfg));
  return p.start.cy >= 0 && p.end.cy <= 1;
}));
check('a tiny building selection never collapses the ten framings', (() => {
  const tiny = { ...CTX, subject: { x: 0.45, y: 0.72, w: 0.06, h: 0.05 } };
  const zs = mod.CINEMA_SHOTS.map((s) => mod.planShot(s, tiny, mod.settingsOf(mod.configFor(s, '16:9', []))).end.zoom);
  return Math.max(...zs) <= 14 && new Set(zs.map((z) => z.toFixed(2))).size >= 6;
})());
check('a bigger building selection pulls the camera wider', (() => {
  const wide = { ...CTX, subject: { x: 0.5, y: 0.1, w: 0.45, h: 0.7 } };
  const small = { ...CTX, subject: { x: 0.6, y: 0.1, w: 0.12, h: 0.3 } };
  const cfg = mod.settingsOf(mod.configFor(mod.CINEMA_SHOTS[0], '16:9', []));
  return mod.planShot(mod.CINEMA_SHOTS[0], small, cfg).end.zoom > mod.planShot(mod.CINEMA_SHOTS[0], wide, cfg).end.zoom;
})());
check('"set framing as end" reproduces that framing', (() => {
  const target = { cx: 0.62, cy: 0.3, zoom: 3.4 };
  const f = mod.factorsFor(target, CTX, '16:9');
  const cfg = { ...mod.configFor(mod.CINEMA_SHOTS[0], '16:9', []), ...f };
  const p = mod.planShot(mod.CINEMA_SHOTS[0], CTX, mod.settingsOf(cfg));
  return Math.abs(p.end.zoom - target.zoom) / target.zoom < 0.05 && Math.abs(p.end.cx - target.cx) < 0.06;
})());

console.log('▶ Cinematic prompts');
const P_ARGS = {
  shot: mod.CINEMA_SHOTS[0], presetName: 'Slow Zoom In',
  imageName: 'warsaw-city-centre_drone-in-warsaw-2.jpg',
  context: CTX, settings: mod.settingsOf(cfgs['slow-zoom-in']),
  effects: ['cinematic-light'], imageSize: { w: 1780, h: 1186 }, longEdge: 3840,
};
const cp = mod.buildCinemaPrompt(P_ARGS);
check('prompt names the source photograph', cp.video.includes('warsaw-city-centre_drone-in-warsaw-2.jpg'));
check('prompt forbids changing the location', /Do not change the location/i.test(cp.video));
check('prompt states duration and format', cp.video.includes('8-second') && cp.video.includes('16:9'));
check('prompt carries the real camera numbers', /Scale goes from \d+ % to \d+ %/.test(cp.video));
check('prompt describes the building position in the frame', /of the image width/.test(cp.video));
check('prompt asks for stable architectural geometry', /no morphing|no camera shake|verticals/i.test(cp.video));
check('frame prompt is a different text from the video prompt', cp.frame !== cp.video);
const promptsAll = mod.CINEMA_SHOTS.map((s) => mod.buildCinemaPrompt({ ...P_ARGS, shot: s, settings: mod.settingsOf(cfgs[s.id]) }).video);
check('all ten prompts differ', new Set(promptsAll).size === 10);
check('every prompt mentions the same source photo', promptsAll.every((p) => p.includes('warsaw-city-centre_drone-in-warsaw-2.jpg')));
check('no prompt tells the model to add buildings', promptsAll.every((p) => /do not add/i.test(p)));
check('4K resolution appears in the frame prompt', /3840 × 2160/.test(cp.frame));
check('user note is appended when given', mod.buildCinemaPrompt({ ...P_ARGS, userNote: 'keep the trams' }).video.includes('keep the trams'));
check('unknown effects are ignored', mod.buildCinemaPrompt({ ...P_ARGS, effects: ['nope'] }).video.includes('No extra atmosphere'));

console.log('▶ Cinematic export');
const SESSION = {
  id: 'cinema_test', projectId: 'p', sourceId: 's', sourceName: 'photo.jpg', sourceBlobId: 'b',
  imageWidth: 1780, imageHeight: 1186, aspect: '16:9', subject: CTX.subject, focus: CTX.focus,
  foreground: null, looks: ['film-grain'], fxStrength: 0.5, note: '',
  shots: mod.CINEMA_SHOTS.map((s) => ({
    shotId: s.id, name: s.name, framePrompt: 'f', videoPrompt: 'v',
    effects: s.effects, duration: s.duration, aspect: '16:9', easing: s.easing,
    zoomStart: s.zoomStart, zoomEnd: s.zoomEnd,
  })),
  createdAt: 1, updatedAt: 2,
};
const rows = mod.CINEMA_SHOTS.map((s) => ({ shot: SESSION.shots.find((x) => x.shotId === s.id), frame: 'frame prompt', video: 'flow prompt' }));
const json = JSON.parse(mod.projectJson(SESSION, rows));
check('project JSON lists ten shots', json.shots.length === 10);
check('project JSON keeps the link to the source photo', json.source.fileName === 'photo.jpg');
check('project JSON carries real camera numbers', json.shots.every((s) => typeof s.startCamera.zoom === 'number' && typeof s.endCamera.zoom === 'number'));
check('project JSON stores pixel crops for each shot', json.shots.every((s) => s.endSourcePixels.w > 0 && s.endSourcePixels.h > 0));
check('project JSON states nothing was generated', /No new imagery was generated/i.test(json.note));
check('export sizes never exceed 3840 px', mod.CINEMA_SHOTS.every((s) => {
  const size = mod.exportSize(SESSION.shots.find((x) => x.shotId === s.id), SESSION);
  return Math.max(size.w, size.h) <= 3840 && size.w > 0 && size.h > 0;
}));
check('16:9 export keeps the 16:9 shape', (() => {
  const size = mod.exportSize(SESSION.shots[0], SESSION);
  return Math.abs(size.w / size.h - 16 / 9) < 0.02;
})());
const txt = mod.promptsTxt(SESSION, rows);
check('prompt pack has a header for every shot', mod.CINEMA_SHOTS.every((s) => txt.includes(s.name.toUpperCase())));
check('prompt pack states the single source rule', /All ten shots use this one photograph/i.test(txt));
check('prompt pack includes both prompt kinds', /GOOGLE FLOW PROMPT/.test(txt) && /STILL FRAME PROMPT/.test(txt));

console.log('▶ Generator integration point');
check('generation is unavailable without a provider', mod.generationAvailable() === false);
check('generateImage throws politely', await mod.generateImage({ prompt: 'x', width: 8, height: 8 }).then(() => false).catch((e) => /No image model/.test(String(e))));

console.log(`\n${fails.length ? '✗' : '✓'} ${pass} checks passed, ${fails.length} failed`);
if (fails.length) { fails.forEach((f) => console.log('   ·', f)); process.exit(1); }
