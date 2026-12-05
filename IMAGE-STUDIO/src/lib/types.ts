import type { StyleCategory } from '../data/styles';
import type { AspectId } from '../data/frames';
import type { AnimAspect, Duration } from '../data/animation';
import type { CinemaAspect, EasingId, Rect } from './cinema';

/** MODE A keeps the place, MODE B allows interpretation. Chosen per generation. */
export type PreservationMode = 'exact' | 'creative';

export interface Project {
  id: string;
  name: string;
  /** folder slug used for the export structure */
  slug: string;
  createdAt: number;
  updatedAt: number;
  notes?: string;
}

export interface SourceImage {
  id: string;
  projectId: string;
  fileName: string;
  /** object-store key for the stored blob */
  blobId: string;
  width: number;
  height: number;
  mime: string;
  bytes: number;
  createdAt: number;
  /** optional pre-rendered thumbnail (data URL, small) */
  thumb?: string;
}

export type ImageKind = 'styled' | 'frame' | 'manual';

export interface Variant {
  id: string;
  projectId: string;
  sourceId: string;
  sourceName: string;
  blobId: string;
  /** empty for manually imported images */
  styleId?: string;
  styleName: string;
  category: StyleCategory | 'frame' | 'manual';
  kind: ImageKind;
  name: string;
  prompt: string;
  mode: PreservationMode;
  aspect: AspectId;
  width: number;
  height: number;
  createdAt: number;
  /** 'manual' means the user supplied the file; nothing here was generated locally */
  origin: 'imported' | 'bundled';
  extraPrompt?: string;
  frameId?: string;
  tags?: string[];
  /** small data-URL preview for fast grids */
  thumb?: string;
}

export interface AnimationPrompt {
  id: string;
  projectId: string;
  sourceId: string;
  variantId?: string;
  imageName: string;
  cameraId: string;
  effectIds: string[];
  duration: Duration;
  aspect: AnimAspect;
  prompt: string;
  createdAt: number;
}

export interface Settings {
  theme: 'dark' | 'light';
  gridSize: 'sm' | 'md' | 'lg';
  defaultMode: PreservationMode;
  defaultAspect: AspectId;
  defaultVariants: number;
  showPrompts: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  gridSize: 'md',
  defaultMode: 'exact',
  defaultAspect: '16:9',
  defaultVariants: 1,
  showPrompts: true,
};

/* --------------------------------------------------------------- cinema --- */

/** One of the ten cinematic shots of a selected building. */
export interface CinemaShot {
  shotId: string;
  name: string;
  framePrompt: string;
  videoPrompt: string;
  effects: string[];
  duration: number;
  aspect: CinemaAspect;
  easing: EasingId;
  zoomStart: number;
  zoomEnd: number;
}

/**
 * A cinema setup: ONE source photograph, ONE selected building and the ten
 * shots derived from it. Everything needed to rebuild every frame is here.
 */
export interface CinemaSession {
  id: string;
  projectId: string;
  sourceId: string;
  sourceName: string;
  sourceBlobId: string;
  imageWidth: number;
  imageHeight: number;
  aspect: CinemaAspect;
  /** the selected building, normalised */
  subject: Rect;
  /** detail point for window / extreme detail shots, normalised */
  focus: { x: number; y: number };
  /** optional foreground polygon for 2.5D parallax */
  foreground: Array<{ x: number; y: number }> | null;
  looks: string[];
  fxStrength: number;
  note: string;
  shots: CinemaShot[];
  createdAt: number;
  updatedAt: number;
}
