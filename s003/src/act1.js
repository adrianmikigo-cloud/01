// scenes.js — cała opowieść: 15 sekwencji, każda z własnymi ujęciami.
// Zasada: kamera kadrowana "solverem" (shotCam) tak, by bohater był zawsze
// w kontrolowanym miejscu kadru; wszystko jest czystą funkcją czasu.
import {
  W, H, TAU, clamp, lerp, smooth, inv, rgba, mixCol, Camera, lookAt,
  easeInCubic, easeOutCubic, easeInOutCubic, easeOutExpo, easeInOutQuint,
  noise1, mulberry32, shake, rad,
} from "./core.js";
import audio from "./audio.js";
import { radialGlow, ellipseGlow, fogBank, makeStars, drawStars, dust, reflectionStreak, ripple, spacedText } from "./draw.js";
import { softShaft, beamCluster, bokeh, fogVolumes, nebula, box3, arch3, shard3, gridFloor, grade, speedLines } from "./film.js";
import { drawWanderer, drawSilhouette } from "./char.js";

const char = (ctx, o) => drawWanderer(ctx, o);
const focalOf = (fov) => (H / 2) / Math.tan((fov * Math.PI) / 360);

// kamera: cel, odległość, azymut (deg, 0 = z tyłu osi +z), elewacja (deg, + = wyżej)
const CAM_DIST = 1.32;   // globalny dystans: postać czytelna w krajobrazie
function shotCam({ target = [0, 1.1, 0], dist = 5, azim = 0, elev = 0, fov = 45, roll = 0 }) {
  dist *= CAM_DIST;
  const az = rad(azim), el = rad(elev);
  const cam = new Camera({
    x: target[0] + Math.sin(az) * Math.cos(el) * dist,
    y: target[1] + Math.sin(el) * dist,
    z: target[2] + Math.cos(az) * Math.cos(el) * dist,
    fov, roll,
  });
  lookAt(cam, target);
  if (roll) cam.roll = roll;
  return cam;
}
// piksele wzrostu postaci (1.8 j.) przy danej odległości
const charPx = (dist, fov = 45) => (focalOf(fov) * 1.8) / dist;

const PAL = {
  void: { bg: [4, 7, 13], fog: [16, 30, 48], key: [160, 224, 255] },
  ice: { bg: [4, 8, 15], fog: [18, 38, 60], key: [180, 234, 255] },
  cathedra: { bg: [5, 11, 16], fog: [26, 54, 64], key: [205, 240, 240] },
  gold: { bg: [8, 7, 10], fog: [46, 36, 34], key: [255, 226, 198] },
  white: { bg: [10, 16, 24], fog: [48, 76, 96], key: [235, 250, 255] },
};
const starFar = makeStars(280, 17, 2.4);
const starMid = makeStars(180, 91, 1.8);

function skyLayer(ctx, pal, t, o = {}) {
  const { horizon = 0.52, starA = 0.7, neb = 0.5, stars = starFar, scale = 2.0 } = o;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, rgba(pal.bg[0], pal.bg[1], pal.bg[2], 1));
  g.addColorStop(Math.max(0.02, horizon - 0.28), rgba(pal.fog[0] * 0.38, pal.fog[1] * 0.38, pal.fog[2] * 0.45, 1));
  g.addColorStop(horizon, rgba(pal.fog[0] * 0.8, pal.fog[1] * 0.8, pal.fog[2] * 0.9, 1));
  g.addColorStop(1, rgba(pal.bg[0] * 1.2, pal.bg[1] * 1.2, pal.bg[2] * 1.3, 1));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  if (neb > 0) nebula(ctx, t, pal.fog, neb);
  if (stars) drawStars(ctx, stars, t, { x: W / 2, y: H * 0.4, scale: W * scale, alpha: starA, color: pal.key });
}

// basen światła na podłożu (dół kadru) — kontrast dla nóg postaci
function groundPool(ctx, x, y, w, color, a = 0.13) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.translate(x, y);
  ctx.scale(1, 0.2);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w);
  g.addColorStop(0, rgba(color[0], color[1], color[2], a));
  g.addColorStop(0.45, rgba(color[0], color[1], color[2], a * 0.42));
  g.addColorStop(1, rgba(color[0], color[1], color[2], 0));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, w, 0, TAU); ctx.fill();
  ctx.restore();
}

// poświata za bohaterem — oddziela sylwetkę od tła
function halo(ctx, x, y, r, color, a = 0.3) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ellipseGlow(ctx, x, y, r, r * 1.1, color, a * 0.55);
  ellipseGlow(ctx, x, y, r * 0.42, r * 0.5, color, a);
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────
// AKT I
// ─────────────────────────────────────────────────────────────────────────

// 1. PUSTKA — spokojny, mroźny wstęp. Postać spada z otchłani ku światłu.
const sIntro = {
  draw(ctx, lt) {
    const p = PAL.void;
    const rev = easeInOutCubic(inv(0.2, 6.8, lt));
    const cam = shotCam({ target: [0.3, 2.2, 0], dist: lerp(17, 11, easeOutCubic(inv(0, 7.85, lt))), azim: lerp(-8, 4, rev), elev: lerp(-6, 5, rev), fov: 36 });
    cam.roll = noise1(lt * 0.2, 3) * 0.015;
    cam.shakeX = noise1(lt * 0.8, 8) * 1.4;
    cam.shakeY = noise1(lt * 0.6, 9) * 1.4;
    skyLayer(ctx, p, lt, { horizon: 0.66, starA: 0.25 + 0.5 * rev, neb: 0.55, scale: 2.2 });

    const ap = cam.project([0.3, 13, 2]);
    const apR = lerp(40, 190, Math.pow(rev, 1.6));
    if (ap) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ellipseGlow(ctx, ap.x, ap.y, apR * 4.5, apR * 3.6, p.key, 0.14 * rev);
      ellipseGlow(ctx, ap.x, ap.y, apR * 1.4, apR * 1.2, [228, 247, 255], 0.3 * rev);
      for (let i = 0; i < 3; i++) softShaft(ctx, ap.x, ap.y, ap.x + 16 + i * 10, H + 180, apR * (0.5 + i * 0.4), apR * (2 + i * 1.2), p.key, 0.06 * rev, 4);
      ctx.restore();
    }

    const fall = easeInCubic(inv(2.2, 7.85, lt));
    const fx = cam.project([0.3, lerp(9.5, 2.2, fall), 0.4]);
    const chH = charPx(lerp(13, 9, fall), 36);
    if (fx) {
      halo(ctx, fx.x, fx.y - chH * 0.5, chH * 1.6, p.key, 0.16 * rev);
      char(ctx, {
        x: fx.x, y: fx.y, h: chH, mode: "fall", t: lt, speed: 1,
        rim: p.key, rimA: 0.95, core: [200, 243, 255], coreA: 0.5 + 0.5 * rev,
        opacity: 0.75 + 0.25 * rev, wind: 0.9, tilt: Math.sin(lt * 0.5) * 0.2,
      });
    }
    dust(ctx, lt, 190, 91, { cx: fx ? fx.x : W * 0.5, cy: H * 0.5, rx: W * 1.1, ry: H * 1.2, size: 1.9, alpha: 0.24 * (0.3 + rev), color: [205, 236, 255], rise: 20, drift: 18 });
    bokeh(ctx, lt, 9, 33, { alpha: 0.07, size: 150, color: p.key });
    fogVolumes(ctx, lt, { x: W * 0.5, y: H * 0.95, w: W * 1.3, h: H * 0.45, color: [26, 62, 100], alpha: 0.18 * rev, n: 10, seed: 8 });
    grade(ctx, lt, "cool", 1);
  },
};

// 2. BUILD 1 — przyspieszający upadek, narastający blask
const sBuild1 = {
  draw(ctx, lt) {
    const p = PAL.void;
    const u = inv(0, 3.35, lt);
    const cam = shotCam({ target: [0, lerp(2.2, 4.4, u), 0], dist: lerp(9, 6.4, u), azim: 0, elev: lerp(-4, 8, u), fov: 40 + u * 10 });
    cam.roll = noise1(lt * 0.7, 5) * 0.03;
    cam.shakeX = noise1(lt * 2.4, 3) * 4 * u;
    skyLayer(ctx, p, lt, { horizon: 0.6, starA: 0.4 + 0.45 * u, neb: 0.65, scale: 2.4 });

    const ap = cam.project([0, 12, 1]);
    if (ap) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ellipseGlow(ctx, ap.x, ap.y, 700 + 500 * u, 520 + 320 * u, p.key, 0.13 + 0.2 * u);
      ellipseGlow(ctx, ap.x, ap.y, 210 + 140 * u, 170 + 100 * u, [238, 250, 255], 0.28 + 0.3 * u);
      for (let i = 0; i < 5; i++) softShaft(ctx, ap.x, ap.y, ap.x + (i - 2) * 120, H + 220, 40, 300 + i * 60, p.key, 0.08 + 0.06 * u, 5);
      ctx.restore();
    }

    const fall = easeInCubic(u);
    const pt = cam.project([0, lerp(8.5, 1.2, fall), 0]);
    const chH = charPx(lerp(7, 4.6, u), 40 + u * 10);
    if (pt) {
      halo(ctx, pt.x, pt.y - chH * 0.5, chH * 1.4, p.key, 0.2 + 0.25 * u);
      char(ctx, {
        x: pt.x, y: pt.y, h: chH, mode: "fall", t: lt, speed: 1.5,
        rim: p.key, rimA: 1, core: [205, 245, 255], coreA: 0.9, wind: 1.25,
        tilt: Math.sin(lt * 1.0) * 0.2,
      });
    }
    speedLines(ctx, lt, 5, { count: 80, alpha: 0.08 + 0.18 * u, power: 1 + u * 0.8 });
    bokeh(ctx, lt, 8, 44, { alpha: 0.1 * u, size: 170, color: p.key });
    const fl = Math.pow(clamp((lt - 2.55) / 0.8), 2.2);
    if (fl > 0) { ctx.fillStyle = rgba(224, 246, 255, fl * 0.92); ctx.fillRect(0, 0, W, H); }
    grade(ctx, lt, "cool", 1);
  },
};

// 3. VERSE 1 — lądowanie na zwierciadle, kręgi na wodzie, orbita
const mStars = makeStars(260, 31, 2.0);
function mirrorScene(ctx, cam, lt, gt, o) {
  const { pal, ch, ring = true } = o;
  const horizon = cam.project([cam.x, 0, cam.z + 3000]);
  const hy = horizon ? horizon.y : H * 0.5;

  const g0 = ctx.createLinearGradient(0, 0, 0, Math.max(1, hy));
  g0.addColorStop(0, rgba(pal.bg[0], pal.bg[1], pal.bg[2], 1));
  g0.addColorStop(0.5, rgba(pal.fog[0] * 0.3, pal.fog[1] * 0.3, pal.fog[2] * 0.4, 1));
  g0.addColorStop(1, rgba(pal.fog[0] * 0.75, pal.fog[1] * 0.75, pal.fog[2] * 0.9, 1));
  ctx.fillStyle = g0;
  ctx.fillRect(0, 0, W, Math.max(0, hy) + 1);
  nebula(ctx, lt, [28, 64, 116], 0.6);
  drawStars(ctx, mStars, lt * 0.5, { x: W / 2, y: hy * 0.5, scale: W * 1.9, alpha: 0.8, color: pal.key });

  // odległe monolity na horyzoncie (głębia kadru)
  for (let i = 0; i < 9; i++) {
    const bx = ((i * 233) % 100) / 100;
    const px = bx * W;
    const hh = (30 + ((i * 71) % 90)) * (1 + 0.3 * Math.sin(lt * 0.2 + i));
    const ww = 14 + ((i * 37) % 40);
    ctx.fillStyle = rgba(pal.fog[0] * 0.55, pal.fog[1] * 0.6, pal.fog[2] * 0.7, 0.85);
    ctx.fillRect(px - ww / 2, hy - hh, ww, hh + 4);
  }
  const g = ctx.createLinearGradient(0, hy, 0, H);
  g.addColorStop(0, rgba(pal.fog[0] * 1.15, pal.fog[1] * 1.15, pal.fog[2] * 1.2, 1));
  g.addColorStop(0.15, rgba(14, 26, 40, 1));
  g.addColorStop(0.6, rgba(6, 11, 18, 1));
  g.addColorStop(1, rgba(3, 5, 9, 1));
  ctx.fillStyle = g;
  ctx.fillRect(0, hy, W, H - hy);
  drawStars(ctx, mStars, lt * 0.3, { x: W / 2, y: hy + (H - hy) * 0.45, scale: W * 1.9, alpha: 0.14, color: pal.key });

  const hg = ctx.createLinearGradient(0, hy - 46, 0, hy + 40);
  hg.addColorStop(0, rgba(pal.fog[0], pal.fog[1], pal.fog[2], 0));
  hg.addColorStop(0.5, rgba(140, 196, 238, 0.18));
  hg.addColorStop(1, rgba(pal.fog[0], pal.fog[1], pal.fog[2], 0));
  ctx.fillStyle = hg;
  ctx.fillRect(0, hy - 46, W, 86);

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 9; i++) {
    const bx = W * (0.04 + i * 0.115) + Math.sin(lt * 0.25 + i) * 22;
    reflectionStreak(ctx, bx, hy + 3, 20 + i * 3, H - hy - 6, pal.key, 0.05);
  }
  ctx.restore();

  const bp = cam.project([ch.wx || 0, 0, ch.wz || 0]);
  if (ring && bp) {
    for (const k of audio.kicks) {
      const dt = gt - k.t;
      if (dt < 0 || dt > 2.2) continue;
      const rr = dt * (130 + k.v * 210);
      ripple(ctx, bp.x, bp.y + 2, rr, rr * 0.12, [205, 240, 255], Math.exp(-dt * 1.6) * 0.32 * k.v, 1.3);
    }
  }
  if (bp) {
    const hpx = bp.s * 1.82;
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.translate(0, bp.y * 2 + 3);
    ctx.scale(1, -1);
    char(ctx, { ...ch, x: bp.x, y: bp.y, h: hpx, opacity: 1, rimA: 0.55, coreA: 0.3 });
    ctx.restore();
    halo(ctx, bp.x, bp.y - hpx * 0.55, hpx * 1.25, pal.key, 0.2);
    char(ctx, { ...ch, x: bp.x, y: bp.y, h: hpx });
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ellipseGlow(ctx, bp.x, bp.y + 3, hpx * 0.5, hpx * 0.05, [180, 226, 255], 0.6);
    ctx.restore();
    groundPool(ctx, bp.x, bp.y + 4, hpx * 1.5, pal.key, 0.16);
  }
  fogVolumes(ctx, lt, { x: W * 0.5, y: hy + 24, w: W * 1.4, h: H * 0.16, color: pal.fog, alpha: 0.26, n: 12, seed: 21 });
  bokeh(ctx, lt, 8, 55, { alpha: 0.07, size: 110, color: pal.key });
}

const sVerse1 = {
  draw(ctx, lt, gt) {
    const p = PAL.ice;
    const k = audio.kick(gt, 6);
    let cam;
    if (lt < 10.4) {
      const u = inv(0, 10.4, lt);
      cam = shotCam({ target: [0, 1.05, 0], dist: lerp(5.0, 4.3, u), azim: lerp(-34, 6, u), elev: lerp(10, 3, u), fov: 46 });
    } else if (lt < 20.9) {
      const u = inv(10.4, 20.9, lt);
      cam = shotCam({ target: [0, 1.3, 0], dist: lerp(3.6, 3.0, u), azim: lerp(24, 96, u), elev: lerp(6, 16, u), fov: 40 });
    } else {
      const u = inv(20.9, 30.8, lt);
      cam = shotCam({ target: [0, 1.5, 0], dist: lerp(9.5, 8.2, u), azim: lerp(-6, 8, u), elev: lerp(9, 17, u), fov: 38 });
    }
    cam.roll = noise1(lt * 0.22, 4) * 0.008 + shake(0.005 * k, 8, (gt % 0.9) * 0.35, 5);
    cam.shakeY = shake(2.8 * k, 12, (gt % 0.9) * 0.35, 5);
    cam.shakeX = shake(2.2 * k, 15, (gt % 0.9) * 0.35, 6, 1.3);

    mirrorScene(ctx, cam, lt, gt, {
      pal: p,
      ch: { mode: lt < 1.1 ? "kneel" : "walk", t: lt * 1.02, speed: 0.7, rim: p.key, rimA: 1, coreA: 0.6 + 0.4 * k, wind: 0.5 },
    });

    const top = cam.project([0, 12, 0]);
    const bot = cam.project([0, 0, 0]);
    if (top && bot) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      softShaft(ctx, top.x, top.y, bot.x, bot.y, 26, 130, p.key, 0.14, 5);
      ellipseGlow(ctx, top.x, top.y, 280, 200, p.key, 0.2);
      ctx.restore();
    }
    dust(ctx, lt, 120, 61, { cx: W / 2, cy: H * 0.5, rx: W * 1.2, ry: H * 1.05, size: 2.0, alpha: 0.18, color: p.key, rise: 12, drift: 20 });
    grade(ctx, lt, "cool", 1);
  },
};

// 4. VERSE 2 — las monolitów, kamera jedzie razem z bohaterem
const monoRng = mulberry32(77);
const MONOS = Array.from({ length: 16 }, () => {
  const side = monoRng() < 0.5 ? -1 : 1;
  return {
    x: side * (5 + monoRng() * 34),
    z: 8 + monoRng() * 130,
    w: 0.7 + monoRng() * 1.5,
    h: 9 + monoRng() * 24,
    d: 0.7 + monoRng() * 1.4,
    rot: (monoRng() * 2 - 1) * 0.7,
  };
});

const sVerse2 = {
  draw(ctx, lt, gt) {
    const p = PAL.ice;
    const travel = lt * 2.7;
    const q = lt < 6.6 ? 0 : 1;
    const cam = q === 0
      ? shotCam({ target: [0, 1.35, travel + 4.2], dist: 6.4, azim: 182, elev: 3, fov: 46 })
      : shotCam({ target: [0, 1.25, travel + 4.2], dist: 5.2, azim: 124, elev: 6, fov: 40 });
    cam.x += Math.sin(lt * 0.35) * 0.6;
    cam.shakeX = noise1(lt * 1.2, 2) * 2.0;
    cam.roll = noise1(lt * 0.3, 6) * 0.012;

    skyLayer(ctx, p, lt, { horizon: 0.5, starA: 0.65, neb: 0.75, scale: 2.3 });
    const moon = cam.project([14, 34, travel + 230]);
    if (moon) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ellipseGlow(ctx, moon.x, moon.y, 460, 460, [200, 235, 255], 0.15);
      ellipseGlow(ctx, moon.x, moon.y, 120, 120, [242, 251, 255], 0.4);
      ctx.restore();
    }

    const hy = H * 0.54;
    const g = ctx.createLinearGradient(0, hy, 0, H);
    g.addColorStop(0, rgba(p.fog[0] * 0.85, p.fog[1] * 0.85, p.fog[2] * 0.95, 1));
    g.addColorStop(0.22, rgba(11, 22, 34, 1));
    g.addColorStop(1, rgba(3, 6, 10, 1));
    ctx.fillStyle = g;
    ctx.fillRect(0, hy, W, H - hy);

    const items = MONOS.map((m) => ({ m, d: cam.depth([m.x, 0, m.z]) })).filter((o) => o.d > 1.2).sort((a, b) => b.d - a.d);
    for (const { m, d } of items) {
      const fog = clamp(1 - (d - 4) / 95);
      box3(ctx, cam, {
        x: m.x, y: 0, z: m.z, w: m.w, h: m.h, d: m.d, rot: m.rot,
        col: mixCol([11, 20, 32], p.fog, 1 - fog),
        fogCol: mixCol(p.fog, [34, 66, 96], 0.45),
        rim: p.key, rimA: 0.55 * fog, fog: fog * 1.05,
      });
    }

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 5; i++) {
      const z = travel + 14 + i * 13;
      const y = 3.4 + Math.sin(lt * 0.5 + i) * 0.9;
      const a1 = cam.project([-26, y, z]), a2 = cam.project([26, y + Math.sin(lt * 0.4 + i * 2) * 1.6, z]);
      if (a1 && a2) {
        ctx.strokeStyle = rgba(p.key[0], p.key[1], p.key[2], 0.09 * (1 - i / 7));
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(a1.x, a1.y);
        ctx.bezierCurveTo(lerp(a1.x, a2.x, 0.33), a1.y - 70, lerp(a1.x, a2.x, 0.66), a2.y + 70, a2.x, a2.y);
        ctx.stroke();
      }
    }
    ctx.restore();

    const chz = travel + 4.2;
    const cb = cam.project([0, 0, chz]);
    if (cb) {
      const sc = cb.s * 1.82;
      halo(ctx, cb.x, cb.y - sc * 0.5, sc * 1.1, p.key, 0.22);
      char(ctx, { x: cb.x, y: cb.y, h: sc, mode: "walk", t: lt * 1.15, speed: 0.85, rim: p.key, rimA: 1, coreA: 0.85, wind: 0.45 });
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ellipseGlow(ctx, cb.x, cb.y + 2, sc * 0.36, sc * 0.035, p.key, 0.3);
      ctx.restore();
    }

    fogVolumes(ctx, lt, { x: W * 0.5, y: H * 0.74, w: W * 1.4, h: H * 0.5, color: p.fog, alpha: 0.3, n: 14, seed: 13 });
    dust(ctx, lt, 130, 12, { cx: W / 2, cy: H * 0.55, rx: W * 1.2, ry: H * 1.05, size: 2.0, alpha: 0.18, rise: 8, drift: 22, color: p.key });
    bokeh(ctx, lt, 10, 71, { alpha: 0.075, size: 130, color: p.key });
    grade(ctx, lt, "cool", 1);
  },
};

// 5. CHORUS 1 — skok przez otchłań (drop)
const stoneRng = mulberry32(303);
const STONES = Array.from({ length: 42 }, (_, i) => ({
  x: (stoneRng() * 2 - 1) * 16,
  y: -1.2 - stoneRng() * 7,
  z: 4 + i * 5 + stoneRng() * 4,
  r: 1.6 + stoneRng() * 3.6,
  ph: stoneRng() * TAU,
}));

const sChorus1 = {
  draw(ctx, lt, gt) {
    const p = PAL.ice;
    const shot = lt < 7.6 ? 0 : lt < 15.4 ? 1 : 2;
    const travel = lt * 7.6;
    const k = audio.kick(gt, 7);
    const chZ = travel + 13;
    const leap = shot === 0 ? Math.pow(Math.sin(Math.PI * clamp(audio.barPhase(gt))), 2) : 0;
    const chY = 0.2 + leap * 1.8;
    let cam;
    if (shot === 0) cam = shotCam({ target: [0, 1.2, chZ], dist: 6.6, azim: 176, elev: 5, fov: 54 });
    else if (shot === 1) cam = shotCam({ target: [0, 1.3, chZ], dist: 4.4, azim: 112, elev: 2, fov: 46 });
    else cam = shotCam({ target: [0, 1.3, chZ], dist: 6.0, azim: 198, elev: -14, fov: 50 });
    cam.x += Math.sin(lt * 0.5) * 0.5;
    cam.shakeX = shake(8 * k, 13, (gt % 0.75) * 0.45, 4);
    cam.shakeY = shake(5.5 * k, 16, (gt % 0.75) * 0.45, 5, 2.1);
    cam.roll = noise1(lt * 0.9, 9) * 0.03 + shake(0.008 * k, 10, (gt % 0.75) * 0.45, 4);

    skyLayer(ctx, p, lt * 1.5, { horizon: 0.1, starA: 0.4, neb: 0.85, scale: 2.8 });
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ellipseGlow(ctx, W * 0.5, H * 1.05, W * 0.95, H * 0.5, [40, 92, 160], 0.3);
    ctx.restore();

    const items = STONES.map((s) => ({ s, d: cam.depth([s.x, s.y, s.z]) })).filter((o) => o.d > 0.8 && o.d < 110).sort((a, b) => b.d - a.d);
    for (const { s, d } of items) {
      const bob = Math.sin(lt * 0.8 + s.ph) * 0.4;
      const c0 = cam.project([s.x, s.y + bob, s.z]);
      if (!c0) continue;
      const fog = clamp(1 - (d - 4) / 90);
      const rx = s.r * c0.s, ry = s.r * c0.s * 0.26;
      // bryła: spód + górna płaszczyzna + kontra
      ctx.save();
      ctx.globalAlpha = 0.32 + 0.68 * fog;
      const seed = Math.floor(s.r * 1000);
      const rr = mulberry32(seed);
      const n = 9;
      const pts = [];
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * TAU;
        const jag = 0.72 + rr() * 0.5;
        pts.push([c0.x + Math.cos(ang) * rx * jag, c0.y + Math.sin(ang) * ry * jag]);
      }
      // bryła (boki)
      ctx.fillStyle = rgba(7, 12, 18, 1);
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.lineTo(c0.x + rx * 0.7, c0.y + ry * 3.4);
      ctx.lineTo(c0.x - rx * 0.7, c0.y + ry * 3.4);
      ctx.closePath();
      ctx.fill();
      // górna płaszczyzna
      const top = ctx.createLinearGradient(c0.x, c0.y - ry, c0.x, c0.y + ry);
      top.addColorStop(0, rgba(50, 78, 100, 0.98));
      top.addColorStop(1, rgba(12, 20, 28, 1));
      ctx.fillStyle = top;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(3, 5, 9, 0.85);
      ctx.lineWidth = Math.max(1, c0.s * 0.01);
      ctx.stroke();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = rgba(p.key[0], p.key[1], p.key[2], 0.4 * fog);
      ctx.lineWidth = Math.max(0.8, 1.4 * fog);
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const pt = pts[i % n];
        if (i === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]);
      }
      ctx.stroke();
      ctx.restore();
    }

    const cb = cam.project([0, chY, chZ]);
    if (cb) {
      const sc = cb.s * 1.82;
      halo(ctx, cb.x, cb.y - sc * 0.5, sc * 1.3, p.key, 0.24);
      char(ctx, {
        x: cb.x, y: cb.y, h: sc, mode: leap > 0.4 ? "fall" : "run", t: lt * 1.45, speed: 1.15,
        rim: p.key, rimA: 1, coreA: 0.95, wind: 1.05, tilt: leap > 0.4 ? -0.08 : 0.06,
      });
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ellipseGlow(ctx, cb.x, cb.y + sc * 0.02, sc * 0.5, sc * 0.06, p.key, 0.35 + 0.35 * k);
      ctx.restore();
      // fala uderzeniowa od skoku
      if (leap > 0.3) {
        const rr = leap * 340;
        ripple(ctx, cb.x, cb.y + 4, rr, rr * 0.14, [200, 240, 255], (1 - leap) * 0.4, 2);
      }
    }

    const r = mulberry32(31);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 50; i++) {
      const zz = ((r() * 1.7 - 0.1) * 46 + travel) % 70;
      const xx = (r() * 2 - 1) * 17;
      const yy = (r() * 2 - 1) * 8;
      const pp = cam.project([xx, yy, cam.z + zz]);
      if (!pp || pp.z < 1.4) continue;
      const a = clamp(1 - pp.z / 70) * 0.75;
      const sz = Math.max(1.4, pp.s * 0.05);
      ctx.fillStyle = rgba(216, 243, 255, a);
      ctx.fillRect(pp.x, pp.y, sz, sz);
    }
    ctx.restore();

    // fale uderzeniowe po każdym mocnym uderzeniu
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const kk of audio.kicks) {
      const dt = gt - kk.t;
      if (dt < 0 || dt > 1.4) continue;
      const rr = dt * (900 + kk.v * 700);
      ctx.strokeStyle = rgba(190, 235, 255, Math.exp(-dt * 2.6) * 0.22 * kk.v);
      ctx.lineWidth = 1.5 + 4 * Math.exp(-dt * 3);
      ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.66, rr, rr * 0.16, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
    speedLines(ctx, lt * 1.4, 17, { count: 55, alpha: 0.1, power: 1.5 });
    beamCluster(ctx, lt, { x: W * 0.5, y: H + 140, n: 6, spread: W * 1.15, w: 160, len: H * 1.35, a: 0.075, sway: 110, seed: 4 });
    dust(ctx, lt * 1.6, 130, 41, { cx: W / 2, cy: H / 2, rx: W * 1.3, ry: H * 1.15, size: 2.2, alpha: 0.2, rise: -30, drift: 36, color: p.key });
    bokeh(ctx, lt * 1.2, 12, 88, { alpha: 0.08, size: 140, color: p.key });
    grade(ctx, lt, "cool", 1);
  },
};

// 6. BREAK 1 — zatopiona katedra
const archStars = makeStars(110, 66, 1.2);

const sBreak1 = {
  draw(ctx, lt, gt) {
    const p = PAL.cathedra;
    const q = lt < 7.2 ? 0 : 1;
    const cam = q === 0
      ? shotCam({ target: [0, 1.1, 8.5], dist: lerp(9, 7.4, inv(0, 7.2, lt)), azim: lerp(196, 186, inv(0, 7.2, lt)), elev: 5, fov: 46 })
      : shotCam({ target: [0, 1.25, 6.6], dist: lerp(5.4, 4.4, inv(7.2, 12.7, lt)), azim: lerp(158, 140, inv(7.2, 12.7, lt)), elev: lerp(4, 11, inv(7.2, 12.7, lt)), fov: 42 });
    cam.roll = noise1(lt * 0.2, 12) * 0.006;
    const hy = H * 0.58;

    skyLayer(ctx, p, lt, { stars: archStars, horizon: 0.32, starA: 0.18, neb: 0.45 });

    // głębia nawy
    const gg = ctx.createLinearGradient(0, hy - 240, 0, hy + 50);
    gg.addColorStop(0, rgba(8, 20, 26, 0));
    gg.addColorStop(0.55, rgba(28, 62, 70, 0.9));
    gg.addColorStop(1, rgba(44, 82, 88, 0.95));
    ctx.fillStyle = gg;
    ctx.fillRect(0, hy - 240, W, 290);

    for (let row = 4; row >= 0; row--) {
      const z = 10 + row * 13;
      for (let i = -2; i <= 2; i++) {
        const dist = cam.depth([i * 11, 0, z]);
        if (dist < 2) continue;
        const fog = clamp(1 - dist / 85);
        arch3(ctx, cam, {
          x: i * 11, y: 0, z, span: 4.6, height: 16, thick: 1.1, depth: 1.6,
          col: mixCol([9, 20, 26], [30, 60, 68], 1 - fog), rim: p.key, rimA: 0.36 * fog, fog,
        });
      }
    }

    const wg = ctx.createLinearGradient(0, hy, 0, H);
    wg.addColorStop(0, rgba(40, 78, 88, 1));
    wg.addColorStop(0.18, rgba(16, 36, 44, 1));
    wg.addColorStop(1, rgba(3, 7, 11, 1));
    ctx.fillStyle = wg;
    ctx.fillRect(0, hy, W, H - hy);

    beamCluster(ctx, lt, { x: W * 0.44, y: -90, n: 6, spread: W * 0.8, w: 60, len: H * 0.95, a: 0.16, sway: 18, seed: 2, color: p.key });

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 6; i++) {
      const sx = W * (0.18 + i * 0.13) + Math.sin(lt * 0.3 + i) * 16;
      reflectionStreak(ctx, sx, hy + 4, 42, H - hy, p.key, 0.16);
    }
    ctx.restore();

    const cb = cam.project([0.1, 0, 6.6]);
    if (cb) {
      const sc = cb.s * 1.8;
      ctx.save();
      ctx.globalAlpha = 0.2;
      ctx.translate(0, cb.y * 2 + 2);
      ctx.scale(1, -1);
      char(ctx, { x: cb.x, y: cb.y, h: sc, mode: "walk", t: lt * 0.62, speed: 0.5, rim: p.key, rimA: 0.9, coreA: 0.3, wind: 0.3 });
      ctx.restore();
      halo(ctx, cb.x, cb.y - sc * 0.5, sc * 1.0, p.key, 0.2);
      char(ctx, { x: cb.x, y: cb.y, h: sc, mode: "walk", t: lt * 0.62, speed: 0.5, rim: p.key, rimA: 0.95, coreA: 0.65, wind: 0.3 });
      groundPool(ctx, cb.x, cb.y + 4, sc * 1.6, p.key, 0.15);
      for (const k of audio.kicks) {
        const dt = gt - k.t;
        if (dt < 0 || dt > 2.2) continue;
        const rr = dt * (120 + k.v * 140);
        ripple(ctx, cb.x, cb.y + 2, rr, rr * 0.11, [192, 232, 236], Math.exp(-dt * 1.9) * 0.45, 1.5);
      }
    }

    fogVolumes(ctx, lt, { x: W * 0.5, y: hy + 36, w: W * 1.5, h: H * 0.28, color: [76, 128, 136], alpha: 0.22, n: 14, seed: 33 });
    bokeh(ctx, lt, 10, 99, { alpha: 0.075, size: 120, color: [225, 246, 240] });
    dust(ctx, lt, 140, 77, { cx: W / 2, cy: H * 0.4, rx: W * 1.2, ry: H, size: 2.0, alpha: 0.18, rise: 5, drift: 14, color: [220, 242, 240] });
    grade(ctx, lt, "cathedra", 1);
  },
};

export { sIntro, sBuild1, sVerse1, sVerse2, sChorus1, sBreak1, shotCam, charPx, PAL, skyLayer, halo, char, focalOf };
