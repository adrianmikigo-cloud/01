import {
  DEFAULT_CONFIG,
  LAYOUTS,
  STORAGE_KEYS,
  THEMES,
} from '../config/design-config.js';
import { escapeHtml, showToast } from './utils.js';

export function initCustomizer({ onLayoutChange, onThemeChange }) {
  const drawer = document.getElementById('customizerDrawer');
  const floatingBtn = document.getElementById('floatingCustomizerBtn');
  const floatingBadge = document.getElementById('floatingCustomizerCode');
  const closeBtn = document.getElementById('customizerCloseBtn');
  const resetBtn = document.getElementById('resetCustomizerBtn');
  const layoutGrid = document.getElementById('layoutPickerGrid');
  const themeGrid = document.getElementById('themePickerGrid');

  let activeLayout =
    document.documentElement.getAttribute('data-layout') || DEFAULT_CONFIG.layout;
  let activeTheme =
    document.documentElement.getAttribute('data-theme') || DEFAULT_CONFIG.theme;

  function renderOptions() {
    if (layoutGrid) {
      layoutGrid.innerHTML = LAYOUTS.map(
        (lay) => `
          <button
            type="button"
            class="layout-option ${lay.id === activeLayout ? 'is-active' : ''}"
            data-layout-opt="${escapeHtml(lay.id)}"
            aria-pressed="${lay.id === activeLayout}"
          >
            <div class="layout-option__thumb">${lay.thumbSvg}</div>
            <div class="layout-option__name">${escapeHtml(lay.code)} · ${escapeHtml(lay.name)}</div>
            <div class="layout-option__sub">${escapeHtml(lay.subtitle)}</div>
          </button>
        `
      ).join('');
    }

    if (themeGrid) {
      themeGrid.innerHTML = THEMES.map(
        (thm) => `
          <button
            type="button"
            class="theme-option ${thm.id === activeTheme ? 'is-active' : ''}"
            data-theme-opt="${escapeHtml(thm.id)}"
            aria-pressed="${thm.id === activeTheme}"
          >
            <div class="theme-swatches" aria-hidden="true">
              <span class="theme-swatch-dot swatch--${escapeHtml(thm.id)}-1"></span>
              <span class="theme-swatch-dot swatch--${escapeHtml(thm.id)}-2"></span>
              <span class="theme-swatch-dot swatch--${escapeHtml(thm.id)}-3"></span>
              <span class="theme-swatch-dot swatch--${escapeHtml(thm.id)}-4"></span>
            </div>
            <div class="layout-option__name">${escapeHtml(thm.code)} · ${escapeHtml(thm.name)}</div>
            <div class="layout-option__sub">${escapeHtml(thm.subtitle)}</div>
          </button>
        `
      ).join('');
    }

    updateFloatingLabel();
  }

  function updateFloatingLabel() {
    if (!floatingBadge) return;
    const lay = LAYOUTS.find((l) => l.id === activeLayout) || LAYOUTS[0];
    const thm = THEMES.find((t) => t.id === activeTheme) || THEMES[0];
    floatingBadge.textContent = `${lay.code}·${thm.code}`;
  }

  function applyLayout(layoutId, silent = false) {
    if (!LAYOUTS.some((l) => l.id === layoutId)) return;
    activeLayout = layoutId;
    document.documentElement.setAttribute('data-layout', layoutId);
    try {
      localStorage.setItem(STORAGE_KEYS.layout, layoutId);
    } catch {}
    renderOptions();
    onLayoutChange(layoutId);
    if (!silent) {
      const lay = LAYOUTS.find((l) => l.id === layoutId);
      showToast(`Układ: ${lay ? lay.name : layoutId}`);
    }
  }

  function applyTheme(themeId, silent = false) {
    if (!THEMES.some((t) => t.id === themeId)) return;
    activeTheme = themeId;
    document.documentElement.setAttribute('data-theme', themeId);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, themeId);
    } catch {}
    renderOptions();
    onThemeChange(themeId);
    if (!silent) {
      const thm = THEMES.find((t) => t.id === themeId);
      showToast(`Motyw kolorystyczny: ${thm ? thm.name : themeId}`);
    }
  }

  function resetToDefault() {
    applyLayout(DEFAULT_CONFIG.layout, true);
    applyTheme(DEFAULT_CONFIG.theme, true);
    showToast('Przywrócono domyślny wygląd: CREATIVE PREMIUM + DARK');
  }

  function open() {
    if (!drawer) return;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
  }

  function close() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  renderOptions();

  if (floatingBtn) floatingBtn.addEventListener('click', open);
  if (closeBtn) closeBtn.addEventListener('click', close);
  if (resetBtn) resetBtn.addEventListener('click', resetToDefault);

  if (drawer) {
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) close();
      const layBtn = e.target.closest('[data-layout-opt]');
      if (layBtn) {
        applyLayout(layBtn.getAttribute('data-layout-opt'));
        return;
      }
      const thmBtn = e.target.closest('[data-theme-opt]');
      if (thmBtn) {
        applyTheme(thmBtn.getAttribute('data-theme-opt'));
      }
    });
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-customizer]');
    if (trigger) open();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer?.classList.contains('is-open')) {
      close();
    }
  });

  return {
    getActiveLayout: () => activeLayout,
    getActiveTheme: () => activeTheme,
    applyLayout,
    applyTheme,
    resetToDefault,
    open,
    close,
  };
}
