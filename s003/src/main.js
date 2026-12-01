// main.js — silnik klatkowy: timeline scen, przejścia, postprocessing, wyjście do ffmpeg.
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { W, H, FPS, clamp, lerp, rgba, easeInOutCubic, smooth, mulberry32 } from "./core.js";
import audio from "./audio.js";
import { SCENES, TRANSITIONS } from "./scenes.js";
import { bloomPass } from "./draw.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONT_DIR = path.join(__dirname, "..", "build", "node_modules", "@fontsource");
GlobalFonts.registerFromPath(path.join(FONT_DIR, "archivo/files/archivo-latin-700-normal.woff2"), "Archivo");
GlobalFonts.registerFromPath(path.join(FONT_DIR, "archivo/files/archivo-latin-500-normal.woff2"), "ArchivoMed");
GlobalFonts.registerFromPath(path.join(FONT_DIR, "archivo/files/archivo-latin-300-normal.woff2"), "ArchivoLight");
GlobalFonts.registerFromPath(path.join(FONT_DIR, "space-grotesk/files/space-grotesk-latin-500-normal.woff2"), "Grotesk");
GlobalFonts.registerFromPath(path.join(FONT_DIR, "space-grotesk/files/space-grotesk-latin-300-normal.woff2"), "GroteskLight");

const factory = { createCanvas };
export const canvas = createCanvas(W, H);
export const ctx = canvas.getContext("2d");
const bufCanvas = [createCanvas(W, H), createCanvas(W, H)];
const bufCtx = bufCanvas.map((c) => c.getContext("2d"));

export const env = { W, H, FPS, audio, factory, canvas };

// ---------- winieta i grading (rysowane raz, cache) ----------
let vignette = null;
function getVignette() {
  if (vignette) return vignette;
  vignette = createCanvas(W, H);
  const c = vignette.getContext("2d");
  const g = c.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.95);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(0.7, "rgba(0,0,0,0.26)");
  g.addColorStop(1, "rgba(0,0,0,0.72)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // delikatne ściemnienie dolnej i górnej krawędzi (kadr filmowy)
  const g2 = c.createLinearGradient(0, 0, 0, H);
  g2.addColorStop(0, "rgba(0,0,0,0.35)");
  g2.addColorStop(0.12, "rgba(0,0,0,0)");
  g2.addColorStop(0.88, "rgba(0,0,0,0)");
  g2.addColorStop(1, "rgba(0,0,0,0.42)");
  c.fillStyle = g2;
  c.fillRect(0, 0, W, H);
  return vignette;
}

function sceneAt(t) {
  for (const s of SCENES) if (t >= s.start && t < s.end) return s;
  return SCENES[SCENES.length - 1];
}

// przejścia: {t, type, dur} wpisane na granice sekcji
function transitionAt(t) {
  for (const tr of TRANSITIONS) {
    if (t >= tr.t - tr.dur / 2 && t <= tr.t + tr.dur / 2) return tr;
  }
  return null;
}

export function drawFrame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.filter = "none";
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);

  const tr = transitionAt(t);
  if (tr && tr.type === "fade") {
    const u = clamp((t - (tr.t - tr.dur / 2)) / tr.dur);
    const e = smooth(u);
    const a = SCENES.find((s) => s.name === tr.a), b = SCENES.find((s) => s.name === tr.b);
    if (a && b) {
      a.draw(bufCtx[0], t - a.start, t);
      b.draw(bufCtx[1], t - b.start, t);
      ctx.globalAlpha = 1;
      ctx.drawImage(bufCanvas[0], 0, 0);
      ctx.globalAlpha = e;
      ctx.drawImage(bufCanvas[1], 0, 0);
      ctx.globalAlpha = 1;
    } else { const s = sceneAt(t); s.draw(ctx, t - s.start, t); }
  } else if (tr && tr.type === "flash") {
    const u = clamp((t - tr.t) / (tr.dur * 0.5));
    { const s = sceneAt(t); s.draw(ctx, t - s.start, t); }
    if (u > 0 && u < 1) {
      ctx.fillStyle = rgba(220, 240, 255, Math.pow(1 - u, 2.2) * 0.9);
      ctx.fillRect(0, 0, W, H);
    }
  } else {
    const s = sceneAt(t); s.draw(ctx, t - s.start, t);
  }

  // ---- postprocessing ----
  bloomPass(ctx, canvas, { amount: 0.26, size: 7, factory });
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.drawImage(getVignette(), 0, 0);

  // delikatny "film look": podbicie kontrastu i lekkie rozjaśnienie czerni
  ctx.globalCompositeOperation = "overlay";
  ctx.fillStyle = "rgba(74,126,168,0.07)";
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "source-over";

  // fade z/do czerni na początku i końcu utworu
  const introFade = clamp(t / 2.2);
  const outro = audio.duration - t;
  const outroFade = clamp(outro / 2.6);
  const fade = Math.min(introFade, outroFade);
  if (fade < 1) {
    ctx.fillStyle = rgba(0, 0, 0, 1 - Math.pow(fade, 0.8));
    ctx.fillRect(0, 0, W, H);
  }
  return canvas;
}

// ---------- tryby pracy ----------
const args = process.argv.slice(2);
const mode = args[0] || "probe";

if (mode === "probe") {
  const times = args.slice(1).map(Number);
  const outDir = path.join(__dirname, "..", "build", "probe");
  fs.mkdirSync(outDir, { recursive: true });
  for (const t of times) {
    const t0 = performance.now();
    const c = drawFrame(t);
    const png = c.toBuffer("image/png");
    const f = path.join(outDir, `t${t.toFixed(2).padStart(7, "0")}.png`);
    fs.writeFileSync(f, png);
    console.log(`${f}  ${(performance.now() - t0).toFixed(0)} ms  ${(png.length / 1024).toFixed(0)} kB`);
  }
} else if (mode === "bench") {
  const n = Number(args[1] || 100);
  const t0 = performance.now();
  let bytes = 0;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * audio.duration;
    const c = drawFrame(t);
    bytes += c.data().length;
  }
  const ms = (performance.now() - t0) / n;
  console.log(`bench: ${ms.toFixed(1)} ms/klatka (draw+readback), ${bytes}`);
} else if (mode === "render") {
  const from = Number(args[1] || 0), to = Number(args[2] || audio.frames);
  const out = args[3] || "/dev/stdout";
  const { spawn } = await import("node:child_process");
  const ffmpeg = args[4] || "ffmpeg";
  const ff = spawn(ffmpeg, [
    "-y", "-hide_banner", "-loglevel", "error",
    "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-",
    "-an",
    "-vf", "rgbashift=rh=-1.4:bh=1.4:gh=0,eq=contrast=1.045:saturation=1.07:gamma=1.005,noise=alls=4:allf=t,format=yuv420p",
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-profile:v", "high", "-level", "4.1",
    "-x264-params", "keyint=60:min-keyint=30:ref=4:bframes=3",
    "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-movflags", "+faststart",
    "-g", "60", out,
  ], { stdio: ["pipe", "inherit", "inherit"] });

  const write = (b) => new Promise((res) => { if (!ff.stdin.write(b)) ff.stdin.once("drain", res); else res(); });
  let count = 0;
  const tStart = performance.now();
  for (let f = from; f < to; f++) {
    const c = drawFrame(f / FPS);
    await write(Buffer.from(c.data()));
    count++;
    if (count % 250 === 0) {
      const el = (performance.now() - tStart) / 1000;
      process.stderr.write(`  [${from}-${to}] ${count}/${to - from} klatek, ${(count / el).toFixed(1)} fps, ETA ${((to - from - count) / (count / el) / 60).toFixed(1)} min\n`);
    }
  }
  ff.stdin.end();
  await new Promise((res) => ff.on("close", res));
  console.log(`segment ${from}-${to}: ${count} klatek w ${((performance.now() - tStart) / 60000).toFixed(1)} min`);
}
void mulberry32; void lerp; void easeInOutCubic;
