/* =========================================================================
   STUDIO NAPISÓW — www37 · projektant ubrań (bluza / t-shirt / longsleeve)
   Bez zależności, bez serwera — wektory SVG, drag & drop, eksport PNG/SVG.
========================================================================= */
(function () {
  'use strict';

  /* ---------- MAKIETY UBRAN (wektory SVG, viewBox 600×660) ---------- */
  var GARMENTS = {
    hoodie: {
      label: 'Bluza z kapturem',
      print: [300, 375],
      svg:
        /* kaptur (tył) */
        '<path data-base d="M206 104 C196 44 238 6 300 6 C362 6 404 44 394 104 C366 84 336 74 300 74 C264 74 234 84 206 104 Z"/>' +
        '<path fill="#000" opacity=".18" d="M236 96 C232 52 262 26 300 26 C338 26 368 52 364 96 C344 82 324 76 300 76 C276 76 256 82 236 96 Z"/>' +
        /* korpus z rękawami */
        '<path data-base d="M214 98 L128 134 L36 306 L112 344 L156 256 L156 566 L156 612 L444 612 L444 256 L488 344 L564 306 L472 134 L386 98 C364 78 334 68 300 68 C266 68 236 78 214 98 Z"/>' +
        /* ściągacz kaptura */
        '<path fill="#000" opacity=".12" d="M214 98 C234 84 264 78 300 78 C336 78 366 84 386 98 L394 88 C370 70 336 62 300 62 C264 62 230 70 206 88 Z"/>' +
        /* kieszeń */
        '<path fill="#000" opacity=".10" d="M196 452 L404 452 L430 556 L170 556 Z"/>' +
        '<path fill="none" stroke="#000" stroke-opacity=".3" stroke-width="4" d="M196 452 L404 452"/>' +
        /* mankiety i dół */
        '<path fill="#000" opacity=".14" d="M40 302 L114 338 L102 358 L28 322 Z"/>' +
        '<path fill="#000" opacity=".14" d="M560 302 L486 338 L498 358 L572 322 Z"/>' +
        '<rect fill="#000" opacity=".14" x="156" y="586" width="288" height="26"/>' +
        /* sznurki */
        '<path fill="none" stroke="#e8e8e8" stroke-width="5" stroke-linecap="round" d="M286 96 C284 122 282 142 280 160"/>' +
        '<path fill="none" stroke="#e8e8e8" stroke-width="5" stroke-linecap="round" d="M314 96 C316 122 318 142 320 160"/>' +
        '<circle fill="#cccccc" cx="280" cy="164" r="5"/><circle fill="#cccccc" cx="320" cy="164" r="5"/>'
    },
    tee: {
      label: 'T-shirt',
      print: [300, 335],
      svg:
        '<path data-base d="M196 78 C220 120 256 140 300 140 C344 140 380 120 404 78 L470 102 L560 186 L488 252 L448 214 L448 574 L152 574 L152 214 L112 252 L40 186 L130 102 Z"/>' +
        '<path fill="#000" opacity=".12" d="M196 78 C220 120 256 140 300 140 C344 140 380 120 404 78 L416 90 C390 136 348 158 300 158 C252 158 210 136 184 90 Z"/>' +
        '<path fill="none" stroke="#000" stroke-opacity=".18" stroke-width="4" d="M196 78 L152 214"/>' +
        '<path fill="none" stroke="#000" stroke-opacity=".18" stroke-width="4" d="M404 78 L448 214"/>'
    },
    ls: {
      label: 'Longsleeve',
      print: [300, 335],
      svg:
        '<path data-base d="M196 78 C220 120 256 140 300 140 C344 140 380 120 404 78 L466 100 L566 318 L494 344 L450 244 L450 574 L150 574 L150 244 L106 344 L34 318 L134 100 Z"/>' +
        '<path fill="#000" opacity=".12" d="M196 78 C220 120 256 140 300 140 C344 140 380 120 404 78 L416 90 C390 136 348 158 300 158 C252 158 210 136 184 90 Z"/>' +
        '<path fill="none" stroke="#000" stroke-opacity=".18" stroke-width="4" d="M196 78 L150 244"/>' +
        '<path fill="none" stroke="#000" stroke-opacity=".18" stroke-width="4" d="M404 78 L450 244"/>' +
        '<path fill="#000" opacity=".14" d="M42 312 L112 338 L106 358 L36 332 Z"/>' +
        '<path fill="#000" opacity=".14" d="M558 312 L488 338 L494 358 L564 332 Z"/>' +
        '<rect fill="#000" opacity=".12" x="150" y="548" width="300" height="26"/>'
    }
  };

  var CLOTH_COLORS = ['#17171a', '#f2f2f2', '#6b6f76', '#1d2a44', '#c1121f',
    '#1f4d36', '#d9c7a7', '#e8a0bf', '#6d1a36', '#7fb3d5'];
  var TEXT_COLORS = ['#ffffff', '#0a0a0c', '#e63946', '#ffd60a', '#00e5a0',
    '#4cc9f0', '#ff8fa3', '#f2f2f2'];
  var PRESETS = ['REKSIO|FIGHT TEAM', 'KOCIEWIE|DRUŻYNA', 'TWÓJ|NAPIS'];

  var DEFAULTS = {
    g: 'hoodie', cloth: '#17171a', text: 'REKSIO\nFIGHT TEAM',
    font: "'Arial Black', sans-serif", size: 64, rot: 0, lsp: 0,
    outline: false, color: '#ffffff', x: 300, y: 375
  };
  var S = Object.assign({}, DEFAULTS);

  var $ = function (id) { return document.getElementById(id); };
  var svg = $('svg'), garmentG = $('garment'), printGroup = $('printGroup'),
    printText = $('printText');
  var dragPad = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  dragPad.setAttribute('fill', 'transparent');
  printGroup.insertBefore(dragPad, printText);

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m];
    });
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function relLum(hex) {
    var n = parseInt(hex.slice(1), 16);
    return (0.2126 * (n >> 16 & 255) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255;
  }

  /* ---------- RENDER ---------- */
  function renderGarment() {
    garmentG.innerHTML = GARMENTS[S.g].svg;
    garmentG.querySelectorAll('[data-base]').forEach(function (el) {
      el.setAttribute('fill', S.cloth);
    });
  }
  function renderText() {
    var lines = S.text.split('\n');
    var n = lines.length, fs = S.size, step = fs * 1.12;
    printText.setAttribute('font-family', S.font);
    printText.setAttribute('font-size', fs);
    printText.setAttribute('fill', S.color);
    printText.setAttribute('letter-spacing', S.lsp);
    if (S.outline) {
      printText.setAttribute('stroke', relLum(S.color) > 0.55 ? '#0a0a0c' : '#ffffff');
      printText.setAttribute('stroke-width', Math.max(2, fs * 0.07));
      printText.setAttribute('paint-order', 'stroke');
    } else {
      printText.removeAttribute('stroke');
      printText.removeAttribute('stroke-width');
      printText.removeAttribute('paint-order');
    }
    printText.innerHTML = lines.map(function (ln, i) {
      var y = (i - (n - 1) / 2) * step;
      return '<tspan x="0" y="' + y.toFixed(1) + '">' + (esc(ln) || ' ') + '</tspan>';
    }).join('');
    /* przezroczysty pad do przeciągania */
    try {
      var b = printText.getBBox();
      dragPad.setAttribute('x', b.x - 10); dragPad.setAttribute('y', b.y - 8);
      dragPad.setAttribute('width', b.width + 20); dragPad.setAttribute('height', b.height + 16);
    } catch (e) {}
  }
  function renderTransform() {
    printGroup.setAttribute('transform',
      'translate(' + S.x.toFixed(1) + ' ' + S.y.toFixed(1) + ') rotate(' + S.rot + ')');
  }
  function renderAll() { renderGarment(); renderText(); renderTransform(); syncUI(); }

  /* ---------- UI: synchronizacja kontrolek ---------- */
  function syncUI() {
    document.querySelectorAll('#garmentSeg button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-g') === S.g);
    });
    document.querySelectorAll('#clothColors .swatch').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-c') === S.cloth);
    });
    document.querySelectorAll('#textColors .swatch').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-c') === S.color);
    });
    $('clothColor').value = S.cloth;
    $('textColor').value = S.color;
    $('text').value = S.text;
    $('font').value = S.font;
    $('size').value = S.size; $('sizeOut').textContent = S.size;
    $('rot').value = S.rot; $('rotOut').textContent = S.rot + '°';
    $('lsp').value = S.lsp; $('lsOut').textContent = S.lsp;
    $('outline').checked = S.outline;
  }

  function buildSwatches(containerId, colors, key) {
    var box = $(containerId);
    box.innerHTML = '';
    colors.forEach(function (c) {
      var b = document.createElement('button');
      b.className = 'swatch'; b.style.background = c;
      b.setAttribute('data-c', c); b.title = c;
      b.addEventListener('click', function () { S[key] = c; renderAll(); });
      box.appendChild(b);
    });
  }

  /* ---------- DRAG & DROP NAPISU ---------- */
  var dragging = false;
  function svgPoint(evt) {
    var pt = svg.createSVGPoint();
    pt.x = evt.clientX; pt.y = evt.clientY;
    var m = svg.getScreenCTM();
    return m ? pt.matrixTransform(m.inverse()) : { x: S.x, y: S.y };
  }
  printGroup.addEventListener('pointerdown', function (e) {
    dragging = true;
    printGroup.style.cursor = 'grabbing';
    printGroup.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  printGroup.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var p = svgPoint(e);
    S.x = clamp(p.x, 70, 530);
    S.y = clamp(p.y, 110, 590);
    renderTransform();
  });
  ['pointerup', 'pointercancel'].forEach(function (ev) {
    printGroup.addEventListener(ev, function () {
      dragging = false; printGroup.style.cursor = 'grab';
    });
  });

  /* ---------- KONTROLKI ---------- */
  document.querySelectorAll('#garmentSeg button').forEach(function (b) {
    b.addEventListener('click', function () {
      S.g = b.getAttribute('data-g');
      S.x = GARMENTS[S.g].print[0]; S.y = GARMENTS[S.g].print[1];
      renderAll();
    });
  });
  $('clothColor').addEventListener('input', function (e) { S.cloth = e.target.value; renderAll(); });
  $('textColor').addEventListener('input', function (e) { S.color = e.target.value; renderAll(); });
  $('text').addEventListener('input', function (e) { S.text = e.target.value; renderText(); });
  $('font').addEventListener('change', function (e) { S.font = e.target.value; renderText(); });
  $('size').addEventListener('input', function (e) { S.size = +e.target.value; $('sizeOut').textContent = S.size; renderText(); });
  $('rot').addEventListener('input', function (e) { S.rot = +e.target.value; $('rotOut').textContent = S.rot + '°'; renderTransform(); });
  $('lsp').addEventListener('input', function (e) { S.lsp = +e.target.value; $('lsOut').textContent = S.lsp; renderText(); });
  $('outline').addEventListener('change', function (e) { S.outline = e.target.checked; renderText(); });

  document.querySelectorAll('.presets button').forEach(function (b) {
    b.addEventListener('click', function () {
      S.text = b.getAttribute('data-p').replace('|', '\n');
      renderText(); syncUI();
    });
  });

  $('btnReset').addEventListener('click', function () {
    S = Object.assign({}, DEFAULTS); renderAll();
  });
  $('btnRandomLos').addEventListener('click', function () {
    var keys = Object.keys(GARMENTS);
    S.g = keys[Math.floor(Math.random() * keys.length)];
    S.cloth = CLOTH_COLORS[Math.floor(Math.random() * CLOTH_COLORS.length)];
    S.color = TEXT_COLORS[Math.floor(Math.random() * TEXT_COLORS.length)];
    S.text = PRESETS[Math.floor(Math.random() * PRESETS.length)].replace('|', '\n');
    S.size = 44 + Math.floor(Math.random() * 60);
    S.rot = Math.floor(Math.random() * 21) - 10;
    S.outline = Math.random() > 0.5;
    S.x = GARMENTS[S.g].print[0]; S.y = GARMENTS[S.g].print[1];
    renderAll();
  });

  /* ---------- EKSPORT ---------- */
  function serializeSVG() {
    var clone = svg.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', 1200); clone.setAttribute('height', 1320);
    return new XMLSerializer().serializeToString(clone);
  }
  function download(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }
  $('btnPng').addEventListener('click', function () {
    var str = serializeSVG();
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas');
      c.width = 1200; c.height = 1320;
      var ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, 1200, 1320);
      c.toBlob(function (blob) { download(blob, 'projekt-ubrania.png'); }, 'image/png');
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(str);
  });
  $('btnSvg').addEventListener('click', function () {
    download(new Blob([serializeSVG()], { type: 'image/svg+xml' }), 'projekt-ubrania.svg');
  });

  /* ---------- INIT ---------- */
  buildSwatches('clothColors', CLOTH_COLORS, 'cloth');
  buildSwatches('textColors', TEXT_COLORS, 'color');
  renderAll();
})();
