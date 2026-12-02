(function () {
  var LAYOUT_KEY = 'mp_layout_v1';
  var THEME_KEY = 'mp_theme_v1';
  var VALID_LAYOUTS = {
    'creative-premium': true,
    'dark-studio': true,
    'masonry-gallery': true,
    'minimal-grid': true,
    'cinematic-showcase': true,
    'editorial-magazine': true,
    'media-wall': true,
    'large-showcase': true
  };
  var VALID_THEMES = {
    'dark': true,
    'light': true,
    'midnight': true,
    'creative': true,
    'studio': true,
    'neon': true,
    'luxury': true
  };
  try {
    var savedLayout = localStorage.getItem(LAYOUT_KEY);
    var savedTheme = localStorage.getItem(THEME_KEY);
    var layout = savedLayout && VALID_LAYOUTS[savedLayout] ? savedLayout : 'creative-premium';
    var theme = savedTheme && VALID_THEMES[savedTheme] ? savedTheme : 'dark';
    document.documentElement.setAttribute('data-layout', layout);
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-layout', 'creative-premium');
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
