/**
 * KOCIEWIE LIVE — panel wyglądu: 10 układów × 7 motywów.
 * Miniatury układów są rysowane jako lekkie wireframe SVG (nie zrzuty ekranu),
 * a wybór zapisuje się natychmiast w localStorage. Panel jest dostępny
 * z dyskretnego przycisku w prawym dolnym rogu oraz z menu mobilnego.
 */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import {
  LAYOUTS,
  THEMES,
  getLayout,
  getTheme,
  setLayout,
  setTheme,
  resetPreferences,
  isDefaultPreferences,
  DEFAULT_LAYOUT,
  DEFAULT_THEME,
} from '../core/store.js';

const ink = (opacity = 0.55) => `style="fill:var(--text);opacity:${opacity}"`;
const surface = 'style="fill:var(--surface)"';
const alt = 'style="fill:var(--surface-3)"';
const accent = 'style="fill:var(--accent)"';
const accentSoft = 'style="fill:var(--accent);opacity:.28"';
const line = 'style="fill:var(--border-strong)"';

function frame(content) {
  return `<svg viewBox="0 0 160 100" role="presentation" aria-hidden="true" focusable="false">
    <rect width="160" height="100" ${alt}/>
    ${content}
  </svg>`;
}

const THUMBS = {
  'event-premium': frame(`
    <rect x="0" y="0" width="160" height="56" style="fill:var(--text);opacity:.82"/>
    <rect x="10" y="8" width="24" height="4" ${line}/>
    <rect x="10" y="18" width="62" height="7" style="fill:var(--bg)"/>
    <rect x="10" y="29" width="44" height="4" style="fill:var(--bg);opacity:.65"/>
    <rect x="10" y="39" width="50" height="8" rx="1" ${accent}/>
    <rect x="112" y="34" width="38" height="16" rx="1" style="fill:var(--bg);opacity:.92"/>
    <rect x="10" y="64" width="44" height="28" rx="1" ${surface}/>
    <rect x="58" y="64" width="44" height="28" rx="1" ${surface}/>
    <rect x="106" y="64" width="44" height="28" rx="1" ${surface}/>
    <rect x="14" y="76" width="32" height="3" ${ink(0.2)}/>
    <rect x="62" y="76" width="32" height="3" ${ink(0.2)}/>
    <rect x="110" y="76" width="32" height="3" ${ink(0.2)}/>
  `),
  'modern-city': frame(`
    <rect x="0" y="0" width="160" height="12" ${surface}/>
    <rect x="6" y="4" width="20" height="4" ${ink(0.5)}/>
    <rect x="96" y="4" width="10" height="3" ${ink(0.3)}/>
    <rect x="110" y="4" width="10" height="3" ${ink(0.3)}/>
    <rect x="124" y="3" width="30" height="6" rx="3" ${accent}/>
    <rect x="6" y="22" width="58" height="6" ${ink(0.7)}/>
    <rect x="6" y="32" width="46" height="4" ${ink(0.3)}/>
    <rect x="6" y="40" width="60" height="8" rx="2" ${surface}/>
    <rect x="82" y="20" width="34" height="22" rx="2" ${surface}/>
    <rect x="120" y="20" width="34" height="22" rx="2" ${surface}/>
    <rect x="82" y="46" width="72" height="16" rx="2" ${surface}/>
    <rect x="6" y="58" width="34" height="32" rx="1" ${surface}/>
    <rect x="44" y="58" width="34" height="32" rx="1" ${surface}/>
    <rect x="82" y="66" width="34" height="32" rx="1" ${surface}/>
    <rect x="120" y="66" width="34" height="32" rx="1" ${surface}/>
    <rect x="10" y="84" width="20" height="3" ${ink(0.2)}/>
  `),
  'dark-nightlife': frame(`
    <rect x="0" y="0" width="160" height="100" style="fill:#050507"/>
    <rect x="0" y="0" width="160" height="10" style="fill:#0c0d12"/>
    <rect x="8" y="3" width="22" height="4" ${accent}/>
    <rect x="8" y="20" width="70" height="8" style="fill:#f2fff8"/>
    <rect x="8" y="31" width="54" height="8" fill="none" style="stroke:var(--accent);stroke-width:1.4"/>
    <rect x="8" y="46" width="44" height="7" rx="3" ${accent}/>
    <rect x="94" y="16" width="20" height="34" rx="1" style="fill:#191c26;stroke:var(--accent);stroke-width:.7"/>
    <rect x="116" y="20" width="20" height="34" rx="1" style="fill:#191c26;stroke:var(--accent);stroke-width:.7"/>
    <rect x="138" y="16" width="16" height="34" rx="1" style="fill:#191c26;stroke:var(--accent);stroke-width:.7"/>
    <rect x="8" y="66" width="44" height="28" rx="1" style="fill:#12141b"/>
    <rect x="58" y="66" width="44" height="28" rx="1" style="fill:#12141b"/>
    <rect x="108" y="66" width="44" height="28" rx="1" style="fill:#12141b"/>
    <rect x="12" y="72" width="30" height="3" ${accent}/>
    <rect x="62" y="72" width="30" height="3" ${accent}/>
    <rect x="112" y="72" width="30" height="3" ${accent}/>
  `),
  'editorial-magazine': frame(`
    <rect x="0" y="0" width="160" height="100" ${surface}/>
    <rect x="6" y="5" width="148" height="1" ${line}/>
    <rect x="6" y="9" width="30" height="3" ${ink(0.3)}/>
    <rect x="62" y="8" width="36" height="5" ${ink(0.7)}/>
    <rect x="124" y="9" width="30" height="3" ${ink(0.3)}/>
    <rect x="6" y="17" width="148" height="1" ${line}/>
    <rect x="34" y="22" width="92" height="6" ${ink(0.7)}/>
    <rect x="46" y="31" width="68" height="6" ${ink(0.7)}/>
    <rect x="50" y="41" width="60" height="2" ${ink(0.2)}/>
    <rect x="6" y="50" width="72" height="40" ${alt}/>
    <rect x="84" y="50" width="70" height="2" ${ink(0.3)}/>
    <rect x="84" y="56" width="60" height="3" ${ink(0.35)}/>
    <rect x="84" y="62" width="52" height="3" ${ink(0.35)}/>
    <rect x="84" y="70" width="70" height="1" ${line}/>
    <rect x="84" y="74" width="44" height="3" ${ink(0.4)}/>
    <rect x="84" y="80" width="64" height="3" ${ink(0.25)}/>
  `),
  'immersive-cinematic': frame(`
    <rect x="0" y="0" width="160" height="64" style="fill:var(--text);opacity:.72"/>
    <rect x="0" y="0" width="160" height="64" style="fill:#000;opacity:.3"/>
    <rect x="48" y="38" width="64" height="7" style="fill:#fff"/>
    <rect x="60" y="49" width="40" height="3" style="fill:#fff;opacity:.7"/>
    <rect x="0" y="64" width="160" height="36" style="fill:var(--bg)"/>
    <rect x="8" y="72" width="70" height="2" ${line}/>
    <rect x="8" y="78" width="40" height="4" ${ink(0.5)}/>
    <rect x="8" y="88" width="20" height="2" ${accent}/>
    <rect x="98" y="78" width="54" height="16" rx="1" ${surface}/>
  `),
  'local-community': frame(`
    <rect x="0" y="0" width="160" height="100" ${alt}/>
    <rect x="0" y="0" width="160" height="12" ${surface}/>
    <rect x="6" y="4" width="26" height="3" ${ink(0.45)}/>
    <rect x="114" y="3" width="18" height="6" rx="3" ${accentSoft}/>
    <rect x="134" y="3" width="20" height="6" rx="3" ${accentSoft}/>
    <rect x="6" y="22" width="62" height="7" ${ink(0.65)}/>
    <rect x="6" y="33" width="50" height="4" ${ink(0.28)}/>
    <rect x="6" y="43" width="62" height="9" rx="4" ${surface}/>
    <rect x="82" y="18" width="34" height="40" rx="10" ${surface}/>
    <rect x="120" y="26" width="34" height="40" rx="10" ${surface}/>
    <rect x="6" y="64" width="46" height="30" rx="8" ${surface}/>
    <rect x="56" y="64" width="46" height="30" rx="8" ${surface}/>
    <rect x="106" y="64" width="46" height="30" rx="8" ${surface}/>
    <rect x="11" y="84" width="34" height="3" ${ink(0.25)}/>
    <rect x="61" y="84" width="34" height="3" ${ink(0.25)}/>
    <rect x="111" y="84" width="34" height="3" ${ink(0.25)}/>
  `),
  'minimal-pro': frame(`
    <rect x="0" y="0" width="160" height="100" ${surface}/>
    <rect x="0" y="0" width="160" height="10" ${surface}/>
    <rect x="6" y="4" width="18" height="3" ${ink(0.45)}/>
    <rect x="128" y="4" width="26" height="2" ${ink(0.25)}/>
    <rect x="0" y="10" width="160" height="1" ${line}/>
    <rect x="6" y="24" width="84" height="8" ${ink(0.7)}/>
    <rect x="6" y="37" width="66" height="8" ${ink(0.7)}/>
    <rect x="6" y="51" width="48" height="3" ${ink(0.28)}/>
    <rect x="6" y="61" width="54" height="1" ${line}/>
    <rect x="6" y="68" width="58" height="2" ${ink(0.3)}/>
    <rect x="110" y="24" width="44" height="50" ${alt}/>
    <rect x="6" y="84" width="148" height="1" ${line}/>
    <rect x="6" y="89" width="40" height="3" ${ink(0.25)}/>
    <rect x="120" y="89" width="34" height="3" ${ink(0.25)}/>
  `),
  'slider-showcase': frame(`
    <rect x="0" y="0" width="160" height="100" ${alt}/>
    <rect x="0" y="0" width="160" height="12" ${surface}/>
    <rect x="8" y="4" width="28" height="4" ${ink(0.35)}/>
    <rect x="42" y="4" width="20" height="4" ${accentSoft}/>
    <rect x="66" y="4" width="20" height="4" ${accentSoft}/>
    <rect x="90" y="4" width="20" height="4" ${accentSoft}/>
    <rect x="8" y="18" width="64" height="22" ${ink(0.7)}/>
    <rect x="8" y="44" width="58" height="4" ${ink(0.25)}/>
    <rect x="8" y="52" width="46" height="4" ${ink(0.25)}/>
    <rect x="8" y="60" width="40" height="7" rx="3" ${accent}/>
    <rect x="82" y="17" width="70" height="54" rx="4" style="fill:var(--text);opacity:.7"/>
    <rect x="8" y="78" width="144" height="14" rx="3" ${surface}/>
    <rect x="14" y="83" width="42" height="3" ${line}/>
    <rect x="62" y="83" width="42" height="3" ${line}/>
  `),
  'slider-center-stage': frame(`
    <rect x="0" y="0" width="160" height="100" ${alt}/>
    <rect x="0" y="0" width="160" height="12" ${surface}/>
    <rect x="8" y="4" width="26" height="4" ${ink(0.35)}/>
    <rect x="52" y="18" width="56" height="6" ${ink(0.7)}/>
    <rect x="60" y="28" width="40" height="3" ${ink(0.25)}/>
    <rect x="12" y="38" width="136" height="42" rx="4" style="fill:var(--text);opacity:.72"/>
    <rect x="62" y="53" width="36" height="5" ${surface}/>
    <rect x="70" y="62" width="20" height="4" rx="2" ${accent}/>
    <rect x="42" y="86" width="76" height="5" rx="2" ${accentSoft}/>
  `),
  'dynamic-discovery': frame(`
    <rect x="0" y="0" width="160" height="14" ${surface}/>
    <rect x="6" y="4" width="12" height="6" rx="3" ${accent}/>
    <rect x="24" y="4" width="52" height="6" rx="3" ${alt}/>
    <rect x="82" y="4" width="18" height="6" rx="3" ${alt}/>
    <rect x="106" y="4" width="24" height="6" rx="3" ${accentSoft}/>
    <rect x="40" y="22" width="80" height="6" ${ink(0.65)}/>
    <rect x="30" y="33" width="100" height="8" rx="4" ${surface}/>
    <rect x="46" y="46" width="20" height="5" rx="2.5" ${accentSoft}/>
    <rect x="69" y="46" width="20" height="5" rx="2.5" ${alt}/>
    <rect x="92" y="46" width="20" height="5" rx="2.5" ${alt}/>
    <rect x="6" y="58" width="34" height="38" rx="3" ${surface}/>
    <rect x="44" y="58" width="34" height="38" rx="3" ${surface}/>
    <rect x="82" y="58" width="34" height="38" rx="3" ${surface}/>
    <rect x="120" y="58" width="34" height="38" rx="3" ${surface}/>
    <rect x="10" y="86" width="24" height="3" ${ink(0.25)}/>
    <rect x="48" y="86" width="24" height="3" ${ink(0.25)}/>
    <rect x="86" y="86" width="24" height="3" ${ink(0.25)}/>
    <rect x="124" y="86" width="24" height="3" ${ink(0.25)}/>
  `),
};

function layoutOptions() {
  const current = getLayout();
  return LAYOUTS.map(
    (layout, index) => `<button type="button" class="layout-option" data-layout-option="${layout.id}" aria-pressed="${layout.id === current}">
      <span class="layout-option__thumb">${THUMBS[layout.id] || THUMBS[DEFAULT_LAYOUT]}</span>
      <span class="layout-option__name"><span class="layout-option__index">${String(index + 1).padStart(2, '0')}</span>${esc(layout.name)}<span class="layout-option__check">${icon('check')}</span></span>
    </button>`,
  ).join('');
}

function themeOptions() {
  const current = getTheme();
  return THEMES.map(
    (theme) => `<button type="button" class="theme-option" data-theme-option="${theme.id}" aria-pressed="${theme.id === current}">
      <span class="theme-option__swatch" aria-hidden="true">
        <span style="background:${theme.colors[0]}"></span>
        <span style="background:${theme.colors[1]}"></span>
        <span style="background:${theme.colors[2]}"></span>
        <span style="background:${theme.colors[3]}"></span>
      </span>
      <span class="theme-option__text">
        <span class="theme-option__name">${esc(theme.name)}</span>
        <span class="theme-option__sub">${esc(theme.note)}</span>
      </span>
      <span class="theme-option__check">${icon('check')}</span>
    </button>`,
  ).join('');
}

export function renderCustomizer() {
  const layout = LAYOUTS.find((item) => item.id === getLayout());
  const theme = THEMES.find((item) => item.id === getTheme());
  return `<button type="button" class="design-fab" id="designFab" aria-haspopup="dialog" aria-controls="designPanel" aria-expanded="false" aria-label="Otwórz panel wyglądu: 10 układów i 7 motywów">
      ${icon('sliders')}
      <span class="design-fab__label">Wygląd · ${esc(layout?.short || '')} / ${esc(theme?.name || '')}</span>
    </button>
    <div class="design-panel" id="designPanel" role="dialog" aria-modal="true" aria-labelledby="designTitle" aria-hidden="true">
      <div class="design-panel__head">
        <div>
          <span class="eyebrow eyebrow--plain">Studio wyglądu</span>
          <h2 id="designTitle">10 układów × 7 motywów</h2>
          <p>Personalizujesz wyłącznie wygląd — dane wydarzeń pozostają te same.</p>
        </div>
        <button type="button" class="icon-btn" data-close-design aria-label="Zamknij panel wyglądu">${icon('close')}</button>
      </div>
      <div class="design-panel__body">
        <section class="design-section" aria-labelledby="designLayouts">
          <div class="design-section__head">
            <h3 id="designLayouts">Układ strony</h3>
            <span class="design-section__value" data-layout-value>${esc(layout?.name || '')}</span>
          </div>
          <div class="layout-grid" role="group" aria-label="Wybierz układ">${layoutOptions()}</div>
        </section>
        <section class="design-section" aria-labelledby="designThemes">
          <div class="design-section__head">
            <h3 id="designThemes">Motyw kolorystyczny</h3>
            <span class="design-section__value" data-theme-value>${esc(theme?.name || '')}</span>
          </div>
          <div class="theme-grid" role="group" aria-label="Wybierz motyw">${themeOptions()}</div>
        </section>
        <div class="design-panel__foot">
          <button type="button" class="btn btn--outline btn--block" data-reset-design ${isDefaultPreferences() ? 'disabled' : ''}>${icon('refresh')} Przywróć domyślne (Slider Showcase · Midnight)</button>
          <p class="design-panel__status">${icon('check')} Preferencje zapisują się automatycznie w tej przeglądarce (localStorage).</p>
          <p class="design-panel__status">${icon('info')} Skróty: <kbd>Alt</kbd> + <kbd>1–9</kbd> układy 1–9, <kbd>Alt</kbd> + <kbd>0</kbd> ostatni układ, <kbd>Alt</kbd> + <kbd>T</kbd> następny motyw.</p>
        </div>
      </div>
    </div>`;
}

let lastFocused = null;
let onLayoutChanged = null;

export function openCustomizer() {
  const panel = document.getElementById('designPanel');
  const scrim = document.getElementById('siteScrim');
  const fab = document.getElementById('designFab');
  if (!panel) return;
  lastFocused = document.activeElement;
  panel.classList.add('is-open');
  panel.setAttribute('aria-hidden', 'false');
  fab?.setAttribute('aria-expanded', 'true');
  scrim?.classList.add('is-visible');
  document.body.classList.add('no-scroll');
  panel.querySelector('button')?.focus({ preventScroll: true });
}

export function closeCustomizer() {
  const panel = document.getElementById('designPanel');
  const scrim = document.getElementById('siteScrim');
  const fab = document.getElementById('designFab');
  if (!panel) return;
  panel.classList.remove('is-open');
  panel.setAttribute('aria-hidden', 'true');
  fab?.setAttribute('aria-expanded', 'false');
  scrim?.classList.remove('is-visible');
  document.body.classList.remove('no-scroll');
  if (lastFocused instanceof HTMLElement) lastFocused.focus({ preventScroll: true });
}

export function isCustomizerOpen() {
  return document.getElementById('designPanel')?.classList.contains('is-open') || false;
}

function syncStates() {
  const layout = getLayout();
  const theme = getTheme();
  document.querySelectorAll('[data-layout-option]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.layoutOption === layout));
  });
  document.querySelectorAll('[data-theme-option]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.themeOption === theme));
  });
  const layoutValue = document.querySelector('[data-layout-value]');
  const themeValue = document.querySelector('[data-theme-value]');
  if (layoutValue) layoutValue.textContent = LAYOUTS.find((l) => l.id === layout)?.name || layout;
  if (themeValue) themeValue.textContent = THEMES.find((t) => t.id === theme)?.name || theme;
  const reset = document.querySelector('[data-reset-design]');
  if (reset) reset.disabled = isDefaultPreferences();
  const fabLabel = document.querySelector('.design-fab__label');
  if (fabLabel) {
    fabLabel.textContent = `Wygląd · ${LAYOUTS.find((l) => l.id === layout)?.short || ''} / ${THEMES.find((t) => t.id === theme)?.name || ''}`;
  }
}

export function initCustomizer({ onLayoutChange } = {}) {
  onLayoutChanged = onLayoutChange || null;

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('#designFab') || target.closest('[data-open-design]')) {
      closeDrawerIfNeeded();
      openCustomizer();
      return;
    }
    if (target.closest('[data-close-design]')) {
      closeCustomizer();
      return;
    }
    if (target.closest('#siteScrim')) {
      if (isCustomizerOpen()) closeCustomizer();
      return;
    }
    const layoutButton = target.closest('[data-layout-option]');
    if (layoutButton) {
      const id = layoutButton.dataset.layoutOption;
      if (id && id !== getLayout()) {
        setLayout(id);
        syncStates();
        onLayoutChanged?.(id);
      }
      return;
    }
    const themeButton = target.closest('[data-theme-option]');
    if (themeButton) {
      const id = themeButton.dataset.themeOption;
      if (id) {
        setTheme(id);
        syncStates();
      }
      return;
    }
    if (target.closest('[data-reset-design]')) {
      resetPreferences();
      syncStates();
      onLayoutChanged?.(DEFAULT_LAYOUT, DEFAULT_THEME);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (isCustomizerOpen()) closeCustomizer();
    }
    if (!isCustomizerOpen() || event.key !== 'Tab') return;
    const panel = document.getElementById('designPanel');
    const focusable = panel?.querySelectorAll('button:not([disabled]), a[href], input, [tabindex="0"]');
    if (!focusable || !focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key;
    if (/^[0-9]$/.test(key)) {
      const layout = LAYOUTS[key === '0' ? 9 : Number(key) - 1];
      if (layout) {
        event.preventDefault();
        setLayout(layout.id);
        syncStates();
        onLayoutChanged?.(layout.id);
      }
    } else if (key.toLowerCase() === 't') {
      event.preventDefault();
      const index = THEMES.findIndex((t) => t.id === getTheme());
      const next = THEMES[(index + 1) % THEMES.length];
      setTheme(next.id);
      syncStates();
    }
  });
}

function closeDrawerIfNeeded() {
  const drawer = document.getElementById('mobileDrawer');
  if (drawer?.classList.contains('is-open')) {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    document.getElementById('navToggle')?.setAttribute('aria-expanded', 'false');
    document.getElementById('siteScrim')?.classList.remove('is-visible');
  }
}

export { DEFAULT_LAYOUT, DEFAULT_THEME };
