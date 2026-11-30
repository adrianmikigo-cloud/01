/* ==========================================================================
   KOCIEWIE PULSE · SPORT & EVENT MAGAZINE (www22) — Core Utilities & Motion
   Emil Kowalski Standards:
   - Scoped adoptedStyleSheets (never :root CSS vars on scroll, zero inline style)
   - Vaul 1:1 Pointer-Capture Drag-to-Dismiss with rubber-band + velocity > 0.11
   - Dynamic theme-color sync & Sonner-inspired toast lifecycle
   ========================================================================== */
(function (window) {
  'use strict';

  var MONTHS_GENITIVE_UPPER = [
    'STYCZNIA', 'LUTEGO', 'MARCA', 'KWIETNIA', 'MAJA', 'CZERWCA',
    'LIPCA', 'SIERPNIA', 'WRZEŚNIA', 'PAŹDZIERNIKA', 'LISTOPADA', 'GRUDNIA'
  ];

  var MONTHS_SHORT_UPPER = [
    'STY', 'LUT', 'MAR', 'KWI', 'MAJ', 'CZE',
    'LIP', 'SIE', 'WRZ', 'PAŹ', 'LIS', 'GRU'
  ];

  var DAYS_SHORT_UPPER = ['NIEDZ', 'PON', 'WT', 'ŚR', 'CZW', 'PT', 'SOB'];

  var CATEGORY_META = {
    all: { label: 'WSZYSTKIE WYDARZENIA', short: 'WSZYSTKIE' },
    sport: { label: 'SPORT I RYWALIZACJA', short: 'SPORT' },
    koncerty: { label: 'KONCERTY I MUZYKA', short: 'KONCERTY' },
    jarmarki: { label: 'FESTIWALE I JARMARKI', short: 'JARMARKI' },
    teatr: { label: 'TEATR, SCENA I STAND-UP', short: 'SCENA' },
    rodzina: { label: 'RODZINA I REKREACJA', short: 'RODZINA' },
    wystawy: { label: 'KULTURA, GALERIE I GALE', short: 'KULTURA' }
  };

  /* Normalize KOCIEWIE_EVENTS / KOCIEWIE_TOWNS / KOCIEWIE_VIDEOS -> window.KOCIEWIE_DATA */
  function bootstrapData() {
    if (window.KOCIEWIE_DATA && Array.isArray(window.KOCIEWIE_DATA.events)) {
      return window.KOCIEWIE_DATA;
    }
    var rawEvents = window.KOCIEWIE_EVENTS || [];
    var rawTowns = window.KOCIEWIE_TOWNS || [];
    var rawVideos = window.KOCIEWIE_VIDEOS || [];

    var events = rawEvents.map(function (ev) {
      var descArr = Array.isArray(ev.description) ? ev.description : [ev.description || ev.excerpt || ''];
      var ticketItem = (ev.multimedia || []).find(function (m) {
        return /bilet|zapis|rejestrac|kup/i.test(m.label || '') || m.type === 'tickets';
      });
      return {
        id: ev.id,
        title: ev.title,
        subtitle: ev.subtitle || '',
        category: ev.category || 'koncerty',
        categoryLabel: ev.categoryLabel || '',
        dateStart: ev.startDate,
        dateEnd: ev.endDate || ev.startDate,
        time: ev.time || 'WG PROGRAMU',
        city: ev.townName || 'Starogard Gdański',
        municipality: ev.townSlug || '',
        venue: ev.venue || '',
        address: ev.address || '',
        organizer: ev.organizer || '',
        price: ev.priceText || (ev.isFree ? 'Wstęp wolny' : 'Sprawdź u organizatora'),
        isFree: Boolean(ev.isFree),
        image: ev.localPoster || 'assets/scraped/bieg-kociewski-start.jpg',
        imageAlt: ev.title,
        isPoster: ev.posterOrientation === 'portrait' || /plakat/i.test(ev.localPoster || ''),
        featured: Boolean(ev.sliderFeatured),
        summary: ev.excerpt || descArr[0] || '',
        descriptionParagraphs: descArr,
        description: descArr.join(' '),
        highlights: ev.highlights || [],
        gallery: ev.gallery || [],
        multimedia: ev.multimedia || [],
        sourceName: ev.sourceName || 'Oficjalny organizator',
        sourceUrl: ev.sourceUrl || '',
        ticketUrl: ev.ticketUrl || (ticketItem ? ticketItem.url : ''),
        ticketLabel: ticketItem ? ticketItem.label : (ev.ticketUrl ? 'BILETY / REJESTRACJA' : '')
      };
    });

    var videos = rawVideos.map(function (v) {
      return {
        id: v.id,
        title: v.title,
        channel: v.source || 'KOCIEWIE TV',
        views: v.town || 'KOCIEWIE',
        duration: v.duration || 'WIDEO HD',
        youtubeId: v.youtubeId || '',
        thumb: v.localThumb || 'assets/scraped/kociewskie-diably-mecz-1.jpg',
        url: v.videoUrl || v.channelUrl || 'https://www.youtube.com/watch?v=SY6LpEV0upk',
        description: v.description || ''
      };
    });

    window.KOCIEWIE_DATA = {
      events: events,
      municipalities: rawTowns,
      videos: videos,
      meta: window.KOCIEWIE_PORTAL_META || {}
    };
    return window.KOCIEWIE_DATA;
  }

  bootstrapData();

  /* Scoped CSSStyleSheet registry (avoids inline CSS attributes and :root recalc) */
  var dynamicSheets = {};
  function setDynamicRule(key, cssRuleText) {
    try {
      if (window.CSSStyleSheet && document.adoptedStyleSheets) {
        if (!dynamicSheets[key]) {
          var sheet = new CSSStyleSheet();
          dynamicSheets[key] = sheet;
          document.adoptedStyleSheets = document.adoptedStyleSheets.concat([sheet]);
        }
        dynamicSheets[key].replaceSync(cssRuleText || '');
      }
    } catch (e) {}
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getBasePrefix() {
    var path = window.location.pathname || '';
    return path.indexOf('/wydarzenia/') !== -1 ? '../' : '';
  }

  function resolveAsset(relPath) {
    if (!relPath) return '';
    if (/^https?:\/\//i.test(relPath)) return relPath;
    return getBasePrefix() + relPath.replace(/^\.?\//, '');
  }

  function toModernImageSources(jpgPath) {
    var clean = String(jpgPath || 'assets/scraped/bieg-kociewski-start.jpg').replace(/^\.?\//, '');
    var resolvedJpg = resolveAsset(clean);
    var m = clean.match(/^assets\/scraped\/([^/]+)\.(jpe?g|png)$/i);
    if (!m) {
      return { jpg: resolvedJpg, webp: '', avif: '' };
    }
    var slug = m[1];
    return {
      jpg: resolvedJpg,
      webp: resolveAsset('assets/webp/' + slug + '.webp'),
      avif: resolveAsset('assets/avif/' + slug + '.avif')
    };
  }

  function renderPicture(jpgPath, alt, imgClass, loading, fetchPriority) {
    var src = toModernImageSources(jpgPath);
    var loadAttr = loading ? ' loading="' + loading + '"' : ' loading="lazy"';
    var fpAttr = fetchPriority ? ' fetchpriority="' + fetchPriority + '"' : '';
    var clsAttr = imgClass ? ' class="' + escapeHtml(imgClass) + '"' : '';
    var sources = '';
    if (src.avif) {
      sources += '<source srcset="' + escapeHtml(src.avif) + '" type="image/avif">';
    }
    if (src.webp) {
      sources += '<source srcset="' + escapeHtml(src.webp) + '" type="image/webp">';
    }
    return (
      '<picture>' +
      sources +
      '<img src="' + escapeHtml(src.jpg) + '" alt="' + escapeHtml(alt || '') + '"' +
      clsAttr + loadAttr + fpAttr + ' decoding="async">' +
      '</picture>'
    );
  }

  function parseIsoDate(iso) {
    var parts = String(iso || '2026-11-30').split('-');
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0);
  }

  function getTodayKey() {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, '0');
    var d = String(now.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function formatGraphicDate(event) {
    var start = parseIsoDate(event.dateStart);
    var dayNum = String(start.getDate()).padStart(2, '0');
    var monthShort = MONTHS_SHORT_UPPER[start.getMonth()];
    var monthFull = MONTHS_GENITIVE_UPPER[start.getMonth()];
    var year = start.getFullYear();
    var dow = DAYS_SHORT_UPPER[start.getDay()];

    if (event.dateEnd && event.dateEnd !== event.dateStart) {
      var end = parseIsoDate(event.dateEnd);
      var endDay = String(end.getDate()).padStart(2, '0');
      if (end.getMonth() === start.getMonth() && end.getFullYear() === start.getFullYear()) {
        return {
          day: dayNum + '–' + endDay,
          shortMonth: monthShort,
          fullRest: monthFull + ' ' + year,
          fullBanner: dayNum + '–' + endDay + ' ' + monthFull + ' ' + year,
          dow: dow
        };
      }
      return {
        day: dayNum + '.' + String(start.getMonth() + 1).padStart(2, '0'),
        shortMonth: '– ' + endDay + '.' + String(end.getMonth() + 1).padStart(2, '0'),
        fullRest: MONTHS_GENITIVE_UPPER[end.getMonth()] + ' ' + end.getFullYear(),
        fullBanner:
          dayNum + ' ' + monthShort + ' – ' + endDay + ' ' + MONTHS_SHORT_UPPER[end.getMonth()] + ' ' + end.getFullYear(),
        dow: dow
      };
    }

    return {
      day: dayNum,
      shortMonth: monthShort,
      fullRest: monthFull + ' ' + year,
      fullBanner: dayNum + ' ' + monthFull + ' ' + year,
      dow: dow
    };
  }

  function computeEventStatus(event) {
    var today = getTodayKey();
    var start = event.dateStart;
    var end = event.dateEnd || event.dateStart;

    if (end < today) {
      return { code: 'ended', label: 'ZAKOŃCZONE', badgeClass: 'status-badge--ended' };
    }
    if (start <= today && end >= today) {
      return { code: 'live', label: 'TRWA DZIŚ', badgeClass: 'status-badge--live' };
    }
    var regText = ((event.price || '') + ' ' + (event.ticketLabel || '')).toLowerCase();
    if (event.ticketUrl || /zapis|rejestrac|zgłosz|bilet|karnet/.test(regText)) {
      return { code: 'reg', label: 'REJESTRACJA', badgeClass: 'status-badge--reg' };
    }
    return { code: 'upcoming', label: 'NADCHODZI', badgeClass: 'status-badge--upcoming' };
  }

  function getEventPageHref(eventId) {
    var prefix = getBasePrefix();
    return prefix + 'wydarzenia/' + encodeURIComponent(eventId) + '.html';
  }

  function getEventCanonicalUrl(eventId) {
    var origin = window.location.origin && window.location.origin !== 'null'
      ? window.location.origin
      : 'https://kociewieteraz.pl';
    var pathname = window.location.pathname || '/';
    var rootPath = pathname
      .replace(/\/wydarzenia\/[^/]*$/, '/')
      .replace(/\/(index|event)\.html$/, '/');
    if (!rootPath.endsWith('/')) rootPath += '/';
    return origin + rootPath + 'wydarzenia/' + encodeURIComponent(eventId) + '.html';
  }

  function getCategoryLabel(cat) {
    return (CATEGORY_META[cat] && CATEGORY_META[cat].label) || String(cat || 'WYDARZENIE').toUpperCase();
  }

  function getCategoryShort(cat) {
    return (CATEGORY_META[cat] && CATEGORY_META[cat].short) || String(cat || 'EVENT').toUpperCase();
  }

  var SAVED_KEY = 'kociewie_pulse_www22_saved';
  function getSavedIds() {
    try {
      var raw = localStorage.getItem(SAVED_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function isEventSaved(id) {
    return getSavedIds().indexOf(id) !== -1;
  }

  function toggleSavedEvent(id) {
    var ids = getSavedIds();
    var idx = ids.indexOf(id);
    var added = false;
    if (idx === -1) {
      ids.push(id);
      added = true;
    } else {
      ids.splice(idx, 1);
    }
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(ids));
    } catch (e) {}
    window.dispatchEvent(new CustomEvent('kociewie:saved-change', { detail: { ids: ids, id: id, added: added } }));
    return added;
  }

  var THEME_KEY = 'kociewie_pulse_www22_theme';
  function syncThemeMeta(theme) {
    var color = theme === 'light' ? '#f4f6f9' : '#06080d';
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
      m.setAttribute('content', color);
    });
  }

  function initTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch (e) {}
    var theme = saved === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    syncThemeMeta(theme);
    return theme;
  }

  function toggleTheme() {
    var current = document.documentElement.getAttribute('data-theme') || 'dark';
    var next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    syncThemeMeta(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (e) {}
    return next;
  }

  function showToast(message) {
    var stack = document.getElementById('toastStack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'toastStack';
      stack.className = 'toast-stack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    var item = document.createElement('div');
    item.className = 'toast-banner';
    item.textContent = message;
    stack.appendChild(item);

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        item.setAttribute('data-mounted', 'true');
      });
    });

    setTimeout(function () {
      item.removeAttribute('data-mounted');
      setTimeout(function () {
        if (item.parentNode) item.parentNode.removeChild(item);
      }, 420);
    }, 2600);
  }

  /* Vaul-Inspired 1:1 Pointer Drag-to-Dismiss for Mobile Bottom Sheets */
  function attachSheetDrag(backdropEl, sheetEl, styleKey, onClose) {
    if (!backdropEl || !sheetEl || !sheetEl.id) return;

    var startY = 0;
    var startX = 0;
    var lastY = 0;
    var lastTime = 0;
    var velocityY = 0;
    var dragging = false;
    var pointerId = null;

    sheetEl.addEventListener('pointerdown', function (e) {
      if (window.innerWidth >= 768) return;
      if (e.button && e.button !== 0) return;
      if (sheetEl.scrollTop > 2) return;
      var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;

      pointerId = e.pointerId;
      startY = e.clientY;
      startX = e.clientX;
      lastY = e.clientY;
      lastTime = performance.now();
      velocityY = 0;
      dragging = false;
    });

    sheetEl.addEventListener('pointermove', function (e) {
      if (pointerId === null || e.pointerId !== pointerId) return;
      var dy = e.clientY - startY;
      var dx = e.clientX - startX;

      if (!dragging) {
        if (Math.abs(dy) < 8) return;
        if (Math.abs(dx) > Math.abs(dy) || (dy < 0 && sheetEl.scrollTop > 0)) {
          pointerId = null;
          return;
        }
        dragging = true;
        try {
          sheetEl.setPointerCapture(pointerId);
        } catch (err) {}
      }

      var now = performance.now();
      var dt = Math.max(1, now - lastTime);
      velocityY = (e.clientY - lastY) / dt;
      lastY = e.clientY;
      lastTime = now;

      var offset = dy >= 0 ? dy : -Math.round(Math.sqrt(Math.abs(dy)) * 3.2);
      setDynamicRule(
        styleKey,
        '#' + sheetEl.id + ' { transform: translate3d(0, ' + offset + 'px, 0) !important; transition: none !important; }'
      );
    });

    function finishGesture(e) {
      if (pointerId === null || (e && e.pointerId !== pointerId)) return;
      var totalDy = (e ? e.clientY : lastY) - startY;
      var wasDragging = dragging;
      pointerId = null;
      dragging = false;

      if (!wasDragging) return;
      setDynamicRule(styleKey, '');

      var sheetHeight = sheetEl.offsetHeight || 360;
      if (totalDy > sheetHeight * 0.32 || (totalDy > 24 && velocityY > 0.11)) {
        onClose();
      }
    }

    sheetEl.addEventListener('pointerup', finishGesture);
    sheetEl.addEventListener('pointercancel', function () {
      pointerId = null;
      dragging = false;
      setDynamicRule(styleKey, '');
    });
  }

  function renderPosterCard(event, opts) {
    opts = opts || {};
    var status = computeEventStatus(event);
    var gDate = formatGraphicDate(event);
    var href = getEventPageHref(event.id);
    var saved = isEventSaved(event.id);
    var spanClass = opts.spanClass ? ' ' + opts.spanClass : '';
    var imgClass = 'poster-card__img' + (event.isPoster ? ' poster-card__img--portrait' : '');
    var isFree = event.isFree || /bezpłat|wstęp wolny|darmow/i.test(event.price || '');
    var catShort = getCategoryShort(event.category);

    return (
      '<article class="poster-card' + spanClass + '" data-event-id="' + escapeHtml(event.id) + '">' +
        '<div class="poster-card__visual">' +
          '<a href="' + escapeHtml(href) + '" aria-label="' + escapeHtml(event.title) + '">' +
            renderPicture(event.image, event.imageAlt || event.title, imgClass, opts.eager ? 'eager' : 'lazy', opts.eager ? 'high' : '') +
            '<div class="poster-card__shade"></div>' +
          '</a>' +
          '<div class="poster-card__top">' +
            '<span class="status-badge ' + status.badgeClass + '">' + escapeHtml(status.label) + '</span>' +
            '<div class="poster-card__quick-actions">' +
              '<button type="button" class="card-circle-btn js-quick-share" data-share-id="' + escapeHtml(event.id) + '" aria-label="Udostępnij wydarzenie: ' + escapeHtml(event.title) + '" title="Udostępnij">' +
                '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>' +
              '</button>' +
              '<button type="button" class="card-circle-btn js-save-btn' + (saved ? ' is-saved' : '') + '" data-save-id="' + escapeHtml(event.id) + '" aria-pressed="' + (saved ? 'true' : 'false') + '" aria-label="Zapisz wydarzenie: ' + escapeHtml(event.title) + '" title="Zapisz na później">' +
                '<svg width="18" height="18" viewBox="0 0 24 24" fill="' + (saved ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="poster-card__date-stamp">' +
            '<div class="graphic-date-pill">' +
              '<span class="graphic-date-pill__day">' + escapeHtml(gDate.day) + '</span>' +
              '<span class="graphic-date-pill__month">' + escapeHtml(gDate.shortMonth) + '</span>' +
            '</div>' +
            '<span class="poster-card__cat-tag">' + escapeHtml(catShort) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="poster-card__body">' +
          '<div class="poster-card__location">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>' +
            '<span>' + escapeHtml((event.city || 'KOCIEWIE').toUpperCase()) + ' · ' + escapeHtml(event.venue || '') + '</span>' +
          '</div>' +
          '<h3 class="poster-card__title"><a href="' + escapeHtml(href) + '">' + escapeHtml(event.title) + '</a></h3>' +
          '<p class="poster-card__excerpt">' + escapeHtml(event.summary || '') + '</p>' +
          '<div class="poster-card__footer">' +
            '<span class="poster-card__price' + (isFree ? ' is-free' : '') + '">' + escapeHtml(event.price || 'SPRAWDŹ SZCZEGÓŁY') + '</span>' +
            '<a href="' + escapeHtml(href) + '" class="card-details-btn">' +
              '<span>SZCZEGÓŁY</span>' +
              '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>' +
            '</a>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function initGlobalChrome() {
    initTheme();

    document.querySelectorAll('.js-theme-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = toggleTheme();
        showToast(next === 'light' ? 'TRYB JASNY AKTYWNY' : 'TRYB CIEMNY AKTYWNY');
      });
    });

    var drawerBackdrop = document.getElementById('mobileDrawerBackdrop');
    var drawerPanel = document.getElementById('mobileDrawerPanel');
    var openMenuBtn = document.getElementById('openMobileMenuBtn');
    var closeMenuBtn = document.getElementById('closeMobileMenuBtn');

    function closeMobileMenu() {
      if (!drawerBackdrop) return;
      drawerBackdrop.classList.remove('is-open');
      drawerBackdrop.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      if (openMenuBtn) openMenuBtn.setAttribute('aria-expanded', 'false');
    }

    function openMobileMenu() {
      if (!drawerBackdrop) return;
      drawerBackdrop.classList.add('is-open');
      drawerBackdrop.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      if (openMenuBtn) openMenuBtn.setAttribute('aria-expanded', 'true');
    }

    if (openMenuBtn) openMenuBtn.addEventListener('click', openMobileMenu);
    if (closeMenuBtn) closeMenuBtn.addEventListener('click', closeMobileMenu);
    if (drawerBackdrop) {
      drawerBackdrop.addEventListener('click', function (e) {
        if (e.target === drawerBackdrop) closeMobileMenu();
      });
      drawerBackdrop.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', closeMobileMenu);
      });
      attachSheetDrag(drawerBackdrop, drawerPanel, 'drag-nav', closeMobileMenu);
    }

    var savedBackdrop = document.getElementById('savedDrawerBackdrop');
    var savedPanel = document.getElementById('savedSheetPanel');
    var closeSavedBtn = document.getElementById('closeSavedDrawerBtn');

    function renderSavedDrawerList() {
      var listEl = document.getElementById('savedEventsList');
      var data = window.KOCIEWIE_DATA;
      var ids = getSavedIds();
      document.querySelectorAll('.js-saved-count').forEach(function (el) {
        el.textContent = String(ids.length);
      });
      if (!listEl || !data) return;

      if (!ids.length) {
        listEl.innerHTML =
          '<div class="empty-state-box">' +
            '<h3 class="empty-state-box__title">SCHOWEK JEST PUSTY</h3>' +
            '<p>KLIKNIJ IKONĘ ZAKŁADKI NA PLAKACIE WYDARZENIA, ABY ZAPISAĆ JE POD RĘKĄ.</p>' +
          '</div>';
        return;
      }

      var items = data.events.filter(function (ev) {
        return ids.indexOf(ev.id) !== -1;
      });

      listEl.innerHTML = items.map(function (ev) {
        var gDate = formatGraphicDate(ev);
        var src = toModernImageSources(ev.image);
        return (
          '<div class="saved-item-card">' +
            '<img src="' + escapeHtml(src.webp || src.jpg) + '" alt="' + escapeHtml(ev.title) + '" loading="lazy">' +
            '<div class="saved-item-card__meta">' +
              '<span class="eyebrow-tag">' + escapeHtml(gDate.fullBanner) + '</span>' +
              '<a class="saved-item-card__title" href="' + escapeHtml(getEventPageHref(ev.id)) + '">' + escapeHtml(ev.title) + '</a>' +
            '</div>' +
            '<button type="button" class="card-circle-btn is-saved js-save-btn" data-save-id="' + escapeHtml(ev.id) + '" aria-label="Usuń ze schowka">✕</button>' +
          '</div>'
        );
      }).join('');
    }

    function closeSavedDrawer() {
      if (!savedBackdrop) return;
      savedBackdrop.classList.remove('is-open');
      savedBackdrop.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
    }

    document.querySelectorAll('.js-open-saved').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!savedBackdrop) return;
        renderSavedDrawerList();
        savedBackdrop.classList.add('is-open');
        savedBackdrop.setAttribute('aria-hidden', 'false');
        document.body.classList.add('is-locked');
      });
    });

    if (closeSavedBtn) closeSavedBtn.addEventListener('click', closeSavedDrawer);
    if (savedBackdrop) {
      savedBackdrop.addEventListener('click', function (e) {
        if (e.target === savedBackdrop) closeSavedDrawer();
      });
      attachSheetDrag(savedBackdrop, savedPanel, 'drag-saved', closeSavedDrawer);
    }

    var lastLightboxTrigger = null;
    document.addEventListener('click', function (e) {
      var saveBtn = e.target.closest('.js-save-btn');
      if (saveBtn) {
        e.preventDefault();
        var id = saveBtn.getAttribute('data-save-id');
        if (!id) return;
        var added = toggleSavedEvent(id);
        showToast(added ? 'ZAPISANO W SCHOWKU WYDARZEŃ' : 'USUNIĘTO ZE SCHOWKA');
        return;
      }

      var lbTrigger = e.target.closest('[data-lightbox-src]');
      if (lbTrigger) {
        e.preventDefault();
        lastLightboxTrigger = lbTrigger;
        openLightbox(
          lbTrigger.getAttribute('data-lightbox-src'),
          lbTrigger.getAttribute('data-lightbox-caption') || ''
        );
      }
    });

    window.addEventListener('kociewie:saved-change', function () {
      var ids = getSavedIds();
      document.querySelectorAll('.js-save-btn').forEach(function (btn) {
        var id = btn.getAttribute('data-save-id');
        var active = ids.indexOf(id) !== -1;
        btn.classList.toggle('is-saved', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderSavedDrawerList();
    });

    var lightbox = document.getElementById('lightboxModal');
    var lightboxImg = document.getElementById('lightboxImg');
    var lightboxCap = document.getElementById('lightboxCaption');
    var lightboxClose = document.getElementById('lightboxCloseBtn');

    function openLightbox(src, caption) {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = src;
      lightboxImg.alt = caption || 'Podgląd plakatu wydarzenia';
      if (lightboxCap) lightboxCap.textContent = caption;
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      if (lightboxClose) lightboxClose.focus();
    }

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      if (lastLightboxTrigger && typeof lastLightboxTrigger.focus === 'function') {
        lastLightboxTrigger.focus();
        lastLightboxTrigger = null;
      }
    }

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightbox) {
      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) closeLightbox();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeMobileMenu();
        closeSavedDrawer();
        closeLightbox();
        if (window.KociewieShare && window.KociewieShare.closeModal) {
          window.KociewieShare.closeModal();
        }
      }
    });

    var revealEls = document.querySelectorAll('.reveal-block');
    if ('IntersectionObserver' in window && revealEls.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }

    renderSavedDrawerList();
  }

  window.KociewieUtils = {
    bootstrapData: bootstrapData,
    escapeHtml: escapeHtml,
    getBasePrefix: getBasePrefix,
    resolveAsset: resolveAsset,
    toModernImageSources: toModernImageSources,
    renderPicture: renderPicture,
    parseIsoDate: parseIsoDate,
    getTodayKey: getTodayKey,
    formatGraphicDate: formatGraphicDate,
    computeEventStatus: computeEventStatus,
    getEventPageHref: getEventPageHref,
    getEventCanonicalUrl: getEventCanonicalUrl,
    getCategoryLabel: getCategoryLabel,
    getCategoryShort: getCategoryShort,
    getSavedIds: getSavedIds,
    isEventSaved: isEventSaved,
    toggleSavedEvent: toggleSavedEvent,
    setDynamicRule: setDynamicRule,
    attachSheetDrag: attachSheetDrag,
    showToast: showToast,
    renderPosterCard: renderPosterCard,
    initGlobalChrome: initGlobalChrome,
    CATEGORY_META: CATEGORY_META
  };
})(window);
