/**
 * KOCIEWIE ARENA & EVENTS MAGAZINE (www21) — Homepage Controller
 * Visual-First Sports & Event Magazine Layout:
 * 1. Full-Bleed Parallax Hero + Poster Switcher Rail
 * 2. NAJBLIŻSZE WYDARZENIA (Chronological Visual Poster Grid)
 * 3. NAJWAŻNIEJSZE WYDARZENIA (Asymmetric Magazine Bento)
 * 4. KALENDARZ & WSZYSTKIE WYDARZENIA (Graphic Date Strip + Asymmetric Grid)
 * 5. GALERIA / MEDIA (Embedded YouTube Arena Player + Masonry Wall)
 * 6. SOCIAL MEDIA HUB (Instagram · Facebook · YouTube · TikTok)
 */

(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const U = window.PortalUtils;
    if (!U) return;
    U.initGlobalChrome();

    const heroRoot = document.getElementById('heroStage');
    if (!heroRoot) return;

    const events = window.KOCIEWIE_EVENTS || [];
    const towns = window.KOCIEWIE_TOWNS || [];
    const categories = window.KOCIEWIE_CATEGORIES || [];
    const videos = window.KOCIEWIE_VIDEOS || [];
    const refDate = (window.KOCIEWIE_PORTAL_META && window.KOCIEWIE_PORTAL_META.referenceDate) || '2026-11-30';
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // =========================================================================
    // 1. HERO SECTION — Sports-First & Headline Event Stage + Subtle Parallax
    // =========================================================================
    const heroSelectionIds = [
      'diably-mecz-domowy-grudzien-2026',
      'k24-malo26-nocny-marsz-kociewie-2026',
      'k24-bielawki-bieg-mikolajkowy-2026',
      'k24-stara-kiszewa-mistrzostwa-tanca-2026',
      'sck-swiateczny-jarmark-starogard-2026',
      'k24-kacper-rucinski-stg-2026',
      'k24-lydka-grubasa-tczew-2026',
      'owidz-xv-jarmark-bozonarodzeniowy-2026',
      'osir-34-bieg-kociewski-2026',
      'owidz-light-festiwal-2026'
    ];

    const heroSlides = heroSelectionIds
      .map((id) => events.find((e) => e.id === id))
      .filter(Boolean);

    if (!heroSlides.length && events.length) {
      heroSlides.push(...events.slice(0, 8));
    }

    let heroIdx = 0;
    let heroTimer = null;
    const heroBgEl = document.getElementById('heroBgMedia');
    const heroSpotlightEl = document.getElementById('heroSpotlight');
    const heroRailEl = document.getElementById('heroPosterRail');

    function renderHeroSlide(animate = false) {
      const ev = heroSlides[heroIdx];
      if (!ev || !heroSpotlightEl) return;

      const gd = U.parseGraphicDate(ev.startDate);
      const status = U.computeStatus(ev, refDate);
      const href = U.getEventPageHref(ev.id);

      if (heroBgEl) {
        heroBgEl.innerHTML = U.buildPicture(ev.localPoster, '', '', true);
      }

      heroSpotlightEl.innerHTML = `
        <div class="hero-copy">
          <div class="hero-badges">
            <span class="status-badge ${status.cls}">${status.label}</span>
            <span class="hero-cat-pill">${U.escapeHtml(ev.categoryLabel)}</span>
          </div>

          <div class="hero-graphic-date">
            <span class="hero-graphic-date__day">${gd.day}</span>
            <span class="hero-graphic-date__rest">${gd.month} ${gd.year} · ${gd.weekday}</span>
          </div>

          <h1 class="hero-title">${U.escapeHtml(ev.title)}</h1>

          <div class="hero-location">
            ${U.Icons.pin}
            <span>${U.escapeHtml(ev.townName)} / ${U.escapeHtml(ev.venue)}</span>
          </div>

          <p class="hero-lead">${U.escapeHtml(ev.excerpt)}</p>

          <div class="hero-actions">
            <a href="${U.escapeHtml(href)}" class="btn btn--primary">
              <span>SPRAWDŹ SZCZEGÓŁY WYDARZENIA</span>
              ${U.Icons.arrowRight}
            </a>
            <button type="button" class="btn btn--glass" data-share-trigger="${U.escapeHtml(ev.id)}">
              ${U.Icons.share}
              <span>UDOSTĘPNIJ</span>
            </button>
          </div>
        </div>

        <div class="hero-poster-card">
          <div class="hero-poster-card__backdrop">
            ${U.buildPicture(ev.localPoster, '', '', false)}
          </div>
          <a href="${U.escapeHtml(href)}" class="hero-poster-card__main" aria-label="Otwórz stronę wydarzenia: ${U.escapeHtml(ev.title)}">
            ${U.buildPicture(ev.localPoster, ev.title, 'hero-poster-card__img', true)}
          </a>
          <button type="button" class="hero-poster-card__zoom" id="heroZoomBtn" aria-label="Powiększ plakat">
            ${U.Icons.zoom} PLAKAT HD
          </button>
        </div>
      `;

      if (animate && !prefersReducedMotion && heroSpotlightEl.animate) {
        heroSpotlightEl.animate(
          [
            { opacity: 0.45, transform: 'translate3d(16px, 0, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' }
          ],
          { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      }

      document.getElementById('heroZoomBtn')?.addEventListener('click', () => {
        U.PortalLightbox.open(ev.localPoster, `${ev.title.toUpperCase()} — ${ev.townName.toUpperCase()}`);
      });

      if (heroRailEl) {
        heroRailEl.querySelectorAll('.hero-rail-item').forEach((btn, i) => {
          const active = i === heroIdx;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-current', active ? 'true' : 'false');
        });
      }
    }

    function renderHeroRail() {
      if (!heroRailEl) return;
      heroRailEl.innerHTML = heroSlides
        .map((ev, i) => {
          const gd = U.parseGraphicDate(ev.startDate);
          return `
            <button
              type="button"
              class="hero-rail-item ${i === heroIdx ? 'is-active' : ''}"
              data-hero-idx="${i}"
              aria-label="Pokaż na scenie głównej: ${U.escapeHtml(ev.title)}"
            >
              ${U.buildPicture(ev.localPoster, '', '', false)}
              <span class="hero-rail-item__overlay">
                <span class="hero-rail-item__date">${gd.day} ${gd.monthShort} · ${U.escapeHtml(ev.townName.split(' ')[0])}</span>
                <span class="hero-rail-item__title">${U.escapeHtml(ev.title)}</span>
              </span>
            </button>
          `;
        })
        .join('');

      heroRailEl.querySelectorAll('[data-hero-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          heroIdx = Number(btn.dataset.heroIdx);
          renderHeroSlide(true);
          restartHeroAuto();
        });
      });
    }

    function stepHero(delta, animate = true) {
      heroIdx = (heroIdx + delta + heroSlides.length) % heroSlides.length;
      renderHeroSlide(animate);
      restartHeroAuto();
    }

    function restartHeroAuto() {
      if (heroTimer) clearInterval(heroTimer);
      if (!prefersReducedMotion) {
        heroTimer = setInterval(() => stepHero(1, true), 7200);
      }
    }

    document.getElementById('heroPrevBtn')?.addEventListener('click', () => stepHero(-1, true));
    document.getElementById('heroNextBtn')?.addEventListener('click', () => stepHero(1, true));

    // Touch Swipe on Hero Stage
    let touchStartX = 0;
    heroRoot.addEventListener('pointerdown', (e) => {
      touchStartX = e.clientX;
    });
    heroRoot.addEventListener('pointerup', (e) => {
      const dx = e.clientX - touchStartX;
      if (Math.abs(dx) > 55 && !e.target.closest('button, a')) {
        stepHero(dx < 0 ? 1 : -1, true);
      }
    });

    // Subtle Parallax via Adopted CSSStyleSheet (Zero Inline CSS!)
    if (!prefersReducedMotion && 'CSSStyleSheet' in window && document.adoptedStyleSheets) {
      try {
        const parallaxSheet = new CSSStyleSheet();
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, parallaxSheet];
        let ticking = false;
        window.addEventListener(
          'scroll',
          () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
              const y = Math.min(48, Math.max(0, window.scrollY * 0.14));
              parallaxSheet.replaceSync(`:root { --hero-parallax-y: ${y.toFixed(1)}px; }`);
              ticking = false;
            });
          },
          { passive: true }
        );
      } catch (_) {}
    }

    renderHeroRail();
    renderHeroSlide(false);
    restartHeroAuto();

    // =========================================================================
    // 2. SEKCJA: NAJBLIŻSZE WYDARZENIA (Chronological Visual Poster Showcase)
    // =========================================================================
    const upcomingGridEl = document.getElementById('upcomingPosterGrid');
    if (upcomingGridEl) {
      const chronological = events
        .filter((ev) => !ev.isFlagshipArchive && ev.endDate >= refDate)
        .sort((a, b) => {
          const ea = a.startDate < refDate ? refDate : a.startDate;
          const eb = b.startDate < refDate ? refDate : b.startDate;
          return ea.localeCompare(eb);
        })
        .slice(0, 8);

      upcomingGridEl.innerHTML = chronological.map((ev) => U.renderPosterCard(ev)).join('');
    }

    // =========================================================================
    // 3. SEKCJA: NAJWAŻNIEJSZE WYDARZENIA (Asymmetric Magazine Bento)
    // =========================================================================
    const featuredBentoEl = document.getElementById('featuredBentoGrid');
    if (featuredBentoEl) {
      const flagshipIds = [
        'diably-mecz-domowy-grudzien-2026',
        'sck-swiateczny-jarmark-starogard-2026',
        'k24-malo26-nocny-marsz-kociewie-2026',
        'k24-bielawki-bieg-mikolajkowy-2026',
        'sck-xi-bal-prezydencki-starogard-2027',
        'osir-34-bieg-kociewski-2026',
        'k24-lydka-grubasa-tczew-2026'
      ];
      const featuredList = flagshipIds
        .map((id) => events.find((e) => e.id === id))
        .filter(Boolean);

      featuredBentoEl.innerHTML = featuredList
        .map((ev, idx) => {
          let span = '';
          if (idx === 0) span = 'hero';
          else if (idx === 5 || idx === 6) span = 'wide';
          return U.renderPosterCard(ev, { span });
        })
        .join('');
    }

    // =========================================================================
    // 4. SEKCJA: KALENDARZ & WSZYSTKIE WYDARZENIA (Asymmetric Catalog + Filters)
    // =========================================================================
    const catalogState = {
      q: '',
      town: 'all',
      cat: 'all',
      status: 'all',
      dateFilter: 'all'
    };

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('town')) catalogState.town = urlParams.get('town');
    if (urlParams.get('cat')) catalogState.cat = urlParams.get('cat');

    const searchInputEl = document.getElementById('catalogSearchInput');
    const townSelectEl = document.getElementById('catalogTownSelect');
    const statusSelectEl = document.getElementById('catalogStatusSelect');
    const catRailEl = document.getElementById('catalogCategoryRail');
    const dateStripEl = document.getElementById('catalogDateStrip');
    const catalogGridEl = document.getElementById('catalogAsymmetricGrid');
    const catalogCountEl = document.getElementById('catalogResultsCount');
    const resetBtnEl = document.getElementById('catalogResetBtn');

    // Populate Municipality Select
    if (townSelectEl) {
      townSelectEl.innerHTML =
        `<option value="all">WSZYSTKIE LOKALIZACJE (${events.length})</option>` +
        towns
          .map((t) => {
            const cnt = events.filter((e) => e.townSlug === t.slug).length;
            return `<option value="${U.escapeHtml(t.slug)}" ${catalogState.town === t.slug ? 'selected' : ''}>${U.escapeHtml(t.name.toUpperCase())} (${cnt})</option>`;
          })
          .join('');
    }

    // Populate Category Pills (Sports promoted prominently right after ALL!)
    const orderedCats = [
      categories.find((c) => c.slug === 'all') || { slug: 'all', label: 'Wszystkie' },
      categories.find((c) => c.slug === 'sport'),
      ...categories.filter((c) => c.slug !== 'all' && c.slug !== 'sport')
    ].filter(Boolean);

    function renderCategoryPills() {
      if (!catRailEl) return;
      catRailEl.innerHTML = orderedCats
        .map(
          (c) => `
            <button
              type="button"
              class="filter-pill ${catalogState.cat === c.slug ? 'is-active' : ''}"
              data-cat-pill="${U.escapeHtml(c.slug)}"
            >
              <span>${U.escapeHtml(c.label)}</span>
            </button>
          `
        )
        .join('');

      catRailEl.querySelectorAll('[data-cat-pill]').forEach((btn) => {
        btn.addEventListener('click', () => {
          catalogState.cat = btn.dataset.catPill;
          renderCategoryPills();
          renderCatalogGrid(true);
        });
      });
    }

    // Build Graphic Date Strip from real unique upcoming dates + months
    const uniqueDates = [...new Set(events.filter((e) => !e.isFlagshipArchive && e.startDate >= refDate).map((e) => e.startDate))]
      .sort()
      .slice(0, 12);

    function renderDateStrip() {
      if (!dateStripEl) return;
      const allTile = `
        <button type="button" class="date-tile ${catalogState.dateFilter === 'all' ? 'is-active' : ''}" data-date-tile="all">
          <span class="date-tile__dow">PEŁNY</span>
          <span class="date-tile__num">43</span>
          <span class="date-tile__mon">REPERTUAR</span>
        </button>
      `;

      const dayTiles = uniqueDates
        .map((ymd) => {
          const gd = U.parseGraphicDate(ymd);
          return `
            <button type="button" class="date-tile ${catalogState.dateFilter === ymd ? 'is-active' : ''}" data-date-tile="${ymd}">
              <span class="date-tile__dow">${gd.weekdayShort}</span>
              <span class="date-tile__num">${gd.day}</span>
              <span class="date-tile__mon">${gd.monthShort} ${gd.year}</span>
            </button>
          `;
        })
        .join('');

      dateStripEl.innerHTML = allTile + dayTiles;
      dateStripEl.querySelectorAll('[data-date-tile]').forEach((btn) => {
        btn.addEventListener('click', () => {
          catalogState.dateFilter = btn.dataset.dateTile;
          renderDateStrip();
          renderCatalogGrid(true);
        });
      });
    }

    function renderCatalogGrid(animate = false) {
      if (!catalogGridEl) return;
      const q = catalogState.q.trim().toLowerCase();

      const filtered = events
        .filter((ev) => {
          if (catalogState.town !== 'all' && ev.townSlug !== catalogState.town) return false;
          if (catalogState.cat !== 'all' && ev.category !== catalogState.cat) return false;
          if (catalogState.status !== 'all') {
            const st = U.computeStatus(ev, refDate).code;
            if (catalogState.status === 'upcoming' && st !== 'upcoming' && st !== 'live') return false;
            if (catalogState.status === 'registration' && st !== 'registration') return false;
            if (catalogState.status === 'ended' && st !== 'ended') return false;
          }
          if (catalogState.dateFilter !== 'all') {
            if (!(ev.startDate <= catalogState.dateFilter && ev.endDate >= catalogState.dateFilter)) return false;
          }
          if (q) {
            const hay = `${ev.title} ${ev.townName} ${ev.venue} ${ev.categoryLabel} ${ev.organizer}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        })
        .sort((a, b) => {
          const archA = a.isFlagshipArchive ? 1 : 0;
          const archB = b.isFlagshipArchive ? 1 : 0;
          if (archA !== archB) return archA - archB;
          return a.startDate.localeCompare(b.startDate);
        });

      if (catalogCountEl) {
        catalogCountEl.textContent = `WYŚWIETLANO: ${filtered.length} Z ${events.length} WYDARZEŃ`;
      }

      const isFiltered =
        catalogState.q !== '' ||
        catalogState.town !== 'all' ||
        catalogState.cat !== 'all' ||
        catalogState.status !== 'all' ||
        catalogState.dateFilter !== 'all';
      if (resetBtnEl) resetBtnEl.hidden = !isFiltered;

      if (!filtered.length) {
        catalogGridEl.innerHTML = `
          <div class="empty-state-box">
            <h3 class="empty-state-box__title">BRAK WYDARZEŃ DLA WYBRANYCH FILTRÓW</h3>
            <button type="button" class="btn btn--primary" id="emptyCatalogReset">POKAŻ WSZYSTKIE WYDARZENIA</button>
          </div>
        `;
        document.getElementById('emptyCatalogReset')?.addEventListener('click', resetCatalog);
        return;
      }

      catalogGridEl.innerHTML = filtered
        .map((ev, idx) => {
          const span = idx % 7 === 0 ? 'wide' : '';
          return U.renderPosterCard(ev, { span });
        })
        .join('');

      if (animate && !prefersReducedMotion && catalogGridEl.animate) {
        catalogGridEl.animate(
          [
            { opacity: 0.45, transform: 'translate3d(0, 10px, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' }
          ],
          { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      }
    }

    function resetCatalog() {
      catalogState.q = '';
      catalogState.town = 'all';
      catalogState.cat = 'all';
      catalogState.status = 'all';
      catalogState.dateFilter = 'all';
      if (searchInputEl) searchInputEl.value = '';
      if (townSelectEl) townSelectEl.value = 'all';
      if (statusSelectEl) statusSelectEl.value = 'all';
      renderCategoryPills();
      renderDateStrip();
      renderCatalogGrid(true);
    }

    searchInputEl?.addEventListener('input', (e) => {
      catalogState.q = e.target.value;
      renderCatalogGrid(false);
    });
    townSelectEl?.addEventListener('change', (e) => {
      catalogState.town = e.target.value;
      renderCatalogGrid(true);
    });
    statusSelectEl?.addEventListener('change', (e) => {
      catalogState.status = e.target.value;
      renderCatalogGrid(true);
    });
    resetBtnEl?.addEventListener('click', resetCatalog);

    renderCategoryPills();
    renderDateStrip();
    renderCatalogGrid(false);

    // =========================================================================
    // 5. SEKCJA: GALERIA / MEDIA (Click-to-Play YouTube Embed + Masonry Wall)
    // =========================================================================
    const videoStageEl = document.getElementById('videoStageContainer');
    const videoPlaylistEl = document.getElementById('videoPlaylistContainer');
    const galleryMasonryEl = document.getElementById('galleryMasonryWall');

    let activeVideoIdx = 1; // Default to Kociewskie Diabły YouTube Highlight (SY6LpEV0upk)

    function renderMediaArena(autoPlayEmbed = false) {
      const v = videos[activeVideoIdx] || videos[0];
      if (!v || !videoStageEl) return;

      const playerInner =
        autoPlayEmbed && v.youtubeId
          ? `<iframe src="https://www.youtube-nocookie.com/embed/${U.escapeHtml(v.youtubeId)}?autoplay=1&rel=0" title="${U.escapeHtml(v.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
          : `
            ${U.buildPicture(v.localThumb, v.title, '', false)}
            ${
              v.youtubeId
                ? `<button type="button" class="video-play-trigger" id="activateYoutubeEmbedBtn" aria-label="Odtwórz wideo: ${U.escapeHtml(v.title)}">
                    <span class="video-play-trigger__circle">${U.Icons.play}</span>
                    <span class="status-badge status-badge--reg">ODTWÓRZ WIDEO HD</span>
                  </button>`
                : `<a href="${U.escapeHtml(v.videoUrl)}" target="_blank" rel="noopener noreferrer" class="video-play-trigger">
                    <span class="video-play-trigger__circle">${U.Icons.play}</span>
                    <span class="status-badge status-badge--upcoming">OTWÓRZ REPORTAŻ WIDEO ↗</span>
                  </a>`
            }
          `;

      videoStageEl.innerHTML = `
        <div class="video-stage-player">${playerInner}</div>
        <div class="video-stage-meta">
          <span class="eyebrow-tag">${U.escapeHtml(v.source)} · ${U.escapeHtml(v.duration)}</span>
          <h3 class="video-stage-meta__title">${U.escapeHtml(v.title)}</h3>
          <a href="${U.escapeHtml(v.videoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--outline">
            <span>OTWÓRZ NA KANALE ŹRÓDŁOWYM</span>
            ${U.Icons.external}
          </a>
        </div>
      `;

      document.getElementById('activateYoutubeEmbedBtn')?.addEventListener('click', () => {
        renderMediaArena(true);
      });

      if (videoPlaylistEl) {
        videoPlaylistEl.innerHTML = videos
          .map(
            (item, idx) => `
              <button
                type="button"
                class="video-list-card ${idx === activeVideoIdx ? 'is-active' : ''}"
                data-vid-idx="${idx}"
              >
                <div class="video-list-card__thumb">
                  ${U.buildPicture(item.localThumb, '', '', false)}
                </div>
                <div>
                  <span class="eyebrow-tag">${U.escapeHtml(item.duration)}</span>
                  <h4 class="video-list-card__title">${U.escapeHtml(item.title)}</h4>
                </div>
              </button>
            `
          )
          .join('');

        videoPlaylistEl.querySelectorAll('[data-vid-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeVideoIdx = Number(btn.dataset.vidIdx);
            renderMediaArena(false);
          });
        });
      }
    }

    if (galleryMasonryEl) {
      const showcaseEvents = events.filter((e) => e.sliderFeatured || e.category === 'sport').slice(0, 12);
      galleryMasonryEl.innerHTML = showcaseEvents
        .map((ev, idx) => {
          const tileSpan = idx === 0 || idx === 5 ? 'gallery-tile--tall' : idx === 3 ? 'gallery-tile--wide' : '';
          return `
            <button
              type="button"
              class="gallery-tile ${tileSpan}"
              data-gallery-zoom="${U.escapeHtml(ev.id)}"
              aria-label="Powiększ plakat: ${U.escapeHtml(ev.title)}"
            >
              ${U.buildPicture(ev.localPoster, ev.title, '', false)}
              <span class="gallery-tile__caption">${U.escapeHtml(ev.townName)} · ${U.escapeHtml(ev.title)}</span>
            </button>
          `;
        })
        .join('');

      galleryMasonryEl.querySelectorAll('[data-gallery-zoom]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ev = events.find((x) => x.id === btn.dataset.galleryZoom);
          if (ev) U.PortalLightbox.open(ev.localPoster, `${ev.title.toUpperCase()} — ${ev.venue.toUpperCase()}`);
        });
      });
    }

    renderMediaArena(false);

    // Keyboard Arrows for Hero (when not typing in inputs)
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') stepHero(-1, false);
      else if (e.key === 'ArrowRight') stepHero(1, false);
      else if (e.key === '/') {
        e.preventDefault();
        searchInputEl?.focus();
      }
    });
  });
})();
