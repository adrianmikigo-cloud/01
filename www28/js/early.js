/**
 * Wczesny skrypt (blokujący, ~200 bajtów): oznacza dokument jako obsługujący JS,
 * aby animacje „reveal” nie ukrywały treści, gdy JavaScript jest wyłączony.
 */
(function () {
  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");
})();
