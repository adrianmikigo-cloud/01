/**
 * Session-level helpers for the cinema studio: how the ten shots are configured
 * from one building selection, and how a manually set camera is written back
 * into a shot override.
 */
import { baseFrame, clamp, visibleRect, type CameraState, type CinemaAspect, type EasingId, type Rect } from './cinema';
import { planShot, type PlanContext, type ShotSettings } from './cinemaPlan';
import { SHOTS, shotById, type ShotPreset } from '../data/cinema';

export const DEFAULT_SUBJECT: Rect = { x: 0.5, y: 0.2, w: 0.26, h: 0.52 };

export interface ShotConfig {
  duration: number;
  aspect: CinemaAspect;
  easing: EasingId;
  zoomStart: number;
  zoomEnd: number;
  /** where the final frame sits, relative to the building centre (normalised) */
  offsetX: number;
  offsetY: number;
  effects: string[];
}

export type Override = Partial<Pick<ShotConfig, 'duration' | 'aspect' | 'easing' | 'zoomStart' | 'zoomEnd' | 'offsetX' | 'offsetY'>> & {
  effects?: string[];
};

export const aspectRatioNum = (a: CinemaAspect): number =>
  a === '16:9' ? 16 / 9 : a === '9:16' ? 9 / 16 : a === '4:3' ? 4 / 3 : 1;

export const unique = (xs: string[]): string[] => [...new Set(xs)];

/** The ten shots as configured for this session (global aspect + per-shot overrides). */
export function configFor(
  preset: ShotPreset,
  sessionAspect: CinemaAspect,
  looks: string[],
  override?: Override,
): ShotConfig {
  const o = override ?? {};
  return {
    duration: o.duration ?? preset.duration,
    aspect: o.aspect ?? sessionAspect,
    easing: o.easing ?? preset.easing,
    zoomStart: o.zoomStart ?? preset.zoomStart,
    zoomEnd: o.zoomEnd ?? preset.zoomEnd,
    offsetX: o.offsetX ?? 0,
    offsetY: o.offsetY ?? 0,
    effects: o.effects ?? unique([...preset.effects, ...looks]),
  };
}

export const allConfigs = (sessionAspect: CinemaAspect, looks: string[], overrides: Record<string, Override>): Record<string, ShotConfig> =>
  Object.fromEntries(SHOTS.map((s) => [s.id, configFor(s, sessionAspect, looks, overrides[s.id])]));

export const settingsOf = (cfg: ShotConfig): ShotSettings => ({
  aspect: cfg.aspect,
  duration: cfg.duration,
  easing: cfg.easing,
  zoomStart: cfg.zoomStart,
  zoomEnd: cfg.zoomEnd,
  offsetX: cfg.offsetX,
  offsetY: cfg.offsetY,
});

/**
 * Inverse of planShot for the manual editor: which zoomStart / zoomEnd values
 * reproduce this exact camera? Used by "set as start / set as end".
 */
/**
 * Inverse of planShot's end camera: the zoomEnd / offset pair that reproduces
 * the framing currently in the editor. Used by "end here".
 */
export function factorsFor(cam: CameraState, ctx: PlanContext, aspect: CinemaAspect): Partial<ShotConfig> {
  const ratio = aspectRatioNum(aspect);
  const rect = visibleRect(cam, ctx.imageRatio, ratio);
  const base = baseFrame(ctx.imageRatio, ratio);
  // the end camera is fitted to the building box, so the achievable zoom is
  // limited by the box' aspect; invert that relation, then correct the centre
  const fitPerFactor = Math.min(base.w / ctx.subject.w, base.h / ctx.subject.h);
  const zoomEnd = clamp(cam.zoom / Math.max(0.0001, fitPerFactor), 0.35, 12);
  const centre = { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
  const subjectCentre = { x: ctx.subject.x + ctx.subject.w / 2, y: ctx.subject.y + ctx.subject.h / 2 };
  return {
    zoomEnd,
    offsetX: clamp(centre.x - subjectCentre.x, -0.4, 0.4),
    offsetY: clamp(centre.y - subjectCentre.y, -0.4, 0.4),
  };
}

/** Camera the card shows before anything is played. */
export function startCameraOf(preset: ShotPreset, ctx: PlanContext, cfg: ShotConfig): CameraState {
  return planShot(preset, ctx, settingsOf(cfg)).start;
}

export const presetOf = shotById;

/** Plan context from a live image + selection (used by the page). */
export const contextOfSession = (s: { imageWidth: number; imageHeight: number; subject: Rect; focus: { x: number; y: number } }): PlanContext => ({
  imageRatio: s.imageWidth / Math.max(1, s.imageHeight),
  subject: s.subject,
  focus: s.focus,
});

export { SHOTS };
