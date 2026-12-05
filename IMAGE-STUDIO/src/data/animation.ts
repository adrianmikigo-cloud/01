/** Camera moves, atmosphere effects and formats for the Google Flow prompt generator. */

export interface CameraMove { id: string; name: string; text: string }
export const CAMERA_MOVES: CameraMove[] = [
  { id: 'slow-zoom-in', name: 'Slow Zoom In', text: 'a very slow, smooth zoom in towards the centre of the frame, constant speed, no shake' },
  { id: 'slow-zoom-out', name: 'Slow Zoom Out', text: 'a slow, steady zoom out revealing more of the surroundings, constant speed' },
  { id: 'dolly-in', name: 'Dolly In', text: 'a smooth dolly move pushing the camera forward through the space, gentle parallax on foreground elements' },
  { id: 'dolly-out', name: 'Dolly Out', text: 'a smooth dolly move pulling the camera backwards, foreground elements sliding past the lens' },
  { id: 'pan-left', name: 'Pan Left', text: 'a steady horizontal pan to the left, level horizon, no vertical drift' },
  { id: 'pan-right', name: 'Pan Right', text: 'a steady horizontal pan to the right, level horizon, no vertical drift' },
  { id: 'tilt-up', name: 'Tilt Up', text: 'a slow tilt upward from the ground towards the sky' },
  { id: 'tilt-down', name: 'Tilt Down', text: 'a slow tilt downward from the sky towards the ground plane' },
  { id: 'tracking', name: 'Tracking Shot', text: 'a lateral tracking shot travelling parallel to the scene, constant speed, natural parallax' },
  { id: 'crane-up', name: 'Crane Up', text: 'a smooth crane move rising vertically while keeping the subject framed' },
  { id: 'crane-down', name: 'Crane Down', text: 'a smooth crane move descending vertically towards the subject' },
  { id: 'orbit', name: 'Orbit Camera', text: 'a gentle orbit around the subject revealing its depth, constant radius' },
  { id: 'parallax', name: 'Parallax 2.5D', text: 'a subtle 2.5D parallax push with foreground, midground and background layers separating at different speeds' },
  { id: 'push-in', name: 'Cinematic Push In', text: 'a slow cinematic push in with a slight vertical drift and a breathing handheld quality' },
  { id: 'static', name: 'Static Camera', text: 'a completely locked-off static camera, no movement at all, only the scene itself moves' },
];

export interface FxDef { id: string; name: string; text: string; group: 'weather' | 'light' | 'life' | 'camera' }
export const EFFECTS: FxDef[] = [
  { id: 'rain', name: 'Rain', group: 'weather', text: 'fine rain falling with visible streaks, droplets on surfaces, gentle ripples in puddles' },
  { id: 'fog', name: 'Fog', group: 'weather', text: 'slow drifting fog layers that soften the distance and catch the light' },
  { id: 'clouds', name: 'Moving Clouds', group: 'weather', text: 'clouds drifting slowly across the sky with soft changing shadows below' },
  { id: 'wind', name: 'Wind', group: 'weather', text: 'a light breeze moving foliage, flags and loose fabric in a natural rhythm' },
  { id: 'light-rays', name: 'Light Rays', group: 'light', text: 'volumetric sun rays breaking through gaps and drifting dust in the light' },
  { id: 'shadows', name: 'Moving Shadows', group: 'light', text: 'shadows sliding across surfaces as the light source shifts' },
  { id: 'neon', name: 'Neon Flicker', group: 'light', text: 'a few neon signs flickering subtly with a soft electrical hum' },
  { id: 'reflections', name: 'Reflections', group: 'light', text: 'shimmering reflections rippling across glass and wet ground' },
  { id: 'traffic', name: 'Traffic Movement', group: 'life', text: 'cars and trams moving through the streets with realistic spacing and speed' },
  { id: 'people', name: 'Walking People', group: 'life', text: 'a few pedestrians walking naturally through the scene at believable speed' },
  { id: 'dof', name: 'Depth of Field', group: 'camera', text: 'a gentle rack focus with shallow depth of field and creamy bokeh on the background' },
  { id: 'particles', name: 'Atmospheric Particles', group: 'camera', text: 'floating dust, pollen or embers catching the light in slow motion' },
];

export const DURATIONS = [5, 8, 10, 15] as const;
export type Duration = (typeof DURATIONS)[number];
export const ANIM_ASPECTS = ['16:9', '9:16', '1:1'] as const;
export type AnimAspect = (typeof ANIM_ASPECTS)[number];

export const cameraMoveById = (id: string) => CAMERA_MOVES.find((c) => c.id === id);
export const effectById = (id: string) => EFFECTS.find((e) => e.id === id);
