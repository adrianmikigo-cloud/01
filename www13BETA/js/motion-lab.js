const STORAGE_KEY = 'kinetic13_beta_lab_v1';

const LAYOUTS = [
  { id: 'atelier', name: 'Atelier', note: 'Oryginalny, zbalansowany podział', preview: 'split' },
  { id: 'cinema', name: 'Kino', note: 'Pełnoekranowy kadr i mocny nagłówek', preview: 'hero' },
  { id: 'editorial', name: 'Editorial', note: 'Asymetria, typografia i rytm magazynu', preview: 'editorial' },
  { id: 'bento', name: 'Bento', note: 'Modułowa siatka kart', preview: 'bento' },
  { id: 'masonry', name: 'Masonry', note: 'Galeria o różnych proporcjach', preview: 'masonry' },
  { id: 'gallery', name: 'Galeria', note: 'Duże kadry, mniej interfejsu', preview: 'gallery' },
  { id: 'immersive', name: 'Immersive', note: 'Szerokie obrazy i rozdziały', preview: 'immersive' },
  { id: 'minimal', name: 'Minimal', note: 'Węższy rytm i więcej oddechu', preview: 'minimal' }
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
const DEFAULTS = { layout: 'atelier', palette: 'cyber-cyan', motion: 'cinematic', effects: DEFAULT_EFFECTS, intensity: 65 };
const html = document.documentElement;
const dialog = document.getElementById('motion-lab');
const backdrop = document.getElementById('motion-lab-backdrop');
const status = document.getElementById('lab-live-status');
const openers = document.querySelectorAll('[data-lab-open]');
const layoutsHost = document.getElementById('lab-layout-options');
const palettesHost = document.getElementById('lab-palette-options');
const motionsHost = document.getElementById('lab-motion-options');
let returnFocus = null;
let inertElements = [];
let state = readInitialState();

function safeReadStorage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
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
  return {
    layout: validOr(params.get('layout') || saved.layout, LAYOUTS, DEFAULTS.layout),
    palette: validOr(params.get('palette') || saved.palette, PALETTES, DEFAULTS.palette),
    motion: validOr(params.get('motion') || saved.motion, MOTIONS, DEFAULTS.motion),
    effects: Object.fromEntries(EFFECT_KEYS.map((key) => [
      key,
      enabledEffects ? enabledEffects.has(key) : Boolean(savedEffects[key] ?? DEFAULT_EFFECTS[key])
    ])),
    intensity: Number.isFinite(rawIntensity) ? Math.min(100, Math.max(0, Math.round(rawIntensity))) : DEFAULTS.intensity
  };
}

function renderOptions() {
  if (layoutsHost) {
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

function writeShareableUrl() {
  const url = new URL(location.href);
  url.searchParams.set('layout', state.layout);
  url.searchParams.set('palette', state.palette);
  url.searchParams.set('motion', state.motion);
  url.searchParams.set('effects', EFFECT_KEYS.filter((key) => state.effects[key]).join(','));
  url.searchParams.set('intensity', String(state.intensity));
  history.replaceState(null, '', url);
}

function applyState({ announce = false, persist = true } = {}) {
  const motionChanged = html.dataset.motion !== state.motion;
  const effectsSignature = EFFECT_KEYS.map((key) => `${key}:${state.effects[key] ? 1 : 0}`).join('|');
  const previousEffectsSignature = html.dataset.effects || '';
  const previousIntensity = Number(html.dataset.intensity);
  html.dataset.layout = state.layout;
  html.dataset.palette = state.palette;
  html.dataset.motion = state.motion;
  html.dataset.effects = effectsSignature;
  html.dataset.effectSpotlight = state.effects.spotlight ? 'on' : 'off';
  html.dataset.effectParallax = state.effects.parallax ? 'on' : 'off';
  html.dataset.effectGrain = state.effects.grain ? 'on' : 'off';
  html.dataset.effectAurora = state.effects.aurora ? 'on' : 'off';
  html.dataset.effectTransitions = state.effects.transitions ? 'on' : 'off';
  html.dataset.intensity = String(state.intensity);
  const intensity = state.intensity / 100;
  html.style.setProperty('--fx-intensity', intensity.toFixed(2));
  html.style.setProperty('--fx-grain-opacity', state.effects.grain ? (intensity * 0.12).toFixed(3) : '0');
  html.style.setProperty('--fx-aurora-opacity', state.effects.aurora ? (intensity * 0.4).toFixed(3) : '0');
  html.style.setProperty('--fx-spotlight-opacity', (intensity * 0.85).toFixed(3));
  const spotlight = document.getElementById('k-ambient-spotlight');
  if (spotlight) spotlight.style.opacity = state.effects.spotlight ? (intensity * 0.85).toFixed(3) : '0';
  if (previousEffectsSignature && (previousEffectsSignature !== effectsSignature || previousIntensity !== state.intensity)) {
    document.dispatchEvent(new CustomEvent('kinetic:effects-change', { detail: { ...state.effects, intensity: state.intensity } }));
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

  if (persist) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* prywatne okno */ }
    writeShareableUrl();
  }

  if (status && announce) {
    const layout = LAYOUTS.find((item) => item.id === state.layout)?.name;
    const palette = PALETTES.find((item) => item.id === state.palette)?.name;
    const motion = MOTIONS.find((item) => item.id === state.motion)?.name;
    const enabledCount = EFFECT_KEYS.filter((key) => state.effects[key]).length;
    status.textContent = `Podgląd: ${layout} · ${palette} · ${motion} · ${enabledCount} efektów, moc ${state.intensity}%. Link jest gotowy do skopiowania.`;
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
  state = { ...DEFAULTS, effects: { ...DEFAULT_EFFECTS } };
  applyState({ announce: true });
}

async function copyShareUrl() {
  if (!status) return;
  writeShareableUrl();
  try {
    await navigator.clipboard.writeText(location.href);
    status.textContent = 'Skopiowano link z układem, paletą, animacją, efektami i mocą.';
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

renderOptions();
applyState({ persist: false });
layoutsHost?.addEventListener('click', handleOptionClick);
palettesHost?.addEventListener('click', handleOptionClick);
motionsHost?.addEventListener('click', handleOptionClick);
dialog?.querySelector('.lab-effect-list')?.addEventListener('click', handleOptionClick);
openers.forEach((button) => button.addEventListener('click', openLab));
dialog?.querySelector('[data-lab-intensity]')?.addEventListener('input', (event) => {
  state.intensity = Number(event.target.value);
  applyState({ announce: true });
});
dialog?.querySelector('[data-lab-close]')?.addEventListener('click', closeLab);
backdrop?.addEventListener('click', closeLab);
dialog?.querySelector('[data-lab-reset]')?.addEventListener('click', resetLab);
dialog?.querySelector('[data-lab-copy]')?.addEventListener('click', copyShareUrl);

document.addEventListener('keydown', (event) => {
  trapFocus(event);
  if (event.key === 'Escape' && dialog?.getAttribute('aria-hidden') === 'false') closeLab();
  if (event.key.toLowerCase() === 'l' && !event.ctrlKey && !event.metaKey && !event.altKey &&
      !/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) && !event.target.isContentEditable) {
    if (dialog?.getAttribute('aria-hidden') === 'false') closeLab();
    else openLab();
  }
});
