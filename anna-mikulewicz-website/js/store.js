/**
 * STORE — einzige Quelle der Wahrheit für Layout & Theme.
 * Persistiert in localStorage und spiegelt den Zustand in die URL,
 * damit "FULL PREVIEW" per Link funktioniert (?layout=luxury&theme=navy-silver).
 */
import { DEFAULT_LAYOUT, LAYOUTS, getLayout } from '../config/layouts.js';
import { DEFAULT_THEME, THEMES, getTheme } from '../config/themes.js';

const STORAGE_KEY = 'lazza.design.v1';

const params = new URLSearchParams(window.location.search);

const readStored = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
};

const state = {
  layout: DEFAULT_LAYOUT,
  theme: DEFAULT_THEME,
  studioOpen: false
};

/* ---- Initialzustand: URL > localStorage > Standard ---- */
const stored = readStored();
const initialLayout = params.get('layout') || stored.layout || DEFAULT_LAYOUT;
const initialTheme = params.get('theme') || stored.theme || getLayout(initialLayout).defaultTheme || DEFAULT_THEME;

state.layout = getLayout(initialLayout).id;
state.theme = getTheme(initialTheme).id;

const listeners = new Set();

const emit = (reason = 'update') => {
  listeners.forEach((fn) => fn({ ...state }, reason));
};

const persist = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ layout: state.layout, theme: state.theme }));
  } catch {
    /* Speicher blockiert (Privatmodus) – dann eben ohne Persistenz */
  }
};

const syncUrl = () => {
  const url = new URL(window.location.href);
  url.searchParams.set('layout', state.layout);
  url.searchParams.set('theme', state.theme);
  window.history.replaceState({}, '', url);
};

const applyToDom = () => {
  document.documentElement.dataset.layout = state.layout;
  document.documentElement.dataset.theme = state.theme;
  document.documentElement.lang = 'de';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    if (bg) meta.setAttribute('content', bg);
  }
};

export const store = {
  getState: () => ({ ...state }),
  getLayout: () => getLayout(state.layout),
  getTheme: () => getTheme(state.theme),
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  setLayout(id, { silent = false } = {}) {
    const layout = getLayout(id);
    if (layout.id === state.layout) return;
    state.layout = layout.id;
    // Layouts bringen ein passendes Theme mit, außer der Nutzer hat bewusst eines gewählt
    if (!silent) state.theme = getTheme(layout.defaultTheme).id;
    persist();
    syncUrl();
    applyToDom();
    emit('layout');
  },
  setTheme(id) {
    const theme = getTheme(id);
    if (theme.id === state.theme) return;
    state.theme = theme.id;
    persist();
    syncUrl();
    applyToDom();
    emit('theme');
  },
  setStudio(open) {
    state.studioOpen = open;
    emit('studio');
  },
  reset() {
    state.layout = DEFAULT_LAYOUT;
    state.theme = getTheme(DEFAULT_LAYOUT).defaultTheme;
    persist();
    syncUrl();
    applyToDom();
    emit('reset');
  },
  applyToDom,
  LAYOUTS,
  THEMES
};
