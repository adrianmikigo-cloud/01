import type { StyleDef } from '../data/styles';
import type { FrameDef } from '../data/frames';
import type { CameraMove, FxDef, AnimAspect, Duration } from '../data/animation';
import type { PreservationMode } from './types';

const MODE_A = 'EXACT LOCATION PRESERVATION: keep the architecture, building placement, street layout, object proportions, perspective and every recognisable landmark exactly as in the source photograph. Change only the visual rendering style. Do not invent, move, remove or restyle any structure.';
const MODE_B = 'CREATIVE INTERPRETATION: keep the main subject and the identity of the place, but you may freely reinterpret details, lighting, density and atmosphere in the chosen style.';

export const modeText = (mode: PreservationMode): string => (mode === 'exact' ? MODE_A : MODE_B);

export interface StylePromptArgs {
  style: StyleDef;
  mode: PreservationMode;
  aspect: string;
  resolution: string;
  extra?: string;
  variants?: number;
  imageName?: string;
}

/** The prompt handed to an image model, or copied to the clipboard. */
export function buildStylePrompt(a: StylePromptArgs): string {
  const parts = [
    `Restyle the attached source photograph${a.imageName ? ` "${a.imageName}"` : ''} in ${a.style.name.toLowerCase()} style.`,
    modeText(a.mode),
    `Style direction: ${a.style.prompt}`,
    `Framing: ${a.aspect} aspect ratio at ${a.resolution}, no stretching, no letterboxing, no cropping of key landmarks, natural perspective.`,
    'Preserve the original composition, horizon and camera position. High detail, no text, no watermark, no borders, no collage.',
  ];
  if (a.extra?.trim()) parts.push(`Additional direction: ${a.extra.trim()}`);
  if (a.variants && a.variants > 1) parts.push(`Produce ${a.variants} visually distinct variations of this single interpretation.`);
  return parts.join('\n\n');
}

export interface FramePromptArgs {
  frame: FrameDef;
  mode: PreservationMode;
  resolution: string;
  extra?: string;
  imageName?: string;
}

export function buildFramePrompt(a: FramePromptArgs): string {
  const parts = [
    `Reframe the attached photograph${a.imageName ? ` "${a.imageName}"` : ''} as a ${a.frame.name.toLowerCase()}.`,
    `Camera: ${a.frame.shotSize}. ${a.frame.framing}.`,
    modeText(a.mode),
    `Output ${a.frame.aspect} at ${a.resolution}. Reframe by cropping or by moving the virtual camera — never stretch, squash or warp the image, and keep verticals vertical where the source has them.`,
    'Keep the same lighting, palette and time of day as the source. No text, no watermark, no collage.',
  ];
  if (a.extra?.trim()) parts.push(`Additional direction: ${a.extra.trim()}`);
  return parts.join('\n\n');
}

export interface AnimationPromptArgs {
  imageName: string;
  camera: CameraMove;
  effects: FxDef[];
  duration: Duration;
  aspect: AnimAspect;
  motionStrength?: 'subtle' | 'natural' | 'bold';
  extra?: string;
}

/** Full English prompt for Google Flow (image-to-video). */
export function buildAnimationPrompt(a: AnimationPromptArgs): string {
  const strength = a.motionStrength ?? 'natural';
  const strengthText = strength === 'subtle'
    ? 'Keep all movement very subtle and slow, as if the shot were on a fluid head.'
    : strength === 'bold'
      ? 'Allow confident, clearly visible movement while keeping it physically plausible.'
      : 'Movement should feel natural and cinematic, never fast or jittery.';

  const fx = a.effects.length
    ? `Atmosphere and life: ${a.effects.map((e) => e.text).join('; ')}.`
    : 'Atmosphere: keep the scene calm, with only the lightest ambient movement.';

  const parts = [
    `Animate the attached still image "${a.imageName}" as a ${a.duration}-second cinematic shot in ${a.aspect}.`,
    `Camera movement: ${a.camera.text}.`,
    fx,
    strengthText,
    'Lock the geometry of the scene: buildings, streets and landmarks keep their exact shape, position and perspective for the whole shot. No morphing, no warping, no new structures, no cuts, no scene changes, no text overlays.',
    `Duration ${a.duration} seconds, ${a.aspect}, 24 fps, smooth motion blur, stable horizon, consistent lighting across the whole clip, loop-friendly start and end framing.`,
  ];
  if (a.extra?.trim()) parts.push(`Additional direction: ${a.extra.trim()}`);
  return parts.join('\n\n');
}

/** Short human label for a variant, used in files and the gallery. */
export function variantName(style: StyleDef, index: number, total: number): string {
  const base = style.name.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return total > 1 ? `${base}-v${index + 1}` : base;
}
