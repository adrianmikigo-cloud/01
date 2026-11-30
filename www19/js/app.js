/**
 * KociewieTeraz.pl LIVE (www19) — Główny silnik aplikacji
 * 5 Styli × 5 Palet Kolorów · Herby 11 Instytucji · Kreator Trasy · Paleta Ctrl+K · Sonner Toasts
 * Zbudowany zgodnie z metodyką Emil Kowalski Design Engineering
 */

(function () {
  const FAV_KEY = 'kociewie_www19_favs_v1';
  const GOING_KEY = 'kociewie_www19_going_v1';
  const STYLE_KEY = 'kociewie_www19_style_v1';
  const PALETTE_KEY = 'kociewie_www19_palette_v1';

  // =========================================================================
  // 1. Sonner-style Toast System (400ms ease, symmetric bottom slide)
  // =========================================================================
  const KociewieToast = {
    show(message, icon = '✦') {
      const host = document.getElementById('sonnerToaster');
      if (!host) return;
      const el = document.createElement('div');
      el.className = 'sonner-toast';
      el.innerHTML = `<span style="color:var(--accent-primary);font-size:1rem;">${icon}</span><span>${message}</span>`;
      host.appendChild(el);

      // Keep max 3 visible toasts
      const all = host.querySelectorAll('.sonner-toast');
      if (all.length > 3) all[0].remove();

      requestAnimationFrame(() => {
        requestAnimationFrame(() => el.classList.add('is-mounted'));
      });

      const dismiss = () => {
        el.classList.remove('is-mounted');
        setTimeout(() => el.remove(), 400);
      };

      // Swipe-down to dismiss (symmetric with bottom entrance)
      let startY = null;
      el.addEventListener('pointerdown', (e) => { startY = e.clientY; });
      el.addEventListener('pointerup', (e) => {
        if (startY !== null && e.clientY - startY > 24) dismiss();
        startY = null;
      });

      setTimeout(dismiss, 3100);
    }
  };
  window.KociewieToast = KociewieToast;

  // =========================================================================
  // 2. Studio 5 Styli × 5 Palet Kolorów + Emil Kowalski .proto-picker
  // =========================================================================
  const KociewieStudio = {
    style: 'spatial',
    palette: 'wierzyca-night',
    init(onReplay) {
      const styles = window.KOCIEWIE_STYLES || [];
      const palettes = window.KOCIEWIE_PALETTES || [];
      const params = new URLSearchParams(window.location.search);

      let savedStyle = params.get('style') || params.get('v');
      let savedPalette = params.get('palette');
      try {
        if (!savedStyle) savedStyle = localStorage.getItem(STYLE_KEY);
        if (!savedPalette) savedPalette = localStorage.getItem(PALETTE_KEY);
      } catch (_) {}

      if (styles.some((s) => s.id === savedStyle)) this.style = savedStyle;
      if (palettes.some((p) => p.id === savedPalette)) this.palette = savedPalette;

      this.renderPicker(onReplay);
      this.renderStudioPanel();
      this.applyStyle(this.style, false);
      this.applyPalette(this.palette, false);

      // Enable sliding highlight transition AFTER first paint (PICKER.md contract)
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.getElementById('protoPicker')?.setAttribute('data-ready', '');
        });
      });

      // Toggle Header Studio Panel
      document.querySelectorAll('[data-toggle-studio]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const panel = document.getElementById('designStudioBar');
          if (!panel) return;
          panel.hidden = !panel.hidden;
        });
      });

      window.addEventListener('resize', () => this.syncPickerHighlight());
    },

    applyStyle(styleId, notify = true) {
      const styles = window.KOCIEWIE_STYLES || [];
      const found = styles.find((s) => s.id === styleId);
      if (!found) return;
      this.style = styleId;
      // Instant 0ms switch on document (Emil Kowalski frequency rule!)
      document.documentElement.setAttribute('data-style', styleId);
      try { localStorage.setItem(STYLE_KEY, styleId); } catch (_) {}

      document.querySelectorAll('[data-style-btn]').forEach((btn) => {
        const active = btn.dataset.styleBtn === styleId;
        btn.classList.toggle('is-active', active);
        if (btn.classList.contains('proto-picker-item')) {
          if (active) {
            btn.setAttribute('data-active', '');
            btn.setAttribute('aria-current', 'true');
          } else {
            btn.removeAttribute('data-active');
            btn.removeAttribute('aria-current');
          }
        }
      });

      this.syncPickerHighlight();
      if (notify) {
        KociewieToast.show(`STYL ${found.num}: ${found.name.toUpperCase()}`, '◈');
      }
      if (window.KociewieSyncCategoryClip) {
        requestAnimationFrame(() => window.KociewieSyncCategoryClip());
      }
    },

    applyPalette(paletteId, notify = true) {
      const palettes = window.KOCIEWIE_PALETTES || [];
      const found = palettes.find((p) => p.id === paletteId);
      if (!found) return;
      this.palette = paletteId;
      document.documentElement.setAttribute('data-palette', paletteId);
      try { localStorage.setItem(PALETTE_KEY, paletteId); } catch (_) {}

      document.querySelectorAll('[data-palette-btn]').forEach((btn) => {
        const active = btn.dataset.paletteBtn === paletteId;
        btn.classList.toggle('is-active', active);
        if (active) btn.setAttribute('data-active', '');
        else btn.removeAttribute('data-active');
      });

      if (notify) {
        KociewieToast.show(`PALETA: ${found.name.toUpperCase()}`, '🎨');
      }
    },

    syncPickerHighlight() {
      const picker = document.getElementById('protoPicker');
      const hl = document.getElementById('protoPickerHighlight');
      if (!picker || !hl) return;
      const activeBtn = picker.querySelector('.proto-picker-item[data-active]');
      if (!activeBtn) return;
      hl.style.width = `${activeBtn.offsetWidth}px`;
      hl.style.transform = `translate3d(${activeBtn.offsetLeft}px, 0, 0)`;
    },

    renderPicker(onReplay) {
      const picker = document.getElementById('protoPicker');
      if (!picker) return;
      const styles = window.KOCIEWIE_STYLES || [];
      const palettes = window.KOCIEWIE_PALETTES || [];

      picker.innerHTML = `
        <span class="proto-picker-highlight" id="protoPickerHighlight" aria-hidden="true"></span>
        ${styles
          .map(
            (s) => `
              <button
                type="button"
                class="proto-picker-item"
                data-style-btn="${s.id}"
                title="Styl ${s.num}: ${s.name} — ${s.axis} (klawisz ${Number(s.num)})"
              >
                ${s.short}
              </button>
            `
          )
          .join('')}
        <span class="proto-picker-divider" aria-hidden="true"></span>
        ${palettes
          .map(
            (p) => `
              <button
                type="button"
                class="proto-picker-swatch"
                data-palette-btn="${p.id}"
                style="background: linear-gradient(135deg, ${p.swatches[1]} 50%, ${p.swatches[2]} 50%);"
                aria-label="Paleta kolorów: ${p.name} (klawisz ${p.key})"
                title="Paleta: ${p.name} (klawisz ${p.key})"
              ></button>
            `
          )
          .join('')}
        <span class="proto-picker-divider" aria-hidden="true"></span>
        <button type="button" class="proto-picker-item proto-picker-replay" id="protoReplayBtn" aria-label="Odtwórz animację sceny (R)" title="Odtwórz przejście sceny (R)">↻</button>
      `;

      picker.querySelectorAll('[data-style-btn]').forEach((btn) => {
        btn.addEventListener('click', () => this.applyStyle(btn.dataset.styleBtn, true));
      });
      picker.querySelectorAll('[data-palette-btn]').forEach((btn) => {
        btn.addEventListener('click', () => this.applyPalette(btn.dataset.paletteBtn, true));
      });
      document.getElementById('protoReplayBtn')?.addEventListener('click', () => {
        if (onReplay) onReplay();
      });
    },

    renderStudioPanel() {
      const styleHost = document.getElementById('studioStyleButtons');
      const paletteHost = document.getElementById('studioPaletteButtons');
      const styles = window.KOCIEWIE_STYLES || [];
      const palettes = window.KOCIEWIE_PALETTES || [];

      if (styleHost) {
        styleHost.innerHTML = styles
          .map(
            (s) => `
              <button type="button" class="studio-chip" data-style-btn="${s.id}" title="${s.desc}">
                <span style="font-family:var(--font-mono);opacity:0.75;">${s.num}</span>
                <span>${s.name}</span>
              </button>
            `
          )
          .join('');
        styleHost.querySelectorAll('[data-style-btn]').forEach((btn) => {
          btn.addEventListener('click', () => this.applyStyle(btn.dataset.styleBtn, true));
        });
      }

      if (paletteHost) {
        paletteHost.innerHTML = palettes
          .map(
            (p) => `
              <button type="button" class="studio-chip" data-palette-btn="${p.id}">
                <span class="palette-dots">
                  <i style="background:${p.swatches[0]}"></i>
                  <i style="background:${p.swatches[1]}"></i>
                  <i style="background:${p.swatches[2]}"></i>
                </span>
                <span>${p.name}</span>
              </button>
            `
          )
          .join('');
        paletteHost.querySelectorAll('[data-palette-btn]').forEach((btn) => {
          btn.addEventListener('click', () => this.applyPalette(btn.dataset.paletteBtn, true));
        });
      }
    }
  };
  window.KociewieStudio = KociewieStudio;

  // =========================================================================
  // 3. Społecznościowy Licznik „🔥 Wybieram się!”
  // =========================================================================
  const KociewieGoing = {
    _set: null,
    _load() {
      if (this._set) return this._set;
      try {
        const raw = localStorage.getItem(GOING_KEY);
        this._set = new Set(raw ? JSON.parse(raw) : []);
      } catch (_) {
        this._set = new Set();
      }
      return this._set;
    },
    baseCount(ev) {
      let hash = 0;
      for (let i = 0; i < ev.id.length; i++) hash = (hash * 31 + ev.id.charCodeAt(i)) % 140;
      const bonus = ev.townSlug === 'starogard-gdanski' || ev.townSlug === 'owidz' ? 68 : 34;
      return bonus + hash;
    },
    info(ev) {
      const going = this._load().has(ev.id);
      return { going, count: this.baseCount(ev) + (going ? 1 : 0) };
    },
    toggle(ev) {
      const s = this._load();
      if (s.has(ev.id)) s.delete(ev.id);
      else s.add(ev.id);
      try { localStorage.setItem(GOING_KEY, JSON.stringify([...s])); } catch (_) {}
      const res = this.info(ev);
      KociewieToast.show(
        res.going ? `DOŁĄCZYŁEŚ: ${ev.title.slice(0, 36).toUpperCase()}…` : 'COFNIĘTO DEKLARACJĘ UDZIAŁU',
        '🔥'
      );
      return res;
    }
  };
  window.KociewieGoing = KociewieGoing;

  // =========================================================================
  // 4. Zapisane Wydarzenia / Moja Trasa po Kociewiu
  // =========================================================================
  const KociewieFavorites = {
    _ids: null,
    _load() {
      if (this._ids) return this._ids;
      try {
        const raw = localStorage.getItem(FAV_KEY);
        this._ids = new Set(raw ? JSON.parse(raw) : []);
      } catch (_) {
        this._ids = new Set();
      }
      return this._ids;
    },
    _save() {
      try { localStorage.setItem(FAV_KEY, JSON.stringify([...this._load()])); } catch (_) {}
      document.querySelectorAll('[data-fav-count]').forEach((el) => {
        el.textContent = String(this.count());
      });
    },
    has(id) {
      return this._load().has(id);
    },
    toggle(id) {
      const set = this._load();
      const added = !set.has(id);
      if (added) set.add(id);
      else set.delete(id);
      this._save();
      KociewieToast.show(added ? 'DODANO DO TWOJEJ TRASY NA KOCIEWIU' : 'USUNIĘTO Z TWOJEJ TRASY', added ? '♥' : '✕');
      return added;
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
  // 5. Eksport Pojedynczy i Zbiorczy .ICS + Google Calendar
  // =========================================================================
  const KociewieICS = {
    googleUrl(ev) {
      const startClean = ev.startDate.replace(/-/g, '');
      const endObj = new Date(ev.endDate + 'T00:00:00Z');
      endObj.setUTCDate(endObj.getUTCDate() + 1);
      const endClean = endObj.toISOString().slice(0, 10).replace(/-/g, '');
      const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: ev.title,
        dates: `${startClean}/${endClean}`,
        details: `${ev.excerpt}\n\nMiejsce: ${ev.venue}, ${ev.address}\nŹródło: ${ev.sourceUrl}`,
        location: `${ev.venue}, ${ev.address}`
      });
      return `https://www.google.com/calendar/render?${params.toString()}`;
    },
    _vevent(ev) {
      const startClean = ev.startDate.replace(/-/g, '');
      const endObj = new Date(ev.endDate + 'T00:00:00Z');
      endObj.setUTCDate(endObj.getUTCDate() + 1);
      const endClean = endObj.toISOString().slice(0, 10).replace(/-/g, '');
      const desc = `${ev.excerpt} | Miejsce: ${ev.venue} (${ev.address}) | Źródło: ${ev.sourceUrl}`.replace(/[\r\n]+/g, ' ');
      return [
        'BEGIN:VEVENT',
        `UID:${ev.id}@kociewieteraz.pl`,
        `DTSTAMP:20261130T120000Z`,
        `DTSTART;VALUE=DATE:${startClean}`,
        `DTEND;VALUE=DATE:${endClean}`,
        `SUMMARY:${ev.title}`,
        `LOCATION:${ev.venue}, ${ev.address}`,
        `DESCRIPTION:${desc}`,
        `URL:${ev.sourceUrl}`,
        'END:VEVENT'
      ].join('\r\n');
    },
    download(ev) {
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KociewieTeraz.pl LIVE//PL', this._vevent(ev), 'END:VCALENDAR'].join('\r\n');
      this._triggerDownload(ics, `${ev.id}.ics`);
      KociewieToast.show('POBRANO PLIK KALENDARZA .ICS', '📅');
    },
    downloadBundle(evList) {
      if (!evList.length) return;
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//KociewieTeraz.pl Moja Trasa//PL',
        ...evList.map((e) => this._vevent(e)),
        'END:VCALENDAR'
      ].join('\r\n');
      this._triggerDownload(ics, 'moja-trasa-kociewie.ics');
      KociewieToast.show(`WYEKSPORTOWANO ${evList.length} WYDARZEŃ DO .ICS`, '📅');
    },
    _triggerDownload(content, filename) {
      const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }
  };
  window.KociewieICS = KociewieICS;

  // =========================================================================
  // 6. Fullscreen Poster Lightbox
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
        if (this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)) {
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
  // 7. Inicjalizacja Strony Głównej i Podstrony
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-fav-count]').forEach((el) => {
      el.textContent = String(KociewieFavorites.count());
    });

    const lbBackdrop = document.getElementById('posterLightbox');
    lbBackdrop?.addEventListener('click', (e) => {
      if (e.target === lbBackdrop || e.target.closest('[data-close-lightbox]')) {
        KociewieLightbox.close();
      }
    });

    let sliderInstance = null;

    KociewieStudio.init(() => {
      if (sliderInstance && sliderInstance.replayEntrance) {
        sliderInstance.replayEntrance();
        KociewieToast.show('ODTWORZONO PRZEJŚCIE SCENY', '↻');
      }
    });

    // Mount Regional Skyline SVG if placeholder exists
    const skylineEl = document.getElementById('kociewieSkylineMount');
    if (skylineEl && window.KOCIEWIE_SKYLINE_SVG) {
      skylineEl.innerHTML = window.KOCIEWIE_SKYLINE_SVG;
    }

    const events = window.KOCIEWIE_EVENTS || [];
    const towns = window.KOCIEWIE_TOWNS || [];
    const categories = window.KOCIEWIE_CATEGORIES || [];
    const institutions = window.KOCIEWIE_INSTITUTIONS || [];
    const videos = window.KOCIEWIE_VIDEOS || [];
    const sources = (window.KOCIEWIE_PORTAL_META && window.KOCIEWIE_PORTAL_META.sources) || [];
    const refDate = (window.KOCIEWIE_PORTAL_META && window.KOCIEWIE_PORTAL_META.referenceDate) || '2026-11-30';

    // Populate Live Regional Pulse Marquee (both index.html & event.html)
    const marqueeTrack = document.getElementById('pulseMarqueeTrack');
    if (marqueeTrack && events.length) {
      const upcomingTop = events
        .filter((e) => !e.isFlagshipArchive && e.endDate >= refDate)
        .slice(0, 10);
      const buildItems = () =>
        upcomingTop
          .map((e) => {
            const inst = window.resolveEventInstitution ? window.resolveEventInstitution(e) : null;
            return `<a href="event.html?id=${encodeURIComponent(e.id)}" class="pulse-item">
              <span style="color:var(--accent-hot)">◆</span>
              <strong>${e.displayDate}</strong>
              <span>·</span>
              <strong>${e.townName}</strong>
              <span>— ${e.title.toUpperCase()} (${inst ? inst.code : e.venue})</span>
            </a>`;
          })
          .join('');
      marqueeTrack.innerHTML = buildItems() + buildItems();
    }

    // Stop here if we are on standalone event.html
    const gridEl = document.getElementById('eventsGridContainer');
    if (!gridEl) return;

    const params = new URLSearchParams(window.location.search);
    const state = {
      search: params.get('q') || '',
      town: params.get('town') || 'all',
      institution: 'all',
      category: params.get('cat') || 'all',
      timeframe: params.get('when') || 'upcoming',
      sort: 'nearest',
      view: 'grid',
      calYear: 2026,
      calMonth: 11,
      inspectedTown: params.get('town') && params.get('town') !== 'all' ? params.get('town') : 'starogard-gdanski'
    };

    // Init 3D Slider
    if (window.initUpcomingSlider) {
      sliderInstance = window.initUpcomingSlider({
        onOpenEvent: (id) => openEventModal(id),
        onZoomImage: (src, cap, fb) => KociewieLightbox.open(src, cap, fb),
        onToggleFav: (id) => {
          const saved = KociewieFavorites.toggle(id);
          renderEvents();
          renderFavDrawer();
          return saved;
        },
        onToggleGoing: (ev) => {
          const res = KociewieGoing.toggle(ev);
          renderEvents();
          return res;
        }
      });
    }

    const townSelect = document.getElementById('townFilterSelect');
    const gminyStrip = document.getElementById('gminyQuickStrip');
    const instStrip = document.getElementById('institutionsStrip');
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortSelect');
    const clipTabsHost = document.getElementById('clipCategoryTabs');
    const timeframeHost = document.getElementById('timeframeChips');
    const calendarContainer = document.getElementById('calendarViewContainer');
    const resultsSummaryEl = document.getElementById('resultsSummary');
    const resetFiltersBtn = document.getElementById('resetFiltersBtn');

    function countEventsForTown(slug) {
      return slug === 'all' ? events.length : events.filter((e) => e.townSlug === slug).length;
    }

    function countEventsForInst(instId) {
      return events.filter((e) => window.resolveEventInstitution(e)?.id === instId).length;
    }

    // 11 Local Institutions Strip with Custom Vector Crests
    function renderInstitutionsStrip() {
      if (!instStrip) return;
      instStrip.innerHTML = institutions
        .map((inst) => {
          const cnt = countEventsForInst(inst.id);
          const active = state.institution === inst.id;
          return `
            <button
              type="button"
              class="inst-card ${active ? 'is-active' : ''}"
              data-inst-card="${inst.id}"
              title="Filtruj wydarzenia: ${inst.name}"
            >
              <span class="inst-card__emblem" style="color:${inst.color}">${inst.svg}</span>
              <span style="min-width:0;flex:1;">
                <span class="inst-card__code">${inst.code}</span>
                <span class="inst-card__sub">${inst.town}</span>
              </span>
              <span class="gmina-pill__count tabular-nums">${cnt}</span>
            </button>
          `;
        })
        .join('');

      instStrip.querySelectorAll('[data-inst-card]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.instCard;
          state.institution = state.institution === id ? 'all' : id;
          if (state.institution !== 'all') state.timeframe = 'all';
          renderInstitutionsStrip();
          renderTimeframeChips();
          renderEvents();
        });
      });
    }

    function renderTownControls() {
      if (townSelect) {
        townSelect.innerHTML =
          `<option value="all">WSZYSTKIE GMINY KOCIEWIA (${events.length})</option>` +
          towns
            .map((t) => `<option value="${t.slug}" ${state.town === t.slug ? 'selected' : ''}>${t.name.toUpperCase()} (${countEventsForTown(t.slug)})</option>`)
            .join('');
      }

      if (gminyStrip) {
        const pills = [
          { slug: 'all', label: 'CAŁE KOCIEWIE & STAROGARD', count: events.length },
          ...towns.map((t) => ({ slug: t.slug, label: t.name, count: countEventsForTown(t.slug) }))
        ];
        gminyStrip.innerHTML = pills
          .map(
            (p) => `
              <button type="button" class="gmina-pill ${state.town === p.slug ? 'is-active' : ''}" data-gmina-pill="${p.slug}">
                <span>${p.slug === 'starogard-gdanski' ? '★ ' : ''}${p.label}</span>
                <span class="gmina-pill__count tabular-nums">${p.count}</span>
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

    // Emil Kowalski Duplicated clip-path Category Tabs
    function syncCategoryClip() {
      const inner = document.getElementById('clipTabsInner');
      const overlay = document.getElementById('clipTabsOverlay');
      if (!inner || !overlay) return;
      const activeBtn = inner.querySelector(`[data-cat-tab="${state.category}"]`);
      if (!activeBtn) return;
      const totalW = inner.scrollWidth || inner.offsetWidth || 1;
      const leftPct = (activeBtn.offsetLeft / totalW) * 100;
      const rightPct = Math.max(0, 100 - ((activeBtn.offsetLeft + activeBtn.offsetWidth) / totalW) * 100);
      const roundRadius = document.documentElement.getAttribute('data-style') === 'swiss' ? '0px' : '999px';
      overlay.style.clipPath = `inset(0 ${rightPct.toFixed(2)}% 0 ${leftPct.toFixed(2)}% round ${roundRadius})`;
    }
    window.KociewieSyncCategoryClip = syncCategoryClip;

    function renderCategoryTabs() {
      if (!clipTabsHost) return;
      const buttonsMarkup = categories
        .map(
          (c) => `
            <button type="button" class="cat-tab" data-cat-tab="${c.slug}">
              <span aria-hidden="true">${c.icon}</span>
              <span>${c.label}</span>
            </button>
          `
        )
        .join('');

      clipTabsHost.innerHTML = `
        <div class="clip-tabs-inner" id="clipTabsInner">
          ${buttonsMarkup}
          <div class="clip-tabs-overlay" id="clipTabsOverlay" aria-hidden="true">
            ${buttonsMarkup}
          </div>
        </div>
      `;

      clipTabsHost.querySelectorAll('#clipTabsInner > [data-cat-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.category = btn.dataset.catTab;
          syncCategoryClip();
          renderEvents();
        });
      });

      requestAnimationFrame(syncCategoryClip);
    }

    const TIMEFRAMES = [
      { id: 'upcoming', label: 'Najbliższe / Nadchodzące' },
      { id: 'week', label: 'Dziś i najbliższe 7 dni' },
      { id: 'december', label: 'Grudzień 2026' },
      { id: '2027', label: 'Styczeń – Wiosna 2027' },
      { id: 'free', label: 'Wstęp wolny' },
      { id: 'all', label: 'Wszystkie + Fotorelacje (43)' }
    ];

    function renderTimeframeChips() {
      if (!timeframeHost) return;
      timeframeHost.innerHTML = TIMEFRAMES.map(
        (tf) => `
          <button type="button" class="tf-chip ${state.timeframe === tf.id ? 'is-active' : ''}" data-tf-chip="${tf.id}">
            ${tf.label}
          </button>
        `
      ).join('');

      timeframeHost.querySelectorAll('[data-tf-chip]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.timeframe = btn.dataset.tfChip;
          renderTimeframeChips();
          renderEvents();
        });
      });
    }

    function getFilteredEvents() {
      const q = state.search.trim().toLowerCase();
      return events
        .filter((ev) => {
          if (state.town !== 'all' && ev.townSlug !== state.town) return false;
          if (state.institution !== 'all' && window.resolveEventInstitution(ev)?.id !== state.institution) return false;
          if (state.category !== 'all' && ev.category !== state.category) return false;

          if (state.timeframe === 'upcoming') {
            if (ev.isFlagshipArchive || ev.endDate < refDate) return false;
          } else if (state.timeframe === 'week') {
            if (ev.isFlagshipArchive || ev.endDate < refDate) return false;
            if (window.KociewieDateUtils.diffDays(ev.startDate, refDate) > 7) return false;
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
        })
        .sort((a, b) => {
          if (state.sort === 'title') return a.title.localeCompare(b.title, 'pl');
          if (state.sort === 'starogard-first') {
            const stgA = a.townSlug === 'starogard-gdanski' || a.townSlug === 'owidz' ? 0 : 1;
            const stgB = b.townSlug === 'starogard-gdanski' || b.townSlug === 'owidz' ? 0 : 1;
            if (stgA !== stgB) return stgA - stgB;
          }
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
      return state.search.trim() !== '' || state.town !== 'all' || state.institution !== 'all' || state.category !== 'all' || state.timeframe !== 'upcoming';
    }

    function renderEvents() {
      const list = getFilteredEvents();

      if (resultsSummaryEl) {
        const instObj = state.institution !== 'all' ? institutions.find((i) => i.id === state.institution) : null;
        const scopeText = instObj
          ? `w instytucji: <strong>${instObj.name.toUpperCase()}</strong>`
          : state.town === 'all'
            ? 'w <strong>STAROGARDZIE GDAŃSKIM I NA KOCIEWIU</strong>'
            : `w gminie: <strong>${(towns.find((t) => t.slug === state.town)?.name || state.town).toUpperCase()}</strong>`;
        resultsSummaryEl.innerHTML = `AKTYWNE WYDARZENIA: <strong class="tabular-nums" style="color:var(--accent-primary);font-size:1rem;">${list.length}</strong> ${scopeText}`;
      }

      if (resetFiltersBtn) resetFiltersBtn.hidden = !hasActiveFilters();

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
          <div style="grid-column:1 / -1;text-align:center;padding:3.2rem 1.5rem;background:var(--bg-surface);border-radius:var(--radius-lg);border:1px dashed var(--border-strong);">
            <h3 style="font-family:var(--font-display);font-size:1.45rem;text-transform:uppercase;margin:0 0 0.5rem;">BRAK WYDARZEŃ DLA WYBRANYCH FILTRÓW</h3>
            <p style="color:var(--text-secondary);margin:0 0 1.2rem;">Wyczyść filtr instytucji lub przełącz zakres czasu na pełną bazę 43 wydarzeń regionu.</p>
            <button type="button" class="btn btn--hot" id="emptyResetBtn">POKAŻ WSZYSTKIE NADCHODZĄCE NA KOCIEWIU</button>
          </div>
        `;
        document.getElementById('emptyResetBtn')?.addEventListener('click', resetAllFilters);
        return;
      }

      gridEl.innerHTML = list
        .map((ev) => {
          const badge = window.KociewieDateUtils.computeCountdownBadge(ev, refDate);
          const inst = window.resolveEventInstitution(ev);
          const isSaved = KociewieFavorites.has(ev.id);
          const goingInfo = KociewieGoing.info(ev);
          const isPortrait = ev.posterOrientation === 'portrait';

          return `
            <article class="event-card" data-event-id="${ev.id}">
              <div class="event-card__media" data-card-open="${ev.id}">
                <div class="event-card__blur" style="background-image:url('${ev.localPoster}')"></div>
                <img
                  class="event-card__img ${isPortrait ? 'is-portrait' : ''}"
                  src="${ev.remotePoster || ev.localPoster}"
                  data-fallback="${ev.localPoster}"
                  alt="Plakat: ${ev.title}"
                  loading="lazy"
                  onload="if(this.previousElementSibling){this.previousElementSibling.style.backgroundImage='url(&quot;'+(this.currentSrc||this.src)+'&quot;)';}"
                  onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
                />
                <div class="event-card__top-bar">
                  <span class="card-countdown-pill tabular-nums ${badge.isToday ? 'is-today' : badge.isSoon ? 'is-soon' : ''}">${badge.text}</span>
                  <button
                    type="button"
                    class="card-fav-btn ${isSaved ? 'is-saved' : ''}"
                    data-card-fav="${ev.id}"
                    aria-label="Zapisz do trasy"
                    title="${isSaved ? 'W Twojej trasie' : 'Dodaj do Mojej Trasy'}"
                  >${isSaved ? '♥' : '♡'}</button>
                </div>
                <div class="event-card__bottom-bar">
                  <span class="card-inst-chip" title="${inst.name}">
                    <span style="color:${inst.color};display:inline-grid;place-items:center;">${inst.svg}</span>
                    <span>${inst.code}</span>
                  </span>
                  <button type="button" class="card-zoom-pill" data-card-zoom="${ev.id}">AFISZ ⤢</button>
                </div>
              </div>

              <div class="event-card__content-col" style="display:flex;flex-direction:column;flex:1;">
                <div class="event-card__date-banner tabular-nums">
                  <div class="event-card__date-text">📅 ${ev.displayDate} · GODZ. ${ev.time}</div>
                  <div class="event-card__place-text">📍 ${ev.townName} — ${ev.venue}</div>
                </div>

                <div class="event-card__body">
                  <h3 class="event-card__title" data-card-open="${ev.id}">${ev.title}</h3>
                  <p class="event-card__excerpt">${ev.excerpt}</p>

                  <div class="event-card__footer">
                    <span class="price-badge ${ev.isFree ? 'is-free' : ''}">${ev.priceText}</span>
                    <div class="card-btn-row">
                      <button type="button" class="going-btn tabular-nums ${goingInfo.going ? 'is-going' : ''}" data-card-going="${ev.id}" title="Zadeklaruj udział">
                        🔥 <span>${goingInfo.count}</span>
                      </button>
                      <button type="button" class="details-pill-btn" data-card-open="${ev.id}">SZCZEGÓŁY</button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      // Pointer spotlight coordinates on cards
      gridEl.querySelectorAll('.event-card').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
          card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
        });
      });

      gridEl.querySelectorAll('[data-card-open]').forEach((el) => {
        el.addEventListener('click', (e) => {
          if (e.target.closest('[data-card-fav], [data-card-zoom], [data-card-going]')) return;
          openEventModal(el.dataset.cardOpen);
        });
      });

      gridEl.querySelectorAll('[data-card-fav]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const saved = KociewieFavorites.toggle(btn.dataset.cardFav);
          btn.classList.toggle('is-saved', saved);
          btn.textContent = saved ? '♥' : '♡';
          renderFavDrawer();
          if (sliderInstance) sliderInstance.refreshCurrentSlide();
        });
      });

      gridEl.querySelectorAll('[data-card-going]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const ev = events.find((x) => x.id === btn.dataset.cardGoing);
          if (!ev) return;
          const res = KociewieGoing.toggle(ev);
          btn.classList.toggle('is-going', res.going);
          btn.innerHTML = `🔥 <span>${res.count}</span>`;
          if (sliderInstance) sliderInstance.refreshCurrentSlide();
        });
      });

      gridEl.querySelectorAll('[data-card-zoom]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const ev = events.find((x) => x.id === btn.dataset.cardZoom);
          if (!ev) return;
          const img = btn.closest('.event-card__media')?.querySelector('img');
          const src = (img && (img.currentSrc || img.src)) || ev.remotePoster || ev.localPoster;
          KociewieLightbox.open(src, `${ev.title.toUpperCase()} — ${ev.townName.toUpperCase()} · ${ev.venue.toUpperCase()}`, ev.localPoster);
        });
      });
    }

    // =========================================================================
    // Monthly Calendar View
    // =========================================================================
    function renderCalendar(filteredList) {
      if (!calendarContainer) return;
      const monthNames = [
        'STYCZEŃ', 'LUTY', 'MARZEC', 'KWIECIEŃ', 'MAJ', 'CZERWIEC',
        'LIPIEC', 'SIERPIEŃ', 'WRZESIEŃ', 'PAŹDZIERNIK', 'LISTOPAD', 'GRUDZIEŃ'
      ];
      const weekdays = ['PON', 'WTO', 'ŚRO', 'CZW', 'PIĄ', 'SOB', 'NIE'];
      const firstDay = new Date(Date.UTC(state.calYear, state.calMonth, 1));
      const daysInMonth = new Date(Date.UTC(state.calYear, state.calMonth + 1, 0)).getUTCDate();
      const startOffset = (firstDay.getUTCDay() + 6) % 7;

      let cells = '';
      for (let i = 0; i < startOffset; i++) cells += `<div class="cal-day is-empty"></div>`;

      for (let d = 1; d <= daysInMonth; d++) {
        const ymd = `${state.calYear}-${String(state.calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const dayEvents = filteredList.filter((ev) => ev.startDate <= ymd && ev.endDate >= ymd);
        const isToday = ymd === refDate;
        cells += `
          <div class="cal-day ${isToday ? 'is-today' : ''}">
            <div class="tabular-nums" style="font-family:var(--font-mono);font-size:0.78rem;font-weight:800;">${d}${isToday ? ' · DZIŚ' : ''}</div>
            ${dayEvents
              .slice(0, 3)
              .map(
                (ev) => `<button type="button" class="cal-event-btn" data-cal-ev="${ev.id}" title="${ev.title}">${ev.townName.split(' ')[0]}: ${ev.title}</button>`
              )
              .join('')}
            ${dayEvents.length > 3 ? `<span style="font-size:0.68rem;color:var(--text-muted);font-weight:700;">+${dayEvents.length - 3} WIĘCEJ</span>` : ''}
          </div>
        `;
      }

      calendarContainer.innerHTML = `
        <div class="calendar-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:1.1rem;flex-wrap:wrap;">
            <div>
              <div class="section-eyebrow">KALENDARZ MIESIĘCZNY KOCIEWIA</div>
              <h3 style="margin:0;font-family:var(--font-display);font-size:1.55rem;text-transform:uppercase;">${monthNames[state.calMonth]} ${state.calYear}</h3>
            </div>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
              <button type="button" class="btn btn--surface" id="calPrevBtn">← POPRZEDNI</button>
              <button type="button" class="btn btn--accent" id="calDecBtn">GRUDZIEŃ 2026</button>
              <button type="button" class="btn btn--surface" id="calNextBtn">NASTĘPNY →</button>
            </div>
          </div>
          <div class="calendar-grid-weekdays">${weekdays.map((w) => `<div>${w}</div>`).join('')}</div>
          <div class="calendar-grid-days">${cells}</div>
        </div>
      `;

      document.getElementById('calPrevBtn')?.addEventListener('click', () => {
        state.calMonth--;
        if (state.calMonth < 0) { state.calMonth = 11; state.calYear--; }
        renderCalendar(filteredList);
      });
      document.getElementById('calNextBtn')?.addEventListener('click', () => {
        state.calMonth++;
        if (state.calMonth > 11) { state.calMonth = 0; state.calYear++; }
        renderCalendar(filteredList);
      });
      document.getElementById('calDecBtn')?.addEventListener('click', () => {
        state.calYear = 2026;
        state.calMonth = 11;
        renderCalendar(filteredList);
      });
      calendarContainer.querySelectorAll('[data-cal-ev]').forEach((b) => {
        b.addEventListener('click', () => openEventModal(b.dataset.calEv));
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
                style="left:${t.mapX}%; top:${t.mapY}%;"
                data-map-town="${t.slug}"
              >
                <span>${t.isCapital ? '★ ' : ''}${t.name.split('/')[0].trim()}</span>
                <span class="tabular-nums" style="opacity:0.85;font-family:var(--font-mono);font-size:0.66rem;">[${cnt}]</span>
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
        const townEvents = events.filter((e) => e.townSlug === town.slug).sort((a, b) => a.startDate.localeCompare(b.startDate));

        townInspectorEl.innerHTML = `
          <img
            style="height:205px;width:100%;object-fit:cover;"
            src="${town.remotePhoto || town.coverPhoto}"
            data-fallback="${town.coverPhoto}"
            alt="${town.name}"
            onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
          />
          <div style="padding:1.3rem;display:flex;flex-direction:column;gap:0.75rem;flex:1;">
            <div>
              <div class="section-eyebrow">${town.subregion}</div>
              <h3 style="margin:0;font-family:var(--font-display);font-size:1.55rem;text-transform:uppercase;">${town.name}</h3>
              <div style="font-family:var(--font-mono);font-size:0.75rem;color:var(--accent-hot);font-weight:700;text-transform:uppercase;margin-top:3px;">${town.distanceFromStg}</div>
            </div>

            <p style="margin:0;font-size:0.85rem;color:var(--text-secondary);">
              <strong>KLUCZOWE MIEJSCA:</strong> ${town.landmarks}
            </p>

            <div style="display:flex;flex-direction:column;gap:0.42rem;border-top:1px solid var(--border-subtle);padding-top:0.75rem;">
              ${townEvents
                .slice(0, 4)
                .map(
                  (ev) => `
                    <button type="button" data-inspect-ev="${ev.id}" style="text-align:left;padding:0.5rem 0.7rem;border-radius:var(--radius-xs);background:var(--bg-subtle);border:1px solid var(--border-subtle);display:flex;justify-content:space-between;gap:0.5rem;align-items:center;">
                      <span style="font-weight:800;font-size:0.78rem;text-transform:uppercase;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${ev.title}</span>
                      <span class="tabular-nums" style="font-family:var(--font-mono);font-size:0.72rem;color:var(--accent-primary);font-weight:800;flex-shrink:0;">${window.KociewieDateUtils.formatShortPolishDate(ev.startDate)}</span>
                    </button>
                  `
                )
                .join('')}
            </div>

            <button type="button" class="btn btn--accent" id="filterByTownBtn" style="margin-top:auto;width:100%;">
              FILTRUJ GMINĘ: ${town.name.split('/')[0].trim()} (${townEvents.length})
            </button>
          </div>
        `;

        townInspectorEl.querySelectorAll('[data-inspect-ev]').forEach((b) => {
          b.addEventListener('click', () => openEventModal(b.dataset.inspectEv));
        });

        document.getElementById('filterByTownBtn')?.addEventListener('click', () => {
          state.town = town.slug;
          state.institution = 'all';
          state.timeframe = 'all';
          if (townSelect) townSelect.value = town.slug;
          renderInstitutionsStrip();
          renderTownControls();
          renderTimeframeChips();
          renderEvents();
          document.getElementById('wydarzenia')?.scrollIntoView({ behavior: 'smooth' });
        });
      }
    }

    // =========================================================================
    // Multimedia, Plakaty i Lokalne Portale Źródłowe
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
                <a href="${v.videoUrl}" target="_blank" rel="noopener noreferrer" style="position:relative;aspect-ratio:16/10;display:block;overflow:hidden;background:#090F0C;">
                  <img
                    style="width:100%;height:100%;object-fit:cover;"
                    src="${v.remoteThumb || v.localThumb}"
                    data-fallback="${v.localThumb}"
                    alt="${v.title}"
                    loading="lazy"
                    onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
                  />
                  <span style="position:absolute;inset:0;display:grid;place-items:center;background:rgba(5,9,8,0.38);">
                    <span style="width:52px;height:52px;border-radius:50%;background:var(--accent-hot);color:#fff;display:grid;place-items:center;font-size:1.1rem;">▶</span>
                  </span>
                </a>
                <div style="padding:1rem;display:flex;flex-direction:column;gap:0.45rem;flex:1;">
                  <div style="font-family:var(--font-mono);font-size:0.71rem;font-weight:800;text-transform:uppercase;color:var(--accent-primary);">${v.town} · ${v.duration}</div>
                  <h3 style="margin:0;font-family:var(--font-display);font-size:0.98rem;font-weight:700;text-transform:uppercase;line-height:1.25;">${v.title}</h3>
                  <p style="margin:0;font-size:0.82rem;color:var(--text-secondary);">${v.description}</p>
                  <a href="${v.videoUrl}" target="_blank" rel="noopener noreferrer" style="margin-top:auto;padding-top:0.5rem;font-size:0.78rem;font-weight:800;text-transform:uppercase;color:var(--accent-hot);">OTWÓRZ WIDEO / YOUTUBE ↗</a>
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
              <button type="button" class="poster-tile" data-wall-poster="${ev.id}" aria-label="Powiększ afisz: ${ev.title}">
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
            KociewieLightbox.open(src, `${ev.title.toUpperCase()} — ${ev.townName.toUpperCase()}`, ev.localPoster);
          });
        });
      }

      if (sourcesGridEl) {
        sourcesGridEl.innerHTML = sources
          .map((s) => {
            const cnt = events.filter((e) => e.sourceId === s.id).length;
            return `
              <div class="source-card">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-family:var(--font-mono);font-size:0.74rem;font-weight:800;color:var(--accent-primary);text-transform:uppercase;">${s.domain}</span>
                  <span class="price-badge is-free tabular-nums">${cnt} WYD.</span>
                </div>
                <strong style="font-family:var(--font-display);font-size:1rem;text-transform:uppercase;">${s.name}</strong>
                <p style="margin:0;font-size:0.82rem;color:var(--text-secondary);">${s.description}</p>
                <div style="margin-top:auto;padding-top:0.5rem;display:flex;gap:0.75rem;flex-wrap:wrap;font-size:0.77rem;font-weight:800;text-transform:uppercase;">
                  <a href="${s.url}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-hot);">STRONA PORTALU ↗</a>
                  ${s.youtubeUrl ? `<a href="${s.youtubeUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-primary);">KANAŁ YOUTUBE ↗</a>` : ''}
                </div>
              </div>
            `;
          })
          .join('');
      }
    }

    // =========================================================================
    // Rich Event Detail Modal (DRUKOWANE Wielkie Nagłówki + Herb Instytucji)
    // =========================================================================
    const modalBackdrop = document.getElementById('eventModalBackdrop');
    const modalContainer = document.getElementById('eventModalContent');

    function openEventModal(eventId) {
      const ev = events.find((x) => x.id === eventId);
      if (!ev || !modalBackdrop || !modalContainer) return;

      const badge = window.KociewieDateUtils.computeCountdownBadge(ev, refDate);
      const inst = window.resolveEventInstitution(ev);
      const isSaved = KociewieFavorites.has(ev.id);
      const goingInfo = KociewieGoing.info(ev);
      const gallery = ev.gallery && ev.gallery.length ? ev.gallery : [{ remote: ev.remotePoster, local: ev.localPoster, caption: ev.title }];

      modalContainer.innerHTML = `
        <div class="event-modal__hero">
          <button type="button" class="modal-close-btn" data-close-modal aria-label="Zamknij">✕</button>
          <div class="event-modal__poster-box" id="modalMainPosterBox" title="Kliknij, aby powiększyć na cały ekran">
            <img
              id="modalPosterImg"
              src="${ev.remotePoster || ev.localPoster}"
              data-fallback="${ev.localPoster}"
              alt="${ev.title}"
              onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
            />
          </div>

          <div style="display:flex;flex-direction:column;gap:0.95rem;justify-content:center;">
            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;align-items:center;">
              <span class="slider-live-pill tabular-nums">${badge.text}</span>
              <span class="inst-badge">
                <span class="inst-badge__icon" style="color:${inst.color}">${inst.svg}</span>
                <span>${inst.name}</span>
              </span>
            </div>

            <h2 style="margin:0;font-family:var(--font-display);font-size:clamp(1.65rem,2.6vw,2.35rem);line-height:1.1;text-transform:uppercase;">${ev.title}</h2>

            <div class="slider-monument-meta tabular-nums">
              <div class="monument-box monument-box--date">
                <span class="monument-box__label">📅 DATA I GODZINA</span>
                <span class="monument-box__value">${ev.displayDate}</span>
                <span class="monument-box__sub">GODZ. ${ev.time} · ${ev.priceText}</span>
              </div>
              <div class="monument-box monument-box--place">
                <span class="monument-box__label">📍 LOKALIZACJA</span>
                <span class="monument-box__value">${ev.townName}</span>
                <span class="monument-box__sub">${ev.venue} (${ev.address})</span>
              </div>
            </div>

            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
              ${ev.ticketUrl ? `<a class="btn btn--hot" href="${ev.ticketUrl}" target="_blank" rel="noopener noreferrer">KUP BILET / REZERWUJ ↗</a>` : ''}
              <a class="btn btn--accent" href="${ev.sourceUrl}" target="_blank" rel="noopener noreferrer">STRONA ŹRÓDŁOWA (${ev.sourceName}) ↗</a>
              <a class="btn btn--glass" href="event.html?id=${encodeURIComponent(ev.id)}">OSOBNA KARTA WYDARZENIA →</a>
              <button type="button" class="btn btn--glass" id="modalGoingBtn">🔥 WYBIERAM SIĘ (${goingInfo.count})</button>
              <button type="button" class="btn btn--glass" id="modalFavBtn">${isSaved ? '♥ W TWOJEJ TRASIE' : '♡ DO TRASY'}</button>
            </div>
          </div>
        </div>

        <div class="event-modal__content">
          <div>
            <div class="section-eyebrow">PEŁNY OPIS Z PORTALU LOKALNEGO</div>
            <h3 style="margin:0.15rem 0 0.85rem;font-family:var(--font-display);font-size:1.35rem;text-transform:uppercase;">SZCZEGÓŁY I PROGRAM WYDARZENIA</h3>
            ${(ev.description || [ev.excerpt])
              .map((p) => `<p style="margin:0 0 0.9rem;color:var(--text-secondary);line-height:1.68;">${p}</p>`)
              .join('')}

            ${
              ev.highlights && ev.highlights.length
                ? `
                  <h4 style="margin:1.25rem 0 0.6rem;font-family:var(--font-display);text-transform:uppercase;font-size:0.95rem;">NAJWAŻNIEJSZE PUNKTY PROGRAMU:</h4>
                  <ul style="margin:0;padding-left:1.2rem;color:var(--text-secondary);display:flex;flex-direction:column;gap:0.42rem;">
                    ${ev.highlights.map((h) => `<li>${h}</li>`).join('')}
                  </ul>
                `
                : ''
            }

            <h4 style="margin:1.45rem 0 0.6rem;font-family:var(--font-display);text-transform:uppercase;font-size:0.95rem;">POBRANE PLAKATY I ZDJĘCIA (${gallery.length}):</h4>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:0.65rem;">
              ${gallery
                .map(
                  (g, idx) => `
                    <button type="button" data-modal-gal="${idx}" style="height:105px;border-radius:var(--radius-xs);overflow:hidden;border:1px solid var(--border-subtle);cursor:zoom-in;">
                      <img
                        style="width:100%;height:100%;object-fit:cover;"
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
            <div style="padding:1.15rem;border-radius:var(--radius-md);background:var(--bg-subtle);border:1px solid var(--border-subtle);">
              <div class="section-eyebrow">TWÓJ KALENDARZ</div>
              <div style="display:flex;flex-direction:column;gap:0.55rem;margin-top:0.55rem;">
                <button type="button" class="btn btn--accent" id="modalIcsBtn" style="width:100%;">📅 POBIERZ .ICS</button>
                <a class="btn btn--surface" href="${KociewieICS.googleUrl(ev)}" target="_blank" rel="noopener noreferrer" style="width:100%;">KALENDARZ GOOGLE ↗</a>
              </div>
            </div>

            <div style="padding:1.15rem;border-radius:var(--radius-md);background:var(--bg-subtle);border:1px solid var(--border-subtle);">
              <div class="section-eyebrow">MULTIMEDIA I LINKI</div>
              <div style="display:flex;flex-direction:column;gap:0.48rem;margin-top:0.55rem;">
                ${(ev.multimedia || [])
                  .map(
                    (m) => `
                      <a href="${m.url}" target="_blank" rel="noopener noreferrer" style="padding:0.55rem 0.75rem;border-radius:var(--radius-xs);background:var(--bg-surface);border:1px solid var(--border-subtle);font-size:0.8rem;font-weight:700;display:flex;justify-content:space-between;align-items:center;">
                        <span>${m.type === 'video' ? '🎬 ' : m.type === 'ticket' ? '🎟️ ' : '🔗 '}${m.label}</span>
                        <span>↗</span>
                      </a>
                    `
                  )
                  .join('')}
              </div>
            </div>
          </aside>
        </div>
      `;

      modalBackdrop.classList.add('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'false');

      modalContainer.querySelector('[data-close-modal]')?.addEventListener('click', closeEventModal);
      document.getElementById('modalMainPosterBox')?.addEventListener('click', () => {
        const img = document.getElementById('modalPosterImg');
        KociewieLightbox.open((img && (img.currentSrc || img.src)) || ev.localPoster, `${ev.title.toUpperCase()} (${ev.sourceName})`, ev.localPoster);
      });
      modalContainer.querySelectorAll('[data-modal-gal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const g = gallery[Number(btn.dataset.modalGal)];
          const img = btn.querySelector('img');
          KociewieLightbox.open((img && (img.currentSrc || img.src)) || g.local, g.caption || ev.title, g.local);
        });
      });
      document.getElementById('modalIcsBtn')?.addEventListener('click', () => KociewieICS.download(ev));
      document.getElementById('modalFavBtn')?.addEventListener('click', (e) => {
        const saved = KociewieFavorites.toggle(ev.id);
        e.currentTarget.textContent = saved ? '♥ W TWOJEJ TRASIE' : '♡ DO TRASY';
        renderEvents();
        renderFavDrawer();
        if (sliderInstance) sliderInstance.refreshCurrentSlide();
      });
      document.getElementById('modalGoingBtn')?.addEventListener('click', (e) => {
        const res = KociewieGoing.toggle(ev);
        e.currentTarget.textContent = `🔥 WYBIERAM SIĘ (${res.count})`;
        renderEvents();
        if (sliderInstance) sliderInstance.refreshCurrentSlide();
      });
    }

    function closeEventModal() {
      modalBackdrop?.classList.remove('is-open');
      modalBackdrop?.setAttribute('aria-hidden', 'true');
    }
    modalBackdrop?.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeEventModal();
    });

    // =========================================================================
    // Szuflada „Moja Trasa po Kociewiu” (Budżet, Gminy, Zbiorczy .ICS + Drag-to-Dismiss)
    // =========================================================================
    const favDrawerBackdrop = document.getElementById('favDrawerBackdrop');
    const favDrawerEl = document.getElementById('favDrawerPanel');
    const favListEl = document.getElementById('favDrawerList');
    const favSummaryEl = document.getElementById('favRouteSummary');

    function parsePriceNum(priceText) {
      const m = (priceText || '').match(/(\d+)\s*zł/i);
      return m ? Number(m[1]) : 0;
    }

    function renderFavDrawer() {
      if (!favListEl) return;
      const savedEvents = KociewieFavorites.allIds()
        .map((id) => events.find((e) => e.id === id))
        .filter(Boolean)
        .sort((a, b) => a.startDate.localeCompare(b.startDate));

      if (favSummaryEl) {
        if (!savedEvents.length) {
          favSummaryEl.innerHTML = '';
        } else {
          const totalCost = savedEvents.reduce((acc, e) => acc + parsePriceNum(e.priceText), 0);
          const uniqueTowns = [...new Set(savedEvents.map((e) => e.townName))];
          favSummaryEl.innerHTML = `
            <div style="padding:0.9rem;border-radius:var(--radius-sm);background:var(--bg-subtle);border:1px solid var(--border-subtle);display:flex;flex-direction:column;gap:0.6rem;">
              <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.76rem;font-weight:800;text-transform:uppercase;">
                <span>PRZYSTANKI: ${savedEvents.length} (${uniqueTowns.length} GMIN)</span>
                <span style="color:var(--accent-primary);">BUDŻET OK. ${totalCost} ZŁ</span>
              </div>
              <div style="font-size:0.76rem;color:var(--text-secondary);">Trasa: ${uniqueTowns.join(' → ')}</div>
              <div style="display:flex;gap:0.45rem;">
                <button type="button" class="btn btn--accent" id="bundleIcsBtn" style="flex:1;height:38px;font-size:0.74rem;">📅 EKSPORTUJ CAŁĄ TRASĘ (.ICS)</button>
                <button type="button" class="btn btn--surface" id="copyPlanBtn" style="height:38px;font-size:0.74rem;">📋 KOPIUJ</button>
              </div>
            </div>
          `;
          document.getElementById('bundleIcsBtn')?.addEventListener('click', () => KociewieICS.downloadBundle(savedEvents));
          document.getElementById('copyPlanBtn')?.addEventListener('click', async () => {
            const txt = savedEvents.map((e, i) => `${i + 1}. ${e.displayDate} (${e.time}) — ${e.title.toUpperCase()} [${e.townName}, ${e.venue}]`).join('\n');
            try {
              await navigator.clipboard.writeText(`MOJA TRASA PO STAROGARDZIE I KOCIEWIU:\n${txt}`);
              KociewieToast.show('SKOPIOWANO PLAN WYJŚCIA DO SCHOWKA', '📋');
            } catch (_) {}
          });
        }
      }

      if (!savedEvents.length) {
        favListEl.innerHTML = `
          <div style="text-align:center;padding:2.5rem 1rem;color:var(--text-muted);font-size:0.88rem;">
            Twoja trasa po Starogardzie Gdańskim i Kociewiu jest jeszcze pusta.<br/><br/>
            Kliknij <strong>♡</strong> przy wybranych wydarzeniach, aby automatycznie ułożyć oś czasu, policzyć budżet biletów i pobrać wspólny kalendarz <strong>.ICS</strong>.
          </div>
        `;
        return;
      }

      favListEl.innerHTML = savedEvents
        .map(
          (ev) => `
            <div style="display:flex;align-items:center;gap:0.75rem;padding:0.65rem;border-radius:var(--radius-sm);background:var(--bg-subtle);border:1px solid var(--border-subtle);">
              <img
                style="width:56px;height:56px;border-radius:8px;object-fit:cover;flex-shrink:0;"
                src="${ev.remotePoster || ev.localPoster}"
                data-fallback="${ev.localPoster}"
                alt=""
                onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
              />
              <div style="min-width:0;flex:1;">
                <div style="font-family:var(--font-mono);font-size:0.69rem;color:var(--accent-hot);font-weight:800;text-transform:uppercase;">${ev.displayDate} · ${ev.townName}</div>
                <button type="button" data-fav-open="${ev.id}" style="text-align:left;font-family:var(--font-display);font-weight:700;font-size:0.84rem;text-transform:uppercase;display:block;width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${ev.title}</button>
                <div style="font-size:0.72rem;color:var(--text-muted);text-transform:uppercase;">${ev.venue} · ${ev.priceText}</div>
              </div>
              <button type="button" data-fav-rm="${ev.id}" aria-label="Usuń" style="padding:0.35rem;color:var(--text-muted);">✕</button>
            </div>
          `
        )
        .join('');

      favListEl.querySelectorAll('[data-fav-open]').forEach((b) => {
        b.addEventListener('click', () => {
          closeFavDrawer();
          openEventModal(b.dataset.favOpen);
        });
      });
      favListEl.querySelectorAll('[data-fav-rm]').forEach((b) => {
        b.addEventListener('click', () => {
          KociewieFavorites.toggle(b.dataset.favRm);
          renderFavDrawer();
          renderEvents();
          if (sliderInstance) sliderInstance.refreshCurrentSlide();
        });
      });
    }

    function openFavDrawer() {
      renderFavDrawer();
      if (favDrawerEl) favDrawerEl.style.transform = '';
      favDrawerBackdrop?.classList.add('is-open');
      favDrawerBackdrop?.setAttribute('aria-hidden', 'false');
    }

    function closeFavDrawer() {
      if (favDrawerEl) favDrawerEl.style.transform = '';
      favDrawerBackdrop?.classList.remove('is-open');
      favDrawerBackdrop?.setAttribute('aria-hidden', 'true');
    }

    document.querySelectorAll('[data-open-fav-drawer]').forEach((b) => b.addEventListener('click', openFavDrawer));
    document.querySelectorAll('[data-close-fav-drawer]').forEach((b) => b.addEventListener('click', closeFavDrawer));
    favDrawerBackdrop?.addEventListener('click', (e) => {
      if (e.target === favDrawerBackdrop) closeFavDrawer();
    });

    // 1:1 Horizontal Drag-to-Dismiss on Drawer (Emil Kowalski gestures/SKILL.md)
    if (favDrawerEl) {
      let dDragging = false;
      let dStartX = 0;
      let dStartTime = 0;
      favDrawerEl.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button, a, input')) return;
        dDragging = true;
        dStartX = e.clientX;
        dStartTime = performance.now();
        favDrawerEl.style.transition = 'none';
      });
      favDrawerEl.addEventListener('pointermove', (e) => {
        if (!dDragging) return;
        const dx = Math.max(0, e.clientX - dStartX);
        favDrawerEl.style.transform = `translate3d(${dx}px, 0, 0)`;
      });
      favDrawerEl.addEventListener('pointerup', (e) => {
        if (!dDragging) return;
        dDragging = false;
        favDrawerEl.style.transition = '';
        const dx = e.clientX - dStartX;
        const vel = dx / Math.max(1, performance.now() - dStartTime);
        if (dx > 120 || vel > 0.35) closeFavDrawer();
        else favDrawerEl.style.transform = 'translate3d(0, 0, 0)';
      });
    }

    // =========================================================================
    // Raycast-style Command Palette Ctrl+K (0ms instant open/close!)
    // =========================================================================
    const cmdBackdrop = document.getElementById('cmdBackdrop');
    const cmdInput = document.getElementById('cmdInput');
    const cmdResults = document.getElementById('cmdResults');

    function openCommandPalette() {
      if (!cmdBackdrop || !cmdInput) return;
      cmdBackdrop.classList.add('is-open');
      cmdInput.value = '';
      renderCmdResults('');
      cmdInput.focus();
    }

    function closeCommandPalette() {
      cmdBackdrop?.classList.remove('is-open');
    }

    function renderCmdResults(q) {
      if (!cmdResults) return;
      const needle = q.trim().toLowerCase();
      const matchedEvents = events
        .filter((e) => !needle || `${e.title} ${e.townName} ${e.venue}`.toLowerCase().includes(needle))
        .slice(0, 8);
      const matchedStyles = (window.KOCIEWIE_STYLES || []).filter(
        (s) => !needle || `styl ${s.name} ${s.axis}`.toLowerCase().includes(needle)
      );

      cmdResults.innerHTML = `
        ${matchedEvents
          .map(
            (ev) => `
              <button type="button" class="cmd-item" data-cmd-ev="${ev.id}">
                <span style="font-weight:800;text-transform:uppercase;">${ev.title}</span>
                <span style="font-family:var(--font-mono);font-size:0.72rem;color:var(--accent-primary);flex-shrink:0;">${ev.townName.toUpperCase()} · ${window.KociewieDateUtils.formatShortPolishDate(ev.startDate)}</span>
              </button>
            `
          )
          .join('')}
        ${matchedStyles
          .map(
            (s) => `
              <button type="button" class="cmd-item" data-cmd-style="${s.id}">
                <span>◈ Przełącz styl na: <strong>${s.name.toUpperCase()}</strong></span>
                <span class="kbd-hint">Klawisz ${Number(s.num)}</span>
              </button>
            `
          )
          .join('')}
      `;

      cmdResults.querySelectorAll('[data-cmd-ev]').forEach((b) => {
        b.addEventListener('click', () => {
          closeCommandPalette();
          openEventModal(b.dataset.cmdEv);
        });
      });
      cmdResults.querySelectorAll('[data-cmd-style]').forEach((b) => {
        b.addEventListener('click', () => {
          closeCommandPalette();
          KociewieStudio.applyStyle(b.dataset.cmdStyle, true);
        });
      });
    }

    document.querySelectorAll('[data-open-cmd]').forEach((b) => b.addEventListener('click', openCommandPalette));
    cmdBackdrop?.addEventListener('click', (e) => {
      if (e.target === cmdBackdrop) closeCommandPalette();
    });
    cmdInput?.addEventListener('input', (e) => renderCmdResults(e.target.value));

    // =========================================================================
    // Surprise Me („🎲 Losuj wydarzenie na Kociewiu”) & Toolbar Controls
    // =========================================================================
    document.getElementById('surpriseMeBtn')?.addEventListener('click', () => {
      const pool = events.filter((e) => !e.isFlagshipArchive && e.endDate >= refDate);
      const pick = pool[Math.floor(Math.random() * pool.length)] || events[0];
      if (pick) {
        openEventModal(pick.id);
        KociewieToast.show(`WYLOSOWANO: ${pick.townName.toUpperCase()}!`, '🎲');
      }
    });

    function resetAllFilters() {
      state.search = '';
      state.town = 'all';
      state.institution = 'all';
      state.category = 'all';
      state.timeframe = 'upcoming';
      if (searchInput) searchInput.value = '';
      if (townSelect) townSelect.value = 'all';
      renderInstitutionsStrip();
      renderTownControls();
      syncCategoryClip();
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

    // Global Keyboard Shortcuts (0ms instant actions per Emil Kowalski!)
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (cmdBackdrop?.classList.contains('is-open')) closeCommandPalette();
        else openCommandPalette();
        return;
      }

      if (e.key === 'Escape') {
        closeCommandPalette();
        KociewieLightbox.close();
        closeEventModal();
        closeFavDrawer();
        return;
      }

      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInput?.focus();
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const s = (window.KOCIEWIE_STYLES || [])[Number(e.key) - 1];
        if (s) KociewieStudio.applyStyle(s.id, true);
      } else if (['q', 'w', 'e', 'r', 't'].includes(e.key.toLowerCase())) {
        if (e.key.toLowerCase() === 'r' && e.shiftKey && sliderInstance) {
          sliderInstance.replayEntrance();
          return;
        }
        const idx = ['q', 'w', 'e', 'r', 't'].indexOf(e.key.toLowerCase());
        const p = (window.KOCIEWIE_PALETTES || [])[idx];
        if (p) KociewieStudio.applyPalette(p.id, true);
      } else if (e.key === 'ArrowLeft' && sliderInstance) {
        sliderInstance.prevInstant(); // 0ms instant keyboard slide!
      } else if (e.key === 'ArrowRight' && sliderInstance) {
        sliderInstance.nextInstant(); // 0ms instant keyboard slide!
      }
    });

    // Initial Render
    renderInstitutionsStrip();
    renderTownControls();
    renderCategoryTabs();
    renderTimeframeChips();
    renderEvents();
    renderKociewieMap();
    renderMultimediaHub();
    window.addEventListener('resize', syncCategoryClip);
  });
})();
