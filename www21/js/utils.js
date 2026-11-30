/**
 * KOCIEWIE ARENA & EVENTS MAGAZINE (www21) — Modular Shared Utilities
 * AVIF/WebP <picture> builder · Graphic ALL-CAPS Dates · Status Engine
 * Theme · Saved Events · Mobile Hamburger Drawer · Lightbox · Toast
 */

(function () {
  const THEME_KEY = 'kociewie_www21_theme_v1';
  const FAV_KEY = 'kociewie_www21_saved_v1';

  const MONTHS_GENITIVE_CAPS = [
    'STYCZNIA', 'LUTEGO', 'MARCA', 'KWIETNIA', 'MAJA', 'CZERWCA',
    'LIPCA', 'SIERPNIA', 'WRZEŚNIA', 'PAŹDZIERNIKA', 'LISTOPADA', 'GRUDNIA'
  ];

  const MONTHS_SHORT_CAPS = [
    'STY', 'LUT', 'MAR', 'KWI', 'MAJ', 'CZE',
    'LIP', 'SIE', 'WRZ', 'PAŹ', 'LIS', 'GRU'
  ];

  const WEEKDAYS_CAPS = [
    'NIEDZIELA', 'PONIEDZIAŁEK', 'WTOREK', 'ŚRODA', 'CZWARTEK', 'PIĄTEK', 'SOBOTA'
  ];

  const WEEKDAYS_SHORT_CAPS = ['NIE', 'PON', 'WTO', 'ŚRO', 'CZW', 'PIĄ', 'SOB'];

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getRootPrefix() {
    const p = window.location.pathname || '';
    return p.includes('/wydarzenia/') ? '../' : '';
  }

  function getEventPageHref(eventId) {
    const prefix = getRootPrefix();
    return `${prefix}wydarzenia/${encodeURIComponent(eventId)}.html`;
  }

  function getCanonicalEventUrl(eventId) {
    const loc = window.location;
    let basePath = loc.pathname || '/';
    if (basePath.includes('/wydarzenia/')) {
      basePath = basePath.split('/wydarzenia/')[0] + '/';
    } else {
      basePath = basePath.replace(/[^/]*$/, '');
    }
    return `${loc.origin}${basePath}wydarzenia/${encodeURIComponent(eventId)}.html`;
  }

  function getMapUrl(ev) {
    const query = `${ev.venue || ''}, ${ev.address || ev.townName || ''}`.trim();
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  function buildPicture(localJpgPath, altText, imgClass = '', eager = false) {
    const prefix = getRootPrefix();
    const clean = String(localJpgPath || 'assets/scraped/starogard-rynek-ratusz.jpg').replace(/^\.\.\//, '');
    const fileBase = clean.split('/').pop().replace(/\.(jpg|jpeg|png)$/i, '');
    const avifPath = `${prefix}assets/avif/${fileBase}.avif`;
    const webpPath = `${prefix}assets/webp/${fileBase}.webp`;
    const jpgPath = `${prefix}${clean}`;
    const loadingAttr = eager ? 'eager' : 'lazy';
    const fetchAttr = eager ? ' fetchpriority="high"' : '';

    return `<picture>
      <source type="image/avif" srcset="${escapeHtml(avifPath)}" />
      <source type="image/webp" srcset="${escapeHtml(webpPath)}" />
      <img src="${escapeHtml(jpgPath)}" alt="${escapeHtml(altText)}" class="${escapeHtml(imgClass)}" loading="${loadingAttr}" decoding="async"${fetchAttr} />
    </picture>`;
  }

  function parseGraphicDate(ymd) {
    const [y, m, d] = String(ymd || '2026-11-30').split('-').map(Number);
    const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
    const dow = dt.getUTCDay();
    const dayStr = String(d || 1).padStart(2, '0');
    const monthGen = MONTHS_GENITIVE_CAPS[(m || 1) - 1] || 'GRUDNIA';
    const monthShort = MONTHS_SHORT_CAPS[(m || 1) - 1] || 'GRU';
    return {
      day: dayStr,
      month: monthGen,
      monthShort,
      year: String(y || 2026),
      weekday: WEEKDAYS_CAPS[dow],
      weekdayShort: WEEKDAYS_SHORT_CAPS[dow],
      fullCaps: `${dayStr} ${monthGen} ${y}`
    };
  }

  function computeStatus(ev, refDate = '2026-11-30') {
    if (ev.isFlagshipArchive || ev.endDate < refDate) {
      return { code: 'ended', label: 'ZAKOŃCZONE', cls: 'status-badge--ended' };
    }
    if (ev.startDate <= refDate && ev.endDate >= refDate) {
      return { code: 'live', label: 'TRWA DZIŚ', cls: 'status-badge--live' };
    }
    const metaHay = `${ev.priceText || ''} ${(ev.multimedia || []).map((m) => m.label).join(' ')}`;
    if (ev.ticketUrl || /zapis|rejestrac|zgłosz|bilet|pakiet/i.test(metaHay)) {
      return { code: 'registration', label: 'REJESTRACJA', cls: 'status-badge--reg' };
    }
    return { code: 'upcoming', label: 'NADCHODZI', cls: 'status-badge--upcoming' };
  }

  // SVG Icon Library (Crisp Vector Icons instead of verbose text)
  const Icons = {
    pin: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 21s-7-5.4-7-11a7 7 0 1 1 14 0c0 5.6-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    share: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
    heart: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    arrowRight: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>',
    external: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>',
    play: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    zoom: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>'
  };

  // Unified Visual Event Card Renderer (Zero Code Duplication)
  function renderPosterCard(ev, opts = {}) {
    const refDate = (window.KOCIEWIE_PORTAL_META && window.KOCIEWIE_PORTAL_META.referenceDate) || '2026-11-30';
    const gd = parseGraphicDate(ev.startDate < refDate && !ev.isFlagshipArchive && ev.endDate >= refDate ? refDate : ev.startDate);
    const status = computeStatus(ev, refDate);
    const href = getEventPageHref(ev.id);
    const isSaved = PortalFavorites.has(ev.id);
    const spanClass = opts.span === 'hero' ? 'poster-card--hero-span' : opts.span === 'wide' ? 'poster-card--wide-span' : '';
    const imgClass = ev.posterOrientation === 'portrait' ? 'poster-card__img poster-card__img--portrait' : 'poster-card__img';

    return `
      <article class="poster-card ${spanClass}" data-event-card="${escapeHtml(ev.id)}">
        <div class="poster-card__visual">
          <a href="${escapeHtml(href)}" aria-label="${escapeHtml(ev.title)}">
            ${buildPicture(ev.localPoster, ev.title, imgClass, false)}
            <div class="poster-card__shade"></div>
          </a>

          <div class="poster-card__top">
            <span class="status-badge ${status.cls}">${status.label}</span>
            <div class="poster-card__quick-actions">
              <button
                type="button"
                class="card-circle-btn"
                data-share-trigger="${escapeHtml(ev.id)}"
                aria-label="Udostępnij wydarzenie: ${escapeHtml(ev.title)}"
                title="Udostępnij wydarzenie"
              >
                ${Icons.share}
              </button>
              <button
                type="button"
                class="card-circle-btn ${isSaved ? 'is-saved' : ''}"
                data-save-trigger="${escapeHtml(ev.id)}"
                aria-label="${isSaved ? 'Usuń z zapisanych' : 'Zapisz wydarzenie'}"
                aria-pressed="${isSaved ? 'true' : 'false'}"
                title="Zapisz wydarzenie"
              >
                ${Icons.heart}
              </button>
            </div>
          </div>

          <div class="poster-card__date-stamp">
            <div class="graphic-date-pill">
              <span class="graphic-date-pill__day">${gd.day}</span>
              <span class="graphic-date-pill__month">${gd.month} ${gd.year}</span>
            </div>
            <span class="poster-card__cat-tag">${escapeHtml(ev.categoryLabel)}</span>
          </div>
        </div>

        <div class="poster-card__body">
          <div class="poster-card__location">
            ${Icons.pin}
            <span>${escapeHtml(ev.townName)} · ${escapeHtml(ev.venue.split('—')[0].trim())}</span>
          </div>

          <h3 class="poster-card__title">
            <a href="${escapeHtml(href)}">${escapeHtml(ev.title)}</a>
          </h3>

          <p class="poster-card__excerpt">${escapeHtml(ev.excerpt)}</p>

          <div class="poster-card__footer">
            <span class="poster-card__price ${ev.isFree ? 'is-free' : ''}">${escapeHtml(ev.priceText)}</span>
            <div class="poster-card__cta-group">
              <a href="${escapeHtml(href)}" class="card-details-btn">
                <span>SZCZEGÓŁY</span>
                ${Icons.arrowRight}
              </a>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  // Toast Notification System
  const PortalToast = {
    show(message) {
      const host = document.getElementById('toastStack');
      if (!host) return;
      const el = document.createElement('div');
      el.className = 'toast-banner';
      el.setAttribute('role', 'status');
      el.textContent = message;
      host.appendChild(el);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => el.classList.add('is-visible'));
      });
      setTimeout(() => {
        el.classList.remove('is-visible');
        setTimeout(() => el.remove(), 280);
      }, 2800);
    }
  };

  // Theme Switcher (Dark Arena Default + Magazine Light)
  const PortalTheme = {
    init() {
      let saved = 'dark';
      try {
        const raw = localStorage.getItem(THEME_KEY);
        if (raw === 'light' || raw === 'dark') saved = raw;
      } catch (_) {}
      this.apply(saved);
      document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const cur = document.documentElement.getAttribute('data-theme') || 'dark';
          this.apply(cur === 'dark' ? 'light' : 'dark');
        });
      });
    },
    apply(mode) {
      document.documentElement.setAttribute('data-theme', mode);
      try { localStorage.setItem(THEME_KEY, mode); } catch (_) {}
      document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
        const label = mode === 'dark' ? 'JASNY' : 'CIEMNY';
        const icon = mode === 'dark' ? '☀' : '☾';
        btn.innerHTML = `<span aria-hidden="true">${icon}</span><span class="header-icon-btn__label">${label}</span>`;
        btn.setAttribute('aria-label', mode === 'dark' ? 'Przełącz na jasny motyw' : 'Przełącz na ciemny motyw');
      });
    }
  };

  // Favorites / Saved Events Controller
  const PortalFavorites = {
    _set: null,
    _load() {
      if (this._set) return this._set;
      try {
        const parsed = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
        this._set = new Set(Array.isArray(parsed) ? parsed : []);
      } catch (_) {
        this._set = new Set();
      }
      return this._set;
    },
    _persist() {
      try { localStorage.setItem(FAV_KEY, JSON.stringify([...this._load()])); } catch (_) {}
      this.syncCounters();
    },
    syncCounters() {
      const cnt = String(this.count());
      document.querySelectorAll('[data-saved-count]').forEach((el) => {
        el.textContent = cnt;
      });
    },
    has(id) {
      return this._load().has(id);
    },
    toggle(id) {
      const s = this._load();
      const added = !s.has(id);
      if (added) s.add(id);
      else s.delete(id);
      this._persist();
      PortalToast.show(added ? 'ZAPISANO WYDARZENIE NA TWOJEJ LIŚCIE' : 'USUNIĘTO Z ZAPISANYCH');
      return added;
    },
    count() {
      return this._load().size;
    },
    all() {
      return [...this._load()];
    }
  };

  // Fullscreen Poster Lightbox
  const PortalLightbox = {
    open(localJpgPath, captionText) {
      const modal = document.getElementById('lightboxModal');
      const img = document.getElementById('lightboxImg');
      const cap = document.getElementById('lightboxCap');
      if (!modal || !img) return;
      const prefix = getRootPrefix();
      const clean = String(localJpgPath || '').replace(/^\.\.\//, '');
      const base = clean.split('/').pop().replace(/\.(jpg|jpeg|png)$/i, '');
      img.src = `${prefix}assets/webp/${base}.webp`;
      img.onerror = function () {
        this.onerror = null;
        this.src = `${prefix}${clean}`;
      };
      img.alt = captionText || 'Powiększony plakat wydarzenia';
      if (cap) cap.textContent = captionText || '';
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
    },
    close() {
      const modal = document.getElementById('lightboxModal');
      if (!modal) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
    }
  };

  // Saved Drawer & Mobile Hamburger Menu
  function initGlobalChrome() {
    PortalTheme.init();
    PortalFavorites.syncCounters();

    // Mobile Hamburger Menu
    const navBackdrop = document.getElementById('mobileMenuBackdrop');
    const openMenuBtns = document.querySelectorAll('[data-open-mobile-menu]');
    const closeMenuBtns = document.querySelectorAll('[data-close-mobile-menu]');

    function setMobileMenu(open) {
      if (!navBackdrop) return;
      navBackdrop.classList.toggle('is-open', open);
      navBackdrop.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.classList.toggle('is-locked', open);
      openMenuBtns.forEach((b) => b.setAttribute('aria-expanded', open ? 'true' : 'false'));
    }

    openMenuBtns.forEach((b) => b.addEventListener('click', () => setMobileMenu(true)));
    closeMenuBtns.forEach((b) => b.addEventListener('click', () => setMobileMenu(false)));
    navBackdrop?.addEventListener('click', (e) => {
      if (e.target === navBackdrop || e.target.closest('.mobile-drawer__link')) {
        setMobileMenu(false);
      }
    });

    // Saved Events Drawer
    const savedBackdrop = document.getElementById('savedDrawerBackdrop');
    const savedListEl = document.getElementById('savedDrawerList');

    function renderSavedList() {
      if (!savedListEl) return;
      const events = window.KOCIEWIE_EVENTS || [];
      const prefix = getRootPrefix();
      const items = PortalFavorites.all()
        .map((id) => events.find((e) => e.id === id))
        .filter(Boolean);

      if (!items.length) {
        savedListEl.innerHTML = `<p class="section-lead">Brak zapisanych wydarzeń. Kliknij ikonę serca na wybranym plakacie.</p>`;
        return;
      }

      savedListEl.innerHTML = items
        .map((ev) => {
          const gd = parseGraphicDate(ev.startDate);
          const clean = ev.localPoster.replace(/^\.\.\//, '');
          const base = clean.split('/').pop().replace(/\.(jpg|jpeg|png)$/i, '');
          return `
            <div class="saved-item-card">
              <img src="${escapeHtml(prefix + 'assets/webp/' + base + '.webp')}" alt="" loading="lazy" />
              <div>
                <div class="eyebrow-tag">${gd.day} ${gd.month} · ${escapeHtml(ev.townName)}</div>
                <a href="${escapeHtml(getEventPageHref(ev.id))}" class="saved-item-card__title">${escapeHtml(ev.title)}</a>
              </div>
              <button type="button" class="header-icon-btn" data-remove-saved="${escapeHtml(ev.id)}" aria-label="Usuń">✕</button>
            </div>
          `;
        })
        .join('');

      savedListEl.querySelectorAll('[data-remove-saved]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.removeSaved;
          PortalFavorites.toggle(id);
          renderSavedList();
          syncAllSaveButtons(id, false);
        });
      });
    }

    function setSavedDrawer(open) {
      if (!savedBackdrop) return;
      if (open) renderSavedList();
      savedBackdrop.classList.toggle('is-open', open);
      savedBackdrop.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.classList.toggle('is-locked', open);
    }

    document.querySelectorAll('[data-open-saved]').forEach((b) => b.addEventListener('click', () => setSavedDrawer(true)));
    document.querySelectorAll('[data-close-saved]').forEach((b) => b.addEventListener('click', () => setSavedDrawer(false)));
    savedBackdrop?.addEventListener('click', (e) => {
      if (e.target === savedBackdrop) setSavedDrawer(false);
    });

    // Lightbox Close
    const lb = document.getElementById('lightboxModal');
    lb?.addEventListener('click', (e) => {
      if (e.target === lb || e.target.closest('[data-close-lightbox]')) {
        PortalLightbox.close();
      }
    });

    // Delegated Card Save & Share Clicks across entire document
    document.addEventListener('click', (e) => {
      const saveBtn = e.target.closest('[data-save-trigger]');
      if (saveBtn) {
        e.preventDefault();
        const id = saveBtn.dataset.saveTrigger;
        const added = PortalFavorites.toggle(id);
        syncAllSaveButtons(id, added);
        return;
      }

      const shareBtn = e.target.closest('[data-share-trigger]');
      if (shareBtn && window.PortalShare) {
        e.preventDefault();
        window.PortalShare.openModal(shareBtn.dataset.shareTrigger);
      }
    });

    // Global Escape Handler
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setMobileMenu(false);
        setSavedDrawer(false);
        PortalLightbox.close();
        if (window.PortalShare) window.PortalShare.closeModal();
      }
    });

    // Scroll Reveal Observer (Reduced Motion Safe)
    const reveals = document.querySelectorAll('.reveal-block');
    if ('IntersectionObserver' in window && reveals.length) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add('is-visible');
              io.unobserve(en.target);
            }
          });
        },
        { rootMargin: '0px 0px -50px 0px', threshold: 0.05 }
      );
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
    }
  }

  function syncAllSaveButtons(eventId, isSaved) {
    document.querySelectorAll(`[data-save-trigger="${eventId}"]`).forEach((btn) => {
      btn.classList.toggle('is-saved', isSaved);
      btn.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
    });
  }

  window.PortalUtils = {
    escapeHtml,
    getRootPrefix,
    getEventPageHref,
    getCanonicalEventUrl,
    getMapUrl,
    buildPicture,
    parseGraphicDate,
    computeStatus,
    renderPosterCard,
    Icons,
    PortalToast,
    PortalTheme,
    PortalFavorites,
    PortalLightbox,
    initGlobalChrome
  };
})();
