/**
 * KociewieTeraz.pl (www18) — Interaktywny Slider Najbliższych Wydarzeń
 * Sortuje wydarzenia chronologicznie względem bieżącej daty (2026-11-30),
 * obsługuje gesty dotykowe/myszy, klawiaturę, pasek postępu i podgląd plakatów.
 */

(function () {
  const SLIDE_DURATION_MS = 6800;

  function parseYMD(ymd) {
    const [y, m, d] = ymd.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  }

  function diffDays(targetYMD, refYMD) {
    const msPerDay = 86400000;
    return Math.round((parseYMD(targetYMD) - parseYMD(refYMD)) / msPerDay);
  }

  function formatShortPolishDate(ymd) {
    const months = ['STY', 'LUT', 'MAR', 'KWI', 'MAJ', 'CZE', 'LIP', 'SIE', 'WRZ', 'PAŹ', 'LIS', 'GRU'];
    const [, m, d] = ymd.split('-').map(Number);
    return `${String(d).padStart(2, '0')} ${months[m - 1]}`;
  }

  function computeCountdownBadge(ev, refDate) {
    if (ev.isFlagshipArchive) {
      return { text: 'FLAGOWE · RELACJA', isToday: false, isSoon: false };
    }
    if (ev.startDate < refDate && ev.endDate >= refDate) {
      return {
        text: `TRWA DZIŚ · DO ${formatShortPolishDate(ev.endDate)}`,
        isToday: true,
        isSoon: true
      };
    }
    const d = diffDays(ev.startDate, refDate);
    if (d === 0) {
      return { text: `DZISIAJ · ${ev.time.split(' ')[0]}`, isToday: true, isSoon: true };
    }
    if (d === 1) {
      return { text: `JUTRO · ${formatShortPolishDate(ev.startDate)}`, isToday: false, isSoon: true };
    }
    if (d > 1 && d <= 7) {
      return { text: `ZA ${d} DNI · ${formatShortPolishDate(ev.startDate)}`, isToday: false, isSoon: true };
    }
    if (d > 7) {
      return { text: `ZA ${d} DNI · ${formatShortPolishDate(ev.startDate)}`, isToday: false, isSoon: false };
    }
    return { text: formatShortPolishDate(ev.startDate), isToday: false, isSoon: false };
  }

  // Export helper for cards & modal too
  window.KociewieDateUtils = {
    diffDays,
    formatShortPolishDate,
    computeCountdownBadge
  };

  window.initUpcomingSlider = function initUpcomingSlider(options = {}) {
    const refDate = (window.KOCIEWIE_PORTAL_META && window.KOCIEWIE_PORTAL_META.referenceDate) || '2026-11-30';
    const allEvents = window.KOCIEWIE_EVENTS || [];

    // Select nearest upcoming/ongoing events sorted strictly chronologically from today
    const upcomingSlides = allEvents
      .filter((ev) => !ev.isFlagshipArchive && ev.endDate >= refDate)
      .sort((a, b) => {
        const effA = a.startDate < refDate ? refDate : a.startDate;
        const effB = b.startDate < refDate ? refDate : b.startDate;
        if (effA !== effB) return effA.localeCompare(effB);
        // On the exact same day, prioritize Starogard Gdański / Owidz or sliderFeatured
        if (Boolean(b.sliderFeatured) !== Boolean(a.sliderFeatured)) {
          return Number(Boolean(b.sliderFeatured)) - Number(Boolean(a.sliderFeatured));
        }
        return a.startDate.localeCompare(b.startDate);
      })
      .slice(0, 16);

    const shell = document.getElementById('upcomingSlider');
    if (!shell || !upcomingSlides.length) return;

    const ambientEl = document.getElementById('sliderAmbient');
    const stageEl = document.getElementById('sliderStage');
    const counterEl = document.getElementById('sliderCounter');
    const progressEl = document.getElementById('sliderProgressBar');
    const filmstripEl = document.getElementById('sliderFilmstrip');
    const prevBtn = document.getElementById('sliderPrevBtn');
    const nextBtn = document.getElementById('sliderNextBtn');
    const pauseBtn = document.getElementById('sliderPauseBtn');

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let currentIndex = 0;
    let isPaused = prefersReducedMotion;
    let isHovering = false;
    let elapsedMs = 0;
    let lastTick = performance.now();
    let rafId = null;

    function setAmbientImage(ev) {
      if (!ambientEl) return;
      const probe = new Image();
      probe.onload = () => {
        ambientEl.style.backgroundImage = `url("${ev.remotePoster}")`;
      };
      probe.onerror = () => {
        ambientEl.style.backgroundImage = `url("${ev.localPoster}")`;
      };
      // Set local immediately so there is never an empty flash, then upgrade to remote if reachable
      ambientEl.style.backgroundImage = `url("${ev.localPoster}")`;
      if (ev.remotePoster) probe.src = ev.remotePoster;
    }

    function renderFilmstrip() {
      if (!filmstripEl) return;
      filmstripEl.innerHTML = upcomingSlides
        .map((ev, idx) => {
          const badge = computeCountdownBadge(ev, refDate);
          const dateTag = ev.startDate < refDate ? 'TRWA DZIŚ' : formatShortPolishDate(ev.startDate);
          return `
            <button
              type="button"
              class="filmstrip-item ${idx === currentIndex ? 'is-active' : ''}"
              data-slide-idx="${idx}"
              aria-label="Przejdź do slajdu ${idx + 1}: ${ev.title}"
              aria-current="${idx === currentIndex ? 'true' : 'false'}"
            >
              <img
                class="filmstrip-item__thumb"
                src="${ev.remotePoster || ev.localPoster}"
                data-fallback="${ev.localPoster}"
                alt=""
                loading="lazy"
                onerror="if(this.dataset.fallback && this.src !== this.dataset.fallback){this.src=this.dataset.fallback;this.dataset.fallback='';}"
              />
              <span class="filmstrip-item__meta">
                <span class="filmstrip-item__date tabular-nums">${dateTag} · ${badge.isToday ? 'DZIŚ' : ev.townName.split(' ')[0]}</span>
                <span class="filmstrip-item__title">${ev.title}</span>
                <span class="filmstrip-item__town">${ev.townName} · ${ev.priceText}</span>
              </span>
            </button>
          `;
        })
        .join('');

      filmstripEl.querySelectorAll('.filmstrip-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.slideIdx);
          goToSlide(idx, true);
        });
      });
    }

    function updateFilmstripActive() {
      if (!filmstripEl) return;
      const items = filmstripEl.querySelectorAll('.filmstrip-item');
      items.forEach((item, idx) => {
        const active = idx === currentIndex;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-current', active ? 'true' : 'false');
        if (active && filmstripEl.scrollTo) {
          const targetLeft = item.offsetLeft - filmstripEl.clientWidth / 2 + item.clientWidth / 2;
          filmstripEl.scrollTo({
            left: Math.max(0, targetLeft),
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
          });
        }
      });
    }

    function renderStage() {
      const ev = upcomingSlides[currentIndex];
      const badge = computeCountdownBadge(ev, refDate);
      const isSaved = window.KociewieFavorites ? window.KociewieFavorites.has(ev.id) : false;
      const galleryCount = (ev.gallery && ev.gallery.length) || 1;

      if (counterEl) {
        counterEl.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(upcomingSlides.length).padStart(2, '0')}`;
      }

      setAmbientImage(ev);

      stageEl.innerHTML = `
        <div class="slider-content">
          <div class="slider-badges">
            <span class="badge badge--countdown tabular-nums ${badge.isToday ? 'is-today' : ''}">${badge.text}</span>
            <span class="badge badge--town">📍 ${ev.townName}</span>
            <span class="badge badge--source">Źródło: ${ev.sourceName}</span>
          </div>

          <h1 class="slider-title">${ev.title}</h1>
          <p class="slider-excerpt">${ev.excerpt}</p>

          <div class="slider-meta-grid tabular-nums">
            <div class="slider-meta-item">
              <span class="slider-meta-item__label">Termin i godzina</span>
              <span class="slider-meta-item__val">${ev.displayDate} · ${ev.time}</span>
            </div>
            <div class="slider-meta-item">
              <span class="slider-meta-item__label">Miejsce na Kociewiu</span>
              <span class="slider-meta-item__val" title="${ev.venue}">${ev.venue}</span>
            </div>
            <div class="slider-meta-item">
              <span class="slider-meta-item__label">Wstęp / Bilety</span>
              <span class="slider-meta-item__val">${ev.priceText}</span>
            </div>
            <div class="slider-meta-item">
              <span class="slider-meta-item__label">Organizator</span>
              <span class="slider-meta-item__val" title="${ev.organizer}">${ev.organizer}</span>
            </div>
          </div>

          <div class="slider-cta-row">
            <button type="button" class="btn btn--primary" data-open-event="${ev.id}">
              <span>Szczegóły, plakat i multimedia</span>
              <span aria-hidden="true">→</span>
            </button>
            <a class="btn btn--glass" href="event.html?id=${encodeURIComponent(ev.id)}">
              <span>Pełna karta wydarzenia</span>
            </a>
            <a class="btn btn--glass" href="${ev.ticketUrl || ev.sourceUrl}" target="_blank" rel="noopener noreferrer">
              <span>${ev.ticketUrl ? 'Bilety / Rezerwacja ↗' : 'Strona źródłowa ↗'}</span>
            </a>
            <button
              type="button"
              class="btn btn--glass"
              data-toggle-fav="${ev.id}"
              aria-pressed="${isSaved ? 'true' : 'false'}"
              title="Zapisz do ulubionych"
            >
              <span>${isSaved ? '♥ Zapisano' : '♡ Zapisz'}</span>
            </button>
          </div>
        </div>

        <div class="slider-poster-frame" data-zoom-event="${ev.id}" role="button" tabindex="0" aria-label="Powiększ oryginalny plakat wydarzenia ${ev.title}">
          <div class="slider-poster-frame__bg" id="sliderPosterBlur" style="background-image: url('${ev.localPoster}')"></div>
          <img
            class="slider-poster-frame__img"
            id="sliderMainPoster"
            src="${ev.remotePoster || ev.localPoster}"
            data-fallback="${ev.localPoster}"
            alt="Plakat wydarzenia: ${ev.title}"
          />
          <div class="slider-poster-caption">
            <span>🖼️ Oryginalny plakat / foto (${galleryCount} mat.)</span>
            <strong>Powiększ ⤢</strong>
          </div>
        </div>
      `;

      const posterImg = document.getElementById('sliderMainPoster');
      const posterBlur = document.getElementById('sliderPosterBlur');
      if (posterImg) {
        posterImg.addEventListener('load', () => {
          if (posterBlur) posterBlur.style.backgroundImage = `url("${posterImg.currentSrc || posterImg.src}")`;
        });
        posterImg.addEventListener('error', () => {
          const fb = posterImg.dataset.fallback;
          if (fb && !posterImg.src.endsWith(fb)) {
            posterImg.src = fb;
            if (posterBlur) posterBlur.style.backgroundImage = `url("${fb}")`;
          }
        });
      }

      stageEl.querySelector('[data-open-event]')?.addEventListener('click', () => {
        if (options.onOpenEvent) options.onOpenEvent(ev.id);
      });

      const zoomFrame = stageEl.querySelector('[data-zoom-event]');
      if (zoomFrame) {
        const triggerZoom = () => {
          const activeSrc = (posterImg && (posterImg.currentSrc || posterImg.src)) || ev.localPoster;
          if (options.onZoomImage) {
            options.onZoomImage(activeSrc, `${ev.title} — ${ev.venue} (źródło: ${ev.sourceName})`, ev.localPoster);
          }
        };
        zoomFrame.addEventListener('click', triggerZoom);
        zoomFrame.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerZoom();
          }
        });
      }

      const favBtn = stageEl.querySelector('[data-toggle-fav]');
      if (favBtn) {
        favBtn.addEventListener('click', () => {
          if (options.onToggleFav) {
            const nowSaved = options.onToggleFav(ev.id);
            favBtn.setAttribute('aria-pressed', nowSaved ? 'true' : 'false');
            favBtn.innerHTML = `<span>${nowSaved ? '♥ Zapisano' : '♡ Zapisz'}</span>`;
          }
        });
      }

      updateFilmstripActive();
    }

    function goToSlide(index, resetTimer = true) {
      currentIndex = (index + upcomingSlides.length) % upcomingSlides.length;
      if (resetTimer) {
        elapsedMs = 0;
        if (progressEl) progressEl.style.width = '0%';
      }
      renderStage();
    }

    function updatePauseBtnUI() {
      if (!pauseBtn) return;
      pauseBtn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
      pauseBtn.setAttribute('title', isPaused ? 'Wznów automatyczne przewijanie' : 'Wstrzymaj przewijanie');
      pauseBtn.innerHTML = isPaused ? '▶' : '❚❚';
    }

    prevBtn?.addEventListener('click', () => goToSlide(currentIndex - 1, true));
    nextBtn?.addEventListener('click', () => goToSlide(currentIndex + 1, true));
    pauseBtn?.addEventListener('click', () => {
      isPaused = !isPaused;
      updatePauseBtnUI();
    });

    shell.addEventListener('mouseenter', () => {
      isHovering = true;
    });
    shell.addEventListener('mouseleave', () => {
      isHovering = false;
    });
    shell.addEventListener('focusin', () => {
      isHovering = true;
    });
    shell.addEventListener('focusout', (e) => {
      if (!shell.contains(e.relatedTarget)) {
        isHovering = false;
      }
    });

    // Pointer / Touch Swipe Support
    let pointerStartX = null;
    let pointerStartY = null;
    stageEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a')) return;
      pointerStartX = e.clientX;
      pointerStartY = e.clientY;
    });
    stageEl.addEventListener('pointerup', (e) => {
      if (pointerStartX === null) return;
      const dx = e.clientX - pointerStartX;
      const dy = e.clientY - pointerStartY;
      pointerStartX = null;
      pointerStartY = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) goToSlide(currentIndex + 1, true);
        else goToSlide(currentIndex - 1, true);
      }
    });

    // Keyboard Left / Right when slider or body is focused (and no input/modal active)
    document.addEventListener('keydown', (e) => {
      if (document.querySelector('.modal-backdrop.is-open, .lightbox-backdrop.is-open')) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') {
        goToSlide(currentIndex - 1, true);
      } else if (e.key === 'ArrowRight') {
        goToSlide(currentIndex + 1, true);
      }
    });

    function tick(now) {
      const dt = Math.min(100, now - lastTick);
      lastTick = now;
      const modalOpen = Boolean(document.querySelector('.modal-backdrop.is-open, .lightbox-backdrop.is-open'));

      if (!isPaused && !isHovering && !modalOpen) {
        elapsedMs += dt;
        const pct = Math.min(100, (elapsedMs / SLIDE_DURATION_MS) * 100);
        if (progressEl) progressEl.style.width = `${pct}%`;
        if (elapsedMs >= SLIDE_DURATION_MS) {
          elapsedMs = 0;
          goToSlide(currentIndex + 1, true);
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    renderFilmstrip();
    updatePauseBtnUI();
    renderStage();
    rafId = requestAnimationFrame(tick);

    return {
      refreshCurrentSlide: () => renderStage(),
      destroy: () => rafId && cancelAnimationFrame(rafId)
    };
  };
})();
