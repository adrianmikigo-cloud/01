/**
 * Turns "this building box + this shot preset" into two real cameras.
 *
 * All ten shots are derived from the SAME selection, so the ten frames move
 * around one subject instead of being ten different pictures.
 */
import {
  aspectRatioOf, baseFrame, clamp, clampCamera, lerp, lerpZoom,
  MAX_ZOOM, MIN_ZOOM, type CameraState, type CinemaAspect, type EasingId, type Rect,
} from './cinema';
import type { ShotPreset } from '../data/cinema';

export interface ShotSettings {
  aspect: CinemaAspect;
  duration: number;
  easing: EasingId;
  /** end framing relative to the building box: >1 wider, <1 tighter */
  zoomEnd: number;
  /** 0 = open on the whole photograph, 1 = open on the end framing */
  zoomStart: number;
  /** optional shift of the end frame away from the building centre (normalised) */
  offsetX?: number;
  offsetY?: number;
}

export interface PlanContext {
  imageRatio: number;
  /** the selected building, normalised */
  subject: Rect;
  /** the detail point for window / extreme detail shots, normalised */
  focus: { x: number; y: number };
}

export interface ShotPlan {
  start: CameraState;
  end: CameraState;
  /** camera zoom as a multiple of the whole-frame view, for the cards */
  startZoom: number;
  endZoom: number;
}

const centreOf = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

/**
 * Largest framing factor used by the shot library (the extreme-detail shot).
 * When the selected building is so small that this factor would hit MAX_ZOOM,
 * every shot's factor is scaled down by the same amount, so the ten framings
 * stay ten different framings instead of collapsing onto the zoom limit.
 */
const LIBRARY_MAX_FACTOR = 7.4;

export function factorScale(ctx: PlanContext, aspectRatio: number): number {
  const base = baseFrame(ctx.imageRatio, aspectRatio);
  const fitPerFactor = Math.min(base.w / Math.max(0.0001, ctx.subject.w), base.h / Math.max(0.0001, ctx.subject.h));
  // a factor cap is useless when it carries clipping with it: for a tiny subject
  // the 14x limit is simply unreachable, so the library keeps its own spread
  if (fitPerFactor * LIBRARY_MAX_FACTOR <= MAX_ZOOM) return 1;
  return clamp((MAX_ZOOM * 0.8) / (fitPerFactor * LIBRARY_MAX_FACTOR), 0.03, 1);
}

/** Rect of the end frame: the building box scaled by 1/zoomEnd, inside the photo. */
export function endRectFor(ctx: PlanContext, zoomEnd: number): Rect {
  const zoom = clamp(zoomEnd, 0.35, 12);
  const w = clamp(ctx.subject.w / zoom, 0.004, 1);
  const h = clamp(ctx.subject.h / zoom, 0.004, 1);
  const c = centreOf(ctx.subject);
  // never let a tight frame run past the photograph
  const x = clamp(c.x - w / 2, 0, Math.max(0, 1 - w));
  const y = clamp(c.y - h / 2, 0, Math.max(0, 1 - h));
  return { x, y, w, h };
}

/** Camera that shows exactly `rect`, in the given frame aspect. */
const frameSize = (fitZoom: number, imageRatio: number, aspect: CinemaAspect) => {
  const base = baseFrame(imageRatio, aspectRatioOf(aspect));
  return { w: base.w / fitZoom, h: base.h / fitZoom };
};

/**
 * Computes the two cameras for one shot. `zoomStart`/`zoomEnd` are relative
 * multipliers on the building box, which keeps every shot tied to the subject.
 */
export function planShot(preset: ShotPreset, ctx: PlanContext, s: ShotSettings): ShotPlan {
  const ratio = aspectRatioOf(s.aspect);
  const base = baseFrame(ctx.imageRatio, ratio);
  const scale = factorScale(ctx, ratio);
  // the end camera is fitted to the building box: zoom = factor × box fit
  const fitPerFactor = Math.min(
    base.w / Math.max(0.0001, ctx.subject.w),
    base.h / Math.max(0.0001, ctx.subject.h),
  );
  const endZoom = clamp(s.zoomEnd * fitPerFactor * scale, MIN_ZOOM, MAX_ZOOM);
  const endW = base.w / endZoom;
  const endH = base.h / endZoom;
  const subjectCentre = centreOf(ctx.subject);
  const end = clampCamera({
    cx: subjectCentre.x + (s.offsetX ?? 0),
    cy: subjectCentre.y + (s.offsetY ?? 0),
    zoom: endZoom,
  }, ctx.imageRatio, ratio);
  const endRect: Rect = { x: end.cx - endW / 2, y: end.cy - endH / 2, w: endW, h: endH };

  const startFromFull = (anchor: { x: number; y: number }): CameraState => {
    const z = lerpZoom(1, end.zoom, clamp(s.zoomStart, 0, 1));
    const size = frameSize(z, ctx.imageRatio, s.aspect);
    const cx = clamp(lerp(0.5, anchor.x, clamp(s.zoomStart, 0, 1)), size.w / 2, 1 - size.w / 2);
    const cy = clamp(lerp(0.5, anchor.y, clamp(s.zoomStart, 0, 1)), size.h / 2, 1 - size.h / 2);
    return { cx, cy, zoom: z };
  };

  let start: CameraState;

  switch (preset.plan) {
    case 'pan-in': {
      // start with the building pushed to one edge, then slide onto it
      const size = frameSize(lerpZoom(1, end.zoom, clamp(s.zoomStart, 0, 1)), ctx.imageRatio, s.aspect);
      const offset = -(size.w / 2 + endRect.w / 2) * 0.92;
      start = clampCamera({
        cx: end.cx + offset,
        cy: clamp(end.cy + offset * 0.12, size.h / 2, 1 - size.h / 2),
        zoom: lerpZoom(1, end.zoom, clamp(s.zoomStart, 0, 1)),
      }, ctx.imageRatio, aspectRatioOf(s.aspect));
      // if the photo cannot move that far, fall back to a full-frame open
      if (Math.abs(start.cx - end.cx) < 0.04) start = startFromFull({ x: 0.85, y: subjectCentre.y });
      break;
    }
    case 'tilt': {
      const z = lerpZoom(1, end.zoom, clamp(s.zoomStart, 0, 1));
      const size = frameSize(z, ctx.imageRatio, s.aspect);
      start = clampCamera({
        cx: end.cx,
        cy: clamp(ctx.subject.y + ctx.subject.h * 0.9 - size.h * 0.1, size.h / 2, 1 - size.h / 2),
        zoom: z,
      }, ctx.imageRatio, aspectRatioOf(s.aspect));
      break;
    }
    case 'drift': {
      const base = startFromFull(subjectCentre);
      const size = frameSize(base.zoom, ctx.imageRatio, s.aspect);
      start = clampCamera({
        cx: base.cx - size.w * 0.14,
        cy: base.cy + size.h * 0.06,
        zoom: base.zoom * 0.94,
      }, ctx.imageRatio, aspectRatioOf(s.aspect));
      break;
    }
    case 'parallax': {
      const base = startFromFull(subjectCentre);
      const size = frameSize(base.zoom, ctx.imageRatio, s.aspect);
      start = clampCamera({
        cx: base.cx - size.w * 0.2,
        cy: base.cy,
        zoom: base.zoom,
      }, ctx.imageRatio, aspectRatioOf(s.aspect));
      break;
    }
    case 'rack-focus': {
      // opens on the building itself, then racks onto the chosen detail point
      const z = end.zoom * clamp(0.22 + 0.5 * clamp(s.zoomStart, 0, 1), 0.18, 0.9);
      const size = frameSize(z, ctx.imageRatio, s.aspect);
      start = clampCamera({
        cx: clamp(subjectCentre.x, size.w / 2, 1 - size.w / 2),
        cy: clamp(subjectCentre.y, size.h / 2, 1 - size.h / 2),
        zoom: z,
      }, ctx.imageRatio, aspectRatioOf(s.aspect));
      break;
    }
    default:
      start = startFromFull(subjectCentre);
  }

  // the detail shots end on the chosen point, but never outside the building
  const detailPoint = {
    x: clamp(ctx.focus.x, ctx.subject.x + ctx.subject.w * 0.12, ctx.subject.x + ctx.subject.w * 0.88),
    y: clamp(ctx.focus.y, ctx.subject.y + ctx.subject.h * 0.1, ctx.subject.y + ctx.subject.h * 0.9),
  };
  const endFinal: CameraState = preset.id === 'extreme-detail-zoom' || preset.id === 'window-focus'
    ? clampCamera({
      cx: detailPoint.x,
      cy: detailPoint.y,
      zoom: end.zoom,
    }, ctx.imageRatio, aspectRatioOf(s.aspect))
    : preset.id === 'tilt-up'
      ? clampCamera({
        cx: end.cx,
        cy: clamp(ctx.subject.y + ctx.subject.h * 0.22, endRect.h / 2, 1 - endRect.h / 2),
        zoom: end.zoom,
      }, ctx.imageRatio, aspectRatioOf(s.aspect))
      : end;

  // a "shot" must actually move: guarantee a minimum zoom travel
  if (Math.abs(endFinal.zoom - start.zoom) < 0.08 && Math.abs(endFinal.cx - start.cx) < 0.02 && Math.abs(endFinal.cy - start.cy) < 0.02) {
    start = clampCamera({ ...start, zoom: Math.max(MIN_ZOOM, endFinal.zoom * 0.62) }, ctx.imageRatio, aspectRatioOf(s.aspect));
  }

  return {
    start,
    end: endFinal,
    startZoom: start.zoom,
    endZoom: endFinal.zoom,
  };
}

/** Frames per second used by the preview player. */
export const FPS = 24;

export const frameCount = (durationSec: number): number => Math.max(1, Math.round(durationSec * FPS));
