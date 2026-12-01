// film.js — kinowa biblioteka obrazu: miękkie światło wolumetryczne, bokeh,
// mgły wolumetryczne, geometria 3D (arkady, monolity, odłamki), grading.
import { W, H, TAU, clamp, lerp, rgba, mixCol, mulberry32, noise1 } from "./core.js";
import { radialGlow, ellipseGlow } from "./draw.js";

// Miękki snop światła: kilka współosiowych trapezów o malejącej szerokości.
export function softShaft(ctx, x0, y0, x1, y1, w0, w1, color, a = 0.2, layers = 5) {
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  for (let k = 0; k < layers; k++) {
    const f = k / (layers - 1 || 1);
    const wk = (1 - f * 0.82);
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, rgba(color[0], color[1], color[2], (a / layers) * 2.4 * (1 - f * 0.4)));
    g.addColorStop(0.55, rgba(color[0], color[1], color[2], (a / layers) * 1.6 * (1 - f * 0.5)));
    g.addColorStop(1, rgba(color[0], color[1], color[2], 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x0 + nx * w0 * wk, y0 + ny * w0 * wk);
    ctx.lineTo(x0 - nx * w0 * wk, y0 - ny * w0 * wk);
    ctx.lineTo(x1 - nx * w1 * wk, y1 - ny * w1 * wk);
    ctx.lineTo(x1 + nx * w1 * wk, y1 + ny * w1 * wk);
    ctx.closePath();
    ctx.fill();
  }
}

// Klaster snopów z jednego źródła (np. przez szklany dach)
export function beamCluster(ctx, t, opt) {
  const { x = W / 2, y = -60, color = [190, 235, 255], n = 7, spread = W * 0.9, w = 60, len = H * 1.1, a = 0.16, sway = 40, seed = 1 } = opt;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0.5 : i / (n - 1);
    const ox = x + (u - 0.5) * spread + Math.sin(t * 0.25 + i * 1.7 + seed) * sway;
    const ang = (u - 0.5) * 0.55 + Math.sin(t * 0.18 + i) * 0.05;
    const ex = ox + Math.sin(ang) * len * 0.35;
    const ey = y + len;
    const ww = w * (0.55 + 0.7 * Math.sin(i * 2.1 + seed) ** 2);
    softShaft(ctx, ox, y, ex, ey, ww * 0.35, ww * 1.5, color, a * (0.6 + 0.5 * Math.sin(i * 1.3 + seed) ** 2));
  }
  ctx.restore();
}

// Bokeh: duże, rozmyte krążki światła na pierwszym planie
export function bokeh(ctx, t, count, seed, opt = {}) {
  const { color = [170, 220, 255], alpha = 0.06, size = 90, area = [W, H], drift = 18 } = opt;
  const r = mulberry32(seed);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < count; i++) {
    const bx = r(), by = r(), bz = r();
    const x = area[0] * bx + Math.sin(t * 0.2 + i) * drift * (0.4 + bz);
    const y = area[1] * by + Math.cos(t * 0.16 + i * 1.7) * drift * (0.4 + bz);
    const rad = size * (0.3 + bz * 1.2);
    const a = alpha * (0.3 + bz * 0.9) * (0.75 + 0.25 * Math.sin(t * 0.7 + i));
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, rgba(color[0], color[1], color[2], a * 0.55));
    g.addColorStop(0.55, rgba(color[0], color[1], color[2], a * 0.45));
    g.addColorStop(0.86, rgba(color[0], color[1], color[2], a * 0.18));
    g.addColorStop(1, rgba(color[0], color[1], color[2], 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// Mgła wolumetryczna: pasma miękkich elips z szumem
export function fogVolumes(ctx, t, opt = {}) {
  const { x = W / 2, y = H * 0.7, w = W * 1.2, h = H * 0.4, color = [40, 90, 130], alpha = 0.25, n = 14, seed = 3, speed = 0.06 } = opt;
  const r = mulberry32(seed);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    const u = r(), v = r(), sc = 0.4 + r() * 0.9;
    const px = x + (u - 0.5) * w + Math.sin(t * speed + i) * 40;
    const py = y + (v - 0.5) * h;
    ellipseGlow(ctx, px, py, w * 0.22 * sc, h * 0.35 * sc, color, alpha * (0.35 + v * 0.65));
  }
  ctx.restore();
}

// Chmury / nebula w tle
export function nebula(ctx, t, color, alpha = 0.5, seed = 5) {
  const r = mulberry32(seed);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 7; i++) {
    const px = W * (0.1 + r() * 0.8) + Math.sin(t * 0.03 + i) * 60;
    const py = H * (0.08 + r() * 0.5) + Math.cos(t * 0.025 + i * 2) * 40;
    ellipseGlow(ctx, px, py, 260 + r() * 460, 140 + r() * 260, color, alpha * (0.1 + r() * 0.16));
  }
  ctx.restore();
}

// ── geometria 3D ───────────────────────────────────────────────────────────
const FACES = [
  (c, w, h, d) => [[-w, -h, -d], [w, -h, -d], [w, h, -d], [-w, h, -d]],
  (c, w, h, d) => [[-w, -h, d], [w, -h, d], [w, h, d], [-w, h, d]],
  (c, w, h, d) => [[-w, -h, -d], [-w, -h, d], [-w, h, d], [-w, h, -d]],
  (c, w, h, d) => [[w, -h, -d], [w, -h, d], [w, h, d], [w, h, -d]],
  (c, w, h, d) => [[-w, h, -d], [w, h, -d], [w, h, d], [-w, h, d]],
];

// Prostopadłościan 3D z cieniowaniem i kontrą (monolit)
export function box3(ctx, cam, opt) {
  const { x = 0, y = 0, z = 0, w = 1, h = 2, d = 1, rot = 0, col = [14, 24, 38], rim = [140, 210, 255], rimA = 0.5, fog = 1, fogCol = [22, 44, 66], shine = 0 } = opt;
  const cr = Math.cos(rot), sr = Math.sin(rot);
  const tf = (p) => [x + p[0] * cr - p[2] * sr, y + p[1], z + p[0] * sr + p[2] * cr];
  const faces = FACES.map((f) => f(null, w, h, d).map(tf))
    .map((pts) => {
      const proj = pts.map((p) => cam.project(p));
      if (proj.some((q) => !q)) return null;
      const depth = pts.reduce((a, p) => a + cam.depth(p), 0) / pts.length;
      // normalna do wyznaczenia cieniowania
      return { proj, depth, pts };
    })
    .filter(Boolean);
  faces.sort((a, b) => b.depth - a.depth);
  for (const f of faces) {
    const shade = 0.45 + 0.55 * clamp((80 - f.depth) / 80);
    const c = mixCol(col, fogCol, clamp(1 - fog * shade, 0, 1));
    ctx.beginPath();
    ctx.moveTo(f.proj[0].x, f.proj[0].y);
    for (let i = 1; i < f.proj.length; i++) ctx.lineTo(f.proj[i].x, f.proj[i].y);
    ctx.closePath();
    ctx.fillStyle = rgba(c[0], c[1], c[2], 1);
    ctx.fill();
    if (rimA > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const p0 = f.proj[0], p1 = f.proj[1];
      const g = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
      g.addColorStop(0, rgba(rim[0], rim[1], rim[2], rimA * shade));
      g.addColorStop(1, rgba(rim[0], rim[1], rim[2], rimA * 0.15 * shade));
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
  }
  if (shine > 0) {
    const c0 = cam.project([x, y + h, z]);
    if (c0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ellipseGlow(ctx, c0.x, c0.y, w * c0.s * 1.4, w * c0.s * 0.4, rim, shine);
      ctx.restore();
    }
  }
}

// Arkada: filar + łuk (rysowana w rzucie perspektywicznym)
export function arch3(ctx, cam, opt) {
  const { x = 0, y = 0, z = 0, span = 6, height = 9, thick = 0.9, depth = 1.2, fog = 1, col = [16, 30, 36], rim = [190, 230, 235], rimA = 0.28 } = opt;
  const fogCol = [30, 58, 70];
  const dist = cam.depth([x, 0, z]);
  const near = clamp(1 - dist / 70);
  // filary
  for (const sx of [-1, 1]) {
    box3(ctx, cam, { x: x + sx * span, y, z, w: thick, h: height, d: depth, col, rim, rimA: rimA * near, fog, fogCol });
    const topY = y + height;
    const botY = y + height * 0.62;
    const cx = x + sx * span;
    // łuk jako seria krótkich odcinków
    ctx.save();
    ctx.beginPath();
    const N = 12;
    for (let i = 0; i <= N; i++) {
      const a = Math.PI * (i / N);
      const ax = cx + Math.cos(a) * span * 0.95 * -sx;
      const ay = botY + Math.sin(a) * height * 0.32;
      const p = cam.project([ax, ay, z]);
      if (!p) continue;
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = rgba(col[0] + 8, col[1] + 12, col[2] + 16, 0.95);
    const wpx = thick * (cam.project([x, 0, z]) || { s: 30 }).s;
    ctx.lineWidth = Math.max(2, wpx);
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.strokeStyle = rgba(rim[0], rim[1], rim[2], rimA * near * 0.8);
    ctx.lineWidth = Math.max(0.8, wpx * 0.14);
    ctx.stroke();
    ctx.restore();
    void topY;
  }
}

// Odłamek / fragment szkła w 3D
export function shard3(ctx, cam, opt) {
  const { x, y, z, size = 1, rot = 0, tilt = 0, spin = 0, col = [150, 205, 235], alpha = 0.5, glow = 0.4 } = opt;
  const pts = [];
  const n = 4;
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU;
    const r = size * (i % 2 === 0 ? 1 : 0.55);
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r * (0.6 + tilt), z + Math.sin(a + spin) * 0.1]);
  }
  const proj = pts.map((p) => cam.project(p));
  if (proj.some((p) => !p)) return;
  ctx.beginPath();
  ctx.moveTo(proj[0].x, proj[0].y);
  for (let i = 1; i < proj.length; i++) ctx.lineTo(proj[i].x, proj[i].y);
  ctx.closePath();
  const g = ctx.createLinearGradient(proj[0].x, proj[0].y, proj[2].x, proj[2].y);
  g.addColorStop(0, rgba(col[0], col[1], col[2], alpha));
  g.addColorStop(1, rgba(col[0] * 0.4, col[1] * 0.6, col[2] * 0.8, alpha * 0.25));
  ctx.fillStyle = g;
  ctx.fill();
  if (glow > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = rgba(col[0], col[1], col[2], alpha * glow * 1.6);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
}

// Siatka horyzontalna w 3D (plaszczyzna y) — delikatna
export function gridFloor(ctx, cam, opt = {}) {
  const { y = 0, color = [120, 190, 235], alpha = 0.12, step = 3, range = 60, z0 = 0, fade = 0.9 } = opt;
  const cx = Math.round(cam.x / step) * step;
  const cz = Math.round(cam.z / step) * step;
  ctx.save();
  ctx.lineWidth = 1;
  for (let i = -14; i <= 14; i++) {
    const x = cx + i * step;
    const a = cam.project([x, y, cz + 0.4]);
    const b = cam.project([x, y, cz + range]);
    if (!a || !b) continue;
    const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    const d = clamp(1 - Math.abs(i) / 16) * alpha * fade;
    g.addColorStop(0, rgba(color[0], color[1], color[2], d));
    g.addColorStop(1, rgba(color[0], color[1], color[2], 0));
    ctx.strokeStyle = g;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  for (let j = 0; j < 22; j++) {
    const zz = cz + Math.pow(j / 22, 2.1) * range;
    const a = cam.project([cx - 14 * step, y, zz]);
    const b = cam.project([cx + 14 * step, y, zz]);
    if (!a || !b) continue;
    ctx.strokeStyle = rgba(color[0], color[1], color[2], alpha * 0.8 * (1 - j / 22));
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  ctx.restore();
  void z0;
}

// Grading: dwukolorowy overlay (cienie/highlighty) + lekki "halation"
export function grade(ctx, t, mood = "cool", strength = 1) {
  const pal = {
    cool: [[6, 24, 52, 0.20], [96, 168, 226, 0.08]],
    cathedra: [[8, 30, 34, 0.20], [176, 226, 214, 0.09]],
    warm: [[40, 16, 10, 0.18], [255, 176, 116, 0.12]],
    white: [[10, 20, 30, 0.16], [220, 240, 255, 0.14]],
    dark: [[0, 0, 0, 0.26], [70, 110, 160, 0.05]],
  }[mood] || [[0, 0, 0, 0.2], [0, 0, 0, 0]];
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = rgba(pal[0][0], pal[0][1], pal[0][2], pal[0][3] * strength);
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "lighter";
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, rgba(pal[1][0], pal[1][1], pal[1][2], pal[1][3] * strength));
  g.addColorStop(0.6, rgba(pal[1][0], pal[1][1], pal[1][2], 0));
  g.addColorStop(1, rgba(pal[1][0], pal[1][1], pal[1][2], pal[1][3] * 0.6 * strength));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  void t;
}

// Smugi prędkości (radialne) — do szybkich jazd kamery
export function speedLines(ctx, t, seed, opt = {}) {
  const { cx = W / 2, cy = H / 2, count = 90, alpha = 0.25, color = [200, 235, 255], power = 1 } = opt;
  const r = mulberry32(seed);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < count; i++) {
    const a = r() * TAU;
    const d0 = 0.25 + r() * 0.7;
    const len = (0.06 + r() * 0.3) * power;
    const speed = 0.35 + r() * 1.2;
    const ph = ((t * speed + r()) % 1);
    const rr = (d0 + ph * 0.5) * W * 0.8;
    const x0 = cx + Math.cos(a) * rr, y0 = cy + Math.sin(a) * rr;
    const x1 = cx + Math.cos(a) * (rr + len * W * 0.5), y1 = cy + Math.sin(a) * (rr + len * W * 0.5);
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    const al = alpha * (1 - ph) * (0.4 + r() * 0.6);
    g.addColorStop(0, rgba(color[0], color[1], color[2], 0));
    g.addColorStop(0.5, rgba(color[0], color[1], color[2], al));
    g.addColorStop(1, rgba(color[0], color[1], color[2], 0));
    ctx.strokeStyle = g;
    ctx.lineWidth = 1 + r() * 1.6;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  ctx.restore();
}

// Delikatne ziarno (dithering ciemnych partii) — próbkowane z szumu
export function grainOverlay(ctx, t, alpha = 0.05) {
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  const n = 700;
  const r = mulberry32(Math.floor(t * 30) * 7717 + 13);
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * H, s = 1 + r() * 2;
    ctx.fillStyle = rgba(255, 255, 255, alpha * r());
    ctx.fillRect(x, y, s, s);
  }
  ctx.restore();
}

export { radialGlow, ellipseGlow, noise1 };
