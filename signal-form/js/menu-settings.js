const STORAGE_KEY = 'signal_form_beta_menu_v1';
const defaults = { style: 'pill', density: 'standard' };

export function initMenuSettings() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { /* optional storage */ }
  const settings = {
    style: ['pill', 'underline', 'plain'].includes(saved?.style) ? saved.style : defaults.style,
    density: saved?.density === 'compact' ? 'compact' : defaults.density
  };
  const root = document.documentElement;
  const panel = document.querySelector('[data-menu-settings]');
  const style = panel?.querySelector('[data-menu-style-select]');
  const compact = panel?.querySelector('[data-menu-compact]');

  function apply(persist = false) {
    root.dataset.menuStyle = settings.style;
    root.dataset.menuDensity = settings.density;
    if (style) style.value = settings.style;
    if (compact) compact.checked = settings.density === 'compact';
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch { /* optional storage */ }
    }
  }

  style?.addEventListener('change', () => { settings.style = style.value; apply(true); });
  compact?.addEventListener('change', () => { settings.density = compact.checked ? 'compact' : 'standard'; apply(true); });
  const reset = () => { Object.assign(settings, defaults); apply(true); };
  panel?.querySelector('[data-menu-reset]')?.addEventListener('click', reset);
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      const next = JSON.parse(event.newValue);
      settings.style = ['pill', 'underline', 'plain'].includes(next?.style) ? next.style : defaults.style;
      settings.density = next?.density === 'compact' ? 'compact' : defaults.density;
      apply();
    } catch { /* ignore invalid updates */ }
  });
  apply();
  return reset;
}
