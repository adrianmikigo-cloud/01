/* Galeria multimediów — slider z dopasowaniem do okna, pełnym ekranem i gestami.
   Zasady animacji wg skilli emil-design-eng / animate / gestures / mobile-native:
   - animacje tylko transform/opacity, mocne ease-out, UI < 300 ms
   - gest: w trakcie przeciągania pozycja 1:1 za palcem (bez easingu), po puszczeniu fizyka
   - klawiatura: zmiana bez długiej animacji (częsta akcja)
   - prefers-reduced-motion: bez autoplay i bez ruchu */
(function () {
  "use strict";
  var DATA = window.GALLERY_DATA || { items: [] };
  var items = DATA.items || [];
  var $ = function (id) { return document.getElementById(id); };

  var slider = $("slider"), stage = $("stage"), wrap = $("mediaWrap");
  var video = $("stageVideo"), stageImg = $("stageImg"), ambientImg = $("ambientImg");
  var prevBtn = $("prevBtn"), nextBtn = $("nextBtn"), fsBtn = $("fsBtn");
  var counter = $("counter"), badge = $("itemBadge");
  var infoPanel = $("infoPanel"), itemGroup = $("itemGroup"), itemTitle = $("itemTitle");
  var itemDesc = $("itemDesc"), itemMeta = $("itemMeta");
  var playBtn = $("playBtn"), playLabel = $("playLabel"), showBtn = $("showBtn");
  var dlBtn = $("dlBtn"), dl2Btn = $("dl2Btn");
  var progressBar = $("progressBar"), playFlash = $("playFlash"), hint = $("hint");
  var filmstrip = $("filmstrip"), grid = $("grid"), chipsBox = $("chips");
  var searchInput = $("searchInput"), emptyState = $("emptyState"), countText = $("countText");
  var liveRegion = $("liveRegion");

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var easeOut = "cubic-bezier(0.23, 1, 0.32, 1)";
  var easeInOut = "cubic-bezier(0.77, 0, 0.175, 1)";

  /* ---------- Nagłówki z danych ---------- */
  $("kicker").textContent = DATA.kicker || "";
  $("brandTitle").textContent = DATA.title || "Galeria";
  $("introText").textContent = DATA.intro || "";
  $("footerNote").textContent = (DATA.baseNote || "") + ". Strzałki pod rolką zmieniają materiał, przycisk pełnego ekranu w tym samym pasku włącza pełny ekran — materiał sam dopasowuje się do okna.";
  var other = $("otherGallery");
  if (DATA.otherGallery) { other.href = DATA.otherGallery; other.textContent = DATA.otherLabel || "Druga galeria →"; }
  var sourceLink = $("sourceLink");
  if (DATA.sourceUrl) sourceLink.href = DATA.sourceUrl;

  /* ---------- Stan ---------- */
  var groups = [];
  items.forEach(function (it) { if (groups.indexOf(it.group) === -1) groups.push(it.group); });
  var activeGroup = "all";
  var animateOnce = true; /* wejscie siatki: tylko pierwszy render i zmiana grupy */
  var query = "";
  var list = items.slice();   /* bieżąca (przefiltrowana) lista do slidera */
  var idx = 0;                 /* pozycja w list */
  var currentId = null;
  var slideshowTimer = null;
  var suppressClick = false;
  var navAnim = null;
  var pseudoFs = false;

  function norm(s) {
    return (s || "").toLowerCase().replace(/ł/g, "l").replace(/đ/g, "d").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function current() { return list[idx] || null; }

  /* ---------- Filtrowanie (grupa + wyszukiwarka) ---------- */
  function applyFilter(keepId) {
    var q = norm(query);
    list = items.filter(function (it) {
      if (activeGroup !== "all" && it.group !== activeGroup) return false;
      if (!q) return true;
      return norm(it.title + " " + (it.desc || "") + " " + it.group).indexOf(q) !== -1;
    });
    var found = -1;
    if (keepId != null) {
      for (var i = 0; i < list.length; i++) if (list[i].id === keepId) { found = i; break; }
    }
    idx = found >= 0 ? found : 0;
    emptyState.hidden = list.length > 0;
    grid.hidden = list.length === 0;
    filmstrip.hidden = list.length === 0;
    prevBtn.disabled = nextBtn.disabled = list.length < 2;
    countText.textContent = list.length
      ? "Pokazano " + list.length + " z " + items.length + " materiałów"
      : "Brak wyników";
    renderChips();
    renderFilmstrip();
    renderGrid(animateOnce);
    animateOnce = false;
    if (list.length) setItem({ animate: false, announce: false });
    else renderEmpty();
  }

  function renderEmpty() {
    itemGroup.textContent = "—";
    itemTitle.textContent = "Brak wyników";
    itemDesc.textContent = "Zmień frazę wyszukiwania lub wybierz inną grupę powyżej.";
    itemMeta.textContent = "";
    counter.textContent = "0 / 0";
    badge.textContent = "";
    video.pause();
    video.removeAttribute("src"); video.load();
    stageImg.hidden = true; video.hidden = true;
    ambientImg.removeAttribute("src");
    stopSlideshow();
    playBtn.hidden = true; showBtn.hidden = true;
    dlBtn.hidden = true; dl2Btn.hidden = true;
    progressBar.style.transform = "scaleX(0)";
  }

  /* ---------- Chips grup ---------- */
  function renderChips() {
    chipsBox.innerHTML = "";
    var all = [{ name: "all", label: "Wszystkie", n: items.length }].concat(
      groups.map(function (g) {
        return { name: g, label: g, n: items.filter(function (it) { return it.group === g; }).length };
      })
    );
    all.forEach(function (c, ci) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.setAttribute("aria-pressed", c.name === activeGroup ? "true" : "false");
      b.innerHTML = escapeHtml(c.label) + ' <span class="n">' + c.n + "</span>";
      b.addEventListener("click", function () {
        if (activeGroup !== c.name) {
          activeGroup = c.name; animateOnce = true; applyFilter(currentId);
          var restored = chipsBox.children[ci];
          if (restored) restored.focus();
        }
      });
      chipsBox.appendChild(b);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- Filmstrip ---------- */
  function renderFilmstrip() {
    filmstrip.innerHTML = "";
    list.forEach(function (it, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "thumb";
      b.dataset.type = it.type;
      b.setAttribute("aria-label", (it.type === "video" ? "Odtwórz: " : "Pokaż: ") + it.title);
      b.setAttribute("aria-current", it.id === currentId ? "true" : "false");
      var img = document.createElement("img");
      img.src = it.thumb || it.poster;
      img.alt = "";
      img.loading = "lazy";
      b.appendChild(img);
      b.addEventListener("click", function () { goTo(i, { animate: true }); });
      filmstrip.appendChild(b);
    });
  }

  function syncFilmstrip() {
    var thumbs = filmstrip.children;
    for (var i = 0; i < thumbs.length; i++) {
      var on = list[i] && list[i].id === currentId;
      thumbs[i].setAttribute("aria-current", on ? "true" : "false");
      if (on) thumbs[i].scrollIntoView({ block: "nearest", inline: "center", behavior: reduced ? "auto" : "smooth" });
    }
  }

  /* ---------- Siatka przeglądarki ---------- */
  function renderGrid(animateEntrance) {
    grid.innerHTML = "";
    grid.classList.toggle("enter", !!animateEntrance);
    list.forEach(function (it, i) {
      var card = document.createElement("button");
      card.type = "button";
      card.className = "card" + (it.id === currentId ? " active" : "");
      card.dataset.id = it.id;
      card.setAttribute("aria-label", "Pokaż materiał: " + it.title);

      var media = document.createElement("span");
      media.className = "card-media";
      var img = document.createElement("img");
      img.src = it.thumb || it.poster;
      img.alt = it.title;
      img.loading = "lazy";
      img.style.aspectRatio = (it.aspect || "9/16").replace("/", " / ");
      media.appendChild(img);

      var bdg = document.createElement("span");
      bdg.className = "card-badge";
      bdg.textContent = it.badge || (it.type === "video" ? "MP4" : "JPG");
      media.appendChild(bdg);

      if (it.type === "video") {
        var pl = document.createElement("span");
        pl.className = "card-play";
        pl.setAttribute("aria-hidden", "true");
        pl.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>';
        media.appendChild(pl);
      }

      var body = document.createElement("span");
      body.className = "card-body";
      var t = document.createElement("span"); t.className = "card-title"; t.textContent = it.title;
      var m = document.createElement("span"); m.className = "card-meta"; m.textContent = it.meta || it.group;
      body.appendChild(t); body.appendChild(m);
      card.appendChild(media); card.appendChild(body);

      if (animateEntrance && i < 16) {
        card.style.animationDelay = (Math.min(i, 7) * 16 + (i % 3) * 7) + "ms";
      }
      card.addEventListener("click", function () {
        goTo(i, { animate: true });
        slider.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      });
      grid.appendChild(card);
    });
  }

  function syncGrid() {
    var cards = grid.children;
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.toggle("active", cards[i].dataset.id === currentId);
    }
  }

  /* Przyciski pobierania są ikonowe (kwadratowe) — etykieta trafia do .btn-label,
     aria-label i title, żeby ikonę zastępowała zamiana textContent całego przycisku. */
  function setDownloadLabel(btn, label) {
    var lab = btn.querySelector(".btn-label");
    if (lab) lab.textContent = label;
    btn.setAttribute("aria-label", label);
    btn.title = label;
  }

  /* ---------- Wyświetlanie bieżącego materiału ---------- */
  function setItem(opts) {
    opts = opts || {};
    var it = current();
    if (!it) return;
    var dir = opts.dir || 0;
    currentId = it.id;

    /* media */
    wrap.getAnimations().forEach(function (a) { a.cancel(); });
    navAnim = null;
    wrap.style.transform = ""; wrap.style.opacity = "";
    if (it.type === "video") {
      stageImg.hidden = true;
      video.hidden = false;
      video.setAttribute("aria-label", "Materiał wideo: " + it.title);
      if (video.getAttribute("src") !== it.src) {
        video.poster = it.poster || "";
        video.src = it.src;
        video.load();
      }
      if (!reduced && opts.autoplay !== false) {
        var p = video.play();
        if (p && p.catch) p.catch(function () { /* autoplay zablokowane — użytkownik naciśnie play */ });
      } else {
        video.pause();
      }
    } else {
      video.pause();
      if (video.getAttribute("src")) { video.removeAttribute("src"); video.load(); }
      video.hidden = true;
      stageImg.hidden = false;
      stageImg.src = it.src;
      stageImg.alt = it.title;
    }
    if (ambientImg.getAttribute("src") !== (it.poster || it.thumb)) {
      ambientImg.src = it.poster || it.thumb || "";
    }

    /* teksty i przyciski */
    itemGroup.textContent = it.group + (it.type === "video" ? "" : "");
    itemTitle.textContent = it.title;
    itemDesc.textContent = it.desc || "";
    itemMeta.textContent = it.meta || "";
    badge.textContent = it.badge || (it.type === "video" ? "MP4 · 9:16" : "JPG");
    counter.textContent = (idx + 1) + " / " + list.length;
    document.title = it.title + " — " + (DATA.title || "Galeria");

    dlBtn.href = it.download || it.src;
    setDownloadLabel(dlBtn, it.downloadLabel || "Pobierz");
    dlBtn.hidden = !it.download;
    if (it.download2) {
      dl2Btn.href = it.download2;
      setDownloadLabel(dl2Btn, it.download2Label || "Pobierz JPG");
      dl2Btn.hidden = false;
    } else dl2Btn.hidden = true;

    var isVideo = it.type === "video";
    playBtn.hidden = !isVideo;
    showBtn.hidden = list.length < 2;
    syncPlayUI();
    progressBar.style.transform = "scaleX(0)";

    /* animacja wejścia (kierunkowa, transform/opacity) */
    if (opts.animate && !reduced && dir !== 0) {
      var fromX = opts.fromX != null ? opts.fromX : dir * 34;
      navAnim = wrap.animate(
        [
          { transform: "translateX(" + fromX + "px) scale(.985)", opacity: .35 },
          { transform: "translateX(0px) scale(1)", opacity: 1 }
        ],
        { duration: 260, easing: easeOut, fill: "backwards" }
      );
    }
    if (opts.animate && !reduced) {
      infoPanel.classList.remove("anim");
      void infoPanel.offsetWidth;
      infoPanel.classList.add("anim");
    }

    syncFilmstrip();
    syncGrid();
    preloadNeighbours();

    if (opts.announce !== false && liveRegion) {
      liveRegion.textContent = it.title + " — materiał " + (idx + 1) + " z " + list.length;
    }
    try { history.replaceState(null, "", "#" + encodeURIComponent(it.id)); } catch (e) { /* noop */ }
    resetSlideshowTimer();
  }

  var preloadVideo = document.createElement("video");
  preloadVideo.preload = "metadata";
  preloadVideo.muted = true;
  function preloadNeighbours() {
    [idx - 1, idx + 1].forEach(function (i) {
      var it = list[i];
      if (!it) return;
      var im = new Image();
      im.src = it.poster || it.thumb || "";
    });
    var next = list[(idx + 1) % list.length];
    if (next && next.type === "video" && list.length > 1 && preloadVideo.getAttribute("src") !== next.src) {
      preloadVideo.src = next.src;
    }
  }

  /* ---------- Nawigacja ---------- */
  function goTo(i, opts) {
    if (!list.length) return;
    opts = opts || {};
    var n = list.length;
    var target = ((i % n) + n) % n;
    var dir = opts.dir != null ? opts.dir : (target > idx ? 1 : target < idx ? -1 : 0);
    idx = target;
    hideHint();
    setItem({ dir: dir, animate: opts.animate !== false, fromX: opts.fromX });
  }
  function step(d, opts) {
    if (!list.length) return;
    opts = opts || {};
    goTo(idx + d, { dir: d, animate: opts.animate });
  }
  prevBtn.addEventListener("click", function () { step(-1, { animate: true }); });
  nextBtn.addEventListener("click", function () { step(1, { animate: true }); });

  /* ---------- Odtwarzanie ---------- */
  function syncPlayUI() {
    var playing = !video.paused && !video.hidden && current() && current().type === "video";
    playBtn.setAttribute("aria-pressed", playing ? "true" : "false");
    playLabel.textContent = playing ? "Pauza" : "Odtwórz";
    Array.prototype.forEach.call(playBtn.querySelectorAll(".ic-play,.ic-pause"), function (svg) {
      var isPlay = svg.classList.contains("ic-play");
      svg.hidden = playing ? isPlay : !isPlay;
    });
    Array.prototype.forEach.call(playFlash.querySelectorAll(".ic-play,.ic-pause"), function (svg) {
      var isPlay = svg.classList.contains("ic-play");
      svg.hidden = playing ? isPlay : !isPlay;
    });
    stage.classList.toggle("is-playing", playing);
  }
  function flashPlayIcon() {
    if (reduced) return;
    playFlash.classList.add("show");
    var a = playFlash.animate(
      [{ transform: "translate(-50%,-50%) scale(.82)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: .35 }, { opacity: 0, offset: 1 }],
      { duration: 340, easing: easeOut }
    );
    if (a && a.finished) a.finished.then(function () { playFlash.classList.remove("show"); }).catch(function () { playFlash.classList.remove("show"); });
    else setTimeout(function () { playFlash.classList.remove("show"); }, 350);
  }
  function togglePlay() {
    var it = current();
    if (!it || it.type !== "video") return;
    if (video.paused) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
    else video.pause();
    flashPlayIcon();
  }
  playBtn.addEventListener("click", togglePlay);
  video.addEventListener("play", syncPlayUI);
  video.addEventListener("pause", syncPlayUI);
  var progRaf = 0;
  video.addEventListener("timeupdate", function () {
    if (progRaf) return;
    progRaf = requestAnimationFrame(function () {
      progRaf = 0;
      if (video.duration > 0) progressBar.style.transform = "scaleX(" + (video.currentTime / video.duration) + ")";
    });
  });
  stage.addEventListener("click", function (e) {
    if (suppressClick) return;
    if (e.target.closest("button,a,.panel,.filmstrip")) return;
    togglePlay();
    hideHint();
  });

  /* ---------- Pełny ekran ---------- */
  function isFs() { return !!(document.fullscreenElement || pseudoFs); }
  function syncFsUI() {
    var on = isFs();
    fsBtn.setAttribute("aria-pressed", on ? "true" : "false");
    fsBtn.setAttribute("aria-label", on ? "Wyjdź z trybu pełnoekranowego" : "Tryb pełnoekranowy");
    fsBtn.querySelector(".ic-fs-enter").hidden = on;
    fsBtn.querySelector(".ic-fs-exit").hidden = !on;
    document.body.classList.toggle("locked", pseudoFs);
  }
  function exitPseudoFs() {
    pseudoFs = false;
    slider.classList.remove("pseudo-fs");
    syncFsUI();
  }
  fsBtn.addEventListener("click", function () {
    hideHint();
    if (document.fullscreenElement) {
      document.exitFullscreen();
      return;
    }
    if (pseudoFs) { exitPseudoFs(); return; }
    var target = slider;
    var req = target.requestFullscreen || target.webkitRequestFullscreen;
    if (req) {
      try {
        var p = req.call(target);
        if (p && p.catch) p.catch(function () { pseudoFs = true; slider.classList.add("pseudo-fs"); syncFsUI(); });
      } catch (e) {
        pseudoFs = true; slider.classList.add("pseudo-fs"); syncFsUI();
      }
    } else {
      pseudoFs = true; slider.classList.add("pseudo-fs"); syncFsUI();
    }
  });
  document.addEventListener("fullscreenchange", syncFsUI);
  document.addEventListener("webkitfullscreenchange", syncFsUI);

  /* ---------- Pokaz slajdów ---------- */
  function stopSlideshow() {
    if (slideshowTimer) { clearInterval(slideshowTimer); slideshowTimer = null; }
    showBtn.setAttribute("aria-pressed", "false");
  }
  function resetSlideshowTimer() {
    if (!slideshowTimer) return;
    stopSlideshow();
    startSlideshow(true);
  }
  function startSlideshow(keepPressed) {
    if (list.length < 2) return;
    slideshowTimer = setInterval(function () {
      if (!document.hidden) step(1, { animate: true });
    }, 6000);
    showBtn.setAttribute("aria-pressed", "true");
  }
  showBtn.addEventListener("click", function () {
    if (slideshowTimer) stopSlideshow();
    else { startSlideshow(); hideHint(); }
  });
  /* ---------- Gest przeciągania (1:1 za palcem) ---------- */
  var drag = null;
  stage.addEventListener("pointerdown", function (e) {
    if (e.target.closest("button,a,.panel")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag = { x0: e.clientX, t0: performance.now(), id: e.pointerId, moved: false, pts: [{ x: e.clientX, t: performance.now() }] };
    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    wrap.getAnimations().forEach(function (a) { a.cancel(); });
    navAnim = null;
    wrap.style.transform = ""; wrap.style.opacity = "";
  });
  stage.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x0;
    drag.pts.push({ x: e.clientX, t: performance.now() });
    while (drag.pts.length > 2 && performance.now() - drag.pts[0].t > 120) drag.pts.shift();
    if (!drag.moved && Math.abs(dx) > 6) drag.moved = true;
    if (drag.moved) {
      /* TRACK: pozycja wprost spod palca — zero easingu, zero przejść */
      wrap.style.transform = "translateX(" + dx + "px)";
      wrap.style.opacity = String(Math.max(.45, 1 - Math.abs(dx) / (stage.clientWidth * 1.6)));
    }
  });
  function endDrag(e, cancelled) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    var dx = e ? e.clientX - drag.x0 : 0;
    var velocity = 0; /* px/ms z ostatniej chwili gestu (nie srednia z calego przeciegniecia) */
    if (drag.pts && drag.pts.length > 1) {
      var p0 = drag.pts[0], p1 = drag.pts[drag.pts.length - 1];
      var dtv = Math.max(1, p1.t - p0.t);
      velocity = Math.abs(p1.x - p0.x) / dtv;
    }
    var moved = drag.moved;
    drag = null;
    if (moved) {
      suppressClick = true;
      setTimeout(function () { suppressClick = false; }, 60);
    }
    if (cancelled || list.length < 2) { snapBack(dx); return; }
    var threshold = Math.max(56, stage.clientWidth * 0.16);
    if ((dx < -threshold || (dx < -24 && velocity > 0.45))) { releaseNav(1, dx); }
    else if ((dx > threshold || (dx > 24 && velocity > 0.45))) { releaseNav(-1, dx); }
    else snapBack(dx);
  }
  function snapBack(dx) {
    if (reduced) { wrap.style.transform = ""; wrap.style.opacity = ""; return; }
    var a = wrap.animate(
      [{ transform: "translateX(" + dx + "px)", opacity: .8 }, { transform: "translateX(0px)", opacity: 1 }],
      { duration: 220, easing: easeOut, fill: "forwards" }
    );
    a.finished.then(function () { wrap.style.transform = ""; wrap.style.opacity = ""; }).catch(function () {});
  }
  function releaseNav(dir, dx) {
    hideHint();
    if (reduced) { wrap.style.transform = ""; wrap.style.opacity = ""; step(dir, { animate: false }); return; }
    /* RELEASE: dokończ ruch w stronę zmiany materiału, potem płynnie wjedź nowy */
    var switched = false;
    function doSwitch() {
      if (switched) return;
      switched = true;
      try { a.cancel(); } catch (e) { /* noop */ }
      wrap.style.transform = ""; wrap.style.opacity = "";
      idx = ((idx + dir) % list.length + list.length) % list.length;
      setItem({ dir: dir, animate: true, fromX: dir * 44 });
    }
    var a = wrap.animate(
      [
        { transform: "translateX(" + dx + "px)", opacity: .8 },
        { transform: "translateX(" + (dir > 0 ? -40 : 40) + "px)", opacity: 0 }
      ],
      { duration: 170, easing: easeInOut, fill: "forwards" }
    );
    /* nachodzenie: nowy material wchodzi w polowie wyjscia starego (jeden gest, nie kolejka) */
    setTimeout(doSwitch, 85);
    a.finished.then(doSwitch).catch(function () { wrap.style.transform = ""; wrap.style.opacity = ""; });
  }
  stage.addEventListener("pointerup", function (e) { endDrag(e, false); });
  stage.addEventListener("pointercancel", function (e) { endDrag(e, true); });

  /* ---------- Klawiatura ---------- */
  document.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName) || "";
    var typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (e.key === "Escape") {
      if (typing) { searchInput.value = ""; query = ""; applyFilter(currentId); searchInput.blur(); return; }
      if (pseudoFs) { exitPseudoFs(); return; }
      if (slideshowTimer) stopSlideshow();
      return;
    }
    if (typing) return;
    if (e.key === "ArrowRight") { e.preventDefault(); step(1, { animate: false }); }       /* klawiatura — bez długiej animacji */
    else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1, { animate: false }); }
    else if (e.key === "Home") { e.preventDefault(); goTo(0, { animate: false }); }
    else if (e.key === "End") { e.preventDefault(); goTo(list.length - 1, { animate: false }); }
    else if (e.key === "f" || e.key === "F") { fsBtn.click(); }
    else if (e.key === " ") {
      if (tag === "BUTTON" || tag === "A") return; /* natywna obsługa przycisku/linku */
      e.preventDefault(); togglePlay();
    }
  });

  /* ---------- Wyszukiwarka ---------- */
  var searchTimer = null;
  searchInput.addEventListener("input", function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      query = searchInput.value.trim();
      applyFilter(currentId);
    }, 130);
  });

  /* ---------- Podpowiedź ---------- */
  var hintHidden = false;
  function hideHint() {
    if (hintHidden) return;
    hintHidden = true;
    if (hint) hint.classList.add("gone");
  }
  setTimeout(hideHint, 9000);

  /* ---------- Start (też z linku #id materiału) ---------- */
  var startId = null;
  try {
    var h = decodeURIComponent((location.hash || "").slice(1));
    if (h && items.some(function (it) { return it.id === h; })) startId = h;
  } catch (e) { /* noop */ }
  currentId = startId;
  applyFilter(startId);
  syncFsUI();
})();
