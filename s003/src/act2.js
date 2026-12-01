// act2.js — AKT II i III: Schody światła · Pęknięcie · Lot przez odłamki ·
// Zejście do Oka · Konfrontacja · Morze światła · Cisza · Rozpad
import {
  W, H, TAU, clamp, lerp, smooth, inv, rgba, mixCol, Camera, lookAt,
  easeInCubic, easeOutCubic, easeInOutCubic, easeOutExpo, easeInOutQuint,
  noise1, mulberry32, shake, rad,
} from "./core.js";
import audio from "./audio.js";
import { radialGlow, ellipseGlow, fogBank, makeStars, drawStars, dust, reflectionStreak, ripple, spacedText } from "./draw.js";
import { softShaft, beamCluster, bokeh, fogVolumes, nebula, box3, arch3, shard3, gridFloor, grade, speedLines } from "./film.js";
import { drawWanderer } from "./char.js";
import { shotCam, charPx, PAL, skyLayer, halo, focalOf } from "./act1.js";

const char = (ctx, o) => drawWanderer(ctx, o);
const starCloud = makeStars(320, 205, 2.6);
const starSparse = makeStars(120, 44, 2.2);

// ── OKO / kula ─────────────────────────────────────────────────────────────
function drawOrb(ctx, x, y, R, t, opt = {}) {
  const { color = [190, 236, 255], core = [245, 252, 255], intensity = 1, pupil = true, ringTilt = 0.34, ringSpin = 0, glowAmt = 1 } = opt;
  ctx.save();
  // korona
  ctx.globalCompositeOperation = "lighter";
  ellipseGlow(ctx, x, y, R * 2.2, R * 2.2, color, 0.045 * intensity * glowAmt);
  ellipseGlow(ctx, x, y, R * 1.35, R * 1.35, color, 0.12 * intensity * glowAmt);
  // promienie korony
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * TAU + t * 0.06 + Math.sin(i * 3.1) * 0.2;
    const len = R * (1.1 + 0.55 * (0.5 + 0.5 * Math.sin(i * 7.3 + t * 0.7)));
    const g = ctx.createLinearGradient(x + Math.cos(a) * R * 0.9, y + Math.sin(a) * R * 0.9, x + Math.cos(a) * len * 1.9, y + Math.sin(a) * len * 1.9);
    g.addColorStop(0, rgba(color[0], color[1], color[2], 0.10 * intensity));
    g.addColorStop(1, rgba(color[0], color[1], color[2], 0));
    ctx.strokeStyle = g;
    ctx.lineWidth = Math.max(1, R * 0.012);
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * R * 0.95, y + Math.sin(a) * R * 0.95);
    ctx.lineTo(x + Math.cos(a) * len * 1.9, y + Math.sin(a) * len * 1.9);
    ctx.stroke();
  }
  ctx.restore();

  // pierścienie (orbita)
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ringTilt);
  for (let i = 0; i < 3; i++) {
    const rr = R * (1.28 + i * 0.22);
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = rgba(color[0], color[1], color[2], 0.28 - i * 0.07);
    ctx.lineWidth = Math.max(1, R * (0.014 - i * 0.003));
    ctx.beginPath();
    ctx.ellipse(0, 0, rr, rr * (0.16 + i * 0.05), ringSpin + i * 0.2, 0, TAU);
    ctx.stroke();
    // cząstki na pierścieniu
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU + t * (0.3 + i * 0.15);
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr * (0.16 + i * 0.05);
      ctx.fillStyle = rgba(255, 255, 255, 0.5 - i * 0.12);
      ctx.beginPath(); ctx.arc(px, py, Math.max(1, R * 0.008), 0, TAU); ctx.fill();
    }
  }
  ctx.restore();

  // ciało kuli
  const sp = ctx.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.05, x, y, R);
  sp.addColorStop(0, rgba(core[0], core[1], core[2], 0.62));
  sp.addColorStop(0.28, rgba(color[0] * 0.8, color[1] * 0.9, color[2], 0.86));
  sp.addColorStop(0.62, rgba(color[0] * 0.34, color[1] * 0.5, color[2] * 0.72, 0.95));
  sp.addColorStop(0.88, rgba(14, 26, 40, 1));
  sp.addColorStop(1, rgba(5, 10, 17, 1));
  ctx.fillStyle = sp;
  ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();

  // tektura: koncentryczne łuki
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 1; i <= 6; i++) {
    ctx.strokeStyle = rgba(190, 232, 255, 0.10 + 0.06 * (1 - i / 7));
    ctx.lineWidth = Math.max(1, R * (0.016 - i * 0.0015));
    ctx.beginPath(); ctx.arc(x, y, R * (0.20 + i * 0.115), 0.12 + t * 0.04, Math.PI * (1.42 + i * 0.03) + t * 0.04); ctx.stroke();
  }
  // ciemna obręcz (limb) nadająca kuli objętość
  const lg = ctx.createRadialGradient(x, y, R * 0.72, x, y, R);
  lg.addColorStop(0, "rgba(0,0,0,0)");
  lg.addColorStop(1, "rgba(2,6,12,0.62)");
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
  if (pupil) {
    const pr = R * 0.17;
    ctx.fillStyle = "rgba(4,10,16,0.92)";
    ctx.beginPath(); ctx.arc(x, y, pr, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba(255, 255, 255, 0.85);
    ctx.beginPath(); ctx.arc(x, y, pr * 0.22, 0, TAU); ctx.fill();
  }
  // refleks
  ctx.strokeStyle = rgba(255, 255, 255, 0.35);
  ctx.lineWidth = Math.max(1, R * 0.01);
  ctx.beginPath(); ctx.arc(x, y, R * 0.82, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke();
  ctx.restore();
}

function lensFlare(ctx, x, y, R, color, a = 1) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const [len, al, lw] of [[R * 7, 0.07, R * 0.006], [R * 4, 0.14, R * 0.01], [R * 2, 0.28, R * 0.014]]) {
    const g = ctx.createLinearGradient(x - len, y, x + len, y);
    g.addColorStop(0, rgba(color[0], color[1], color[2], 0));
    g.addColorStop(0.5, rgba(color[0], color[1], color[2], al * a));
    g.addColorStop(1, rgba(color[0], color[1], color[2], 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - len, y - lw, len * 2, lw * 2);
  }
  for (let i = 0; i < 4; i++) {
    const px = x + R * (1.2 + i * 0.55), py = y + R * (0.3 - i * 0.22);
    ellipseGlow(ctx, px, py, R * (0.3 - i * 0.05), R * (0.3 - i * 0.05), color, 0.10 * a);
  }
  ctx.restore();
}

// fala uderzeniowa na płaszczyźnie
function shockRing(ctx, cam, cx, cz, y, rad0, color, a, lw = 3) {
  const pts = [];
  const N = 44;
  for (let i = 0; i <= N; i++) {
    const ang = (i / N) * TAU;
    const p = cam.project([cx + Math.cos(ang) * rad0, y, cz + Math.sin(ang) * rad0]);
    if (!p) return;
    pts.push(p);
  }
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = rgba(color[0], color[1], color[2], a);
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
  ctx.restore();
}

// ── 7. VERSE 3 — schody światła (94.9–116.3) ───────────────────────────────
const STAIR_N = 30;
const sVerse3 = {
  draw(ctx, lt, gt) {
    const p = PAL.cathedra;
    const climb = lt * 0.52;              // ile stopni
    const ci = Math.floor(climb);
    const cy = ci * 0.44 + (climb - ci) * 0.44;
    const cz = 8 + ci * 1.5 + (climb - ci) * 1.5;
    const q = lt < 10.6 ? 0 : 1;
    const cam = q === 0
      ? shotCam({ target: [0, cy + 1.1, cz], dist: lerp(11, 9, inv(0, 10.6, lt)), azim: lerp(252, 236, inv(0, 10.6, lt)), elev: lerp(-3, 2, inv(0, 10.6, lt)), fov: 46 })
      : shotCam({ target: [0, cy + 0.9, cz], dist: lerp(4.6, 4.0, inv(10.6, 21.4, lt)), azim: lerp(228, 208, inv(10.6, 21.4, lt)), elev: -6, fov: 42 });
    cam.roll = noise1(lt * 0.25, 15) * 0.008;

    skyLayer(ctx, p, lt, { stars: starSparse, horizon: 0.28, starA: 0.12, neb: 0.35 });
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ellipseGlow(ctx, W * 0.5, -H * 0.15, W * 0.8, H * 0.7, p.key, 0.22);
    ctx.restore();

    // stopnie
    for (let i = STAIR_N; i >= 0; i--) {
      const sy = i * 0.44, sz = 8 + i * 1.5;
      const d = cam.depth([0, sy, sz]);
      if (d < 1 || d > 120) continue;
      const fog = clamp(1 - (d - 4) / 80);
      box3(ctx, cam, {
        x: 0, y: sy, z: sz, w: 5.4, h: 0.44, d: 1.5,
        col: mixCol([10, 20, 26], [34, 64, 70], 1 - fog), fogCol: [40, 74, 82],
        rim: p.key, rimA: 0.55 * fog, fog: fog * 0.9,
      });
    }
    // balustrady
    for (const sx of [-1, 1]) {
      for (let i = 0; i <= STAIR_N; i += 2) {
        const sy = i * 0.44, sz = 8 + i * 1.5;
        const d = cam.depth([sx * 3.4, sy, sz]);
        if (d < 2 || d > 70) continue;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const a = cam.project([sx * 3.4, sy + 1.1, sz]);
        const b = cam.project([sx * 3.4, sy + 2.6, sz]);
        if (a && b) {
          ctx.strokeStyle = rgba(p.key[0], p.key[1], p.key[2], 0.28 * clamp(1 - d / 70));
          ctx.lineWidth = Math.max(0.7, a.s * 0.02);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
        ctx.restore();
      }
    }

    // postać
    const cb = cam.project([0, cy, cz]);
    if (cb) {
      const sc = cb.s * 1.82;
      halo(ctx, cb.x, cb.y - sc * 0.5, sc * 1.2, p.key, 0.24);
      char(ctx, { x: cb.x, y: cb.y, h: sc, mode: "walk", t: lt * 1.35, speed: 0.75, rim: p.key, rimA: 1, coreA: 0.8 + 0.2 * audio.kick(gt, 6), wind: 0.5 });
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ellipseGlow(ctx, cb.x, cb.y + 2, sc * 0.4, sc * 0.04, p.key, 0.3);
      ctx.restore();
    }

    beamCluster(ctx, lt, { x: W * 0.46, y: -100, n: 6, spread: W * 0.85, w: 70, len: H * 0.9, a: 0.17, sway: 16, seed: 7, color: p.key });
    fogVolumes(ctx, lt, { x: W * 0.5, y: H * 0.62, w: W * 1.4, h: H * 0.45, color: [60, 110, 118], alpha: 0.24, n: 13, seed: 51 });
    bokeh(ctx, lt, 9, 117, { alpha: 0.07, size: 130, color: p.key });
    dust(ctx, lt, 150, 7, { cx: W / 2, cy: H * 0.45, rx: W * 1.2, ry: H * 1.1, size: 2.1, alpha: 0.2, rise: 10, drift: 16, color: p.key });
    grade(ctx, lt, "cathedra", 1);
  },
};

// ── 8. LIFT 1 — sufit pęka, odłamki lecą w górę (116.3–126.3) ──────────────
const liftShards = (() => {
  const r = mulberry32(404);
  return Array.from({ length: 70 }, () => ({
    x: (r() * 2 - 1) * 16, z: (r() * 2 - 1) * 16, y: r() * 16,
    s: 0.18 + r() * 0.7, sp: 1.2 + r() * 3.4, rot: r() * TAU, tilt: r() * 0.8, ph: r() * TAU,
  }));
})();

const sLift1 = {
  draw(ctx, lt, gt) {
    const p = PAL.white;
    const u = inv(0, 10, lt);
    const rise = easeInCubic(u) * 3.2;
    const cam = shotCam({ target: [0, 1.1 + rise, 0], dist: lerp(6.4, 8.6, u), azim: lerp(-20, 26, u), elev: lerp(-10, 6, u), fov: lerp(46, 58, u) });
    cam.roll = noise1(lt * 0.35, 25) * 0.03 + u * 0.03;
    cam.shakeX = noise1(lt * 3, 11) * 2.4 * u;

    skyLayer(ctx, p, lt, { stars: starCloud, horizon: 0.12, starA: 0.3 + 0.4 * u, neb: 0.7 });
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ellipseGlow(ctx, W * 0.5, H * 0.05, W * 0.75, H * 0.55, p.key, 0.3 + 0.3 * u);
    ellipseGlow(ctx, W * 0.5, H * 0.0, W * 0.35, H * 0.3, [245, 253, 255], 0.4);
    ctx.restore();

    // pęknięty sufit: ciemne płyty w górnej części kadru
    const ceil = cam.project([0, 12, 0]);
    if (ceil && ceil.y > -H) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      const r = mulberry32(88);
      for (let i = 0; i < 16; i++) {
        const ax = r() * W, ay = -H * 0.35 + r() * H * 0.42;
        const w = 120 + r() * 320, h = 60 + r() * 160;
        if (ay > ceil.y) continue;
        ctx.fillStyle = rgba(8, 16, 24, 1);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax + w, ay + r() * 30 - 15);
        ctx.lineTo(ax + w * (0.6 + r() * 0.4), ay + h);
        ctx.lineTo(ax + r() * 40 - 20, ay + h * (0.7 + r() * 0.3));
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // unoszące się odłamki
    const items = liftShards.map((s) => ({ s, d: cam.depth([s.x, s.y + (lt * s.sp) % 24, s.z]) })).filter((o) => o.d > 0.8).sort((a, b) => b.d - a.d);
    for (const { s } of items) {
      const y = (s.y + lt * s.sp) % 26;
      shard3(ctx, cam, {
        x: s.x, y, z: s.z, size: s.s, rot: s.rot + lt * 0.4, tilt: s.tilt, spin: lt * 0.6,
        col: [190, 226, 248], alpha: clamp(1 - cam.depth([s.x, y, s.z]) / 40) * 0.42, glow: 0.7,
      });
    }

    const cb = cam.project([0, -0.72 + rise * 0.1, 0]);
    if (cb) {
      const sc = cb.s * 1.82;
      halo(ctx, cb.x, cb.y - sc * 0.5, sc * 1.5, [220, 248, 255], 0.3);
      char(ctx, {
        x: cb.x, y: cb.y, h: sc, mode: "float", t: lt * 0.9, speed: 1,
        rim: [210, 245, 255], rimA: 1, coreA: 1, wind: 1.4,
      });
    }

    beamCluster(ctx, lt, { x: W * 0.5, y: -120, n: 8, spread: W * 0.95, w: 50, len: H * 1.1, a: 0.14, sway: 30, seed: 9, color: [225, 248, 255] });
    speedLines(ctx, lt * 2, 23, { count: 50, alpha: 0.1 * (0.3 + u), power: 1.2 });
    dust(ctx, lt * 2, 140, 3, { cx: W / 2, cy: H * 0.5, rx: W * 1.2, ry: H * 1.1, size: 2.0, alpha: 0.24, rise: -40, drift: 26, color: [230, 248, 255] });
    bokeh(ctx, lt, 12, 202, { alpha: 0.08, size: 160, color: [235, 250, 255] });
    const fl = Math.pow(clamp((lt - 8.9) / 1.1), 2);
    if (fl > 0) { ctx.fillStyle = rgba(240, 252, 255, fl * 0.85); ctx.fillRect(0, 0, W, H); }
    grade(ctx, lt, "white", 1);
    void gt;
  },
};

// ── 9. CHORUS 2 — lot przez kanion odłamków (126.3–149.1) ──────────────────
const canyon = (() => {
  const r = mulberry32(909);
  return Array.from({ length: 90 }, () => ({
    x: (r() * 2 - 1) * 26, y: (r() * 2 - 1) * 12 - 2, z: r() * 240,
    s: 0.3 + r() * 1.6, rot: r() * TAU, spin: -1.6 + r() * 3.2, tilt: r() * 1.2,
  }));
})();

const sChorus2 = {
  draw(ctx, lt, gt) {
    const p = PAL.ice;
    const shot = lt < 7.4 ? 0 : lt < 15.2 ? 1 : 2;
    const travel = lt * 13;
    const k = audio.kick(gt, 7);
    const azim = shot === 0 ? 0 : shot === 1 ? lerp(-26, 34, inv(7.4, 15.2, lt)) : lerp(20, -40, inv(15.2, 22.8, lt));
    const cam = shotCam({ target: [0, 1.4, travel + 9], dist: shot === 0 ? 7.5 : 5.0, azim: 180 + azim, elev: shot === 2 ? -14 : 4, fov: shot === 0 ? 50 : 60 });
    cam.roll = noise1(lt * 0.5, 27) * 0.05 + (shot === 1 ? 0.14 : 0);
    cam.shakeX = shake(6 * k, 12, (gt % 0.7) * 0.4, 4);
    cam.shakeY = shake(4 * k, 14, (gt % 0.7) * 0.4, 5);

    skyLayer(ctx, p, lt * 1.8, { horizon: 0.08, starA: 0.4, neb: 0.9, scale: 2.6 });
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ellipseGlow(ctx, W * 0.5, H * 0.5, W * 0.5, H * 0.5, [60, 130, 200], 0.16);
    ctx.restore();

    // odłamki kanionu (w przestrzeni świata, przesuwają się w osi z)
    const items = canyon.map((s) => {
      const zz = ((s.z - travel) % 240 + 240) % 240;
      const d = cam.depth([s.x, s.y, cam.z + zz]);
      return { s, zz, d };
    }).filter((o) => o.d > 0.8 && o.d < 120).sort((a, b) => b.d - a.d);
    for (const { s, zz, d } of items) {
      const a = clamp(1 - d / 110);
      shard3(ctx, cam, {
        x: s.x, y: s.y, z: cam.z + zz, size: s.s * (1 + d * 0.02), rot: s.rot + lt * s.spin,
        tilt: s.tilt, spin: lt * 0.9, col: [200, 232, 252], alpha: 0.22 + 0.3 * a, glow: 0.9,
      });
    }

    // wstęgi światła wzdłuż lotu
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 7; i++) {
      const yy = -6 + i * 2.4 + Math.sin(lt * 0.6 + i) * 0.8;
      const a1 = cam.project([-18, yy, cam.z + 6 + ((lt * 12 + i * 30) % 90)]);
      const a2 = cam.project([18, yy + Math.sin(lt * 0.4 + i * 2) * 1.2, cam.z + 12 + ((lt * 12 + i * 30) % 90)]);
      if (a1 && a2) {
        ctx.strokeStyle = rgba(p.key[0], p.key[1], p.key[2], 0.09);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(a1.x, a1.y);
        ctx.bezierCurveTo(lerp(a1.x, a2.x, 0.3), a1.y - 90, lerp(a1.x, a2.x, 0.7), a2.y + 90, a2.x, a2.y);
        ctx.stroke();
      }
    }
    ctx.restore();

    // bohater w locie
    const cb = cam.project([0, 1.2 + Math.sin(lt * 0.9) * 0.3, travel + 9]);
    if (cb) {
      const sc = cb.s * 1.82;
      halo(ctx, cb.x, cb.y - sc * 0.5, sc * 1.4, p.key, 0.26);
      char(ctx, {
        x: cb.x, y: cb.y, h: sc, mode: "float", t: lt * 1.1, speed: 1.2,
        rim: [205, 240, 255], rimA: 1, coreA: 1, wind: 1.5, tilt: Math.sin(lt * 0.7) * 0.12,
      });
    }

    speedLines(ctx, lt * 2.2, 31, { count: 90, alpha: 0.12, power: 1.8 });
    dust(ctx, lt * 2.4, 150, 8, { cx: W / 2, cy: H / 2, rx: W * 1.3, ry: H * 1.2, size: 2.4, alpha: 0.24, rise: -20, drift: 48, color: p.key });
    bokeh(ctx, lt * 1.6, 14, 303, { alpha: 0.09, size: 170, color: p.key });
    grade(ctx, lt, "cool", 1);
  },
};

// ── 10. BUILD 2 — zejście do Oka (149.1–171.8) ────────────────────────────
const descentDebris = (() => {
  const r = mulberry32(1234);
  return Array.from({ length: 60 }, () => ({ x: (r() * 2 - 1) * 30, y: (r() * 2 - 1) * 30, z: r() * 180, s: 0.4 + r() * 2.2, rot: r() * TAU }));
})();

const sBuild2 = {
  draw(ctx, lt, gt) {
    const p = PAL.void;
    const u = inv(0, 22.7, lt);
    const orbScale = lerp(0.5, 1, easeInCubic(u));
    const cam = shotCam({ target: [0, 2.2, 40], dist: lerp(22, 11, u), azim: lerp(166, 194, smooth(u)), elev: lerp(9, -10, smooth(u)), fov: lerp(40, 56, u) });
    cam.roll = noise1(lt * 0.25, 33) * 0.02 + shake(0.01 * audio.kick(gt, 6), 9, (gt % 0.8) * 0.4, 4);
    cam.shakeY = shake(3.4 * audio.kick(gt, 7), 13, (gt % 0.8) * 0.4, 5);

    skyLayer(ctx, p, lt, { stars: starCloud, horizon: 0.35, starA: 0.7, neb: 0.85 });

    const orbPos = cam.project([0, 3.5, 95]);
    const orbR = orbPos ? 30 * orbScale * (cam.focal / orbPos.z) * 0.9 : 0;
    if (orbPos && orbR > 1) {
      drawOrb(ctx, orbPos.x, orbPos.y, orbR, lt, { intensity: 0.8 + 0.2 * u, glowAmt: 1.2, ringTilt: 0.28 + u * 0.1 });
      lensFlare(ctx, orbPos.x, orbPos.y, orbR * 0.7, p.key, 0.5 + 0.4 * u);
    }

    // dryfujące szczątki
    for (const d of descentDebris) {
      const zz = 95 - ((d.z + lt * 2) % 95);
      const pp = cam.project([d.x, d.y, zz]);
      if (!pp) continue;
      const a = clamp(1 - pp.z / 90) * 0.4;
      shard3(ctx, cam, { x: d.x, y: d.y, z: zz, size: d.s, rot: d.rot + lt * 0.3, tilt: 0.6, spin: lt * 0.4, col: [180, 220, 245], alpha: a, glow: 0.6 });
    }

    // postać spadająca w stronę Oka
    const fallY = lerp(12, 0.6, easeInCubic(u));
    const cb = cam.project([0, fallY, 30]);
    if (cb) {
      const sc = cb.s * 1.82;
      halo(ctx, cb.x, cb.y - sc * 0.5, sc * 1.5, p.key, 0.22);
      char(ctx, {
        x: cb.x, y: cb.y, h: sc, mode: "fall", t: lt * 1.1, speed: 1.2,
        rim: p.key, rimA: 1, coreA: 0.9, wind: 1.6, tilt: Math.sin(lt * 0.6) * 0.15,
      });
    }

    beamCluster(ctx, lt, { x: W * 0.5, y: -120, n: 5, spread: W * 1.1, w: 90, len: H * 1.2, a: 0.06, sway: 40, seed: 12, color: p.key });
    dust(ctx, lt, 160, 21, { cx: W / 2, cy: H * 0.5, rx: W * 1.3, ry: H * 1.2, size: 2.2, alpha: 0.2, rise: 12, drift: 26, color: p.key });
    bokeh(ctx, lt, 12, 404, { alpha: 0.08, size: 150, color: p.key });
    fogVolumes(ctx, lt, { x: W * 0.5, y: H * 0.85, w: W * 1.4, h: H * 0.5, color: [24, 56, 96], alpha: 0.22, n: 12, seed: 71 });
    grade(ctx, lt, "cool", 1);
  },
};

// ── 11. CHORUS 3 — konfrontacja (171.8–203.3) ─────────────────────────────
const plainRng = mulberry32(555);
const PLAIN = Array.from({ length: 7 }, () => ({
  x: (plainRng() * 2 - 1) * 52, z: 42 + plainRng() * 60, w: 0.6 + plainRng() * 1.2, h: 3 + plainRng() * 7,
}));

const sChorus3 = {
  draw(ctx, lt, gt) {
    const p = PAL.void;
    const shot = lt < 10.4 ? 0 : lt < 20.8 ? 1 : 2;
    const k = audio.kick(gt, 6.5);
    let cam;
    if (shot === 0) cam = shotCam({ target: [0, 1.3, 0.6], dist: lerp(11, 9, inv(0, 10.4, lt)), azim: lerp(200, 186, inv(0, 10.4, lt)), elev: 6, fov: 44 });
    else if (shot === 1) cam = shotCam({ target: [0, 1.5, 0], dist: lerp(4.4, 3.8, inv(10.4, 20.8, lt)), azim: lerp(158, 140, inv(10.4, 20.8, lt)), elev: 3, fov: 40 });
    else cam = shotCam({ target: [0, 1.4, 0], dist: lerp(7.4, 6.4, inv(20.8, 31.5, lt)), azim: lerp(206, 190, inv(20.8, 31.5, lt)), elev: -13, fov: 50 });
    cam.roll = noise1(lt * 0.2, 44) * 0.012 + shake(0.006 * k, 8, (gt % 0.85) * 0.4, 5);
    cam.shakeX = shake(5 * k, 12, (gt % 0.85) * 0.4, 4);
    cam.shakeY = shake(3.6 * k, 15, (gt % 0.85) * 0.4, 5, 1.1);

    skyLayer(ctx, p, lt, { stars: starCloud, horizon: 0.46, starA: 0.75, neb: 0.9 });

    // Oko w oddali, przed bohaterem
    const orbPos = cam.project([0, 9, 78]);
    if (orbPos) {
      const R = 24 * (cam.focal / orbPos.z);
      drawOrb(ctx, orbPos.x, orbPos.y, R, lt, { intensity: 0.9, ringTilt: 0.3 });
      lensFlare(ctx, orbPos.x, orbPos.y, R * 0.8, p.key, 0.7);
    }

    // równina
    const horizon = cam.project([cam.x, 0, cam.z + 3000]);
    const hy = horizon ? horizon.y : H * 0.5;
    const g = ctx.createLinearGradient(0, hy - 40, 0, H);
    g.addColorStop(0, rgba(22, 44, 66, 1));
    g.addColorStop(0.2, rgba(10, 20, 30, 1));
    g.addColorStop(1, rgba(3, 5, 9, 1));
    ctx.fillStyle = g;
    ctx.fillRect(0, hy - 40, W, H - hy + 40);
    gridFloor(ctx, cam, { y: 0, color: p.key, alpha: 0.055, step: 4, range: 90 });

    // szczątki / stele na równinie
    const items = PLAIN.map((s) => ({ s, d: cam.depth([s.x, 0, s.z]) })).filter((o) => o.d > 1.5).sort((a, b) => b.d - a.d);
    for (const { s, d } of items) {
      const fog = clamp(1 - (d - 4) / 80);
      box3(ctx, cam, { x: s.x, y: 0, z: s.z, w: s.w, h: s.h, d: s.w * 0.8, col: mixCol([9, 16, 24], p.fog, 1 - fog), fogColor: p.fog, rim: p.key, rimA: 0.35 * fog, fog });
    }

    // fale uderzeniowe od Oka
    for (const kk of audio.kicks) {
      const dt = gt - kk.t;
      if (dt < 0 || dt > 3.2) continue;
      const rr = dt * (26 + kk.v * 34);
      const a = Math.exp(-dt * 1.1) * 0.34 * kk.v;
      shockRing(ctx, cam, 0, 70, 0, rr, [180, 226, 255], a, Math.max(1.2, 3.2 * (1 - dt / 3.2)));
      shockRing(ctx, cam, 0, 70, 0, rr * 0.62, [220, 245, 255], a * 0.6, 1.4);
    }

    // bohater: naprzeciw Oka
    const cb = cam.project([0, 0, 0]);
    if (cb) {
      const sc = cb.s * 1.82;
      halo(ctx, cb.x, cb.y - sc * 0.55, sc * 1.35, p.key, 0.26);
      const mode = shot === 2 ? "spread" : shot === 1 ? "reach" : "idle";
      char(ctx, {
        x: cb.x, y: cb.y, h: sc, mode, t: lt * 1.0, speed: 1,
        rim: p.key, rimA: 1, coreA: 1, wind: 1.1,
      });
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ellipseGlow(ctx, cb.x, cb.y + 2, sc * 0.55, sc * 0.06, p.key, 0.4 + 0.3 * k);
      ctx.restore();
    }

    beamCluster(ctx, lt, { x: W * 0.5, y: -140, n: 6, spread: W * 1.0, w: 80, len: H * 1.15, a: 0.07, sway: 30, seed: 15, color: p.key });
    fogVolumes(ctx, lt, { x: W * 0.5, y: H * 0.78, w: W * 1.5, h: H * 0.45, color: [26, 58, 96], alpha: 0.24, n: 14, seed: 81 });
    dust(ctx, lt, 130, 33, { cx: W / 2, cy: H * 0.6, rx: W * 1.3, ry: H * 1.1, size: 2.1, alpha: 0.19, rise: 8, drift: 30, color: p.key });
    bokeh(ctx, lt, 10, 505, { alpha: 0.07, size: 140, color: p.key });
    grade(ctx, lt, "cool", 1);
  },
};

// ── 12. CLIMAX — morze światła (203.3–224) ────────────────────────────────
const sClimax = {
  draw(ctx, lt, gt) {
    const p = PAL.gold;
    const u = inv(0, 20.7, lt);
    const k = audio.kick(gt, 6);
    const q = lt < 10.2 ? 0 : 1;
    const cam = q === 0
      ? shotCam({ target: [0, 1.3, 0], dist: lerp(9.2, 7.8, inv(0, 10.2, lt)), azim: lerp(192, 178, inv(0, 10.2, lt)), elev: 5, fov: 44 })
      : shotCam({ target: [0, 1.4, 0], dist: lerp(6.4, 5.6, inv(10.2, 20.7, lt)), azim: lerp(152, 132, inv(10.2, 20.7, lt)), elev: 4, fov: 42 });
    cam.shakeX = shake(6 * k, 12, (gt % 0.8) * 0.42, 4);
    cam.shakeY = shake(4 * k, 14, (gt % 0.8) * 0.42, 5);
    cam.roll = noise1(lt * 0.2, 55) * 0.01 + shake(0.005 * k, 9, (gt % 0.8) * 0.42, 4);

    // niebo: ciepłe, rozświetlone
    const g0 = ctx.createLinearGradient(0, 0, 0, H * 0.62);
    g0.addColorStop(0, rgba(12, 12, 18, 1));
    g0.addColorStop(0.5, rgba(46, 40, 44, 1));
    g0.addColorStop(1, rgba(120, 92, 66, 1));
    ctx.fillStyle = g0;
    ctx.fillRect(0, 0, W, H * 0.62);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ellipseGlow(ctx, W * 0.5, H * 0.55, W * 0.75, H * 0.4, [255, 200, 150], 0.3);
    ellipseGlow(ctx, W * 0.5, H * 0.58, W * 0.32, H * 0.18, [255, 235, 210], 0.4);
    ctx.restore();
    nebula(ctx, lt, [140, 90, 60], 0.5);
    drawStars(ctx, starCloud, lt * 0.6, { x: W / 2, y: H * 0.22, scale: W * 2.2, alpha: 0.25, color: [255, 236, 210] });

    // morze światła
    const hy = H * 0.58;
    const wg = ctx.createLinearGradient(0, hy, 0, H);
    wg.addColorStop(0, rgba(210, 170, 120, 0.95));
    wg.addColorStop(0.1, rgba(90, 70, 54, 1));
    wg.addColorStop(0.45, rgba(30, 24, 22, 1));
    wg.addColorStop(1, rgba(8, 7, 8, 1));
    ctx.fillStyle = wg;
    ctx.fillRect(0, hy, W, H - hy);
    // odbicia światła na tafli
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 26; i++) {
      const bx = W * (0.06 + i * 0.035) + Math.sin(lt * 0.7 + i) * 18;
      reflectionStreak(ctx, bx, hy + 2, 12 + (i % 5) * 6, (H - hy) * (0.5 + 0.4 * ((i * 7) % 10) / 10), [255, 214, 170], 0.10);
    }
    for (const kk of audio.kicks) {
      const dt = gt - kk.t;
      if (dt < 0 || dt > 2.0) continue;
      const rr = dt * (180 + kk.v * 260);
      ripple(ctx, W * 0.5, hy + 24 + dt * 10, rr, rr * 0.07, [255, 230, 200], Math.exp(-dt * 1.7) * 0.3 * kk.v, 1.6);
    }
    ctx.restore();

    // postać idąca po świetle
    const cb = cam.project([0, 0, 0]);
    if (cb) {
      const sc = cb.s * 1.82;
      halo(ctx, cb.x, cb.y - sc * 0.55, sc * 1.4, [255, 226, 190], 0.3);
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.translate(0, cb.y * 2 + 2);
      ctx.scale(1, -1);
      char(ctx, { x: cb.x, y: cb.y, h: sc, mode: "walk", t: lt * 1.05, speed: 0.8, rim: [255, 226, 190], rimA: 0.7, coreA: 0.4, wind: 0.6 });
      ctx.restore();
      char(ctx, {
        x: cb.x, y: cb.y, h: sc, mode: "walk", t: lt * 1.05, speed: 0.8,
        rim: [255, 232, 205], rimA: 1, core: [255, 240, 220], coreA: 1, wind: 0.75,
      });
    }

    beamCluster(ctx, lt, { x: W * 0.5, y: -120, n: 7, spread: W * 1.05, w: 60, len: H * 1.2, a: 0.10, sway: 26, seed: 19, color: [255, 226, 190] });
    bokeh(ctx, lt, 14, 606, { alpha: 0.09, size: 180, color: [255, 220, 180] });
    dust(ctx, lt * 1.2, 150, 9, { cx: W / 2, cy: H * 0.55, rx: W * 1.3, ry: H * 1.1, size: 2.3, alpha: 0.24, rise: -18, drift: 30, color: [255, 230, 200] });
    fogVolumes(ctx, lt, { x: W * 0.5, y: H * 0.62, w: W * 1.5, h: H * 0.3, color: [120, 88, 60], alpha: 0.2, n: 12, seed: 91 });
    grade(ctx, lt, "warm", 1);
    void u;
  },
};

// ── 13. BREAKDOWN — cisza (224–236.1) ─────────────────────────────────────
const sBreakdown = {
  draw(ctx, lt, gt) {
    const p = PAL.void;
    const cam = shotCam({ target: [0, 1.2, 0], dist: lerp(5.6, 4.6, inv(0, 12.05, lt)), azim: lerp(-24, -46, inv(0, 12.05, lt)), elev: lerp(-4, 3, inv(0, 12.05, lt)), fov: 44 });
    cam.roll = noise1(lt * 0.13, 66) * 0.01;
    cam.shakeX = noise1(lt * 0.5, 1) * 1.2;

    // prawie czarne tło z ledwie widoczną mgłą
    const g = ctx.createRadialGradient(W * 0.55, H * 0.45, 40, W * 0.5, H * 0.5, H * 0.95);
    g.addColorStop(0, rgba(12, 20, 30, 1));
    g.addColorStop(0.5, rgba(6, 10, 16, 1));
    g.addColorStop(1, rgba(2, 3, 6, 1));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    drawStars(ctx, starSparse, lt * 0.15, { x: W / 2, y: H * 0.42, scale: W * 2.4, alpha: 0.18, color: p.key });

    // ledwo widoczna poświata
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ellipseGlow(ctx, W * 0.5, H * 0.62, W * 0.5, H * 0.3, [30, 60, 96], 0.14);
    ctx.restore();

    const cb = cam.project([0, 0, 0]);
    if (cb) {
      const sc = cb.s * 1.82;
      halo(ctx, cb.x, cb.y - sc * 0.55, sc * 1.0, [120, 180, 230], 0.16);
      char(ctx, {
        x: cb.x, y: cb.y, h: sc, mode: "idle", t: lt * 0.55, speed: 1,
        rim: [150, 210, 250], rimA: 0.9, coreA: 0.45 + 0.15 * audio.kick(gt, 4), wind: 0.4,
        glow: 0.7,
      });
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ellipseGlow(ctx, cb.x, cb.y + 2, sc * 0.55, sc * 0.05, [150, 200, 245], 0.34);
      const g4 = ctx.createRadialGradient(cb.x, cb.y, 0, cb.x, cb.y, sc * 1.6);
      g4.addColorStop(0, "rgba(120,180,235,0.10)");
      g4.addColorStop(1, "rgba(120,180,235,0)");
      ctx.fillStyle = g4;
      ctx.beginPath(); ctx.arc(cb.x, cb.y, sc * 1.6, 0, TAU); ctx.fill();
      ctx.restore();
    }

    dust(ctx, lt, 60, 5, { cx: W / 2, cy: H * 0.5, rx: W * 1.1, ry: H * 1.1, size: 1.6, alpha: 0.13, rise: 5, drift: 10, color: [200, 228, 255] });
    fogVolumes(ctx, lt, { x: W * 0.5, y: H * 0.85, w: W * 1.3, h: H * 0.35, color: [20, 44, 72], alpha: 0.14, n: 8, seed: 6 });
    grade(ctx, lt, "dark", 1);
  },
};

// ── 14. FINALE — rozpad w światło (236.1–245.5) ───────────────────────────
const finaleParts = (() => {
  const r = mulberry32(7777);
  return Array.from({ length: 260 }, () => ({
    a: r() * TAU, rr: r(), sp: 0.5 + r() * 2.6, sz: 0.6 + r() * 3.2, ph: r() * TAU, t0: r() * 0.6,
  }));
})();

const sFinale = {
  draw(ctx, lt, gt) {
    const p = PAL.white;
    const k = audio.kick(gt, 5.5);
    const u = inv(0, 9.35, lt);
    const collapse = easeInCubic(inv(1.2, 8.6, lt));
    const cam = shotCam({ target: [0, 1.3, 0], dist: lerp(7.6, 4.4, collapse), azim: lerp(-12, 8, u), elev: lerp(4, -2, u), fov: lerp(44, 62, collapse) });
    cam.roll = shake(0.02 * k, 7, (gt % 0.8) * 0.4, 4);
    cam.shakeX = shake(9 * k, 11, (gt % 0.8) * 0.4, 4);
    cam.shakeY = shake(7 * k, 13, (gt % 0.8) * 0.4, 5);

    // tło rozjaśniające się do bieli
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.55, 20, W * 0.5, H * 0.5, H * 1.1);
    bg.addColorStop(0, rgba(220, 238, 255, 0.25 + 0.7 * collapse));
    bg.addColorStop(0.4, rgba(90, 140, 190, 0.2 + 0.5 * collapse));
    bg.addColorStop(1, rgba(4, 8, 14, 1));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawStars(ctx, starCloud, lt * 2, { x: W / 2, y: H * 0.45, scale: W * 2.6, alpha: 0.4, color: [235, 248, 255] });

    const cb = cam.project([0, 0, 0]);
    const cx = cb ? cb.x : W / 2, cy = cb ? cb.y - (cb.s * 1.82) * 0.55 : H * 0.5;

    // eksplozja cząstek
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const pt of finaleParts) {
      const life = clamp((collapse - pt.t0 * 0.5) * 1.8);
      if (life <= 0) continue;
      const r = (0.15 + pt.rr * 0.85) * (200 + life * 1500) * (0.4 + pt.sp * 0.5);
      const a = pt.a + life * 0.5;
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.85;
      const al = (1 - life * 0.7) * 0.9;
      const sz = pt.sz * (1 + life * 3.2);
      const g = ctx.createRadialGradient(px, py, 0, px, py, sz * 4);
      g.addColorStop(0, rgba(255, 255, 255, al));
      g.addColorStop(0.4, rgba(190, 230, 255, al * 0.5));
      g.addColorStop(1, rgba(160, 210, 255, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(px, py, sz * 4, 0, TAU); ctx.fill();
    }
    ctx.restore();

    // postać rozpadająca się
    if (cb) {
      const sc = cb.s * 1.82;
      halo(ctx, cb.x, cb.y - sc * 0.55, sc * 2.4, [235, 250, 255], 0.35);
      char(ctx, {
        x: cb.x, y: cb.y, h: sc, mode: "spread", t: lt * 1.4, speed: 1,
        rim: [245, 253, 255], rimA: 1, core: [255, 255, 255], coreA: 1, wind: 1.7,
        opacity: clamp(1 - collapse * 1.15), glow: 1.4,
      });
    }

    // pierścienie uderzeniowe i błyski
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const kk of audio.kicks) {
      const dt = gt - kk.t;
      if (dt < 0 || dt > 1.8) continue;
      const rr = dt * (700 + kk.v * 900);
      ctx.strokeStyle = rgba(235, 248, 255, Math.exp(-dt * 1.6) * 0.5 * kk.v);
      ctx.lineWidth = 2 + 6 * Math.exp(-dt * 2.4);
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.stroke();
    }
    ctx.restore();

    speedLines(ctx, lt * 2.6, 41, { count: 100, alpha: 0.14 * (0.3 + collapse), power: 2, color: [235, 248, 255] });
    bokeh(ctx, lt * 1.5, 16, 909, { alpha: 0.1, size: 200, color: [240, 250, 255] });

    // błysk na najmocniejszych uderzeniach
    const flash = Math.pow(clamp(audio.kick(gt, 9) * 1.05), 2) * 0.55 + Math.pow(clamp((lt - 8.7) / 0.65), 2) * 0.9;
    if (flash > 0) { ctx.fillStyle = rgba(255, 255, 255, Math.min(1, flash)); ctx.fillRect(0, 0, W, H); }
    grade(ctx, lt, "white", 0.8);
  },
};

// ── 15. OUTRO — czerń, żar, tytuł (245.5–247.83) ──────────────────────────
const sOutro = {
  draw(ctx, lt) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    // ostatnie żarzące się drobiny
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const r = mulberry32(4242);
    for (let i = 0; i < 90; i++) {
      const bx = r(), by = r(), sp = 0.4 + r() * 1.4;
      const x = bx * W + Math.sin(lt * 0.6 + i) * 20;
      const y = (by * H - lt * 26 * sp + H) % H;
      const a = (0.15 + 0.5 * r()) * clamp(1 - lt / 2.2) * (0.4 + 0.6 * Math.sin(lt * 3 + i));
      ctx.fillStyle = rgba(200, 232, 255, a);
      ctx.beginPath(); ctx.arc(x, y, 0.8 + r() * 1.6, 0, TAU); ctx.fill();
    }
    ctx.restore();

    // tytuł
    const ta = clamp((lt - 0.25) / 0.9) * clamp((2.4 - lt) / 0.7);
    if (ta > 0.01) {
      ctx.save();
      ctx.globalAlpha = ta * 0.9;
      spacedText(ctx, "PRECIZION", W / 2, H * 0.44, "300 46px Archivo", 16, rgba(220, 240, 255, 0.85));
      spacedText(ctx, "W OTCHŁANI PUSTKI", W / 2 + 26, H * 0.53, "500 26px Archivo", 10, rgba(190, 224, 255, 0.6));
      ctx.restore();
    }
    const fade = clamp((2.36 - lt) / 0.5);
    if (fade < 1) { ctx.fillStyle = rgba(0, 0, 0, 1 - fade); ctx.fillRect(0, 0, W, H); }
    void charPx; void easeOutExpo;
  },
};

export { sVerse3, sLift1, sChorus2, sBuild2, sChorus3, sClimax, sBreakdown, sFinale, sOutro };
