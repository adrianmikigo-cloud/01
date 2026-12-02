/**
 * DESIGN STUDIO — Panel für 8 Layouts × 7 Themes (= 56 Kombinationen),
 * Vollvorschau, Auswahl und Reset.
 */
import { LAYOUTS, getLayout } from '../config/layouts.js';
import { THEMES, getTheme } from '../config/themes.js';
import { icon } from './icons.js';

/* Kleine, pro Layout unterschiedliche Wireframe-Vorschau (statt 8 identischer Kacheln) */
const wireframe = (id) => {
  const A = '<i></i>';
  const patterns = {
    'premium-corporate': `
      <div class="wf">
        <div class="wf-row" style="grid-template-columns:1.2fr .8fr;height:40%"><b></b>${A}</div>
        <div class="wf-3"></div>
        <div class="wf-row" style="height:18%"><i></i><i></i></div>
      </div>`,
    'modern-business': `
      <div class="wf">
        <div class="wf-row" style="grid-template-columns:1.4fr .6fr;height:36%;align-items:center"><b style="height:60%"></b><i style="height:80%"></i></div>
        <div class="wf-3"><i></i><i></i><i></i></div>
        <div class="wf-row" style="height:24%;grid-template-columns:1fr"><i></i></div>
      </div>`,
    'image-story': `
      <div class="wf">
        <div style="height:52%;background:rgba(255,255,255,.3);border-radius:2px"></div>
        <div class="wf-row" style="height:20%"><b style="height:40%"></b><i style="height:40%"></i></div>
        <div class="wf-row" style="height:18%"><i></i><i></i></div>
      </div>`,
    'creative-studio': `
      <div class="wf" style="grid-template-columns:1fr 1fr">
        <div style="background:rgba(255,255,255,.25);border-radius:2px;height:60%"></div>
        <div style="display:grid;gap:3px;height:60%"><b></b><i></i><i></i></div>
        <div style="grid-column:span 2;height:22%;background:rgba(255,255,255,.16);border-radius:2px"></div>
      </div>`,
    luxury: `
      <div class="wf" style="justify-items:center;text-align:center">
        <div style="height:46%;width:70%;background:rgba(255,255,255,.26);border-radius:2px"></div>
        <div style="height:6%;width:40%;background:rgba(255,255,255,.5);border-radius:2px"></div>
        <div style="height:16%;width:56%;background:rgba(255,255,255,.14);border-radius:2px"></div>
        <div style="height:10%;width:30%;background:var(--accent);border-radius:2px"></div>
      </div>`,
    'modern-minimal': `
      <div class="wf" style="justify-items:start">
        <div style="height:22%;width:60%;background:rgba(255,255,255,.55);border-radius:2px"></div>
        <div style="height:8%;width:44%;background:rgba(255,255,255,.25);border-radius:2px"></div>
        <div style="height:1px;width:100%;background:rgba(255,255,255,.3)"></div>
        <div style="height:8%;width:78%;background:rgba(255,255,255,.18);border-radius:2px"></div>
        <div style="height:1px;width:100%;background:rgba(255,255,255,.3)"></div>
        <div style="height:8%;width:66%;background:rgba(255,255,255,.18);border-radius:2px"></div>
      </div>`,
    'bold-dynamic': `
      <div class="wf">
        <div style="height:44%;background:var(--accent);border-radius:2px;display:flex;align-items:center;padding:4px"><b style="height:26%;width:70%;background:rgba(0,0,0,.5)"></b></div>
        <div class="wf-3" style="height:26%"><i></i><i></i><i></i></div>
        <div class="wf-row" style="height:16%"><i></i><i></i></div>
      </div>`,
    'local-business': `
      <div class="wf">
        <div style="height:14%;background:var(--accent);border-radius:2px"></div>
        <div class="wf-row" style="grid-template-columns:1fr .7fr;height:38%"><b style="height:50%"></b><i></i></div>
        <div class="wf-row" style="height:16%"><i></i><i></i></div>
        <div style="height:12%;background:rgba(255,255,255,.3);border-radius:2px"></div>
      </div>`
  };
  return patterns[id] || patterns['premium-corporate'];
};

const layoutCard = (layout, active) => `
  <button type="button" class="layout-card ${active ? 'is-selected' : ''}" data-layout-id="${layout.id}"
          aria-pressed="${active}" title="${layout.name}">
    <span class="layout-card__preview">
      <span class="layout-card__num">${layout.number}</span>
      ${wireframe(layout.id)}
    </span>
    <span class="layout-card__name">${layout.name}</span>
    <span class="layout-card__tag">${layout.tag}</span>
  </button>`;

const swatch = (theme, active) => `
  <button type="button" class="swatch ${active ? 'is-selected' : ''}" data-theme-id="${theme.id}"
          aria-pressed="${active}" title="${theme.name}">
    <span class="swatch__colors">
      ${theme.swatch.map((color) => `<span style="background:${color}"></span>`).join('')}
    </span>
    <span class="swatch__name">${theme.name}</span>
  </button>`;

export const initStudio = (store) => {
  /* Launcher */
  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'studio-launcher';
  launcher.innerHTML = `${icon('sliders', 18)}<span>Design Studio</span>`;
  launcher.setAttribute('aria-haspopup', 'dialog');
  document.body.appendChild(launcher);

  /* Panel */
  const panel = document.createElement('div');
  panel.className = 'studio';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', 'Design Studio');
  document.body.appendChild(panel);

  /* Toast */
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);

  let toastTimer = null;
  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  };

  const renderPanel = () => {
    const { layout, theme } = store.getState();
    const currentLayout = getLayout(layout);
    const currentTheme = getTheme(theme);

    panel.innerHTML = `
      <div class="studio__panel">
        <div class="studio__head">
          <div>
            <h2 class="studio__title"><small>Design Studio</small>8 Layouts × 7 Farbwelten</h2>
            <p class="small text-muted">${LAYOUTS.length * THEMES.length} Kombinationen – jede Änderung ist sofort live und lässt sich als Vollvorschau öffnen.</p>
          </div>
          <button type="button" class="btn btn--ghost btn--small" data-studio-close>${icon('close', 16)} Schließen</button>
        </div>

        <div class="studio__group">
          <div class="studio__group-head">
            <h3>Layout wählen</h3>
            <span>Aktiv: ${currentLayout.number} · ${currentLayout.name}</span>
          </div>
          <div class="layout-grid">
            ${LAYOUTS.map((l) => layoutCard(l, l.id === layout)).join('')}
          </div>
        </div>

        <div class="studio__group">
          <div class="studio__group-head">
            <h3>Farbwelt wählen</h3>
            <span>Aktiv: ${currentTheme.name}</span>
          </div>
          <div class="swatches">
            ${THEMES.map((t) => swatch(t, t.id === theme)).join('')}
          </div>
        </div>

        <div class="studio__actions">
          <button type="button" class="btn" data-action="select">${icon('check', 16)} Design auswählen</button>
          <button type="button" class="btn btn--ghost" data-action="preview">${icon('arrowUpRight', 16)} Full Preview</button>
          <button type="button" class="btn btn--ghost" data-action="reset">${icon('close', 16)} Reset</button>
          <span class="studio__hint">Auswahl wird lokal gespeichert · ${layout} + ${theme}</span>
        </div>
      </div>`;
  };

  const open = () => {
    renderPanel();
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    launcher.setAttribute('aria-expanded', 'true');
    panel.querySelector('[data-studio-close]')?.focus();
  };

  const close = () => {
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
  };

  /* Events */
  launcher.addEventListener('click', open);

  panel.addEventListener('click', (event) => {
    const layoutButton = event.target.closest('[data-layout-id]');
    if (layoutButton) {
      store.setLayout(layoutButton.dataset.layoutId);
      return;
    }

    const themeButton = event.target.closest('[data-theme-id]');
    if (themeButton) {
      store.setTheme(themeButton.dataset.themeId);
      return;
    }

    if (event.target.closest('[data-studio-close]')) return close();

    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'select') {
      const state = store.getState();
      localStorage.setItem('lazza.design.selected', JSON.stringify(state));
      showToast(`Design gespeichert: ${getLayout(state.layout).name} · ${getTheme(state.theme).name}`);
      close();
    }
    if (action === 'preview') {
      const state = store.getState();
      const url = `${window.location.pathname}?layout=${state.layout}&theme=${state.theme}`;
      window.open(url, '_blank', 'noopener');
    }
    if (action === 'reset') {
      store.reset();
      showToast('Zurück zum Standard-Design');
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && panel.classList.contains('is-open')) close();
  });

  /* Panel aktuell halten, wenn außerhalb etwas geändert wird */
  store.subscribe(() => {
    if (panel.classList.contains('is-open')) renderPanel();
  });

  return { open, close };
};
