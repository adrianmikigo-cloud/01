/* ==========================================================================
   ATLAS, KOMPENDIUM I ENCYKLOPEDIA JOGI — GŁÓWNA LOGIKA APLIKACJI
   (www09/js/joga-app.js)
   - Przełącznik grafik AI/Art ↔ Fotografie 1-Ton ↔ Tryb porównawczy Duet
   - Ściana 30 miniatur, Katalog 30 pozycji, 6 Sekwencji z odtwarzaczem
   - 4-działowe Kompendium Wiedzy + Encyklopedia A–Ż (62 hasła) z wyszukiwarką
   ========================================================================== */

(function () {
  "use strict";

  const POSES_DB = window.AM_YOGA_V9_POSES;
  const KNOW_DB = window.AM_YOGA_V9_KNOWLEDGE;
  if (!POSES_DB || !KNOW_DB) return;

  const THEME_KEY = "am-w09-theme";
  const MEDIA_KEY = "am-w09-media";
  const ROUTINE_KEY = "am-w09-routine";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const POSE_BY_ID = new Map(POSES_DB.poses.map((p) => [p.id, p]));

  const HERO_SPOTLIGHT_IDS = [
    "bakasana",
    "sirsasana",
    "pincha-mayurasana",
    "urdhva-dhanurasana",
    "natarajasana",
    "ardha-chandrasana"
  ];

  const state = {
    theme: document.documentElement.getAttribute("data-theme") || "travertine-sage",
    mediaMode: document.documentElement.getAttribute("data-media-mode") || "ai",
    heroIdx: 0,
    thumbDensity: "regular",
    poseCat: "all",
    poseLevel: "all",
    onlyPureAi: false,
    onlySaved: false,
    poseSearch: "",
    routineIds: loadRoutine(),
    activeModalPoseId: null,
    compTab: "eight-limbs",
    encyQuery: "",
    encyDomain: "all",
    encyLetter: "ALL",
    player: {
      isOpen: false,
      title: "",
      poseIds: [],
      stepIndex: 0,
      remainingSec: 0,
      totalStepSec: 1,
      running: false,
      timerId: null,
      bellEnabled: true
    },
    breath: {
      modeId: "ujjayi-55",
      running: false,
      phaseIdx: 0,
      secLeft: 0,
      cycles: 0,
      timerId: null
    }
  };

  function loadRoutine() {
    try {
      const raw = localStorage.getItem(ROUTINE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((id) => POSE_BY_ID.has(id));
        }
      }
    } catch (_) {}
    return ["chaturanga", "bakasana", "natarajasana", "sirsasana"];
  }

  function saveRoutine() {
    try {
      localStorage.setItem(ROUTINE_KEY, JSON.stringify(state.routineIds));
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => {
      switch (ch) {
        case "&":
          return "&amp;";
        case "<":
          return "&lt;";
        case ">":
          return "&gt;";
        case '"':
          return "&quot;";
        default:
          return "&#39;";
      }
    });
  }

  function highlightText(text, query) {
    const safe = escapeHtml(text);
    if (!query) return safe;
    const escapedQ = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp(`(${escapedQ})`, "gi"), "<mark>$1</mark>");
  }

  function getCardImageUrl(poseId, forThumb = false) {
    if (state.mediaMode === "web") {
      return forThumb ? `assets/thumbs/${poseId}.jpg` : `assets/web-poses/${poseId}.jpg`;
    }
    return `assets/ai-poses/${poseId}.jpg`;
  }

  function getImgToneClass() {
    return state.mediaMode === "web" ? "web-toned-img" : "ai-toned-img";
  }

  /* ---------- Powiadomienia Toast ---------- */
  function showToast(msg, icon = "fa-solid fa-check") {
    const vp = document.getElementById("toastViewport");
    if (!vp) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<i class="${icon}" aria-hidden="true"></i><span>${escapeHtml(msg)}</span>`;
    vp.appendChild(el);
    requestAnimationFrame(() => el.setAttribute("data-mounted", "true"));
    setTimeout(() => {
      el.setAttribute("data-closing", "true");
      setTimeout(() => el.remove(), 220);
    }, 3000);
  }

  /* ---------- 1. Motywy Kolorystyczne i Przełącznik Trybu Grafik ---------- */
  function applyTheme(themeId, announce = false) {
    const found = POSES_DB.themes.find((t) => t.id === themeId);
    if (!found) return;
    state.theme = found.id;
    document.documentElement.setAttribute("data-theme", found.id);
    try {
      localStorage.setItem(THEME_KEY, found.id);
    } catch (_) {}

    document.querySelectorAll("[data-theme-btn]").forEach((b) => {
      b.setAttribute("aria-checked", String(b.getAttribute("data-theme-btn") === found.id));
    });

    if (announce) showToast(`Paleta wspólnego tonu: ${found.name}`, "fa-solid fa-palette");
  }

  function renderThemeSwitchers() {
    const navWrap = document.getElementById("navThemeSwatches");
    const bottomWrap = document.getElementById("bottomToneList");

    if (navWrap) {
      navWrap.innerHTML = POSES_DB.themes
        .map(
          (t) => `
          <button
            type="button"
            class="tone-dot"
            role="radio"
            data-theme-btn="${t.id}"
            aria-checked="${t.id === state.theme}"
            aria-label="Motyw: ${t.name}"
            title="${t.name} — ${t.desc}"
            style="background: linear-gradient(135deg, ${t.bg} 48%, ${t.accent} 52%);"
          ></button>`
        )
        .join("");

      navWrap.addEventListener("click", (e) => {
        const b = e.target.closest("[data-theme-btn]");
        if (b) applyTheme(b.getAttribute("data-theme-btn"), true);
      });
    }

    if (bottomWrap) {
      bottomWrap.innerHTML = POSES_DB.themes
        .map(
          (t) => `
          <button
            type="button"
            class="tone-row-btn"
            role="radio"
            data-theme-btn="${t.id}"
            aria-checked="${t.id === state.theme}"
          >
            <div>
              <strong>${t.name}</strong>
              <div style="font-size:0.76rem;opacity:0.82">${t.desc}</div>
            </div>
            <span
              class="tone-row-swatch"
              style="background: linear-gradient(135deg, ${t.bg} 46%, ${t.accent} 54%);"
              aria-hidden="true"
            ></span>
          </button>`
        )
        .join("");

      bottomWrap.addEventListener("click", (e) => {
        const b = e.target.closest("[data-theme-btn]");
        if (b) applyTheme(b.getAttribute("data-theme-btn"), true);
      });
    }
  }

  function applyMediaMode(mode, announce = false) {
    if (!["ai", "web", "duet"].includes(mode)) return;
    state.mediaMode = mode;
    document.documentElement.setAttribute("data-media-mode", mode);
    try {
      localStorage.setItem(MEDIA_KEY, mode);
    } catch (_) {}

    document.querySelectorAll("#navMediaSwitch [data-media-set]").forEach((btn) => {
      btn.setAttribute("aria-checked", String(btn.getAttribute("data-media-set") === mode));
    });

    document.querySelectorAll(".hero-mini-mode-btns [data-media-set]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-media-set") === mode);
    });

    renderHeroSpotlight();
    renderHeroThumbs();
    renderThumbnailsWall();
    renderPosesGrid();
    renderSequences();
    syncRoutineUI();
    renderCompendiumStage();
    renderEncyclopedia();
    if (state.player.isOpen) loadPlayerStep(state.player.stepIndex, true);

    if (announce) {
      const labels = {
        ai: "Widok: Grafiki AI Studio i Ryciny w jednym tonie",
        web: "Widok: Fotografie studyjne z sieci w jednym tonie",
        duet: "Widok Duet: Porównanie Grafik AI i Fotografii obok siebie"
      };
      showToast(labels[mode], "fa-solid fa-images");
    }
  }

  function bindGlobalMediaMode() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-media-set]");
      if (!btn) return;
      applyMediaMode(btn.getAttribute("data-media-set"), true);
    });
    applyMediaMode(state.mediaMode, false);
  }

  /* ---------- 2. Hero Ekspozycja + 6 Miniatur ---------- */
  function renderHeroSpotlight() {
    const poseId = HERO_SPOTLIGHT_IDS[state.heroIdx] || HERO_SPOTLIGHT_IDS[0];
    const p = POSE_BY_ID.get(poseId);
    if (!p) return;

    const img = document.getElementById("heroMainImg");
    const badge = document.getElementById("heroStageBadge");
    const sanskrit = document.getElementById("heroPoseSanskrit");
    const title = document.getElementById("heroPoseTitle");

    const useWeb = state.mediaMode === "web";
    if (img) {
      img.src = useWeb ? `assets/web-poses/${p.id}.jpg` : `assets/ai-poses/${p.id}.jpg`;
      img.alt = `${p.title} (${p.sanskrit})`;
      img.className = useWeb ? "web-toned-img" : "ai-toned-img";
    }
    if (badge) {
      badge.textContent = useWeb
        ? `FOTOGRAFIA 1-TON · ${p.levelLabel.toUpperCase()}`
        : `${p.isPureAi ? "AI STUDIO" : "ART RYCINA"} · ${p.levelLabel.toUpperCase()}`;
    }
    if (sanskrit) sanskrit.textContent = `${p.number} · ${p.sanskrit} · ${p.devanagari}`;
    if (title) title.textContent = p.title;
  }

  function renderHeroThumbs() {
    const row = document.getElementById("heroThumbsRow");
    if (!row) return;
    const useWeb = state.mediaMode === "web";

    row.innerHTML = HERO_SPOTLIGHT_IDS.map((id, i) => {
      const p = POSE_BY_ID.get(id);
      if (!p) return "";
      const src = useWeb ? `assets/thumbs/${p.id}.jpg` : `assets/ai-poses/${p.id}.jpg`;
      return `
        <button
          type="button"
          class="hero-thumb-btn"
          role="tab"
          data-hero-pick="${i}"
          aria-selected="${i === state.heroIdx}"
          title="${p.number} · ${p.title}"
        >
          <img src="${src}" alt="${p.title}" class="${useWeb ? "web-toned-img" : "ai-toned-img"}" loading="eager" />
        </button>`;
    }).join("");
  }

  function initHeroEvents() {
    const row = document.getElementById("heroThumbsRow");
    if (row) {
      row.addEventListener("click", (e) => {
        const b = e.target.closest("[data-hero-pick]");
        if (!b) return;
        state.heroIdx = Number(b.getAttribute("data-hero-pick"));
        const stage = document.getElementById("heroStageMedia");
        if (stage) stage.classList.add("swapping");
        setTimeout(() => {
          renderHeroSpotlight();
          renderHeroThumbs();
          if (stage) stage.classList.remove("swapping");
        }, 90);
      });
    }

    document.getElementById("heroOpenModalBtn")?.addEventListener("click", () => {
      openPoseModal(HERO_SPOTLIGHT_IDS[state.heroIdx]);
    });

    document.getElementById("heroStartArmBalanceBtn")?.addEventListener("click", () => {
      const seq = POSES_DB.sequences[0];
      if (seq) openSessionPlayer(seq.title, seq.poseIds);
    });
  }

  /* ---------- 3. Ściana 30 Miniatur Pozycji (#atlas-miniatur) ---------- */
  function renderThumbnailsWall() {
    const wall = document.getElementById("thumbnailsWall");
    if (!wall) return;

    wall.className = `thumbnails-wall density-${state.thumbDensity}`;
    const toneCls = getImgToneClass();

    wall.innerHTML = POSES_DB.poses
      .map((p) => {
        const src = getCardImageUrl(p.id, true);
        return `
          <button
            type="button"
            class="thumb-tile"
            data-open-pose="${p.id}"
            aria-label="Otwórz pozycję ${p.number}: ${p.title}"
          >
            <div class="thumb-img-box">
              <img src="${src}" alt="${p.title}" class="${toneCls}" loading="lazy" />
              <span class="thumb-num-pill">${p.number}</span>
              ${p.isPureAi && state.mediaMode !== "web" ? '<span class="thumb-ai-dot">AI</span>' : ""}
            </div>
            <div class="thumb-caption">
              <strong>${p.title}</strong>
              <span>${p.sanskrit}</span>
            </div>
          </button>`;
      })
      .join("");
  }

  function initThumbnailsWallEvents() {
    const densityWrap = document.getElementById("thumbDensitySwitch");
    if (densityWrap) {
      densityWrap.addEventListener("click", (e) => {
        const b = e.target.closest("[data-density]");
        if (!b) return;
        state.thumbDensity = b.getAttribute("data-density");
        densityWrap.querySelectorAll("[data-density]").forEach((el) => {
          el.setAttribute("aria-checked", String(el.getAttribute("data-density") === state.thumbDensity));
        });
        renderThumbnailsWall();
      });
    }
  }

  /* ---------- 4. Katalog 30 Szczegółowych Kart Pozycji ---------- */
  function updateCategoryClipIndicator() {
    const shell = document.getElementById("catTabsShell");
    const bar = document.getElementById("catFilterBar");
    const overlay = document.getElementById("catFilterOverlay");
    if (!shell || !bar || !overlay) return;

    const activeBtn = bar.querySelector(`[data-cat="${state.poseCat}"]`);
    if (!activeBtn || bar.offsetWidth === 0) return;

    const totalW = bar.scrollWidth;
    const left = activeBtn.offsetLeft;
    const right = Math.max(0, totalW - left - activeBtn.offsetWidth);
    overlay.style.clipPath = `inset(0 ${right}px 0 ${left}px round 999px)`;
    shell.classList.add("clip-ready");
  }

  function getFilteredPoses() {
    return POSES_DB.poses.filter((p) => {
      if (state.poseCat !== "all" && p.category !== state.poseCat) return false;
      if (state.poseLevel !== "all" && String(p.level) !== state.poseLevel) return false;
      if (state.onlyPureAi && !p.isPureAi) return false;
      if (state.onlySaved && !state.routineIds.includes(p.id)) return false;
      if (state.poseSearch) {
        const hay = `${p.title} ${p.sanskrit} ${p.devanagari} ${p.muscles} ${p.summary} ${p.bandha} ${p.chakra}`.toLowerCase();
        if (!hay.includes(state.poseSearch)) return false;
      }
      return true;
    });
  }

  function renderPosesGrid() {
    const grid = document.getElementById("posesGrid");
    const counter = document.getElementById("poseResultsCounter");
    const resetBtn = document.getElementById("resetPoseFiltersBtn");
    if (!grid) return;

    const filtered = getFilteredPoses();
    const isFiltered =
      state.poseCat !== "all" ||
      state.poseLevel !== "all" ||
      state.onlyPureAi ||
      state.onlySaved ||
      state.poseSearch !== "";

    if (counter) {
      counter.textContent = `Wyświetlono ${filtered.length} z ${POSES_DB.poses.length} pozycji`;
    }
    if (resetBtn) resetBtn.hidden = !isFiltered;

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="comp-card" style="grid-column: 1 / -1; text-align:center;">
          <h3>Brak pozycji spełniających wybrane kryteria</h3>
          <p class="comp-desc">Wyczyść aktywne filtry poziomu trudności lub wyszukiwania, aby zobaczyć cały 30-pozycyjny atlas.</p>
        </div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((p) => {
        const saved = state.routineIds.includes(p.id);
        let mediaInner = "";
        if (state.mediaMode === "duet") {
          mediaInner = `
            <div class="pose-duet-split">
              <div>
                <img src="assets/ai-poses/${p.id}.jpg" alt="${p.title} — grafika" class="ai-toned-img" loading="lazy" />
                <span class="duet-subtag">${p.isPureAi ? "AI Studio" : "Art Rycina"}</span>
              </div>
              <div>
                <img src="assets/web-poses/${p.id}.jpg" alt="${p.title} — fotografia" class="web-toned-img" loading="lazy" />
                <span class="duet-subtag">Foto 1-Ton</span>
              </div>
            </div>`;
        } else {
          const src = getCardImageUrl(p.id, false);
          mediaInner = `<img src="${src}" alt="${p.title} (${p.sanskrit})" class="${getImgToneClass()}" loading="lazy" />`;
        }

        return `
          <article class="pose-card">
            <div class="pose-media-frame" data-open-pose="${p.id}">
              ${mediaInner}
              <div class="pose-badge-top">
                <span class="badge-glass">${p.number} · ${p.timeLabel}</span>
                ${
                  p.isPureAi && state.mediaMode !== "web"
                    ? '<span class="badge-ai-gold"><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> AI STUDIO</span>'
                    : ""
                }
              </div>
              <button
                type="button"
                class="pose-save-fab ${saved ? "saved" : ""}"
                data-toggle-routine="${p.id}"
                aria-label="${saved ? "Usuń z mojego planu" : "Dodaj do mojego planu"}"
                title="${saved ? "W Twoim planie (kliknij, aby usunąć)" : "Dodaj do mojego planu"}"
              >
                <i class="fa-solid ${saved ? "fa-check" : "fa-plus"}" aria-hidden="true"></i>
              </button>
            </div>

            <div class="pose-body">
              <div class="pose-meta-line">
                <span>${p.categoryLabel}</span>
                <span>${p.levelLabel}</span>
              </div>
              <h3 class="pose-title" data-open-pose="${p.id}">${p.title}</h3>
              <p class="pose-sanskrit">${p.sanskrit} · ${p.devanagari}</p>
              <p class="pose-summary">${p.summary}</p>

              <div class="pose-tech-chips">
                <span><strong>Drishti:</strong> ${p.drishti}</span>
                <span><strong>Czakra:</strong> ${p.chakra}</span>
              </div>

              <div class="pose-footer">
                <button type="button" class="pose-open-link" data-open-pose="${p.id}">
                  <span>Anatomia i kroki</span>
                  <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </button>
                <button type="button" class="pose-timer-btn" data-play-single="${p.id}">
                  <i class="fa-solid fa-play" aria-hidden="true"></i>
                  <span>Zegar</span>
                </button>
              </div>
            </div>
          </article>`;
      })
      .join("");
  }

  function initCatalogFilters() {
    const levelBar = document.getElementById("levelFilterBar");
    const catBar = document.getElementById("catFilterBar");
    const catOverlay = document.getElementById("catFilterOverlay");
    const pureAiBtn = document.getElementById("onlyPureAiBtn");
    const savedBtn = document.getElementById("onlySavedBtn");
    const searchInput = document.getElementById("poseSearchInput");
    const resetBtn = document.getElementById("resetPoseFiltersBtn");

    if (levelBar) {
      levelBar.innerHTML = POSES_DB.levels
        .map(
          (l) => `
          <button
            type="button"
            class="chip-toggle"
            role="radio"
            data-level="${l.id}"
            aria-checked="${l.id === state.poseLevel}"
          >${l.label}</button>`
        )
        .join("");

      levelBar.addEventListener("click", (e) => {
        const b = e.target.closest("[data-level]");
        if (!b) return;
        state.poseLevel = b.getAttribute("data-level");
        levelBar.querySelectorAll("[data-level]").forEach((el) => {
          el.setAttribute("aria-checked", String(el.getAttribute("data-level") === state.poseLevel));
        });
        renderPosesGrid();
      });
    }

    if (catBar && catOverlay) {
      catBar.innerHTML = POSES_DB.categories
        .map(
          (c) => `
          <button
            type="button"
            class="tab-btn ${c.id === state.poseCat ? "active" : ""}"
            role="tab"
            data-cat="${c.id}"
            aria-selected="${c.id === state.poseCat}"
          >${c.label}</button>`
        )
        .join("");

      catOverlay.innerHTML = POSES_DB.categories.map((c) => `<span class="tab-btn">${c.label}</span>`).join("");

      catBar.addEventListener("click", (e) => {
        const b = e.target.closest("[data-cat]");
        if (!b) return;
        state.poseCat = b.getAttribute("data-cat");
        catBar.querySelectorAll("[data-cat]").forEach((el) => {
          const active = el.getAttribute("data-cat") === state.poseCat;
          el.classList.toggle("active", active);
          el.setAttribute("aria-selected", String(active));
        });
        updateCategoryClipIndicator();
        renderPosesGrid();
      });

      requestAnimationFrame(updateCategoryClipIndicator);
      window.addEventListener("resize", updateCategoryClipIndicator, { passive: true });
    }

    pureAiBtn?.addEventListener("click", () => {
      state.onlyPureAi = !state.onlyPureAi;
      pureAiBtn.setAttribute("aria-pressed", String(state.onlyPureAi));
      renderPosesGrid();
    });

    savedBtn?.addEventListener("click", () => {
      state.onlySaved = !state.onlySaved;
      savedBtn.setAttribute("aria-pressed", String(state.onlySaved));
      renderPosesGrid();
    });

    searchInput?.addEventListener("input", () => {
      state.poseSearch = searchInput.value.trim().toLowerCase();
      renderPosesGrid();
    });

    resetBtn?.addEventListener("click", () => {
      state.poseCat = "all";
      state.poseLevel = "all";
      state.onlyPureAi = false;
      state.onlySaved = false;
      state.poseSearch = "";
      if (searchInput) searchInput.value = "";
      pureAiBtn?.setAttribute("aria-pressed", "false");
      savedBtn?.setAttribute("aria-pressed", "false");
      levelBar?.querySelectorAll("[data-level]").forEach((el) => {
        el.setAttribute("aria-checked", String(el.getAttribute("data-level") === "all"));
      });
      catBar?.querySelectorAll("[data-cat]").forEach((el) => {
        const active = el.getAttribute("data-cat") === "all";
        el.classList.toggle("active", active);
        el.setAttribute("aria-selected", String(active));
      });
      updateCategoryClipIndicator();
      renderPosesGrid();
    });
  }

  /* ---------- 5. Sekwencje i Kreator Własnego Planu ---------- */
  function renderSequences() {
    const grid = document.getElementById("sequencesGrid");
    if (!grid) return;

    const toneCls = getImgToneClass();
    grid.innerHTML = POSES_DB.sequences
      .map((seq) => {
        const poses = seq.poseIds.map((id) => POSE_BY_ID.get(id)).filter(Boolean);
        const thumbs = poses
          .map((p) => `<img src="${getCardImageUrl(p.id, true)}" alt="${p.title}" title="${p.number} · ${p.title}" class="${toneCls}" loading="lazy" />`)
          .join("");

        return `
          <article class="seq-card">
            <div class="seq-thumbs">${thumbs}</div>
            <div class="seq-body">
              <span class="seq-badge">${seq.badge}</span>
              <h3 class="seq-title">${seq.title}</h3>
              <p class="seq-desc">${seq.desc}</p>
              <div class="seq-btns">
                <button type="button" class="btn btn-primary" data-start-seq="${seq.id}">
                  <i class="fa-solid fa-play" aria-hidden="true"></i>
                  <span>Rozpocznij sesję</span>
                </button>
                <button type="button" class="btn btn-outline" data-load-seq="${seq.id}">
                  <span>Wczytaj do planu</span>
                </button>
              </div>
            </div>
          </article>`;
      })
      .join("");
  }

  function toggleRoutinePose(poseId) {
    const idx = state.routineIds.indexOf(poseId);
    const p = POSE_BY_ID.get(poseId);
    if (idx === -1) {
      state.routineIds.push(poseId);
      if (p) showToast(`Dodano „${p.title}” do Twojego planu`);
    } else {
      state.routineIds.splice(idx, 1);
      if (p) showToast(`Usunięto „${p.title}” z planu`, "fa-solid fa-minus");
    }
    saveRoutine();
    syncRoutineUI();
    renderPosesGrid();
    syncModalSaveBtn();
  }

  function syncRoutineUI() {
    const badge = document.getElementById("routineCountBadge");
    const meta = document.getElementById("customRoutineMeta");
    const list = document.getElementById("customRoutineList");
    const startBtn = document.getElementById("startCustomRoutineBtn");
    const clearBtn = document.getElementById("clearCustomRoutineBtn");

    const poses = state.routineIds.map((id) => POSE_BY_ID.get(id)).filter(Boolean);
    const mins = Math.max(1, Math.round(poses.reduce((s, p) => s + p.durationSec, 0) / 60));

    if (badge) badge.textContent = String(poses.length);
    if (startBtn) startBtn.disabled = poses.length === 0;
    if (clearBtn) clearBtn.hidden = poses.length === 0;
    if (meta) {
      meta.textContent =
        poses.length > 0
          ? `W Twoim zestawie: ${poses.length} pozycji · szacowany czas z zegarem ok. ${mins} min.`
          : "Twój zestaw jest pusty — kliknij „+” na wybranej karcie pozycji lub wczytaj gotową sekwencję powyżej.";
    }

    if (!list) return;
    if (poses.length === 0) {
      list.innerHTML = `<p class="mono-meta">Brak pozycji na liście — dodaj asany z katalogu powyżej.</p>`;
      return;
    }

    const toneCls = getImgToneClass();
    list.innerHTML = poses
      .map(
        (p, idx) => `
        <div class="routine-chip-card">
          <img src="${getCardImageUrl(p.id, true)}" alt="${p.title}" class="${toneCls}" />
          <div class="routine-chip-info">
            <strong>${idx + 1}. ${p.title}</strong>
            <span>${p.sanskrit} · ${p.timeLabel}</span>
          </div>
          <button type="button" class="icon-btn" style="width:30px;height:30px" data-remove-routine="${p.id}" aria-label="Usuń ${p.title}">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>`
      )
      .join("");
  }

  function initSequenceAndRoutineEvents() {
    document.getElementById("sequencesGrid")?.addEventListener("click", (e) => {
      const startB = e.target.closest("[data-start-seq]");
      if (startB) {
        const seq = POSES_DB.sequences.find((s) => s.id === startB.getAttribute("data-start-seq"));
        if (seq) openSessionPlayer(seq.title, seq.poseIds);
        return;
      }
      const loadB = e.target.closest("[data-load-seq]");
      if (loadB) {
        const seq = POSES_DB.sequences.find((s) => s.id === loadB.getAttribute("data-load-seq"));
        if (seq) {
          state.routineIds = [...seq.poseIds];
          saveRoutine();
          syncRoutineUI();
          renderPosesGrid();
          showToast(`Wczytano „${seq.title}” do Twojego planu`);
        }
      }
    });

    document.getElementById("customRoutineList")?.addEventListener("click", (e) => {
      const rm = e.target.closest("[data-remove-routine]");
      if (rm) toggleRoutinePose(rm.getAttribute("data-remove-routine"));
    });

    document.getElementById("startCustomRoutineBtn")?.addEventListener("click", () => {
      if (state.routineIds.length > 0) {
        openSessionPlayer("Moja osobista sekwencja asan", [...state.routineIds]);
      }
    });

    document.getElementById("clearCustomRoutineBtn")?.addEventListener("click", () => {
      state.routineIds = [];
      saveRoutine();
      syncRoutineUI();
      renderPosesGrid();
    });
  }

  /* ---------- 6. Kompendium Wiedzy o Jodze (#kompendium) ---------- */
  function renderLinkedPoseChips(poseIds) {
    if (!poseIds || poseIds.length === 0) return "";
    const toneCls = getImgToneClass();
    const items = poseIds
      .map((id) => POSE_BY_ID.get(id))
      .filter(Boolean)
      .map(
        (p) => `
        <button type="button" class="mini-pose-chip" data-open-pose="${p.id}">
          <img src="${getCardImageUrl(p.id, true)}" alt="${p.title}" class="${toneCls}" loading="lazy" />
          <span>${p.number} · ${p.title}</span>
        </button>`
      )
      .join("");
    return items ? `<div class="linked-poses-row">${items}</div>` : "";
  }

  function renderCompendiumStage() {
    const stage = document.getElementById("compendiumStage");
    if (!stage) return;

    if (state.compTab === "eight-limbs") {
      stage.innerHTML = `
        <div class="compendium-grid-2">
          ${KNOW_DB.eightLimbs
            .map(
              (item) => `
              <article class="comp-card">
                <div class="comp-card-head">
                  <h3>${item.num} · ${item.name}</h3>
                  <span class="comp-sub">${item.sanskrit}</span>
                </div>
                <p class="mono-meta">${item.pillars}</p>
                <p class="comp-desc">${item.desc}</p>
                <div class="comp-tip"><strong>W praktyce:</strong> ${item.practiceTip}</div>
              </article>`
            )
            .join("")}
        </div>`;
      return;
    }

    if (state.compTab === "styles") {
      stage.innerHTML = `
        <div class="compendium-grid-2">
          ${KNOW_DB.styles
            .map((st) => {
              const dots = [1, 2, 3, 4, 5]
                .map((n) => `<span class="intensity-dot ${n <= st.intensity ? "on" : ""}"></span>`)
                .join("");
              return `
                <article class="comp-card">
                  <div class="comp-card-head">
                    <h3>${st.name}</h3>
                    <span class="intensity-dots" title="Intensywność fizyczna: ${st.intensity}/5">${dots}</span>
                  </div>
                  <p class="comp-sub">${st.sanskrit} · ${st.lineage}</p>
                  <p class="mono-meta">Tempo: ${st.tempo}</p>
                  <p class="comp-desc">${st.desc}</p>
                  ${renderLinkedPoseChips(st.samplePoses)}
                </article>`;
            })
            .join("")}
        </div>`;
      return;
    }

    if (state.compTab === "biomechanics") {
      stage.innerHTML = `
        <div class="compendium-grid-2">
          ${KNOW_DB.biomechanics
            .map(
              (b) => `
              <article class="comp-card">
                <span class="eyebrow">${b.tag}</span>
                <h3>${b.title}</h3>
                <p class="comp-desc">${b.desc}</p>
              </article>`
            )
            .join("")}
        </div>`;
      return;
    }

    stage.innerHTML = `
      <div class="compendium-grid-2">
        ${KNOW_DB.chakras
          .map(
            (ch) => `
            <article class="comp-card" style="border-left: 4px solid ${ch.color}">
              <div class="comp-card-head">
                <h3>${ch.num} · ${ch.name}</h3>
              </div>
              <p class="comp-sub">${ch.sanskrit}</p>
              <p class="comp-desc">${ch.plexus}</p>
              ${renderLinkedPoseChips(ch.relatedPoses)}
            </article>`
          )
          .join("")}
      </div>`;
  }

  function initCompendium() {
    const bar = document.getElementById("compendiumTabBar");
    if (!bar) return;

    bar.innerHTML = KNOW_DB.compendiumTabs
      .map(
        (t) => `
        <button
          type="button"
          class="comp-tab-btn"
          role="tab"
          data-comp-tab="${t.id}"
          aria-selected="${t.id === state.compTab}"
        >
          <i class="${t.icon}" aria-hidden="true"></i>
          <span>${t.label}</span>
        </button>`
      )
      .join("");

    bar.addEventListener("click", (e) => {
      const b = e.target.closest("[data-comp-tab]");
      if (!b) return;
      state.compTab = b.getAttribute("data-comp-tab");
      bar.querySelectorAll("[data-comp-tab]").forEach((el) => {
        el.setAttribute("aria-selected", String(el.getAttribute("data-comp-tab") === state.compTab));
      });
      renderCompendiumStage();
    });

    renderCompendiumStage();
  }

  /* ---------- 7. Encyklopedia Pojęć A–Ż z Wyszukiwarką (#encyklopedia) ---------- */
  function renderEncyclopedia() {
    const grid = document.getElementById("encyclopediaGrid");
    const countEl = document.getElementById("encyCountLabel");
    const clearBtn = document.getElementById("encyClearBtn");
    if (!grid) return;

    const q = state.encyQuery.trim().toLowerCase();
    if (clearBtn) clearBtn.hidden = q.length === 0;

    const matches = KNOW_DB.encyclopedia.filter((item) => {
      if (state.encyDomain !== "all" && item.domain !== state.encyDomain) return false;
      if (state.encyLetter !== "ALL" && item.letter !== state.encyLetter) return false;
      if (q) {
        const hay = `${item.term} ${item.sanskrit} ${item.definition} ${item.etymology} ${item.domainLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (countEl) {
      countEl.textContent = `${matches.length} z ${KNOW_DB.encyclopedia.length} haseł`;
    }

    if (matches.length === 0) {
      grid.innerHTML = `
        <div class="comp-card" style="grid-column: 1 / -1; text-align:center;">
          <h3>Nie znaleziono hasła dla „${escapeHtml(state.encyQuery)}”</h3>
          <p class="comp-desc">Spróbuj wpisać krótszy rdzeń sanskrycki lub przełącz literę indeksu na „Wszystkie”.</p>
        </div>`;
      return;
    }

    grid.innerHTML = matches
      .map(
        (item) => `
        <article class="ency-card">
          <div class="ency-card-top">
            <span class="ency-domain-tag">${item.domainLabel}</span>
            <span class="mono-meta">[${item.letter}]</span>
          </div>
          <h3 class="ency-term">${highlightText(item.term, q)}</h3>
          <p class="ency-sanskrit">${highlightText(item.sanskrit, q)}</p>
          <p class="ency-def">${highlightText(item.definition, q)}</p>
          <p class="ency-etym">${highlightText(item.etymology, q)}</p>
          ${renderLinkedPoseChips(item.relatedPoses)}
        </article>`
      )
      .join("");
  }

  function initEncyclopedia() {
    const domainBar = document.getElementById("encyDomainBar");
    const alphaBar = document.getElementById("encyAlphaBar");
    const searchInput = document.getElementById("encySearchInput");
    const clearBtn = document.getElementById("encyClearBtn");

    if (domainBar) {
      domainBar.innerHTML = KNOW_DB.encyclopediaDomains
        .map(
          (d) => `
          <button
            type="button"
            class="chip-toggle"
            role="radio"
            data-ency-domain="${d.id}"
            aria-checked="${d.id === state.encyDomain}"
          >${d.label}</button>`
        )
        .join("");

      domainBar.addEventListener("click", (e) => {
        const b = e.target.closest("[data-ency-domain]");
        if (!b) return;
        state.encyDomain = b.getAttribute("data-ency-domain");
        domainBar.querySelectorAll("[data-ency-domain]").forEach((el) => {
          el.setAttribute("aria-checked", String(el.getAttribute("data-ency-domain") === state.encyDomain));
        });
        renderEncyclopedia();
      });
    }

    if (alphaBar) {
      const letters = Array.from(new Set(KNOW_DB.encyclopedia.map((e) => e.letter))).sort();
      alphaBar.innerHTML = [
        `<button type="button" class="alpha-btn" role="radio" data-letter="ALL" aria-checked="true">Wszystkie A–Ż</button>`,
        ...letters.map(
          (l) => `<button type="button" class="alpha-btn" role="radio" data-letter="${l}" aria-checked="false">${l}</button>`
        )
      ].join("");

      alphaBar.addEventListener("click", (e) => {
        const b = e.target.closest("[data-letter]");
        if (!b) return;
        state.encyLetter = b.getAttribute("data-letter");
        alphaBar.querySelectorAll("[data-letter]").forEach((el) => {
          el.setAttribute("aria-checked", String(el.getAttribute("data-letter") === state.encyLetter));
        });
        renderEncyclopedia();
      });
    }

    searchInput?.addEventListener("input", () => {
      state.encyQuery = searchInput.value;
      renderEncyclopedia();
    });

    clearBtn?.addEventListener("click", () => {
      state.encyQuery = "";
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      renderEncyclopedia();
    });

    renderEncyclopedia();
  }

  /* ---------- 8. Modal Szczegółów i Porównania Grafik Pozycji (#poseModal) ---------- */
  function syncModalSaveBtn() {
    const btn = document.getElementById("poseModalSaveBtn");
    if (!btn || !state.activeModalPoseId) return;
    const saved = state.routineIds.includes(state.activeModalPoseId);
    btn.innerHTML = saved
      ? `<i class="fa-solid fa-check" aria-hidden="true"></i><span>W moim planie (usuń)</span>`
      : `<i class="fa-solid fa-plus" aria-hidden="true"></i><span>Dodaj do mojego planu</span>`;
  }

  function openPoseModal(poseId) {
    const p = POSE_BY_ID.get(poseId);
    const modal = document.getElementById("poseModal");
    if (!p || !modal) return;

    state.activeModalPoseId = p.id;

    const aiImg = document.getElementById("poseModalAiImg");
    const webImg = document.getElementById("poseModalWebImg");
    const aiCap = document.getElementById("poseModalAiCaption");

    aiImg.src = `assets/ai-poses/${p.id}.jpg`;
    aiImg.alt = `${p.title} — grafika`;
    aiImg.className = "ai-toned-img";
    aiCap.textContent = p.isPureAi
      ? "Ilustracja wygenerowana AI Studio (jednolity ton)"
      : "Rycina gwaszowo-tuszowa (jednolity ton)";

    webImg.src = `assets/web-poses/${p.id}.jpg`;
    webImg.alt = `${p.title} — fotografia studyjna`;

    document.getElementById("poseModalCategory").textContent = `${p.number} · ${p.categoryLabel}`;
    document.getElementById("poseModalLevel").textContent = `${p.levelLabel} · ${p.timeLabel}`;
    document.getElementById("poseModalTitle").textContent = p.title;
    document.getElementById("poseModalSanskrit").textContent = p.sanskrit;
    document.getElementById("poseModalDevanagari").textContent = p.devanagari;
    document.getElementById("poseModalMeaning").textContent = p.meaning;
    document.getElementById("poseModalSummary").textContent = p.summary;
    document.getElementById("poseModalDrishti").textContent = p.drishti;
    document.getElementById("poseModalBandha").textContent = p.bandha;
    document.getElementById("poseModalChakra").textContent = p.chakra;
    document.getElementById("poseModalMuscles").textContent = p.muscles;
    document.getElementById("poseModalPrep").textContent = p.prepPose;
    document.getElementById("poseModalCounter").textContent = p.counterPose;
    document.getElementById("poseModalSafety").textContent = p.safety;

    document.getElementById("poseModalSteps").innerHTML = p.steps
      .map((s) => `<li><span>${escapeHtml(s)}</span></li>`)
      .join("");

    syncModalSaveBtn();

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => modal.classList.add("open"));
  }

  function closePoseModal() {
    const modal = document.getElementById("poseModal");
    if (!modal || modal.hidden) return;
    modal.classList.remove("open");
    document.body.style.overflow = "";
    setTimeout(() => {
      modal.hidden = true;
    }, 200);
  }

  function initDelegatedPoseTriggers() {
    document.addEventListener("click", (e) => {
      const saveBtn = e.target.closest("[data-toggle-routine]");
      if (saveBtn) {
        e.stopPropagation();
        toggleRoutinePose(saveBtn.getAttribute("data-toggle-routine"));
        return;
      }

      const playSingle = e.target.closest("[data-play-single]");
      if (playSingle) {
        const p = POSE_BY_ID.get(playSingle.getAttribute("data-play-single"));
        if (p) openSessionPlayer(`Praktyka: ${p.title}`, [p.id]);
        return;
      }

      const openEl = e.target.closest("[data-open-pose]");
      if (openEl) {
        openPoseModal(openEl.getAttribute("data-open-pose"));
      }
    });

    document.getElementById("poseModalClose")?.addEventListener("click", closePoseModal);
    document.getElementById("poseModalBackdrop")?.addEventListener("click", closePoseModal);

    document.getElementById("poseModalSaveBtn")?.addEventListener("click", () => {
      if (state.activeModalPoseId) toggleRoutinePose(state.activeModalPoseId);
    });

    document.getElementById("poseModalPlayBtn")?.addEventListener("click", () => {
      const p = state.activeModalPoseId ? POSE_BY_ID.get(state.activeModalPoseId) : null;
      closePoseModal();
      if (p) setTimeout(() => openSessionPlayer(`Praktyka: ${p.title}`, [p.id]), 210);
    });
  }

  /* ---------- 9. Odtwarzacz Sesji z Zegarem i Dźwiękiem Misy ---------- */
  function playBowlBell() {
    if (!state.player.bellEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [432, 648].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(i === 0 ? 0.11 : 0.045, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.4);
      });
    } catch (_) {}
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function loadPlayerStep(idx, keepTimer = false) {
    const pl = state.player;
    const p = POSE_BY_ID.get(pl.poseIds[idx]);
    if (!p) return;

    pl.stepIndex = idx;
    if (!keepTimer) {
      pl.totalStepSec = p.durationSec;
      pl.remainingSec = p.durationSec;
    }

    const img = document.getElementById("playerPoseImg");
    const useWeb = state.mediaMode === "web";
    img.src = useWeb ? `assets/web-poses/${p.id}.jpg` : `assets/ai-poses/${p.id}.jpg`;
    img.alt = p.title;
    img.className = useWeb ? "web-toned-img" : "ai-toned-img";

    document.getElementById("playerSequenceName").textContent = pl.title;
    document.getElementById("playerStepCounter").textContent = `Pozycja ${idx + 1} z ${pl.poseIds.length}`;
    document.getElementById("playerSanskrit").textContent = `${p.number} · ${p.sanskrit} · ${p.levelLabel}`;
    document.getElementById("playerPoseTitle").textContent = p.title;
    document.getElementById("playerMetaCue").textContent = `Drishti: ${p.drishti} · Bandha: ${p.bandha}`;
    document.getElementById("playerSafetyText").textContent = p.safety;
    document.getElementById("playerStepsList").innerHTML = p.steps
      .map((s) => `<li><span>${escapeHtml(s)}</span></li>`)
      .join("");

    updatePlayerClockUI();
  }

  function updatePlayerClockUI() {
    const pl = state.player;
    document.getElementById("playerClock").textContent = formatMMSS(pl.remainingSec);
    const done = pl.stepIndex + (1 - pl.remainingSec / Math.max(1, pl.totalStepSec));
    const ratio = Math.min(1, Math.max(0, done / Math.max(1, pl.poseIds.length)));
    document.getElementById("playerProgressBar").style.transform = `scaleX(${ratio.toFixed(4)})`;
    document.getElementById("playerPlayIcon").className = pl.running ? "fa-solid fa-pause" : "fa-solid fa-play";
    document.getElementById("playerPlayLabel").textContent = pl.running ? "Pauza" : "Wznów";
  }

  function startPlayerLoop() {
    clearInterval(state.player.timerId);
    state.player.running = true;
    updatePlayerClockUI();

    state.player.timerId = setInterval(() => {
      const pl = state.player;
      if (!pl.running) return;
      pl.remainingSec -= 1;
      if (pl.remainingSec <= 0) {
        playBowlBell();
        if (pl.stepIndex < pl.poseIds.length - 1) {
          loadPlayerStep(pl.stepIndex + 1);
          showToast("Kolejna pozycja w sekwencji", "fa-solid fa-bell");
        } else {
          clearInterval(pl.timerId);
          pl.running = false;
          pl.remainingSec = 0;
          updatePlayerClockUI();
          showToast("Sesja ukończona. Namaste!", "fa-solid fa-spa");
        }
      } else {
        updatePlayerClockUI();
      }
    }, 1000);
  }

  function openSessionPlayer(title, poseIds) {
    const modal = document.getElementById("playerModal");
    if (!modal || !poseIds || poseIds.length === 0) return;
    state.player.isOpen = true;
    state.player.title = title;
    state.player.poseIds = poseIds;
    loadPlayerStep(0);
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => modal.classList.add("open"));
    playBowlBell();
    startPlayerLoop();
  }

  function closeSessionPlayer() {
    const modal = document.getElementById("playerModal");
    clearInterval(state.player.timerId);
    state.player.running = false;
    state.player.isOpen = false;
    if (!modal || modal.hidden) return;
    modal.classList.remove("open");
    document.body.style.overflow = "";
    setTimeout(() => {
      modal.hidden = true;
    }, 200);
  }

  function initPlayerEvents() {
    document.getElementById("playerCloseBtn")?.addEventListener("click", closeSessionPlayer);
    document.getElementById("playerBackdrop")?.addEventListener("click", closeSessionPlayer);

    document.getElementById("playerPlayPauseBtn")?.addEventListener("click", () => {
      if (state.player.running) {
        state.player.running = false;
        clearInterval(state.player.timerId);
        updatePlayerClockUI();
      } else {
        if (state.player.remainingSec <= 0) loadPlayerStep(state.player.stepIndex);
        startPlayerLoop();
      }
    });

    document.getElementById("playerPlus30Btn")?.addEventListener("click", () => {
      state.player.remainingSec += 30;
      state.player.totalStepSec = Math.max(state.player.totalStepSec, state.player.remainingSec);
      updatePlayerClockUI();
    });

    document.getElementById("playerPrevBtn")?.addEventListener("click", () => {
      loadPlayerStep(Math.max(0, state.player.stepIndex - 1));
    });

    document.getElementById("playerNextBtn")?.addEventListener("click", () => {
      if (state.player.stepIndex < state.player.poseIds.length - 1) {
        loadPlayerStep(state.player.stepIndex + 1);
      } else {
        showToast("To ostatnia pozycja w sekwencji");
      }
    });

    const bellBtn = document.getElementById("playerBellBtn");
    bellBtn?.addEventListener("click", () => {
      state.player.bellEnabled = !state.player.bellEnabled;
      bellBtn.setAttribute("aria-pressed", String(state.player.bellEnabled));
      bellBtn.querySelector("span").textContent = state.player.bellEnabled ? "Dźwięk misy: WŁ." : "Dźwięk misy: WYŁ.";
    });
  }

  /* ---------- 10. Studio Pranajamy ---------- */
  function initPranayamaStudio() {
    const wrap = document.getElementById("breathModeBtns");
    const sanskritEl = document.getElementById("breathSanskritLabel");
    const subEl = document.getElementById("breathSubtitle");
    const toggleBtn = document.getElementById("breathToggleBtn");
    const iconEl = document.getElementById("breathToggleIcon");
    const labelEl = document.getElementById("breathToggleLabel");
    const orb = document.getElementById("breathOrb");
    const ring = document.getElementById("breathOrbRing");
    const phaseEl = document.getElementById("breathPhaseLabel");
    const secEl = document.getElementById("breathTimerVal");
    const cycleEl = document.getElementById("breathCycleCount");

    if (!wrap || !toggleBtn || !orb) return;

    function curMode() {
      return POSES_DB.breathModes.find((m) => m.id === state.breath.modeId) || POSES_DB.breathModes[0];
    }

    function applyPhase(ph) {
      phaseEl.textContent = ph.label;
      secEl.textContent = `${state.breath.secLeft}s`;
      if (!prefersReducedMotion.matches) {
        orb.style.setProperty("--orb-dur", `${ph.seconds * 920}ms`);
        orb.style.setProperty("--orb-scale", String(ph.scale));
        if (ring) ring.style.transform = `scale(${(ph.scale * 1.05).toFixed(2)})`;
      }
    }

    function stopBreath() {
      clearInterval(state.breath.timerId);
      state.breath.running = false;
      iconEl.className = "fa-solid fa-play";
      labelEl.textContent = "Rozpocznij praktykę oddechu";
      orb.style.setProperty("--orb-dur", "400ms");
      orb.style.setProperty("--orb-scale", "1");
      if (ring) ring.style.transform = "scale(1)";
      const m = curMode();
      phaseEl.textContent = m.sanskrit;
      secEl.textContent = m.phases.map((p) => p.seconds).join("–");
      cycleEl.textContent = `Cykl: ${state.breath.cycles} · Gotowość`;
    }

    function startBreath() {
      const m = curMode();
      clearInterval(state.breath.timerId);
      state.breath.running = true;
      state.breath.phaseIdx = 0;
      state.breath.secLeft = m.phases[0].seconds;
      iconEl.className = "fa-solid fa-pause";
      labelEl.textContent = "Zatrzymaj praktykę";
      cycleEl.textContent = `Cykl: ${state.breath.cycles + 1} · W trakcie`;
      applyPhase(m.phases[0]);

      state.breath.timerId = setInterval(() => {
        const mode = curMode();
        state.breath.secLeft -= 1;
        if (state.breath.secLeft <= 0) {
          state.breath.phaseIdx = (state.breath.phaseIdx + 1) % mode.phases.length;
          if (state.breath.phaseIdx === 0) {
            state.breath.cycles += 1;
            cycleEl.textContent = `Cykl: ${state.breath.cycles + 1} · W trakcie`;
          }
          const next = mode.phases[state.breath.phaseIdx];
          state.breath.secLeft = next.seconds;
          applyPhase(next);
        } else {
          secEl.textContent = `${state.breath.secLeft}s`;
        }
      }, 1000);
    }

    wrap.innerHTML = POSES_DB.breathModes
      .map(
        (m) => `
        <button
          type="button"
          class="chip-toggle"
          role="tab"
          data-breath-mode="${m.id}"
          aria-checked="${m.id === state.breath.modeId}"
        >${m.name}</button>`
      )
      .join("");

    wrap.addEventListener("click", (e) => {
      const b = e.target.closest("[data-breath-mode]");
      if (!b) return;
      state.breath.modeId = b.getAttribute("data-breath-mode");
      wrap.querySelectorAll("[data-breath-mode]").forEach((el) => {
        el.setAttribute("aria-checked", String(el.getAttribute("data-breath-mode") === state.breath.modeId));
      });
      const m = curMode();
      if (sanskritEl) sanskritEl.textContent = m.sanskrit;
      if (subEl) subEl.textContent = m.subtitle;
      if (state.breath.running) startBreath();
      else stopBreath();
    });

    toggleBtn.addEventListener("click", () => {
      if (state.breath.running) stopBreath();
      else startBreath();
    });
  }

  /* ---------- 11. Pasek Postępu i Klawiatura ---------- */
  function initGlobalScrollAndKeys() {
    const prog = document.getElementById("scrollProgress");
    const yr = document.getElementById("currentYear");
    if (yr) yr.textContent = String(new Date().getFullYear());

    window.addEventListener(
      "scroll",
      () => {
        if (!prog) return;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        prog.style.setProperty("--scroll-p", p.toFixed(4));
      },
      { passive: true }
    );

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closePoseModal();
        closeSessionPlayer();
      }
    });
  }

  /* ---------- Inicjalizacja ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    renderThemeSwitchers();
    initCatalogFilters();
    initThumbnailsWallEvents();
    initHeroEvents();
    initSequenceAndRoutineEvents();
    initCompendium();
    initEncyclopedia();
    initDelegatedPoseTriggers();
    initPlayerEvents();
    initPranayamaStudio();
    initGlobalScrollAndKeys();
    bindGlobalMediaMode();
  });
})();
