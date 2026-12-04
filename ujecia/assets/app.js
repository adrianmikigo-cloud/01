(() => {
  "use strict";

  // Resolve assets relative to this script so the page works from /ujecia/,
  // /ujecia.html and directly from disk (file://).
  const scriptUrl = document.currentScript?.src
    || [...document.scripts].find((node) => node.src && node.src.endsWith("/assets/app.js"))?.src
    || new URL("ujecia/assets/app.js", location.href).href;
  const ASSET_BASE = new URL(".", scriptUrl);
  const SITE_BASE = new URL("../", ASSET_BASE);
  const MEDIA_BASE = new URL("../WYNIKI_30_UJEC/", SITE_BASE).href;
  const NEW_MEDIA_BASE = new URL("nowe/", SITE_BASE).href;
  const mediaUrl = (shot) => (shot.mediaDir === "nowe" ? NEW_MEDIA_BASE : MEDIA_BASE) + encodeURIComponent(shot.file);
  const SOURCE_BASE = new URL("../w01/", SITE_BASE).href;
  const THUMB_BASE = new URL("thumbs/", ASSET_BASE).href;
  const SOURCE_THUMB_BASE = new URL("source-thumbs/", ASSET_BASE).href;
  const DATA_URL = new URL("data.json", ASSET_BASE).href;
  const state = {
    shots: [],
    sources: [],
    filtered: [],
    mode: "shot",
    category: "all",
    orientation: "all",
    query: "",
    current: -1,
    lastTrigger: null,
  };

  const grid = document.getElementById("shots-grid");
  const count = document.getElementById("gallery-count");
  const empty = document.getElementById("empty-state");
  const search = document.getElementById("search");
  const lightbox = document.getElementById("lightbox");
  const stage = document.getElementById("lightbox-stage");
  const title = document.getElementById("lightbox-title");
  const category = document.getElementById("lightbox-category");
  const desc = document.getElementById("lightbox-desc");
  const tech = document.getElementById("lightbox-tech");
  const download = document.getElementById("lightbox-download");
  const sourcesGrid = document.getElementById("sources-grid");
  const sourcesEmpty = document.getElementById("sources-empty");

  const formatTime = (seconds) => {
    const s = Math.max(0, Math.round(Number(seconds) || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  };
  const formatDuration = (seconds) => {
    const total = Math.round(Number(seconds) || 0);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m ? `${m} min ${String(s).padStart(2, "0")} s` : `${s} s`;
  };
  const formatBytes = (bytes) => {
    const mb = (Number(bytes) || 0) / 1048576;
    return `${mb.toFixed(mb >= 10 ? 0 : 1).replace(".", ",")} MB`;
  };
  const timecode = (seconds) => {
    const n = Number(seconds) || 0;
    const m = Math.floor(n / 60);
    const s = (n - m * 60).toFixed(2).padStart(5, "0");
    return `${String(m).padStart(2, "0")}:${s}`;
  };
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function matches(shot) {
    if (state.category === "new" && shot.mediaDir !== "nowe") return false;
    if (state.category !== "all" && state.category !== "new" && shot.category !== state.category) return false;
    if (state.orientation !== "all" && shot.orientation !== state.orientation) return false;
    if (!state.query) return true;
    const haystack = [
      shot.title, shot.titleEn, shot.desc, shot.categoryName, shot.source,
      `shot ${String(shot.id).padStart(2, "0")}`, shot.file,
    ].join(" ").toLowerCase();
    return state.query.toLowerCase().split(/\s+/).every((word) => haystack.includes(word));
  }

  function cardFor(shot) {
    const card = el("article", "card");
    card.dataset.id = shot.id;

    const preview = el("button", "card__preview");
    preview.type = "button";
    preview.setAttribute("aria-label", `Odtwórz SHOT_${String(shot.id).padStart(2, "0")}: ${shot.title}`);
    preview.addEventListener("click", () => openShot(shot.id, preview));

    const img = new Image();
    img.src = `${THUMB_BASE}SHOT_${String(shot.id).padStart(2, "0")}.jpg`;
    img.alt = `Kadr z ujęcia ${String(shot.id).padStart(2, "0")}: ${shot.title}`;
    img.loading = "lazy";
    img.decoding = "async";
    preview.append(img);

    const number = el("span", "card__number", `SHOT_${String(shot.id).padStart(2, "0")}`);
    const play = el("span", "card__play", "▶");
    play.setAttribute("aria-hidden", "true");
    const duration = el("span", "card__duration", formatTime(shot.duration));
    preview.append(number, play, duration);

    const body = el("div", "card__body");
    body.append(el("p", "card__category", `${shot.mediaDir === "nowe" ? "NOWE · " : ""}${shot.categoryName}`));
    body.append(el("h3", "card__title", shot.title));

    const footer = el("div", "card__footer");
    const orientation = shot.orientation === "portrait" ? "9:16 · pion" : "16:9 · poziom";
    footer.append(el("span", "card__spec", `${orientation} · ${shot.audio ? "audio" : "bez audio"}`));

    const dl = el("a", "card__download", "↓");
    dl.href = mediaUrl(shot);
    dl.download = shot.file;
    dl.title = `Pobierz ${shot.file} (${formatBytes(shot.size)})`;
    dl.setAttribute("aria-label", `Pobierz ${shot.file}`);
    dl.addEventListener("click", (event) => event.stopPropagation());
    footer.append(dl);

    body.append(footer);
    card.append(preview, body);
    return card;
  }

  function render() {
    state.filtered = state.shots.filter(matches);
    grid.replaceChildren(...state.filtered.map(cardFor));
    count.textContent = `${state.filtered.length} z ${state.shots.length} ujęć`;
    empty.hidden = state.filtered.length !== 0;
  }


  function sourceCardFor(source) {
    const card = el("article", "card");
    card.dataset.sourceId = source.id;
    const preview = el("button", "card__preview");
    preview.type = "button";
    preview.setAttribute("aria-label", `Odtwórz oryginał W01: ${source.title}`);
    preview.addEventListener("click", () => openSource(source.id, preview));

    const img = new Image();
    img.src = SOURCE_THUMB_BASE + source.thumb;
    img.alt = `Kadr z oryginalnego materiału W01: ${source.title}`;
    img.loading = "lazy";
    img.decoding = "async";
    preview.append(img);
    preview.append(
      el("span", "card__number", `W01 · ${String(source.id).padStart(2, "0")}`),
      el("span", "card__play", "▶"),
      el("span", "card__duration", formatTime(source.duration))
    );

    const body = el("div", "card__body");
    body.append(el("p", "card__category", "Oryginał W01 · bez zmian"));
    body.append(el("h3", "card__title", source.title));
    const footer = el("div", "card__footer");
    const orientation = source.orientation === "portrait" ? "9:16 · pion" : "16:9 · poziom";
    footer.append(el("span", "card__spec", `${orientation} · audio`));
    const dl = el("a", "card__download", "↓");
    dl.href = SOURCE_BASE + encodeURIComponent(source.file);
    dl.download = source.file;
    dl.title = `Pobierz ${source.file} (${formatBytes(source.size)})`;
    dl.setAttribute("aria-label", `Pobierz oryginalny plik ${source.file}`);
    dl.addEventListener("click", (event) => event.stopPropagation());
    footer.append(dl);
    body.append(footer);
    card.append(preview, body);
    return card;
  }

  function renderSources() {
    sourcesGrid.replaceChildren(...state.sources.map(sourceCardFor));
    sourcesEmpty.hidden = state.sources.length !== 0;
  }

  function setFilter(button, key) {
    const value = button.dataset[key];
    const stateKey = key === "filter" ? "category" : key;
    state[stateKey] = value;
    document.querySelectorAll(`[data-${key}]`).forEach((node) => {
      const active = node === button;
      node.classList.toggle("is-active", active);
      node.setAttribute("aria-pressed", String(active));
    });
    render();
  }

  function buildTech(shot) {
    const parts = [
      `${shot.width}×${shot.height}`,
      "24 fps",
      formatTime(shot.duration),
      shot.mediaDir === "nowe" ? "lektor syntetyczny + muzyka · AAC" : (shot.audio ? "dźwięk AAC" : "ujęcie montażowe bez dźwięku"),
      formatBytes(shot.size),
    ];
    if (shot.source) parts.push(`źródło: ${shot.source.replace(/_/g, " ")}`);
    if (shot.start !== null && shot.start !== undefined && !Number.isNaN(Number(shot.srcDur))) {
      parts.push(`W01 ${timecode(shot.start)} → ${timecode(Number(shot.start) + Number(shot.srcDur))}`);
    }
    return parts.join(" · ");
  }

  function openShot(id, trigger) {
    const index = state.shots.findIndex((shot) => shot.id === id);
    if (index < 0) return;
    state.mode = "shot";
    state.current = index;
    state.lastTrigger = trigger || document.activeElement;
    const shot = state.shots[index];

    stage.replaceChildren();
    const video = document.createElement("video");
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.poster = `${THUMB_BASE}SHOT_${String(shot.id).padStart(2, "0")}.jpg`;
    video.src = mediaUrl(shot);
    if (shot.orientation === "portrait") video.classList.add("is-portrait");
    video.setAttribute("aria-label", `${shot.title} — odtwarzacz wideo`);
    stage.append(video);
    video.play().catch(() => {});

    category.textContent = `${shot.categoryName} · SHOT_${String(shot.id).padStart(2, "0")}`;
    title.textContent = shot.title;
    desc.textContent = shot.desc;
    tech.textContent = buildTech(shot);
    download.href = mediaUrl(shot);
    download.download = shot.file;
    download.textContent = `Pobierz MP4 · ${formatBytes(shot.size)}`;

    lightbox.hidden = false;
    document.body.classList.add("is-locked");
    safeHistory(`#shot-${String(shot.id).padStart(2, "0")}`);
    document.getElementById("lightbox-close")?.focus();
  }


  function safeHistory(url) {
    // file:// pages can reject replaceState; deep-linking is progressive enhancement.
    try { history.replaceState(null, "", url); } catch (error) { /* keep lightbox usable */ }
  }


  function openSource(id, trigger) {
    const index = state.sources.findIndex((source) => source.id === id);
    if (index < 0) return;
    state.mode = "source";
    state.current = index;
    state.lastTrigger = trigger || document.activeElement;
    const source = state.sources[index];
    stage.replaceChildren();
    const video = document.createElement("video");
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.poster = SOURCE_THUMB_BASE + source.thumb;
    video.src = SOURCE_BASE + encodeURIComponent(source.file);
    if (source.orientation === "portrait") video.classList.add("is-portrait");
    video.setAttribute("aria-label", `Oryginalny materiał W01: ${source.title}`);
    stage.append(video);
    video.play().catch(() => {});
    category.textContent = `ORYGINAŁ W01 · ${String(source.id).padStart(2, "0")} · bez zmian`;
    title.textContent = source.title;
    desc.textContent = source.desc;
    tech.textContent = [
      `${source.width}×${source.height}`, "24 fps", formatTime(source.duration),
      "oryginalny dźwięk AAC", formatBytes(source.size), `plik: ${source.file}`,
    ].join(" · ");
    download.href = SOURCE_BASE + encodeURIComponent(source.file);
    download.download = source.file;
    download.textContent = `Pobierz oryginał · ${formatBytes(source.size)}`;
    lightbox.hidden = false;
    document.body.classList.add("is-locked");
    safeHistory(`#zrodlo-${String(source.id).padStart(2, "0")}`);
    document.getElementById("lightbox-close")?.focus();
  }

  function closeShot() {
    if (lightbox.hidden) return;
    const video = stage.querySelector("video");
    if (video) { video.pause(); video.removeAttribute("src"); video.load(); }
    stage.replaceChildren();
    lightbox.hidden = true;
    document.body.classList.remove("is-locked");
    safeHistory(location.pathname + location.search);
    if (state.lastTrigger && document.contains(state.lastTrigger)) state.lastTrigger.focus();
  }

  function step(delta) {
    const currentShot = state.shots[state.current];
    const list = state.mode === "source" ? state.sources
      : (state.filtered.some((shot) => shot.id === currentShot?.id) ? state.filtered : state.shots);
    if (!list.length) return;
    const currentIndex = state.mode === "source" ? state.current : list.findIndex((shot) => shot.id === currentShot?.id);
    const next = (currentIndex + delta + list.length) % list.length;
    if (state.mode === "source") openSource(list[next].id, state.lastTrigger);
    else openShot(list[next].id, state.lastTrigger);
  }

  function bind() {
    document.querySelectorAll("[data-filter]").forEach((button) => {
      button.addEventListener("click", () => setFilter(button, "filter"));
    });
    document.querySelectorAll("[data-orientation]").forEach((button) => {
      button.addEventListener("click", () => setFilter(button, "orientation"));
    });
    search.addEventListener("input", () => { state.query = search.value.trim(); render(); });
    document.querySelectorAll("[data-show-new]").forEach((button) => button.addEventListener("click", () => {
      search.value = ""; state.query = "";
      setFilter(document.querySelector('[data-orientation="all"]'), "orientation");
      setFilter(document.querySelector('[data-filter="new"]'), "filter");
      document.getElementById("ujecia").scrollIntoView({ behavior: "smooth" });
    }));

    lightbox.querySelectorAll("[data-close]").forEach((node) => node.addEventListener("click", closeShot));
    document.getElementById("prev-shot").addEventListener("click", () => step(-1));
    document.getElementById("next-shot").addEventListener("click", () => step(1));
    document.addEventListener("keydown", (event) => {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeShot();
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
      if (event.key === "Tab") {
        const focusable = [...lightbox.querySelectorAll("button, a[href], video[controls]")].filter((n) => !n.disabled);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });

    const topbar = document.querySelector(".topbar");
    const onScroll = () => topbar.classList.toggle("is-scrolled", window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  async function init() {
    bind();
    try {
      let data = window.PORTFOLIO_DATA;
      if (!data || !Array.isArray(data.shots)) {
        const response = await fetch(DATA_URL, { cache: "no-cache" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        data = await response.json();
      }
      state.shots = data.shots || [];
      document.querySelectorAll("[data-total-duration]").forEach((node) => {
        node.textContent = formatDuration(data.totalDuration);
      });
      document.querySelectorAll("[data-zip-size]").forEach((node) => {
        node.textContent = `· ${formatBytes(data.zipSize)}`;
      });
      render();
      let sourceData = window.SOURCE_DATA;
      if (!sourceData || !Array.isArray(sourceData.sources)) {
        const sourceResponse = await fetch(new URL("sources.json", ASSET_BASE).href, { cache: "no-cache" });
        if (!sourceResponse.ok) throw new Error(`HTTP ${sourceResponse.status}`);
        sourceData = await sourceResponse.json();
      }
      state.sources = sourceData.sources || [];
      document.querySelectorAll("[data-source-zip-size]").forEach((node) => {
        node.textContent = formatBytes(sourceData.zipSize || 0);
      });
      renderSources();
      const sourceMatch = location.hash.match(/^#zrodlo-(\d{2})$/);
      if (sourceMatch) {
        const sourceId = Number(sourceMatch[1]);
        if (state.sources.some((source) => source.id === sourceId)) openSource(sourceId, null);
      }
      const match = location.hash.match(/^#shot-(\d{2})$/);
      if (match) {
        const id = Number(match[1]);
        if (state.shots.some((shot) => shot.id === id)) openShot(id, null);
      }
    } catch (error) {
      count.textContent = "Nie udało się wczytać listy ujęć.";
      empty.hidden = false;
      empty.textContent = "Odśwież stronę lub otwórz portfolio przez serwer HTTP.";
      console.error("Błąd wczytywania danych portfolio:", error);
    }
  }

  init();
})();