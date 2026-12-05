/**
 * Writes the ten Google Flow prompts. Every prompt is built from the same
 * source photograph plus that shot's real camera numbers, so no two read alike
 * and none of them can silently invent a different building.
 */
import {
  horizontalPosition, shotSizeWords, verticalPosition, visibleRect,
  type CameraState, type CinemaAspect, type Rect,
} from './cinema';
import { planShot, type PlanContext, type ShotSettings } from './cinemaPlan';
import { effectById, type ShotPreset } from '../data/cinema';

export const resolutionFor = (aspect: CinemaAspect, longEdge: number): { w: number; h: number; label: string } => {
  const ratio = aspect === '16:9' ? 16 / 9 : aspect === '9:16' ? 9 / 16 : aspect === '4:3' ? 4 / 3 : 1;
  const w = ratio >= 1 ? longEdge : Math.round(longEdge * ratio);
  const h = ratio >= 1 ? Math.round(longEdge / ratio) : longEdge;
  return { w, h, label: `${w} × ${h}` };
};

export const ratioOf = (aspect: CinemaAspect): number =>
  aspect === '16:9' ? 16 / 9 : aspect === '9:16' ? 9 / 16 : aspect === '4:3' ? 4 / 3 : 1;

const pct = (v: number): string => `${Math.round(v * 100)} %`;

const depthWords = (depth: ShotPreset['depth']): string =>
  depth === 'shallow' ? 'shallow depth of field, background softly out of focus'
    : depth === 'medium' ? 'moderate depth of field, the building sharp throughout and the far skyline softening'
      : 'deep focus, the whole city readable from foreground to horizon';

const directionWords = (dx: number, dy: number, dz: number): string => {
  const bits: string[] = [];
  if (dz > 0.06) bits.push('pushing in');
  else if (dz < -0.06) bits.push('pulling out');
  if (dx > 0.015) bits.push('panning right');
  else if (dx < -0.015) bits.push('panning left');
  if (dy > 0.015) bits.push('tilting down');
  else if (dy < -0.015) bits.push('tilting up');
  return bits.length ? bits.join(', ') : 'a locked-off frame with no camera travel';
};

const speedWords = (dz: number, duration: number): string => {
  const perSecond = Math.abs(dz) / Math.max(1, duration);
  if (perSecond > 0.22) return 'a fast, decisive camera move';
  if (perSecond > 0.09) return 'a steady, confident camera move';
  return 'a very slow, patient camera move';
};

/** "on the right-hand third, high in the frame" */
const positionPhrase = (cam: CameraState): string => {
  const h = horizontalPosition(cam.cx);
  const v = verticalPosition(cam.cy);
  const horizontal = h === 'centre' ? 'centred horizontally' : `on the ${h}-hand third`;
  const vertical = v === 'top' ? 'high in the frame' : v === 'bottom' ? 'low in the frame' : 'at mid-height';
  return `${horizontal}, ${vertical}`;
};

const article = (word: string): string => (/^[aeiou]/i.test(word) ? 'an' : 'a');

const EASING_WORDS: Record<string, string> = {
  linear: 'constant speed from the first to the last frame',
  'in-out': 'a soft ease-in and ease-out',
  out: 'a decisive move that settles slowly at the end',
  in: 'a slow start that gathers speed',
  smooth: 'a smooth step easing',
};

export interface PromptArgs {
  shot: ShotPreset;
  presetName: string;
  /** name of the photograph, quoted in the prompt */
  imageName: string;
  context: PlanContext;
  settings: ShotSettings;
  effects: string[];
  /** pixel size of the source photograph */
  imageSize: { w: number; h: number };
  userNote?: string;
  longEdge?: number;
}

export interface PromptResult {
  /** still-frame prompt for an image model */
  frame: string;
  /** image-to-video prompt for Google Flow */
  video: string;
  /** one line for a compact clipboard */
  brief: string;
}

export function buildCinemaPrompt(a: PromptArgs): PromptResult {
  const { shot, settings, context } = a;
  const plan = planShot(shot, context, settings);
  const ratio = ratioOf(settings.aspect);
  const startRect = visibleRect(plan.start, context.imageRatio, ratio);
  const endRect = visibleRect(plan.end, context.imageRatio, ratio);
  const dz = Math.log(plan.end.zoom / plan.start.zoom);
  const dx = plan.end.cx - plan.start.cx;
  const dy = plan.end.cy - plan.start.cy;

  const endRes = resolutionFor(settings.aspect, a.longEdge ?? 3840);
  const endSource = {
    w: Math.max(1, Math.round(endRect.w * a.imageSize.w)),
    h: Math.max(1, Math.round(endRect.h * a.imageSize.h)),
  };
  const fx = (a.effects ?? []).map((id) => effectById(id)).filter((e): e is NonNullable<typeof e> => !!e);
  const fxPrompt = fx.map((e) => e.prompt).join('; ');
  const upscaleNote = endSource.w < 1000
    ? `The closing frame holds ${endSource.w} × ${endSource.h} px of real photographic detail, which has to be upscaled to ${endRes.label}; do not invent texture while doing so.`
    : `The closing frame holds ${endSource.w} × ${endSource.h} px of real photographic detail — enough for ${endRes.label} without inventing anything.`;

  const identity = [
    `Use the attached photograph "${a.imageName}" as the exact and only visual reference.`,
    'Preserve the original buildings, architecture, façade, windows, roof, proportions, street layout, surrounding environment, lighting direction and time of day exactly as they are.',
    'Do not change the location, do not add, remove, move or redesign any structure, do not invent a different building, do not alter the perspective of the architecture.',
  ].join(' ');

  const subject = [
    `Subject: the building that starts at ${pct(context.subject.x)} from the left and ${pct(context.subject.y)} from the top of the photograph,`,
    `measuring ${pct(context.subject.w)} of the image width and ${pct(context.subject.h)} of its height (its base sits at ${pct(context.subject.y + context.subject.h)}).`,
    `The camera resolves on the detail point at ${pct(context.focus.x)} from the left, ${pct(context.focus.y)} from the top.`,
  ].join(' ');

  const startSizeWords = shotSizeWords(plan.start.zoom);
  const openingFrame = settings.zoomStart <= 0.02
    ? `Opening frame: the full original photograph, uncropped, with the whole city and the building in its real context, framed ${positionPhrase(plan.start)}.`
    : `Opening frame: ${article(startSizeWords)} ${startSizeWords}, ${positionPhrase(plan.start)}, showing ${pct(startRect.w)} of the photograph's width.`;

  const closingFrame = [
    `Closing frame: ${article(shotSizeWords(plan.end.zoom))} ${shotSizeWords(plan.end.zoom)}, ${positionPhrase(plan.end)}, ${shot.framing}.`,
    `Scale goes from ${pct(plan.start.zoom)} to ${pct(plan.end.zoom)}; ${depthWords(shot.depth)}.`,
  ].join(' ');

  const motion = [
    `Camera movement: ${shot.cameraText}.`,
    `Travel: ${directionWords(dx, dy, dz)}; pace: ${speedWords(dz, settings.duration)} over ${settings.duration} seconds with ${EASING_WORDS[settings.easing] ?? settings.easing}.`,
    'The camera moves and the building does not: no rotation of the architecture, no fisheye, no drone rush, no wobble, stable horizon, consistent framing logic from the first frame to the last.',
  ].join(' ');

  const frame = [
    `Cinematic still frame, ${settings.aspect} (${endRes.label}), cropped from the photograph "${a.imageName}".`,
    identity,
    subject,
    closingFrame,
    `Framing rules: ${shot.framing}. Keep verticals vertical, keep the building's proportions exactly as photographed, no stretching, no letterboxing, no collage, no text, no watermark.`,
    `Look: ${depthWords(shot.depth)}, natural daylight matching the source, realistic materials and fine architectural detail.`,
    fxPrompt ? `Finish: ${fxPrompt}.` : '',
    a.userNote?.trim() ? `Additional direction: ${a.userNote.trim()}.` : '',
    `Technical: ${endRes.label} output, sharp corner-to-corner detail, photographic realism, same geometry as the source rectangle at ${pct(endRect.x)} / ${pct(endRect.y)} of the original.`,
    upscaleNote,
  ].filter(Boolean).join('\n\n');

  const video = [
    `Animate this ${settings.aspect} frame from the photograph "${a.imageName}" as a ${settings.duration}-second cinematic shot.`,
    identity,
    subject,
    openingFrame,
    closingFrame,
    motion,
    `Architectural behaviour: ${shot.guard}. Keep window rhythms, cornices, rooflines, signage and street furniture identical to the photograph, and keep reflections and shadow direction consistent for the whole shot.`,
    fxPrompt ? `Optional finishing: ${fxPrompt}.` : 'No extra atmosphere beyond what the photograph already shows.',
    `Technical: ${settings.duration} seconds, ${settings.aspect}, 24 fps, ${endRes.label}, smooth constant-velocity motion, motion blur only on genuinely moving elements, no cuts, no scene change, no morphing, no text overlays, no camera shake.`,
    a.userNote?.trim() ? `Additional direction: ${a.userNote.trim()}.` : '',
  ].filter(Boolean).join('\n\n');

  const brief = `${shot.name} · ${settings.aspect} · ${settings.duration}s · scale ${pct(plan.start.zoom)} → ${pct(plan.end.zoom)}`;

  return { frame, video, brief };
}

/** Compact numbers for the shot cards. */
export interface ShotStats {
  startZoom: number;
  endZoom: number;
  startRect: Rect;
  endRect: Rect;
  startSize: { w: number; h: number };
  endSize: { w: number; h: number };
  /** 1 = the building is small in frame, 10 = façade detail */
  intensity: number;
}

export function shotStats(shot: ShotPreset, context: PlanContext, settings: ShotSettings, imageSize: { w: number; h: number }): ShotStats {
  const plan = planShot(shot, context, settings);
  const ratio = ratioOf(settings.aspect);
  const startRect = visibleRect(plan.start, context.imageRatio, ratio);
  const endRect = visibleRect(plan.end, context.imageRatio, ratio);
  const coverage = Math.min(1, (context.subject.w / endRect.w) * (context.subject.h / endRect.h));
  return {
    startZoom: plan.start.zoom,
    endZoom: plan.end.zoom,
    startRect,
    endRect,
    startSize: { w: Math.round(startRect.w * imageSize.w), h: Math.round(startRect.h * imageSize.h) },
    endSize: { w: Math.round(endRect.w * imageSize.w), h: Math.round(endRect.h * imageSize.h) },
    intensity: Math.max(1, Math.min(10, Math.round(1 + coverage * 9))),
  };
}
