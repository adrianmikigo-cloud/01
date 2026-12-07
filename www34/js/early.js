/* Ustawia motyw, akcent, gęstość i dziedzinę przed pierwszym malowaniem (bez FOUC). */
(function () {
  try {
    var activeDomain = localStorage.getItem('www34.activeDomain.v2') || 'plus-retail';
    var raw = localStorage.getItem('www34.salesrep.v2.' + activeDomain) || localStorage.getItem('www34.salesrep.v1');
    var theme = 'light';
    var accent = activeDomain === 'plus-retail' ? 'plus' : 'cobalt';
    var density = 'modern';
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.settings) {
        if (parsed.settings.theme) theme = parsed.settings.theme;
        if (parsed.settings.accent) accent = parsed.settings.accent;
        if (parsed.settings.density) density = parsed.settings.density;
      }
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      theme = 'dark';
    }
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-accent', accent);
    document.documentElement.setAttribute('data-density', density);
    document.documentElement.setAttribute('data-domain', activeDomain);
  } catch (e) {
    /* localStorage może być niedostępny — zostają wartości domyślne z HTML */
  }
  document.documentElement.classList.remove('no-js');
})();
