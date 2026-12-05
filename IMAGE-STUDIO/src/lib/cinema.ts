/**
 * Cinematic camera geometry — pure maths, no DOM.
 *
 * Coordinates are normalised: x spans the image width [0..1], y the image
 * height [0..1]. A camera has a centre and a `zoom`, where zoom = 1 shows the
 * largest frame of the chosen aspect that still fits inside the photograph.
 * Everything (preview, thumbnails, exports, prompts) is derived from these few
 * functions, so a shot means the same thing everywhere.
 */

export type CinemaAspect = '16:9' | '9:16' | '4:3' | '1:1';

export interface AspectDef { id: CinemaAspect; label: string; ratio: number }

export const CINEMA_ASPECTS: AspectDef[] = [
  { id: '16:9', label: '16:9 Cinematic', ratio: 16 / 9 },
  { id: '9:16', label: '9:16 Vertical', ratio: 9 / 16 },
  { id: '4:3', label: '4:3 Classic', ratio: 4 / 3 },
  { id: '1:1', label: '1:1 Square', ratio: 1 },
];

export const aspectRatioOf = (id: CinemaAspect): number =>
  (CINEMA_ASPECTS.find((a) => a.id === id) ?? CINEMA_ASPECTS[0]).ratio;

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 14;

export interface CameraState { cx: number; cy: number; zoom: number }
export interface Rect { x: number; y: number; w: number; h: number }

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Zoom is interpolated geometrically: equal steps feel like equal camera speed. */
export const lerpZoom = (a: number, b: number, t: number): number =>
  Math.exp(lerp(Math.log(Math.max(0.0001, a)), Math.log(Math.max(0.0001, b)), t));

export interface BaseFrame { w: number; h: number }

/**
 * Largest frame of `frameRatio` that fits inside an image of `imageRatio`,
 * expressed in image-normalised units (x spans 1, y spans 1).
 */
export function baseFrame(imageRatio: number, frameRatio: number): BaseFrame {
  const r = frameRatio / imageRatio;
  return r >= 1 ? { w: 1, h: 1 / r } : { w: r, h: 1 };
}

/** Visible region of the photograph at this camera, in normalised units. */
export function visibleRect(cam: CameraState, imageRatio: number, frameRatio: number): Rect {
  const base = baseFrame(imageRatio, frameRatio);
  const zoom = clamp(cam.zoom, MIN_ZOOM, MAX_ZOOM);
  const w = base.w / zoom;
  const h = base.h / zoom;
  const x = clamp(cam.cx - w / 2, 0, Math.max(0, 1 - w));
  const y = clamp(cam.cy - h / 2, 0, Math.max(0, 1 - h));
  return { x, y, w, h };
}

/** Keep the frame inside the photograph without changing the zoom. */
export function clampCamera(cam: CameraState, imageRatio: number, frameRatio: number): CameraState {
  const base = baseFrame(imageRatio, frameRatio);
  const zoom = clamp(Number.isFinite(cam.zoom) ? cam.zoom : 1, MIN_ZOOM, MAX_ZOOM);
  const w = base.w / zoom;
  const h = base.h / zoom;
  const cx = w >= 1 ? 0.5 : clamp(cam.cx, w / 2, 1 - w / 2);
  const cy = h >= 1 ? 0.5 : clamp(cam.cy, h / 2, 1 - h / 2);
  return { cx, cy, zoom };
}

/**
 * Same camera, re-fitted to a different frame aspect. The visible area is
 * preserved (it grows on the new axis instead of cropping tighter), so switching
 * 16:9 → 9:16 keeps the subject size and the framing centre.
 */
export function retargetCamera(cam: CameraState, imageRatio: number, from: number, to: number): CameraState {
  const rect = visibleRect(cam, imageRatio, from);
  const centre = { cx: rect.x + rect.w / 2, cy: rect.y + rect.h / 2 };
  const baseTo = baseFrame(imageRatio, to);
  const zoom = clamp(Math.max(baseTo.w / rect.w, baseTo.h / rect.h), MIN_ZOOM, MAX_ZOOM);
  return clampCamera({ cx: centre.cx, cy: centre.cy, zoom }, imageRatio, to);
}

/** Camera that frames a drawn rectangle (marquee around a building). */
export function cameraForRect(rect: Rect, imageRatio: number, frameRatio: number): CameraState {
  const base = baseFrame(imageRatio, frameRatio);
  const rw = clamp(rect.w, 0.01, 1);
  const rh = clamp(rect.h, 0.01, 1);
  const zoom = clamp(Math.min(base.w / rw, base.h / rh), MIN_ZOOM, MAX_ZOOM);
  return clampCamera({ cx: rect.x + rw / 2, cy: rect.y + rh / 2, zoom }, imageRatio, frameRatio);
}

/** The same rect expressed in source pixels (rounded, always inside the image). */
export function rectPixels(rect: Rect, imageW: number, imageH: number): Rect {
  const x = clamp(Math.round(rect.x * imageW), 0, imageW - 1);
  const y = clamp(Math.round(rect.y * imageH), 0, imageH - 1);
  const w = clamp(Math.round(rect.w * imageW), 1, imageW - x);
  const h = clamp(Math.round(rect.h * imageH), 1, imageH - y);
  return { x, y, w, h };
}

export type EasingId = 'linear' | 'in-out' | 'out' | 'in' | 'smooth';

export const EASINGS: Array<{ id: EasingId; label: string }> = [
  { id: 'linear', label: 'Linear' },
  { id: 'in-out', label: 'Ease in-out' },
  { id: 'out', label: 'Ease out' },
  { id: 'in', label: 'Ease in' },
  { id: 'smooth', label: 'Smooth step' },
];

export function ease(t: number, id: EasingId): number {
  const x = clamp(t, 0, 1);
  switch (id) {
    case 'linear': return x;
    case 'out': return 1 - Math.pow(1 - x, 3);
    case 'in': return x * x * x;
    case 'smooth': return x * x * (3 - 2 * x);
    default: return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
}

/** Camera at progress `t` (0..1) of a move. */
export function cameraAt(start: CameraState, end: CameraState, t: number, easing: EasingId = 'in-out'): CameraState {
  const k = ease(t, easing);
  return {
    cx: lerp(start.cx, end.cx, k),
    cy: lerp(start.cy, end.cy, k),
    zoom: lerpZoom(start.zoom, end.zoom, k),
  };
}

/** How many source pixels the frame is built from — export quality honesty. */
export function sourcePixels(cam: CameraState, imageW: number, imageH: number, frameRatio: number): { w: number; h: number } {
  const rect = visibleRect(cam, imageW / imageH, frameRatio);
  return { w: Math.round(rect.w * imageW), h: Math.round(rect.h * imageH) };
}

export type ShotSize = 'wide' | 'medium-wide' | 'medium' | 'medium-close' | 'close' | 'detail' | 'extreme-detail';

export function shotSize(zoom: number): ShotSize {
  if (zoom < 1.15) return 'wide';
  if (zoom < 1.7) return 'medium-wide';
  if (zoom < 2.4) return 'medium';
  if (zoom < 3.4) return 'medium-close';
  if (zoom < 4.8) return 'close';
  if (zoom < 7) return 'detail';
  return 'extreme-detail';
}

const SHOT_SIZE_WORDS: Record<ShotSize, string> = {
  wide: 'wide establishing shot',
  'medium-wide': 'medium-wide shot',
  medium: 'medium shot',
  'medium-close': 'medium close-up',
  close: 'close-up',
  detail: 'detail shot',
  'extreme-detail': 'extreme detail shot',
};

export const shotSizeWords = (z: number): string => SHOT_SIZE_WORDS[shotSize(z)];

export type TriplePosition = 'left' | 'centre' | 'right' | 'top' | 'middle' | 'bottom';

export const horizontalPosition = (cx: number): TriplePosition => (cx < 0.36 ? 'left' : cx > 0.64 ? 'right' : 'centre');
export const verticalPosition = (cy: number): TriplePosition => (cy < 0.36 ? 'top' : cy > 0.64 ? 'bottom' : 'middle');

export function positionWords(cam: CameraState): string {
  const h = horizontalPosition(cam.cx);
  const v = verticalPosition(cam.cy);
  const hWord = h === 'centre' ? 'centre' : `${h}-hand third`;
  return `${hWord} of the frame, ${v} third on the vertical axis`;
}

/** Human-readable direction of the move, used in cards and prompts. */
export function motionWords(start: CameraState, end: CameraState): { direction: string; speed: 'slow' | 'steady' | 'brisk' } {
  const dx = end.cx - start.cx;
  const dy = end.cy - start.cy;
  const dz = Math.log(end.zoom / start.zoom);
  const parts: string[] = [];
  if (dz > 0.05) parts.push('push in');
  else if (dz < -0.05) parts.push('pull out');
  if (Math.abs(dx) > 0.02) parts.push(dx > 0 ? 'pan right' : 'pan left');
  if (Math.abs(dy) > 0.02) parts.push(dy > 0 ? 'tilt down' : 'tilt up');
  const speed: 'slow' | 'steady' | 'brisk' = Math.abs(dz) > 1.1 ? 'brisk' : Math.abs(dz) > 0.45 ? 'steady' : 'slow';
  return { direction: parts.length ? parts.join(' + ') : 'locked off', speed };
}

/** 0..100 zoom level shown on the cards ("180 %"). */
export const zoomPercent = (zoom: number): number => Math.round(zoom * 100);

export const formatZoom = (zoom: number): string => `${zoom.toFixed(2)}×`;

/** Deterministic PRNG so grain / rain look identical in preview and export. */
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

/* ------------------------------------------------------------- timing --- */
/** Animation frame with a setTimeout fallback for non-visual environments. */
export function raf(cb: (t: number) => void): number {
  if (typeof requestAnimationFrame === 'function') return requestAnimationFrame(cb);
  return window.setTimeout(() => cb(performance.now()), 16);
}
export function caf(id: number): void {
  if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id);
  else window.clearTimeout(id);
}
