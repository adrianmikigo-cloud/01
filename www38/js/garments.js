/* =========================================================================
   STUDIO NAPISÓW PRO — www38 · makiety ubrań (wektory SVG 600×660)
   Używane jako tło canvas (fabric) — data-base = miejsce podmiany koloru.
========================================================================= */
window.GARMENTS = {
  hoodie: {
    label: 'Bluza z kapturem',
    print: [300, 375],
    parts:
      '<path data-base d="M206 104 C196 44 238 6 300 6 C362 6 404 44 394 104 C366 84 336 74 300 74 C264 74 234 84 206 104 Z"/>' +
      '<path fill="#000" opacity=".18" d="M236 96 C232 52 262 26 300 26 C338 26 368 52 364 96 C344 82 324 76 300 76 C276 76 256 82 236 96 Z"/>' +
      '<path data-base d="M214 98 L128 134 L36 306 L112 344 L156 256 L156 566 L156 612 L444 612 L444 256 L488 344 L564 306 L472 134 L386 98 C364 78 334 68 300 68 C266 68 236 78 214 98 Z"/>' +
      '<path fill="#000" opacity=".12" d="M214 98 C234 84 264 78 300 78 C336 78 366 84 386 98 L394 88 C370 70 336 62 300 62 C264 62 230 70 206 88 Z"/>' +
      '<path fill="#000" opacity=".10" d="M196 452 L404 452 L430 556 L170 556 Z"/>' +
      '<path fill="none" stroke="#000" stroke-opacity=".3" stroke-width="4" d="M196 452 L404 452"/>' +
      '<path fill="#000" opacity=".14" d="M40 302 L114 338 L102 358 L28 322 Z"/>' +
      '<path fill="#000" opacity=".14" d="M560 302 L486 338 L498 358 L572 322 Z"/>' +
      '<rect fill="#000" opacity=".14" x="156" y="586" width="288" height="26"/>' +
      '<path fill="none" stroke="#e8e8e8" stroke-width="5" stroke-linecap="round" d="M286 96 C284 122 282 142 280 160"/>' +
      '<path fill="none" stroke="#e8e8e8" stroke-width="5" stroke-linecap="round" d="M314 96 C316 122 318 142 320 160"/>' +
      '<circle fill="#cccccc" cx="280" cy="164" r="5"/><circle fill="#cccccc" cx="320" cy="164" r="5"/>'
  },
  tee: {
    label: 'T-shirt',
    print: [300, 335],
    parts:
      '<path data-base d="M196 78 C220 120 256 140 300 140 C344 140 380 120 404 78 L470 102 L560 186 L488 252 L448 214 L448 574 L152 574 L152 214 L112 252 L40 186 L130 102 Z"/>' +
      '<path fill="#000" opacity=".12" d="M196 78 C220 120 256 140 300 140 C344 140 380 120 404 78 L416 90 C390 136 348 158 300 158 C252 158 210 136 184 90 Z"/>' +
      '<path fill="none" stroke="#000" stroke-opacity=".18" stroke-width="4" d="M196 78 L152 214"/>' +
      '<path fill="none" stroke="#000" stroke-opacity=".18" stroke-width="4" d="M404 78 L448 214"/>'
  },
  ls: {
    label: 'Longsleeve',
    print: [300, 335],
    parts:
      '<path data-base d="M196 78 C220 120 256 140 300 140 C344 140 380 120 404 78 L466 100 L566 318 L494 344 L450 244 L450 574 L150 574 L150 244 L106 344 L34 318 L134 100 Z"/>' +
      '<path fill="#000" opacity=".12" d="M196 78 C220 120 256 140 300 140 C344 140 380 120 404 78 L416 90 C390 136 348 158 300 158 C252 158 210 136 184 90 Z"/>' +
      '<path fill="none" stroke="#000" stroke-opacity=".18" stroke-width="4" d="M196 78 L150 244"/>' +
      '<path fill="none" stroke="#000" stroke-opacity=".18" stroke-width="4" d="M404 78 L450 244"/>' +
      '<path fill="#000" opacity=".14" d="M42 312 L112 338 L106 358 L36 332 Z"/>' +
      '<path fill="#000" opacity=".14" d="M558 312 L488 338 L494 358 L564 332 Z"/>' +
      '<rect fill="#000" opacity=".12" x="150" y="548" width="300" height="26"/>'
  }
};

window.GARMENT_ORDER = ['hoodie', 'tee', 'ls'];
