/**
 * Export helpers for the cinema module: real PNG frames cut from the source
 * photograph, a Google Flow prompt pack and a JSON project file.
 */
import { delBlob, getBlob, putBlob } from './db';
import { shotById } from '../data/cinema';
import { visibleRect, type CameraState, type Rect } from './cinema';
import { planShot, type PlanContext, type ShotSettings } from './cinemaPlan';
import { resolutionFor } from './cinemaPrompt';
import { paintFrame, paintParallaxFrame, type ParallaxLayer } from './cinemaRender';
import type { CinemaSession, CinemaShot } from './types';

export interface ExportContext {
  image: HTMLImageElement;
  imageW: number;
  imageH: number;
  session: CinemaSession;
  layers: ParallaxLayer[] | null;
}

export const loadImageElement = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode the source photograph'));
    img.src = url;
  });

export async function imageForSession(sourceBlobId: string): Promise<{ blob: Blob; url: string }> {
  const blob = await getBlob(sourceBlobId);
  if (!blob) throw new Error('The source photograph is missing from this browser’s storage');
  return { blob, url: URL.createObjectURL(blob) };
}

export const settingsOf = (shot: CinemaShot, aspect: CinemaShot['aspect']): ShotSettings => ({
  aspect: aspect ?? shot.aspect,
  duration: shot.duration,
  easing: shot.easing,
  zoomStart: shot.zoomStart,
  zoomEnd: shot.zoomEnd,
});

export const contextOf = (session: CinemaSession): PlanContext => ({
  imageRatio: session.imageWidth / Math.max(1, session.imageHeight),
  subject: session.subject,
  focus: session.focus,
});

const frameRatioOf = (aspect: CinemaShot['aspect']): number =>
  aspect === '16:9' ? 16 / 9 : aspect === '9:16' ? 9 / 16 : aspect === '4:3' ? 4 / 3 : 1;

/** Source rectangle (pixels) a given camera shows. */
export function sourceRectPx(cam: CameraState, session: CinemaSession, aspect: CinemaShot['aspect']): Rect {
  const r = visibleRect(cam, session.imageWidth / Math.max(1, session.imageHeight), frameRatioOf(aspect));
  return {
    x: Math.round(r.x * session.imageWidth),
    y: Math.round(r.y * session.imageHeight),
    w: Math.max(1, Math.round(r.w * session.imageWidth)),
    h: Math.max(1, Math.round(r.h * session.imageHeight)),
  };
}

/** Honest export size: never upscale a crop beyond its real pixels by more than 2×. */
export function exportSize(shot: CinemaShot, session: CinemaSession, requested: 'full' | 'half' | 'hd' = 'full'): { w: number; h: number } {
  const plan = planShot(shotById(shot.shotId), contextOf(session), settingsOf(shot, shot.aspect));
  const src = sourceRectPx(plan.end, session, shot.aspect);
  const ratio = frameRatioOf(shot.aspect);
  const cap = requested === 'full' ? 2 : requested === 'half' ? 1.4 : 1;
  const longEdge = Math.max(320, Math.min(3840, Math.round(Math.max(src.w, src.h) * cap)));
  return { w: ratio >= 1 ? longEdge : Math.round(longEdge * ratio), h: ratio >= 1 ? Math.round(longEdge / ratio) : longEdge };
}

export interface RenderedFrame { canvas: HTMLCanvasElement; shot: CinemaShot; step: 'start' | 'end' }

export function renderShotFrame(
  ctx: ExportContext, shot: CinemaShot, step: 'start' | 'end', size?: { w: number; h: number },
): HTMLCanvasElement {
  const preset = shotById(shot.shotId);
  const plan = planShot(preset, contextOf(ctx.session), settingsOf(shot, shot.aspect));
  const cam = step === 'start' ? plan.start : plan.end;
  const ratio = frameRatioOf(shot.aspect);
  const rect = sourceRectPx(cam, ctx.session, shot.aspect);
  const target = size ?? exportSize(shot, ctx.session);
  const canvas = document.createElement('canvas');
  canvas.width = target.w;
  canvas.height = target.h;
  const c = canvas.getContext('2d');
  if (!c) return canvas;
  const useParallax = shot.effects.includes('parallax-2.5d') && ctx.layers && ctx.layers.length > 1 && step === 'end';
  if (useParallax && ctx.layers) {
    paintParallaxFrame(c, ctx.layers, cam, ctx.session.imageWidth / Math.max(1, ctx.session.imageHeight), ratio, target.w, target.h);
  } else {
    // draw straight from the photograph at the crop's own resolution
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.drawImage(ctx.image, rect.x, rect.y, rect.w, rect.h, 0, 0, target.w, target.h);
    // paintFrame adds the optional looks on top of exactly the same geometry
    if (shot.effects.length) {
      // re-render with the same geometry so the looks land on identical pixels
      paintFrame(c, {
        img: ctx.image, imageW: ctx.imageW, imageH: ctx.imageH, cam, frameRatio: ratio,
        width: target.w, height: target.h, effects: shot.effects, chrome: false,
      });
    }
  }
  return canvas;
}

export const canvasToBlob = (canvas: HTMLCanvasElement): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Canvas export failed'))), 'image/png');
  });

export interface ExportRows {
  /** files to put in the ZIP: [path, bytes] */
  files: Array<{ path: string; data: Uint8Array | string }>;
  /** frames the browser also downloads individually */
  pngs: Array<{ name: string; blob: Blob }>;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function projectJson(session: CinemaSession, prompts: Array<{ shot: CinemaShot; frame: string; video: string }>): string {
  const shots = prompts.map(({ shot, frame, video }) => {
    const preset = shotById(shot.shotId);
    const plan = planShot(preset, contextOf(session), settingsOf(shot, shot.aspect));
    return {
      number: pad(preset.index),
      id: shot.shotId,
      name: shot.name,
      aspect: shot.aspect,
      durationSeconds: shot.duration,
      easing: shot.easing,
      zoomStartPercent: Math.round(shot.zoomStart * 100),
      zoomEndPercent: Math.round(shot.zoomEnd * 100),
      startCamera: plan.start,
      endCamera: plan.end,
      startFramePercent: {
        x: Math.round(visibleRect(plan.start, session.imageWidth / session.imageHeight, frameRatioOf(shot.aspect)).x * 100),
        y: Math.round(visibleRect(plan.start, session.imageWidth / session.imageHeight, frameRatioOf(shot.aspect)).y * 100),
      },
      endSourcePixels: sourceRectPx(plan.end, session, shot.aspect),
      outputPixels: resolutionFor(shot.aspect, 3840),
      effects: shot.effects,
      framePrompt: frame,
      videoPrompt: video,
    };
  });
  return JSON.stringify({
    app: 'IMAGE-STUDIO · cinema',
    version: 1,
    exportedAt: new Date().toISOString(),
    note: 'All ten shots are crops and camera moves of the single source photograph below. No new imagery was generated.',
    source: {
      id: session.sourceId,
      fileName: session.sourceName,
      width: session.imageWidth,
      height: session.imageHeight,
    },
    subject: session.subject,
    focus: session.focus,
    foregroundMask: session.foreground,
    looks: session.looks,
    fxStrength: session.fxStrength,
    aspect: session.aspect,
    noteFromUser: session.note,
    shots,
  }, null, 2);
}

export function promptsTxt(session: CinemaSession, prompts: Array<{ shot: CinemaShot; frame: string; video: string }>): string {
  const head = [
    'CINEMATIC SHOTS — GOOGLE FLOW PROMPT PACK',
    `Source photograph: ${session.sourceName} (${session.imageWidth} × ${session.imageHeight} px)`,
    `Selected building: ${(session.subject.w * 100).toFixed(1)} % of width, left edge at ${(session.subject.x * 100).toFixed(1)} %, top at ${(session.subject.y * 100).toFixed(1)} %`,
    'All ten shots use this one photograph. Do not generate a different building.',
    '',
  ].join('\n');
  const body = prompts.map(({ shot, frame, video }) => {
    const preset = shotById(shot.shotId);
    return [
      '='.repeat(72),
      `${pad(preset.index)} — ${preset.name.toUpperCase()}  (${shot.aspect}, ${shot.duration}s)`,
      `Zoom ${Math.round(shot.zoomStart * 100)} % → ${Math.round(shot.zoomEnd * 100)} % · easing ${shot.easing} · effects: ${shot.effects.length ? shot.effects.join(', ') : 'none'}`,
      '',
      'GOOGLE FLOW PROMPT (image-to-video, attach the source photograph)',
      video,
      '',
      'STILL FRAME PROMPT (for a 4K end frame)',
      frame,
      '',
    ].join('\n');
  });
  return head + body.join('\n');
}

/** Saves every shot's end frame into IndexedDB next to its session. */
export async function persistFrames(rows: Array<{ name: string; blob: Blob }>): Promise<string[]> {
  const keys: string[] = [];
  for (const r of rows) {
    const key = `cineframe_${r.name.replace(/[^\w.-]+/g, '_')}_${Date.now().toString(36)}`;
    // replace on re-export instead of piling up tens of megabytes per session
    if (await getBlob(key)) await delBlob(key);
    await putBlob(key, r.blob);
    keys.push(key);
  }
  return keys;
}

export const PARALLAX_NOTE = '2.5D parallax uses the foreground mask you drew; without one, the lower band of the photograph becomes the nearest plane.';


