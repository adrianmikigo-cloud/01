/* ==========================================================================
   ANNA MIKULEWICZ — MODUŁ ANIMACJI I CHOREOGRAFII (js/animations.js)
   Zasady Emil Kowalski Skills (animate + choreograph + animation-performance):
   - Wyłącznie transform / opacity / clip-path na kompozytorze GPU
   - Niejednorodny stagger (fala z malejącym krokiem, nigdy mechaniczny metronom)
   - Pełne poszanowanie prefers-reduced-motion oraz pointer: fine
   ========================================================================== */

"use strict";

(function () {
  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const hasFinePointer = () =>
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function rubberband(overshoot, dimension, constant = 0.55) {
    return (
      (overshoot * dimension * constant) /
      (dimension + constant * Math.abs(overshoot))
    );
  }

  /* 1. Split-word nagłówków sekcji (bez ucinania polskich znaków diakrytycznych) */
  function prepareSplitHeadings() {
    if (prefersReducedMotion()) return;

    document.querySelectorAll("[data-split-reveal]").forEach((heading) => {
      if (heading.dataset.splitReady === "true") return;
      heading.dataset.splitReady = "true";

      let wordIndex = 0;
      const nodes = [...heading.childNodes];
      heading.innerHTML = "";

      nodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const parts = node.textContent.split(/(\s+)/);
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              heading.appendChild(document.createTextNode(" "));
            } else {
              const mask = document.createElement("span");
              mask.className = "split-mask";
              const word = document.createElement("span");
              word.className = "split-word";
              word.style.setProperty("--word-delay", `${Math.min(wordIndex * 32, 260)}ms`);
              word.textContent = part;
              mask.appendChild(word);
              heading.appendChild(mask);
              wordIndex++;
            }
          });
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const parts = node.textContent.split(/(\s+)/);
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              heading.appendChild(document.createTextNode(" "));
            } else {
              const mask = document.createElement("span");
              mask.className = "split-mask";
              const word = document.createElement(node.tagName.toLowerCase());
              word.className = `${node.className} split-word`.trim();
              word.style.setProperty("--word-delay", `${Math.min(wordIndex * 32, 260)}ms`);
              word.textContent = part;
              mask.appendChild(word);
              heading.appendChild(mask);
              wordIndex++;
            }
          });
        }
      });
    });
  }

  /* 2. Niejednorodny stagger dla grup (malejące odstępy = naturalna fala) */
  const NON_UNIFORM_STEPS = [0, 50, 95, 135, 170, 200, 225, 245];

  function applyNonUniformStagger(root = document) {
    root.querySelectorAll("[data-stagger]").forEach((group) => {
      [...group.children].forEach((child, idx) => {
        const delay = NON_UNIFORM_STEPS[Math.min(idx, NON_UNIFORM_STEPS.length - 1)];
        child.style.setProperty("--stagger-delay", `${delay}ms`);
      });
    });
  }

  /* 3. Liczniki statystyk (tabular-nums + cubic ease-out) */
  function animateCounter(el) {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || "";

    if (prefersReducedMotion()) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1100;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }

  /* 4. IntersectionObserver dla sekcji, pasków umiejętności i liczników */
  let revealObserver = null;

  function observeReveals(root = document) {
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const target = entry.target;
            target.classList.add("visible");

            if (target.id === "skillsGrid") {
              target.querySelectorAll(".skill-bar-fill").forEach((bar) => {
                const level = Number(bar.dataset.level || 0) / 100;
                bar.style.setProperty("--bar-scale", level.toFixed(2));
              });
            }

            if (target.id === "heroStats") {
              target.querySelectorAll(".stat-value[data-target]").forEach(animateCounter);
            }

            obs.unobserve(target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
      );
    }

    root
      .querySelectorAll(
        ".reveal-up, .stagger-group, [data-photo-reveal], [data-split-reveal], #heroStats"
      )
      .forEach((el) => revealObserver.observe(el));
  }

  /* 5. Pasek postępu scrolla + lekka paralaksa GPU + stan navbaru */
  function initScrollLoop() {
    const navbar = document.getElementById("navbar");
    const scrollProgress = document.getElementById("scrollProgress");
    const parallaxNodes = [...document.querySelectorAll("[data-parallax]")];

    let ticking = false;

    const update = () => {
      ticking = false;
      const scrollY = window.scrollY;

      if (navbar) {
        navbar.classList.toggle("scrolled", scrollY > 20);
      }

      if (scrollProgress) {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
        scrollProgress.style.setProperty("--scroll-p", ratio.toFixed(4));
      }

      if (!prefersReducedMotion() && parallaxNodes.length) {
        const vh = window.innerHeight;
        parallaxNodes.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.bottom < -120 || rect.top > vh + 120) return;
          const speed = Number(el.dataset.parallax || 0);
          const delta = (rect.top + rect.height * 0.5 - vh * 0.5) * -speed;
          const clamped = Math.max(-36, Math.min(36, delta));
          el.style.setProperty("--parallax-y", `${clamped.toFixed(1)}px`);
        });
      }
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );

    update();
  }

  /* 6. Kursorowy Spotlight + Przyciski magnetyczne (tylko precyzyjny kursor) */
  function initPointerPolish(root = document) {
    if (!hasFinePointer() || prefersReducedMotion()) return;

    root.querySelectorAll("[data-spotlight]").forEach((card) => {
      if (card.dataset.spotBound === "true") return;
      card.dataset.spotBound = "true";

      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(0)}px`);
        card.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(0)}px`);
        card.style.setProperty("--spot-alpha", "1");
      });

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--spot-alpha", "0");
      });
    });

    root.querySelectorAll("[data-magnetic]").forEach((btn) => {
      if (btn.dataset.magBound === "true") return;
      btn.dataset.magBound = "true";

      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });

      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  window.AM_ANIM = {
    prefersReducedMotion,
    hasFinePointer,
    rubberband,
    prepareSplitHeadings,
    applyNonUniformStagger,
    observeReveals,
    initScrollLoop,
    initPointerPolish,
  };
})();
