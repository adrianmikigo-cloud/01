// char.js — "Wędrowiec": proceduralnie animowana postać (ryg 2D + peleryna + światło).
// Rysowana jako czysty silhouette z kontrą (rim light) i świecącym rdzeniem —
// ta sama postać i ten sam ryg w każdym ujęciu, skala w pikselach (h).
import { Path2D, createCanvas } from "@napi-rs/canvas";
import { clamp, lerp, rgba, TAU, noise1, easeInOutCubic } from "./core.js";

// Poza: zwraca kąty i pozycje stawów w jednostkach wzrostu (0 = stopy, 1 = czubek kaptura)
export function pose(mode, t, speed = 1, p = {}) {
  const o = { lean: 0, hipX: 0, hipY: 0.46, headTilt: 0, arms: [], legs: [], cloak: 1, ribbon: 1, spread: 0 };
  const sway = Math.sin(t * 1.3) * 0.02 + Math.sin(t * 2.17) * 0.011;

  const legFK = (side, thigh, knee, hipY, hipX) => {
    const hip = [hipX + side * 0.055, hipY];
    const kx = hip[0] + Math.sin(thigh) * 0.235;
    const ky = hip[1] - Math.cos(thigh) * 0.235;
    const sa = thigh - knee;
    const fx = kx + Math.sin(sa) * 0.235;
    const fy = ky - Math.cos(sa) * 0.235;
    return { hip, knee: [kx, ky], foot: [fx, fy] };
  };
  const armFK = (side, up, elbow, shY = 0.665, shX = 0) => {
    const sh = [shX + side * 0.085, shY];
    const ex = sh[0] + Math.sin(up) * 0.155 * side * 1.15;
    const ey = sh[1] - Math.cos(up) * 0.155;
    const fa = up + elbow;
    const hx = ex + Math.sin(fa) * 0.155 * side * 1.15;
    const hy = ey - Math.cos(fa) * 0.155;
    return { sh, elbow: [ex, ey], hand: [hx, hy] };
  };

  switch (mode) {
    case "idle": {
      const b = Math.sin(t * 1.1) * 0.008;
      o.hipY = 0.455 + b; o.lean = sway * 0.6; o.headTilt = sway * 0.5;
      o.legs = [legFK(-1, 0.03 + sway * 0.2, 0.04, o.hipY, 0), legFK(1, -0.02 - sway * 0.2, 0.03, o.hipY, 0)];
      o.arms = [armFK(-1, 0.09 + sway, 0.16), armFK(1, 0.07 - sway, 0.14)];
      o.cloak = 1 + Math.sin(t * 0.9) * 0.04;
      break;
    }
    case "walk": {
      const ph = t * TAU * 0.92 * speed;
      const bob = Math.abs(Math.sin(ph)) * 0.012;
      o.hipY = 0.46 + bob; o.lean = 0.05 + sway * 0.3; o.headTilt = sway * 0.35;
      const th = Math.sin(ph) * 0.44, th2 = Math.sin(ph + Math.PI) * 0.44;
      o.legs = [legFK(-1, th, Math.max(0, -Math.cos(ph)) * 0.55, o.hipY, 0), legFK(1, th2, Math.max(0, Math.cos(ph)) * 0.55, o.hipY, 0)];
      o.arms = [armFK(-1, -th * 0.5 + 0.1, 0.22), armFK(1, -th2 * 0.5 + 0.1, 0.22)];
      o.cloak = 1.06 + Math.sin(t * 2.6) * 0.06;
      o.ribbon = 1.25;
      break;
    }
    case "run": {
      const ph = t * TAU * 1.35 * speed;
      const bob = Math.abs(Math.sin(ph)) * 0.02;
      o.hipY = 0.455 + bob; o.lean = 0.2; o.headTilt = 0.12;
      const th = Math.sin(ph) * 0.78, th2 = Math.sin(ph + Math.PI) * 0.78;
      o.legs = [legFK(-1, th, 0.35 + Math.max(0, -Math.cos(ph)) * 1.15, o.hipY, 0), legFK(1, th2, 0.35 + Math.max(0, Math.cos(ph)) * 1.15, o.hipY, 0)];
      o.arms = [armFK(-1, -th * 0.85 + 0.25, 0.75), armFK(1, -th2 * 0.85 + 0.25, 0.75)];
      o.cloak = 1.35 + Math.sin(t * 4.2) * 0.1;
      o.ribbon = 1.7;
      break;
    }
    case "float": {
      o.hipY = 0.44 + Math.sin(t * 0.8) * 0.01; o.lean = -0.04 + sway * 0.5; o.headTilt = -0.05;
      o.legs = [legFK(-1, 0.12 + Math.sin(t * 0.9) * 0.08, 0.35, o.hipY, 0), legFK(1, 0.03 + Math.sin(t * 1.1 + 1) * 0.08, 0.28, o.hipY, 0)];
      o.arms = [armFK(-1, 0.55 + Math.sin(t * 0.7) * 0.12, 0.3), armFK(1, 0.45 + Math.sin(t * 0.9 + 2) * 0.12, 0.35)];
      o.cloak = 1.5 + Math.sin(t * 1.4) * 0.12;
      o.ribbon = 1.5;
      break;
    }
    case "fall": {
      o.hipY = 0.44; o.lean = -0.16 + sway * 0.6; o.headTilt = -0.2;
      o.legs = [legFK(-1, -0.3 + Math.sin(t * 1.2) * 0.1, 0.75, o.hipY, 0), legFK(1, -0.42 + Math.sin(t * 1.4 + 1) * 0.1, 0.85, o.hipY, 0)];
      o.arms = [armFK(-1, 1.5 + Math.sin(t) * 0.12, -0.35), armFK(1, 1.42 + Math.sin(t + 1) * 0.12, -0.3)];
      o.cloak = 2.1 + Math.sin(t * 2.4) * 0.16;
      o.ribbon = 2.2;
      break;
    }
    case "reach": {
      o.hipY = 0.455; o.lean = -0.07; o.headTilt = -0.28;
      o.legs = [legFK(-1, 0.06, 0.06, o.hipY, 0), legFK(1, -0.04, 0.04, o.hipY, 0)];
      const l = 1.62 + Math.sin(t * 1.6) * 0.06;
      o.arms = [armFK(-1, l, -0.18), armFK(1, l - 0.06, -0.2)];
      o.cloak = 1.15 + Math.sin(t * 1.9) * 0.08;
      o.ribbon = 1.6;
      break;
    }
    case "spread": {
      o.hipY = 0.455; o.lean = 0; o.headTilt = -0.12;
      o.legs = [legFK(-1, 0.16, 0.1, o.hipY, 0), legFK(1, -0.16, 0.1, o.hipY, 0)];
      const a = 1.15 + Math.sin(t * 1.3) * 0.1;
      o.arms = [armFK(-1, a, 0.28), armFK(1, a, 0.28)];
      o.cloak = 1.7 + Math.sin(t * 2.1) * 0.12;
      o.ribbon = 1.9;
      break;
    }
    case "kneel": {
      o.hipY = 0.36; o.lean = 0.22; o.headTilt = 0.3;
      o.legs = [legFK(-1, 0.55, 1.35, o.hipY, 0), legFK(1, -0.42, 1.1, o.hipY, 0)];
      o.arms = [armFK(-1, 0.55, 0.9), armFK(1, 0.5, 0.95)];
      o.cloak = 1.15;
      o.ribbon = 0.8;
      break;
    }
  }
  if (p.lean !== undefined) o.lean += p.lean;
  if (p.spread) o.spread = p.spread;
  return o;
}


// ── budowa sylwetki: jedna ścieżka (nonzero) ────────────────────────────────
function capsule(path, a, b, ra, rb, n = 8) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1e-6;
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux;
  const ang = Math.atan2(uy, ux);
  path.moveTo(a[0] + nx * ra, a[1] + ny * ra);
  path.lineTo(b[0] + nx * rb, b[1] + ny * rb);
  for (let i = 1; i <= n; i++) {
    const t = ang + Math.PI / 2 + (Math.PI * i) / n;
    path.lineTo(b[0] + Math.cos(t) * rb, b[1] + Math.sin(t) * rb);
  }
  path.lineTo(a[0] - nx * ra, a[1] - ny * ra);
  for (let i = 1; i <= n; i++) {
    const t = ang - Math.PI / 2 + (Math.PI * i) / n;
    path.lineTo(a[0] + Math.cos(t) * ra, a[1] + Math.sin(t) * ra);
  }
  path.closePath();
}

function joint(path, p, r) { path.moveTo(p[0] + r, p[1]); path.arc(p[0], p[1], r, 0, Math.PI * 2); path.closePath(); }

// Sylwetka w jednostkach wzrostu (y w górę, 0 = stopy, 1 = czubek kaptura)
function buildSilhouette(P, t, wind, spread) {
  const path = new Path2D();
  const hemY = 0.155 + (P.cloak - 1) * 0.05;
  const hipY = P.hipY;

  // nogi
  for (const leg of P.legs) {
    capsule(path, leg.hip, leg.knee, 0.041, 0.033);
    capsule(path, leg.knee, [leg.foot[0], leg.foot[1] + 0.012], 0.031, 0.023);
    capsule(path, [leg.foot[0] - 0.026, leg.foot[1] + 0.014], [leg.foot[0] + 0.05, leg.foot[1] + 0.012], 0.021, 0.014);
    joint(path, leg.hip, 0.043);
    joint(path, leg.knee, 0.036);
  }

  // tors
  const tw = 0.058 + spread * 0.008;
  path.moveTo(-tw, 0.72);
  path.quadraticCurveTo(-tw * 1.3, 0.6, -tw * 0.92, hipY + 0.02);
  path.lineTo(tw * 0.92, hipY + 0.02);
  path.quadraticCurveTo(tw * 1.3, 0.6, tw, 0.72);
  path.closePath();

  // płaszcz
  const shW = 0.108 + spread * 0.012;
  const hemW = 0.165 + 0.08 * (P.cloak - 1) + spread * 0.1;
  const segs = 12;
  const hem = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const wx = lerp(-hemW, hemW, u);
    const wave = (noise1(t * 1.5 + u * 2.8, 7) * 0.5 + 0.5) * 0.05 * P.cloak * (0.4 + wind);
    const yy = hemY + wave + Math.sin(t * 2.3 + u * 4.1) * 0.013 * P.cloak;
    hem.push([wx + P.lean * 0.09, yy]);
  }
  path.moveTo(-shW, 0.745);
  path.bezierCurveTo(-shW - 0.03, 0.62, -hemW * 0.92 + P.lean * 0.1, 0.42, hem[0][0], hem[0][1]);
  for (let i = 1; i <= segs; i++) path.lineTo(hem[i][0], hem[i][1]);
  path.bezierCurveTo(hemW * 0.92 + P.lean * 0.1, 0.42, shW + 0.03, 0.62, shW, 0.745);
  path.closePath();

  // ramiona
  for (const arm of P.arms) {
    capsule(path, arm.sh, arm.elbow, 0.03, 0.024);
    capsule(path, arm.elbow, arm.hand, 0.023, 0.017);
    capsule(path, arm.hand, [arm.hand[0] + (arm.hand[0] - arm.elbow[0]) * 0.3, arm.hand[1] + (arm.hand[1] - arm.elbow[1]) * 0.3], 0.019, 0.013);
    joint(path, arm.sh, 0.033);
    joint(path, arm.elbow, 0.027);
    joint(path, arm.hand, 0.021);
  }

  // kaptur
  const hx = P.lean * 0.62, hy = 0.862 + P.headTilt * 0.02;
  const tip = P.headTilt * 0.05;
  const HS = 0.88;   // skala kaptura
  // kaptur: spiczasty z tyłu, opadający na kark
  path.moveTo(hx - 0.055 * HS, hy - 0.045 * HS);
  path.bezierCurveTo(hx - 0.10 * HS, hy + 0.02 * HS, hx - 0.115 * HS, hy + (0.10 + tip) * HS, hx - 0.055 * HS, hy + (0.145 + tip) * HS);
  path.bezierCurveTo(hx - 0.02 * HS, hy + (0.16 + tip) * HS, hx + 0.02 * HS, hy + 0.125 * HS, hx + 0.042 * HS, hy + 0.085 * HS);
  path.bezierCurveTo(hx + 0.058 * HS, hy + 0.05 * HS, hx + 0.055 * HS, hy + 0.01 * HS, hx + 0.052 * HS, hy - 0.045 * HS);
  path.bezierCurveTo(hx + 0.045 * HS, hy - 0.10 * HS, hx + 0.01 * HS, hy - 0.115 * HS, hx - 0.008 * HS, hy - 0.115 * HS);
  path.bezierCurveTo(hx - 0.035 * HS, hy - 0.11 * HS, hx - 0.05 * HS, hy - 0.08 * HS, hx - 0.055 * HS, hy - 0.045 * HS);
  path.closePath();
  // kołnierz / kaptur na ramionach
  path.moveTo(hx - 0.072, 0.715);
  path.bezierCurveTo(hx - 0.07, 0.78, hx - 0.03, 0.80, hx, 0.80);
  path.bezierCurveTo(hx + 0.03, 0.80, hx + 0.07, 0.78, hx + 0.075, 0.715);
  path.closePath();
  return path;
}

// ── bufor kontry (maskowanie: przesunięta sylwetka MINUS sylwetka) ──
const rimCache = new Map();
function rimCanvas(S, sil, dx, dy, rim, rimA) {
  const key = Math.round(S / 8);
  let e = rimCache.get(key);
  const w = Math.ceil(key * 0.75), hgt = key;
  if (!e) {
    const c = createCanvas(w, hgt);
    const c2 = createCanvas(w, hgt);
    e = { c, x: c.getContext("2d"), c2, x2: c2.getContext("2d"), w, h: hgt };
    rimCache.set(key, e);
    if (rimCache.size > 14) rimCache.delete(rimCache.keys().next().value);
  }
  const { c, x } = e;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = "source-over";
  x.clearRect(0, 0, w, hgt);
  const sx = w / 2, sy = hgt;      // środek stóp, dół bufora
  x.save(); x.translate(sx + dx * key, sy + dy * key); x.scale(key, -key);
  x.fillStyle = "#fff"; x.fill(sil);
  x.restore();
  x.save(); x.translate(sx, sy); x.scale(key, -key);
  x.globalCompositeOperation = "destination-out"; x.fill(sil);
  x.restore();
  x.globalCompositeOperation = "source-in";
  const g = x.createLinearGradient(0, 0, 0, hgt);
  g.addColorStop(0, rgba(rim[0], rim[1], rim[2], rimA));
  g.addColorStop(0.55, rgba(rim[0], rim[1], rim[2], rimA * 0.6));
  g.addColorStop(1, rgba(rim[0], rim[1], rim[2], rimA * 0.2));
  x.fillStyle = g;
  x.fillRect(0, 0, w, hgt);
  // rozmycie maski: kontra staje się poświatą (bez twardych pierścieni)
  const x2 = e.x2, c2 = e.c2;
  x2.setTransform(1, 0, 0, 1, 0, 0);
  x2.clearRect(0, 0, w, hgt);
  x2.filter = "blur(1.6px)";
  x2.drawImage(c, 0, 0);
  x2.filter = "none";
  x.globalCompositeOperation = "source-over";
  return { c: c2, x: x2, w, h: hgt };
}

// ── rysowanie Wędrowca ──────────────────────────────────────────────────────
export function drawWanderer(ctx, opt) {
  const {
    x, y, h, facing = 1, mode = "idle", t = 0, speed = 1,
    rim = [150, 225, 255], rimA = 0.95, core = [190, 245, 255], coreA = 1,
    opacity = 1, wind = 0.4, tilt = 0, bodyCol = [3, 5, 9], lightDir = -1, extra = {},
    glow = 1, rimWidth = 0.011,
  } = opt;

  const P = pose(mode, t, speed, extra);
  const spread = P.spread || 0;
  const sil = buildSilhouette(P, t, wind, spread);

  // --- kontra światła: maska w osobnym buforze, rysowana w przestrzeni ekranu
  const S = clamp(Math.round(h * 0.9), 24, 900);
  const dxp = lightDir * rimWidth, dyp = rimWidth * 0.55;
  const rc = rimCanvas(S, sil, dxp, dyp, rim, 1);
  ctx.save();
  ctx.globalAlpha = opacity * rimA;
  ctx.globalCompositeOperation = "lighter";
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(facing, 1);
  ctx.drawImage(rc.c, (-h * 0.375), -h, h * 0.75, h);
  ctx.restore();

  // --- korpus
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(h * facing, -h);

  if (mode !== "fall" && mode !== "float") {
    ctx.save();
    ctx.translate(0, -0.002);
    ctx.scale(1, 0.1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.44);
    g.addColorStop(0, "rgba(0,0,0,0.55)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 0.44, 0, TAU); ctx.fill();
    ctx.restore();
  }

  if (glow > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const cg = ctx.createRadialGradient(0, 0.62, 0.02, 0, 0.62, 0.46);
    cg.addColorStop(0, rgba(core[0], core[1], core[2], 0.12 * coreA * glow));
    cg.addColorStop(0.5, rgba(core[0], core[1], core[2], 0.04 * coreA * glow));
    cg.addColorStop(1, rgba(core[0], core[1], core[2], 0));
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(0, 0.62, 0.46, 0, TAU); ctx.fill();
    ctx.restore();
  }

  const bg = ctx.createLinearGradient(0, 1, 0, 0);
  bg.addColorStop(0, rgba(bodyCol[0] + 9, bodyCol[1] + 13, bodyCol[2] + 22, 1));
  bg.addColorStop(0.5, rgba(bodyCol[0] + 2, bodyCol[1] + 4, bodyCol[2] + 7, 1));
  bg.addColorStop(1, rgba(bodyCol[0], bodyCol[1], bodyCol[2], 1));
  ctx.fillStyle = bg;
  ctx.fill(sil);

  // modelowanie światłem od strony źródła (clip do sylwetki)
  ctx.save();
  ctx.clip(sil);
  ctx.globalCompositeOperation = "lighter";
  const lg = ctx.createLinearGradient(lightDir * 0.34, 0.45, -lightDir * 0.26, 0.55);
  lg.addColorStop(0, rgba(rim[0], rim[1], rim[2], 0.16 * rimA));
  lg.addColorStop(0.35, rgba(rim[0], rim[1], rim[2], 0.05 * rimA));
  lg.addColorStop(1, rgba(rim[0], rim[1], rim[2], 0));
  ctx.fillStyle = lg;
  ctx.fillRect(-0.5, 0, 1, 1.1);
  ctx.restore();

  // wnętrze kaptura
  const hx = P.lean * 0.62, hy = 0.855 + P.headTilt * 0.02;
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.ellipse(hx + P.headTilt * 0.02, hy + 0.012, 0.026, 0.034, P.headTilt * 0.15, 0, TAU);
  ctx.fill();
  if (coreA > 0.25) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = rgba(core[0], core[1], core[2], 0.5 * coreA);
    ctx.beginPath(); ctx.ellipse(hx - 0.009, hy + 0.012, 0.0045, 0.0028, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx + 0.011, hy + 0.012, 0.0045, 0.0028, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  if (coreA > 0.08) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const fg = ctx.createRadialGradient(hx, hy, 0, hx, hy, 0.055);
    fg.addColorStop(0, rgba(core[0], core[1], core[2], 0.13 * coreA));
    fg.addColorStop(1, rgba(core[0], core[1], core[2], 0));
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(hx, hy, 0.055, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // fałdy
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 3; i++) {
    const fx = (i - 1) * 0.05 + P.lean * 0.07;
    const g2 = ctx.createLinearGradient(fx, 0.72, fx * 1.6, 0.06);
    g2.addColorStop(0, rgba(rim[0], rim[1], rim[2], 0.05 * rimA));
    g2.addColorStop(1, rgba(rim[0], rim[1], rim[2], 0));
    ctx.strokeStyle = g2;
    ctx.lineWidth = 0.006;
    ctx.beginPath();
    ctx.moveTo(fx * 0.6, 0.7);
    ctx.quadraticCurveTo(fx * 1.15, 0.4, fx * 1.55 + Math.sin(t * 1.6 + i) * 0.01, 0.12);
    ctx.stroke();
  }
  ctx.restore();

  // rdzeń
  if (coreA > 0.01) {
    const cy = 0.625;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const cg = ctx.createRadialGradient(hx, cy, 0, hx, cy, 0.085);
    cg.addColorStop(0, rgba(core[0], core[1], core[2], 0.9 * coreA));
    cg.addColorStop(0.22, rgba(core[0], core[1], core[2], 0.34 * coreA));
    cg.addColorStop(1, rgba(core[0], core[1], core[2], 0));
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(hx, cy, 0.085, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba(255, 255, 255, 0.9 * coreA);
    ctx.beginPath(); ctx.arc(hx, cy, 0.01, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // wstęga
  if (P.ribbon > 0.2) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const n = 14;
    for (const [lw, aa] of [[0.003, 0.3], [0.011, 0.09]]) {
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const rx = -0.05 - u * 0.3 * P.ribbon * (0.55 + wind);
        const ry = 0.63 + Math.sin(t * 2.0 - u * 3.2) * 0.07 * u + u * 0.09 * P.ribbon;
        if (i === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
      }
      ctx.strokeStyle = rgba(core[0], core[1], core[2], aa * coreA);
      ctx.lineWidth = lw;
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();

}

// Sylwetka w oddali
export function drawSilhouette(ctx, x, y, h, t, seed = 0, color = [0, 0, 0], a = 0.8) {
  const sway = Math.sin(t * 1.1 + seed) * 0.012 * h;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = rgba(color[0], color[1], color[2], 1);
  ctx.beginPath();
  const w = h * 0.13;
  ctx.moveTo(x - w * 0.55 + sway, y - h);
  ctx.quadraticCurveTo(x - w * 1.05, y - h * 0.45, x - w * 1.25, y - h * 0.02);
  ctx.lineTo(x + w * 1.25, y - h * 0.02);
  ctx.quadraticCurveTo(x + w * 1.05, y - h * 0.45, x + w * 0.55 + sway, y - h);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + sway * 1.4, y - h * 0.885, h * 0.062, 0, TAU);
  ctx.fill();
  ctx.restore();
  void easeInOutCubic;
}
