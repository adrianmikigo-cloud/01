/* ==========================================================================
   ANNA MIKULEWICZ — PRZEŁĄCZNIK 5 MOTYWÓW (js/theme-switcher.js)
   Warianty: dark (domyślny), light, midnight, warm, electric
   Zapis wyboru w localStorage + aktualizacja meta theme-color + obsługa ARIA
   ========================================================================== */

"use strict";

(function () {
  const STORAGE_KEY = "am-portfolio-theme";
  const DEFAULT_THEME = "dark";

  const themes = (window.AM_DATA && window.AM_DATA.themes) || [];
  const themeMap = new Map(themes.map((t) => [t.id, t]));

  const switcher = document.getElementById("themeSwitcher");
  const trigger = document.getElementById("themeTrigger");
  const menu = document.getElementById("themeMenu");
  const optionsBox = document.getElementById("themeOptions");
  const activeLabel = document.getElementById("themeActiveLabel");
  const activeDot = document.getElementById("themeActiveDot");
  const drawerPills = document.getElementById("drawerThemePills");
  const metaTheme = document.getElementById("metaThemeColor");

  let closeTimer = null;
  let transTimer = null;

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && themeMap.has(saved)) return saved;
    } catch (_) {}
    return DEFAULT_THEME;
  }

  function renderThemeControls() {
    if (optionsBox) {
      optionsBox.innerHTML = themes
        .map(
          (t) => `
          <button
            type="button"
            class="theme-option"
            role="option"
            data-theme-id="${t.id}"
            aria-selected="false"
          >
            <span class="theme-option-swatch" style="background-color: ${t.swatchBg}">
              <span style="background-color: ${t.swatchAccent}"></span>
            </span>
            <span class="theme-option-text">
              <span class="theme-option-name">${t.name}</span>
              <span class="theme-option-desc">${t.desc}</span>
            </span>
            <i class="fa-solid fa-check theme-option-check" aria-hidden="true"></i>
          </button>
        `
        )
        .join("");
    }

    if (drawerPills) {
      drawerPills.innerHTML = themes
        .map(
          (t) => `
          <button
            type="button"
            class="drawer-theme-pill"
            data-theme-id="${t.id}"
            aria-pressed="false"
          >
            <i style="background-color: ${t.swatchAccent}; box-shadow: 0 0 0 2px ${t.swatchBg}"></i>
            <span>${t.name}</span>
          </button>
        `
        )
        .join("");
    }
  }

  function applyTheme(themeId, { persist = true, animate = false, notify = false } = {}) {
    const selected = themeMap.get(themeId) || themeMap.get(DEFAULT_THEME);
    if (!selected) return;

    if (animate) {
      clearTimeout(transTimer);
      document.documentElement.classList.add("theme-transitioning");
      transTimer = setTimeout(() => {
        document.documentElement.classList.remove("theme-transitioning");
      }, 250);
    }

    document.documentElement.setAttribute("data-theme", selected.id);

    if (metaTheme) {
      metaTheme.setAttribute("content", selected.swatchBg);
    }

    if (activeLabel) {
      activeLabel.textContent = selected.name;
    }
    if (activeDot) {
      activeDot.style.backgroundColor = selected.swatchAccent;
    }

    if (optionsBox) {
      optionsBox.querySelectorAll(".theme-option").forEach((btn) => {
        btn.setAttribute("aria-selected", String(btn.dataset.themeId === selected.id));
      });
    }

    if (drawerPills) {
      drawerPills.querySelectorAll(".drawer-theme-pill").forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.themeId === selected.id));
      });
    }

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, selected.id);
      } catch (_) {}
    }

    if (notify && typeof window.showPortfolioToast === "function") {
      window.showPortfolioToast({
        title: `Motyw: ${selected.name}`,
        description: selected.desc,
      });
    }
  }

  function isMenuOpen() {
    return menu && !menu.hidden && menu.classList.contains("open");
  }

  function openMenu() {
    if (!menu || !trigger) return;
    clearTimeout(closeTimer);
    menu.hidden = false;
    void menu.offsetWidth;
    menu.classList.add("open");
    trigger.setAttribute("aria-expanded", "true");
  }

  function closeMenu({ instant = false } = {}) {
    if (!menu || !trigger || menu.hidden) return;
    trigger.setAttribute("aria-expanded", "false");
    menu.classList.remove("open");

    clearTimeout(closeTimer);
    if (instant) {
      menu.hidden = true;
    } else {
      closeTimer = setTimeout(() => {
        menu.hidden = true;
      }, 170);
    }
  }

  renderThemeControls();
  applyTheme(getSavedTheme(), { persist: false, animate: false, notify: false });

  if (trigger) {
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isMenuOpen()) closeMenu();
      else openMenu();
    });
  }

  if (optionsBox) {
    optionsBox.addEventListener("click", (e) => {
      const btn = e.target.closest(".theme-option");
      if (!btn) return;
      applyTheme(btn.dataset.themeId, { persist: true, animate: true, notify: true });
      closeMenu();
    });
  }

  if (drawerPills) {
    drawerPills.addEventListener("click", (e) => {
      const btn = e.target.closest(".drawer-theme-pill");
      if (!btn) return;
      applyTheme(btn.dataset.themeId, { persist: true, animate: true, notify: true });
    });
  }

  document.addEventListener("click", (e) => {
    if (isMenuOpen() && switcher && !switcher.contains(e.target)) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!isMenuOpen()) return;
    if (e.key === "Escape") {
      /* 0ms na akcji klawiatury (Emil Kowalski rule) */
      closeMenu({ instant: true });
      trigger.focus();
      return;
    }

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const items = [...optionsBox.querySelectorAll(".theme-option")];
      if (!items.length) return;
      const currentIdx = items.indexOf(document.activeElement);
      const step = e.key === "ArrowDown" ? 1 : -1;
      const nextIdx =
        currentIdx === -1
          ? 0
          : (currentIdx + step + items.length) % items.length;
      items[nextIdx].focus();
    }
  });

  window.AM_THEME = { applyTheme, getSavedTheme };
})();
