/* ==========================================================================
   ANNA MIKULEWICZ — STUDIO PERSONALIZACJI (www05/js/studio-switcher.js)
   Obsługuje na żywo:
   - 5 palet kolorystycznych (sage, forest, magnolia, baltic, terracotta)
   - 3 układy strony (editorial, bento, harmony)
   - 3 style przejść fotografii (curtain, soft-zoom, arch-morph)
   - 3 warianty narracji i kadrów w Hero + sekcji O przestrzeni
   ========================================================================== */

"use strict";

(function () {
  const DATA = window.AM_SPACE_DATA;
  if (!DATA) return;

  const KEYS = {
    theme: "am-w05-theme",
    layout: "am-w05-layout",
    transition: "am-w05-transition",
    variant: "am-w05-variant",
  };

  const themeMap = new Map(DATA.themes.map((t) => [t.id, t]));
  const layoutMap = new Map(DATA.layouts.map((l) => [l.id, l]));
  const transMap = new Map(DATA.transitions.map((t) => [t.id, t]));
  const variantMap = new Map(DATA.contentVariants.map((v) => [v.id, v]));

  const studioWrap = document.getElementById("studioWrap");
  const studioTrigger = document.getElementById("studioTrigger");
  const studioMenu = document.getElementById("studioMenu");
  const studioActiveDot = document.getElementById("studioActiveDot");
  const studioActiveSummary = document.getElementById("studioActiveSummary");
  const metaTheme = document.getElementById("metaThemeColor");

  const studioThemes = document.getElementById("studioThemes");
  const studioLayouts = document.getElementById("studioLayouts");
  const studioTransitions = document.getElementById("studioTransitions");
  const drawerThemes = document.getElementById("drawerThemes");
  const drawerLayouts = document.getElementById("drawerLayouts");
  const heroVariantBar = document.getElementById("heroVariantBar");
  const heroLayoutQuickBar = document.getElementById("heroLayoutQuickBar");
  const galleryTransitionBar = document.getElementById("galleryTransitionBar");

  let closeTimer = null;
  let themeTransTimer = null;
  let layoutTimer = null;
  let variantTimer = null;

  const state = {
    theme: readSaved(KEYS.theme, themeMap, "sage"),
    layout: readSaved(KEYS.layout, layoutMap, "editorial"),
    transition: readSaved(KEYS.transition, transMap, "curtain"),
    variant: readSaved(KEYS.variant, variantMap, "psychologia"),
  };

  function readSaved(key, map, fallback) {
    try {
      const val = localStorage.getItem(key);
      if (val && map.has(val)) return val;
    } catch (_) {}
    return fallback;
  }

  function save(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderControls() {
    if (studioThemes) {
      studioThemes.innerHTML = DATA.themes
        .map(
          (t) => `
          <button type="button" class="studio-theme-btn" data-set-theme="${t.id}" aria-pressed="false">
            <span class="swatch-pair" style="background-color: ${t.bg}">
              <i style="background-color: ${t.accent}"></i>
            </span>
            <span class="studio-opt-copy">
              <span class="studio-opt-name">${escapeHtml(t.name)}</span>
              <span class="studio-opt-desc">${escapeHtml(t.desc)}</span>
            </span>
            <i class="fa-solid fa-check studio-check" aria-hidden="true"></i>
          </button>
        `
        )
        .join("");
    }

    if (studioLayouts) {
      studioLayouts.innerHTML = DATA.layouts
        .map(
          (l) => `
          <button type="button" class="studio-mode-pill" data-set-layout="${l.id}" aria-pressed="false" title="${escapeHtml(l.desc)}">
            ${escapeHtml(l.name)}
          </button>
        `
        )
        .join("");
    }

    if (studioTransitions) {
      studioTransitions.innerHTML = DATA.transitions
        .map(
          (tr) => `
          <button type="button" class="studio-mode-pill" data-set-transition="${tr.id}" aria-pressed="false" title="${escapeHtml(tr.desc)}">
            ${escapeHtml(tr.name.split(" ")[0])}
          </button>
        `
        )
        .join("");
    }

    if (drawerThemes) {
      drawerThemes.innerHTML = DATA.themes
        .map(
          (t) => `
          <button type="button" class="drawer-chip" data-set-theme="${t.id}" aria-pressed="false">
            <i class="swatch-dot" style="background-color: ${t.accent}"></i>
            <span>${escapeHtml(t.name)}</span>
          </button>
        `
        )
        .join("");
    }

    if (drawerLayouts) {
      drawerLayouts.innerHTML = DATA.layouts
        .map(
          (l) => `
          <button type="button" class="drawer-chip" data-set-layout="${l.id}" aria-pressed="false">
            <span>${escapeHtml(l.name)}</span>
          </button>
        `
        )
        .join("");
    }

    if (heroVariantBar) {
      heroVariantBar.innerHTML = DATA.contentVariants
        .map(
          (v) => `
          <button type="button" class="choice-pill" role="tab" data-set-variant="${v.id}" aria-selected="false">
            ${escapeHtml(v.shortLabel)}
          </button>
        `
        )
        .join("");
    }

    if (heroLayoutQuickBar) {
      heroLayoutQuickBar.innerHTML = DATA.layouts
        .map(
          (l) => `
          <button type="button" class="choice-pill" data-set-layout="${l.id}" aria-pressed="false">
            ${escapeHtml(l.name)}
          </button>
        `
        )
        .join("");
    }

    if (galleryTransitionBar) {
      galleryTransitionBar.innerHTML = DATA.transitions
        .map(
          (tr) => `
          <button type="button" class="choice-pill" data-set-transition="${tr.id}" aria-pressed="false">
            ${escapeHtml(tr.name)}
          </button>
        `
        )
        .join("");
    }
  }

  function updateSummaryLabel() {
    const t = themeMap.get(state.theme);
    const l = layoutMap.get(state.layout);
    if (studioActiveSummary && t && l) {
      const shortTheme = t.name.split(" ")[0];
      studioActiveSummary.textContent = `${shortTheme} · ${l.name}`;
    }
    if (studioActiveDot && t) {
      studioActiveDot.style.backgroundColor = t.accent;
    }
  }

  function applyTheme(id, { animate = false, notify = false, persist = true } = {}) {
    const t = themeMap.get(id) || themeMap.get("sage");
    if (!t) return;
    state.theme = t.id;

    if (animate) {
      clearTimeout(themeTransTimer);
      document.documentElement.classList.add("theme-transitioning");
      themeTransTimer = setTimeout(() => {
        document.documentElement.classList.remove("theme-transitioning");
      }, 260);
    }

    document.documentElement.setAttribute("data-theme", t.id);
    if (metaTheme) metaTheme.setAttribute("content", t.bg);

    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.setTheme === t.id));
    });

    updateSummaryLabel();
    if (persist) save(KEYS.theme, t.id);

    if (notify && typeof window.showSpaceToast === "function") {
      window.showSpaceToast({
        title: `Kolorystyka: ${t.name}`,
        description: t.desc,
      });
    }
  }

  function applyLayout(id, { animate = false, notify = false, persist = true } = {}) {
    const l = layoutMap.get(id) || layoutMap.get("editorial");
    if (!l) return;
    state.layout = l.id;

    const commit = () => {
      document.documentElement.setAttribute("data-layout", l.id);
      document.querySelectorAll("[data-set-layout]").forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.setLayout === l.id));
      });
      updateSummaryLabel();
      window.dispatchEvent(new CustomEvent("am:layoutchange", { detail: l.id }));
    };

    if (animate) {
      clearTimeout(layoutTimer);
      document.body.classList.add("layout-switching");
      layoutTimer = setTimeout(() => {
        commit();
        requestAnimationFrame(() => document.body.classList.remove("layout-switching"));
      }, 110);
    } else {
      commit();
    }

    if (persist) save(KEYS.layout, l.id);
    if (notify && typeof window.showSpaceToast === "function") {
      window.showSpaceToast({
        title: `Układ: ${l.name}`,
        description: l.desc,
      });
    }
  }

  function applyTransition(id, { notify = false, persist = true } = {}) {
    const tr = transMap.get(id) || transMap.get("curtain");
    if (!tr) return;
    state.transition = tr.id;

    document.documentElement.setAttribute("data-transition", tr.id);
    document.querySelectorAll("[data-set-transition]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.setTransition === tr.id));
    });

    if (persist) save(KEYS.transition, tr.id);
    if (notify && typeof window.showSpaceToast === "function") {
      window.showSpaceToast({
        title: `Przejścia zdjęć: ${tr.name}`,
        description: tr.desc,
      });
    }
  }

  function applyVariant(id, { animate = false, notify = false, persist = true } = {}) {
    const v = variantMap.get(id) || variantMap.get("psychologia");
    if (!v) return;
    state.variant = v.id;

    document.querySelectorAll("[data-set-variant]").forEach((btn) => {
      btn.setAttribute("aria-selected", String(btn.dataset.setVariant === v.id));
    });

    const updateDom = () => {
      const setTxt = (elId, txt) => {
        const el = document.getElementById(elId);
        if (el) el.textContent = txt;
      };

      setTxt("heroBadge", v.badge);
      setTxt("heroTitleMain", v.titleMain);
      setTxt("heroTitleItalic", v.titleItalic);
      setTxt("heroLead", v.lead);
      setTxt("heroQuote", v.quote);
      setTxt("heroMainCaption", v.heroMainCaption);
      setTxt("heroDetailCaption", v.heroDetailCaption);
      setTxt("aboutVariantHeading", v.aboutHeading);

      const pCta = document.querySelector("#heroPrimaryCta span");
      if (pCta) pCta.textContent = v.primaryCta;

      const sCta = document.querySelector("#heroSecondaryCta span");
      if (sCta) sCta.textContent = v.secondaryCta;

      const mainImg = document.getElementById("heroMainImg");
      if (mainImg) {
        mainImg.src = v.heroMainPhoto;
        mainImg.alt = v.heroMainAlt;
      }

      const detImg = document.getElementById("heroDetailImg");
      if (detImg) {
        detImg.src = v.heroDetailPhoto;
        detImg.alt = v.heroDetailAlt;
      }

      const thirdImg = document.getElementById("heroThirdImg");
      if (thirdImg) {
        thirdImg.src = v.heroThirdPhoto;
        thirdImg.alt = v.heroThirdAlt;
      }

      const aboutProse = document.getElementById("aboutParagraphs");
      if (aboutProse) {
        aboutProse.innerHTML = v.aboutBody.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
      }

      const aboutList = document.getElementById("aboutHighlights");
      if (aboutList) {
        aboutList.innerHTML = v.aboutHighlights
          .map(
            (item) => `
            <li>
              <i class="fa-solid fa-check" aria-hidden="true"></i>
              <span>${escapeHtml(item)}</span>
            </li>
          `
          )
          .join("");
      }
    };

    if (animate) {
      clearTimeout(variantTimer);
      document.body.classList.add("variant-switching");
      variantTimer = setTimeout(() => {
        updateDom();
        requestAnimationFrame(() => document.body.classList.remove("variant-switching"));
      }, 120);
    } else {
      updateDom();
    }

    if (persist) save(KEYS.variant, v.id);
    if (notify && typeof window.showSpaceToast === "function") {
      window.showSpaceToast({
        title: `Wariant treści: ${v.shortLabel}`,
        description: "Zmieniono narrację oraz zestaw fotografii powitalnych.",
      });
    }
  }

  /* Obsługa otwierania/zamykania popovera Studio */
  function isStudioOpen() {
    return studioMenu && !studioMenu.hidden && studioMenu.classList.contains("open");
  }

  function openStudio() {
    if (!studioMenu || !studioTrigger) return;
    clearTimeout(closeTimer);
    studioMenu.hidden = false;
    void studioMenu.offsetWidth;
    studioMenu.classList.add("open");
    studioTrigger.setAttribute("aria-expanded", "true");
  }

  function closeStudio({ instant = false } = {}) {
    if (!studioMenu || !studioTrigger || studioMenu.hidden) return;
    studioTrigger.setAttribute("aria-expanded", "false");
    studioMenu.classList.remove("open");
    clearTimeout(closeTimer);
    if (instant) {
      studioMenu.hidden = true;
    } else {
      closeTimer = setTimeout(() => {
        studioMenu.hidden = true;
      }, 180);
    }
  }

  renderControls();
  applyTheme(state.theme, { persist: false });
  applyLayout(state.layout, { persist: false });
  applyTransition(state.transition, { persist: false });
  applyVariant(state.variant, { persist: false });

  if (studioTrigger) {
    studioTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isStudioOpen()) closeStudio();
      else openStudio();
    });
  }

  document.addEventListener("click", (e) => {
    const themeBtn = e.target.closest("[data-set-theme]");
    if (themeBtn) {
      applyTheme(themeBtn.dataset.setTheme, { animate: true, notify: true });
      return;
    }

    const layoutBtn = e.target.closest("[data-set-layout]");
    if (layoutBtn) {
      applyLayout(layoutBtn.dataset.setLayout, { animate: true, notify: true });
      return;
    }

    const transBtn = e.target.closest("[data-set-transition]");
    if (transBtn) {
      applyTransition(transBtn.dataset.setTransition, { notify: true });
      return;
    }

    const varBtn = e.target.closest("[data-set-variant]");
    if (varBtn) {
      applyVariant(varBtn.dataset.setVariant, { animate: true, notify: true });
      return;
    }

    if (isStudioOpen() && studioWrap && !studioWrap.contains(e.target)) {
      closeStudio();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isStudioOpen()) {
      closeStudio({ instant: true });
      studioTrigger.focus();
    }
  });

  window.AM_STUDIO = { applyTheme, applyLayout, applyTransition, applyVariant };
})();
