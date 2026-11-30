/**
 * KociewieTeraz.pl LIVE (www19) — Efektowny Slider 3D Najbliższych Wydarzeń
 * Zbudowany zgodnie z zasadami Emil Kowalski (animate, choreograph, gestures):
 * - Talia 3D plakatów (główny afisz + 2 kolejne wydarzenia w głębi)
 * - Zegar odliczania na żywo (DNI : GODZ : MIN : SEK)
 * - Wielka DRUKOWANA nazwa, data i miejsce + wektorowy herb instytucji
 * - Gesty 1:1 z progiem prędkości > 0.11 oraz 0ms dla nawigacji klawiaturą
 */

(function () {
  const SLIDE_DURATION_MS = 7000;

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
      return { text: 'FLAGOWE · FOTORELACJA', isToday: false, isSoon: false };
    }
    if (ev.startDate < refDate && ev.endDate >= refDate) {
      return { text: `TRWA DZIŚ · DO ${formatShortPolishDate(ev.endDate)}`, isToday: true, isSoon: true };
    }
    const d = diffDays(ev.startDate, refDate);
    if (d === 0) return { text: `DZISIAJ · ${ev.time.split(' ')[0]}`, isToday: true, isSoon: true };
    if (d === 1) return { text: `JUTRO · ${formatShortPolishDate(ev.startDate)}`, isToday: false, isSoon: true };
    if (d > 1 && d <= 7) return { text: `ZA ${d} DNI · ${formatShortPolishDate(ev.startDate)}`, isToday: false, isSoon: true };
    return { text: `ZA ${d} DNI · ${formatShortPolishDate(ev.startDate)}`, isToday: false, isSoon: false };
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
    const clockEl = document.getElementById('sliderLiveClock');
    const progressEl = document.getElementById('sliderProgressBar');
    const filmstripEl = document.getElementById('sliderFilmstrip');
    const prevBtn = document.getElementById('sliderPrevBtn');
    const nextBtn = document.getElementById('sliderNextBtn');
    const pauseBtn = document.getElementById('sliderPauseBtn');
    const randomBtn = document.getElementById('sliderRandomBtn');

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let currentIndex = 0;
    let isPaused = prefersReducedMotion;
    let isHovering = false;
    let elapsedMs = 0;
    let lastTick = performance.now();
    let rafId = null;
    let activeAnim = null;

    function updateLiveCountdownClock() {
      if (!clockEl) return;
      const ev = upcomingSlides[currentIndex];
      if (!ev) return;
      if (ev.startDate <= refDate && ev.endDate >= refDate) {
        clockEl.innerHTML = `<span style="color:#34D399;">●</span> TRWA TERAZ W REGIONIE · ${ev.townName.toUpperCase()}`;
        return;
      }
      // Oblicz symulowany zegar od bieżącej chwili dnia referencyjnego (2026-11-30) + rzeczywiste sekundy sesji
      const nowReal = new Date();
      const [y, m, d] = ev.startDate.split('-').map(Number);
      const timeMatch = (ev.time || '').match(/(\d{1,2}):(\d{2})/);
      const hour = timeMatch ? Number(timeMatch[1]) : 17;
      const min = timeMatch ? Number(timeMatch[2]) : 0;

      const refBase = new Date(Date.UTC(2026, 10, 30, 14, nowReal.getUTCMinutes(), nowReal.getUTCSeconds()));
      const target = new Date(Date.UTC(y, m - 1, d, hour, min, 0));
      const diffSec = Math.max(0, Math.floor((target - refBase) / 1000));

      const days = Math.floor(diffSec / 86400);
      const hrs = Math.floor((diffSec % 86400) / 3600);
      const mins = Math.floor((diffSec % 3600) / 60);
      const secs = diffSec % 60;

      clockEl.innerHTML = `⏱ START ZA: <strong>${String(days).padStart(2, '0')}D : ${String(hrs).padStart(2, '0')}G : ${String(mins).padStart(2, '0')}M : ${String(secs).padStart(2, '0')}S</strong>`;
    }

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
          const inst = window.resolveEventInstitution ? window.resolveEventInstitution(ev) : null;
          const dateTag = ev.startDate < refDate ? 'TRWA DZIŚ' : formatShortPolishDate(ev.startDate);
          return `
            <button
              type="button"
              class="filmstrip-item ${idx === currentIndex ? 'is-active' : ''}"
              data-slide-idx="${idx}"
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
                <span class="filmstrip-item__date tabular-nums">${dateTag} · ${inst ? inst.code : ''}</span>
                <span class="filmstrip-item__title">${ev.title}</span>
                <span class="filmstrip-item__place">${ev.townName}</span>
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
      const next1 = upcomingSlides[(currentIndex + 1) % upcomingSlides.length];
      const next2 = upcomingSlides[(currentIndex + 2) % upcomingSlides.length];
      const badge = computeCountdownBadge(ev, refDate);
      const inst = window.resolveEventInstitution ? window.resolveEventInstitution(ev) : null;
      const isSaved = window.KociewieFavorites ? window.KociewieFavorites.has(ev.id) : false;
      const goingInfo = window.KociewieGoing ? window.KociewieGoing.info(ev) : { count: 94, going: false };

      if (counterEl) {
        counterEl.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(upcomingSlides.length).padStart(2, '0')}`;
      }

      setAmbientImage(ev);
      updateLiveCountdownClock();

      stageEl.innerHTML = `
        <div class="slider-info">
          <div class="slider-inst-row">
            <span class="slider-live-pill tabular-nums">${badge.text}</span>
            ${
              inst
                ? `
                  <span class="inst-badge" title="${inst.name}">
                    <span class="inst-badge__icon" style="color:${inst.color}">${inst.svg}</span>
                    <span>${inst.code} · ${ev.categoryLabel}</span>
                  </span>
                `
                : ''
            }
          </div>

          <h1 class="slider-title">${ev.title}</h1>

          <div class="slider-monument-meta tabular-nums">
            <div class="monument-box monument-box--date">
              <span class="monument-box__label">📅 DATA I GODZINA WYDARZENIA</span>
              <span class="monument-box__value">${ev.displayDate}</span>
              <span class="monument-box__sub">GODZ. ${ev.time} · ${ev.priceText}</span>
            </div>
            <div class="monument-box monument-box--place">
              <span class="monument-box__label">📍 MIEJSCE NA KOCIEWIU</span>
              <span class="monument-box__value">${ev.townName}</span>
              <span class="monument-box__sub">${ev.venue}</span>
            </div>
          </div>

          <p class="slider-excerpt">${ev.excerpt}</p>

          <div class="slider-cta-row">
            <button type="button" class="btn btn--hot" data-open-event="${ev.id}">
              <span>PEŁNY OPIS I PLAKAT</span>
              <span aria-hidden="true">→</span>
            </button>
            <a class="btn btn--accent" href="${ev.ticketUrl || ev.sourceUrl}" target="_blank" rel="noopener noreferrer">
              <span>${ev.ticketUrl ? 'BILETY / REZERWACJA ↗' : 'STRONA ŹRÓDŁOWA ↗'}</span>
            </a>
            <button type="button" class="btn btn--glass" data-slide-going="${ev.id}">
              <span>🔥 WYBIERAM SIĘ (${goingInfo.count})</span>
            </button>
            <button type="button" class="btn btn--glass" data-toggle-fav="${ev.id}" aria-pressed="${isSaved ? 'true' : 'false'}">
              <span>${isSaved ? '♥ W PLANIE' : '♡ DO PLANU'}</span>
            </button>
          </div>
        </div>

        <div class="slider-deck">
          <div class="slider-deck__card" id="sliderDeckFront" role="button" tabindex="0" aria-label="Powiększ plakat: ${ev.title}">
            <div class="slider-deck__sheen" id="sliderDeckSheen"></div>
            <div class="slider-deck__blur" id="sliderPosterBlur" style="background-image:url('${ev.localPoster}')"></div>
            <img
              class="slider-deck__img"
              id="sliderMainPoster"
              src="${ev.remotePoster || ev.localPoster}"
              data-fallback="${ev.localPoster}"
              alt="Plakat wydarzenia: ${ev.title}"
            />
            <div class="slider-deck__caption">
              <span>${ev.sourceName}</span>
              <span>POWIĘKSZ AFISZ ⤢</span>
            </div>
          </div>

          <button type="button" class="slider-deck__peek slider-deck__peek--1" data-peek-offset="1" title="Następne: ${next1.title}">
            <img
              src="${next1.remotePoster || next1.localPoster}"
              data-fallback="${next1.localPoster}"
              alt=""
              onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
            />
          </button>

          <button type="button" class="slider-deck__peek slider-deck__peek--2" data-peek-offset="2" title="Kolejne: ${next2.title}">
            <img
              src="${next2.remotePoster || next2.localPoster}"
              data-fallback="${next2.localPoster}"
              alt=""
              onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
            />
          </button>
        </div>
      `;

      // WAAPI Directional + Blur-Seam Transition (Emil Kowalski RECIPES.md)
      if (animateOpts.animate && !prefersReducedMotion && stageEl.animate) {
        if (activeAnim) activeAnim.cancel();
        const dx = (animateOpts.direction || 1) * 28;
        activeAnim = stageEl.animate(
          [
            { opacity: 0.45, transform: `translate3d(${dx}px, 0, 0) scale(0.99)`, filter: 'blur(3px)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)', filter: 'blur(0px)' }
          ],
          {
            duration: 270,
            easing: 'cubic-bezier(0.23, 1, 0.32, 1)'
          }
        );
      }

      // Poster fallback & blur sync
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

      // Subtle 3D Tilt on Front Poster Card (pointer: fine only)
      const deckCard = document.getElementById('sliderDeckFront');
      const deckSheen = document.getElementById('sliderDeckSheen');
      if (deckCard && hasFinePointer && !prefersReducedMotion) {
        deckCard.addEventListener('pointermove', (e) => {
          const rect = deckCard.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          const rotY = (px - 0.5) * 10;
          const rotX = (0.5 - py) * 9;
          deckCard.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
          if (deckSheen) {
            deckSheen.style.setProperty('--sx', `${(px * 100).toFixed(1)}%`);
            deckSheen.style.setProperty('--sy', `${(py * 100).toFixed(1)}%`);
          }
        });
        deckCard.addEventListener('pointerleave', () => {
          deckCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
        });
      }

      if (deckCard) {
        const triggerZoom = () => {
          const src = (posterImg && (posterImg.currentSrc || posterImg.src)) || ev.localPoster;
          if (options.onZoomImage) {
            options.onZoomImage(src, `${ev.title.toUpperCase()} — ${ev.townName.toUpperCase()} · ${ev.venue.toUpperCase()}`, ev.localPoster);
          }
        };
        deckCard.addEventListener('click', triggerZoom);
        deckCard.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerZoom();
          }
        });
      }

      // Peek cards +1 & +2 in 3D stack
      stageEl.querySelectorAll('[data-peek-offset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const offset = Number(btn.dataset.peekOffset);
          goToSlide(currentIndex + offset, { animate: true, direction: 1 });
        });
      });

      stageEl.querySelector('[data-open-event]')?.addEventListener('click', () => {
        if (options.onOpenEvent) options.onOpenEvent(ev.id);
      });

      stageEl.querySelector('[data-toggle-fav]')?.addEventListener('click', (e) => {
        if (options.onToggleFav) {
          const nowSaved = options.onToggleFav(ev.id);
          e.currentTarget.setAttribute('aria-pressed', nowSaved ? 'true' : 'false');
          e.currentTarget.innerHTML = `<span>${nowSaved ? '♥ W PLANIE' : '♡ DO PLANU'}</span>`;
        }
      });

      stageEl.querySelector('[data-slide-going]')?.addEventListener('click', (e) => {
        if (options.onToggleGoing) {
          const updated = options.onToggleGoing(ev);
          e.currentTarget.innerHTML = `<span>🔥 WYBIERAM SIĘ (${updated.count})</span>`;
        }
      });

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
      pauseBtn.innerHTML = isPaused ? '▶' : '❚❚';
    }

    prevBtn?.addEventListener('click', () => goToSlide(currentIndex - 1, { animate: true, direction: -1 }));
    nextBtn?.addEventListener('click', () => goToSlide(currentIndex + 1, { animate: true, direction: 1 }));
    pauseBtn?.addEventListener('click', () => {
      isPaused = !isPaused;
      updatePauseBtnUI();
    });
    randomBtn?.addEventListener('click', () => {
      let nextIdx = Math.floor(Math.random() * upcomingSlides.length);
      if (nextIdx === currentIndex) nextIdx = (currentIndex + 3) % upcomingSlides.length;
      goToSlide(nextIdx, { animate: true, direction: 1 });
    });

    shell.addEventListener('mouseenter', () => { isHovering = true; });
    shell.addEventListener('mouseleave', () => { isHovering = false; });
    shell.addEventListener('focusin', () => { isHovering = true; });
    shell.addEventListener('focusout', (e) => {
      if (!shell.contains(e.relatedTarget)) isHovering = false;
    });

    // 1:1 Pointer Drag Gesture with Rubber-Band & Velocity Threshold > 0.11 (Emil Kowalski gestures/SKILL.md)
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartTime = 0;
    let currentDx = 0;

    stageEl.addEventListener('pointerdown', (e) => {
      if (isDragging || e.target.closest('button, a')) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartTime = performance.now();
      currentDx = 0;
      stageEl.style.transition = 'none';
    });

    stageEl.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (Math.abs(dx) > Math.abs(dy) * 1.2 && Math.abs(dx) > 8) {
        // Rubber-band damping for smooth physical feel
        currentDx = dx * 0.42;
        stageEl.style.transform = `translate3d(${currentDx.toFixed(1)}px, 0, 0)`;
      }
    });

    function finishDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      const totalDx = e.clientX - dragStartX;
      const dt = Math.max(1, performance.now() - dragStartTime);
      const velocity = Math.abs(totalDx) / dt; // px/ms

      stageEl.style.transform = 'translate3d(0, 0, 0)';

      if (Math.abs(totalDx) >= 54 || (Math.abs(totalDx) > 18 && velocity > 0.11)) {
        if (totalDx < 0) goToSlide(currentIndex + 1, { animate: true, direction: 1 });
        else goToSlide(currentIndex - 1, { animate: true, direction: -1 });
      }
    }

    stageEl.addEventListener('pointerup', finishDrag);
    stageEl.addEventListener('pointercancel', () => {
      isDragging = false;
      stageEl.style.transform = 'translate3d(0, 0, 0)';
    });

    // Live 1-second ticker for countdown clock
    const clockInterval = setInterval(updateLiveCountdownClock, 1000);

    function tick(now) {
      const dt = Math.min(100, now - lastTick);
      lastTick = now;
      const overlayOpen = Boolean(document.querySelector('.modal-backdrop.is-open, .lightbox-backdrop.is-open, .cmd-backdrop.is-open'));

      if (!isPaused && !isHovering && !isDragging && !overlayOpen) {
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
      replayEntrance: () => renderStage({ animate: true, direction: 1 }),
      nextInstant: () => goToSlide(currentIndex + 1, { animate: false, direction: 1 }),
      prevInstant: () => goToSlide(currentIndex - 1, { animate: false, direction: -1 }),
      destroy: () => {
        if (rafId) cancelAnimationFrame(rafId);
        clearInterval(clockInterval);
      }
    };
  };
})();
