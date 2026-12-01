// core.js — matematyka, easings, szum, kamera 3D->2D, kolory.
// Wszystko deterministyczne: każda klatka jest czystą funkcją czasu.

export const W = 1920, H = 1080, FPS = 30;

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const inv = (a, b, v) => clamp((v - a) / (b - a || 1e-9));
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const smoother = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const mix = lerp;

// easings (rodzina expo/cubic wg transition-craft: przychodzimy szybko, siadamy wolno)
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t) => Math.pow(clamp(t), 3);
export const easeInOutCubic = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeOutExpo = (t) => { t = clamp(t); return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); };
export const easeOutQuint = (t) => 1 - Math.pow(1 - clamp(t), 5);
export const easeInOutQuint = (t) => { t = clamp(t); return t < 0.5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2; };
export const easeOutBack = (t, s = 1.70158) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };

// impuls perkusyjny: wykładniczy zanik od zdarzenia (używa się do pulsu basu)
export function pulseDecay(t, times, decay = 8, from = 0, to = 1e9) {
  // najbliższe zdarzenie z przeszłości w oknie
  let best = 0;
  for (let i = times.length - 1; i >= 0; i--) {
    const dt = t - times[i];
    if (dt < 0) continue;
    if (dt > 1.1) break;
    const v = Math.exp(-decay * dt);
    if (v > best) best = v;
  }
  return best * clamp(from, 0, 1) * clamp(to, 0, 1);
}

// ----- RNG i szum ------------------------------------------------------------
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const rnd = (seed) => mulberry32(seed);

// deterministyczny szum 1D (wartościowy, wygładzony) — dryf kamery, oddychanie
export function noise1(x, seed = 0) {
  const i = Math.floor(x), f = x - i;
  const h = (n) => { let a = (n * 374761393 + seed * 668265263) | 0; a = (a ^ (a >> 13)) * 1274126177; return ((a ^ (a >> 16)) >>> 0) / 4294967296; };
  const u = f * f * (3 - 2 * f);
  return lerp(h(i), h(i + 1), u) * 2 - 1;
}
export function fbm(x, seed = 0, oct = 3) {
  let v = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { v += a * noise1(x * f, seed + i * 31); a *= 0.5; f *= 2.03; }
  return v;
}

// ----- Kolory -----------------------------------------------------------------
export function rgba(r, g, b, a = 1) { return `rgba(${r | 0},${g | 0},${b | 0},${a})`; }
export function hsl(h, s, l, a = 1) { return `hsla(${h},${s}%,${l}%,${a})`; }
export function mixCol(c1, c2, t) {
  return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
}

// ----- Kamera ------------------------------------------------------------------
// Układ: x w prawo, y w górę, z w głąb. Kamera patrzy w +z.
export class Camera {
  constructor(o = {}) {
    this.x = o.x || 0; this.y = o.y || 0; this.z = o.z || 0;
    this.yaw = o.yaw || 0; this.pitch = o.pitch || 0; this.roll = o.roll || 0;
    this.fov = o.fov || 50;      // pionowe pole widzenia w stopniach
    this.shakeX = 0; this.shakeY = 0; this.shakeRoll = 0;
    this.near = 0.06;
  }
  get focal() { return (H / 2) / Math.tan((this.fov * Math.PI) / 180 / 2); }
  // transformacja świata do przestrzeni kamery
  toCam(p) {
    const dx = p[0] - this.x, dy = p[1] - this.y, dz = p[2] - this.z;
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    const x1 = dx * cy - dz * sy;
    const z1 = dx * sy + dz * cy;
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const y1 = dy * cp - z1 * sp;
    const z2 = dy * sp + z1 * cp;
    return [x1, y1, z2];
  }
  // rzut: zwraca null gdy za kamerą
  project(p) {
    const c = this.toCam(p);
    if (c[2] < this.near) return null;
    const f = this.focal;
    const sx = W / 2 + (f * c[0]) / c[2] + this.shakeX;
    const sy = H / 2 - (f * c[1]) / c[2] + this.shakeY;
    const cr = Math.cos(this.roll), sr = Math.sin(this.roll);
    const ex = sx - W / 2, ey = sy - H / 2;
    return {
      x: W / 2 + ex * cr - ey * sr,
      y: H / 2 + ex * sr + ey * cr,
      z: c[2],
      s: f / c[2],           // skala: piksele na jednostkę świata w tej odległości
    };
  }
  depth(p) { return this.toCam(p)[2]; }
}

// ustawienie kamery na cel (yaw/pitch z wektora do celu)
export function lookAt(cam, target) {
  const dx = target[0] - cam.x, dy = target[1] - cam.y, dz = target[2] - cam.z;
  cam.yaw = Math.atan2(dx, dz);
  cam.pitch = Math.atan2(dy, Math.hypot(dx, dz));
  return cam;
}

// interpolacja torów kamery w czasie; klucze wg [t, ...]; wygładzone
export function track(t, keys, ease = easeInOutCubic) {
  if (!keys.length) return 0;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const u = ease((t - t0) / (t1 - t0 || 1e-9));
      return lerp(v0, v1, u);
    }
  }
  return keys[keys.length - 1][1];
}

// interpolacja pozycji 3D kamer (x,y,z,yaw,pitch,fov) wg kluczy
export function camAt(t, keys, ease = easeInOutCubic) {
  const props = ["x", "y", "z", "yaw", "pitch", "roll", "fov"];
  const o = {};
  for (let i = 0; i < props.length; i++) {
    const p = props[i];
    const ks = keys.map((k) => [k[0], k[1][p] !== undefined ? k[1][p] : defaultCam(p)]);
    o[p] = track(t, ks, ease);
  }
  return new Camera(o);
}
function defaultCam(p) {
  return p === "fov" ? 50 : 0;
}

// wstrząs kamery wg formuły z transition-craft: A·sin(2πft)/e^(decay·t)
export function shake(amp, freq, t, decay = 5, phase = 0) {
  const e = Math.exp(-decay * t);
  return amp * Math.sin(2 * Math.PI * freq * t + phase) * e;
}

export const TAU = Math.PI * 2;
export const rad = (d) => (d * Math.PI) / 180;
