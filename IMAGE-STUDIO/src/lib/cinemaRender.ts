/**
 * Frame rendering. Everything the studio shows or exports is drawn here from
 * the ONE source photograph: no generated pixels, no placeholder imagery.
 */
import { clamp, rng, visibleRect, type CameraState, type Rect } from './cinema';

export interface FrameDrawArgs {
  img: CanvasImageSource;
  imageW: number;
  imageH: number;
  cam: CameraState;
  frameRatio: number;
  width: number;
  height: number;
  effects?: string[];
  /** 0..1 strength for the optional effects */
  fxStrength?: number;
  grainSeed?: number;
  /** draw a thin cinematic frame + vignette */
  chrome?: boolean;
}

/** Source rectangle (in source pixels) that fills a `frameRatio` frame at `cam`. */
export function sourceRectFor(cam: CameraState, imageW: number, imageH: number, frameRatio: number): Rect {
  const r = visibleRect(cam, imageW / imageH, frameRatio);
  return { x: r.x * imageW, y: r.y * imageH, w: r.w * imageW, h: r.h * imageH };
}

type Ctx = CanvasRenderingContext2D;

const withCtx = (ctx: Ctx, fn: () => void) => {
  ctx.save();
  try { fn(); } finally { ctx.restore(); }
};

/**
 * Draws the photograph through the camera, then the optional looks on top.
 * Everything is a real canvas operation, so previews, thumbnails and PNG exports
 * are the same pixels at different sizes.
 */
export function paintFrame(ctx: CanvasRenderingContext2D, a: FrameDrawArgs): void {
  const { width: W, height: H } = a;
  const fx = new Set(a.effects ?? []);
  const k = clamp(a.fxStrength ?? 0.5, 0, 1);

  paintBase(ctx, a);

  if (fx.has('day-to-night')) {
    withCtx(ctx, () => {
      ctx.globalCompositeOperation = 'source-atop';
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgba(12, 20, 54, ${0.62 * k + 0.12})`);
      g.addColorStop(0.55, `rgba(26, 32, 74, ${0.5 * k + 0.1})`);
      g.addColorStop(1, `rgba(6, 10, 24, ${0.66 * k + 0.14})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      const warm = ctx.createRadialGradient(W * 0.5, H * 0.55, 0, W * 0.5, H * 0.55, Math.max(W, H) * 0.8);
      warm.addColorStop(0, `rgba(255, 176, 92, ${0.1 * k})`);
      warm.addColorStop(1, 'rgba(255, 176, 92, 0)');
      ctx.fillStyle = warm;
      ctx.fillRect(0, 0, W, H);
    });
  }

  if (fx.has('cinematic-light')) {
    withCtx(ctx, () => {
      ctx.globalCompositeOperation = 'soft-light';
      const g = ctx.createLinearGradient(W * 0.05, 0, W * 0.95, H);
      g.addColorStop(0, `rgba(255, 214, 154, ${0.34 * k})`);
      g.addColorStop(0.5, 'rgba(255,255,255,0)');
      g.addColorStop(1, `rgba(70, 116, 190, ${0.3 * k})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    });
  }

  if (fx.has('atmospheric-haze')) {
    withCtx(ctx, () => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgba(214, 228, 246, ${0.30 * k})`);
      g.addColorStop(0.45, `rgba(214, 228, 246, ${0.10 * k})`);
      g.addColorStop(1, 'rgba(214, 228, 246, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    });
  }

  if (fx.has('depth-of-field') || fx.has('focus-pull')) {
    // credible falloff: softened corners, the centre of the frame stays sharp
    withCtx(ctx, () => {
      const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.18, W / 2, H / 2, Math.max(W, H) * 0.72);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, `rgba(0,0,0,${0.55 * k})`);
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    });
  }

  if (fx.has('rain')) {
    const r = rng(a.grainSeed ?? 7);
    withCtx(ctx, () => {
      ctx.strokeStyle = `rgba(206, 226, 255, ${0.32 + 0.2 * k})`;
      ctx.lineWidth = Math.max(1, W / 900);
      const drops = Math.round(120 + 260 * k);
      ctx.beginPath();
      for (let i = 0; i < drops; i++) {
        const x = r() * W;
        const y = r() * H;
        const len = H * (0.012 + r() * 0.03);
        ctx.moveTo(x, y);
        ctx.lineTo(x - len * 0.18, y + len);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(190, 214, 240, 0.1)';
      ctx.fillRect(0, 0, W, H);
    });
  }

  if (fx.has('film-grain')) {
    const r = rng(a.grainSeed ?? 11);
    withCtx(ctx, () => {
      ctx.globalCompositeOperation = 'overlay';
      const dots = Math.round((W * H) / 2600);
      ctx.fillStyle = `rgba(255,255,255,${0.05 + 0.06 * k})`;
      for (let i = 0; i < dots; i++) ctx.fillRect(r() * W, r() * H, 1, 1);
      ctx.fillStyle = `rgba(0,0,0,${0.04 + 0.05 * k})`;
      for (let i = 0; i < dots; i++) ctx.fillRect(r() * W, r() * H, 1, 1);
    });
  }

  if (fx.has('motion-blur')) {
    withCtx(ctx, () => {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.05 * k;
      ctx.drawImage(ctx.canvas, -W * 0.004, 0);
      ctx.drawImage(ctx.canvas, W * 0.004, 0);
    });
  }

  if (a.chrome !== false) drawChrome(ctx, W, H);
}

function paintBase(ctx: CanvasRenderingContext2D, a: FrameDrawArgs): void {
  const { img, imageW, imageH, cam, frameRatio, width, height } = a;
  const src = sourceRectFor(cam, imageW, imageH, frameRatio);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, src.x, src.y, src.w, src.h, 0, 0, width, height);
  ctx.restore();
}

/** Thin frame line + soft vignette, so a still read like a film frame. */
function drawChrome(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.save();
  const v = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.42, width / 2, height / 2, Math.max(width, height) * 0.78);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

/** Draws the region of the photo visible at `cam` into an HTML canvas (thumbnails). */
export function renderCameraToCanvas(
  img: CanvasImageSource, imageW: number, imageH: number, cam: CameraState,
  frameRatio: number, width: number, height: number, effects?: string[],
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext('2d');
  if (ctx) paintFrame(ctx, { img, imageW, imageH, cam, frameRatio, width: canvas.width, height: canvas.height, effects: effects ?? [], chrome: false });
  return canvas;
}

/**
 * Lays the photograph out as three depth planes and redraws it with the given
 * camera, so a still becomes a parallax frame. `maskEnabled` uses the user's
 * foreground polygon; otherwise the bottom band of the photo is taken as the
 * nearest plane (the plaza in an aerial shot).
 */
export interface ParallaxLayer { canvas: HTMLCanvasElement; depth: number; alpha: number }

export function buildParallaxLayers(
  img: CanvasImageSource, imageW: number, imageH: number,
  polygon: Array<{ x: number; y: number }> | null,
  maxEdge = 1600,
): ParallaxLayer[] {
  const scale = Math.min(1, maxEdge / Math.max(imageW, imageH));
  const w = Math.max(1, Math.round(imageW * scale));
  const h = Math.max(1, Math.round(imageH * scale));
  const base = document.createElement('canvas');
  base.width = w; base.height = h;
  const bctx = base.getContext('2d');
  if (!bctx) return [];
  bctx.drawImage(img, 0, 0, w, h);

  const poly = polygon && polygon.length >= 3 ? polygon : null;

  const makeLayer = (include: (x: number, y: number) => boolean): HTMLCanvasElement => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const cx = c.getContext('2d');
    if (!cx) return c;
    if (!poly) {
      // no mask: keep the full photo, mask handled by the coarse bands below
      cx.drawImage(base, 0, 0);
      return c;
    }
    cx.save();
    cx.beginPath();
    cx.moveTo(poly[0].x * w, poly[0].y * h);
    for (let i = 1; i < poly.length; i++) cx.lineTo(poly[i].x * w, poly[i].y * h);
    cx.closePath();
    cx.clip();
    if (include(0, 0)) cx.drawImage(base, 0, 0);
    cx.restore();
    return c;
  };

  if (poly) {
    const fg = makeLayer(() => true);
    const bg = document.createElement('canvas');
    bg.width = w; bg.height = h;
    const bx = bg.getContext('2d');
    if (bx) {
      bx.drawImage(base, 0, 0);
      // punch the foreground polygon out so the layers do not double-draw
      bx.save();
      bx.globalCompositeOperation = 'destination-out';
      bx.beginPath();
      bx.moveTo(poly[0].x * w, poly[0].y * h);
      for (let i = 1; i < poly.length; i++) bx.lineTo(poly[i].x * w, poly[i].y * h);
      bx.closePath();
      bx.fill();
      bx.restore();
    }
    return [
      { canvas: bg, depth: 1, alpha: 1 },
      { canvas: fg, depth: 1.16, alpha: 1 },
    ];
  }

  // fallback: photo as background + the lower band re-drawn in front
  const bandTop = 0.72;
  const fg = document.createElement('canvas');
  fg.width = w; fg.height = h;
  const fx = fg.getContext('2d');
  if (fx) {
    fx.drawImage(base, 0, h * bandTop, w, h * (1 - bandTop), 0, h * bandTop, w, h * (1 - bandTop));
    // feather the seam
    fx.globalCompositeOperation = 'destination-in';
    const g = fx.createLinearGradient(0, h * (bandTop - 0.04), 0, h * bandTop + h * 0.02);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,1)');
    fx.fillStyle = g;
    fx.fillRect(0, 0, w, h);
  }
  return [
    { canvas: base, depth: 1, alpha: 1 },
    { canvas: fg, depth: 1.22, alpha: 1 },
  ];
}

/** Parallax paint: each layer gets its own camera scale/offset. */
export function paintParallaxFrame(
  ctx: CanvasRenderingContext2D, layers: ParallaxLayer[], cam: CameraState,
  imageRatio: number, frameRatio: number, width: number, height: number,
): void {
  const rect = visibleRect(cam, imageRatio, frameRatio);
  for (const layer of layers) {
    const lw = layer.canvas.width;
    const lh = layer.canvas.height;
    // depth > 1 means "closer": it magnifies slightly more and travels further
    const d = layer.depth;
    const cx = 0.5 + (rect.x + rect.w / 2 - 0.5) * (1 + (d - 1) * 1.9);
    const cy = 0.5 + (rect.y + rect.h / 2 - 0.5) * (1 + (d - 1) * 1.2);
    const zoom = (1 / rect.w) * (1 + (d - 1) * 0.5);
    const sw = lw / zoom;
    const sh = sw / frameRatio;
    const sx = clamp(cx * lw - sw / 2, 0, Math.max(0, lw - sw));
    const sy = clamp(cy * lh - sh / 2, 0, Math.max(0, lh - sh));
    ctx.save();
    ctx.globalAlpha = layer.alpha;
    ctx.drawImage(layer.canvas, sx, sy, sw, Math.min(sh, lh - sy), 0, 0, width, height);
    ctx.restore();
  }
}



/**
 * Finds the most detailed point inside the selected building by reading the
 * photograph itself (edge energy), so extreme-detail crops land on stonework
 * instead of sky. Pure measurement of the source pixels — nothing invented.
 */
export function pickDetailPoint(
  img: CanvasImageSource, imageW: number, imageH: number,
  subject: { x: number; y: number; w: number; h: number },
  /** size of the tightest crop this point has to fill, normalised to the photo */
  crop?: { w: number; h: number },
): { x: number; y: number } {
  const W = 220;
  const H = Math.max(40, Math.round((W * imageH) / Math.max(1, imageW)));
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { x: subject.x + subject.w / 2, y: subject.y + subject.h * 0.4 };
  ctx.drawImage(img, 0, 0, W, H);
  let data: Uint8ClampedArray;
  try {
    data = ctx.getImageData(0, 0, W, H).data;
  } catch {
    return { x: subject.x + subject.w / 2, y: subject.y + subject.h * 0.4 };
  }
  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    lum[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  }
  const margin = 0.16;
  const x0 = Math.round((subject.x + subject.w * margin) * W);
  const x1 = Math.round((subject.x + subject.w * (1 - margin)) * W);
  const y0 = Math.round((subject.y + subject.h * margin) * H);
  const y1 = Math.round((subject.y + subject.h * (1 - margin)) * H);
  // measure detail inside a window the size of the final crop, so the point
  // lands where a tight frame would be full of architecture rather than sky
  const r = clamp(Math.round(((crop?.w ?? subject.w * 0.14) * W) / 2), 2, 16);
  let best = { x: subject.x + subject.w / 2, y: subject.y + subject.h * 0.4, score: -1 };
  for (let y = Math.max(1, y0); y < Math.min(H - 1, y1); y += 2) {
    for (let x = Math.max(1, x0); x < Math.min(W - 1, x1); x += 2) {
      let energy = 0;
      for (let dy = -r; dy <= r; dy += 2) {
        for (let dx = -r; dx <= r; dx += 2) {
          const px = x + dx;
          const py = y + dy;
          if (px < 1 || py < 1 || px >= W - 1 || py >= H - 1) continue;
          const i = py * W + px;
          const gx = Math.abs(lum[i + 1] - lum[i - 1]);
          const gy = Math.abs(lum[i + W] - lum[i - W]);
          energy += gx + gy;
        }
      }
      // a flat sky patch can still score on noise: smooth pale areas (high
      // luminance, low local variance) are discounted so the crop lands on stone
      let local = 0;
      let localN = 0;
      let localSq = 0;
      for (let dy = -r; dy <= r; dy += 2) {
        for (let dx = -r; dx <= r; dx += 2) {
          const px = x + dx;
          const py = y + dy;
          if (px < 0 || py < 0 || px >= W || py >= H) continue;
          const v = lum[py * W + px];
          local += v;
          localSq += v * v;
          localN++;
        }
      }
      const mean = localN ? local / localN : 0;
      const variance = localN ? Math.max(0, localSq / localN - mean * mean) : 0;
      const paleness = mean / 255;
      const skyPenalty = paleness > 0.68 && variance < 110 ? 0.05 : 1;
      const centreBias = 1 - 0.25 * (Math.abs(x / W - (subject.x + subject.w / 2)) / Math.max(0.01, subject.w / 2));
      const score = energy * centreBias * skyPenalty;
      if (score > best.score) best = { x: x / W, y: y / H, score };
    }
  }
  return { x: clamp(best.x, 0, 1), y: clamp(best.y, 0, 1) };
}
