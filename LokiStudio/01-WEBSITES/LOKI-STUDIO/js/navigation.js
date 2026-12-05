/* ==========================================================================
   LOKI STUDIO — Navigation, Sticky Header, Mobile Drawer & Back-to-Top
   ========================================================================== */
(function () {
  "use strict";

  const NS = (window.LokiStudio = window.LokiStudio || {});

  function initNavigation() {
    const header = document.querySelector(".site-header");
    const toggle = document.getElementById("nav-toggle");
    const drawer = document.getElementById("mobile-drawer");
    const drawerClose = document.getElementById("drawer-close");
    const backTop = document.getElementById("back-to-top");
    let lastFocused = null;

    // 1. Sticky scroll state & Back-to-Top visibility
    function onScroll() {
      const y = window.scrollY || window.pageYOffset || 0;
      if (header) {
        header.classList.toggle("is-scrolled", y > 48);
      }
      if (backTop) {
        backTop.classList.toggle("is-visible", y > 460);
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (backTop) {
      backTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // 2. Desktop dropdown keyboard & touch support
    const dropdownItems = document.querySelectorAll(".nav-item--has-dropdown");
    dropdownItems.forEach((item) => {
      const trigger = item.querySelector(".nav-link");
      if (!trigger) return;
      trigger.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          item.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
          const first = item.querySelector(".nav-dropdown a");
          if (first) first.focus();
        } else if (e.key === "Escape") {
          item.classList.remove("is-open");
          trigger.setAttribute("aria-expanded", "false");
          trigger.focus();
        }
      });
      item.addEventListener("mouseleave", () => {
        item.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (e) => {
      dropdownItems.forEach((item) => {
        if (!item.contains(e.target)) {
          item.classList.remove("is-open");
          const t = item.querySelector(".nav-link");
          if (t) t.setAttribute("aria-expanded", "false");
        }
      });
    });

    // 3. Mobile Fullscreen Drawer
    function openDrawer() {
      if (!drawer || !toggle) return;
      lastFocused = document.activeElement;
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Zamknij menu nawigacji");
      document.body.classList.add("nav-open");
      const firstLink = drawer.querySelector("a, button");
      if (firstLink) firstLink.focus();
    }

    function closeDrawer() {
      if (!drawer || !toggle || !drawer.classList.contains("is-open")) return;
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Otwórz menu nawigacji");
      document.body.classList.remove("nav-open");
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    if (toggle && drawer) {
      toggle.addEventListener("click", () => {
        if (drawer.classList.contains("is-open")) closeDrawer();
        else openDrawer();
      });

      if (drawerClose) {
        drawerClose.addEventListener("click", closeDrawer);
      }

      drawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => closeDrawer());
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && drawer.classList.contains("is-open")) {
          closeDrawer();
        }
        // Simple focus trap inside drawer
        if (e.key === "Tab" && drawer.classList.contains("is-open")) {
          const focusables = drawer.querySelectorAll(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          );
          if (!focusables.length) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth > 1024 && drawer.classList.contains("is-open")) {
          closeDrawer();
        }
      });
    }

    // 4. Subtle fade transition between internal HTML subpages
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced) {
      document.addEventListener("click", (e) => {
        const a = e.target.closest("a[href]");
        if (!a) return;
        const href = a.getAttribute("href");
        if (
          !href ||
          href.startsWith("#") ||
          href.startsWith("mailto:") ||
          href.startsWith("tel:") ||
          a.target === "_blank" ||
          a.hasAttribute("download") ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          e.button !== 0
        ) {
          return;
        }
        try {
          const dest = new URL(a.href, window.location.href);
          if (dest.origin !== window.location.origin) return;
          if (dest.pathname === window.location.pathname && dest.search === window.location.search) {
            return;
          }
          e.preventDefault();
          document.body.classList.add("page-leaving");
          window.setTimeout(() => {
            window.location.href = dest.href;
          }, 180);
        } catch {
          // Allow native navigation
        }
      });
      window.addEventListener("pageshow", () => {
        document.body.classList.remove("page-leaving");
      });
    }

    NS.closeDrawer = closeDrawer;
  }

  NS.initNavigation = initNavigation;
})();
