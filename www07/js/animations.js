/* ==========================================================================
   ANNA MIKULEWICZ — MODUŁ ANIMACJI I ODDECHU (www05/js/animations.js)
   - Choreografia Emil Kowalski: GPU transform / opacity / clip-path
   - Niejednorodny stagger, split-word z ochroną polskich znaków i kursywy <em>
   - Interaktywny Zegar Oddechu 4–2–6 / 4–4–4–4 / 5–5 (transform: scale na GPU)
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

  /* 1. Split-word nagłówków z zachowaniem <em> */
  function prepareSplitHeadings() {
    if (prefersReducedMotion()) return;

    document.querySelectorAll("[data-split-reveal]").forEach((heading) => {
      if (heading.dataset.splitReady === "true") return;
      heading.dataset.splitReady = "true";

      let idx = 0;
      const nodes = [...heading.childNodes];
      heading.innerHTML = "";

      nodes.forEach((node) => {
        const isElement = node.nodeType === Node.ELEMENT_NODE;
        const text = node.textContent || "";
        const parts = text.split(/(\s+)/);

        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            heading.appendChild(document.createTextNode(" "));
          } else {
            const mask = document.createElement("span");
            mask.className = "split-mask";
            const word = document.createElement(isElement ? node.tagName.toLowerCase() : "span");
            word.className = isElement ? `${node.className} split-word`.trim() : "split-word";
            word.style.setProperty("--word-delay", `${Math.min(idx * 30, 250)}ms`);
            word.textContent = part;
            mask.appendChild(word);
            heading.appendChild(mask);
            idx++;
          }
        });
      });
    });
  }

  /* 2. Niejednorodny stagger */
  const STAGGER_STEPS = [0, 48, 92, 130, 164, 192, 215, 235];

  function applyNonUniformStagger(root = document) {
    root.querySelectorAll("[data-stagger]").forEach((group) => {
      [...group.children].forEach((child, i) => {
        const delay = STAGGER_STEPS[Math.min(i, STAGGER_STEPS.length - 1)];
        child.style.setProperty("--stagger-delay", `${delay}ms`);
      });
    });
  }

  /* 3. Liczniki tabular-nums */
  function animateCounter(el) {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || "";

    if (prefersReducedMotion()) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 950;
    const start = performance.now();

    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* 4. IntersectionObserver */
  let observer = null;

  function observeReveals(root = document) {
    if (!observer) {
      observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("visible");

            if (entry.target.id === "heroStats") {
              entry.target.querySelectorAll(".stat-num[data-target]").forEach(animateCounter);
            }

            obs.unobserve(entry.target);
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -32px 0px" }
      );
    }

    root
      .querySelectorAll(
        ".reveal-up, .stagger-group, [data-photo-reveal], [data-split-reveal], #heroStats"
      )
      .forEach((el) => observer.observe(el));
  }

  /* 5. Scroll Progress + Paralaksa GPU */
  function initScrollLoop() {
    const navbar = document.getElementById("navbar");
    const progress = document.getElementById("scrollProgress");
    const parallaxEls = [...document.querySelectorAll("[data-parallax]")];

    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY;

      if (navbar) navbar.classList.toggle("scrolled", y > 18);

      if (progress) {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        progress.style.setProperty("--scroll-p", Math.min(1, Math.max(0, y / max)).toFixed(4));
      }

      if (!prefersReducedMotion() && parallaxEls.length) {
        const vh = window.innerHeight;
        parallaxEls.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.bottom < -100 || r.top > vh + 100) return;
          const speed = Number(el.dataset.parallax || 0);
          const delta = Math.max(-28, Math.min(28, (r.top + r.height * 0.5 - vh * 0.5) * -speed));
          el.style.setProperty("--parallax-y", `${delta.toFixed(1)}px`);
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

  /* 6. Subtelny efekt magnetyczny dla głównego przycisku (desktop) */
  function initMagneticButtons() {
    if (!hasFinePointer() || prefersReducedMotion()) return;

    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.12;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });

      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* 7. Interaktywny Przewodnik Oddechu */
  function initBreathSanctuary() {
    const DATA = window.AM_SPACE_DATA;
    if (!DATA || !Array.isArray(DATA.breathModes)) return;

    const modeBox = document.getElementById("breathModeBtns");
    const subEl = document.getElementById("breathSubtitle");
    const toggleBtn = document.getElementById("breathToggleBtn");
    const toggleIcon = document.getElementById("breathToggleIcon");
    const toggleLabel = document.getElementById("breathToggleLabel");
    const cycleEl = document.getElementById("breathCycleCount");
    const orb = document.getElementById("breathOrb");
    const ring = document.getElementById("breathOrbRing");
    const phaseLabel = document.getElementById("breathPhaseLabel");
    const timerVal = document.getElementById("breathTimerVal");

    if (!modeBox || !toggleBtn || !orb) return;

    let activeMode = DATA.breathModes[0];
    let running = false;
    let phaseIdx = 0;
    let secondsLeft = 0;
    let cycles = 0;
    let tickTimer = null;

    modeBox.innerHTML = DATA.breathModes
      .map(
        (m, i) => `
        <button
          type="button"
          class="choice-pill"
          role="tab"
          data-breath-id="${m.id}"
          aria-selected="${i === 0 ? "true" : "false"}"
        >
          ${m.name}
        </button>
      `
      )
      .join("");

    function applyPhaseVisuals(phase) {
      phaseLabel.textContent = phase.label;
      timerVal.textContent = `${secondsLeft}s`;
      if (!prefersReducedMotion()) {
        orb.style.setProperty("--orb-dur", `${phase.seconds * 950}ms`);
        orb.style.setProperty("--orb-scale", String(phase.scale));
        if (ring) ring.style.transform = `scale(${(phase.scale * 0.96).toFixed(2)})`;
      }
    }

    function stopBreath() {
      running = false;
      clearInterval(tickTimer);
      tickTimer = null;
      toggleIcon.className = "fa-solid fa-play";
      toggleLabel.textContent = "Rozpocznij oddech";
      orb.style.setProperty("--orb-dur", "450ms");
      orb.style.setProperty("--orb-scale", "1");
      if (ring) ring.style.transform = "scale(1)";
      phaseLabel.textContent = "Spokojny oddech";
      timerVal.textContent = activeMode.phases.map((p) => p.seconds).join("–");
      cycleEl.textContent = cycles > 0 ? `Ukończone cykle: ${cycles}` : "Cykl: 0 · Gotowość";
    }

    function startBreath() {
      running = true;
      phaseIdx = 0;
      cycles = 0;
      secondsLeft = activeMode.phases[0].seconds;
      toggleIcon.className = "fa-solid fa-stop";
      toggleLabel.textContent = "Zatrzymaj praktykę";
      cycleEl.textContent = "Cykl: 1 · Oddychaj spokojnie";
      applyPhaseVisuals(activeMode.phases[0]);

      tickTimer = setInterval(() => {
        secondsLeft -= 1;
        if (secondsLeft <= 0) {
          phaseIdx += 1;
          if (phaseIdx >= activeMode.phases.length) {
            phaseIdx = 0;
            cycles += 1;
            cycleEl.textContent = `Cykl: ${cycles + 1} · Oddychaj spokojnie`;
          }
          const nextPhase = activeMode.phases[phaseIdx];
          secondsLeft = nextPhase.seconds;
          applyPhaseVisuals(nextPhase);
        } else {
          timerVal.textContent = `${secondsLeft}s`;
        }
      }, 1000);
    }

    modeBox.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-breath-id]");
      if (!btn) return;
      const found = DATA.breathModes.find((m) => m.id === btn.dataset.breathId);
      if (!found) return;
      activeMode = found;

      modeBox.querySelectorAll("[data-breath-id]").forEach((b) => {
        b.setAttribute("aria-selected", String(b === btn));
      });
      if (subEl) subEl.textContent = activeMode.subtitle;

      if (running) {
        stopBreath();
        startBreath();
      } else {
        stopBreath();
      }
    });

    toggleBtn.addEventListener("click", () => {
      if (running) stopBreath();
      else startBreath();
    });
  }

  window.AM_SPACE_ANIM = {
    prefersReducedMotion,
    hasFinePointer,
    rubberband,
    prepareSplitHeadings,
    applyNonUniformStagger,
    observeReveals,
    initScrollLoop,
    initMagneticButtons,
    initBreathSanctuary,
  };
})();
