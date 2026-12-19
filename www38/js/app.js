/* =========================================================================
   STUDIO NAPISÓW PRO — www38 · zaawansowany projektant na Fabric.js 7
   Warstwy · historia (undo/redo) · upload logo · kontur/cień · zapis · eksport
========================================================================= */
(function () {
  'use strict';

  var KEY = 'studio38-pro';
  var W = 600, H = 660;
  var CLOTH_COLORS = ['#17171a', '#f2f2f2', '#6b6f76', '#1d2a44', '#c1121f',
    '#1f4d36', '#d9c7a7', '#e8a0bf', '#6d1a36', '#7fb3d5'];
  var OBJ_COLORS = ['#ffffff', '#0a0a0c', '#e63946', '#ffd60a', '#00e5a0',
    '#4cc9f0', '#ff8fa3', '#1d2a44'];
  var PRESETS = ['REKSIO|FIGHT TEAM', 'KOCIEWIE|DRUŻYNA', 'TWÓJ|NAPIS', 'NR|14'];
  var STAR = 'M50 5 L61 38 L96 38 L68 58 L79 92 L50 71 L21 92 L32 58 L4 38 L39 38 Z';

  var $ = function (id) { return document.getElementById(id); };
  var canvas = null;
  var state = { g: 'hoodie', cloth: '#17171a', objColor: '#e63946' };
  var hist = [], hi = -1, lock = false, saveTimer = null;

  function setStatus(kind, msg) {
    var el = $('bootStatus');
    if (!el) return;
    el.textContent = msg;
    el.className = 'boot ' + kind;
  }

  /* ================= TŁO (makieta ubrania) ================= */
  function bgURL(color) {
    var g = window.GARMENTS[state.g];
    var parts = g.parts.replace(/data-base/g, 'fill="' + color + '"');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 660" width="600" height="660">' + parts + '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function setBg() {
    return fabric.Image.fromURL(bgURL(state.cloth)).then(function (img) {
      img.set({ left: 0, top: 0, originX: 'left', originY: 'top', selectable: false, evented: false });
      canvas.backgroundImage = img;
      canvas.requestRenderAll();
    });
  }

  /* ================= HISTORIA (undo/redo) + AUTOZAPIS ================= */
  function snapNow() {
    if (lock || !canvas) return;
    var json = JSON.stringify(canvas.toJSON());
    if (hist[hi] === json) { scheduleSave(); return; }
    hist = hist.slice(0, hi + 1);
    hist.push(json);
    if (hist.length > 60) hist.shift();
    hi = hist.length - 1;
    updateHistUI();
    scheduleSave();
  }
  function restore(jsonStr) {
    lock = true;
    return canvas.loadFromJSON(JSON.parse(jsonStr)).then(function () {
      canvas.renderAll();
      lock = false;
      refreshLayers();
      syncProps();
    }).catch(function (e) { lock = false; console.error(e); });
  }
  function undo() { if (hi <= 0) return; hi--; restore(hist[hi]).then(updateHistUI); }
  function redo() { if (hi >= hist.length - 1) return; hi++; restore(hist[hi]).then(updateHistUI); }
  function updateHistUI() {
    var u = $('btnUndo'), r = $('btnRedo');
    if (u) u.disabled = hi <= 0;
    if (r) r.disabled = hi >= hist.length - 1;
  }
  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        localStorage.setItem(KEY, JSON.stringify({
          json: canvas.toJSON(), g: state.g, cloth: state.cloth
        }));
        var info = $('saveInfo');
        if (info) { info.textContent = 'Zapisano automatycznie ✓'; setTimeout(function () {
          info.textContent = 'Projekt zapisuje się automatycznie w tej przeglądarce.';
        }, 1600); }
      } catch (e) { /* quota — pomijamy */ }
    }, 500);
  }

  /* ================= DODAWANIE OBIEKTÓW ================= */
  function baseProps(extra) {
    return Object.assign({
      originX: 'center', originY: 'center', left: W / 2, top: 340,
      cornerColor: '#e63946', cornerStrokeColor: '#ffffff',
      borderColor: '#e63946', cornerSize: 12, transparentCorners: false,
      cornerStyle: 'rect', borderScaleFactor: 1.6
    }, extra || {});
  }
  function addText(str, opts) {
    var t = new fabric.IText(str || 'TWÓJ\nNAPIS', baseProps(Object.assign({
      fontFamily: 'Arial Black', fontSize: 64, fill: '#ffffff',
      textAlign: 'center', lineHeight: 1.12, letterSpacing: 0
    }, opts || {})));
    canvas.add(t);
    canvas.setActiveObject(t);
    return t;
  }
  function addShape(obj) {
    canvas.add(obj);
    canvas.setActiveObject(obj);
    return obj;
  }

  /* ================= WARSTWY ================= */
  function kindOf(o) {
    if (o instanceof fabric.IText || o instanceof fabric.Text || o instanceof fabric.Textbox) return 'TEKST';
    if (o instanceof fabric.FabricImage || o instanceof fabric.Image) return 'OBRAZ';
    return 'KSZTAŁT';
  }
  function labelOf(o) {
    if (kindOf(o) === 'TEKST') {
      var s = String(o.text || '').split('\n').join(' · ');
      return s.length > 26 ? s.slice(0, 26) + '…' : s;
    }
    if (kindOf(o) === 'OBRAZ') return 'obraz / logo';
    if (o instanceof fabric.Rect) return 'prostokąt';
    if (o instanceof fabric.Circle) return 'koło';
    if (o instanceof fabric.Path) return 'gwiazdka';
    return 'obiekt';
  }
  function refreshLayers() {
    var ul = $('layers');
    if (!ul || !canvas) return;
    var objs = canvas.getObjects().slice().reverse();
    var active = canvas.getActiveObject();
    if (!objs.length) {
      ul.innerHTML = '<li class="empty">Brak obiektów — dodaj napis lub obraz.</li>';
      return;
    }
    ul.innerHTML = '';
    objs.forEach(function (o) {
      var li = document.createElement('li');
      li.innerHTML = '<span>' + labelOf(o).replace(/</g, '&lt;') + '</span><span class="kind">' + kindOf(o) + '</span>';
      if (o === active) li.classList.add('active');
      li.addEventListener('click', function () {
        canvas.setActiveObject(o);
        canvas.requestRenderAll();
        refreshLayers();
        syncProps();
      });
      ul.appendChild(li);
    });
  }

  /* ================= WŁAŚCIWOŚCI ================= */
  function activeObj() { return canvas ? canvas.getActiveObject() : null; }
  function isText(o) { return o && (o instanceof fabric.IText || o instanceof fabric.Text || o instanceof fabric.Textbox); }

  function syncProps() {
    var o = activeObj();
    var body = $('propsBody'), none = $('noneSel');
    if (!body) return;
    if (!o) { body.hidden = true; none.hidden = false; return; }
    none.hidden = true; body.hidden = false;
    body.classList.toggle('no-text', !isText(o));

    if (isText(o)) {
      $('pFont').value = o.fontFamily || 'Arial Black';
      $('pSize').value = Math.round(o.fontSize || 64);
      $('pSizeOut').textContent = Math.round(o.fontSize || 64);
      $('pBold').classList.toggle('on', o.fontWeight === 'bold' || o.fontWeight === 700);
      $('pItalic').classList.toggle('on', o.fontStyle === 'italic');
    }
    if (typeof o.fill === 'string') $('pFill').value = o.fill;
    $('pStroke').checked = !!o.stroke;
    $('pStrokeColor').value = typeof o.stroke === 'string' ? o.stroke : '#0a0a0c';
    $('pShadow').checked = !!o.shadow;
    $('pBlurOut').textContent = o.shadow ? Math.round(o.shadow.blur || 8) : 8;
    $('pBlur').value = o.shadow ? Math.round(o.shadow.blur || 8) : 8;
  }
  function applyProp(fn, commit) {
    var o = activeObj();
    if (!o) return;
    fn(o);
    o.setCoords();
    canvas.requestRenderAll();
    if (commit) snapNow();
  }

  /* ================= BUDOWA UI ================= */
  function buildUI() {
    /* krój */
    var seg = $('garmentSeg');
    window.GARMENT_ORDER.forEach(function (g) {
      var b = document.createElement('button');
      b.setAttribute('data-g', g);
      b.textContent = window.GARMENTS[g].label;
      b.addEventListener('click', function () {
        state.g = g;
        seg.querySelectorAll('button').forEach(function (x) { x.classList.toggle('active', x === b); });
        setBg().then(snapNow);
      });
      seg.appendChild(b);
    });
    seg.querySelector('button').classList.add('active');

    /* kolory ubrania */
    var box = $('clothColors');
    CLOTH_COLORS.forEach(function (c) {
      var b = document.createElement('button');
      b.className = 'swatch'; b.style.background = c; b.setAttribute('data-c', c);
      b.addEventListener('click', function () { pickCloth(c); });
      box.appendChild(b);
    });
    function pickCloth(c) {
      state.cloth = c;
      box.querySelectorAll('.swatch').forEach(function (x) {
        x.classList.toggle('active', x.getAttribute('data-c') === c);
      });
      $('clothColor').value = c;
      setBg().then(snapNow);
    }
    box.querySelector('.swatch').classList.add('active');
    $('clothColor').addEventListener('input', function (e) { pickCloth(e.target.value); });

    /* presety */
    var pr = $('presets');
    PRESETS.forEach(function (p) {
      var b = document.createElement('button');
      b.textContent = p.replace('|', ' ');
      b.addEventListener('click', function () {
        addText(p.replace('|', '\n'));
        snapNow();
      });
      pr.appendChild(b);
    });
  }

  function bindUI() {
    $('addText').addEventListener('click', function () { addText('TWÓJ\nNAPIS'); snapNow(); });

    $('addImage').addEventListener('click', function () { $('fileIn').click(); });
    $('fileIn').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        fabric.Image.fromURL(rd.result).then(function (img) {
          img.set(baseProps());
          img.scaleToWidth(Math.min(260, W * 0.55));
          canvas.add(img);
          canvas.setActiveObject(img);
          snapNow();
        });
      };
      rd.readAsDataURL(f);
      e.target.value = '';
    });

    $('addRect').addEventListener('click', function () {
      addShape(new fabric.Rect(baseProps({ width: 170, height: 115, fill: state.objColor, rx: 0, ry: 0 })));
      snapNow();
    });
    $('addCircle').addEventListener('click', function () {
      addShape(new fabric.Circle(baseProps({ radius: 68, fill: state.objColor })));
      snapNow();
    });
    $('addStar').addEventListener('click', function () {
      var p = new fabric.Path(STAR, baseProps({ fill: state.objColor }));
      canvas.add(p);
      p.scaleToWidth(150);
      p.set({ left: W / 2, top: 340 });
      canvas.setActiveObject(p);
      snapNow();
    });

    /* właściwości */
    $('pFont').addEventListener('change', function (e) {
      applyProp(function (o) { if (isText(o)) o.set('fontFamily', e.target.value); }, true);
    });
    $('pSize').addEventListener('input', function (e) {
      $('pSizeOut').textContent = e.target.value;
      applyProp(function (o) { if (isText(o)) o.set('fontSize', +e.target.value); }, false);
    });
    $('pSize').addEventListener('change', function () { snapNow(); });
    $('pBold').addEventListener('click', function () {
      applyProp(function (o) {
        if (!isText(o)) return;
        o.set('fontWeight', (o.fontWeight === 'bold' || o.fontWeight === 700) ? 'normal' : 'bold');
      }, true);
      syncProps();
    });
    $('pItalic').addEventListener('click', function () {
      applyProp(function (o) {
        if (!isText(o)) return;
        o.set('fontStyle', o.fontStyle === 'italic' ? 'normal' : 'italic');
      }, true);
      syncProps();
    });
    $('pFill').addEventListener('input', function (e) {
      state.objColor = e.target.value;
      applyProp(function (o) { o.set('fill', e.target.value); }, false);
    });
    $('pFill').addEventListener('change', function () { snapNow(); });
    $('pStroke').addEventListener('change', function (e) {
      applyProp(function (o) {
        if (e.target.checked) {
          o.set({ stroke: $('pStrokeColor').value, strokeWidth: Math.max(2, (o.fontSize || 40) * 0.07), paintFirst: 'stroke' });
        } else { o.set({ stroke: null, strokeWidth: 0 }); }
      }, true);
    });
    $('pStrokeColor').addEventListener('input', function (e) {
      applyProp(function (o) { if (o.stroke) o.set('stroke', e.target.value); }, false);
    });
    $('pStrokeColor').addEventListener('change', function () { snapNow(); });
    $('pShadow').addEventListener('change', function (e) {
      applyProp(function (o) {
        o.set('shadow', e.target.checked
          ? new fabric.Shadow({ color: 'rgba(0,0,0,.55)', blur: +$('pBlur').value, offsetX: 4, offsetY: 6 })
          : null);
      }, true);
      syncProps();
    });
    $('pBlur').addEventListener('input', function (e) {
      $('pBlurOut').textContent = e.target.value;
      applyProp(function (o) {
        if (o.shadow) o.set('shadow', new fabric.Shadow({ color: o.shadow.color || 'rgba(0,0,0,.55)', blur: +e.target.value, offsetX: o.shadow.offsetX || 4, offsetY: o.shadow.offsetY || 6 }));
      }, false);
    });
    $('pBlur').addEventListener('change', function () { snapNow(); });
    $('pCenterX').addEventListener('click', function () {
      applyProp(function (o) { o.set('left', W / 2); }, true);
    });
    $('pCenterY').addEventListener('click', function () {
      applyProp(function (o) { o.set('top', H / 2); }, true);
    });

    /* warstwy */
    $('layUp').addEventListener('click', function () {
      var o = activeObj(); if (!o) return;
      if (typeof canvas.bringObjectForward === 'function') canvas.bringObjectForward(o);
      else if (o.bringForward) o.bringForward();
      canvas.requestRenderAll(); refreshLayers(); snapNow();
    });
    $('layDown').addEventListener('click', function () {
      var o = activeObj(); if (!o) return;
      if (typeof canvas.sendObjectBackward === 'function') canvas.sendObjectBackward(o);
      else if (o.sendBackward) o.sendBackward();
      canvas.requestRenderAll(); refreshLayers(); snapNow();
    });
    $('layDup').addEventListener('click', function () {
      var o = activeObj(); if (!o) return;
      Promise.resolve(o.clone()).then(function (c) {
        c.set({ left: (o.left || 0) + 18, top: (o.top || 0) + 18, cornerColor: '#e63946', cornerStrokeColor: '#ffffff', borderColor: '#e63946', cornerSize: 12, transparentCorners: false, cornerStyle: 'rect' });
        canvas.add(c);
        canvas.setActiveObject(c);
        snapNow();
      });
    });
    $('layDel').addEventListener('click', deleteActive);

    /* historia / projekt */
    $('btnUndo').addEventListener('click', undo);
    $('btnRedo').addEventListener('click', redo);
    $('btnSave').addEventListener('click', function () { snapNow(); });
    $('btnLoad').addEventListener('click', function () {
      try {
        var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (!saved || !saved.json) return;
        state.g = saved.g || state.g;
        state.cloth = saved.cloth || state.cloth;
        document.querySelectorAll('#garmentSeg button').forEach(function (x) {
          x.classList.toggle('active', x.getAttribute('data-g') === state.g);
        });
        lock = true;
        canvas.loadFromJSON(saved.json).then(function () {
          canvas.renderAll(); lock = false;
          hist = [JSON.stringify(canvas.toJSON())]; hi = 0;
          refreshLayers(); syncProps(); updateHistUI();
        });
      } catch (e) { console.error(e); }
    });
    $('btnClear').addEventListener('click', function () {
      canvas.getObjects().slice().forEach(function (o) { canvas.remove(o); });
      canvas.discardActiveObject();
      canvas.requestRenderAll();
      refreshLayers(); syncProps(); snapNow();
    });
    $('btnRandom').addEventListener('click', function () {
      var keys = window.GARMENT_ORDER;
      state.g = keys[Math.floor(Math.random() * keys.length)];
      state.cloth = CLOTH_COLORS[Math.floor(Math.random() * CLOTH_COLORS.length)];
      document.querySelectorAll('#garmentSeg button').forEach(function (x) {
        x.classList.toggle('active', x.getAttribute('data-g') === state.g);
      });
      document.querySelectorAll('#clothColors .swatch').forEach(function (x) {
        x.classList.toggle('active', x.getAttribute('data-c') === state.cloth);
      });
      $('clothColor').value = state.cloth;
      var p = PRESETS[Math.floor(Math.random() * PRESETS.length)];
      canvas.getObjects().slice().forEach(function (o) { canvas.remove(o); });
      setBg().then(function () {
        addText(p.replace('|', '\n'), {
          fill: OBJ_COLORS[Math.floor(Math.random() * OBJ_COLORS.length)],
          fontSize: 48 + Math.floor(Math.random() * 40)
        });
        snapNow();
      });
    });

    /* eksport */
    $('btnPng').addEventListener('click', function () { exportPNG(true); });
    $('btnPngTee').addEventListener('click', function () { exportPNG(false); });
    $('btnSvg').addEventListener('click', function () {
      canvas.discardActiveObject(); canvas.requestRenderAll();
      var svg = canvas.toSVG();
      downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), 'projekt-pro.svg');
    });

    /* klawiatura */
    window.addEventListener('keydown', function (e) {
      if (!canvas) return;
      var o = canvas.getActiveObject();
      if (o && o.isEditing) return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && o) {
        e.preventDefault(); deleteActive();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        e.shiftKey ? redo() : undo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
    });
  }

  function deleteActive() {
    if (!canvas) return;
    var objs = canvas.getActiveObjects();
    if (!objs.length) return;
    objs.forEach(function (o) { canvas.remove(o); });
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    refreshLayers(); syncProps(); snapNow();
  }

  /* ================= EKSPORT ================= */
  function downloadBlob(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }
  function exportPNG(withBg) {
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    var bg = canvas.backgroundImage;
    if (!withBg) canvas.backgroundImage = null;
    var result = canvas.toDataURL({ format: 'png', multiplier: 2 });
    Promise.resolve(result).then(function (url) {
      if (!withBg) { canvas.backgroundImage = bg; canvas.requestRenderAll(); }
      var a = document.createElement('a');
      a.href = url; a.download = withBg ? 'projekt-pro.png' : 'nadruk-pro.png';
      document.body.appendChild(a); a.click(); a.remove();
    });
  }

  /* ================= INIT ================= */
  function init() {
    if (!window.fabric) { setStatus('err', 'błąd: brak fabric.js'); return; }
    if (!window.GARMENTS) { setStatus('err', 'błąd: brak makiet'); return; }
    try {
      buildUI();

      canvas = new fabric.Canvas('c', {
        width: W, height: H,
        preserveObjectStacking: true,
        backgroundColor: '',
        selectionColor: 'rgba(230,57,70,.08)',
        selectionBorderColor: '#e63946',
        selectionLineWidth: 1
      });

      bindUI();

      canvas.on('selection:created', function () { refreshLayers(); syncProps(); });
      canvas.on('selection:updated', function () { refreshLayers(); syncProps(); });
      canvas.on('selection:cleared', function () { refreshLayers(); syncProps(); });
      canvas.on('object:added', function () { if (!lock) { refreshLayers(); snapNow(); } });
      canvas.on('object:removed', function () { if (!lock) refreshLayers(); });
      canvas.on('object:modified', function () { if (!lock) snapNow(); });
      canvas.on('object:moving', function (e) {
        var o = e.target;
        if (!o) return;
        o.left = Math.max(8, Math.min(W - 8, o.left));
        o.top = Math.max(8, Math.min(H - 8, o.top));
      });
      canvas.on('text:changed', function () { if (!lock) { refreshLayers(); scheduleSave(); } });

      /* odtworzenie z autozapisu lub start domyślny */
      var saved = null;
      try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}

      var start = (saved && saved.json && saved.json.objects)
        ? (function () {
            state.g = saved.g || state.g;
            state.cloth = saved.cloth || state.cloth;
            document.querySelectorAll('#garmentSeg button').forEach(function (x) {
              x.classList.toggle('active', x.getAttribute('data-g') === state.g);
            });
            lock = true;
            return canvas.loadFromJSON(saved.json).then(function () {
              canvas.renderAll(); lock = false;
              if (!canvas.backgroundImage) return setBg();
            });
          })()
        : setBg().then(function () {
            addText('REKSIO\nFIGHT TEAM');
          });

      start.then(function () {
        refreshLayers(); syncProps();
        hist = [JSON.stringify(canvas.toJSON())]; hi = 0;
        updateHistUI();
        setStatus('ok', 'silnik: fabric 7.4 · obiekty: ' + canvas.getObjects().length);
      });
    } catch (e) {
      console.error(e);
      setStatus('err', 'błąd inicjalizacji: ' + (e && e.message));
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
