export function initPersonalizer(store) {
  const layoutButtons = document.querySelectorAll('[data-set-layout]');
  const themeButtons = document.querySelectorAll('[data-set-theme]');

  function syncActiveUI() {
    const { layout, theme } = store.state;

    layoutButtons.forEach((btn) => {
      const isSelected = btn.dataset.setLayout === layout;
      btn.classList.toggle('is-selected', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });

    themeButtons.forEach((btn) => {
      const isSelected = btn.dataset.setTheme === theme;
      btn.classList.toggle('is-selected', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
  }

  layoutButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      store.setLayout(btn.dataset.setLayout);
    });
  });

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      store.setTheme(btn.dataset.setTheme);
    });
  });

  // Ustaw stan początkowy (domyślnie GRID + DARK lub przywrócony z localStorage)
  document.documentElement.setAttribute('data-layout', store.state.layout);
  document.documentElement.setAttribute('data-theme', store.state.theme);
  syncActiveUI();

  store.subscribe((_state, reason) => {
    if (reason === 'layout' || reason === 'theme') {
      syncActiveUI();
    }
  });
}
