import { initMenuSettings } from './menu-settings.js';
import { playIntroSequence } from './scroll-choreography.js';

const STORAGE_KEY = 'signal_form_beta_lab_v1';

const LAYOUTS = [
  { id: 'atelier', name: 'Atelier', note: 'Oryginalny, zbalansowany podział', preview: 'split' },
  { id: 'cinema', name: 'Kino', note: 'Pełnoekranowy kadr i mocny nagłówek', preview: 'hero' },
  { id: 'editorial', name: 'Editorial', note: 'Asymetria, typografia i rytm magazynu', preview: 'editorial' },
  { id: 'bento', name: 'Bento', note: 'Modułowa siatka kart', preview: 'bento' },
  { id: 'masonry', name: 'Masonry', note: 'Galeria o różnych proporcjach', preview: 'masonry' },
  { id: 'gallery', name: 'Galeria', note: 'Duże kadry, mniej interfejsu', preview: 'gallery' },
  { id: 'immersive', name: 'Immersive', note: 'Szerokie obrazy i rozdziały', preview: 'immersive' },
  { id: 'minimal', name: 'Minimal', note: 'Węższy rytm i więcej oddechu', preview: 'minimal' },
  { id: 'slider', name: 'Slider', note: 'Pełnoekranowa galeria · 10 kadrów do wyboru', preview: 'slider' }
];

const PALETTES = [
  { id: 'cyber-cyan', name: 'Cyber Cyan', note: 'Cyan · elektryczny fiolet', swatches: ['#04060c', '#00f0ff', '#8b5cf6'] },
  { id: 'ivory-vermillion', name: 'Ivory / Vermilion', note: 'Kość słoniowa · czerwień', swatches: ['#f3efe6', '#c83220', '#111114'] },
  { id: 'obsidian-gold', name: 'Obsidian Gold', note: 'Obsydian · szampańskie złoto', swatches: ['#0a0908', '#e4c997', '#c49b63'] },
  { id: 'arctic-silver', name: 'Arctic Silver', note: 'Lodowy błękit · srebro', swatches: ['#07111c', '#9de7ff', '#d7e2ee'] },
  { id: 'amber-midnight', name: 'Amber Midnight', note: 'Bursztyn · nocny granat', swatches: ['#090e19', '#ffbd59', '#ff735c'] },
  { id: 'acid-graphite', name: 'Acid Graphite', note: 'Kwaśna limonka · grafit', swatches: ['#111411', '#c4f36b', '#7acb83'] },
  { id: 'ultraviolet', name: 'Ultraviolet', note: 'Fuksja · atrament', swatches: ['#10091b', '#ff63d8', '#9a7cff'] },
  { id: 'jade-copper', name: 'Jade Copper', note: 'Jadeit · miedź', swatches: ['#081511', '#73e0b3', '#d69a68'] }
];

const MOTIONS = [
  { id: 'cinematic', name: 'Kinowy', note: 'Maski i spokojne wejścia', icon: '◒' },
  { id: 'spring', name: 'Sprężysty', note: 'Żywsze krzywe i reakcje kart', icon: '⌁' },
  { id: 'drift', name: 'Dryf', note: 'Delikatny ruch obrazu w hero', icon: '↗' },
  { id: 'glow', name: 'Świetlny', note: 'Poświata akcentów i krawędzi', icon: '✳' },
  { id: 'particles', name: 'Cząsteczki', note: 'Podkreślone światło w tle', icon: '⁙' },
  { id: 'quiet', name: 'Spokojny', note: 'Ograniczone ruchy i ozdobniki', icon: '—' }
];

const EFFECT_KEYS = ['spotlight', 'parallax', 'grain', 'aurora', 'transitions'];
const DEFAULT_EFFECTS = { spotlight: true, parallax: true, grain: false, aurora: false, transitions: true };
const DEFAULTS = {
  layout: 'atelier', palette: 'cyber-cyan', motion: 'cinematic',
  effects: DEFAULT_EFFECTS, intensity: 65, tempo: 100, compare: 'after',
  accessibility: { reducedMotion: false, highContrast: false }
};
const PRESETS = {
  cinematic: { layout: 'cinema', palette: 'obsidian-gold', motion: 'cinematic', effects: { spotlight: true, parallax: true, grain: true, aurora: false, transitions: true }, intensity: 78 },
  neon: { layout: 'immersive', palette: 'cyber-cyan', motion: 'particles', effects: { spotlight: true, parallax: true, grain: false, aurora: true, transitions: true }, intensity: 92 },
  editorial: { layout: 'editorial', palette: 'jade-copper', motion: 'drift', effects: { spotlight: true, parallax: true, grain: true, aurora: true, transitions: true }, intensity: 56 },
  accessible: { layout: 'minimal', palette: 'ivory-vermillion', motion: 'quiet', effects: { spotlight: false, parallax: false, grain: false, aurora: false, transitions: false }, intensity: 0, accessibility: { reducedMotion: true, highContrast: true } }
};
const DEVICE_SIZES = {
  desktop: { label: 'Desktop', width: 1440, height: 900 },
  tablet: { label: 'Tablet', width: 820, height: 1180 },
  mobile: { label: 'Telefon', width: 390, height: 844 }
};
const html = document.documentElement;
const dialog = document.getElementById('motion-lab');
const backdrop = document.getElementById('motion-lab-backdrop');
const status = document.getElementById('lab-live-status');
const openers = document.querySelectorAll('[data-lab-open]');
const layoutsHost = document.getElementById('lab-layout-options');
const palettesHost = document.getElementById('lab-palette-options');
const motionsHost = document.getElementById('lab-motion-options');
const deviceBackdrop = document.getElementById('lab-device-preview-backdrop');
const deviceDialog = document.getElementById('lab-device-preview');
const deviceStage = document.getElementById('lab-device-stage');
const deviceFrame = document.getElementById('lab-device-iframe');
const deviceFrameWrap = document.getElementById('lab-device-frame-wrap');
const deviceDimensions = document.getElementById('lab-device-dimensions');
let returnFocus = null;
let deviceReturnFocus = null;
let inertElements = [];
let deviceBackdropWasInert = true;
let selectedDevice = 'desktop';
let fpsRaf = null;
let fpsFrames = 0;
let fpsStart = 0;
let fpsEnabled = false;
let state = readInitialState();

function safeReadStorage() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
}

function validOr(value, options, fallback) {
  return options.some((option) => option.id === value) ? value : fallback;
}

function readInitialState() {
  const saved = safeReadStorage();
  const params = new URLSearchParams(location.search);
  const savedEffects = saved.effects && typeof saved.effects === 'object' ? saved.effects : DEFAULT_EFFECTS;
  const enabledEffects = params.has('effects')
    ? new Set(params.get('effects').split(',').filter((key) => EFFECT_KEYS.includes(key)))
    : null;
  const rawIntensity = Number(params.get('intensity') ?? saved.intensity ?? DEFAULTS.intensity);
  const rawTempo = Number(params.get('tempo') ?? saved.tempo ?? DEFAULTS.tempo);
  const savedAccessibility = saved.accessibility && typeof saved.accessibility === 'object' ? saved.accessibility : {};
  return {
    layout: validOr(params.get('layout') || saved.layout, LAYOUTS, DEFAULTS.layout),
    palette: validOr(params.get('palette') || saved.palette, PALETTES, DEFAULTS.palette),
    motion: validOr(params.get('motion') || saved.motion, MOTIONS, DEFAULTS.motion),
    effects: Object.fromEntries(EFFECT_KEYS.map((key) => [
      key,
      enabledEffects ? enabledEffects.has(key) : Boolean(savedEffects[key] ?? DEFAULT_EFFECTS[key])
    ])),
    intensity: Number.isFinite(rawIntensity) ? Math.min(100, Math.max(0, Math.round(rawIntensity))) : DEFAULTS.intensity,
    tempo: Number.isFinite(rawTempo) ? Math.min(150, Math.max(50, Math.round(rawTempo / 5) * 5)) : DEFAULTS.tempo,
    // Widok bazowy A/B jest podglądem, nie trwałą preferencją.
    compare: params.get('ab') === 'before' ? 'before' : 'after',
    accessibility: {
      reducedMotion: params.has('reduce') ? params.get('reduce') === '1' : Boolean(savedAccessibility.reducedMotion),
      highContrast: params.has('contrast') ? params.get('contrast') === 'high' : Boolean(savedAccessibility.highContrast)
    }
  };
}

function renderOptions() {
  if (layoutsHost) {
    const layoutSlider = document.querySelector('[data-layout-slider]');
    if (layoutSlider) layoutSlider.max = String(LAYOUTS.length - 1);
    layoutsHost.innerHTML = LAYOUTS.map((item) => `
      <button class="lab-layout-option" type="button" data-layout-option="${item.id}" aria-pressed="false" title="${item.note}">
        <span class="lab-layout-preview lab-layout-preview--${item.preview}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <span class="lab-option-name">${item.name}</span>
        <span class="lab-option-note">${item.note}</span>
      </button>
    `).join('');
  }
  if (palettesHost) {
    palettesHost.innerHTML = PALETTES.map((item) => `
      <button class="lab-palette-option" type="button" data-palette-option="${item.id}" aria-pressed="false" title="${item.note}">
        <span class="lab-swatches" aria-hidden="true">${item.swatches.map((color) => `<i style="--swatch:${color}"></i>`).join('')}</span>
        <span class="lab-option-name">${item.name}</span>
        <span class="lab-option-note">${item.note}</span>
      </button>
    `).join('');
  }
  if (motionsHost) {
    motionsHost.innerHTML = MOTIONS.map((item) => `
      <button class="lab-motion-option" type="button" data-motion-option="${item.id}" aria-pressed="false">
        <span class="lab-motion-icon" aria-hidden="true">${item.icon}</span>
        <span><strong>${item.name}</strong><small>${item.note}</small></span>
      </button>
    `).join('');
  }
}

function buildShareableUrl(base = location.href) {
  const url = new URL(base);
  url.searchParams.set('layout', state.layout);
  url.searchParams.set('palette', state.palette);
  url.searchParams.set('motion', state.motion);
  url.searchParams.set('effects', EFFECT_KEYS.filter((key) => state.effects[key]).join(','));
  url.searchParams.set('intensity', String(state.intensity));
  url.searchParams.set('tempo', String(state.tempo));
  url.searchParams.set('ab', state.compare);
  url.searchParams.set('reduce', state.accessibility.reducedMotion ? '1' : '0');
  url.searchParams.set('contrast', state.accessibility.highContrast ? 'high' : 'normal');
  return url;
}

function writeShareableUrl() {
  history.replaceState(null, '', buildShareableUrl());
}

function parseColor(color) {
  const hex = color.match(/^#([\da-f]{3}|[\da-f]{6})$/i)?.[1];
  if (hex) {
    const value = hex.length === 3 ? [...hex].map((digit) => digit + digit).join('') : hex;
    return [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16) / 255);
  }
  const rgb = color.match(/rgba?\(\s*([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)/i);
  if (!rgb) return null;
  return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])].map((value) => value / 255);
}

function relativeLuminance(channels) {
  const linear = channels.map((channel) => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
  return .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2];
}

function contrastRatio(foreground, background) {
  const fg = parseColor(foreground);
  const bg = parseColor(background);
  if (!fg || !bg) return null;
  const values = [relativeLuminance(fg), relativeLuminance(bg)].sort((a, b) => b - a);
  return (values[0] + .05) / (values[1] + .05);
}

function updateContrastReadout() {
  const output = document.getElementById('lab-contrast-readout');
  if (!output) return;
  const styles = getComputedStyle(html);
  const textRatio = contrastRatio(styles.getPropertyValue('--text-main').trim(), styles.getPropertyValue('--bg-base').trim());
  const softRatio = contrastRatio(styles.getPropertyValue('--text-soft').trim(), styles.getPropertyValue('--bg-base').trim());
  const accentRatio = contrastRatio(styles.getPropertyValue('--accent').trim(), styles.getPropertyValue('--bg-base').trim());
  if ([textRatio, softRatio, accentRatio].some((ratio) => ratio === null)) {
    output.textContent = 'Nie można obliczyć kontrastu dla bieżących tokenów.';
    return;
  }
  const format = (ratio) => `${ratio.toFixed(1)}:1`;
  const meets = textRatio >= 4.5 && softRatio >= 4.5;
  output.textContent = `Na tle bazowym: tekst ${format(textRatio)} · pomocniczy ${format(softRatio)} · akcent ${format(accentRatio)}${meets ? ' · tekst spełnia AA' : ' · tekst poniżej AA'}`;
  output.dataset.contrastPass = meets ? 'true' : 'false';
}

function applyState({ announce = false, persist = true } = {}) {
  const activeMotion = state.compare === 'before' ? 'quiet' : state.motion;
  const motionChanged = html.dataset.motion !== activeMotion;
  const effectsSignature = EFFECT_KEYS.map((key) => `${key}:${state.effects[key] ? 1 : 0}`).join('|');
  const previousEffectsSignature = html.dataset.effects || '';
  const previousIntensity = Number(html.dataset.intensity);
  const previousCompare = html.dataset.abMode || '';
  const previousReducedMotion = html.dataset.previewReducedMotion || 'off';
  const previousContrast = html.dataset.contrast || 'normal';
  html.dataset.layout = state.layout;
  html.dataset.palette = state.palette;
  html.dataset.motion = activeMotion;
  html.dataset.selectedMotion = state.motion;
  html.dataset.abMode = state.compare;
  html.dataset.previewReducedMotion = state.accessibility.reducedMotion ? 'on' : 'off';
  html.dataset.contrast = state.accessibility.highContrast ? 'high' : 'normal';
  html.dataset.effects = effectsSignature;
  html.dataset.effectSpotlight = state.effects.spotlight ? 'on' : 'off';
  html.dataset.effectParallax = state.effects.parallax ? 'on' : 'off';
  html.dataset.effectGrain = state.effects.grain ? 'on' : 'off';
  html.dataset.effectAurora = state.effects.aurora ? 'on' : 'off';
  html.dataset.effectTransitions = state.effects.transitions ? 'on' : 'off';
  html.dataset.intensity = String(state.intensity);
  html.dataset.tempo = String(state.tempo);
  html.style.setProperty('--motion-tempo', (state.tempo / 100).toFixed(2));
  const intensity = state.intensity / 100;
  html.style.setProperty('--fx-intensity', intensity.toFixed(2));
  html.style.setProperty('--fx-grain-opacity', state.effects.grain ? (intensity * 0.12).toFixed(3) : '0');
  html.style.setProperty('--fx-aurora-opacity', state.effects.aurora ? (intensity * 0.4).toFixed(3) : '0');
  html.style.setProperty('--fx-spotlight-opacity', (intensity * 0.85).toFixed(3));
  const spotlight = document.getElementById('k-ambient-spotlight');
  if (spotlight) spotlight.style.opacity = state.effects.spotlight ? (intensity * 0.85).toFixed(3) : '0';
  if (previousEffectsSignature && (previousEffectsSignature !== effectsSignature || previousIntensity !== state.intensity || previousCompare !== state.compare)) {
    document.dispatchEvent(new CustomEvent('kinetic:effects-change', { detail: { ...state.effects, intensity: state.intensity, compare: state.compare } }));
  }
  if (previousReducedMotion !== html.dataset.previewReducedMotion || previousContrast !== html.dataset.contrast) {
    document.dispatchEvent(new CustomEvent('kinetic:accessibility-change', { detail: { ...state.accessibility } }));
  }
  const badge = document.getElementById('active-variant-badge');
  const badgePrefix = badge?.textContent.split(' · ')[0];
  const paletteLabel = PALETTES.find((item) => item.id === state.palette)?.name;
  if (badge && badgePrefix && paletteLabel) badge.textContent = `${badgePrefix} · ${paletteLabel}`;
  if (motionChanged) {
    document.dispatchEvent(new CustomEvent('kinetic:motion-change', { detail: state.motion }));
  }

  document.querySelectorAll('[data-layout-option]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.layoutOption === state.layout ? 'true' : 'false');
  });
  document.querySelectorAll('[data-palette-option]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.paletteOption === state.palette ? 'true' : 'false');
  });
  document.querySelectorAll('[data-motion-option]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.motionOption === state.motion ? 'true' : 'false');
  });
  document.querySelectorAll('[data-effect-toggle]').forEach((button) => {
    button.setAttribute('aria-checked', state.effects[button.dataset.effectToggle] ? 'true' : 'false');
  });
  const intensityInput = document.getElementById('lab-intensity');
  const intensityOutput = document.getElementById('lab-intensity-value');
  if (intensityInput) intensityInput.value = String(state.intensity);
  if (intensityOutput) intensityOutput.value = `${state.intensity}%`;
  document.querySelectorAll('[data-motion-tempo]').forEach((input) => { input.value = String(state.tempo); });
  document.querySelectorAll('[data-tempo-value]').forEach((output) => { output.value = `${state.tempo}%`; });
  const layoutIndex = LAYOUTS.findIndex((item) => item.id === state.layout);
  const layoutSlider = document.querySelector('[data-layout-slider]');
  const layoutOutput = document.getElementById('lab-layout-value');
  if (layoutSlider) layoutSlider.value = String(Math.max(0, layoutIndex));
  if (layoutOutput) layoutOutput.value = `${LAYOUTS[Math.max(0, layoutIndex)].name} · ${layoutIndex + 1} / ${LAYOUTS.length}`;
  document.querySelectorAll('[data-a11y-toggle]').forEach((button) => {
    button.setAttribute('aria-checked', state.accessibility[button.dataset.a11yToggle] ? 'true' : 'false');
  });
  const compareButton = document.querySelector('[data-lab-compare]');
  if (compareButton) {
    compareButton.setAttribute('aria-pressed', state.compare === 'before' ? 'true' : 'false');
    compareButton.textContent = state.compare === 'before' ? 'A/B · pokaż B (efekty)' : 'A/B · pokaż A (bazowy)';
  }
  syncMotionAvailability();
  updateContrastReadout();
  syncDevicePreviewControls();

  if (persist) {
    const { compare, ...preferences } = state;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)); } catch { /* prywatne okno */ }
    writeShareableUrl();
  }

  if (status && announce) {
    const layout = LAYOUTS.find((item) => item.id === state.layout)?.name;
    const palette = PALETTES.find((item) => item.id === state.palette)?.name;
    const motion = MOTIONS.find((item) => item.id === state.motion)?.name;
    const enabledCount = EFFECT_KEYS.filter((key) => state.effects[key]).length;
    status.textContent = `Podgląd: ${layout} · ${palette} · ${motion} · ${enabledCount} efektów, moc ${state.intensity}%, tempo ${state.tempo}%. Link jest gotowy do skopiowania.`;
  }
}

function openLab() {
  if (!dialog || !backdrop) return;
  returnFocus = document.activeElement;
  inertElements = [...document.body.children]
    .filter((element) => element !== dialog && element !== backdrop)
    .map((element) => ({ element, wasInert: element.inert }));
  inertElements.forEach(({ element }) => { element.inert = true; });
  backdrop.hidden = false;
  dialog.inert = false;
  dialog.setAttribute('aria-hidden', 'false');
  html.classList.add('lab-open');
  requestAnimationFrame(() => {
    backdrop.classList.add('is-open');
    dialog.classList.add('is-open');
    dialog.querySelector('[data-lab-close]')?.focus();
  });
}

function closeLab() {
  if (!dialog || !backdrop) return;
  if (fpsEnabled) setFpsEnabled(false);
  backdrop.classList.remove('is-open');
  dialog.classList.remove('is-open');
  dialog.setAttribute('aria-hidden', 'true');
  dialog.inert = true;
  inertElements.forEach(({ element, wasInert }) => { element.inert = wasInert; });
  inertElements = [];
  html.classList.remove('lab-open');
  window.setTimeout(() => { backdrop.hidden = true; }, 240);
  returnFocus?.focus?.();
}

function syncDevicePreviewControls() {
  document.querySelectorAll('[data-device-size]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.deviceSize === selectedDevice ? 'true' : 'false');
  });
}

function refreshDevicePreview() {
  if (!deviceFrame) return;
  const url = buildShareableUrl();
  url.searchParams.set('devicePreview', '1');
  deviceFrame.src = url.toString();
}

function setDevicePreview(sizeKey, { reload = true } = {}) {
  const size = DEVICE_SIZES[sizeKey];
  if (!size || !deviceStage || !deviceFrame || !deviceFrameWrap) return;
  selectedDevice = sizeKey;
  const availableWidth = Math.max(1, deviceStage.clientWidth - 28);
  const availableHeight = Math.max(1, deviceStage.clientHeight - 28);
  const scale = Math.min(1, availableWidth / size.width, availableHeight / size.height);
  deviceFrame.style.width = `${size.width}px`;
  deviceFrame.style.height = `${size.height}px`;
  deviceFrame.style.transform = `scale(${scale})`;
  deviceFrameWrap.style.width = `${Math.round(size.width * scale)}px`;
  deviceFrameWrap.style.height = `${Math.round(size.height * scale)}px`;
  if (deviceDimensions) deviceDimensions.textContent = `${size.label} · ${size.width} × ${size.height} CSS px${scale < 1 ? ` · podgląd ×${scale.toFixed(2)}` : ''}`;
  syncDevicePreviewControls();
  if (reload) refreshDevicePreview();
}

function openDevicePreview() {
  if (!deviceBackdrop || !deviceDialog) return;
  deviceReturnFocus = document.activeElement;
  deviceBackdropWasInert = deviceBackdrop.inert;
  deviceBackdrop.hidden = false;
  deviceBackdrop.inert = false;
  deviceDialog.inert = false;
  deviceDialog.setAttribute('aria-hidden', 'false');
  if (dialog) dialog.inert = true;
  html.classList.add('device-preview-open');
  requestAnimationFrame(() => {
    setDevicePreview(selectedDevice, { reload: true });
    deviceDialog.querySelector('[data-device-close]')?.focus();
  });
}

function closeDevicePreview() {
  if (!deviceBackdrop || !deviceDialog || deviceBackdrop.hidden) return;
  deviceBackdrop.hidden = true;
  deviceBackdrop.inert = deviceBackdropWasInert;
  deviceDialog.inert = true;
  deviceDialog.setAttribute('aria-hidden', 'true');
  if (dialog?.getAttribute('aria-hidden') === 'false') dialog.inert = false;
  html.classList.remove('device-preview-open');
  deviceReturnFocus?.focus?.();
}

function applyPreset(name) {
  const preset = PRESETS[name];
  if (!preset) return;
  state = {
    ...state,
    ...preset,
    effects: { ...preset.effects },
    accessibility: { ...DEFAULTS.accessibility, ...(preset.accessibility || {}) },
    compare: 'after'
  };
  applyState({ announce: true });
}

function randomizeState() {
  const randomFrom = (items) => items[Math.floor(Math.random() * items.length)];
  const keys = [...EFFECT_KEYS].sort(() => Math.random() - .5);
  const effectCount = 2 + Math.floor(Math.random() * 4);
  state = {
    ...state,
    layout: randomFrom(LAYOUTS).id,
    palette: randomFrom(PALETTES).id,
    motion: randomFrom(MOTIONS.filter((item) => item.id !== 'quiet')).id,
    effects: Object.fromEntries(EFFECT_KEYS.map((key) => [key, keys.slice(0, effectCount).includes(key)])),
    intensity: 35 + Math.floor(Math.random() * 66),
    compare: 'after',
    accessibility: { reducedMotion: false, highContrast: false }
  };
  applyState({ announce: true });
}

function toggleCompare() {
  state.compare = state.compare === 'before' ? 'after' : 'before';
  applyState({ announce: true });
}

function toggleAccessibility(key) {
  if (!Object.prototype.hasOwnProperty.call(state.accessibility, key)) return;
  state.accessibility[key] = !state.accessibility[key];
  applyState({ announce: true });
}

function fpsFrame(timestamp) {
  if (!fpsEnabled || document.hidden) {
    fpsRaf = null;
    return;
  }
  if (!fpsStart) fpsStart = timestamp;
  fpsFrames += 1;
  const elapsed = timestamp - fpsStart;
  if (elapsed >= 1000) {
    const output = document.getElementById('lab-fps-value');
    if (output) output.textContent = `${Math.round((fpsFrames * 1000) / elapsed)} FPS`;
    fpsFrames = 0;
    fpsStart = timestamp;
  }
  fpsRaf = requestAnimationFrame(fpsFrame);
}

function setFpsEnabled(enabled) {
  fpsEnabled = enabled;
  const button = document.querySelector('[data-lab-fps]');
  const output = document.getElementById('lab-fps-value');
  button?.setAttribute('aria-pressed', enabled ? 'true' : 'false');
  if (button) button.textContent = enabled ? 'Wyłącz pomiar FPS' : 'Włącz pomiar FPS';
  if (!enabled) {
    if (fpsRaf !== null) cancelAnimationFrame(fpsRaf);
    fpsRaf = null;
    fpsFrames = 0;
    fpsStart = 0;
    if (output) output.textContent = '— FPS';
  } else if (!document.hidden && fpsRaf === null) {
    fpsRaf = requestAnimationFrame(fpsFrame);
  }
}

function handleOptionClick(event) {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.layoutOption) state.layout = button.dataset.layoutOption;
  if (button.dataset.paletteOption) state.palette = button.dataset.paletteOption;
  if (button.dataset.motionOption) state.motion = button.dataset.motionOption;
  if (button.dataset.effectToggle) {
    const key = button.dataset.effectToggle;
    if (EFFECT_KEYS.includes(key)) state.effects[key] = !state.effects[key];
  }
  applyState({ announce: true });
}

function resetLab() {
  resetMenuSettings();
  state = { ...DEFAULTS, effects: { ...DEFAULT_EFFECTS }, accessibility: { ...DEFAULTS.accessibility } };
  applyState({ announce: true });
}

async function copyShareUrl() {
  if (!status) return;
  writeShareableUrl();
  try {
    await navigator.clipboard.writeText(location.href);
    status.textContent = 'Skopiowano link z układem, paletą, animacją, efektami, mocą i tempem.';
  } catch {
    status.textContent = 'Nie udało się skopiować automatycznie — skopiuj adres z paska przeglądarki.';
  }
}

function trapFocus(event) {
  if (!dialog || dialog.getAttribute('aria-hidden') === 'true' || event.key !== 'Tab') return;
  const focusable = [...dialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter((element) => !element.closest('[inert]'));
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

const systemReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionNote = document.querySelector('[data-motion-note]');
const resumeMotion = document.querySelector('[data-motion-resume]');
const replayButtons = document.querySelectorAll('[data-showcase-replay]');

function syncMotionAvailability() {
  const systemReduced = systemReducedMotion.matches;
  const pausedInLab = state.compare === 'before' || state.motion === 'quiet' || state.accessibility.reducedMotion;
  if (motionNote) motionNote.textContent = systemReduced
    ? 'Animacje są ograniczone przez ustawienie systemowe „Ogranicz ruch”.'
    : pausedInLab ? 'Animacje są wstrzymane przez ustawienia Motion Lab.'
    : 'Animacje są dekoracyjne i respektują systemowe ustawienie „Ogranicz ruch”.';
  if (resumeMotion) resumeMotion.hidden = systemReduced || !pausedInLab;
  replayButtons.forEach((button) => { button.disabled = systemReduced || pausedInLab; });
}

systemReducedMotion.addEventListener('change', syncMotionAvailability);
resumeMotion?.addEventListener('click', () => {
  if (systemReducedMotion.matches) return;
  state.compare = 'after';
  if (state.motion === 'quiet') state.motion = DEFAULTS.motion;
  state.accessibility.reducedMotion = false;
  applyState({ announce: true });
  replayButtons[0]?.focus({ preventScroll: true });
});

const resetMenuSettings = initMenuSettings();
renderOptions();
applyState({ persist: false });
layoutsHost?.addEventListener('click', handleOptionClick);
palettesHost?.addEventListener('click', handleOptionClick);
motionsHost?.addEventListener('click', handleOptionClick);
dialog?.querySelector('.lab-effect-list')?.addEventListener('click', handleOptionClick);
openers.forEach((button) => button.addEventListener('click', openLab));
dialog?.querySelector('[data-lab-compare]')?.addEventListener('click', toggleCompare);
dialog?.querySelector('[data-lab-random]')?.addEventListener('click', randomizeState);
dialog?.querySelector('[data-lab-replay]')?.addEventListener('click', () => {
  closeLab();
  window.scrollTo({ top: 0, behavior: state.accessibility.reducedMotion ? 'auto' : 'smooth' });
  window.setTimeout(() => playIntroSequence({ quick: false }), 360);
});
dialog?.querySelector('[data-lab-device-open]')?.addEventListener('click', openDevicePreview);
dialog?.querySelectorAll('[data-lab-preset]').forEach((button) => {
  button.addEventListener('click', () => applyPreset(button.dataset.labPreset));
});
dialog?.querySelectorAll('[data-a11y-toggle]').forEach((button) => {
  button.addEventListener('click', () => toggleAccessibility(button.dataset.a11yToggle));
});
dialog?.querySelector('[data-lab-fps]')?.addEventListener('click', () => setFpsEnabled(!fpsEnabled));
dialog?.querySelector('[data-lab-intensity]')?.addEventListener('input', (event) => {
  state.intensity = Number(event.target.value);
  applyState({ announce: true });
});
document.querySelectorAll('[data-motion-tempo]').forEach((input) => input.addEventListener('input', (event) => {
  state.tempo = Number(event.target.value);
  applyState({ announce: true });
}));
dialog?.querySelector('[data-layout-slider]')?.addEventListener('input', (event) => {
  const layout = LAYOUTS[Number(event.target.value)];
  if (layout) { state.layout = layout.id; applyState({ announce: true }); }
});
dialog?.querySelector('[data-lab-close]')?.addEventListener('click', closeLab);
backdrop?.addEventListener('click', closeLab);
dialog?.querySelector('[data-lab-reset]')?.addEventListener('click', resetLab);
dialog?.querySelector('[data-lab-copy]')?.addEventListener('click', copyShareUrl);
deviceDialog?.querySelectorAll('[data-device-size]')?.forEach((button) => {
  button.addEventListener('click', () => setDevicePreview(button.dataset.deviceSize));
});
deviceDialog?.querySelector('[data-device-refresh]')?.addEventListener('click', refreshDevicePreview);
deviceDialog?.querySelector('[data-device-close]')?.addEventListener('click', closeDevicePreview);
deviceBackdrop?.addEventListener('click', (event) => {
  if (event.target === deviceBackdrop) closeDevicePreview();
});
window.addEventListener('resize', () => {
  if (deviceBackdrop && !deviceBackdrop.hidden) setDevicePreview(selectedDevice, { reload: false });
}, { passive: true });
replayButtons.forEach((button) => button.addEventListener('click', () => {
  const card = button.closest('[data-demo-card]');
  if (!card) return;
  card.classList.remove('is-replaying');
  void card.offsetWidth;
  card.classList.add('is-replaying');
  window.setTimeout(() => card.classList.remove('is-replaying'), 1100);
}));
document.addEventListener('visibilitychange', () => {
  if (!fpsEnabled) return;
  if (document.hidden) {
    if (fpsRaf !== null) cancelAnimationFrame(fpsRaf);
    fpsRaf = null;
  } else if (fpsRaf === null) {
    fpsStart = 0;
    fpsRaf = requestAnimationFrame(fpsFrame);
  }
});

document.addEventListener('keydown', (event) => {
  if (deviceBackdrop && !deviceBackdrop.hidden) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDevicePreview();
      return;
    }
    if (event.key === 'Tab') {
      const focusable = [...deviceDialog.querySelectorAll('button:not([disabled]), iframe, [href], [tabindex]:not([tabindex="-1"])')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  }
  trapFocus(event);
  if (event.key === 'Escape' && dialog?.getAttribute('aria-hidden') === 'false') closeLab();
  if (deviceBackdrop && !deviceBackdrop.hidden) return;
  if (event.key.toLowerCase() === 'l' && !event.ctrlKey && !event.metaKey && !event.altKey &&
      !/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) && !event.target.isContentEditable) {
    if (dialog?.getAttribute('aria-hidden') === 'false') closeLab();
    else openLab();
  }
});
