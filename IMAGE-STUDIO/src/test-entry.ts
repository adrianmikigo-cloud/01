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
