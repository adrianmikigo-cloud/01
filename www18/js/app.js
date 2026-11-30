/**
 * KociewieTeraz.pl (www18) — Główny kontroler portalu wydarzeń
 * Starogard Gdański · Powiat Starogardzki · Kociewie
 */

(function () {
  const FAV_STORAGE_KEY = 'kociewie_www18_favorites_v1';
  const THEME_STORAGE_KEY = 'kociewie_www18_theme_v1';

  // =========================================================================
  // Shared Theme Controller
  // =========================================================================
  const KociewieTheme = {
    init() {
      let saved = null;
      try {
        saved = localStorage.getItem(THEME_STORAGE_KEY);
      } catch (_) {}
      const theme = saved === 'dark' ? 'dark' : 'light';
      this.apply(theme);
      document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
          this.apply(next);
        });
      });
    },
    apply(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch (_) {}
      document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
        btn.innerHTML = theme === 'dark' ? '☀️ <span class="hide-xs">Jasny</span>' : '🌙 <span class="hide-xs">Nocny</span>';
        btn.setAttribute('aria-label', theme === 'dark' ? 'Przełącz na jasny motyw' : 'Przełącz na ciemny motyw');
      });
    }
  };
  window.KociewieTheme = KociewieTheme;

  // =========================================================================
  // Shared Favorites Controller
  // =========================================================================
  const KociewieFavorites = {
    _ids: null,
    _load() {
      if (this._ids) return this._ids;
      try {
        const raw = localStorage.getItem(FAV_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        this._ids = new Set(Array.isArray(parsed) ? parsed : []);
      } catch (_) {
        this._ids = new Set();
      }
      return this._ids;
    },
    _save() {
      try {
        localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify([...this._load()]));
      } catch (_) {}
      document.querySelectorAll('[data-fav-count]').forEach((el) => {
        el.textContent = String(this.count());
      });
    },
    has(id) {
      return this._load().has(id);
    },
    toggle(id) {
      const set = this._load();
      if (set.has(id)) set.delete(id);
      else set.add(id);
      this._save();
      return set.has(id);
    },
    allIds() {
      return [...this._load()];
    },
    count() {
      return this._load().size;
    }
  };
  window.KociewieFavorites = KociewieFavorites;

  // =========================================================================
  // Shared .ICS & Google Calendar Exporter
  // =========================================================================
  const KociewieICS = {
    googleUrl(ev) {
      const startClean = ev.startDate.replace(/-/g, '');
      const endDateObj = new Date(ev.endDate + 'T00:00:00Z');
      endDateObj.setUTCDate(endDateObj.getUTCDate() + 1);
      const endClean = endDateObj.toISOString().slice(0, 10).replace(/-/g, '');
      const details = `${ev.excerpt}\n\nMiejsce: ${ev.venue}, ${ev.address}\nŹródło: ${ev.sourceUrl}`;
      const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: ev.title,
        dates: `${startClean}/${endClean}`,
        details,
        location: `${ev.venue}, ${ev.address}`
      });
      return `https://www.google.com/calendar/render?${params.toString()}`;
    },
    download(ev) {
      const startClean = ev.startDate.replace(/-/g, '');
      const endDateObj = new Date(ev.endDate + 'T00:00:00Z');
      endDateObj.setUTCDate(endDateObj.getUTCDate() + 1);
      const endClean = endDateObj.toISOString().slice(0, 10).replace(/-/g, '');
      const desc = `${ev.excerpt} | Miejsce: ${ev.venue} (${ev.address}) | Źródło: ${ev.sourceUrl}`.replace(/[\r\n]+/g, ' ');
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//KociewieTeraz.pl//Starogard i Kociewie//PL',
        'BEGIN:VEVENT',
        `UID:${ev.id}@kociewieteraz.pl`,
        `DTSTAMP:20261130T120000Z`,
        `DTSTART;VALUE=DATE:${startClean}`,
        `DTEND;VALUE=DATE:${endClean}`,
        `SUMMARY:${ev.title}`,
        `LOCATION:${ev.venue}, ${ev.address}`,
        `DESCRIPTION:${desc}`,
        `URL:${ev.sourceUrl}`,
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${ev.id}.ics`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }
  };
  window.KociewieICS = KociewieICS;

  // =========================================================================
  // Shared Fullscreen Lightbox
  // =========================================================================
  const KociewieLightbox = {
    open(src, caption = '', fallbackSrc = '') {
      const backdrop = document.getElementById('posterLightbox');
      const img = document.getElementById('lightboxImage');
      const cap = document.getElementById('lightboxCaption');
      if (!backdrop || !img) return;
      img.dataset.fallback = fallbackSrc || '';
      img.src = src || fallbackSrc;
      img.alt = caption || 'Powiększony plakat wydarzenia';
      img.onerror = function () {
        if (this.dataset.fallback && this.src !== this.dataset.fallback) {
          this.src = this.dataset.fallback;
          this.dataset.fallback = '';
        }
      };
      if (cap) cap.textContent = caption;
      backdrop.classList.add('is-open');
      backdrop.setAttribute('aria-hidden', 'false');
    },
    close() {
      const backdrop = document.getElementById('posterLightbox');
      if (!backdrop) return;
      backdrop.classList.remove('is-open');
      backdrop.setAttribute('aria-hidden', 'true');
    }
  };
  window.KociewieLightbox = KociewieLightbox;

  // =========================================================================
  // Main Homepage Initialization (runs only when #eventsGridContainer exists)
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    KociewieTheme.init();
    document.querySelectorAll('[data-fav-count]').forEach((el) => {
      el.textContent = String(KociewieFavorites.count());
    });

    // Global Lightbox close bindings
    const lbBackdrop = document.getElementById('posterLightbox');
    if (lbBackdrop) {
      lbBackdrop.addEventListener('click', (e) => {
        if (e.target === lbBackdrop || e.target.closest('[data-close-lightbox]')) {
          KociewieLightbox.close();
        }
      });
    }

    // Check if we are on index.html
    const gridEl = document.getElementById('eventsGridContainer');
    if (!gridEl) return;

    const refDate = (window.KOCIEWIE_PORTAL_META && window.KOCIEWIE_PORTAL_META.referenceDate) || '2026-11-30';
    const events = window.KOCIEWIE_EVENTS || [];
    const towns = window.KOCIEWIE_TOWNS || [];
    const categories = window.KOCIEWIE_CATEGORIES || [];
    const videos = window.KOCIEWIE_VIDEOS || [];
    const sources = (window.KOCIEWIE_PORTAL_META && window.KOCIEWIE_PORTAL_META.sources) || [];

    // Read initial URL query params if linked from event.html (e.g. index.html?town=owidz)
    const params = new URLSearchParams(window.location.search);

    const state = {
      search: params.get('q') || '',
      town: params.get('town') || 'all',
      category: params.get('cat') || 'all',
      timeframe: params.get('when') || 'upcoming', // upcoming | week | december | 2027 | free | all
      sort: 'nearest', // nearest | starogard-first | title
      view: 'grid', // grid | list | calendar
      calYear: 2026,
      calMonth: 11, // 0-indexed: 11 = December 2026
      inspectedTown: params.get('town') && params.get('town') !== 'all' ? params.get('town') : 'starogard-gdanski'
    };

    let sliderInstance = null;

    // Initialize Nearest Upcoming Events Hero Slider
    if (window.initUpcomingSlider) {
      sliderInstance = window.initUpcomingSlider({
        onOpenEvent: (id) => openEventModal(id),
        onZoomImage: (src, cap, fb) => KociewieLightbox.open(src, cap, fb),
        onToggleFav: (id) => {
          const saved = KociewieFavorites.toggle(id);
          renderEvents();
          renderFavDrawer();
          return saved;
        }
      });
    }

    // Populate Town Select & Quick Gminy Strip
    const townSelect = document.getElementById('townFilterSelect');
    const gminyStrip = document.getElementById('gminyQuickStrip');
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortSelect');
    const catChipsContainer = document.getElementById('categoryChips');
    const timeframeContainer = document.getElementById('timeframeChips');
    const calendarContainer = document.getElementById('calendarViewContainer');
    const resultsSummaryEl = document.getElementById('resultsSummary');
    const resetFiltersBtn = document.getElementById('resetFiltersBtn');

    function countEventsForTown(slug) {
      if (slug === 'all') return events.length;
      return events.filter((e) => e.townSlug === slug).length;
    }

    function renderTownControls() {
      if (townSelect) {
        townSelect.innerHTML =
          `<option value="all">Wszystkie gminy Kociewia (${events.length})</option>` +
          towns
            .map((t) => `<option value="${t.slug}" ${state.town === t.slug ? 'selected' : ''}>${t.name} (${countEventsForTown(t.slug)})</option>`)
            .join('');
      }

      if (gminyStrip) {
        const pills = [
          { slug: 'all', label: 'Całe Kociewie & Starogard', count: events.length },
          ...towns.map((t) => ({ slug: t.slug, label: t.name, count: countEventsForTown(t.slug) }))
        ];
        gminyStrip.innerHTML = pills
          .map(
            (p) => `
              <button
                type="button"
                class="gmina-pill ${state.town === p.slug ? 'is-active' : ''}"
                data-gmina-pill="${p.slug}"
              >
                <span>${p.slug === 'starogard-gdanski' ? '★ ' : ''}${p.label}</span>
                <span class="gmina-pill__count">${p.count}</span>
              </button>
            `
          )
          .join('');

        gminyStrip.querySelectorAll('[data-gmina-pill]').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.town = btn.dataset.gminaPill;
            if (state.town !== 'all') state.inspectedTown = state.town;
            if (townSelect) townSelect.value = state.town;
            renderTownControls();
            renderEvents();
            renderKociewieMap();
          });
        });
      }
    }

    function renderCategoryChips() {
      if (!catChipsContainer) return;
      catChipsContainer.innerHTML = categories
        .map(
          (c) => `
            <button
              type="button"
              class="chip ${state.category === c.slug ? 'is-active' : ''}"
              data-cat-chip="${c.slug}"
            >
              <span aria-hidden="true">${c.icon}</span>
              <span>${c.label}</span>
            </button>
          `
        )
        .join('');

      catChipsContainer.querySelectorAll('[data-cat-chip]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.category = btn.dataset.catChip;
          renderCategoryChips();
          renderEvents();
        });
      });
    }

    const TIMEFRAMES = [
      { id: 'upcoming', label: 'Najbliższe / Nadchodzące' },
      { id: 'week', label: 'Dzisiaj i najbliższe 7 dni' },
      { id: 'december', label: 'Grudzień 2026' },
      { id: '2027', label: 'Styczeń – Wiosna 2027' },
      { id: 'free', label: 'Wstęp wolny' },
      { id: 'all', label: 'Wszystkie + Fotorelacje 2026' }
    ];

    function renderTimeframeChips() {
      if (!timeframeContainer) return;
      timeframeContainer.innerHTML = TIMEFRAMES.map(
        (tf) => `
          <button
            type="button"
            class="chip ${state.timeframe === tf.id ? 'is-active' : ''}"
            data-tf-chip="${tf.id}"
          >
            <span>${tf.label}</span>
          </button>
        `
      ).join('');

      timeframeContainer.querySelectorAll('[data-tf-chip]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.timeframe = btn.dataset.tfChip;
          renderTimeframeChips();
          renderEvents();
        });
      });
    }

    function getFilteredEvents() {
      const q = state.search.trim().toLowerCase();
      const filtered = events.filter((ev) => {
        if (state.town !== 'all' && ev.townSlug !== state.town) return false;
        if (state.category !== 'all' && ev.category !== state.category) return false;

        if (state.timeframe === 'upcoming') {
          if (ev.isFlagshipArchive || ev.endDate < refDate) return false;
        } else if (state.timeframe === 'week') {
          if (ev.isFlagshipArchive || ev.endDate < refDate) return false;
          const d = window.KociewieDateUtils.diffDays(ev.startDate, refDate);
          if (d > 7) return false;
        } else if (state.timeframe === 'december') {
          if (!(ev.startDate <= '2026-12-31' && ev.endDate >= '2026-12-01')) return false;
        } else if (state.timeframe === '2027') {
          if (ev.startDate < '2027-01-01') return false;
        } else if (state.timeframe === 'free') {
          if (!ev.isFree) return false;
        }

        if (q) {
          const hay = `${ev.title} ${ev.subtitle} ${ev.townName} ${ev.venue} ${ev.organizer} ${ev.excerpt} ${ev.categoryLabel}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      return filtered.sort((a, b) => {
        if (state.sort === 'title') {
          return a.title.localeCompare(b.title, 'pl');
        }
        if (state.sort === 'starogard-first') {
          const stgA = a.townSlug === 'starogard-gdanski' || a.townSlug === 'owidz' ? 0 : 1;
          const stgB = b.townSlug === 'starogard-gdanski' || b.townSlug === 'owidz' ? 0 : 1;
          if (stgA !== stgB) return stgA - stgB;
        }
        // Chronological: upcoming/ongoing first, archive last
        const archA = a.isFlagshipArchive ? 1 : 0;
        const archB = b.isFlagshipArchive ? 1 : 0;
        if (archA !== archB) return archA - archB;
        const effA = !a.isFlagshipArchive && a.startDate < refDate ? refDate : a.startDate;
        const effB = !b.isFlagshipArchive && b.startDate < refDate ? refDate : b.startDate;
        if (effA !== effB) return effA.localeCompare(effB);
        return a.startDate.localeCompare(b.startDate);
      });
    }

    function hasActiveFilters() {
      return state.search.trim() !== '' || state.town !== 'all' || state.category !== 'all' || state.timeframe !== 'upcoming';
    }

    function renderEvents() {
      const list = getFilteredEvents();

      if (resultsSummaryEl) {
        const townLabel =
          state.town === 'all'
            ? 'w Starogardzie Gdańskim i na Kociewiu'
            : `w lokalizacji: ${towns.find((t) => t.slug === state.town)?.name || state.town}`;
        resultsSummaryEl.innerHTML = `Wyświetlono <strong class="tabular-nums">${list.length}</strong> zweryfikowanych wydarzeń ${townLabel}`;
      }

      if (resetFiltersBtn) {
        resetFiltersBtn.hidden = !hasActiveFilters();
      }

      if (state.view === 'calendar') {
        gridEl.hidden = true;
        if (calendarContainer) {
          calendarContainer.hidden = false;
          renderCalendar(list);
        }
        return;
      }

      if (calendarContainer) calendarContainer.hidden = true;
      gridEl.hidden = false;
      gridEl.classList.toggle('is-list', state.view === 'list');

      if (!list.length) {
        gridEl.innerHTML = `
          <div style="grid-column: 1 / -1; text-align:center; padding: 3.2rem 1.5rem; background: var(--bg-surface); border-radius: var(--radius-lg); border: 1px dashed var(--border-strong);">
            <p style="font-family: var(--font-display); font-size: 1.35rem; margin: 0 0 0.5rem;">Brak wydarzeń spełniających wybrane kryteria</p>
            <p style="color: var(--text-secondary); margin: 0 0 1.2rem;">Spróbuj przełączyć zakres dat na „Wszystkie + Fotorelacje 2026” lub wyczyścić filtry gminy.</p>
            <button type="button" class="btn btn--primary" id="emptyResetBtn">Pokaż wszystkie nadchodzące na Kociewiu</button>
          </div>
        `;
        document.getElementById('emptyResetBtn')?.addEventListener('click', resetAllFilters);
        return;
      }

      gridEl.innerHTML = list
        .map((ev) => {
          const badge = window.KociewieDateUtils.computeCountdownBadge(ev, refDate);
          const isSaved = KociewieFavorites.has(ev.id);
          const isPortrait = ev.posterOrientation === 'portrait';

          return `
            <article class="event-card" data-event-id="${ev.id}">
              <div class="event-card__media" data-card-open="${ev.id}">
                <div class="event-card__media-blur" style="background-image: url('${ev.localPoster}')"></div>
                <img
                  class="event-card__img ${isPortrait ? 'is-portrait' : ''}"
                  src="${ev.remotePoster || ev.localPoster}"
                  data-fallback="${ev.localPoster}"
                  alt="Plakat / zdjęcie: ${ev.title}"
                  loading="lazy"
                  onload="if(this.previousElementSibling){this.previousElementSibling.style.backgroundImage='url(&quot;'+(this.currentSrc||this.src)+'&quot;)';}"
                  onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
                />
                <div class="event-card__top-badges">
                  <span class="card-pill card-pill--when tabular-nums ${badge.isToday ? 'is-today' : badge.isSoon ? 'is-soon' : ''}">${badge.text}</span>
                  <button
                    type="button"
                    class="event-card__fav ${isSaved ? 'is-saved' : ''}"
                    data-card-fav="${ev.id}"
                    aria-label="${isSaved ? 'Usuń z zapisanych' : 'Zapisz wydarzenie'}"
                    title="${isSaved ? 'Zapisano w ulubionych' : 'Dodaj do ulubionych'}"
                  >
                    ${isSaved ? '♥' : '♡'}
                  </button>
                </div>
                <div class="event-card__media-footer">
                  <span class="card-source-tag">${ev.sourceName}</span>
                  <button type="button" class="card-zoom-btn" data-card-zoom="${ev.id}">Plakat ⤢</button>
                </div>
              </div>

              <div class="event-card__body">
                <div class="event-card__kicker">
                  <span class="event-card__town">📍 ${ev.townName}</span>
                  <span class="event-card__cat">${ev.categoryLabel}</span>
                </div>

                <h3 class="event-card__title" data-card-open="${ev.id}">${ev.title}</h3>
                <p class="event-card__excerpt">${ev.excerpt}</p>

                <div class="event-card__details tabular-nums">
                  <div class="event-card__detail-row">
                    <span aria-hidden="true">📅</span>
                    <span><strong>${ev.displayDate}</strong> · ${ev.time}</span>
                  </div>
                  <div class="event-card__detail-row">
                    <span aria-hidden="true">🏛️</span>
                    <span title="${ev.venue}">${ev.venue}</span>
                  </div>
                </div>

                <div class="event-card__footer">
                  <span class="price-tag ${ev.isFree ? 'is-free' : ''}">${ev.priceText}</span>
                  <div class="card-actions">
                    <button type="button" class="card-btn" data-card-open="${ev.id}">Szczegóły</button>
                  </div>
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      // Bind card events
      gridEl.querySelectorAll('[data-card-open]').forEach((el) => {
        el.addEventListener('click', (e) => {
          if (e.target.closest('[data-card-fav], [data-card-zoom]')) return;
          openEventModal(el.dataset.cardOpen);
        });
      });

      gridEl.querySelectorAll('[data-card-fav]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = btn.dataset.cardFav;
          const saved = KociewieFavorites.toggle(id);
          btn.classList.toggle('is-saved', saved);
          btn.textContent = saved ? '♥' : '♡';
          renderFavDrawer();
          if (sliderInstance) sliderInstance.refreshCurrentSlide();
        });
      });

      gridEl.querySelectorAll('[data-card-zoom]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const ev = events.find((x) => x.id === btn.dataset.cardZoom);
          if (!ev) return;
          const cardImg = btn.closest('.event-card__media')?.querySelector('img');
          const activeSrc = (cardImg && (cardImg.currentSrc || cardImg.src)) || ev.remotePoster || ev.localPoster;
          KociewieLightbox.open(activeSrc, `${ev.title} — ${ev.venue} (${ev.sourceName})`, ev.localPoster);
        });
      });
    }

    // =========================================================================
    // Monthly Calendar View
    // =========================================================================
    function renderCalendar(filteredList) {
      if (!calendarContainer) return;
      const monthNames = [
        'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
        'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'
      ];
      const weekdays = ['Pon', 'Wto', 'Śro', 'Czw', 'Pią', 'Sob', 'Nie'];

      const firstDay = new Date(Date.UTC(state.calYear, state.calMonth, 1));
      const daysInMonth = new Date(Date.UTC(state.calYear, state.calMonth + 1, 0)).getUTCDate();
      // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
      const startOffset = (firstDay.getUTCDay() + 6) % 7;

      let cellsHtml = '';
      for (let i = 0; i < startOffset; i++) {
        cellsHtml += `<div class="cal-day is-empty"></div>`;
      }

      for (let d = 1; d <= daysInMonth; d++) {
        const ymd = `${state.calYear}-${String(state.calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const dayEvents = filteredList.filter((ev) => ev.startDate <= ymd && ev.endDate >= ymd);
        const isToday = ymd === refDate;

        cellsHtml += `
          <div class="cal-day ${isToday ? 'is-today' : ''}">
            <div class="cal-day__num tabular-nums">${d}${isToday ? ' · DZIŚ' : ''}</div>
            ${dayEvents
              .slice(0, 3)
              .map(
                (ev) => `
                  <button type="button" class="cal-event-pill" data-cal-event="${ev.id}" title="${ev.title} (${ev.townName})">
                    ${ev.townName.split(' ')[0]}: ${ev.title}
                  </button>
                `
              )
              .join('')}
            ${dayEvents.length > 3 ? `<span style="font-size:0.68rem;color:var(--text-muted);">+${dayEvents.length - 3} więcej</span>` : ''}
          </div>
        `;
      }

      calendarContainer.innerHTML = `
        <div class="calendar-view">
          <div class="calendar-header">
            <div>
              <span class="section-eyebrow">Widok miesięczny</span>
              <h3 class="calendar-month-title">${monthNames[state.calMonth]} ${state.calYear}</h3>
            </div>
            <div style="display:flex;gap:0.5rem;align-items:center;">
              <button type="button" class="btn btn--outline" id="calPrevMonth">← Poprzedni</button>
              <button type="button" class="btn btn--outline" id="calDecBtn">Grudzień 2026</button>
              <button type="button" class="btn btn--outline" id="calNextMonth">Następny →</button>
            </div>
          </div>
          <div class="calendar-grid-weekdays">
            ${weekdays.map((w) => `<div>${w}</div>`).join('')}
          </div>
          <div class="calendar-grid-days">
            ${cellsHtml}
          </div>
        </div>
      `;

      document.getElementById('calPrevMonth')?.addEventListener('click', () => {
        state.calMonth -= 1;
        if (state.calMonth < 0) {
          state.calMonth = 11;
          state.calYear -= 1;
        }
        renderCalendar(filteredList);
      });
      document.getElementById('calNextMonth')?.addEventListener('click', () => {
        state.calMonth += 1;
        if (state.calMonth > 11) {
          state.calMonth = 0;
          state.calYear += 1;
        }
        renderCalendar(filteredList);
      });
      document.getElementById('calDecBtn')?.addEventListener('click', () => {
        state.calYear = 2026;
        state.calMonth = 11;
        renderCalendar(filteredList);
      });

      calendarContainer.querySelectorAll('[data-cal-event]').forEach((btn) => {
        btn.addEventListener('click', () => openEventModal(btn.dataset.calEvent));
      });
    }

    // =========================================================================
    // Interactive Kociewie Map & Town Inspector
    // =========================================================================
    const mapPinsContainer = document.getElementById('kociewieMapPins');
    const townInspectorEl = document.getElementById('townInspectorCard');

    function renderKociewieMap() {
      if (mapPinsContainer) {
        mapPinsContainer.innerHTML = towns
          .map((t) => {
            const cnt = countEventsForTown(t.slug);
            const active = state.inspectedTown === t.slug;
            return `
              <button
                type="button"
                class="map-pin ${active ? 'is-active' : ''} ${t.isCapital ? 'is-capital' : ''}"
                style="left: ${t.mapX}%; top: ${t.mapY}%;"
                data-map-town="${t.slug}"
                aria-label="${t.name} — ${cnt} wydarzeń"
              >
                <span>${t.isCapital ? '★ ' : ''}${t.name.split('/')[0].trim()}</span>
                <span class="map-pin__badge tabular-nums">${cnt}</span>
              </button>
            `;
          })
          .join('');

        mapPinsContainer.querySelectorAll('[data-map-town]').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.inspectedTown = btn.dataset.mapTown;
            renderKociewieMap();
          });
        });
      }

      if (townInspectorEl) {
        const town = towns.find((t) => t.slug === state.inspectedTown) || towns[0];
        const townEvents = events
          .filter((e) => e.townSlug === town.slug)
          .sort((a, b) => a.startDate.localeCompare(b.startDate));

        townInspectorEl.innerHTML = `
          <img
            class="town-inspector__photo"
            src="${town.remotePhoto || town.coverPhoto}"
            data-fallback="${town.coverPhoto}"
            alt="${town.name}"
            onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
          />
          <div class="town-inspector__body">
            <div>
              <span class="section-eyebrow">${town.subregion}</span>
              <h3 style="margin:0.15rem 0; font-family:var(--font-display); font-size:1.5rem;">${town.name}</h3>
              <p style="margin:0.2rem 0 0; font-family:var(--font-mono); font-size:0.76rem; color:var(--text-muted);">${town.distanceFromStg}</p>
            </div>

            <p style="margin:0; font-size:0.86rem; color:var(--text-secondary);">
              <strong>Kluczowe miejsca i obiekty:</strong> ${town.landmarks}
            </p>

            <div style="border-top:1px solid var(--border-subtle); padding-top:0.7rem; display:flex; flex-direction:column; gap:0.45rem;">
              <span style="font-size:0.76rem; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:var(--text-muted);">
                Wydarzenia w tej lokalizacji (${townEvents.length}):
              </span>
              ${townEvents
                .slice(0, 4)
                .map(
                  (ev) => `
                    <button
                      type="button"
                      data-inspect-event="${ev.id}"
                      style="text-align:left; padding:0.45rem 0.65rem; border-radius:8px; background:var(--bg-page); border:1px solid var(--border-subtle); font-size:0.81rem; display:flex; justify-content:space-between; gap:0.5rem; align-items:center;"
                    >
                      <span style="font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${ev.title}</span>
                      <span class="tabular-nums" style="font-family:var(--font-mono); font-size:0.72rem; color:var(--accent-brick); flex-shrink:0;">${window.KociewieDateUtils.formatShortPolishDate(ev.startDate)}</span>
                    </button>
                  `
                )
                .join('')}
            </div>

            <div style="margin-top:auto; padding-top:0.5rem; display:flex; gap:0.5rem; flex-wrap:wrap;">
              <button type="button" class="btn btn--forest" id="filterByInspectedTownBtn" style="flex:1;">
                Pokaż wszystkie z: ${town.name.split('/')[0].trim()} (${townEvents.length})
              </button>
            </div>
          </div>
        `;

        townInspectorEl.querySelectorAll('[data-inspect-event]').forEach((btn) => {
          btn.addEventListener('click', () => openEventModal(btn.dataset.inspectEvent));
        });

        document.getElementById('filterByInspectedTownBtn')?.addEventListener('click', () => {
          state.town = town.slug;
          state.timeframe = 'all';
          if (townSelect) townSelect.value = town.slug;
          renderTownControls();
          renderTimeframeChips();
          renderEvents();
          document.getElementById('wydarzenia')?.scrollIntoView({ behavior: 'smooth' });
        });
      }
    }

    // =========================================================================
    // Multimedia, Plakaty & Scraped Portals Hub
    // =========================================================================
    function renderMultimediaHub() {
      const videoGridEl = document.getElementById('multimediaVideoGrid');
      const posterWallEl = document.getElementById('scrapedPosterWall');
      const sourcesGridEl = document.getElementById('scrapedSourcesGrid');

      if (videoGridEl) {
        videoGridEl.innerHTML = videos
          .map(
            (v) => `
              <article class="video-card">
                <a class="video-card__thumb-wrap" href="${v.videoUrl}" target="_blank" rel="noopener noreferrer" aria-label="Otwórz wideo: ${v.title}">
                  <img
                    class="video-card__thumb"
                    src="${v.remoteThumb || v.localThumb}"
                    data-fallback="${v.localThumb}"
                    alt="${v.title}"
                    loading="lazy"
                    onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
                  />
                  <div class="video-play-badge">
                    <div class="video-play-circle" aria-hidden="true">▶</div>
                  </div>
                </a>
                <div class="video-card__body">
                  <div style="display:flex;justify-content:space-between;gap:0.4rem;font-family:var(--font-mono);font-size:0.7rem;color:var(--accent-brick);font-weight:700;">
                    <span>${v.town}</span>
                    <span>${v.duration}</span>
                  </div>
                  <h3 class="video-card__title">${v.title}</h3>
                  <p style="margin:0;font-size:0.81rem;color:var(--text-secondary);line-height:1.48;">${v.description}</p>
                  <div style="margin-top:auto;padding-top:0.55rem;display:flex;gap:0.5rem;align-items:center;justify-content:space-between;">
                    <span style="font-size:0.72rem;color:var(--text-muted);">${v.source}</span>
                    <a href="${v.videoUrl}" target="_blank" rel="noopener noreferrer" style="font-size:0.78rem;font-weight:700;color:var(--accent-forest);">Oglądaj ↗</a>
                  </div>
                </div>
              </article>
            `
          )
          .join('');
      }

      if (posterWallEl) {
        const posterEvents = events.filter((e) => e.sliderFeatured || e.posterOrientation === 'portrait').slice(0, 12);
        posterWallEl.innerHTML = posterEvents
          .map(
            (ev) => `
              <button
                type="button"
                class="poster-tile"
                data-wall-poster="${ev.id}"
                aria-label="Powiększ plakat: ${ev.title}"
              >
                <img
                  src="${ev.remotePoster || ev.localPoster}"
                  data-fallback="${ev.localPoster}"
                  alt="${ev.title}"
                  loading="lazy"
                  onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
                />
                <span class="poster-tile__caption">${ev.townName.split(' ')[0]} · ${ev.title}</span>
              </button>
            `
          )
          .join('');

        posterWallEl.querySelectorAll('[data-wall-poster]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const ev = events.find((x) => x.id === btn.dataset.wallPoster);
            if (!ev) return;
            const img = btn.querySelector('img');
            const src = (img && (img.currentSrc || img.src)) || ev.remotePoster || ev.localPoster;
            KociewieLightbox.open(src, `${ev.title} — oficjalny materiał graficzny (${ev.sourceName})`, ev.localPoster);
          });
        });
      }

      if (sourcesGridEl) {
        sourcesGridEl.innerHTML = sources
          .map((s) => {
            const count = events.filter((e) => e.sourceId === s.id).length;
            return `
              <div class="source-card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
                  <span class="source-card__domain">${s.domain}</span>
                  <span class="price-tag is-free tabular-nums">${count} wyd.</span>
                </div>
                <strong style="font-size:0.96rem;">${s.name}</strong>
                <p style="margin:0;font-size:0.81rem;color:var(--text-secondary);line-height:1.48;">${s.description}</p>
                <div style="margin-top:auto;padding-top:0.55rem;display:flex;gap:0.65rem;flex-wrap:wrap;font-size:0.78rem;font-weight:700;">
                  <a href="${s.url}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-brick);">Portal źródłowy ↗</a>
                  ${s.youtubeUrl ? `<a href="${s.youtubeUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-forest);">Wideo / YouTube ↗</a>` : ''}
                </div>
              </div>
            `;
          })
          .join('');
      }
    }

    // =========================================================================
    // Rich Event Detail Modal
    // =========================================================================
    const modalBackdrop = document.getElementById('eventModalBackdrop');
    const modalContainer = document.getElementById('eventModalContent');

    function openEventModal(eventId) {
      const ev = events.find((x) => x.id === eventId);
      if (!ev || !modalBackdrop || !modalContainer) return;

      const badge = window.KociewieDateUtils.computeCountdownBadge(ev, refDate);
      const isSaved = KociewieFavorites.has(ev.id);
      const gallery = ev.gallery && ev.gallery.length ? ev.gallery : [{ remote: ev.remotePoster, local: ev.localPoster, caption: ev.title }];

      modalContainer.innerHTML = `
        <div class="event-modal__hero">
          <button type="button" class="modal-close-btn" data-close-modal aria-label="Zamknij okno">✕</button>
          <div class="event-modal__poster-box" id="modalMainPosterBox" title="Kliknij, aby otworzyć pełny ekran">
            <img
              id="modalPosterImg"
              src="${ev.remotePoster || ev.localPoster}"
              data-fallback="${ev.localPoster}"
              alt="${ev.title}"
              onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
            />
          </div>
          <div style="display:flex;flex-direction:column;gap:0.85rem;justify-content:center;">
            <div class="slider-badges">
              <span class="badge badge--countdown tabular-nums ${badge.isToday ? 'is-today' : ''}">${badge.text}</span>
              <span class="badge badge--town">📍 ${ev.townName}</span>
              <span class="badge badge--source">${ev.sourceName}</span>
            </div>
            <h2 style="margin:0;font-family:var(--font-display);font-size:clamp(1.4rem,2.4vw,2rem);line-height:1.18;">${ev.title}</h2>
            <p style="margin:0;color:rgba(247,244,236,0.82);font-size:0.95rem;">${ev.subtitle || ev.excerpt}</p>

            <div class="slider-meta-grid tabular-nums">
              <div class="slider-meta-item">
                <span class="slider-meta-item__label">Data i godzina</span>
                <span class="slider-meta-item__val">${ev.displayDate} · ${ev.time}</span>
              </div>
              <div class="slider-meta-item">
                <span class="slider-meta-item__label">Lokalizacja</span>
                <span class="slider-meta-item__val">${ev.venue}</span>
              </div>
              <div class="slider-meta-item">
                <span class="slider-meta-item__label">Adres</span>
                <span class="slider-meta-item__val">${ev.address}</span>
              </div>
              <div class="slider-meta-item">
                <span class="slider-meta-item__label">Bilety / Wstęp</span>
                <span class="slider-meta-item__val">${ev.priceText}</span>
              </div>
            </div>

            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
              ${
                ev.ticketUrl
                  ? `<a class="btn btn--primary" href="${ev.ticketUrl}" target="_blank" rel="noopener noreferrer">Kup bilet / Rezerwuj ↗</a>`
                  : ''
              }
              <a class="btn btn--glass" href="${ev.sourceUrl}" target="_blank" rel="noopener noreferrer">Oryginalny wpis (${ev.sourceName}) ↗</a>
              <a class="btn btn--glass" href="event.html?id=${encodeURIComponent(ev.id)}">Otwórz osobną stronę →</a>
              <button type="button" class="btn btn--glass" id="modalFavBtn">${isSaved ? '♥ Zapisano' : '♡ Zapisz'}</button>
            </div>
          </div>
        </div>

        <div class="event-modal__content">
          <div>
            <span class="section-eyebrow">Pełny opis z portalu źródłowego</span>
            <h3 style="margin:0.15rem 0 0.85rem;font-family:var(--font-display);font-size:1.35rem;">O wydarzeniu</h3>
            ${(ev.description || [ev.excerpt])
              .map((p) => `<p style="margin:0 0 0.9rem;color:var(--text-secondary);line-height:1.68;">${p}</p>`)
              .join('')}

            ${
              ev.highlights && ev.highlights.length
                ? `
                  <h4 style="margin:1.25rem 0 0.6rem;font-size:0.95rem;">Najważniejsze punkty programu i informacje:</h4>
                  <ul style="margin:0;padding-left:1.2rem;color:var(--text-secondary);display:flex;flex-direction:column;gap:0.4rem;">
                    ${ev.highlights.map((h) => `<li>${h}</li>`).join('')}
                  </ul>
                `
                : ''
            }

            <h4 style="margin:1.4rem 0 0.5rem;font-size:0.95rem;">Pobrane plakaty, grafiki i zdjęcia (${gallery.length}):</h4>
            <div class="modal-gallery-strip">
              ${gallery
                .map(
                  (g, idx) => `
                    <button type="button" class="modal-gallery-thumb" data-modal-gal="${idx}" title="${g.caption || ev.title}">
                      <img
                        src="${g.remote || g.local}"
                        data-fallback="${g.local}"
                        alt="${g.caption || ev.title}"
                        onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
                      />
                    </button>
                  `
                )
                .join('')}
            </div>
          </div>

          <aside style="display:flex;flex-direction:column;gap:1rem;">
            <div style="padding:1.1rem;border-radius:var(--radius-md);background:var(--bg-subtle);border:1px solid var(--border-subtle);">
              <span class="section-eyebrow">Dodaj do kalendarza</span>
              <p style="margin:0.25rem 0 0.85rem;font-size:0.83rem;color:var(--text-secondary);">Zapisz termin wydarzenia w telefonie lub kalendarzu Google / Apple / Outlook.</p>
              <div style="display:flex;flex-direction:column;gap:0.5rem;">
                <button type="button" class="btn btn--forest" id="modalDownloadIcsBtn" style="width:100%;">📅 Pobierz plik .ICS</button>
                <a class="btn btn--outline" href="${KociewieICS.googleUrl(ev)}" target="_blank" rel="noopener noreferrer" style="width:100%;">Kalendarz Google ↗</a>
              </div>
            </div>

            <div style="padding:1.1rem;border-radius:var(--radius-md);background:var(--bg-page);border:1px solid var(--border-subtle);">
              <span class="section-eyebrow">Multimedia i linki</span>
              <div style="display:flex;flex-direction:column;gap:0.5rem;margin-top:0.55rem;">
                ${(ev.multimedia || [])
                  .map(
                    (m) => `
                      <a
                        href="${m.url}"
                        target="_blank"
                        rel="noopener noreferrer"
                        style="padding:0.55rem 0.75rem;border-radius:10px;background:var(--bg-surface);border:1px solid var(--border-subtle);font-size:0.82rem;font-weight:600;display:flex;justify-content:space-between;align-items:center;"
                      >
                        <span>${m.type === 'video' ? '🎬 ' : m.type === 'ticket' ? '🎟️ ' : '🔗 '}${m.label}</span>
                        <span>↗</span>
                      </a>
                    `
                  )
                  .join('')}
              </div>
            </div>

            <div style="padding:1rem;border-radius:var(--radius-md);border:1px solid var(--border-subtle);font-size:0.81rem;color:var(--text-secondary);">
              <strong>Organizator:</strong><br/>${ev.organizer}<br/><br/>
              <strong>Zweryfikowane źródło regionalne:</strong><br/>
              <a href="${ev.sourceUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-brick);font-weight:700;word-break:break-all;">${ev.sourceName} ↗</a>
            </div>
          </aside>
        </div>
      `;

      modalBackdrop.classList.add('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'false');

      modalContainer.querySelector('[data-close-modal]')?.addEventListener('click', closeEventModal);
      document.getElementById('modalMainPosterBox')?.addEventListener('click', () => {
        const img = document.getElementById('modalPosterImg');
        KociewieLightbox.open((img && (img.currentSrc || img.src)) || ev.localPoster, `${ev.title} (${ev.sourceName})`, ev.localPoster);
      });

      modalContainer.querySelectorAll('[data-modal-gal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const g = gallery[Number(btn.dataset.modalGal)];
          const img = btn.querySelector('img');
          KociewieLightbox.open((img && (img.currentSrc || img.src)) || g.local, g.caption || ev.title, g.local);
        });
      });

      document.getElementById('modalDownloadIcsBtn')?.addEventListener('click', () => KociewieICS.download(ev));

      document.getElementById('modalFavBtn')?.addEventListener('click', (e) => {
        const saved = KociewieFavorites.toggle(ev.id);
        e.currentTarget.textContent = saved ? '♥ Zapisano' : '♡ Zapisz';
        renderEvents();
        renderFavDrawer();
        if (sliderInstance) sliderInstance.refreshCurrentSlide();
      });
    }

    function closeEventModal() {
      if (!modalBackdrop) return;
      modalBackdrop.classList.remove('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'true');
    }

    modalBackdrop?.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeEventModal();
    });

    // =========================================================================
    // Favorites Drawer
    // =========================================================================
    const favDrawerBackdrop = document.getElementById('favDrawerBackdrop');
    const favListEl = document.getElementById('favDrawerList');

    function renderFavDrawer() {
      if (!favListEl) return;
      const ids = KociewieFavorites.allIds();
      const savedEvents = ids.map((id) => events.find((e) => e.id === id)).filter(Boolean);

      if (!savedEvents.length) {
        favListEl.innerHTML = `
          <div style="text-align:center;padding:2.5rem 1rem;color:var(--text-muted);font-size:0.9rem;">
            Nie zapisano jeszcze żadnych wydarzeń.<br/>Kliknij ikonę <strong>♡</strong> przy wybranym wydarzeniu ze Starogardu lub Kociewia, aby mieć je zawsze pod ręką.
          </div>
        `;
        return;
      }

      favListEl.innerHTML = savedEvents
        .map(
          (ev) => `
            <div class="fav-item">
              <img
                src="${ev.remotePoster || ev.localPoster}"
                data-fallback="${ev.localPoster}"
                alt=""
                onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
              />
              <div style="min-width:0;flex:1;">
                <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--accent-brick);font-weight:700;">${ev.displayDate} · ${ev.townName}</div>
                <button type="button" data-fav-open="${ev.id}" style="text-align:left;font-weight:700;font-size:0.86rem;display:block;width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  ${ev.title}
                </button>
                <div style="font-size:0.74rem;color:var(--text-muted);">${ev.venue}</div>
              </div>
              <button type="button" data-fav-remove="${ev.id}" aria-label="Usuń z ulubionych" style="padding:0.35rem;color:var(--text-muted);">✕</button>
            </div>
          `
        )
        .join('');

      favListEl.querySelectorAll('[data-fav-open]').forEach((btn) => {
        btn.addEventListener('click', () => {
          closeFavDrawer();
          openEventModal(btn.dataset.favOpen);
        });
      });

      favListEl.querySelectorAll('[data-fav-remove]').forEach((btn) => {
        btn.addEventListener('click', () => {
          KociewieFavorites.toggle(btn.dataset.favRemove);
          renderFavDrawer();
          renderEvents();
          if (sliderInstance) sliderInstance.refreshCurrentSlide();
        });
      });
    }

    function openFavDrawer() {
      renderFavDrawer();
      favDrawerBackdrop?.classList.add('is-open');
      favDrawerBackdrop?.setAttribute('aria-hidden', 'false');
    }

    function closeFavDrawer() {
      favDrawerBackdrop?.classList.remove('is-open');
      favDrawerBackdrop?.setAttribute('aria-hidden', 'true');
    }

    document.querySelectorAll('[data-open-fav-drawer]').forEach((btn) => {
      btn.addEventListener('click', openFavDrawer);
    });
    document.querySelectorAll('[data-close-fav-drawer]').forEach((btn) => {
      btn.addEventListener('click', closeFavDrawer);
    });
    favDrawerBackdrop?.addEventListener('click', (e) => {
      if (e.target === favDrawerBackdrop) closeFavDrawer();
    });

    // =========================================================================
    // Toolbar Input & Keyboard Listeners
    // =========================================================================
    function resetAllFilters() {
      state.search = '';
      state.town = 'all';
      state.category = 'all';
      state.timeframe = 'upcoming';
      if (searchInput) searchInput.value = '';
      if (townSelect) townSelect.value = 'all';
      renderTownControls();
      renderCategoryChips();
      renderTimeframeChips();
      renderEvents();
    }

    if (searchInput) {
      searchInput.value = state.search;
      searchInput.addEventListener('input', (e) => {
        state.search = e.target.value;
        renderEvents();
      });
    }

    townSelect?.addEventListener('change', (e) => {
      state.town = e.target.value;
      if (state.town !== 'all') state.inspectedTown = state.town;
      renderTownControls();
      renderEvents();
      renderKociewieMap();
    });

    sortSelect?.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderEvents();
    });

    resetFiltersBtn?.addEventListener('click', resetAllFilters);

    document.querySelectorAll('[data-view-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view = btn.dataset.viewMode;
        document.querySelectorAll('[data-view-mode]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderEvents();
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        KociewieLightbox.close();
        closeEventModal();
        closeFavDrawer();
      } else if (e.key === '/' && document.activeElement !== searchInput) {
        const tag = document.activeElement && document.activeElement.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          searchInput?.focus();
        }
      }
    });

    // Initial render
    renderTownControls();
    renderCategoryChips();
    renderTimeframeChips();
    renderEvents();
    renderKociewieMap();
    renderMultimediaHub();
  });
})();
