/**
 * Nakładka Sticky Header: nawigacja z konfiguracji, stan przewijania,
 * scrollspy (aktywna sekcja), menu mobilne (ESC / klik w link / blokada scrolla),
 * przycisk „do góry”.
 */

import { el, qs, qsa, lockScroll, rafThrottle, clear } from "../utils/dom.js";
import { sectionsEnabled } from "../utils/config.js";

export function initHeader(config) {
  const header = qs("#siteHeader");
  const navList = qs("#navList");
  const mobileList = qs("#mobileNavList");
  const mobileMenu = qs("#mobileMenu");
  const toggle = qs("#menuToggle");
  const toTop = qs("#toTop");

  const items = config.nav.filter((item) => sectionsEnabled(config)[item.id] !== false);

  /* Nawigacja desktop + mobile */
  if (navList) {
    clear(navList);
    items.forEach((item, index) => {
      navList.append(
        el("li", {}, [
          el("a", {
            class: `site-nav__link${index === 0 ? " is-active" : ""}`,
            href: `#${item.id}`,
            "data-nav-link": item.id,
            ...(index === 0 ? { "aria-current": "true" } : {}),
            text: item.label,
          }),
        ])
      );
    });
  }

  if (mobileList) {
    clear(mobileList);
    items.forEach((item, index) => {
      const link = el("a", {
        class: `mobile-menu__link${index === 0 ? " is-active" : ""}`,
        href: `#${item.id}`,
        "data-nav-link": item.id,
      });
      link.append(
        document.createTextNode(item.label),
        el("small", { "aria-hidden": "true", text: String(index + 1).padStart(2, "0") })
      );
      mobileList.append(el("li", {}, [link]));
    });
  }

  /* Stan przewijania */
  let lastState = "top";
  const onScroll = rafThrottle(() => {
    const y = window.scrollY || window.pageYOffset;
    const state = y > 24 ? "scrolled" : "top";
    if (state !== lastState) {
      lastState = state;
      header?.setAttribute("data-state", state);
    }
    toTop?.classList.toggle("is-visible", y > 640);
  });
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop?.addEventListener("click", () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });

  /* Scrollspy */
  const sections = items
    .map((item) => document.getElementById(item.id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const visible = new Map();
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        let bestId = null;
        let best = 0;
        for (const [id, ratio] of visible) {
          if (ratio > best) {
            best = ratio;
            bestId = id;
          }
        }
        // Gdy nic nie przecina (np. między sekcjami) — zostaw poprzedni stan
        if (!bestId) {
          const y = window.scrollY + (header?.offsetHeight ?? 0) + window.innerHeight * 0.35;
          let current = sections[0]?.id ?? null;
          for (const section of sections) if (section.offsetTop <= y) current = section.id;
          bestId = current;
        }
        setActive(bestId);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] }
    );
    sections.forEach((s) => spy.observe(s));
  }

  function setActive(id) {
    qsa("[data-nav-link]").forEach((link) => {
      const active = link.dataset.navLink === id;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  /* Menu mobilne */
  let menuOpen = false;

  function setMenu(open) {
    if (!mobileMenu || !toggle) return;
    menuOpen = open;
    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.setAttribute("aria-hidden", String(!open));
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Zamknij menu" : "Otwórz menu");
    lockScroll(open);
    if (open) {
      const first = mobileMenu.querySelector("a");
      first?.focus({ preventScroll: true });
    } else {
      toggle.focus({ preventScroll: true });
    }
  }

  toggle?.addEventListener("click", () => setMenu(!menuOpen));

  mobileMenu?.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuOpen) {
      event.preventDefault();
      setMenu(false);
    }
  });

  window.addEventListener("resize", rafThrottle(() => {
    if (menuOpen && window.innerWidth >= 1024) setMenu(false);
  }));

  // Zamknij menu przy zmianie widoczności karty (np. powrót z tła)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && menuOpen) setMenu(false);
  });

  return { setActive, closeMenu: () => menuOpen && setMenu(false) };
}
