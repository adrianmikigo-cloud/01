/* Ustawia motyw i akcent przed pierwszym malowaniem, żeby uniknąć błysku (FOUC). */
(function () {
  try {
    var raw = localStorage.getItem('www34.salesrep.v1');
    var theme = 'light';
    var accent = 'cobalt';
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.settings) {
        if (parsed.settings.theme) theme = parsed.settings.theme;
        if (parsed.settings.accent) accent = parsed.settings.accent;
      }
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      theme = 'dark';
    }
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-accent', accent);
  } catch (e) {
    /* localStorage może być niedostępny — zostają wartości domyślne z HTML */
  }
  document.documentElement.classList.remove('no-js');
})();
