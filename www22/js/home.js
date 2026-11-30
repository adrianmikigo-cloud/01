/* ==========================================================================
   KOCIEWIE PULSE · SPORT & EVENT MAGAZINE (www22) — Homepage Controller
   - Compositor-only #heroParallaxBg rule (zero :root recalc, zero inline CSS)
   - Duplicated clip-path category tabs (animate/RECIPES.md)
   - Horizontal swipe hysteresis on Hero stage (gestures/SKILL.md)
   ========================================================================== */
(function (window) {
  'use strict';

  var U = window.KociewieUtils;
  var data = window.KOCIEWIE_DATA;
  if (!U || !data || !document.getElementById('heroSpotlight')) return;

  var allEvents = (data.events || []).slice().sort(function (a, b) {
    return String(a.dateStart).localeCompare(String(b.dateStart));
  });

  var todayKey = U.getTodayKey();
  var upcomingEvents = allEvents.filter(function (ev) {
    return (ev.dateEnd || ev.dateStart) >= todayKey;
  });
  if (!upcomingEvents.length) {
    upcomingEvents = allEvents.slice();
  }

  /* ------------------------------------------------------------------------
     1. HERO STAGE + HORIZONTAL SWIPE + SCOPED COMPOSITOR PARALLAX
     ------------------------------------------------------------------------ */
  var heroSlides = upcomingEvents.filter(function (ev) { return ev.isPoster; }).slice(0, 8);
  if (heroSlides.length < 6) {
    heroSlides = upcomingEvents.slice(0, 8);
  }
  var activeHeroIdx = 0;
  var heroTimer = null;

  function renderHeroSlide(idx) {
    activeHeroIdx = (idx + heroSlides.length) % heroSlides.length;
    var ev = heroSlides[activeHeroIdx];
    if (!ev) return;

    var status = U.computeEventStatus(ev);
    var gDate = U.formatGraphicDate(ev);
    var href = U.getEventPageHref(ev.id);
    var saved = U.isEventSaved(ev.id);
    var imgSrc = U.toModernImageSources(ev.image);

    var bgWrap = document.getElementById('heroParallaxBg');
    if (bgWrap) {
      bgWrap.innerHTML = U.renderPicture(ev.image, '', '', 'eager', 'high');
    }

    var spotlight = document.getElementById('heroSpotlight');
    spotlight.innerHTML =
      '<div class="hero-copy">' +
        '<div class="hero-badges">' +
          '<span class="status-badge ' + status.badgeClass + '">' + U.escapeHtml(status.label) + '</span>' +
          '<span class="hero-cat-pill">' + U.escapeHtml(U.getCategoryLabel(ev.category)) + '</span>' +
        '</div>' +
        '<div class="hero-graphic-date">' +
          '<span class="hero-graphic-date__day">' + U.escapeHtml(gDate.day) + '</span>' +
          '<span class="hero-graphic-date__rest">' + U.escapeHtml(gDate.fullRest) + '</span>' +
        '</div>' +
        '<h1 class="hero-title">' + U.escapeHtml(ev.title) + '</h1>' +
        '<div class="hero-location">' +
          '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>' +
          '<span>' + U.escapeHtml((ev.city || 'KOCIEWIE').toUpperCase()) + ' · ' + U.escapeHtml(ev.venue || '') + ' · GODZ. ' + U.escapeHtml(ev.time || 'WG PROGRAMU') + '</span>' +
        '</div>' +
        '<p class="hero-lead">' + U.escapeHtml(ev.summary || '') + '</p>' +
        '<div class="hero-actions">' +
          '<a href="' + U.escapeHtml(href) + '" class="btn btn--primary">' +
            '<span>OTWÓRZ STRONĘ WYDARZENIA</span>' +
            '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>' +
          '</a>' +
          '<button type="button" class="btn btn--glass js-quick-share" data-share-id="' + U.escapeHtml(ev.id) + '">' +
            '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>' +
            '<span>UDOSTĘPNIJ</span>' +
          '</button>' +
          '<button type="button" class="btn btn--glass js-save-btn' + (saved ? ' is-saved' : '') + '" data-save-id="' + U.escapeHtml(ev.id) + '" aria-pressed="' + (saved ? 'true' : 'false') + '">' +
            '<svg width="17" height="17" viewBox="0 0 24 24" fill="' + (saved ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>' +
            '<span>ZAPISZ</span>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="hero-poster-card">' +
        '<div class="hero-poster-card__backdrop" aria-hidden="true">' +
          U.renderPicture(ev.image, '', '', 'eager') +
        '</div>' +
        '<a href="' + U.escapeHtml(href) + '" class="hero-poster-card__main" aria-label="Zobacz szczegóły: ' + U.escapeHtml(ev.title) + '">' +
          U.renderPicture(ev.image, ev.imageAlt || ev.title, 'hero-poster-card__img', 'eager', 'high') +
        '</a>' +
        '<button type="button" class="hero-poster-card__zoom" data-lightbox-src="' + U.escapeHtml(imgSrc.webp || imgSrc.jpg) + '" data-lightbox-caption="' + U.escapeHtml(ev.title + ' — ' + gDate.fullBanner) + '">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>' +
          '<span>POWIĘKSZ PLAKAT</span>' +
        '</button>' +
      '</div>';

    document.querySelectorAll('.hero-rail-item').forEach(function (item, i) {
      var active = i === activeHeroIdx;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function renderHeroRail() {
    var rail = document.getElementById('heroPosterRail');
    if (!rail) return;
    rail.innerHTML = heroSlides.map(function (ev, idx) {
      var gDate = U.formatGraphicDate(ev);
      return (
        '<button type="button" role="tab" class="hero-rail-item' + (idx === 0 ? ' is-active' : '') + '" data-hero-idx="' + idx + '" aria-selected="' + (idx === 0 ? 'true' : 'false') + '">' +
          U.renderPicture(ev.image, ev.title, '', idx < 4 ? 'eager' : 'lazy') +
          '<div class="hero-rail-item__overlay">' +
            '<span class="hero-rail-item__date">' + U.escapeHtml(gDate.day + ' ' + gDate.shortMonth) + ' · ' + U.escapeHtml((ev.city || '').toUpperCase()) + '</span>' +
            '<span class="hero-rail-item__title">' + U.escapeHtml(ev.title) + '</span>' +
          '</div>' +
        '</button>'
      );
    }).join('');

    rail.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-hero-idx]');
      if (!btn) return;
      renderHeroSlide(Number(btn.getAttribute('data-hero-idx')));
      restartHeroAutoplay();
    });

    var prevBtn = document.getElementById('heroPrevBtn');
    var nextBtn = document.getElementById('heroNextBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        renderHeroSlide(activeHeroIdx - 1);
        restartHeroAutoplay();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        renderHeroSlide(activeHeroIdx + 1);
        restartHeroAutoplay();
      });
    }

    /* Horizontal swipe hysteresis on Hero stage (gestures/SKILL.md) */
    var heroSpotlight = document.getElementById('heroSpotlight');
    if (heroSpotlight) {
      var sx = 0;
      var sy = 0;
      heroSpotlight.addEventListener('pointerdown', function (e) {
        sx = e.clientX;
        sy = e.clientY;
      });
      heroSpotlight.addEventListener('pointerup', function (e) {
        var dx = e.clientX - sx;
        var dy = e.clientY - sy;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          renderHeroSlide(dx < 0 ? activeHeroIdx + 1 : activeHeroIdx - 1);
          restartHeroAutoplay();
        }
      });
    }
  }

  function restartHeroAutoplay() {
    if (heroTimer) clearInterval(heroTimer);
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    heroTimer = setInterval(function () {
      if (!document.hidden) {
        renderHeroSlide(activeHeroIdx + 1);
      }
    }, 7500);
  }

  /* Scoped compositor-only parallax on #heroParallaxBg (NEVER :root!) */
  var reducedMotionMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (!reducedMotionMQ || !reducedMotionMQ.matches) {
    var parallaxTicking = false;
    window.addEventListener('scroll', function () {
      if (parallaxTicking) return;
      parallaxTicking = true;
      window.requestAnimationFrame(function () {
        var y = Math.min(48, Math.max(0, window.scrollY * 0.14));
        U.setDynamicRule(
          'hero-parallax',
          '#heroParallaxBg { transform: translate3d(0, ' + y.toFixed(1) + 'px, 0) scale(1.06); }'
        );
        parallaxTicking = false;
      });
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     2. UPCOMING POSTERS & FEATURED EDITORIAL BENTO
     ------------------------------------------------------------------------ */
  function renderUpcomingGrid() {
    var grid = document.getElementById('upcomingPostersGrid');
    if (!grid) return;
    grid.innerHTML = upcomingEvents.slice(0, 4).map(function (ev) {
      return U.renderPosterCard(ev);
    }).join('');
  }

  function renderFeaturedBento() {
    var grid = document.getElementById('featuredBentoGrid');
    if (!grid) return;

    var priorityIds = [
      'stg-bieg-szpęgawski-2026',
      'gniew-viva-oliva-2026',
      'owidz-kupalnocka-2026',
      'tczew-jarmark-bozonarodzeniowy-2026',
      'swiecie-blues-na-swiecie-2026',
      'pelplin-jarmark-cysterski-2026',
      'stg-dni-starogardu-2026'
    ];

    var picks = [];
    priorityIds.forEach(function (id) {
      var found = allEvents.find(function (e) { return e.id === id; });
      if (found) picks.push(found);
    });
    allEvents.forEach(function (ev) {
      if (picks.length < 7 && ev.featured && picks.indexOf(ev) === -1) {
        picks.push(ev);
      }
    });

    grid.innerHTML = picks.slice(0, 7).map(function (ev, idx) {
      var spanClass = '';
      if (idx === 0) spanClass = 'poster-card--hero-span';
      else if (idx === 5 || idx === 6) spanClass = 'poster-card--wide-span';
      return U.renderPosterCard(ev, { spanClass: spanClass });
    }).join('');
  }

  /* ------------------------------------------------------------------------
     3. DYNAMIC REPERTUAR + DUPLICATED CLIP-PATH TABS + MUNICIPALITY STRIP
     ------------------------------------------------------------------------ */
  var filterState = {
    category: 'all',
    city: 'all',
    dateKey: 'all',
    query: '',
    timeframe: 'upcoming'
  };

  var categoryList = ['all', 'sport', 'koncerty', 'festiwale', 'kultura', 'rodzina', 'historia'];

  function updateCategoryClipIndicator() {
    var track = document.getElementById('categoryTabsTrack');
    if (!track) return;
    var activeBtn = track.querySelector('.js-cat-base[data-cat="' + filterState.category + '"]');
    if (!activeBtn) return;

    track.querySelectorAll('.js-cat-base').forEach(function (btn) {
      var isAct = btn === activeBtn;
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });

    var totalW = track.offsetWidth || 1;
    var leftPct = (activeBtn.offsetLeft / totalW) * 100;
    var rightPct = Math.max(0, 100 - ((activeBtn.offsetLeft + activeBtn.offsetWidth) / totalW) * 100);
    U.setDynamicRule(
      'cat-clip',
      '#categoryClipCopy { clip-path: inset(0 ' + rightPct.toFixed(2) + '% 0 ' + leftPct.toFixed(2) + '% round 999px); }'
    );
  }

  function renderFilterControls() {
    var track = document.getElementById('categoryTabsTrack');
    if (track) {
      var buttonsHtml = categoryList.map(function (cat) {
        var count = cat === 'all'
          ? allEvents.length
          : allEvents.filter(function (e) { return e.category === cat; }).length;
        return (
          '<button type="button" class="filter-pill js-cat-base" data-cat="' + cat + '" aria-pressed="' + (cat === filterState.category ? 'true' : 'false') + '">' +
            '<span>' + U.escapeHtml(U.getCategoryShort(cat)) + '</span>' +
            '<span class="tabular-nums">(' + count + ')</span>' +
          '</button>'
        );
      }).join('');

      var copyHtml = categoryList.map(function (cat) {
        var count = cat === 'all'
          ? allEvents.length
          : allEvents.filter(function (e) { return e.category === cat; }).length;
        return (
          '<span class="filter-pill" aria-hidden="true">' +
            '<span>' + U.escapeHtml(U.getCategoryShort(cat)) + '</span>' +
            '<span class="tabular-nums">(' + count + ')</span>' +
          '</span>'
        );
      }).join('');

      track.innerHTML =
        buttonsHtml +
        '<div id="categoryClipCopy" class="clip-tabs-active-copy" aria-hidden="true">' + copyHtml + '</div>';

      track.addEventListener('click', function (e) {
        var btn = e.target.closest('.js-cat-base[data-cat]');
        if (!btn) return;
        filterState.category = btn.getAttribute('data-cat');
        updateCategoryClipIndicator();
        applyCatalogFilters();
      });

      requestAnimationFrame(updateCategoryClipIndicator);
      window.addEventListener('resize', updateCategoryClipIndicator, { passive: true });
    }

    /* City Select + Quick Municipality Pill Strip */
    var citySelect = document.getElementById('cityFilterSelect');
    var citiesMap = {};
    allEvents.forEach(function (ev) {
      if (ev.city) citiesMap[ev.city] = (citiesMap[ev.city] || 0) + 1;
    });
    var sortedCities = Object.keys(citiesMap).sort(function (a, b) { return a.localeCompare(b, 'pl'); });

    if (citySelect) {
      citySelect.innerHTML =
        '<option value="all">WSZYSTKIE MIEJSCOWOŚCI (' + sortedCities.length + ')</option>' +
        sortedCities.map(function (c) {
          return '<option value="' + U.escapeHtml(c) + '">' + U.escapeHtml(c.toUpperCase()) + ' (' + citiesMap[c] + ')</option>';
        }).join('');
      citySelect.addEventListener('change', function () {
        filterState.city = citySelect.value;
        syncTownPills();
        applyCatalogFilters();
      });
    }

    var townRail = document.getElementById('townPillRail');
    if (townRail) {
      townRail.innerHTML =
        '<button type="button" class="town-pill is-active" data-town="all">CAŁY REGION (' + allEvents.length + ')</button>' +
        sortedCities.map(function (c) {
          return (
            '<button type="button" class="town-pill" data-town="' + U.escapeHtml(c) + '">' +
              U.escapeHtml(c.toUpperCase()) + ' (' + citiesMap[c] + ')' +
            '</button>'
          );
        }).join('');

      townRail.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-town]');
        if (!btn) return;
        filterState.city = btn.getAttribute('data-town');
        if (citySelect) citySelect.value = filterState.city;
        syncTownPills();
        applyCatalogFilters();
      });
    }

    var timeframeSelect = document.getElementById('timeframeSelect');
    if (timeframeSelect) {
      timeframeSelect.addEventListener('change', function () {
        filterState.timeframe = timeframeSelect.value;
        applyCatalogFilters();
      });
    }

    var searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        filterState.query = searchInput.value.trim().toLowerCase();
        applyCatalogFilters();
      });
    }

    /* Graphic Date Strip */
    var dateStrip = document.getElementById('dateCalendarStrip');
    if (dateStrip) {
      var seenDates = [];
      allEvents.forEach(function (ev) {
        if ((ev.dateEnd || ev.dateStart) >= todayKey && seenDates.indexOf(ev.dateStart) === -1) {
          seenDates.push(ev.dateStart);
        }
      });
      seenDates = seenDates.slice(0, 18);

      dateStrip.innerHTML =
        '<button type="button" class="date-tile is-active" data-date-key="all">' +
          '<span class="date-tile__dow">PEŁNY</span>' +
          '<span class="date-tile__num">2026</span>' +
          '<span class="date-tile__mon">WSZYSTKIE</span>' +
        '</button>' +
        seenDates.map(function (iso) {
          var sample = { dateStart: iso, dateEnd: iso };
          var gd = U.formatGraphicDate(sample);
          return (
            '<button type="button" class="date-tile" data-date-key="' + iso + '">' +
              '<span class="date-tile__dow">' + U.escapeHtml(gd.dow) + '</span>' +
              '<span class="date-tile__num">' + U.escapeHtml(gd.day) + '</span>' +
              '<span class="date-tile__mon">' + U.escapeHtml(gd.shortMonth) + '</span>' +
            '</button>'
          );
        }).join('');

      dateStrip.addEventListener('click', function (e) {
        var tile = e.target.closest('[data-date-key]');
        if (!tile) return;
        filterState.dateKey = tile.getAttribute('data-date-key');
        dateStrip.querySelectorAll('.date-tile').forEach(function (t) {
          t.classList.toggle('is-active', t === tile);
        });
        applyCatalogFilters();
      });
    }

    var resetBtn = document.getElementById('resetFiltersBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        filterState.category = 'all';
        filterState.city = 'all';
        filterState.dateKey = 'all';
        filterState.query = '';
        filterState.timeframe = 'all';
        if (citySelect) citySelect.value = 'all';
        if (timeframeSelect) timeframeSelect.value = 'all';
        if (searchInput) searchInput.value = '';
        syncTownPills();
        updateCategoryClipIndicator();
        document.querySelectorAll('#dateCalendarStrip .date-tile').forEach(function (t) {
          t.classList.toggle('is-active', t.getAttribute('data-date-key') === 'all');
        });
        applyCatalogFilters();
      });
    }
  }

  function syncTownPills() {
    document.querySelectorAll('#townPillRail [data-town]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-town') === filterState.city);
    });
  }

  function applyCatalogFilters() {
    var grid = document.getElementById('catalogGrid');
    var countEl = document.getElementById('catalogCountLabel');
    if (!grid) return;

    var filtered = allEvents.filter(function (ev) {
      if (filterState.timeframe === 'upcoming' && (ev.dateEnd || ev.dateStart) < todayKey) return false;
      if (filterState.timeframe === 'past' && (ev.dateEnd || ev.dateStart) >= todayKey) return false;
      if (filterState.category !== 'all' && ev.category !== filterState.category) return false;
      if (filterState.city !== 'all' && ev.city !== filterState.city) return false;
      if (filterState.dateKey !== 'all') {
        var end = ev.dateEnd || ev.dateStart;
        if (!(ev.dateStart <= filterState.dateKey && end >= filterState.dateKey)) return false;
      }
      if (filterState.query) {
        var hay = (
          (ev.title || '') + ' ' +
          (ev.city || '') + ' ' +
          (ev.venue || '') + ' ' +
          (ev.summary || '') + ' ' +
          (ev.organizer || '')
        ).toLowerCase();
        if (hay.indexOf(filterState.query) === -1) return false;
      }
      return true;
    });

    if (countEl) {
      countEl.textContent = 'WYŚWIETLANO ' + filtered.length + ' Z ' + allEvents.length + ' WYDARZEŃ';
    }

    if (!filtered.length) {
      grid.innerHTML =
        '<div class="empty-state-box">' +
          '<h3 class="empty-state-box__title">BRAK WYDARZEŃ DLA WYBRANYCH FILTRÓW</h3>' +
          '<p>ZRESETUJ FILTRY LUB PRZEŁĄCZ ZAKRES DAT NA PEŁNY SEZON 2026 (WSZYSTKIE 43 WYDARZENIA).</p>' +
        '</div>';
      return;
    }

    grid.innerHTML = filtered.map(function (ev, idx) {
      var spanClass = (idx % 7 === 0) ? 'poster-card--wide-span' : '';
      return U.renderPosterCard(ev, { spanClass: spanClass });
    }).join('');
  }

  /* ------------------------------------------------------------------------
     4. MULTIMEDIA VIDEO ARENA & MASONRY GALLERY
     ------------------------------------------------------------------------ */
  var videos = data.videos || [];
  var activeVideoIdx = 0;

  function renderVideoStage(idx, autoplay) {
    activeVideoIdx = idx;
    var v = videos[idx];
    if (!v) return;
    var playerBox = document.getElementById('videoStagePlayer');
    var metaBox = document.getElementById('videoStageMeta');
    if (!playerBox || !metaBox) return;

    if (autoplay && v.youtubeId) {
      playerBox.innerHTML =
        '<iframe src="https://www.youtube-nocookie.com/embed/' + U.escapeHtml(v.youtubeId) + '?autoplay=1&rel=0" ' +
        'title="' + U.escapeHtml(v.title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    } else {
      playerBox.innerHTML =
        U.renderPicture(v.thumb, v.title, '', 'lazy') +
        '<button type="button" class="video-play-trigger" id="playActiveVideoBtn" aria-label="Odtwórz wideo: ' + U.escapeHtml(v.title) + '">' +
          '<span class="video-play-trigger__circle">' +
            '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>' +
          '</span>' +
          '<span class="status-badge status-badge--reg">ODTWÓRZ WIDEO HD · ' + U.escapeHtml(v.duration || '') + '</span>' +
        '</button>';
      var playBtn = document.getElementById('playActiveVideoBtn');
      if (playBtn) {
        playBtn.addEventListener('click', function () {
          if (v.youtubeId) {
            renderVideoStage(activeVideoIdx, true);
          } else {
            window.open(v.url, '_blank', 'noopener,noreferrer');
          }
        });
      }
    }

    metaBox.innerHTML =
      '<span class="eyebrow-tag">' + U.escapeHtml((v.channel || 'YOUTUBE').toUpperCase()) + ' · ' + U.escapeHtml(v.views || '') + '</span>' +
      '<h3 class="video-stage-meta__title">' + U.escapeHtml(v.title) + '</h3>' +
      '<a href="' + U.escapeHtml(v.url) + '" target="_blank" rel="noopener noreferrer" class="btn btn--glass">' +
        '<span>OTWÓRZ NA YOUTUBE</span>' +
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>' +
      '</a>';

    document.querySelectorAll('.video-list-card').forEach(function (card, i) {
      card.classList.toggle('is-active', i === activeVideoIdx);
    });
  }

  function renderVideoPlaylistAndGallery() {
    var listEl = document.getElementById('videoPlaylist');
    if (listEl && videos.length) {
      listEl.innerHTML = videos.map(function (v, i) {
        return (
          '<button type="button" class="video-list-card' + (i === 0 ? ' is-active' : '') + '" data-video-idx="' + i + '">' +
            '<div class="video-list-card__thumb">' + U.renderPicture(v.thumb, v.title, '', 'lazy') + '</div>' +
            '<div>' +
              '<span class="eyebrow-tag">' + U.escapeHtml(v.duration || 'WIDEO') + '</span>' +
              '<h4 class="video-list-card__title">' + U.escapeHtml(v.title) + '</h4>' +
            '</div>' +
          '</button>'
        );
      }).join('');

      listEl.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-video-idx]');
        if (!btn) return;
        renderVideoStage(Number(btn.getAttribute('data-video-idx')), true);
      });
      renderVideoStage(videos[1] && videos[1].youtubeId ? 1 : 0, false);
    }

    var masonry = document.getElementById('galleryMasonry');
    if (masonry) {
      var galleryItems = [
        { img: 'assets/scraped/evt-bieg-szpegawski.jpg', cap: 'BIEG SZPĘGAWSKI · STAROGARD GD.', cls: 'gallery-tile--tall' },
        { img: 'assets/scraped/gniew-castle.jpg', cap: 'ZAMEK KRZYŻACKI W GNIEWIE · TURNIEJE I VIVA OLIVA', cls: 'gallery-tile--wide' },
        { img: 'assets/scraped/evt-kupalnocka.jpg', cap: 'FESTIWAL KUPAŁNOCKA · GRODZISKO OWIDZ', cls: '' },
        { img: 'assets/scraped/evt-blues-swiecie.jpg', cap: 'BLUES NA ŚWIECIE FESTIVAL · AMFITEATR ŚWIECIE', cls: '' },
        { img: 'assets/scraped/tczew-bridge.jpg', cap: 'MOSTY TCZEWSKIE I BULWAR NADWIŚLAŃSKI', cls: 'gallery-tile--wide' },
        { img: 'assets/scraped/evt-kociewski-festiwal-biegowy.jpg', cap: 'KOCIEWSKI FESTIWAL BIEGOWY · GRUPA CHojnice–STAROGARD', cls: '' },
        { img: 'assets/scraped/pelplin-cathedral.jpg', cap: 'JARMARK CYSTERSKI I BAZYLIKA W PELPLINIE', cls: '' },
        { img: 'assets/scraped/wda-kayaking.jpg', cap: 'SPŁYWY KAJAKOWE RZEKĄ WDĄ · BORY TUCHOLSKIE', cls: '' }
      ];

      masonry.innerHTML = galleryItems.map(function (g) {
        var modern = U.toModernImageSources(g.img);
        return (
          '<button type="button" class="gallery-tile ' + g.cls + '" data-lightbox-src="' + U.escapeHtml(modern.webp || modern.jpg) + '" data-lightbox-caption="' + U.escapeHtml(g.cap) + '">' +
            U.renderPicture(g.img, g.cap, '', 'lazy') +
            '<span class="gallery-tile__caption">' + U.escapeHtml(g.cap) + '</span>' +
          '</button>'
        );
      }).join('');
    }
  }

  /* Initialize Homepage */
  U.initGlobalChrome();
  renderHeroRail();
  renderHeroSlide(0);
  restartHeroAutoplay();
  renderUpcomingGrid();
  renderFeaturedBento();
  renderFilterControls();
  applyCatalogFilters();
  renderVideoPlaylistAndGallery();
})(window);
