// draw.js — biblioteka prymitywów rysowania: światło wolumetryczne, mgła,
// cząstki, gwiazdy, podłoga, smugi odbić, tekst kinowy.
import { W, H, clamp, lerp, rgba, TAU, noise1, mulberry32, smooth } from "./core.js";

export function radialGlow(ctx, x, y, r, color, a = 1, core = 0) {
  if (r <= 0.5 || a <= 0.003) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  const [c, alpha] = color;
  g.addColorStop(0, rgba(c[0], c[1], c[2], alpha * a));
  g.addColorStop(core || 0.35, rgba(c[0], c[1], c[2], alpha * a * 0.35));
  g.addColorStop(1, rgba(c[0], c[1], c[2], 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

export function ellipseGlow(ctx, x, y, rx, ry, color, a = 1) {
  if (rx <= 0.5 || ry <= 0.5 || a <= 0.003) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  const [c, alpha] = color;
  g.addColorStop(0, rgba(c[0], c[1], c[2], alpha * a));
  g.addColorStop(0.45, rgba(c[0], c[1], c[2], alpha * a * 0.42));
  g.addColorStop(1, rgba(c[0], c[1], c[2], 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// pionowy słup światła (ang. god ray / shaft) między dwoma punktami
export function lightShaft(ctx, x0, y0, x1, y1, w0, w1, color, aTop, aBot) {
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  const [c] = [color];
  g.addColorStop(0, rgba(c[0], c[1], c[2], aTop));
  g.addColorStop(1, rgba(c[0], c[1], c[2], aBot));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x0 + nx * w0, y0 + ny * w0);
  ctx.lineTo(x0 - nx * w0, y0 - ny * w0);
  ctx.lineTo(x1 - nx * w1, y1 - ny * w1);
  ctx.lineTo(x1 + nx * w1, y1 + ny * w1);
  ctx.closePath();
  ctx.fill();
}

// miękka chmura mgły
export function fogBank(ctx, x, y, rx, ry, color, a) {
  ellipseGlow(ctx, x, y, rx, ry, color, a);
}

// gwiazdy: deterministyczne pole z migotaniem
export function makeStars(n, seed, spread = 1) {
  const r = mulberry32(seed);
  const s = [];
  for (let i = 0; i < n; i++) {
    s.push({
      x: (r() * 2 - 1) * spread,
      y: (r() * 2 - 1) * spread,
      z: 0.4 + r() * 0.95,
      b: 0.15 + Math.pow(r(), 2.2) * 0.95,
      tw: r() * TAU,
      sp: 0.6 + r() * 2.4,
    });
  }
  return s;
}

export function drawStars(ctx, stars, t, { x = W / 2, y = H * 0.45, scale = W, alpha = 1, color = [200, 226, 255], blurFar = 0.25 } = {}) {
  for (const st of stars) {
    const px = x + st.x * scale * (0.5 + st.z * 0.5);
    const py = y + st.y * scale * 0.5 * (0.5 + st.z * 0.5) * 0.9;
    if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;
    const tw = 0.62 + 0.38 * Math.sin(t * st.sp + st.tw);
    const a = st.b * alpha * tw * lerp(blurFar, 1, st.z);
    const r = lerp(0.5, 1.9, st.z);
    ctx.fillStyle = rgba(color[0], color[1], color[2], a);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, TAU);
    ctx.fill();
  }
}

// pyłki w przestrzeni: pozycja analityczna (bez stanu)
export function dust(ctx, t, count, seed, opt = {}) {
  const { cx = W / 2, cy = H / 2, rx = W, ry = H, size = 2.2, alpha = 0.5, color = [190, 225, 255], rise = 12, drift = 20, depthAlpha = true } = opt;
  const r = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const bx = r(), by = r(), bz = r(), ph = r() * TAU, sp = 0.4 + r() * 1.6;
    const px = cx + (bx * 2 - 1) * rx * 0.5 + Math.sin(t * 0.25 * sp + ph) * drift * (0.4 + bz);
    let py = cy + (by * 2 - 1) * ry * 0.5 - ((t * rise * (0.4 + bz) + by * 90) % (ry * 1.2)) + ry * 0.1;
    const a = alpha * (0.25 + bz * 0.75) * (0.55 + 0.45 * Math.sin(t * sp * 1.7 + ph));
    const s = size * (0.4 + bz * 1.5);
    if (depthAlpha && s < 0.9) continue;
    ctx.fillStyle = rgba(color[0], color[1], color[2], a);
    ctx.beginPath();
    ctx.arc(px, py, s, 0, TAU);
    ctx.fill();
  }
}

// podłoga / płaszczyzna z horyzontem i siatką perspektywiczną
export function groundPlane(ctx, cam, opts = {}) {
  const {
    y = 0, color = [6, 10, 18], fogColor = [16, 30, 48], gridColor = [90, 150, 200],
    gridAlpha = 0.1, gridStep = 4, gridRange = 60, fade = 26, horizonGlow = 0,
    reflection = null, gridLineWidth = 1,
  } = opts;
  const horizon = cam.project([cam.x, y, cam.z + 1000]);
  const hy = horizon ? horizon.y : H / 2;
  if (hy > H + 10) return;
  const g = ctx.createLinearGradient(0, Math.max(-10, Math.min(hy, H)), 0, H);
  g.addColorStop(0, rgba(fogColor[0], fogColor[1], fogColor[2], 0.92));
  g.addColorStop(0.35, rgba(color[0], color[1], color[2], 0.96));
  g.addColorStop(1, rgba(color[0] * 0.75, color[1] * 0.8, color[2] * 0.9, 1));
  ctx.fillStyle = g;
  ctx.fillRect(0, Math.max(-10, hy), W, H - Math.max(-10, hy));

  if (horizonGlow > 0) {
    const gg = ctx.createLinearGradient(0, hy - 90, 0, hy + 40);
    gg.addColorStop(0, rgba(fogColor[0], fogColor[1], fogColor[2], 0));
    gg.addColorStop(0.7, rgba(140, 200, 255, horizonGlow * 0.55));
    gg.addColorStop(1, rgba(140, 200, 255, 0));
    ctx.fillStyle = gg;
    ctx.fillRect(0, hy - 90, W, 130);
  }

  if (gridAlpha > 0) {
    const nx = 26, nz = 34;
    ctx.strokeStyle = rgba(gridColor[0], gridColor[1], gridColor[2], gridAlpha);
    ctx.lineWidth = gridLineWidth;
    for (let i = -nx; i <= nx; i++) {
      const x = cam.x + i * gridStep;
      const p0 = cam.project([x, y, cam.z + 0.5]);
      const p1 = cam.project([x, y, cam.z + gridRange]);
      const p2 = cam.project([x, y, cam.z + fade]);
      if (!p0 || !p2) continue;
      const gg = ctx.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
      gg.addColorStop(0, rgba(gridColor[0], gridColor[1], gridColor[2], gridAlpha));
      gg.addColorStop(1, rgba(gridColor[0], gridColor[1], gridColor[2], 0));
      ctx.strokeStyle = gg;
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1 ? p1.x : p2.x, p1 ? p1.y : p2.y); ctx.stroke();
    }
    for (let j = 1; j <= nz; j++) {
      const z = cam.z + Math.pow(j / nz, 2.2) * gridRange;
      const pl = cam.project([cam.x - nx * gridStep, y, z]);
      const pr = cam.project([cam.x + nx * gridStep, y, z]);
      if (!pl || !pr) continue;
      const a = gridAlpha * (1 - j / nz) * 1.2;
      ctx.strokeStyle = rgba(gridColor[0], gridColor[1], gridColor[2], a);
      ctx.beginPath(); ctx.moveTo(pl.x, pl.y); ctx.lineTo(pr.x, pr.y); ctx.stroke();
    }
    void reflection;
  }
}

// smuga odbicia światła na mokrej/zwierciadlanej podłodze
export function reflectionStreak(ctx, x, yFloor, widthPx, heightPx, color, a = 0.5) {
  const g = ctx.createLinearGradient(x, yFloor, x, yFloor + heightPx);
  g.addColorStop(0, rgba(color[0], color[1], color[2], a));
  g.addColorStop(0.35, rgba(color[0], color[1], color[2], a * 0.45));
  g.addColorStop(1, rgba(color[0], color[1], color[2], 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - widthPx / 2, yFloor);
  ctx.lineTo(x + widthPx / 2, yFloor);
  ctx.lineTo(x + widthPx * 0.12, yFloor + heightPx);
  ctx.lineTo(x - widthPx * 0.12, yFloor + heightPx);
  ctx.closePath();
  ctx.fill();
}

// pierścień fali (ripple) — do uderzeń basu na wodzie
export function ripple(ctx, x, y, rx, ry, color, a, lw = 2) {
  ctx.strokeStyle = rgba(color[0], color[1], color[2], a);
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  ctx.stroke();
}

// wielokąt wypukły obrócony w 3D wokół osi Y + rzut
export function quad3(ctx, cam, pts, fill, stroke, lw = 1) {
  const proj = pts.map((p) => cam.project(p));
  if (proj.some((p) => !p)) return null;
  ctx.beginPath();
  ctx.moveTo(proj[0].x, proj[0].y);
  for (let i = 1; i < proj.length; i++) ctx.lineTo(proj[i].x, proj[i].y);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  return proj;
}

// odcinek 3D o zadanej grubości (ekranowej, skorygowanej perspektywą)
export function line3(ctx, cam, a, b, color, width = 2, glow = 0) {
  const pa = cam.project(a), pb = cam.project(b);
  if (!pa || !pb) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.4, (width * (pa.s + pb.s)) / 2);
  ctx.lineCap = "round";
  if (glow > 0) { ctx.shadowBlur = 0; }
  ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
}

// kinowy napis z rozstrzeleniem
export function spacedText(ctx, text, x, y, font, spacing, color, align = "center", maxWidth = 1e9) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  const k = total > maxWidth ? maxWidth / total : 1;
  let cx = align === "center" ? x - (total * k) / 2 : align === "right" ? x - total * k : x;
  for (let i = 0; i < chars.length; i++) {
    ctx.save();
    ctx.translate(cx + (widths[i] * k) / 2, y);
    ctx.scale(k, k);
    ctx.fillText(chars[i], -widths[i] / 2, 0);
    ctx.restore();
    cx += (widths[i] + spacing) * k;
  }
  return total * k;
}

// gradient liniowy w pionie z listy [stop, r,g,b,a]
export function vgrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const s of stops) g.addColorStop(s[0], rgba(s[1], s[2], s[3], s[4]));
  return g;
}

// poświata ekranowa (bloom w canvasie: mały bufor + rozmycie + sklejenie)
export function bloomPass(ctx, src, opts = {}) {
  const { amount = 0.55, size = 5, threshold = 0 } = opts;
  const { createCanvas } = opts.factory;
  const w = Math.round(W / size), h = Math.round(H / size);
  if (!bloomPass._c || bloomPass._c.width !== w) {
    bloomPass._c = createCanvas(w, h);
    bloomPass._d = createCanvas(w, h);
  }
  const c = bloomPass._c, d = bloomPass._d;
  const cx = c.getContext("2d"), dx = d.getContext("2d");
  cx.clearRect(0, 0, w, h);
  cx.filter = "none";
  cx.drawImage(src, 0, 0, w, h);
  dx.clearRect(0, 0, w, h);
  dx.filter = `blur(${Math.max(1, size * 0.7)}px)`;
  dx.drawImage(c, 0, 0);
  dx.filter = "none";
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = amount;
  ctx.drawImage(d, 0, 0, W, H);
  ctx.restore();
  void threshold;
}

export { smooth, noise1 };
