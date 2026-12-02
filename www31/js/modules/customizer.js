/* =========================================================================
   VISUAL CUSTOMIZATION PANEL — 8 LAYOUTS × 7 COLOR THEMES (56 COMBINATIONS)
========================================================================= */

import {
  DEFAULT_LAYOUT,
  DEFAULT_THEME,
  LAYOUTS,
  STORAGE_KEYS,
  THEMES,
} from '../config/design-config.js';

function renderLayoutWireframeSvg(type) {
  switch (type) {
    case 'dark-combat':
      return `<svg viewBox="0 0 120 44" fill="none" class="layout-opt-btn__wireframe" aria-hidden="true">
        <polygon points="4,4 68,4 62,40 4,40" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.5"/>
        <polygon points="72,4 116,4 116,20 70,20" fill="currentColor" fill-opacity="0.55"/>
        <polygon points="69,24 116,24 116,40 66,40" fill="currentColor" fill-opacity="0.35"/>
      </svg>`;
    case 'modern-sport':
      return `<svg viewBox="0 0 120 44" fill="none" class="layout-opt-btn__wireframe" aria-hidden="true">
        <rect x="4" y="4" width="66" height="22" rx="4" fill="currentColor" fill-opacity="0.35"/>
        <rect x="74" y="4" width="42" height="22" rx="4" fill="currentColor" fill-opacity="0.58"/>
        <rect x="4" y="30" width="26" height="10" rx="3" fill="currentColor" fill-opacity="0.25"/>
        <rect x="33" y="30" width="26" height="10" rx="3" fill="currentColor" fill-opacity="0.25"/>
        <rect x="62" y="30" width="26" height="10" rx="3" fill="currentColor" fill-opacity="0.25"/>
        <rect x="91" y="30" width="25" height="10" rx="3" fill="currentColor" fill-opacity="0.25"/>
      </svg>`;
    case 'editorial-magazine':
      return `<svg viewBox="0 0 120 44" fill="none" class="layout-opt-btn__wireframe" aria-hidden="true">
        <line x1="4" y1="6" x2="116" y2="6" stroke="currentColor" stroke-width="2"/>
        <rect x="4" y="11" width="64" height="10" fill="currentColor" fill-opacity="0.55"/>
        <rect x="4" y="24" width="64" height="16" fill="currentColor" fill-opacity="0.2"/>
        <rect x="73" y="11" width="43" height="29" fill="currentColor" fill-opacity="0.4"/>
      </svg>`;
    case 'immersive-cinematic':
      return `<svg viewBox="0 0 120 44" fill="none" class="layout-opt-btn__wireframe" aria-hidden="true">
        <rect x="4" y="4" width="112" height="36" rx="6" stroke="currentColor" stroke-width="1.3" fill="currentColor" fill-opacity="0.18"/>
        <rect x="28" y="13" width="64" height="8" rx="4" fill="currentColor" fill-opacity="0.65"/>
        <rect x="38" y="25" width="44" height="6" rx="3" fill="currentColor" fill-opacity="0.35"/>
      </svg>`;
    case 'urban-street-fight':
      return `<svg viewBox="0 0 120 44" fill="none" class="layout-opt-btn__wireframe" aria-hidden="true">
        <rect x="5" y="5" width="108" height="34" stroke="currentColor" stroke-width="2"/>
        <rect x="10" y="10" width="50" height="24" fill="currentColor" fill-opacity="0.48"/>
        <rect x="65" y="10" width="43" height="10" fill="currentColor" fill-opacity="0.3"/>
        <rect x="65" y="24" width="20" height="10" fill="currentColor" fill-opacity="0.3"/>
        <rect x="88" y="24" width="20" height="10" fill="currentColor" fill-opacity="0.3"/>
      </svg>`;
    case 'minimal-pro':
      return `<svg viewBox="0 0 120 44" fill="none" class="layout-opt-btn__wireframe" aria-hidden="true">
        <rect x="4" y="6" width="62" height="8" fill="currentColor" fill-opacity="0.5"/>
        <line x1="4" y1="18" x2="116" y2="18" stroke="currentColor" stroke-width="1"/>
        <rect x="4" y="22" width="112" height="16" fill="currentColor" fill-opacity="0.22"/>
      </svg>`;
    case 'dynamic-arena':
      return `<svg viewBox="0 0 120 44" fill="none" class="layout-opt-btn__wireframe" aria-hidden="true">
        <rect x="4" y="4" width="26" height="7" rx="2" fill="currentColor" fill-opacity="0.45"/>
        <rect x="33" y="4" width="26" height="7" rx="2" fill="currentColor" fill-opacity="0.45"/>
        <rect x="62" y="4" width="26" height="7" rx="2" fill="currentColor" fill-opacity="0.45"/>
        <rect x="91" y="4" width="25" height="7" rx="2" fill="currentColor" fill-opacity="0.45"/>
        <rect x="4" y="14" width="112" height="26" rx="4" stroke="currentColor" stroke-width="1.5" fill="currentColor" fill-opacity="0.26"/>
      </svg>`;
    case 'fighter-premium':
    default:
      return `<svg viewBox="0 0 120 44" fill="none" class="layout-opt-btn__wireframe" aria-hidden="true">
        <rect x="4" y="4" width="68" height="26" rx="4" fill="currentColor" fill-opacity="0.42"/>
        <rect x="76" y="4" width="40" height="26" rx="4" fill="currentColor" fill-opacity="0.62"/>
        <rect x="4" y="33" width="26" height="7" rx="2" fill="currentColor" fill-opacity="0.28"/>
        <rect x="33" y="33" width="26" height="7" rx="2" fill="currentColor" fill-opacity="0.28"/>
        <rect x="62" y="33" width="26" height="7" rx="2" fill="currentColor" fill-opacity="0.28"/>
        <rect x="91" y="33" width="25" height="7" rx="2" fill="currentColor" fill-opacity="0.28"/>
      </svg>`;
  }
}

export function initCustomizer({ initialLayout, initialTheme, onApplyState, showToast }) {
  const layoutGrid = document.getElementById('customizerLayoutsGrid');
  const themeGrid = document.getElementById('customizerThemesGrid');
  const statusEl = document.getElementById('customizerComboStatus');
  const fabBadgeEl = document.getElementById('customizerFabBadge');

  const drawer = document.getElementById('customizerDrawer');
  const backdrop = document.getElementById('customizerBackdrop');
  const openBtns = document.querySelectorAll('[data-open-customizer]');
  const closeBtn = document.getElementById('closeCustomizerBtn');
  const applyLayoutBtn = document.getElementById('applyLayoutActionBtn');
  const applyThemeBtn = document.getElementById('applyThemeActionBtn');
  const resetBtn = document.getElementById('resetCustomizerBtn');

  let currentLayout = initialLayout;
  let currentTheme = initialTheme;

  if (layoutGrid) {
    layoutGrid.innerHTML = LAYOUTS.map(
      (l) => `<button
        type="button"
        class="layout-opt-btn"
        data-layout-opt="${l.id}"
        aria-pressed="false"
      >
        ${renderLayoutWireframeSvg(l.previewType)}
        <span class="layout-opt-btn__row">
          <strong class="layout-opt-btn__name">${l.name}</strong>
          <span class="layout-opt-btn__code">${l.code}/08</span>
        </span>
        <span class="layout-opt-btn__desc">${l.subtitle}</span>
      </button>`
    ).join('');
  }

  if (themeGrid) {
    themeGrid.innerHTML = THEMES.map(
      (t) => `<button
        type="button"
        class="theme-opt-btn"
        data-theme-opt="${t.id}"
        aria-pressed="false"
      >
        <span class="layout-opt-btn__row">
          <strong class="layout-opt-btn__name">${t.name}</strong>
          <span class="layout-opt-btn__code">${t.code}</span>
        </span>
        <span class="theme-swatches-row" aria-hidden="true">
          <span class="swatch-chip swatch-chip--1"></span>
          <span class="swatch-chip swatch-chip--2"></span>
          <span class="swatch-chip swatch-chip--3"></span>
          <span class="swatch-chip swatch-chip--4"></span>
        </span>
        <span class="layout-opt-btn__desc">${t.subtitle}</span>
      </button>`
    ).join('');
  }

  function persist(layoutId, themeId) {
    try {
      localStorage.setItem(STORAGE_KEYS.layout, layoutId);
      localStorage.setItem(STORAGE_KEYS.theme, themeId);
    } catch {}
  }

  function syncUI() {
    const lIdx = Math.max(0, LAYOUTS.findIndex((x) => x.id === currentLayout));
    const tIdx = Math.max(0, THEMES.findIndex((x) => x.id === currentTheme));
    const comboNum = lIdx * THEMES.length + tIdx + 1;
    const lObj = LAYOUTS[lIdx] || LAYOUTS[0];
    const tObj = THEMES[tIdx] || THEMES[0];

    document.querySelectorAll('[data-layout-opt]').forEach((btn) => {
      const sel = btn.dataset.layoutOpt === currentLayout;
      btn.classList.toggle('is-selected', sel);
      btn.setAttribute('aria-pressed', String(sel));
    });

    document.querySelectorAll('[data-theme-opt]').forEach((btn) => {
      const sel = btn.dataset.themeOpt === currentTheme;
      btn.classList.toggle('is-selected', sel);
      btn.setAttribute('aria-pressed', String(sel));
    });

    if (statusEl) {
      statusEl.textContent = `${lObj.name} × ${tObj.name} (Kombinacja ${comboNum}/56)`;
    }
    if (fabBadgeEl) {
      fabBadgeEl.textContent = `${lObj.code}·${tObj.code}`;
    }
  }

  function applyChanges({ layout = currentLayout, theme = currentTheme, announce = false } = {}) {
    const layoutChanged = layout !== currentLayout;
    currentLayout = layout;
    currentTheme = theme;

    document.documentElement.setAttribute('data-layout', currentLayout);
    document.documentElement.setAttribute('data-theme', currentTheme);
    persist(currentLayout, currentTheme);
    syncUI();
    onApplyState({ layout: currentLayout, theme: currentTheme, layoutChanged });

    if (announce && showToast) {
      const lObj = LAYOUTS.find((x) => x.id === currentLayout);
      const tObj = THEMES.find((x) => x.id === currentTheme);
      showToast(
        `Zapisano wygląd: ${lObj?.name || currentLayout}`,
        `Motyw kolorystyczny: ${tObj?.name || currentTheme}`
      );
    }
  }

  function openPanel() {
    if (!drawer || !backdrop) return;
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock-scroll');
  }

  function closePanel() {
    if (!drawer || !backdrop) return;
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock-scroll');
  }

  openBtns.forEach((btn) => btn.addEventListener('click', openPanel));
  if (closeBtn) closeBtn.addEventListener('click', closePanel);
  if (backdrop) backdrop.addEventListener('click', closePanel);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer?.classList.contains('is-open')) {
      closePanel();
    }
  });

  if (layoutGrid) {
    layoutGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-layout-opt]');
      if (!btn) return;
      applyChanges({ layout: btn.dataset.layoutOpt, theme: currentTheme, announce: true });
    });
  }

  if (themeGrid) {
    themeGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme-opt]');
      if (!btn) return;
      applyChanges({ layout: currentLayout, theme: btn.dataset.themeOpt, announce: true });
    });
  }

  if (applyLayoutBtn) {
    applyLayoutBtn.addEventListener('click', () => {
      applyChanges({ layout: currentLayout, theme: currentTheme, announce: true });
      closePanel();
    });
  }

  if (applyThemeBtn) {
    applyThemeBtn.addEventListener('click', () => {
      applyChanges({ layout: currentLayout, theme: currentTheme, announce: true });
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      applyChanges({ layout: DEFAULT_LAYOUT, theme: DEFAULT_THEME, announce: true });
    });
  }

  syncUI();

  return {
    openPanel,
    closePanel,
    setLayout: (l) => applyChanges({ layout: l, theme: currentTheme }),
    setTheme: (t) => applyChanges({ layout: currentLayout, theme: t }),
    getState: () => ({ layout: currentLayout, theme: currentTheme }),
  };
}
