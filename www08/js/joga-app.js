/* ==========================================================================
   ANNA MIKULEWICZ — LOGIKA SYSTEMU JOGI I REGULACJI (www08/js/joga-app.js)
   - Obsługa 24 pozycji z ilustracjami w jednym tonie, filtrów i wyszukiwarki
   - Kreator własnej sekwencji (localStorage) + Odtwarzacz sesji z zegarem i misą
   - 5-trybowe Studio Oddechu i przełącznik 5 palet tonalnych
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.AM_YOGA_DATA;
  const SVGS = window.AM_POSE_SVGS;
  if (!DATA || !SVGS) return;

  const THEME_STORAGE_KEY = "am-w08-theme";
  const ROUTINE_STORAGE_KEY = "am-w08-routine";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const POSE_BY_ID = new Map(DATA.poses.map((p) => [p.id, p]));

  /* ---------- Stan aplikacji ---------- */
  const state = {
    theme: document.documentElement.getAttribute("data-theme") || "sage-clay",
    activeCategory: "all",
    activeMood: "all",
    searchQuery: "",
    onlyRoutine: false,
    routineIds: loadRoutineIds(),
    activeModalPoseId: null,
    heroFeaturedIdx: 0,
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
      modeId: "vagus-426",
      running: false,
      phaseIdx: 0,
      secLeft: 0,
      cycles: 0,
      timerId: null
    }
  };

  function loadRoutineIds() {
    try {
      const raw = localStorage.getItem(ROUTINE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((id) => DATA.poses.some((p) => p.id === id));
        }
      }
    } catch (_) {}
    return ["child-pose", "cat-cow", "reclined-butterfly"];
  }

  function saveRoutineIds() {
    try {
      localStorage.setItem(ROUTINE_STORAGE_KEY, JSON.stringify(state.routineIds));
    } catch (_) {}
  }

  /* ---------- Toast ---------- */
  function showToast(message, iconClass = "fa-solid fa-check") {
    const viewport = document.getElementById("toastViewport");
    if (!viewport) return;

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<i class="${iconClass}" aria-hidden="true"></i><span>${message}</span>`;
    viewport.appendChild(toast);

    requestAnimationFrame(() => {
      toast.setAttribute("data-mounted", "true");
    });

    setTimeout(() => {
      toast.setAttribute("data-closing", "true");
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  /* ---------- 1. Przełącznik 5 Palet Tonalnych ---------- */
  function applyTheme(themeId, announce = false) {
    const found = DATA.themes.find((t) => t.id === themeId);
    if (!found) return;

    state.theme = found.id;
    document.documentElement.setAttribute("data-theme", found.id);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, found.id);
    } catch (_) {}

    document.querySelectorAll("[data-theme-btn]").forEach((btn) => {
      btn.setAttribute("aria-checked", String(btn.getAttribute("data-theme-btn") === found.id));
    });

    if (announce) {
      showToast(`Ton ilustracji i strony: ${found.name}`, "fa-solid fa-palette");
    }
  }

  function renderThemeSwitchers() {
    const navWrap = document.getElementById("navThemeSwatches");
    const bottomWrap = document.getElementById("bottomToneList");

    if (navWrap) {
      navWrap.innerHTML = DATA.themes
        .map(
          (t) => `
          <button
            type="button"
            class="tone-dot"
            role="radio"
            data-theme-btn="${t.id}"
            aria-checked="${t.id === state.theme}"
            aria-label="Ton kolorystyczny: ${t.name}"
            title="${t.name} — ${t.desc}"
            style="background: linear-gradient(135deg, ${t.bg} 48%, ${t.accent} 52%);"
          ></button>
        `
        )
        .join("");

      navWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-theme-btn]");
        if (btn) applyTheme(btn.getAttribute("data-theme-btn"), true);
      });
    }

    if (bottomWrap) {
      bottomWrap.innerHTML = DATA.themes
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
          </button>
        `
        )
        .join("");

      bottomWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-theme-btn]");
        if (btn) applyTheme(btn.getAttribute("data-theme-btn"), true);
      });
    }
  }

  /* ---------- 2. Wizytówka Ilustracji w Hero ---------- */
  const HERO_POSE_IDS = ["sukhasana-mudra", "child-pose", "reclined-butterfly", "legs-up-wall"];

  function initHeroShowcase() {
    const stage = document.getElementById("heroFeaturedSvg");
    const sanskritEl = document.getElementById("heroFeaturedSanskrit");
    const titleEl = document.getElementById("heroFeaturedTitle");
    const dotsWrap = document.getElementById("heroPlateSwitch");
    const quickStartBtn = document.getElementById("heroQuickStartBtn");

    if (!stage || !dotsWrap) return;

    function renderHeroPlate(idx) {
      state.heroFeaturedIdx = idx;
      const pose = POSE_BY_ID.get(HERO_POSE_IDS[idx]);
      if (!pose) return;

      stage.classList.add("swapping");
      setTimeout(() => {
        stage.innerHTML = SVGS.get(pose.id);
        if (sanskritEl) sanskritEl.textContent = `${pose.number} · ${pose.sanskrit}`;
        if (titleEl) titleEl.textContent = pose.title;
        stage.classList.remove("swapping");
      }, 110);

      dotsWrap.querySelectorAll("[data-hero-idx]").forEach((b, i) => {
        b.setAttribute("aria-selected", String(i === idx));
      });
    }

    dotsWrap.innerHTML = HERO_POSE_IDS.map((id, i) => {
      const p = POSE_BY_ID.get(id);
      return `<button type="button" class="plate-dot" role="tab" data-hero-idx="${i}" aria-selected="${i === 0}">${p ? p.number : i + 1}</button>`;
    }).join("");

    dotsWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-hero-idx]");
      if (btn) renderHeroPlate(Number(btn.getAttribute("data-hero-idx")));
    });

    stage.style.cursor = "pointer";
    stage.addEventListener("click", () => {
      const poseId = HERO_POSE_IDS[state.heroFeaturedIdx];
      if (poseId) openPoseModal(poseId);
    });

    const firstPose = POSE_BY_ID.get(HERO_POSE_IDS[0]);
    if (firstPose) {
      stage.innerHTML = SVGS.get(firstPose.id);
    }

    if (quickStartBtn) {
      quickStartBtn.addEventListener("click", () => {
        const evening = DATA.sequences.find((s) => s.id === "seq-evening") || DATA.sequences[0];
        if (evening) openSessionPlayer(evening.title, evening.poseIds);
      });
    }
  }

  /* ---------- 3. Gotowe Sekwencje z Miniaturami Ilustracji ---------- */
  function renderSequences() {
    const grid = document.getElementById("sequencesGrid");
    if (!grid) return;

    grid.innerHTML = DATA.sequences
      .map((seq) => {
        const poseObjs = seq.poseIds.map((id) => POSE_BY_ID.get(id)).filter(Boolean);
        const thumbsHtml = poseObjs
          .map((p) => `<div class="seq-thumb-cell" title="${p.title}">${SVGS.get(p.id)}</div>`)
          .join("");
        const chipsHtml = poseObjs.map((p) => `<span>${p.number} · ${p.title}</span>`).join("");

        return `
          <article class="sequence-card">
            <div class="seq-thumbs-strip" aria-hidden="true">${thumbsHtml}</div>
            <div class="seq-body">
              <span class="seq-badge">${seq.badge}</span>
              <h3 class="seq-title">${seq.title}</h3>
              <p class="seq-desc">${seq.desc}</p>
              <div class="seq-poses-Inline">${chipsHtml}</div>
              <div class="seq-actions">
                <button type="button" class="btn btn-primary" data-start-seq="${seq.id}">
                  <i class="fa-solid fa-play" aria-hidden="true"></i>
                  <span>Rozpocznij sesję</span>
                </button>
                <button type="button" class="btn btn-outline" data-load-seq="${seq.id}">
                  <span>Wczytaj do planu</span>
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    grid.addEventListener("click", (e) => {
      const startBtn = e.target.closest("[data-start-seq]");
      if (startBtn) {
        const seq = DATA.sequences.find((s) => s.id === startBtn.getAttribute("data-start-seq"));
        if (seq) openSessionPlayer(seq.title, seq.poseIds);
        return;
      }

      const loadBtn = e.target.closest("[data-load-seq]");
      if (loadBtn) {
        const seq = DATA.sequences.find((s) => s.id === loadBtn.getAttribute("data-load-seq"));
        if (seq) {
          state.routineIds = [...seq.poseIds];
          saveRoutineIds();
          syncRoutineUI();
          renderPosesGrid();
          showToast(`Wczytano sekwencję „${seq.title}” do Twojego planu`);
          const el = document.getElementById("kreator");
          if (el) el.scrollIntoView({ behavior: prefersReducedMotion.matches ? "auto" : "smooth" });
        }
      }
    });
  }

  /* ---------- 4. Filtry Stanu, Kategorie clip-path i Wyszukiwarka ---------- */
  function updateCategoryClipIndicator() {
    const shell = document.getElementById("catTabsShell");
    const bar = document.getElementById("catFilterBar");
    const overlay = document.getElementById("catFilterOverlay");
    if (!shell || !bar || !overlay) return;

    const activeBtn = bar.querySelector(`[data-cat="${state.activeCategory}"]`);
    if (!activeBtn || bar.offsetWidth === 0) return;

    const totalW = bar.scrollWidth;
    const left = activeBtn.offsetLeft;
    const right = Math.max(0, totalW - left - activeBtn.offsetWidth);

    overlay.style.clipPath = `inset(0 ${right}px 0 ${left}px round 999px)`;
    shell.classList.add("clip-ready");
  }

  function initLibraryFilters() {
    const moodWrap = document.getElementById("stateFilterBar");
    const catBar = document.getElementById("catFilterBar");
    const catOverlay = document.getElementById("catFilterOverlay");
    const searchInput = document.getElementById("poseSearchInput");
    const onlySavedBtn = document.getElementById("onlySavedBtn");
    const resetBtn = document.getElementById("resetFiltersBtn");

    if (moodWrap) {
      moodWrap.innerHTML = DATA.states
        .map(
          (s) => `
          <button
            type="button"
            class="mood-chip"
            role="radio"
            data-mood="${s.id}"
            aria-checked="${s.id === state.activeMood}"
          >
            <i class="${s.icon}" aria-hidden="true"></i>
            <span>${s.label}</span>
          </button>
        `
        )
        .join("");

      moodWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-mood]");
        if (!btn) return;
        state.activeMood = btn.getAttribute("data-mood");
        moodWrap.querySelectorAll("[data-mood]").forEach((b) => {
          b.setAttribute("aria-checked", String(b.getAttribute("data-mood") === state.activeMood));
        });
        renderPosesGrid();
      });
    }

    if (catBar && catOverlay) {
      catBar.innerHTML = DATA.categories
        .map(
          (c) => `
          <button
            type="button"
            class="tab-btn ${c.id === state.activeCategory ? "active" : ""}"
            role="tab"
            data-cat="${c.id}"
            aria-selected="${c.id === state.activeCategory}"
          >${c.label}</button>
        `
        )
        .join("");

      catOverlay.innerHTML = DATA.categories
        .map((c) => `<span class="tab-btn">${c.label}</span>`)
        .join("");

      catBar.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-cat]");
        if (!btn) return;
        state.activeCategory = btn.getAttribute("data-cat");
        catBar.querySelectorAll("[data-cat]").forEach((b) => {
          const active = b.getAttribute("data-cat") === state.activeCategory;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        updateCategoryClipIndicator();
        renderPosesGrid();
      });

      requestAnimationFrame(updateCategoryClipIndicator);
      window.addEventListener("resize", updateCategoryClipIndicator, { passive: true });
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.searchQuery = searchInput.value.trim().toLowerCase();
        renderPosesGrid();
      });
    }

    if (onlySavedBtn) {
      onlySavedBtn.addEventListener("click", () => {
        state.onlyRoutine = !state.onlyRoutine;
        onlySavedBtn.setAttribute("aria-pressed", String(state.onlyRoutine));
        renderPosesGrid();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.activeCategory = "all";
        state.activeMood = "all";
        state.searchQuery = "";
        state.onlyRoutine = false;
        if (searchInput) searchInput.value = "";
        if (onlySavedBtn) onlySavedBtn.setAttribute("aria-pressed", "false");
        if (moodWrap) {
          moodWrap.querySelectorAll("[data-mood]").forEach((b) => {
            b.setAttribute("aria-checked", String(b.getAttribute("data-mood") === "all"));
          });
        }
        if (catBar) {
          catBar.querySelectorAll("[data-cat]").forEach((b) => {
            const active = b.getAttribute("data-cat") === "all";
            b.classList.toggle("active", active);
            b.setAttribute("aria-selected", String(active));
          });
          updateCategoryClipIndicator();
        }
        renderPosesGrid();
      });
    }
  }

  /* ---------- 5. Renderowanie 24 Ilustrowanych Kart Pozycji ---------- */
  function getFilteredPoses() {
    return DATA.poses.filter((p) => {
      if (state.activeCategory !== "all" && p.category !== state.activeCategory) return false;
      if (state.activeMood !== "all" && !p.states.includes(state.activeMood)) return false;
      if (state.onlyRoutine && !state.routineIds.includes(p.id)) return false;
      if (state.searchQuery) {
        const hay = `${p.title} ${p.sanskrit} ${p.bodyFocus} ${p.summary} ${p.categoryLabel}`.toLowerCase();
        if (!hay.includes(state.searchQuery)) return false;
      }
      return true;
    });
  }

  function renderPosesGrid() {
    const grid = document.getElementById("posesGrid");
    const counter = document.getElementById("resultsCounter");
    const resetBtn = document.getElementById("resetFiltersBtn");
    if (!grid) return;

    const filtered = getFilteredPoses();
    const isFiltered =
      state.activeCategory !== "all" ||
      state.activeMood !== "all" ||
      state.searchQuery !== "" ||
      state.onlyRoutine;

    if (counter) {
      counter.textContent = `Wyświetlono ${filtered.length} z ${DATA.poses.length} pozycji i ćwiczeń`;
    }
    if (resetBtn) {
      resetBtn.hidden = !isFiltered;
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="routine-empty">
          <strong>Brak pozycji spełniających wybrane kryteria.</strong>
          <p style="margin-top:6px">Zmień filtr samopoczucia lub wyszukiwaną frazę, aby zobaczyć wszystkie 24 ilustrowane praktyki.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((p) => {
        const inRoutine = state.routineIds.includes(p.id);
        return `
          <article class="pose-card">
            <div class="pose-plate-wrap" data-open-pose="${p.id}">
              ${SVGS.get(p.id)}
              <span class="pose-time-pill">${p.timeLabel}</span>
              <button
                type="button"
                class="pose-save-icon-btn ${inRoutine ? "in-routine" : ""}"
                data-toggle-routine="${p.id}"
                aria-label="${inRoutine ? "Usuń z mojej sekwencji" : "Dodaj do mojej sekwencji"}"
                title="${inRoutine ? "W Twojej sekwencji (kliknij, aby usunąć)" : "Dodaj do mojej sekwencji"}"
              >
                <i class="fa-solid ${inRoutine ? "fa-check" : "fa-plus"}" aria-hidden="true"></i>
              </button>
            </div>

            <div class="pose-body">
              <div class="pose-cat-row">
                <span>${p.number} · ${p.categoryLabel}</span>
                <span>${p.intensity}</span>
              </div>

              <h3 class="pose-title" data-open-pose="${p.id}">${p.title}</h3>
              <p class="pose-sanskrit">${p.sanskrit} · ${p.bodyFocus}</p>
              <p class="pose-summary">${p.summary}</p>

              <div class="pose-breath-hint">
                <i class="fa-solid fa-wind" aria-hidden="true"></i> ${p.breathCue}
              </div>

              <div class="pose-card-actions">
                <button type="button" class="pose-link-btn" data-open-pose="${p.id}">
                  <span>Kroki i mechanizm</span>
                  <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </button>
                <button type="button" class="pose-mini-play" data-play-single="${p.id}">
                  <i class="fa-solid fa-play" aria-hidden="true"></i>
                  <span>Zegar</span>
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function bindPosesGridEvents() {
    const grid = document.getElementById("posesGrid");
    if (!grid) return;

    grid.addEventListener("click", (e) => {
      const routineBtn = e.target.closest("[data-toggle-routine]");
      if (routineBtn) {
        e.stopPropagation();
        togglePoseInRoutine(routineBtn.getAttribute("data-toggle-routine"));
        return;
      }

      const playSingle = e.target.closest("[data-play-single]");
      if (playSingle) {
        const pose = POSE_BY_ID.get(playSingle.getAttribute("data-play-single"));
        if (pose) openSessionPlayer(`Praktyka pojedyncza: ${pose.title}`, [pose.id]);
        return;
      }

      const openEl = e.target.closest("[data-open-pose]");
      if (openEl) {
        openPoseModal(openEl.getAttribute("data-open-pose"));
      }
    });
  }

  /* ---------- 6. Kreator Własnej Sekwencji ---------- */
  function togglePoseInRoutine(poseId) {
    const idx = state.routineIds.indexOf(poseId);
    const pose = POSE_BY_ID.get(poseId);
    if (idx === -1) {
      state.routineIds.push(poseId);
      if (pose) showToast(`Dodano „${pose.title}” do Twojej sekwencji`);
    } else {
      state.routineIds.splice(idx, 1);
      if (pose) showToast(`Usunięto „${pose.title}” z sekwencji`, "fa-solid fa-minus");
    }
    saveRoutineIds();
    syncRoutineUI();
    renderPosesGrid();
    syncModalSaveButton();
  }

  function syncRoutineUI() {
    const badge = document.getElementById("routineCountBadge");
    const list = document.getElementById("customRoutineList");
    const meta = document.getElementById("customRoutineMeta");
    const startBtn = document.getElementById("startCustomRoutineBtn");
    const clearBtn = document.getElementById("clearCustomRoutineBtn");

    const poses = state.routineIds.map((id) => POSE_BY_ID.get(id)).filter(Boolean);
    const totalMin = Math.max(1, Math.round(poses.reduce((acc, p) => acc + p.durationSec, 0) / 60));

    if (badge) badge.textContent = String(poses.length);
    if (startBtn) startBtn.disabled = poses.length === 0;
    if (clearBtn) clearBtn.hidden = poses.length === 0;

    if (meta) {
      meta.textContent =
        poses.length > 0
          ? `Wybrano ${poses.length} ${poses.length === 1 ? "pozycję" : poses.length < 5 ? "pozycje" : "pozycji"} · łączny czas prowadzonej praktyki ok. ${totalMin} min.`
          : "Twoja lista jest pusta — kliknij przycisk „+” na dowolnej karcie powyżej, aby zbudować własną praktykę.";
    }

    if (!list) return;

    if (poses.length === 0) {
      list.innerHTML = `
        <div class="routine-empty">
          <p>Brak wybranych pozycji. Możesz dodać pojedyncze ćwiczenia z katalogu powyżej albo jednym kliknięciem wczytać wieczorny zestaw startowy:</p>
          <button type="button" class="btn btn-outline" id="loadStarterRoutineBtn" style="margin-top:12px">
            Wczytaj 3 łagodne pozycje na start
          </button>
        </div>
      `;
      const starterBtn = document.getElementById("loadStarterRoutineBtn");
      if (starterBtn) {
        starterBtn.addEventListener("click", () => {
          state.routineIds = ["child-pose", "cat-cow", "reclined-butterfly"];
          saveRoutineIds();
          syncRoutineUI();
          renderPosesGrid();
        });
      }
      return;
    }

    list.innerHTML = poses
      .map(
        (p, index) => `
        <div class="routine-item">
          <div class="routine-item-svg">${SVGS.get(p.id)}</div>
          <div class="routine-item-info">
            <strong>${index + 1}. ${p.title}</strong>
            <span>${p.timeLabel} · ${p.categoryLabel}</span>
          </div>
          <button
            type="button"
            class="routine-remove-btn"
            data-remove-routine="${p.id}"
            aria-label="Usuń ${p.title}"
            title="Usuń z listy"
          >
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>
      `
      )
      .join("");
  }

  function initRoutineBuilder() {
    const list = document.getElementById("customRoutineList");
    const startBtn = document.getElementById("startCustomRoutineBtn");
    const clearBtn = document.getElementById("clearCustomRoutineBtn");

    if (list) {
      list.addEventListener("click", (e) => {
        const rm = e.target.closest("[data-remove-routine]");
        if (rm) togglePoseInRoutine(rm.getAttribute("data-remove-routine"));
      });
    }

    if (startBtn) {
      startBtn.addEventListener("click", () => {
        if (state.routineIds.length > 0) {
          openSessionPlayer("Moja osobista sekwencja regulacji", [...state.routineIds]);
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.routineIds = [];
        saveRoutineIds();
        syncRoutineUI();
        renderPosesGrid();
        showToast("Wyczyszczono osobistą listę sekwencji", "fa-solid fa-rotate-left");
      });
    }

    syncRoutineUI();
  }

  /* ---------- 7. Modal Szczegółów Pozycji (#poseModal) ---------- */
  function syncModalSaveButton() {
    const btn = document.getElementById("poseModalSaveBtn");
    if (!btn || !state.activeModalPoseId) return;
    const inRoutine = state.routineIds.includes(state.activeModalPoseId);
    btn.innerHTML = inRoutine
      ? `<i class="fa-solid fa-check" aria-hidden="true"></i><span>W mojej sekwencji (usuń)</span>`
      : `<i class="fa-solid fa-plus" aria-hidden="true"></i><span>Dodaj do mojej sekwencji</span>`;
  }

  function openPoseModal(poseId) {
    const p = POSE_BY_ID.get(poseId);
    const modal = document.getElementById("poseModal");
    if (!p || !modal) return;

    state.activeModalPoseId = p.id;

    document.getElementById("poseModalSvg").innerHTML = SVGS.get(p.id);
    document.getElementById("poseModalCategory").textContent = `${p.number} · ${p.categoryLabel}`;
    document.getElementById("poseModalTime").textContent = p.timeLabel;
    document.getElementById("poseModalTitle").textContent = p.title;
    document.getElementById("poseModalSanskrit").textContent = p.sanskrit;
    document.getElementById("poseModalSummary").textContent = p.summary;
    document.getElementById("poseModalFocus").textContent = p.bodyFocus;
    document.getElementById("poseModalProps").textContent = p.props;
    document.getElementById("poseModalBreath").textContent = p.breathCue;
    document.getElementById("poseModalMechanism").textContent = p.mechanism;
    document.getElementById("poseModalMod").textContent = p.modification;

    document.getElementById("poseModalSteps").innerHTML = p.steps
      .map((s) => `<li><span>${s}</span></li>`)
      .join("");

    syncModalSaveButton();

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

  function initPoseModalEvents() {
    document.getElementById("poseModalClose")?.addEventListener("click", closePoseModal);
    document.getElementById("poseModalBackdrop")?.addEventListener("click", closePoseModal);

    document.getElementById("poseModalSaveBtn")?.addEventListener("click", () => {
      if (state.activeModalPoseId) togglePoseInRoutine(state.activeModalPoseId);
    });

    document.getElementById("poseModalPlayBtn")?.addEventListener("click", () => {
      const id = state.activeModalPoseId;
      const pose = id ? POSE_BY_ID.get(id) : null;
      closePoseModal();
      if (pose) {
        setTimeout(() => openSessionPlayer(`Praktyka: ${pose.title}`, [pose.id]), 210);
      }
    });
  }

  /* ---------- 8. Prowadzony Odtwarzacz Sesji z Zegarem i Dźwiękiem Misy ---------- */
  function playGentleBowlChime() {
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
        gain.gain.exponentialRampToValueAtTime(i === 0 ? 0.12 : 0.05, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.5);
      });
    } catch (_) {}
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function loadPlayerStep(stepIdx) {
    const pl = state.player;
    const pose = POSE_BY_ID.get(pl.poseIds[stepIdx]);
    if (!pose) return;

    pl.stepIndex = stepIdx;
    pl.totalStepSec = pose.durationSec;
    pl.remainingSec = pose.durationSec;

    document.getElementById("playerSequenceName").textContent = pl.title;
    document.getElementById("playerStepCounter").textContent = `Pozycja ${stepIdx + 1} z ${pl.poseIds.length}`;
    document.getElementById("playerSvgStage").innerHTML = SVGS.get(pose.id);
    document.getElementById("playerSanskrit").textContent = `${pose.number} · ${pose.sanskrit}`;
    document.getElementById("playerPoseTitle").textContent = pose.title;
    document.getElementById("playerBreathCue").textContent = `Oddech: ${pose.breathCue}`;
    document.getElementById("playerModText").textContent = pose.modification;
    document.getElementById("playerStepsList").innerHTML = pose.steps
      .map((st) => `<li><span>${st}</span></li>`)
      .join("");

    updatePlayerClockUI();
  }

  function updatePlayerClockUI() {
    const pl = state.player;
    const clockEl = document.getElementById("playerClock");
    const barEl = document.getElementById("playerProgressBar");
    const iconEl = document.getElementById("playerPlayIcon");
    const labelEl = document.getElementById("playerPlayLabel");

    if (clockEl) clockEl.textContent = formatMMSS(pl.remainingSec);
    if (barEl) {
      const doneSteps = pl.stepIndex + (1 - pl.remainingSec / Math.max(1, pl.totalStepSec));
      const ratio = Math.min(1, Math.max(0, doneSteps / Math.max(1, pl.poseIds.length)));
      barEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (iconEl) iconEl.className = pl.running ? "fa-solid fa-pause" : "fa-solid fa-play";
    if (labelEl) labelEl.textContent = pl.running ? "Pauza" : "Wznów";
  }

  function startPlayerInterval() {
    clearInterval(state.player.timerId);
    state.player.running = true;
    updatePlayerClockUI();

    state.player.timerId = setInterval(() => {
      const pl = state.player;
      if (!pl.running) return;
      pl.remainingSec -= 1;

      if (pl.remainingSec <= 0) {
        playGentleBowlChime();
        if (pl.stepIndex < pl.poseIds.length - 1) {
          loadPlayerStep(pl.stepIndex + 1);
          showToast("Łagodne przejście do kolejnej pozycji", "fa-solid fa-bell");
        } else {
          clearInterval(pl.timerId);
          pl.running = false;
          pl.remainingSec = 0;
          updatePlayerClockUI();
          showToast("Sesja zakończona. Podziękuj sobie za ten spokojny czas.", "fa-solid fa-spa");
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

    playGentleBowlChime();
    startPlayerInterval();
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

  function initSessionPlayerEvents() {
    document.getElementById("playerCloseBtn")?.addEventListener("click", closeSessionPlayer);
    document.getElementById("playerBackdrop")?.addEventListener("click", closeSessionPlayer);

    document.getElementById("playerPlayPauseBtn")?.addEventListener("click", () => {
      if (state.player.running) {
        state.player.running = false;
        clearInterval(state.player.timerId);
        updatePlayerClockUI();
      } else {
        if (state.player.remainingSec <= 0) {
          loadPlayerStep(state.player.stepIndex);
        }
        startPlayerInterval();
      }
    });

    document.getElementById("playerPlus30Btn")?.addEventListener("click", () => {
      state.player.remainingSec += 30;
      state.player.totalStepSec = Math.max(state.player.totalStepSec, state.player.remainingSec);
      updatePlayerClockUI();
    });

    document.getElementById("playerPrevBtn")?.addEventListener("click", () => {
      if (state.player.stepIndex > 0) {
        loadPlayerStep(state.player.stepIndex - 1);
      } else {
        loadPlayerStep(0);
      }
    });

    document.getElementById("playerNextBtn")?.addEventListener("click", () => {
      if (state.player.stepIndex < state.player.poseIds.length - 1) {
        loadPlayerStep(state.player.stepIndex + 1);
      } else {
        showToast("To już ostatnia pozycja w tej sekwencji");
      }
    });

    const bellBtn = document.getElementById("playerBellBtn");
    if (bellBtn) {
      bellBtn.addEventListener("click", () => {
        state.player.bellEnabled = !state.player.bellEnabled;
        bellBtn.setAttribute("aria-pressed", String(state.player.bellEnabled));
        bellBtn.querySelector("span").textContent = state.player.bellEnabled
          ? "Dźwięk misy: WŁ."
          : "Dźwięk misy: WYŁ.";
      });
    }
  }

  /* ---------- 9. 5-Trybowe Studio Oddechu ---------- */
  function initBreathStudio() {
    const modesWrap = document.getElementById("breathModeBtns");
    const subtitleEl = document.getElementById("breathSubtitle");
    const toggleBtn = document.getElementById("breathToggleBtn");
    const toggleIcon = document.getElementById("breathToggleIcon");
    const toggleLabel = document.getElementById("breathToggleLabel");
    const orb = document.getElementById("breathOrb");
    const ring = document.getElementById("breathOrbRing");
    const phaseEl = document.getElementById("breathPhaseLabel");
    const secEl = document.getElementById("breathTimerVal");
    const cycleEl = document.getElementById("breathCycleCount");

    if (!modesWrap || !toggleBtn || !orb) return;

    function currentMode() {
      return DATA.breathModes.find((m) => m.id === state.breath.modeId) || DATA.breathModes[0];
    }

    function applyPhaseVisual(phase) {
      phaseEl.textContent = phase.label;
      secEl.textContent = `${state.breath.secLeft}s`;
      if (!prefersReducedMotion.matches) {
        orb.style.setProperty("--orb-dur", `${phase.seconds * 920}ms`);
        orb.style.setProperty("--orb-scale", String(phase.scale));
        if (ring) ring.style.transform = `scale(${(phase.scale * 1.04).toFixed(2)})`;
      }
    }

    function stopBreath() {
      clearInterval(state.breath.timerId);
      state.breath.running = false;
      toggleIcon.className = "fa-solid fa-play";
      toggleLabel.textContent = "Rozpocznij oddech";
      orb.style.setProperty("--orb-dur", "400ms");
      orb.style.setProperty("--orb-scale", "1");
      if (ring) ring.style.transform = "scale(1)";
      const mode = currentMode();
      phaseEl.textContent = "Spokojny oddech";
      secEl.textContent = mode.phases.map((p) => p.seconds).join("–");
      cycleEl.textContent = `Cykl: ${state.breath.cycles} · Gotowość`;
    }

    function startBreath() {
      const mode = currentMode();
      clearInterval(state.breath.timerId);
      state.breath.running = true;
      state.breath.phaseIdx = 0;
      state.breath.secLeft = mode.phases[0].seconds;
      toggleIcon.className = "fa-solid fa-pause";
      toggleLabel.textContent = "Zatrzymaj oddech";
      cycleEl.textContent = `Cykl: ${state.breath.cycles + 1} · W trakcie`;
      applyPhaseVisual(mode.phases[0]);

      state.breath.timerId = setInterval(() => {
        const m = currentMode();
        state.breath.secLeft -= 1;
        if (state.breath.secLeft <= 0) {
          state.breath.phaseIdx = (state.breath.phaseIdx + 1) % m.phases.length;
          if (state.breath.phaseIdx === 0) {
            state.breath.cycles += 1;
            cycleEl.textContent = `Cykl: ${state.breath.cycles + 1} · W trakcie`;
          }
          const nextPhase = m.phases[state.breath.phaseIdx];
          state.breath.secLeft = nextPhase.seconds;
          applyPhaseVisual(nextPhase);
        } else {
          secEl.textContent = `${state.breath.secLeft}s`;
        }
      }, 1000);
    }

    modesWrap.innerHTML = DATA.breathModes
      .map(
        (m) => `
        <button
          type="button"
          class="choice-pill"
          role="tab"
          data-breath-mode="${m.id}"
          aria-selected="${m.id === state.breath.modeId}"
        >${m.name}</button>
      `
      )
      .join("");

    modesWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-breath-mode]");
      if (!btn) return;
      state.breath.modeId = btn.getAttribute("data-breath-mode");
      modesWrap.querySelectorAll("[data-breath-mode]").forEach((b) => {
        b.setAttribute("aria-selected", String(b.getAttribute("data-breath-mode") === state.breath.modeId));
      });
      const m = currentMode();
      if (subtitleEl) subtitleEl.textContent = m.subtitle;
      if (state.breath.running) startBreath();
      else stopBreath();
    });

    toggleBtn.addEventListener("click", () => {
      if (state.breath.running) stopBreath();
      else startBreath();
    });
  }

  /* ---------- 10. Globalne Skróty i Pasek Postępu ---------- */
  function initScrollAndGlobalKeys() {
    const progressEl = document.getElementById("scrollProgress");
    const yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    window.addEventListener(
      "scroll",
      () => {
        if (!progressEl) return;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        progressEl.style.setProperty("--scroll-p", p.toFixed(4));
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

  /* ---------- Start ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    renderThemeSwitchers();
    initHeroShowcase();
    renderSequences();
    initLibraryFilters();
    renderPosesGrid();
    bindPosesGridEvents();
    initRoutineBuilder();
    initPoseModalEvents();
    initSessionPlayerEvents();
    initBreathStudio();
    initScrollAndGlobalKeys();
  });
})();
