/**
 * The CINEMATIC SHOTS library: 10 camera moves and 15 optional film effects.
 *
 * Only the rendering changes between shots — every one is built from the same
 * source photograph and writes a prompt that says so explicitly.
 */
import type { CinemaAspect, EasingId } from '../lib/cinema';

export type Motion =
  | 'static' | 'zoom-in' | 'zoom-out' | 'push' | 'pan-left' | 'pan-right'
  | 'tilt-up' | 'tilt-down' | 'reveal' | 'rack-focus' | 'action';

/** how the move is built from the selected building box */
export type PlanStyle = 'center-zoom' | 'drift' | 'pan-in' | 'tilt' | 'parallax' | 'rack-focus';

export interface ShotPreset {
  /** stable slug, used in file names and prompts */
  id: string;
  /** card number, 01..10 */
  index: number;
  name: string;
  accent: string;
  /** one-line summary for the card */
  summary: string;
  /** end framing, relative to the selected building box (1.35 = 35 % margin) */
  zoomEnd: number;
  /** opening framing: 0 = the whole photograph, 1 = the same framing as the end */
  zoomStart: number;
  /** how start/end are derived from the selected building box */
  plan: PlanStyle;
  /** kept for grouping in the UI */
  motion: Motion;
  /** best-suited frame aspect for this move */
  aspect: CinemaAspect;
  duration: number;
  easing: EasingId;
  depth: 'shallow' | 'medium' | 'deep';
  /** framing words for the prompt */
  framing: string;
  /** camera-move words for the prompt */
  cameraText: string;
  /** what must not happen, per shot */
  guard: string;
  /** default effect ids this shot turns on (never all of them) */
  effects: string[];
}

export const SHOTS: ShotPreset[] = [
  {
    id: 'slow-zoom-in', index: 1, name: 'Slow Zoom In', accent: '#6ea8fe',
    summary: 'Powolne, płynne zbliżenie na cały budynek',
    zoomStart: 0, zoomEnd: 2.2, plan: 'center-zoom', motion: 'action', aspect: '16:9', duration: 8, easing: 'in-out', depth: 'medium',
    framing: 'the whole landmark sits in the upper middle of the frame with the plaza and neighbouring buildings still readable around it',
    cameraText: 'a very slow, perfectly smooth zoom in towards the building, constant speed, no shake, no drift, horizon locked',
    guard: 'the building must keep its exact proportions and verticals, no perspective change beyond a gentle sensor push',
    effects: ['cinematic-light', 'film-grain'],
  },
  {
    id: 'extreme-detail-zoom', index: 2, name: 'Extreme Detail Zoom', accent: '#f5b74e',
    summary: 'Bardzo mocne zbliżenie na okno, balkon, fasadę',
    zoomStart: 0.55, zoomEnd: 7.4, plan: 'center-zoom', motion: 'action', aspect: '16:9', duration: 6, easing: 'out', depth: 'shallow',
    framing: 'a single architectural detail fills the frame — windows, mullions, stonework joints and cornices',
    cameraText: 'a confident, continuous zoom deep into the façade, ending on one characteristic detail, ending speed decelerating to a stop',
    guard: 'do not invent detail that is not in the photograph; keep the pattern, rhythm and spacing of windows identical',
    effects: ['depth-of-field', 'film-grain'],
  },
  {
    id: 'cinematic-crop-in', index: 3, name: 'Cinematic Crop In', accent: '#9d7bff',
    summary: 'Kadr zawęża się z otoczenia do jednego budynku',
    zoomStart: 0, zoomEnd: 3.0, plan: 'center-zoom', motion: 'action', aspect: '16:9', duration: 10, easing: 'in-out', depth: 'deep',
    framing: 'the move starts on the full original scene and narrows until only the selected building remains',
    cameraText: 'a slow, deliberate crop that tightens the frame from the wide original scene onto the chosen building',
    guard: 'reframe by cropping only — never stretch, squash or warp the source, keep the horizon level',
    effects: ['cinematic-light'],
  },
  {
    id: 'dolly-in', index: 4, name: 'Dolly In', accent: '#46d39a',
    summary: 'Filmowy najazd kamery — realny ruch, nie zwykły zoom',
    zoomStart: 0.4, zoomEnd: 2.5, plan: 'drift', motion: 'action', aspect: '16:9', duration: 8, easing: 'linear', depth: 'medium',
    framing: 'a low, determined approach to the building with the foreground street sliding past the lens',
    cameraText: 'a physical dolly move: the camera travels forward through space towards the building, foreground elements moving faster than the façade, gentle parallax',
    guard: 'this is a camera move, not a digital zoom — preserve realistic parallax and perspective compression',
    effects: ['parallax-2.5d', 'motion-blur'],
  },
  {
    id: 'pan-to-building', index: 5, name: 'Pan To Building', accent: '#6ea8fe',
    summary: 'Poziomy ruch kamery zatrzymany na budynku',
    zoomStart: 0.62, zoomEnd: 2.2, plan: 'pan-in', motion: 'action', aspect: '16:9', duration: 7, easing: 'in-out', depth: 'medium',
    framing: 'the building starts off-frame and settles on the right third with its base and roofline both visible',
    cameraText: 'a steady horizontal pan travelling across the image, decelerating and stopping exactly on the selected building',
    guard: 'the pan must stay on one continuous axis with no vertical drift and no rotation of the scene',
    effects: ['cinematic-light', 'motion-blur'],
  },
  {
    id: 'tilt-up', index: 6, name: 'Tilt Up', accent: '#ff9f6b',
    summary: 'Od dołu elewacji aż po dach',
    zoomStart: 0.34, zoomEnd: 2.4, plan: 'tilt', motion: 'action', aspect: '9:16', duration: 9, easing: 'smooth', depth: 'deep',
    framing: 'the shot begins on the base and entrance of the building and ends at the roof line, the full height revealed',
    cameraText: 'a smooth vertical tilt from the ground floor up the façade to the roof, perfectly level, no sideways drift',
    guard: 'verticals stay vertical; do not bend or stretch the tower to fit the frame',
    effects: ['atmospheric-haze', 'cinematic-light'],
  },
  {
    id: 'window-focus', index: 7, name: 'Window Focus', accent: '#c7a6ff',
    summary: 'Z całego budynku do konkretnego okna',
    zoomStart: 0.7, zoomEnd: 6.2, plan: 'rack-focus', motion: 'action', aspect: '16:9', duration: 7, easing: 'in-out', depth: 'shallow',
    framing: 'the move resolves into a clean detail crop of the selected window or balcony',
    cameraText: 'a slow move inwards that finishes with a soft focus pull, the chosen window snapping into sharpness while the rest of the façade falls out of focus',
    guard: 'keep window frames, sills and reflections physically consistent with the source photograph',
    effects: ['focus-pull', 'depth-of-field'],
  },
  {
    id: 'parallax-2.5d', index: 8, name: 'Parallax 2.5D', accent: '#7fd6c1',
    summary: 'Warstwy 2D ruszają się z różną prędkością',
    zoomStart: 0.55, zoomEnd: 2.1, plan: 'parallax', motion: 'action', aspect: '16:9', duration: 9, easing: 'linear', depth: 'deep',
    framing: 'foreground, building and distant skyline sit on separate depth planes',
    cameraText: 'a lateral push with 2.5D parallax: foreground elements shift fastest, the building moves at medium speed, the skyline barely moves',
    guard: 'split the photograph into depth layers, never repaint what is behind them; the silhouettes must stay identical',
    effects: ['parallax-2.5d', 'atmospheric-haze'],
  },
  {
    id: 'cinematic-reveal', index: 9, name: 'Cinematic Reveal', accent: '#ff6b9d',
    summary: 'Budynek odkrywany zza elementu pierwszego planu',
    zoomStart: 0.42, zoomEnd: 2.3, plan: 'pan-in', motion: 'action', aspect: '16:9', duration: 10, easing: 'in-out', depth: 'medium',
    framing: 'an existing foreground object — tree, lamp post, neighbouring block or vehicle — slides out of the way and uncovers the building',
    cameraText: 'a slow lateral reveal that clears the existing foreground occlusion and settles on the building',
    guard: 'only occluders already present in the photograph may be used; no new objects may be added',
    effects: ['cinematic-light'],
  },
  {
    id: 'final-hero', index: 10, name: 'Final Hero Shot', accent: '#f7d774',
    summary: 'Stabilny, elegancki kadr końcowy',
    zoomStart: 0.86, zoomEnd: 2.1, plan: 'center-zoom', motion: 'action', aspect: '16:9', duration: 6, easing: 'out', depth: 'shallow',
    framing: 'a poised hero frame on the building, sitting on a third, roofline and base both inside the frame',
    cameraText: 'an almost locked-off hero shot with only a whisper of a push in, perfectly stable, tripod solid',
    guard: 'no distortion, no wide-angle exaggeration; the architecture must read exactly like the photograph',
    effects: ['cinematic-light', 'film-grain'],
  },
];

export const shotById = (id: string): ShotPreset => SHOTS.find((s) => s.id === id) ?? SHOTS[0];

/* ------------------------------------------------------------- effects --- */

export type FxGroup = 'camera' | 'light' | 'atmosphere' | 'time';

export interface CinemaEffect {
  id: string;
  name: string;
  group: FxGroup;
  /** what the preview draws */
  text: string;
  /** what the prompt asks an animation model to do */
  prompt: string;
  /** 0..1 default strength */
  strength: number;
}

export const CINEMA_EFFECTS: CinemaEffect[] = [
  { id: 'slow-zoom-in', name: 'Slow Zoom In', group: 'camera', strength: 0.5,
    text: 'powolne zbliżenie', prompt: 'the camera pushes in slowly and smoothly towards the subject at a constant rate' },
  { id: 'slow-zoom-out', name: 'Slow Zoom Out', group: 'camera', strength: 0.5,
    text: 'powolne oddalenie', prompt: 'the camera pulls back slowly, revealing more of the surrounding city at a constant rate' },
  { id: 'smooth-push', name: 'Smooth Camera Push', group: 'camera', strength: 0.5,
    text: 'płynny najazd', prompt: 'a smooth, damped forward push with no jerk at the start or stop' },
  { id: 'cinematic-pan', name: 'Cinematic Pan', group: 'camera', strength: 0.5,
    text: 'filmowa panorama', prompt: 'a measured horizontal pan with a level horizon, decelerating into its final frame' },
  { id: 'tilt-up', name: 'Tilt Up', group: 'camera', strength: 0.5,
    text: 'pionowy przechył', prompt: 'a slow tilt upward along the façade, level and steady' },
  { id: 'tilt-down', name: 'Tilt Down', group: 'camera', strength: 0.5,
    text: 'przechył w dół', prompt: 'a slow tilt downward over the architecture and street below' },
  { id: 'focus-pull', name: 'Focus Pull', group: 'camera', strength: 0.5,
    text: 'przeciąganie ostrości', prompt: 'a rack focus from the foreground to the building, the chosen detail resolving into sharpness' },
  { id: 'depth-of-field', name: 'Depth of Field', group: 'camera', strength: 0.45,
    text: 'głębia ostrości', prompt: 'shallow depth of field with creamy, credible bokeh on the background' },
  { id: 'parallax-2.5d', name: '2.5D Parallax', group: 'camera', strength: 0.5,
    text: 'parallaksa 2.5D', prompt: '2.5D parallax across separated depth layers, foreground faster than the skyline' },
  { id: 'motion-blur', name: 'Motion Blur', group: 'camera', strength: 0.35,
    text: 'motion blur', prompt: 'natural motion blur on moving elements only, the architecture stays sharp' },
  { id: 'film-grain', name: 'Subtle Film Grain', group: 'light', strength: 0.3,
    text: 'ziarno filmowe', prompt: 'a fine, subtle 35 mm film grain across the whole frame, no digital noise' },
  { id: 'cinematic-light', name: 'Cinematic Light', group: 'light', strength: 0.4,
    text: 'filmowe światło', prompt: 'cinematic light: warm key light, cool shadow fill, gentle glow around highlights, same direction as the source' },
  { id: 'atmospheric-haze', name: 'Atmospheric Haze', group: 'atmosphere', strength: 0.3,
    text: 'mgiełka', prompt: 'soft atmospheric haze increasing with distance, deepening aerial perspective' },
  { id: 'day-to-night', name: 'Day to Night', group: 'time', strength: 0.45,
    text: 'dzień → noc', prompt: 'a gradual transition from the original daylight to blue-hour dusk, windows lighting up warmly, sky darkening, same buildings and layout' },
  { id: 'rain', name: 'Rain Overlay', group: 'atmosphere', strength: 0.4,
    text: 'deszcz', prompt: 'fine rain falling in visible streaks, wet reflective streets, droplets catching the light' },
];

export const effectById = (id: string): CinemaEffect | undefined => CINEMA_EFFECTS.find((e) => e.id === id);
export const FX_GROUP_LABEL: Record<FxGroup, string> = {
  camera: 'Camera', light: 'Light & texture', atmosphere: 'Atmosphere', time: 'Time of day',
};

export const DURATION_PRESETS = [4, 6, 8, 10, 12, 15] as const;
