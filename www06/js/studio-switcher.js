/* ==========================================================================
   ANNA MIKULEWICZ — STUDIO KONCEPCJI I SIATKI 0PX (www06/js/studio-switcher.js)
   - Wybór koncepcji treści na dole strony (#koncepcja + #bottomDock)
   - 5 palet architektonicznych, 3 ostre układy siatki i 3 przejścia kadrów
   - Trwały zapis w localStorage (am-w06-*)
   ========================================================================== */

"use strict";

(function () {
  const DATA = window.AM_SPACE_DATA;
  if (!DATA) return;

  const KEYS = {
    theme: "am-w06-theme",
    layout: "am-w06-layout",
    transition: "am-w06-transition",
    variant: "am-w06-variant",
    dockHidden: "am-w06-dock-hidden",
  };

  const VALID = {
    theme: DATA.themes.map((t) => t.id),
    layout: DATA.layouts.map((l) => l.id),
    transition: DATA.transitions.map((t) => t.id),
    variant: DATA.contentVariants.map((v) => v.id),
  };

  const root = document.documentElement;
  let transTimer = null;
  let heroSwapTimer = null;

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeGet(key, validList, fallback) {
    try {
      const val = localStorage.getItem(key);
      if (val && validList.includes(val)) return val;
    } catch (_) {}
    return fallback;
  }

  function safeSet(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (_) {}
  }

  const state = {
    theme: safeGet(KEYS.theme, VALID.theme, "stone"),
    layout: safeGet(KEYS.layout, VALID.layout, "swiss"),
    transition: safeGet(KEYS.transition, VALID.transition, "shutter"),
    variant: safeGet(KEYS.variant, VALID.variant, "psychologia"),
  };

  /* Renderowanie kontrolek na dole strony, w dolnym pasku, szufladzie i nawigacji */
  function renderControls() {
    const navSwatches = document.getElementById("navThemeSwatches");
    const bottomConceptCards = document.getElementById("bottomConceptCards");
    const bottomLayoutOptions = document.getElementById("bottomLayoutOptions");
    const bottomThemeOptions = document.getElementById("bottomThemeOptions");
    const bottomTransitionOptions = document.getElementById("bottomTransitionOptions");

    const dockVariantBtns = document.getElementById("dockVariantBtns");
    const dockLayoutBtns = document.getElementById("dockLayoutBtns");

    const drawerVariantBtns = document.getElementById("drawerVariantBtns");
    const drawerLayoutBtns = document.getElementById("drawerLayoutBtns");
    const drawerThemeBtns = document.getElementById("drawerThemeBtns");

    /* 1. Kwadratowe próbki palet w nawigacji */
    if (navSwatches) {
      navSwatches.innerHTML = DATA.themes
        .map(
          (t) => `
          <button
            type="button"
            class="nav-swatch-btn"
            role="radio"
            data-set-theme="${t.id}"
            aria-checked="${t.id === state.theme}"
            title="Paleta: ${escapeHtml(t.name)}"
            aria-label="Paleta ${escapeHtml(t.name)}"
            style="background: linear-gradient(135deg, ${t.bg} 50%, ${t.accent} 50%);"
          ></button>
        `
        )
        .join("");
    }

    /* 2. Trzy duże Karty Koncepcji Treści ze zdjęciami na dole strony (#koncepcja) */
    if (bottomConceptCards) {
      bottomConceptCards.innerHTML = DATA.contentVariants
        .map(
          (v, idx) => `
          <article
            class="concept-card"
            role="radio"
            tabindex="0"
            data-set-variant="${v.id}"
            data-scroll-hero="true"
            aria-checked="${v.id === state.variant}"
          >
            <div class="concept-card-media photo-frame">
              <img src="${escapeHtml(v.heroMainPhoto)}" alt="${escapeHtml(v.heroMainAlt)}" loading="lazy" />
              <span class="concept-status-tag" data-concept-tag="${v.id}">
                ${v.id === state.variant ? "AKTYWNA KONCEPCJA" : `WARIANT 0${idx + 1}`}
              </span>
            </div>
            <div class="concept-card-body">
              <span class="mono-index">${escapeHtml(v.badge)}</span>
              <h3 class="concept-card-title">${escapeHtml(v.shortLabel)}</h3>
              <p class="concept-card-desc">${escapeHtml(v.lead)}</p>
              <div class="concept-card-foot">
                <span>Aktywuj i zobacz na górze ↑</span>
                <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
              </div>
            </div>
          </article>
        `
        )
        .join("");
    }

    /* 3. Matryca A/B/C na dole strony */
    if (bottomLayoutOptions) {
      bottomLayoutOptions.innerHTML = DATA.layouts
        .map(
          (l) => `
          <button
            type="button"
            class="matrix-btn"
            role="radio"
            data-set-layout="${l.id}"
            aria-checked="${l.id === state.layout}"
          >
            <span class="matrix-btn-main">
              <strong>${escapeHtml(l.name)}</strong>
              <small>${escapeHtml(l.desc)}</small>
            </span>
            <i class="${escapeHtml(l.icon)}" aria-hidden="true"></i>
          </button>
        `
        )
        .join("");
    }

    if (bottomThemeOptions) {
      bottomThemeOptions.innerHTML = DATA.themes
        .map(
          (t) => `
          <button
            type="button"
            class="matrix-btn"
            role="radio"
            data-set-theme="${t.id}"
            aria-checked="${t.id === state.theme}"
          >
            <span class="matrix-btn-main">
              <strong>${escapeHtml(t.name)}</strong>
              <small>${escapeHtml(t.desc)}</small>
            </span>
            <span
              class="matrix-swatch"
              style="background: linear-gradient(135deg, ${t.bg} 50%, ${t.accent} 50%);"
              aria-hidden="true"
            ></span>
          </button>
        `
        )
        .join("");
    }

    if (bottomTransitionOptions) {
      bottomTransitionOptions.innerHTML = DATA.transitions
        .map(
          (tr) => `
          <button
            type="button"
            class="matrix-btn"
            role="radio"
            data-set-transition="${tr.id}"
            aria-checked="${tr.id === state.transition}"
          >
            <span class="matrix-btn-main">
              <strong>${escapeHtml(tr.name)}</strong>
              <small>${escapeHtml(tr.desc)}</small>
            </span>
            <i class="fa-solid fa-sliders" aria-hidden="true"></i>
          </button>
        `
        )
        .join("");
    }

    /* 4. Dolny dokowany pasek szybkiego wyboru (#bottomDock) */
    if (dockVariantBtns) {
      dockVariantBtns.innerHTML = DATA.contentVariants
        .map(
          (v) => `
          <button
            type="button"
            class="dock-btn"
            role="radio"
            data-set-variant="${v.id}"
            aria-checked="${v.id === state.variant}"
          >
            ${escapeHtml(v.shortLabel)}
          </button>
        `
        )
        .join("");
    }

    if (dockLayoutBtns) {
      dockLayoutBtns.innerHTML = DATA.layouts
        .map(
          (l) => `
          <button
            type="button"
            class="dock-btn"
            role="radio"
            data-set-layout="${l.id}"
            aria-checked="${l.id === state.layout}"
          >
            ${escapeHtml(l.name)}
          </button>
        `
        )
        .join("");
    }

    /* 5. Szuflada mobilna */
    if (drawerVariantBtns) {
      drawerVariantBtns.innerHTML = DATA.contentVariants
        .map(
          (v) => `
          <button
            type="button"
            class="sharp-choice-btn"
            role="radio"
            data-set-variant="${v.id}"
            aria-checked="${v.id === state.variant}"
          >
            ${escapeHtml(v.shortLabel)}
          </button>
        `
        )
        .join("");
    }

    if (drawerLayoutBtns) {
      drawerLayoutBtns.innerHTML = DATA.layouts
        .map(
          (l) => `
          <button
            type="button"
            class="sharp-choice-btn"
            role="radio"
            data-set-layout="${l.id}"
            aria-checked="${l.id === state.layout}"
          >
            ${escapeHtml(l.name.split(" ")[0])}
          </button>
        `
        )
        .join("");
    }

    if (drawerThemeBtns) {
      drawerThemeBtns.innerHTML = DATA.themes
        .map(
          (t) => `
          <button
            type="button"
            class="nav-swatch-btn"
            style="width:100%;height:32px;background: linear-gradient(135deg, ${t.bg} 50%, ${t.accent} 50%);"
            role="radio"
            data-set-theme="${t.id}"
            aria-checked="${t.id === state.theme}"
            aria-label="${escapeHtml(t.name)}"
          ></button>
        `
        )
        .join("");
    }
  }

  function syncActiveControls() {
    document.querySelectorAll("[data-set-theme]").forEach((el) => {
      el.setAttribute("aria-checked", String(el.dataset.setTheme === state.theme));
    });
    document.querySelectorAll("[data-set-layout]").forEach((el) => {
      el.setAttribute("aria-checked", String(el.dataset.setLayout === state.layout));
    });
    document.querySelectorAll("[data-set-transition]").forEach((el) => {
      el.setAttribute("aria-checked", String(el.dataset.setTransition === state.transition));
    });
    document.querySelectorAll("[data-set-variant]").forEach((el) => {
      const active = el.dataset.setVariant === state.variant;
      el.setAttribute("aria-checked", String(active));
    });
    DATA.contentVariants.forEach((v, idx) => {
      const tag = document.querySelector(`[data-concept-tag="${v.id}"]`);
      if (tag) {
        tag.textContent = v.id === state.variant ? "AKTYWNA KONCEPCJA" : `WARIANT 0${idx + 1}`;
      }
    });
  }

  function applyContentVariant(variantId, { animate = true, scrollHero = false } = {}) {
    const v = DATA.contentVariants.find((item) => item.id === variantId) || DATA.contentVariants[0];
    state.variant = v.id;
    safeSet(KEYS.variant, v.id);
    syncActiveControls();

    const heroEl = document.getElementById("hero");
    const updateDom = () => {
      const setTxt = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };

      setTxt("heroBadgeText", v.badge);
      setTxt("heroTitleMain", v.titleMain);
      setTxt("heroTitleItalic", v.titleItalic);
      setTxt("heroLead", v.lead);
      setTxt("heroQuote", v.quote);
      setTxt("heroPrimaryCta", v.primaryCta);
      setTxt("heroSecondaryCta", v.secondaryCta);
      setTxt("heroMainCaption", v.heroMainCaption);
      setTxt("heroDetailCaption", v.heroDetailCaption);
      setTxt("aboutHeading", v.aboutHeading);

      const mainImg = document.getElementById("heroMainImg");
      const detImg = document.getElementById("heroDetailImg");
      const thirdImg = document.getElementById("heroThirdImg");
      const aboutImg = document.getElementById("aboutImg");

      if (mainImg) {
        mainImg.src = v.heroMainPhoto;
        mainImg.alt = v.heroMainAlt;
      }
      if (detImg) {
        detImg.src = v.heroDetailPhoto;
        detImg.alt = v.heroDetailAlt;
      }
      if (thirdImg) {
        thirdImg.src = v.heroThirdPhoto;
        thirdImg.alt = v.heroThirdAlt;
      }
      if (aboutImg) {
        aboutImg.src = v.heroThirdPhoto;
        aboutImg.alt = v.heroThirdAlt;
      }

      const prose = document.getElementById("aboutParagraphs");
      if (prose && Array.isArray(v.aboutParagraphs)) {
        prose.innerHTML = v.aboutParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
      }

      const hl = document.getElementById("aboutHighlights");
      if (hl && Array.isArray(v.aboutHighlights)) {
        hl.innerHTML = v.aboutHighlights
          .map(
            (h, idx) => `
            <div class="highlight-row">
              <span class="mono-num">0${idx + 1}</span>
              <span>${escapeHtml(h)}</span>
            </div>
          `
          )
          .join("");
      }
    };

    if (animate && heroEl) {
      clearTimeout(heroSwapTimer);
      heroEl.classList.add("hero-swapping");
      heroSwapTimer = setTimeout(() => {
        updateDom();
        requestAnimationFrame(() => heroEl.classList.remove("hero-swapping"));
      }, 130);
    } else {
      updateDom();
    }

    if (scrollHero) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (animate && typeof window.showSpaceToast === "function") {
      window.showSpaceToast({
        title: `Koncepcja: ${v.shortLabel}`,
        description: "Zaktualizowano narrację i kadry otwierające stronę.",
      });
    }
  }

  function applyTheme(id, { userInitiated = false } = {}) {
    if (!VALID.theme.includes(id)) return;
    state.theme = id;

    if (userInitiated) {
      root.classList.add("theme-transitioning");
      clearTimeout(transTimer);
      transTimer = setTimeout(() => root.classList.remove("theme-transitioning"), 260);
    }

    root.setAttribute("data-theme", id);
    safeSet(KEYS.theme, id);
    syncActiveControls();

    if (userInitiated && typeof window.showSpaceToast === "function") {
      const found = DATA.themes.find((t) => t.id === id);
      if (found) {
        window.showSpaceToast({
          title: `Paleta: ${found.name}`,
          description: found.desc,
        });
      }
    }
  }

  function applyLayout(id, { userInitiated = false } = {}) {
    if (!VALID.layout.includes(id)) return;
    state.layout = id;
    root.setAttribute("data-layout", id);
    safeSet(KEYS.layout, id);
    syncActiveControls();
    window.dispatchEvent(new CustomEvent("am:layoutchange", { detail: { layout: id } }));

    if (userInitiated && typeof window.showSpaceToast === "function") {
      const found = DATA.layouts.find((l) => l.id === id);
      if (found) {
        window.showSpaceToast({
          title: `Układ: ${found.name}`,
          description: found.desc,
        });
      }
    }
  }

  function applyTransition(id, { userInitiated = false } = {}) {
    if (!VALID.transition.includes(id)) return;
    state.transition = id;
    root.setAttribute("data-transition", id);
    safeSet(KEYS.transition, id);
    syncActiveControls();

    if (userInitiated && typeof window.showSpaceToast === "function") {
      const found = DATA.transitions.find((t) => t.id === id);
      if (found) {
        window.showSpaceToast({
          title: `Przejścia: ${found.name}`,
          description: found.desc,
        });
      }
    }
  }

  /* Obsługa zwijania/rozwijania dolnego paska (#bottomDock) */
  function initBottomDock() {
    const dock = document.getElementById("bottomDock");
    const minBtn = document.getElementById("dockMinimizeBtn");
    const reopenBtn = document.getElementById("dockReopenBtn");
    if (!dock || !minBtn || !reopenBtn) return;

    const setHidden = (hidden) => {
      dock.hidden = hidden;
      reopenBtn.hidden = !hidden;
      document.body.classList.toggle("dock-active", !hidden);
      safeSet(KEYS.dockHidden, hidden ? "1" : "0");
    };

    try {
      if (localStorage.getItem(KEYS.dockHidden) === "1") {
        setHidden(true);
      }
    } catch (_) {}

    minBtn.addEventListener("click", () => setHidden(true));
    reopenBtn.addEventListener("click", () => setHidden(false));
  }

  renderControls();
  applyTheme(state.theme, { userInitiated: false });
  applyLayout(state.layout, { userInitiated: false });
  applyTransition(state.transition, { userInitiated: false });
  applyContentVariant(state.variant, { animate: false });
  initBottomDock();

  document.addEventListener("click", (e) => {
    const tBtn = e.target.closest("[data-set-theme]");
    if (tBtn) {
      applyTheme(tBtn.dataset.setTheme, { userInitiated: true });
      return;
    }
    const lBtn = e.target.closest("[data-set-layout]");
    if (lBtn) {
      applyLayout(lBtn.dataset.setLayout, { userInitiated: true });
      return;
    }
    const trBtn = e.target.closest("[data-set-transition]");
    if (trBtn) {
      applyTransition(trBtn.dataset.setTransition, { userInitiated: true });
      return;
    }
    const vBtn = e.target.closest("[data-set-variant]");
    if (vBtn) {
      const shouldScroll = vBtn.dataset.scrollHero === "true";
      applyContentVariant(vBtn.dataset.setVariant, { animate: true, scrollHero: shouldScroll });
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const vCard = e.target.closest(".concept-card[data-set-variant]");
    if (vCard) {
      e.preventDefault();
      applyContentVariant(vCard.dataset.setVariant, { animate: true, scrollHero: true });
    }
  });

  window.AM_STUDIO = {
    applyTheme,
    applyLayout,
    applyTransition,
    applyContentVariant,
  };
})();
