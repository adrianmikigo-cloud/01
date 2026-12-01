/* Wczesna inicjalizacja motywu i układu przed pierwszym malowaniem (brak FOUC) */
(function () {
  var VALID_LAYOUTS = { grid: true, masonry: true, showcase: true };
  var VALID_THEMES = { dark: true, light: true, midnight: true, creative: true };
  var savedLayout = 'grid';
  var savedTheme = 'dark';
  try {
    var l = localStorage.getItem('portfolio_layout_v1');
    var t = localStorage.getItem('portfolio_theme_v1');
    if (l && VALID_LAYOUTS[l]) savedLayout = l;
    if (t && VALID_THEMES[t]) savedTheme = t;
  } catch (e) {}
  document.documentElement.setAttribute('data-layout', savedLayout);
  document.documentElement.setAttribute('data-theme', savedTheme);
})();
