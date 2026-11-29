/* ==========================================================================
   ANNA MIKULEWICZ — STUDIO KONCEPCJI I EKSPOZYCJI (www07/js/studio-switcher.js)
   - Wybór koncepcji treści i trybu ekspozycji zdjęć na dole (#koncepcja + #bottomDock)
   - Synchronizacja ze scenami fotograficznymi Hero (window.AM_HERO_CINEMA)
   - Trwały zapis w localStorage (am-w07-*)
   ========================================================================== */

"use strict";

(function () {
  const DATA = window.AM_SPACE_DATA;
  if (!DATA) return;

  const KEYS = {
    theme: "am-w07-theme",
    layout: "am-w07-layout",
    transition: "am-w07-transition",
    variant: "am-w07-variant",
    dockHidden: "am-w07-dock-hidden",
  };

  const VALID = {
    theme: DATA.themes.map((t) => t.id),
    layout: DATA.layouts.map((l) => l.id),
    transition: DATA.transitions.map((t) => t.id),
    variant: DATA.contentVariants.map((v) => v.id),
  };

  const VARIANT_TO_SCENE = {
    psychologia: 0,
    natura: 1,
    cialo: 2,
  };

  const root = document.documentElement;
  let transTimer = null;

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
    theme: safeGet(KEYS.theme, VALID.theme, "gallery-dark"),
    layout: safeGet(KEYS.layout, VALID.layout, "cinema"),
    transition: safeGet(KEYS.transition, VALID.transition, "cinema-fade"),
    variant: safeGet(KEYS.variant, VALID.variant, "psychologia"),
  };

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

    if (navSwatches) {
      navSwatches.innerHTML = DATA.themes
        .map(
          (t) => `
          <button
            type="button"
            class="swatch-dot"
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
                ${v.id === state.variant ? "Aktywna koncepcja" : `Koncepcja 0${idx + 1}`}
              </span>
            </div>
            <div class="concept-card-body">
              <span class="eyebrow">${escapeHtml(v.badge)}</span>
              <h3 class="concept-card-title">${escapeHtml(v.shortLabel)}</h3>
              <p class="concept-card-desc">${escapeHtml(v.lead)}</p>
              <div class="concept-card-foot">
                <span>Aktywuj i zobacz ekspozycję ↑</span>
                <i class="fa-solid fa-arrow-up" aria-hidden="true"></i>
              </div>
            </div>
          </article>
        `
        )
        .join("");
    }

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
            <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>
          </button>
        `
        )
        .join("");
    }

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
            ${escapeHtml(l.name.split(" ")[0])}
          </button>
        `
        )
        .join("");
    }

    if (drawerVariantBtns) {
      drawerVariantBtns.innerHTML = DATA.contentVariants
        .map(
          (v) => `
          <button
            type="button"
            class="studio-mini-btn"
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
            class="studio-mini-btn"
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
            class="swatch-dot"
            style="width:100%;height:30px;background: linear-gradient(135deg, ${t.bg} 50%, ${t.accent} 50%);"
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
      el.setAttribute("aria-checked", String(el.dataset.setVariant === state.variant));
    });
    DATA.contentVariants.forEach((v, idx) => {
      const tag = document.querySelector(`[data-concept-tag="${v.id}"]`);
      if (tag) {
        tag.textContent = v.id === state.variant ? "Aktywna koncepcja" : `Koncepcja 0${idx + 1}`;
      }
    });
  }

  function applyContentVariant(variantId, { animate = true, scrollHero = false } = {}) {
    const v = DATA.contentVariants.find((item) => item.id === variantId) || DATA.contentVariants[0];
    state.variant = v.id;
    safeSet(KEYS.variant, v.id);
    syncActiveControls();

    const quoteEl = document.getElementById("heroQuote");
    const aboutHeading = document.getElementById("aboutHeading");
    const aboutImg = document.getElementById("aboutImg");
    const aboutSecondImg = document.getElementById("aboutSecondImg");
    const prose = document.getElementById("aboutParagraphs");
    const hl = document.getElementById("aboutHighlights");

    if (quoteEl) quoteEl.textContent = v.quote;
    if (aboutHeading) aboutHeading.textContent = v.aboutHeading;
    if (aboutImg) {
      aboutImg.src = v.heroThirdPhoto;
      aboutImg.alt = v.heroThirdAlt;
    }
    if (aboutSecondImg) {
      aboutSecondImg.src = v.heroDetailPhoto;
      aboutSecondImg.alt = v.heroDetailAlt;
    }
    if (prose && Array.isArray(v.aboutParagraphs)) {
      prose.innerHTML = v.aboutParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
    }
    if (hl && Array.isArray(v.aboutHighlights)) {
      hl.innerHTML = v.aboutHighlights
        .map((h) => `<li><i class="fa-solid fa-check" aria-hidden="true"></i><span>${escapeHtml(h)}</span></li>`)
        .join("");
    }

    if (window.AM_HERO_CINEMA && typeof window.AM_HERO_CINEMA.setScene === "function") {
      const sceneIdx = VARIANT_TO_SCENE[v.id] ?? 0;
      window.AM_HERO_CINEMA.setScene(sceneIdx, { userInitiated: animate });
    }

    if (scrollHero) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (animate && typeof window.showSpaceToast === "function") {
      window.showSpaceToast({
        title: `Koncepcja: ${v.shortLabel}`,
        description: "Zaktualizowano scenę główną oraz sekcję O podejściu.",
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
      if (found) window.showSpaceToast({ title: `Paleta: ${found.name}`, description: found.desc });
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
      if (found) window.showSpaceToast({ title: `Ekspozycja: ${found.name}`, description: found.desc });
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
      if (found) window.showSpaceToast({ title: `Przejścia: ${found.name}`, description: found.desc });
    }
  }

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
      if (localStorage.getItem(KEYS.dockHidden) === "1") setHidden(true);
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
      applyContentVariant(vBtn.dataset.setVariant, {
        animate: true,
        scrollHero: vBtn.dataset.scrollHero === "true",
      });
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
    getVariant: () => state.variant,
  };
})();
