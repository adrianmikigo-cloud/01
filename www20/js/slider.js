/**
 * KociewieTeraz.pl (www20) — Nowoczesny Slider Najbliższych Wydarzeń
 * Zbudowany na bazie www18 z przejściami i gestami wg Emil Kowalski Skills:
 * - Talia 3D plakatów (główny afisz + podgląd kolejnego w głębi)
 * - Kierunkowe przejścia WAAPI z maskowaniem szwu blur(2.5px -> 0)
 * - Przeciąganie 1:1 z oporem rubber-band i progiem prędkości > 0.11
 * - Natychmiastowe 0ms na strzałkach klawiatury
 */

(function () {
  const SLIDE_DURATION_MS = 6800;

  function parseYMD(ymd) {
    const [y, m, d] = ymd.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  }

  function diffDays(targetYMD, refYMD) {
    return Math.round((parseYMD(targetYMD) - parseYMD(refYMD)) / 86400000);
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
      return { text: `TRWA DZIŚ · DO ${formatShortPolishDate(ev.endDate)}`, isToday: true, isSoon: true };
    }
    const d = diffDays(ev.startDate, refDate);
    if (d === 0) return { text: `DZISIAJ · ${ev.time.split(' ')[0]}`, isToday: true, isSoon: true };
    if (d === 1) return { text: `JUTRO · ${formatShortPolishDate(ev.startDate)}`, isToday: false, isSoon: true };
    if (d > 1 && d <= 7) return { text: `ZA ${d} DNI · ${formatShortPolishDate(ev.startDate)}`, isToday: false, isSoon: true };
    if (d > 7) return { text: `ZA ${d} DNI · ${formatShortPolishDate(ev.startDate)}`, isToday: false, isSoon: false };
    return { text: formatShortPolishDate(ev.startDate), isToday: false, isSoon: false };
  }

  window.KociewieDateUtils = {
    diffDays,
    formatShortPolishDate,
    computeCountdownBadge
  };

  window.initUpcomingSlider = function initUpcomingSlider(options = {}) {
    const refDate = (window.KOCIEWIE_PORTAL_META && window.KOCIEWIE_PORTAL_META.referenceDate) || '2026-11-30';
    const allEvents = window.KOCIEWIE_EVENTS || [];

    const upcomingSlides = allEvents
      .filter((ev) => !ev.isFlagshipArchive && ev.endDate >= refDate)
      .sort((a, b) => {
        const effA = a.startDate < refDate ? refDate : a.startDate;
        const effB = b.startDate < refDate ? refDate : b.startDate;
        if (effA !== effB) return effA.localeCompare(effB);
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
    const hasFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let currentIndex = 0;
    let isPaused = prefersReducedMotion;
    let isHovering = false;
    let elapsedMs = 0;
    let lastTick = performance.now();
    let rafId = null;
    let activeAnim = null;

    function setAmbientImage(ev) {
      if (!ambientEl) return;
      ambientEl.style.backgroundImage = `url("${ev.localPoster}")`;
      if (ev.remotePoster) {
        const probe = new Image();
        probe.onload = () => {
          if (upcomingSlides[currentIndex]?.id === ev.id) {
            ambientEl.style.backgroundImage = `url("${ev.remotePoster}")`;
          }
        };
        probe.src = ev.remotePoster;
      }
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
                onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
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
          const targetIdx = Number(btn.dataset.slideIdx);
          const dir = targetIdx >= currentIndex ? 1 : -1;
          goToSlide(targetIdx, { animate: true, direction: dir });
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

    function renderStage(animateOpts = { animate: false, direction: 1 }) {
      const ev = upcomingSlides[currentIndex];
      const nextEv = upcomingSlides[(currentIndex + 1) % upcomingSlides.length];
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

        <div class="slider-deck-wrap">
          <div class="slider-poster-frame" id="sliderPosterFrame" data-zoom-event="${ev.id}" role="button" tabindex="0" aria-label="Powiększ oryginalny plakat wydarzenia ${ev.title}">
            <div class="slider-poster-sheen" id="sliderPosterSheen"></div>
            <div class="slider-poster-frame__bg" id="sliderPosterBlur" style="background-image: url('${ev.localPoster}')"></div>
            <img
              class="slider-poster-frame__img"
              id="sliderMainPoster"
              src="${ev.remotePoster || ev.localPoster}"
              data-fallback="${ev.localPoster}"
              alt="Plakat wydarzenia: ${ev.title}"
            />
            <div class="slider-poster-caption">
              <span>🖼️ Plakat / zdjęcia (${galleryCount})</span>
              <strong>Powiększ ⤢</strong>
            </div>
          </div>

          <button type="button" class="slider-next-peek" id="sliderNextPeekBtn" title="Następne: ${nextEv.title}" aria-label="Następne wydarzenie: ${nextEv.title}">
            <img
              src="${nextEv.remotePoster || nextEv.localPoster}"
              data-fallback="${nextEv.localPoster}"
              alt=""
              onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
            />
          </button>
        </div>
      `;

      // Kierunkowe przejście WAAPI z maskowaniem szwu blur (Emil Kowalski RECIPES.md)
      if (animateOpts.animate && !prefersReducedMotion && stageEl.animate) {
        if (activeAnim) activeAnim.cancel();
        const dx = (animateOpts.direction || 1) * 24;
        activeAnim = stageEl.animate(
          [
            { opacity: 0.48, transform: `translate3d(${dx}px, 0, 0) scale(0.992)`, filter: 'blur(2.5px)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)', filter: 'blur(0px)' }
          ],
          { duration: 260, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
        );
      }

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

      // Subtelne pochylenie 3D karty plakatu (wyłącznie pointer: fine)
      const posterFrame = document.getElementById('sliderPosterFrame');
      const posterSheen = document.getElementById('sliderPosterSheen');
      if (posterFrame && hasFinePointer && !prefersReducedMotion) {
        posterFrame.addEventListener('pointermove', (e) => {
          const r = posterFrame.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          const rotY = (px - 0.5) * 9;
          const rotX = (0.5 - py) * 8;
          posterFrame.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
          if (posterSheen) {
            posterSheen.style.setProperty('--sx', `${(px * 100).toFixed(1)}%`);
            posterSheen.style.setProperty('--sy', `${(py * 100).toFixed(1)}%`);
          }
        });
        posterFrame.addEventListener('pointerleave', () => {
          posterFrame.style.transform = 'rotateX(0deg) rotateY(0deg)';
        });
      }

      document.getElementById('sliderNextPeekBtn')?.addEventListener('click', () => {
        goToSlide(currentIndex + 1, { animate: true, direction: 1 });
      });

      stageEl.querySelector('[data-open-event]')?.addEventListener('click', () => {
        if (options.onOpenEvent) options.onOpenEvent(ev.id);
      });

      if (posterFrame) {
        const triggerZoom = () => {
          const activeSrc = (posterImg && (posterImg.currentSrc || posterImg.src)) || ev.localPoster;
          if (options.onZoomImage) {
            options.onZoomImage(activeSrc, `${ev.title} — ${ev.venue} (źródło: ${ev.sourceName})`, ev.localPoster);
          }
        };
        posterFrame.addEventListener('click', triggerZoom);
        posterFrame.addEventListener('keydown', (e) => {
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

    function goToSlide(index, opts = { animate: true, direction: 1 }) {
      currentIndex = (index + upcomingSlides.length) % upcomingSlides.length;
      elapsedMs = 0;
      if (progressEl) progressEl.style.width = '0%';
      renderStage(opts);
    }

    function updatePauseBtnUI() {
      if (!pauseBtn) return;
      pauseBtn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
      pauseBtn.setAttribute('title', isPaused ? 'Wznów automatyczne przewijanie' : 'Wstrzymaj przewijanie');
      pauseBtn.innerHTML = isPaused ? '▶' : '❚❚';
    }

    prevBtn?.addEventListener('click', () => goToSlide(currentIndex - 1, { animate: true, direction: -1 }));
    nextBtn?.addEventListener('click', () => goToSlide(currentIndex + 1, { animate: true, direction: 1 }));
    pauseBtn?.addEventListener('click', () => {
      isPaused = !isPaused;
      updatePauseBtnUI();
    });

    shell.addEventListener('mouseenter', () => { isHovering = true; });
    shell.addEventListener('mouseleave', () => { isHovering = false; });
    shell.addEventListener('focusin', () => { isHovering = true; });
    shell.addEventListener('focusout', (e) => {
      if (!shell.contains(e.relatedTarget)) isHovering = false;
    });

    // 1:1 Pointer Drag Gesture z oporem rubber-band i progiem prędkości > 0.11
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let startTime = 0;

    stageEl.addEventListener('pointerdown', (e) => {
      if (isDragging || e.target.closest('button, a')) return;
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      startTime = performance.now();
      stageEl.style.transition = 'none';
    });

    stageEl.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > Math.abs(dy) * 1.2 && Math.abs(dx) > 8) {
        stageEl.style.transform = `translate3d(${(dx * 0.4).toFixed(1)}px, 0, 0)`;
      }
    });

    function endDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      const dx = e.clientX - startX;
      const vel = Math.abs(dx) / Math.max(1, performance.now() - startTime);
      stageEl.style.transform = 'translate3d(0, 0, 0)';
      if (Math.abs(dx) >= 50 || (Math.abs(dx) > 18 && vel > 0.11)) {
        if (dx < 0) goToSlide(currentIndex + 1, { animate: true, direction: 1 });
        else goToSlide(currentIndex - 1, { animate: true, direction: -1 });
      }
    }

    stageEl.addEventListener('pointerup', endDrag);
    stageEl.addEventListener('pointercancel', () => {
      isDragging = false;
      stageEl.style.transform = 'translate3d(0, 0, 0)';
    });

    // Klawisze strzałek — 0ms natychmiastowe przełączenie (Emil Kowalski Rule #1)
    document.addEventListener('keydown', (e) => {
      if (document.querySelector('.modal-backdrop.is-open, .lightbox-backdrop.is-open')) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') goToSlide(currentIndex - 1, { animate: false, direction: -1 });
      else if (e.key === 'ArrowRight') goToSlide(currentIndex + 1, { animate: false, direction: 1 });
    });

    function tick(now) {
      const dt = Math.min(100, now - lastTick);
      lastTick = now;
      const modalOpen = Boolean(document.querySelector('.modal-backdrop.is-open, .lightbox-backdrop.is-open'));

      if (!isPaused && !isHovering && !isDragging && !modalOpen) {
        elapsedMs += dt;
        const pct = Math.min(100, (elapsedMs / SLIDE_DURATION_MS) * 100);
        if (progressEl) progressEl.style.width = `${pct}%`;
        if (elapsedMs >= SLIDE_DURATION_MS) {
          elapsedMs = 0;
          goToSlide(currentIndex + 1, { animate: true, direction: 1 });
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    renderFilmstrip();
    updatePauseBtnUI();
    renderStage({ animate: false, direction: 1 });
    rafId = requestAnimationFrame(tick);

    return {
      refreshCurrentSlide: () => renderStage({ animate: false, direction: 1 }),
      destroy: () => rafId && cancelAnimationFrame(rafId)
    };
  };
})();
