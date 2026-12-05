/* ==========================================================================
   LOKI STUDIO — Full-Bleed 5-Slide Editorial Hero Slider (Ken Burns)
   Autoplay, pause/resume, manual arrows, numbered progress dots, swipe, keys.
   ========================================================================== */
(function () {
  "use strict";

  const NS = (window.LokiStudio = window.LokiStudio || {});

  function initHeroSlider(slidesData) {
    const hero = document.getElementById("hero-slider");
    if (!hero) return;

    const DURATION = 7000;
    hero.style.setProperty("--slide-duration", `${DURATION}ms`);

    const slidesContainer = hero.querySelector(".hero__slides");
    const dotsContainer = hero.querySelector(".hero__dots");
    const eyebrowEl = document.getElementById("hero-eyebrow");
    const titleEl = document.getElementById("hero-title");
    const descEl = document.getElementById("hero-desc");
    const copyEl = hero.querySelector(".hero__copy");
    const captionEl = document.getElementById("hero-caption");
    const prevBtn = document.getElementById("hero-prev");
    const nextBtn = document.getElementById("hero-next");
    const pauseBtn = document.getElementById("hero-pause");
    const liveEl = document.getElementById("hero-live");

    // Fallback to DOM slides if JSON hasn't hydrated
    let slides = Array.isArray(slidesData) && slidesData.length ? slidesData : null;
    if (slides && slidesContainer && dotsContainer) {
      slidesContainer.innerHTML = slides
        .map(
          (s, i) => `
          <div class="hero__slide${i === 0 ? " is-active" : ""}" data-slide="${i}" aria-hidden="${i !== 0}">
            <img src="${NS.esc(s.image)}" alt="${NS.esc(s.alt)}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} width="1920" height="1080" />
          </div>`,
        )
        .join("");

      dotsContainer.innerHTML = slides
        .map(
          (s, i) => `
          <button type="button" class="hero__dot${i === 0 ? " is-active" : ""}" data-go="${i}" aria-label="Przejdź do slajdu ${i + 1}: ${NS.esc(s.caption)}" aria-pressed="${i === 0}">
            <span>${NS.esc(s.index || String(i + 1).padStart(2, "0"))}</span>
            <span class="hero__dot-track"><span class="hero__dot-fill"></span></span>
          </button>`,
        )
        .join("");
    }

    const slideEls = [...hero.querySelectorAll(".hero__slide")];
    const dotEls = [...hero.querySelectorAll(".hero__dot")];
    if (!slideEls.length) return;

    if (!slides) {
      slides = slideEls.map((el, i) => ({
        index: String(i + 1).padStart(2, "0"),
        eyebrow: el.dataset.eyebrow || "LOKI STUDIO · ARANŻACJA WNĘTRZ",
        title: el.dataset.title || titleEl?.textContent || "",
        description: el.dataset.desc || descEl?.textContent || "",
        caption: el.dataset.caption || "",
        projectLink: el.dataset.link || "pages/projekty.html",
      }));
    }

    let current = 0;
    let isPaused = false;
    let timer = null;
    const reduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      isPaused = true;
      hero.classList.add("is-paused");
    }

    function restartAnimation(el) {
      if (!el) return;
      el.classList.remove("is-animating");
      void el.offsetWidth;
      el.classList.add("is-animating");
    }

    function updatePauseButton() {
      if (!pauseBtn) return;
      pauseBtn.setAttribute("aria-pressed", String(isPaused));
      pauseBtn.setAttribute(
        "aria-label",
        isPaused ? "Wznów automatyczne przełączanie slajdów" : "Zatrzymaj automatyczne przełączanie slajdów",
      );
      pauseBtn.setAttribute("title", isPaused ? "Wznów pokaz" : "Zatrzymaj pokaz");
      pauseBtn.innerHTML = isPaused
        ? '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><polygon points="2,1 11,6 2,11"/></svg>'
        : '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="2" y="1" width="3" height="10"/><rect x="7" y="1" width="3" height="10"/></svg>';
    }

    function scheduleNext() {
      window.clearTimeout(timer);
      if (isPaused || document.hidden) return;
      timer = window.setTimeout(() => goTo(current + 1, false), DURATION);
    }

    function goTo(index, announce = true) {
      const next = (index + slideEls.length) % slideEls.length;
      slideEls.forEach((el, i) => {
        const active = i === next;
        el.classList.toggle("is-active", active);
        el.setAttribute("aria-hidden", String(!active));
        if (active) {
          const img = el.querySelector("img");
          if (img && img.loading === "lazy") img.loading = "eager";
          // Reset Ken Burns smoothly
          if (img) {
            img.style.animation = "none";
            void img.offsetWidth;
            img.style.animation = "";
          }
        }
      });

      dotEls.forEach((btn, i) => {
        const active = i === next;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
        if (active) {
          const fill = btn.querySelector(".hero__dot-fill");
          if (fill) {
            fill.style.animation = "none";
            void fill.offsetWidth;
            fill.style.animation = "";
          }
        }
      });

      const data = slides[next];
      if (data) {
        if (eyebrowEl) eyebrowEl.textContent = data.eyebrow;
        if (titleEl) titleEl.textContent = data.title;
        if (descEl) descEl.textContent = data.description;
        if (captionEl) {
          captionEl.textContent = data.caption ? `${data.caption} ↗` : "";
          if (data.projectLink) captionEl.setAttribute("href", data.projectLink);
        }
        restartAnimation(copyEl);
        if (announce && liveEl) {
          liveEl.textContent = `Slajd ${next + 1} z ${slideEls.length}: ${data.title}`;
        }
      }

      current = next;
      scheduleNext();
    }

    function togglePause() {
      isPaused = !isPaused;
      hero.classList.toggle("is-paused", isPaused);
      updatePauseButton();
      if (isPaused) {
        window.clearTimeout(timer);
      } else {
        scheduleNext();
      }
    }

    if (prevBtn) prevBtn.addEventListener("click", () => goTo(current - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goTo(current + 1));
    if (pauseBtn) pauseBtn.addEventListener("click", togglePause);

    dotEls.forEach((btn, i) => {
      btn.addEventListener("click", () => goTo(i));
    });

    // Keyboard navigation when hero controls have focus
    hero.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(current - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goTo(current + 1);
      }
    });

    // Touch swipe support
    let startX = 0;
    let startY = 0;
    hero.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      },
      { passive: true },
    );
    hero.addEventListener(
      "touchend",
      (e) => {
        if (!e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          if (dx < 0) goTo(current + 1);
          else goTo(current - 1);
        }
      },
      { passive: true },
    );

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) window.clearTimeout(timer);
      else if (!isPaused) scheduleNext();
    });

    updatePauseButton();
    restartAnimation(copyEl);
    scheduleNext();
  }

  NS.initHeroSlider = initHeroSlider;
})();
