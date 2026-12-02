/* Zero-FOUC early restoration of Layout (1 of 8) and Color Theme (1 of 7) */
(function () {
  var VALID_LAYOUTS = {
    'fighter-premium': true,
    'dark-combat': true,
    'modern-sport': true,
    'editorial-magazine': true,
    'immersive-cinematic': true,
    'urban-street-fight': true,
    'minimal-pro': true,
    'dynamic-arena': true
  };
  var VALID_THEMES = {
    'black-red': true,
    'black-gold': true,
    'dark-blue': true,
    'graphite': true,
    'white-red': true,
    'military': true,
    'purple-neon': true
  };

  var layout = 'fighter-premium';
  var theme = 'black-red';

  try {
    var savedL = localStorage.getItem('reksio_layout_v1');
    var savedT = localStorage.getItem('reksio_theme_v1');
    if (savedL && VALID_LAYOUTS[savedL]) layout = savedL;
    if (savedT && VALID_THEMES[savedT]) theme = savedT;
  } catch (e) {}

  document.documentElement.setAttribute('data-layout', layout);
  document.documentElement.setAttribute('data-theme', theme);
})();
