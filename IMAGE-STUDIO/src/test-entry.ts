/** Aggregate entry used only by tests/run.mjs (bundled with esbuild). */
export {
  STYLES, CATEGORIES, stylesByCategory, styleById, categoryLabel,
} from './data/styles';
export { FRAMES, ASPECTS, frameById, aspectRatio } from './data/frames';
export { CAMERA_MOVES, EFFECTS, DURATIONS, cameraMoveById, effectById } from './data/animation';
export { buildStylePrompt, buildFramePrompt, buildAnimationPrompt, modeText, variantName } from './lib/prompts';
export { buildZip } from './lib/zip';
export { buildProjectZip } from './lib/export';
export { generationAvailable, generateImage, registerProvider, getProvider } from './lib/generator';
export { SHOTS as CINEMA_SHOTS, CINEMA_EFFECTS, DURATION_PRESETS } from './data/cinema';
export {
  CINEMA_ASPECTS, aspectRatioOf, baseFrame, cameraAt, cameraForRect, clampCamera,
  ease, lerpZoom, motionWords, retargetCamera, shotSize, shotSizeWords, visibleRect, zoomPercent,
} from './lib/cinema';
export { planShot, endRectFor, FPS } from './lib/cinemaPlan';
export { buildCinemaPrompt, shotStats, resolutionFor } from './lib/cinemaPrompt';
export { allConfigs, configFor, factorsFor, settingsOf, DEFAULT_SUBJECT, contextOfSession } from './lib/cinemaSession';
export { exportSize, projectJson, promptsTxt } from './lib/cinemaExport';
