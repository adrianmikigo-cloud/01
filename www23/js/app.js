/* ==========================================================================
   WYDARZENIA KOCIEWIE – Główny Kontroler Aplikacji (app.js)
   Obsługuje: Stronę główną, Katalog i Kalendarz, Szczegóły wydarzenia,
   Studio Wyboru Wyglądu (5 wariantów × 4 palety), Mapę Leaflet + OSM i Lightbox.
   ========================================================================== */
(function () {
  'use strict';

  const DISCOVER_PLACES = [
    {
      title: 'STAROGARD GDAŃSKI – STOLICA KOCIEWIA',
      subtitle: 'Rynek, Ratusz, Baszta Gdańska, Park Miejski i Sala „Sokół”',
      locationId: 'starogard-gdanski',
      image: 'assets/images/jpg/starogard-rynek-ratusz.jpg',
      desc: 'Historyczne serce regionu nad Wierzycą — gospodarz Dni Starogardu, Biegu Kociewskiego, koncertów SCK i ligowych emocji Kociewskich Diabłów.'
    },
    {
      title: 'GRODZISKO OWIDZ I MUZEUM MITOLOGII SŁOWIAŃSKIEJ',
      subtitle: 'Zrekonstruowany gród wczesnośredniowieczny nad Wierzycą',
      locationId: 'owidz',
      image: 'assets/images/jpg/grodzisko-owidz-panorama.jpg',
      desc: 'Unikatowy w skali Europy kompleks kulturowy: miejsce Jarmarku Bożonarodzeniowego, Festiwalu Światła, obrzędowych Dziadów i plenerowych koncertów.'
    },
    {
      title: 'PELPLIN – POCYSTERSKA BAZYLIKA I JARMARK CYSTERSKI',
      subtitle: 'Gotycka perła Pomorza i Biblia Gutenberga',
      locationId: 'pelplin',
      image: 'assets/images/jpg/pelplin-jarmark-cysterski.jpg',
      desc: 'Monumentalne opactwo cysterskie z XIII–XIV wieku, Muzeum Diecezjalne, Jarmark Cysterski oraz całoroczny program Miejskiego Ośrodka Kultury.'
    },
    {
      title: 'GNIEW – ZAMEK KRZYŻACKI NAD WISŁĄ',
      subtitle: 'Potężna warownia, turnieje rycerskie i panorama Doliny Wisły',
      locationId: 'gniew',
      image: 'assets/images/jpg/zamek-gniew-widok.jpg',
      desc: 'Jedna z najpotężniejszych twierdz zakonu krzyżackiego na lewym brzegu Wisły, urokliwy średniowieczny rynek z podcieniami i żywa historia.'
    },
    {
      title: 'TCZEW – HISTORYCZNE MOSTY WIŚLANE I BULWAR',
      subtitle: 'XIX-wieczne dziedzictwo inżynierii, CKiS i Fabryka Sztuk',
      locationId: 'tczew',
      image: 'assets/images/jpg/tczew-most-kociewie.jpg',
      desc: 'Nadmorski klimat szerokiej Wisły, zabytkowe wieże mostu z 1857 roku, wystawy w Fabryce Sztuk oraz bogata scena koncertowa i teatralna.'
    },
    {
      title: 'BORY TUCHOLSKIE, CZARNA WODA, ZBLEWO I WDA',
      subtitle: 'Szlaki kajakowe, Arboretum Wirty i leśne plenery Kociewia',
      locationId: 'czarna-woda',
      image: 'assets/images/jpg/czarna-woda-splyw-wda.jpg',
      desc: 'Zielone płuca południowego Kociewia: spływy Wdą i Wierzycą, nordic walking w Osowie Leśnym, Arboretum Wirty, rajdy rowerowe i rodzinne festyny.'
    }
  ];

  const GALLERY_ITEMS = [
    { src: 'assets/images/jpg/starogard-rynek-ratusz.jpg', caption: 'Starogard Gdański – Rynek i Ratusz w sercu Kociewia' },
    { src: 'assets/images/jpg/grodzisko-owidz-panorama.jpg', caption: 'Grodzisko Owidz – drewniany gród nad zakolem Wierzycy' },
    { src: 'assets/images/jpg/pelplin-jarmark-cysterski.jpg', caption: 'Pelplin – tradycje cysterskie i wydarzenia kulturalne' },
    { src: 'assets/images/jpg/zamek-gniew-widok.jpg', caption: 'Zamek w Gniewie – średniowieczna warownia nad Wisłą' },
    { src: 'assets/images/jpg/tczew-most-kociewie.jpg', caption: 'Zabytkowe Mosty Tczewskie i Bulwar Nadwiślański' },
    { src: 'assets/images/jpg/skarszewy-mury-obronne.jpg', caption: 'Skarszewy – gotyckie mury obronne z XIV wieku' },
    { src: 'assets/images/jpg/arboretum-wirty-zblewo.jpg', caption: 'Arboretum Wirty koło Zblewa – perła przyrody Kociewia' },
    { src: 'assets/images/jpg/czarna-woda-splyw-wda.jpg', caption: 'Szlak rzeki Wdy w Czarnej Wodzie i Borach Tucholskich' }
  ];

  let activeLeafletMaps = [];
  let lightboxIndex = 0;
  let currentLightboxItems = GALLERY_ITEMS;

  function renderEventCardHtml(ev, index = 0) {
    const { esc } = window.WKUtils;
    const { buildPictureHtml, formatDateHuman, formatDateBadge, getEventHref } = window.WKEvents;
    const href = getEventHref(ev);
    const hasOriginalPoster = Boolean(ev.posterLocal || ev.posterRemote);
    const mediaPath = ev.posterLocal || (ev.posterRemote ? null : ev.fallbackImage);
    const mediaRemote = ev.posterLocal ? null : ev.posterRemote;
    const pictureHtml = buildPictureHtml(
      mediaPath,
      mediaRemote,
      `${ev.title} – ${ev.city}`,
      index < 2
    );

    const mediaKindBadge = hasOriginalPoster
      ? `<span class="cat-badge" style="background:rgba(15,23,42,0.84);color:#fff;border-color:rgba(255,255,255,0.2);">PLAKAT</span>`
      : `<span class="cat-badge" style="background:rgba(15,23,42,0.72);color:#e2e8f0;border-color:rgba(255,255,255,0.16);">FOT. REGIONU</span>`;

    const priceTag = ev.isFree === true
      ? `<span class="event-card__price">WSTĘP WOLNY</span>`
      : ev.priceText
      ? `<span class="event-card__price">${esc(ev.priceText)}</span>`
      : '';

    return `
      <article class="event-card" data-event-id="${esc(ev.id)}">
        <a href="${esc(href)}" class="event-card__media" aria-label="${esc(ev.title)}">
          ${pictureHtml || `<div class="event-card__poster-fallback"><span class="cat-badge" style="--cat-color:${esc(ev.categoryMeta.color)}">${esc(ev.categoryMeta.name)}</span><strong style="font-family:var(--font-display);font-size:1.1rem;text-transform:uppercase;">${esc(ev.title)}</strong></div>`}
          <div class="event-card__badges">
            <span class="cat-badge" style="--cat-color:${esc(ev.categoryMeta.color)};background:rgba(12,15,22,0.86);color:#fff;border-color:rgba(255,255,255,0.22);">
              ${window.WKIcons.svg(ev.categoryMeta.icon, 13)} ${esc(ev.categoryMeta.name)}
            </span>
            <div style="display:flex;gap:0.35rem;align-items:center;">
              ${mediaKindBadge}
              <span class="date-badge">${esc(formatDateBadge(ev.startDate, ev.endDate))}</span>
            </div>
          </div>
        </a>
        <div class="event-card__body">
          <div class="event-card__meta">
            <span>${window.WKIcons.svg('calendar', 14)} ${esc(formatDateHuman(ev.startDate, ev.endDate))}</span>
            ${ev.startTime ? `<span>${window.WKIcons.svg('clock', 14)} ${esc(ev.startTime)}${ev.endTime ? `–${esc(ev.endTime)}` : ''}</span>` : ''}
            <span>${window.WKIcons.svg('map-pin', 14)} ${esc(ev.city)}</span>
          </div>
          <h3 class="event-card__title">
            <a href="${esc(href)}">${esc(ev.title)}</a>
          </h3>
          <p class="event-card__desc">${esc(ev.shortDescription || '')}</p>
          <div class="event-card__footer">
            <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
              ${priceTag}
              <span style="font-size:0.74rem;color:var(--text-muted);font-weight:600;">Źródło: ${esc(ev.sourceName)}</span>
            </div>
            <a href="${esc(href)}" class="event-card__cta">
              Szczegóły ${window.WKIcons.svg('arrow-right', 15)}
            </a>
          </div>
        </div>
      </article>
    `;
  }

  /* ========================================================================
     GLOBALNY NAGŁÓWEK, STOPKA, DOLNY PASEK MOBILNY I SZUFLADY VAUL
     ======================================================================== */
  function renderGlobalChrome(pageId) {
    const prefix = window.WKEvents.getRootPrefix();
    const themeState = window.WKTheme.getState();
    const { esc } = window.WKUtils;

    const headerMount = document.getElementById('site-header-mount');
    if (headerMount) {
      headerMount.innerHTML = `
        <div id="live-preview-banner-slot"></div>
        <header class="site-header">
          <div class="container site-header__inner">
            <a href="${prefix}index.html" class="brand" aria-label="Wydarzenia Kociewie – Strona główna">
              <span class="brand__emblem">${window.WKIcons.svg('cornflower', 22)}</span>
              <span>
                <span class="brand__title">WYDARZENIA KOCIEWIE</span>
                <span class="brand__subtitle">Starogard · Tczew · Pelplin · Gniew · Owidz</span>
              </span>
            </a>

            <nav class="site-nav" aria-label="Nawigacja główna">
              <a href="${prefix}index.html" class="site-nav__link ${pageId === 'home' ? 'is-active' : ''}">Start</a>
              <a href="${prefix}wydarzenia.html" class="site-nav__link ${pageId === 'catalog' ? 'is-active' : ''}">Wydarzenia i Kalendarz</a>
              <a href="${prefix}index.html#sekcja-kalendarz" class="site-nav__link">Kalendarz</a>
              <a href="${prefix}index.html#sekcja-mapa" class="site-nav__link">Mapa Kociewia</a>
              <a href="${prefix}wybor-wygladu.html" class="site-nav__link ${pageId === 'appearance' ? 'is-active' : ''}">Wybór Wyglądu (5×4)</a>
            </nav>

            <div class="header-actions">
              <button type="button" class="btn-icon" data-open-sheet="search" aria-label="Szybkie wyszukiwanie wydarzeń (Ctrl+K)" title="Szukaj wydarzeń (Ctrl+K)">
                ${window.WKIcons.svg('search', 18)}
              </button>
              <button type="button" class="btn btn--secondary" data-open-sheet="appearance" style="min-height:42px;padding:0.45rem 0.85rem;font-size:0.78rem;" title="Przełącz wariant wyglądu i paletę kolorów na żywo">
                ${window.WKIcons.svg('layers', 16)}
                <span class="hide-xs">Wygląd:</span>
                <strong id="header-active-variant-label">${esc(themeState.variantMeta.code)}</strong>
              </button>
              <button type="button" class="btn-icon hamburger-btn" data-open-sheet="menu" aria-label="Otwórz menu nawigacji" aria-expanded="false">
                ${window.WKIcons.svg('menu', 20)}
              </button>
            </div>
          </div>
        </header>
      `;
    }

    const footerMount = document.getElementById('site-footer-mount');
    if (footerMount) {
      footerMount.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="site-footer__grid">
              <div>
                <div class="brand" style="margin-bottom:0.85rem;">
                  <span class="brand__emblem">${window.WKIcons.svg('cornflower', 22)}</span>
                  <span>
                    <span class="brand__title">WYDARZENIA KOCIEWIE</span>
                    <span class="brand__subtitle">Regionalny Kalendarz i Przewodnik Kulturalno-Sportowy</span>
                  </span>
                </div>
                <p style="color:var(--text-secondary);font-size:0.9rem;max-width:52ch;margin-bottom:1rem;">
                  Portal gromadzi i porządkuje prawdziwe, zweryfikowane wydarzenia ze Starogardu Gdańskiego, Tczewa, Skarszew, Pelplina, Gniewu, Skórcza, Czarnej Wody, Świecia, Owidza, Zblewa i całego Kociewia. Każde wydarzenie posiada jawny link do oficjalnego źródła.
                </p>
                <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                  <a href="${prefix}wybor-wygladu.html" class="btn btn--secondary" style="min-height:38px;font-size:0.78rem;">
                    ${window.WKIcons.svg('layers', 15)} Zmień wariant wyglądu (5 wariantów × 4 palety)
                  </a>
                  <a href="${prefix}sitemap.xml" class="btn btn--ghost" style="min-height:38px;font-size:0.78rem;">Mapa strony XML</a>
                </div>
              </div>

              <div>
                <h2 style="font-size:0.85rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:0.8rem;">NAWIGACJA</h2>
                <ul style="display:flex;flex-direction:column;gap:0.5rem;font-size:0.88rem;color:var(--text-secondary);">
                  <li><a href="${prefix}index.html">Strona główna portalu</a></li>
                  <li><a href="${prefix}wydarzenia.html">Wszystkie wydarzenia i filtry</a></li>
                  <li><a href="${prefix}wydarzenia.html?when=weekend">Wydarzenia w ten weekend</a></li>
                  <li><a href="${prefix}wydarzenia.html?free=1">Wydarzenia bezpłatne</a></li>
                  <li><a href="${prefix}wybor-wygladu.html">Studio wyboru wyglądu (5×4)</a></li>
                </ul>
              </div>

              <div>
                <h2 style="font-size:0.85rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:0.8rem;">MIEJSCOWOŚCI</h2>
                <ul style="display:flex;flex-direction:column;gap:0.45rem;font-size:0.86rem;color:var(--text-secondary);">
                  <li><a href="${prefix}wydarzenia.html?loc=starogard-gdanski">Starogard Gdański</a></li>
                  <li><a href="${prefix}wydarzenia.html?loc=tczew">Tczew i Swarożyn</a></li>
                  <li><a href="${prefix}wydarzenia.html?loc=owidz">Grodzisko Owidz</a></li>
                  <li><a href="${prefix}wydarzenia.html?loc=pelplin">Pelplin</a></li>
                  <li><a href="${prefix}wydarzenia.html?loc=gniew">Gniew</a></li>
                  <li><a href="${prefix}wydarzenia.html?loc=skarszewy">Skarszewy · Zblewo · Czarna Woda</a></li>
                </ul>
              </div>

              <div>
                <h2 style="font-size:0.85rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:0.8rem;">OFICJALNE ŹRÓDŁA DANYCH</h2>
                <ul style="display:flex;flex-direction:column;gap:0.42rem;font-size:0.82rem;color:var(--text-muted);">
                  <li><a href="https://sck.starogard.pl/wydarzenia/" target="_blank" rel="noopener noreferrer">sck.starogard.pl ↗</a></li>
                  <li><a href="https://kociewie24.eu/kalendarz-wydarzen/" target="_blank" rel="noopener noreferrer">kociewie24.eu ↗</a></li>
                  <li><a href="https://owidz.pl/wydarzenia/" target="_blank" rel="noopener noreferrer">owidz.pl (Grodzisko Owidz) ↗</a></li>
                  <li><a href="https://starogard.pl/kalendarz-wydarzen/?view=list" target="_blank" rel="noopener noreferrer">starogard.pl ↗</a></li>
                  <li><a href="https://osir.com.pl/wydarzenia/" target="_blank" rel="noopener noreferrer">osir.com.pl ↗</a></li>
                  <li><a href="https://mok.pelplin.pl/" target="_blank" rel="noopener noreferrer">mok.pelplin.pl · czarna-woda.pl ↗</a></li>
                </ul>
              </div>
            </div>

            <div class="site-footer__bottom">
              <span>© 2026–2027 WYDARZENIA KOCIEWIE (projekt /www23/). Wszystkie prawa do plakatów i opisów należą do organizatorów.</span>
              <span>Dane oddzielone od kodu: <code>/data/events.json</code> · Kompatybilne z GitHub Pages i trybem offline.</span>
            </div>
          </div>
        </footer>

        <nav class="mobile-bottom-bar" aria-label="Szybka nawigacja mobilna">
          <div class="mobile-bottom-bar__grid">
            <a href="${prefix}index.html" class="mobile-bottom-bar__item ${pageId === 'home' ? 'is-active' : ''}">
              ${window.WKIcons.svg('cornflower', 19)}
              <span>Start</span>
            </a>
            <a href="${prefix}wydarzenia.html" class="mobile-bottom-bar__item ${pageId === 'catalog' ? 'is-active' : ''}">
              ${window.WKIcons.svg('calendar', 19)}
              <span>Kalendarz</span>
            </a>
            <button type="button" class="mobile-bottom-bar__item" data-open-sheet="search">
              ${window.WKIcons.svg('search', 19)}
              <span>Szukaj</span>
            </button>
            <a href="${prefix}index.html#sekcja-mapa" class="mobile-bottom-bar__item">
              ${window.WKIcons.svg('map', 19)}
              <span>Mapa</span>
            </a>
            <button type="button" class="mobile-bottom-bar__item ${pageId === 'appearance' ? 'is-active' : ''}" data-open-sheet="appearance">
              ${window.WKIcons.svg('layers', 19)}
              <span>Wygląd</span>
            </button>
          </div>
        </nav>

        ${renderSheetsMarkup(prefix)}
        ${renderLightboxMarkup()}
      `;
    }

    updatePreviewBanner();
    bindChromeInteractions();
  }

  function renderSheetsMarkup(prefix) {
    return `
      <div class="sheet-backdrop" id="wk-sheet-backdrop"></div>

      <!-- Mobilne Menu Nawigacyjne -->
      <aside class="sheet sheet--side" id="wk-sheet-menu" aria-label="Menu portalu" aria-hidden="true">
        <div class="sheet__head">
          <strong style="font-family:var(--font-display);text-transform:uppercase;letter-spacing:0.04em;">MENU PORTALU</strong>
          <button type="button" class="btn-icon" data-close-sheets aria-label="Zamknij menu">${window.WKIcons.svg('x', 18)}</button>
        </div>
        <div class="sheet__body" style="display:flex;flex-direction:column;gap:1rem;">
          <div style="display:flex;flex-direction:column;gap:0.45rem;">
            <a href="${prefix}index.html" class="btn btn--secondary" style="justify-content:flex-start;">${window.WKIcons.svg('cornflower', 17)} Strona główna</a>
            <a href="${prefix}wydarzenia.html" class="btn btn--secondary" style="justify-content:flex-start;">${window.WKIcons.svg('calendar', 17)} Katalog i Kalendarz Wydarzeń</a>
            <a href="${prefix}wydarzenia.html?when=weekend" class="btn btn--secondary" style="justify-content:flex-start;">${window.WKIcons.svg('party-popper', 17)} Wydarzenia w ten weekend</a>
            <a href="${prefix}index.html#sekcja-okolica" class="btn btn--secondary" style="justify-content:flex-start;" data-close-sheets>${window.WKIcons.svg('map-pin', 17)} Wydarzenia w Twojej okolicy</a>
            <a href="${prefix}index.html#sekcja-mapa" class="btn btn--secondary" style="justify-content:flex-start;" data-close-sheets>${window.WKIcons.svg('map', 17)} Interaktywna mapa Kociewia</a>
            <a href="${prefix}wybor-wygladu.html" class="btn btn--primary" style="justify-content:flex-start;">${window.WKIcons.svg('layers', 17)} Wybór wyglądu (5 wariantów × 4 palety)</a>
          </div>
          <div style="padding:0.9rem;border-radius:var(--radius-md);background:var(--bg-elevated);border:1px solid var(--border-subtle);font-size:0.82rem;color:var(--text-secondary);">
            <strong style="display:block;color:var(--text-primary);margin-bottom:0.25rem;text-transform:uppercase;">Szybkie filtry czasowe</strong>
            <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-top:0.5rem;">
              <a href="${prefix}wydarzenia.html?when=today" class="chip">DZIŚ</a>
              <a href="${prefix}wydarzenia.html?when=tomorrow" class="chip">JUTRO</a>
              <a href="${prefix}wydarzenia.html?when=weekend" class="chip">TEN WEEKEND</a>
              <a href="${prefix}wydarzenia.html?when=week" class="chip">TEN TYDZIEŃ</a>
              <a href="${prefix}wydarzenia.html?when=month" class="chip">TEN MIESIĄC</a>
            </div>
          </div>
        </div>
      </aside>

      <!-- Szybkie Wyszukiwanie (Vaul Bottom/Modal Sheet) -->
      <aside class="sheet" id="wk-sheet-search" aria-label="Szybkie wyszukiwanie wydarzeń" aria-hidden="true">
        <div class="sheet__handle"></div>
        <div class="sheet__head">
          <strong style="font-family:var(--font-display);text-transform:uppercase;">SZUKAJ WYDARZEŃ NA KOCIEWIU</strong>
          <button type="button" class="btn-icon" data-close-sheets aria-label="Zamknij wyszukiwarkę">${window.WKIcons.svg('x', 18)}</button>
        </div>
        <div class="sheet__body">
          <div style="position:relative;margin-bottom:1rem;">
            <input type="search" id="wk-quick-search-input" class="input-field" placeholder="Wpisz nazwę, miasto (np. Starogard, Tczew, Owidz, Pelplin), kategorię lub datę…" autocomplete="off">
          </div>
          <div id="wk-quick-search-results"></div>
        </div>
      </aside>

      <!-- Szuflada Wyboru Wyglądu na Żywo (5 wariantów × 4 palety) -->
      <aside class="sheet" id="wk-sheet-appearance" aria-label="Wybór wariantu wyglądu i palety kolorów" aria-hidden="true">
        <div class="sheet__handle"></div>
        <div class="sheet__head">
          <div>
            <strong style="font-family:var(--font-display);text-transform:uppercase;font-size:1.02rem;">PERSONALIZACJA WYGLĄDU NA ŻYWO</strong>
            <div style="font-size:0.76rem;color:var(--text-muted);">Przełączaj natychmiast między 5 architekturami UI/UX i 4 paletami kolorów</div>
          </div>
          <button type="button" class="btn-icon" data-close-sheets aria-label="Zamknij panel wyglądu">${window.WKIcons.svg('x', 18)}</button>
        </div>
        <div class="sheet__body" id="wk-appearance-sheet-body"></div>
      </aside>
    `;
  }

  function renderLightboxMarkup() {
    return `
      <div class="lightbox" id="wk-lightbox" role="dialog" aria-modal="true" aria-label="Podgląd zdjęcia" aria-hidden="true">
        <div style="width:min(1040px,94vw);display:flex;flex-direction:column;align-items:center;gap:0.85rem;">
          <div style="width:100%;display:flex;justify-content:space-between;align-items:center;color:#fff;">
            <span id="wk-lightbox-counter" style="font-size:0.82rem;font-weight:700;opacity:0.8;">1 / 8</span>
            <div style="display:flex;gap:0.5rem;">
              <button type="button" class="btn-icon" id="wk-lightbox-prev" style="background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.25);" aria-label="Poprzednie zdjęcie">${window.WKIcons.svg('chevron-left', 20)}</button>
              <button type="button" class="btn-icon" id="wk-lightbox-next" style="background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.25);" aria-label="Następne zdjęcie">${window.WKIcons.svg('chevron-right', 20)}</button>
              <button type="button" class="btn-icon" id="wk-lightbox-close" style="background:rgba(255,255,255,0.18);color:#fff;border-color:rgba(255,255,255,0.3);" aria-label="Zamknij podgląd">${window.WKIcons.svg('x', 20)}</button>
            </div>
          </div>
          <img id="wk-lightbox-img" class="lightbox__img" src="" alt="">
          <p id="wk-lightbox-caption" style="color:#f1f5f9;font-size:0.92rem;text-align:center;font-weight:600;"></p>
        </div>
      </div>
    `;
  }

  function renderAppearanceControlsHtml(compact = false) {
    const state = window.WKTheme.getState();
    const { esc } = window.WKUtils;
    const prefix = window.WKEvents.getRootPrefix();

    return `
      <div style="display:flex;flex-direction:column;gap:1.4rem;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.75rem;">
            <h3 style="font-size:0.9rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--accent);">1. WYBIERZ WARIANT ARCHITEKTURY UI/UX (5 WARIANTÓW)</h3>
            ${compact ? `<a href="${prefix}wybor-wygladu.html" style="font-size:0.78rem;font-weight:700;color:var(--accent);">Otwórz pełne Studio Wyglądu →</a>` : ''}
          </div>
          <div class="${compact ? 'grid-2' : 'studio-grid'}">
            ${window.WKTheme.VARIANTS.map((v, i) => {
              const selected = state.variant === v.id;
              const saved = state.savedVariant === v.id;
              return `
                <div class="variant-card ${selected ? 'is-selected' : ''}" data-preview-variant="${esc(v.id)}" role="button" tabindex="0" aria-pressed="${selected}">
                  <div class="variant-wireframe" data-wf="${i + 1}">
                    <span></span><span></span><span></span>
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">
                    <span style="font-size:0.7rem;font-weight:800;letter-spacing:0.08em;color:var(--accent);text-transform:uppercase;">${esc(v.code)}</span>
                    ${saved ? `<span class="cat-badge">ZAPISANY</span>` : selected ? `<span class="cat-badge">PODGLĄD</span>` : ''}
                  </div>
                  <h4 style="font-size:1.05rem;font-weight:800;text-transform:uppercase;">${esc(v.name)}</h4>
                  <p style="font-size:0.82rem;color:var(--text-secondary);line-height:1.45;">${esc(v.description)}</p>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div>
          <h3 style="font-size:0.9rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--accent);margin-bottom:0.75rem;">2. WYBIERZ PALETĘ KOLORYSTYCZNĄ CSS VARIABLES (4 PALETY)</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.85rem;">
            ${window.WKTheme.PALETTES.map((p) => {
              const selected = state.palette === p.id;
              return `
                <button type="button" class="palette-card ${selected ? 'is-selected' : ''}" data-preview-palette="${esc(p.id)}" style="text-align:left;">
                  <div class="palette-swatches">
                    ${p.swatches.map((hex) => `<span style="background:${hex}"></span>`).join('')}
                  </div>
                  <div>
                    <div style="font-size:0.68rem;font-weight:800;color:var(--accent);letter-spacing:0.08em;">${esc(p.code)}</div>
                    <div style="font-family:var(--font-display);font-weight:800;font-size:0.95rem;text-transform:uppercase;color:var(--text-primary);">${esc(p.name)}</div>
                    <div style="font-size:0.76rem;color:var(--text-secondary);margin-top:0.15rem;">${esc(p.description)}</div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.85rem;flex-wrap:wrap;padding:1rem 1.15rem;border-radius:var(--radius-md);background:var(--bg-elevated);border:1px solid var(--border-strong);">
          <div>
            <div style="font-size:0.74rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);">AKTYWNA KOMBINACJA</div>
            <div style="font-family:var(--font-display);font-weight:800;font-size:1rem;text-transform:uppercase;">
              ${esc(state.variantMeta.code)}: ${esc(state.variantMeta.name)} · ${esc(state.paletteMeta.name)}
            </div>
          </div>
          <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
            ${state.isPreviewMode ? `<button type="button" class="btn btn--ghost" data-theme-reset>Przywróć poprzedni</button>` : ''}
            <button type="button" class="btn btn--primary" data-theme-commit>
              ${window.WKIcons.svg('check', 17)} ZATWIERDŹ WYBRANY WYGLĄD DLA CAŁEGO PORTALU
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function updatePreviewBanner() {
    const slot = document.getElementById('live-preview-banner-slot');
    const badge = document.getElementById('header-active-variant-label');
    const state = window.WKTheme.getState();
    if (badge) badge.textContent = state.variantMeta.code;

    if (!slot) return;
    if (!state.isPreviewMode) {
      slot.innerHTML = '';
      return;
    }

    const { esc } = window.WKUtils;
    slot.innerHTML = `
      <div class="preview-banner">
        <div class="container preview-banner__inner">
          <span>PODGLĄD NA ŻYWO: <strong>${esc(state.variantMeta.name)}</strong> + <strong>${esc(state.paletteMeta.name)}</strong></span>
          <div style="display:flex;gap:0.5rem;align-items:center;">
            <button type="button" class="btn" style="min-height:32px;padding:0.3rem 0.75rem;background:#fff;color:#0f172a;font-size:0.75rem;" data-theme-commit>Zatwierdź na stałe</button>
            <button type="button" class="btn" style="min-height:32px;padding:0.3rem 0.65rem;background:rgba(0,0,0,0.22);color:#fff;font-size:0.75rem;" data-theme-reset>Anuluj</button>
          </div>
        </div>
      </div>
    `;
  }

  function openSheet(sheetName) {
    const backdrop = document.getElementById('wk-sheet-backdrop');
    document.querySelectorAll('.sheet').forEach((s) => {
      s.classList.remove('is-open');
      s.setAttribute('aria-hidden', 'true');
    });
    const target = document.getElementById(`wk-sheet-${sheetName}`);
    if (!target || !backdrop) return;

    if (sheetName === 'appearance') {
      const body = document.getElementById('wk-appearance-sheet-body');
      if (body) body.innerHTML = renderAppearanceControlsHtml(true);
    }

    if (sheetName === 'search') {
      const store = window.WKEvents.getStore();
      const input = document.getElementById('wk-quick-search-input');
      const resEl = document.getElementById('wk-quick-search-results');
      if (store && resEl) {
        const list = window.WKSearch.quickSearch(store.events, input ? input.value : '', 10);
        resEl.innerHTML = window.WKSearch.renderQuickResultsHtml(list);
      }
      setTimeout(() => input && input.focus(), 80);
    }

    backdrop.classList.add('is-open');
    target.classList.add('is-open');
    target.setAttribute('aria-hidden', 'false');
    const menuBtn = document.querySelector('.hamburger-btn');
    if (menuBtn && sheetName === 'menu') menuBtn.setAttribute('aria-expanded', 'true');
  }

  function closeAllSheets() {
    const backdrop = document.getElementById('wk-sheet-backdrop');
    if (backdrop) backdrop.classList.remove('is-open');
    document.querySelectorAll('.sheet').forEach((s) => {
      s.classList.remove('is-open');
      s.setAttribute('aria-hidden', 'true');
    });
    const menuBtn = document.querySelector('.hamburger-btn');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
  }

  function openLightbox(items, idx = 0) {
    currentLightboxItems = items && items.length ? items : GALLERY_ITEMS;
    lightboxIndex = Math.max(0, Math.min(idx, currentLightboxItems.length - 1));
    const lb = document.getElementById('wk-lightbox');
    if (!lb) return;
    syncLightboxSlide();
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
  }

  function syncLightboxSlide() {
    const item = currentLightboxItems[lightboxIndex];
    if (!item) return;
    const img = document.getElementById('wk-lightbox-img');
    const cap = document.getElementById('wk-lightbox-caption');
    const cnt = document.getElementById('wk-lightbox-counter');
    if (img) {
      img.src = window.WKEvents.resolveAssetUrl(item.src);
      img.alt = item.caption || 'Zdjęcie Kociewia';
    }
    if (cap) cap.textContent = item.caption || '';
    if (cnt) cnt.textContent = `${lightboxIndex + 1} / ${currentLightboxItems.length}`;
  }

  function closeLightbox() {
    const lb = document.getElementById('wk-lightbox');
    if (!lb) return;
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
  }

  function bindChromeInteractions() {
    document.addEventListener('click', (e) => {
      const openBtn = e.target.closest('[data-open-sheet]');
      if (openBtn) {
        e.preventDefault();
        openSheet(openBtn.dataset.openSheet);
        return;
      }

      if (e.target.closest('[data-close-sheets]') || e.target.id === 'wk-sheet-backdrop') {
        closeAllSheets();
        return;
      }

      const varCard = e.target.closest('[data-preview-variant]');
      if (varCard) {
        window.WKTheme.previewAppearance(varCard.dataset.previewVariant, null);
        refreshAppearanceContainers();
        return;
      }

      const palCard = e.target.closest('[data-preview-palette]');
      if (palCard) {
        window.WKTheme.previewAppearance(null, palCard.dataset.previewPalette);
        refreshAppearanceContainers();
        return;
      }

      if (e.target.closest('[data-theme-commit]')) {
        window.WKTheme.commitAppearance();
        refreshAppearanceContainers();
        window.WKSocial.showToast(
          `Zapisano wygląd: ${window.WKTheme.getState().variantMeta.name} (${window.WKTheme.getState().paletteMeta.name})`
        );
        closeAllSheets();
        return;
      }

      if (e.target.closest('[data-theme-reset]')) {
        window.WKTheme.resetPreview();
        refreshAppearanceContainers();
        window.WKSocial.showToast('Przywrócono zapisany wygląd portalu');
        return;
      }

      const lbTrigger = e.target.closest('[data-lightbox-index]');
      if (lbTrigger) {
        e.preventDefault();
        const group = lbTrigger.dataset.lightboxGroup === 'detail' && window.__DETAIL_GALLERY__
          ? window.__DETAIL_GALLERY__
          : GALLERY_ITEMS;
        openLightbox(group, Number(lbTrigger.dataset.lightboxIndex) || 0);
        return;
      }

      if (e.target.id === 'wk-lightbox' || e.target.closest('#wk-lightbox-close')) {
        closeLightbox();
        return;
      }

      if (e.target.closest('#wk-lightbox-prev')) {
        lightboxIndex = (lightboxIndex - 1 + currentLightboxItems.length) % currentLightboxItems.length;
        syncLightboxSlide();
        return;
      }

      if (e.target.closest('#wk-lightbox-next')) {
        lightboxIndex = (lightboxIndex + 1) % currentLightboxItems.length;
        syncLightboxSlide();
      }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSheet('search');
      } else if (e.key === 'Escape') {
        closeAllSheets();
        closeLightbox();
      } else if (e.key === 'ArrowRight' && document.getElementById('wk-lightbox')?.classList.contains('is-open')) {
        lightboxIndex = (lightboxIndex + 1) % currentLightboxItems.length;
        syncLightboxSlide();
      } else if (e.key === 'ArrowLeft' && document.getElementById('wk-lightbox')?.classList.contains('is-open')) {
        lightboxIndex = (lightboxIndex - 1 + currentLightboxItems.length) % currentLightboxItems.length;
        syncLightboxSlide();
      }
    });

    const quickInput = document.getElementById('wk-quick-search-input');
    if (quickInput) {
      quickInput.addEventListener('input', () => {
        const store = window.WKEvents.getStore();
        const resEl = document.getElementById('wk-quick-search-results');
        if (store && resEl) {
          resEl.innerHTML = window.WKSearch.renderQuickResultsHtml(
            window.WKSearch.quickSearch(store.events, quickInput.value, 12)
          );
        }
      });
    }

    // Bezpieczny fallback dla zdalnych plakatów gdy brak internetu / zablokowany hotlink
    document.addEventListener(
      'error',
      (ev) => {
        const img = ev.target;
        if (img && img.tagName === 'IMG' && img.dataset.remotePoster === '1') {
          const fallback = window.WKEvents.resolveAssetUrl('assets/images/jpg/starogard-rynek-ratusz.jpg');
          if (img.src !== fallback) {
            img.removeAttribute('data-remote-poster');
            img.src = fallback;
          }
        }
      },
      true
    );

    window.WKTheme.onChange(() => {
      updatePreviewBanner();
      syncHomepageVariantAdaptation();
    });
  }

  function refreshAppearanceContainers() {
    const sheetBody = document.getElementById('wk-appearance-sheet-body');
    if (sheetBody && document.getElementById('wk-sheet-appearance')?.classList.contains('is-open')) {
      sheetBody.innerHTML = renderAppearanceControlsHtml(true);
    }
    const studioMount = document.getElementById('studio-controls-mount');
    if (studioMount) {
      studioMount.innerHTML = renderAppearanceControlsHtml(false);
    }
    updatePreviewBanner();
  }

  /* ========================================================================
     INTERAKTYWNA MAPA LEAFLET + OPENSTREETMAP (Z ODPORNYM PODKŁADEM OFFLINE)
     ======================================================================== */
  function createRegionalLeafletMap(mapContainerId, sideListId, store, filterLocId = 'all') {
    const mapEl = document.getElementById(mapContainerId);
    if (!mapEl || typeof window.L === 'undefined') return null;

    // Czyszczenie wcześniejszej instancji jeśli istnieje
    activeLeafletMaps = activeLeafletMaps.filter((inst) => {
      if (inst._container === mapEl) {
        inst.remove();
        return false;
      }
      return true;
    });

    const map = window.L.map(mapEl, {
      center: [53.92, 18.55],
      zoom: 9,
      scrollWheelZoom: false
    });
    activeLeafletMaps.push(map);

    let tileErrors = 0;
    const osmLayer = window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    });

    osmLayer.on('tileerror', () => {
      tileErrors++;
      if (tileErrors >= 3 && !mapEl.dataset.offlineStyled) {
        mapEl.dataset.offlineStyled = '1';
        mapEl.style.background =
          'radial-gradient(circle at 55% 42%, rgba(29,99,64,0.22), rgba(15,23,42,0.08) 70%), repeating-linear-gradient(0deg, rgba(148,163,184,0.12) 0 1px, transparent 1px 28px), repeating-linear-gradient(90deg, rgba(148,163,184,0.12) 0 1px, transparent 1px 28px)';
      }
    });
    osmLayer.addTo(map);

    const todayIso = window.WKEvents.getReferenceTodayIso();
    const groupedByLoc = new Map();
    for (const loc of store.locations) {
      const locEvents = store.events.filter((ev) => ev.locationId === loc.id);
      if (locEvents.length > 0 && typeof loc.lat === 'number' && typeof loc.lng === 'number') {
        groupedByLoc.set(loc.id, { loc, events: locEvents });
      }
    }

    function renderSidePanelForLoc(locId) {
      const sideEl = document.getElementById(sideListId);
      if (!sideEl) return;
      const { esc } = window.WKUtils;
      const entry = groupedByLoc.get(locId);
      const list = entry
        ? entry.events
        : store.events.filter((e) => (e.endDate || e.startDate) >= todayIso).slice(0, 8);
      const heading = entry ? `${entry.loc.name.toUpperCase()} (${entry.events.length})` : 'WYDARZENIA W CAŁYM REGIONIE';

      sideEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;padding-bottom:0.5rem;border-bottom:1px solid var(--border-subtle);">
          <strong style="font-family:var(--font-display);font-size:0.95rem;text-transform:uppercase;color:var(--accent);">${esc(heading)}</strong>
          ${entry ? `<button type="button" class="chip" data-reset-map-loc style="min-height:28px;padding:0.2rem 0.6rem;font-size:0.7rem;">Wszystkie miasta</button>` : ''}
        </div>
        ${list
          .slice(0, 8)
          .map(
            (ev) => `
            <a href="${esc(window.WKEvents.getEventHref(ev))}" class="calendar-row-item" style="grid-template-columns:56px 1fr;">
              <div class="calendar-row-item__date" style="font-size:0.75rem;padding:0.35rem;">${esc(window.WKEvents.formatDateBadge(ev.startDate, ev.endDate))}</div>
              <div style="min-width:0;">
                <div style="font-size:0.68rem;font-weight:800;color:${esc(ev.categoryMeta.color)};text-transform:uppercase;">${esc(ev.categoryMeta.name)} · ${esc(ev.city)}</div>
                <div style="font-weight:800;font-size:0.84rem;text-transform:uppercase;line-height:1.25;">${esc(ev.title)}</div>
              </div>
            </a>
          `
          )
          .join('')}
      `;

      const resetBtn = sideEl.querySelector('[data-reset-map-loc]');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          map.setView([53.92, 18.55], 9);
          renderSidePanelForLoc(null);
        });
      }
    }

    groupedByLoc.forEach(({ loc, events }) => {
      const markerHtml = `
        <div style="display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:999px;background:var(--accent);color:#fff;font-weight:800;font-size:12px;box-shadow:0 6px 16px rgba(0,0,0,0.35);border:2px solid #fff;white-space:nowrap;">
          <span>${events.length}</span>
          <span style="font-size:10px;max-width:88px;overflow:hidden;text-overflow:ellipsis;">${window.WKUtils.esc(loc.name)}</span>
        </div>
      `;
      const icon = window.L.divIcon({
        className: 'wk-leaflet-pin',
        html: markerHtml,
        iconSize: [110, 30],
        iconAnchor: [55, 15]
      });

      const marker = window.L.marker([loc.lat, loc.lng], { icon }).addTo(map);
      const topEv = events[0];
      marker.bindPopup(`
        <div style="min-width:210px;font-family:Inter,sans-serif;">
          <strong style="display:block;font-size:13px;text-transform:uppercase;margin-bottom:4px;">${window.WKUtils.esc(loc.name)} (${events.length} wydarzeń)</strong>
          <p style="font-size:12px;margin:0 0 6px;color:#475569;">Najbliższe: <strong>${window.WKUtils.esc(topEv.title)}</strong> (${window.WKUtils.esc(topEv.startDate)})</p>
          <a href="${window.WKUtils.esc(window.WKEvents.getEventHref(topEv))}" style="font-size:12px;font-weight:700;color:#ea580c;">Zobacz szczegóły →</a>
        </div>
      `);
      marker.on('click', () => renderSidePanelForLoc(loc.id));
    });

    renderSidePanelForLoc(filterLocId !== 'all' ? filterLocId : 'starogard-gdanski');
    setTimeout(() => map.invalidateSize(), 180);
    return map;
  }

  /* ========================================================================
     ADAPTACJA STRUKTURY STRONY GŁÓWNEJ DLA 5 WARIANTÓW WYGLĄDU
     ======================================================================== */
  function syncHomepageVariantAdaptation() {
    const homeRoot = document.getElementById('home-dynamic-flow');
    if (!homeRoot) return;
    const variant = window.WKTheme.getState().variant;
    const masthead = document.getElementById('magazine-masthead-banner');
    if (masthead) {
      masthead.style.display = variant === 'v2-magazine' ? 'flex' : 'none';
    }

    // W Wariancie 3 (DYNAMIC EVENT DISCOVERY) sekcja Kalendarza i Mapy wskakuje bezpośrednio pod pasek wyszukiwania!
    const secFeatured = document.getElementById('sekcja-najblizsze');
    const secCalendar = document.getElementById('sekcja-kalendarz');
    const secNearby = document.getElementById('sekcja-okolica');
    const secWeekend = document.getElementById('sekcja-weekend');
    const secCategories = document.getElementById('sekcja-kategorie');
    const secMap = document.getElementById('sekcja-mapa');
    const secGallery = document.getElementById('sekcja-galeria');
    const secDiscover = document.getElementById('sekcja-odkryj');

    if (!secFeatured || !secCalendar) return;

    const ordered =
      variant === 'v3-discovery'
        ? [secCategories, secCalendar, secMap, secNearby, secFeatured, secWeekend, secDiscover, secGallery]
        : variant === 'v4-visual'
        ? [secFeatured, secGallery, secWeekend, secCategories, secCalendar, secNearby, secMap, secDiscover]
        : [secFeatured, secWeekend, secCategories, secCalendar, secNearby, secMap, secDiscover, secGallery];

    ordered.filter(Boolean).forEach((el) => homeRoot.appendChild(el));
    activeLeafletMaps.forEach((m) => setTimeout(() => m.invalidateSize(), 120));
  }

  /* ========================================================================
     STRONA GŁÓWNA PORTALU (index.html)
     ======================================================================== */
  function initHomePage(store) {
    const main = document.getElementById('page-main');
    if (!main) return;

    const { esc } = window.WKUtils;
    const todayIso = window.WKEvents.getReferenceTodayIso();
    const upcomingEvents = store.events.filter((ev) => (ev.endDate || ev.startDate) >= todayIso);
    const weekendEvents = window.WKFilters.filterEvents(store.events, { quick: 'weekend' });
    const prefix = window.WKEvents.getRootPrefix();

    // Zliczanie wydarzeń w kategoriach
    const catCounts = new Map();
    store.categories.forEach((c) => {
      const count = store.events.filter(
        (e) => e.category === c.id || (Array.isArray(e.secondaryCategories) && e.secondaryCategories.includes(c.id))
      ).length;
      catCounts.set(c.id, count);
    });

    main.innerHTML = `
      <!-- Winieta redakcyjna aktywowana w Wariancie 2 (PREMIUM MAGAZINE) -->
      <div class="container">
        <div id="magazine-masthead-banner" class="magazine-masthead" style="display:none;">
          <span>WYDANIE REGIONALNE · KOCIEWIE 2026 / 2027</span>
          <span>STAROGARD · TCZEW · PELPLIN · GNIEW · OWIDZ · SKARSZEWY</span>
          <span>${store.events.length} ZWERYFIKOWANYCH WYDARZEŃ</span>
        </div>
      </div>

      <!-- SEKCJA HERO Z REGIONALNYM ZDJĘCIEM KOCIEWIA I WYSZUKIWARKĄ -->
      <section class="hero" aria-labelledby="hero-heading">
        <div class="container">
          <div class="hero__frame">
            <div class="hero__bg">
              ${window.WKEvents.buildPictureHtml(
                'assets/images/jpg/starogard-ratusz-panorama.jpg',
                null,
                'Panorama Rynku i Ratusza w Starogardzie Gdańskim – sercu Kociewia',
                true
              )}
            </div>
            <div class="hero__scrim"></div>

            <div class="hero__content">
              <div>
                <div class="hero__eyebrow">
                  ${window.WKIcons.svg('cornflower', 15)}
                  <span>REGIONALNY PORTAL I KALENDARZ KOCIEWIA</span>
                </div>
                <h1 id="hero-heading" class="hero__title">WYDARZENIA KOCIEWIE</h1>
                <p class="hero__lead" style="margin-top:0.85rem;">
                  Koncerty, jarmarki, spektakle, turnieje sportowe, festyny i rodzinne warsztaty w Starogardzie Gdańskim, Tczewie, Pelplinie, Gniewie, Grodzisku Owidz, Skarszewach, Czarnej Wodzie i całym regionie — w jednym miejscu, z oficjalnych źródeł.
                </p>

                <div style="display:flex;gap:0.65rem;flex-wrap:wrap;margin-top:1.35rem;">
                  <a href="${prefix}wydarzenia.html" class="btn btn--primary">
                    ${window.WKIcons.svg('calendar', 18)} Przeglądaj ${store.events.length} wydarzeń
                  </a>
                  <a href="${prefix}wybor-wygladu.html" class="btn btn--secondary" style="background:rgba(15,23,42,0.68);color:#fff;border-color:rgba(255,255,255,0.28);">
                    ${window.WKIcons.svg('layers', 18)} Zmień wygląd (5 wariantów × 4 palety)
                  </a>
                </div>
              </div>

              <!-- Duża wyszukiwarka wydarzeń -->
              <form class="hero-search" id="home-hero-search-form" action="${prefix}wydarzenia.html" method="get">
                <div style="font-size:0.74rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:var(--accent);margin-bottom:0.65rem;">
                  ZNAJDŹ WYDARZENIE W SWOIM MIEŚCIE LUB GMINIE
                </div>
                <div class="hero-search__row">
                  <label class="sr-only" for="home-q">Szukaj wydarzenia</label>
                  <input id="home-q" name="q" type="search" class="input-field" placeholder="Szukaj: koncert, jarmark, Owidz, Sokół, Mikołajki…" autocomplete="off">

                  <label class="sr-only" for="home-loc">Wybierz miejscowość</label>
                  <select id="home-loc" name="loc" class="select-field">
                    <option value="all">Całe Kociewie (15 lokalizacji)</option>
                    ${store.locations.map((l) => `<option value="${esc(l.id)}">${esc(l.name)}</option>`).join('')}
                  </select>

                  <button type="submit" class="btn btn--primary">
                    ${window.WKIcons.svg('search', 18)} Szukaj
                  </button>
                </div>

                <div class="chip-scroll" style="margin-top:0.85rem;" aria-label="Szybkie filtry terminu">
                  <a href="${prefix}wydarzenia.html?when=today" class="chip" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.2);">DZIŚ</a>
                  <a href="${prefix}wydarzenia.html?when=tomorrow" class="chip" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.2);">JUTRO</a>
                  <a href="${prefix}wydarzenia.html?when=weekend" class="chip" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.2);">TEN WEEKEND</a>
                  <a href="${prefix}wydarzenia.html?when=week" class="chip" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.2);">TEN TYDZIEŃ</a>
                  <a href="${prefix}wydarzenia.html?when=month" class="chip" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.2);">TEN MIESIĄC</a>
                  <a href="${prefix}wydarzenia.html?when=upcoming" class="chip" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.2);">NADCHODZĄCE</a>
                </div>
                <div id="home-live-instant-dropdown" style="margin-top:0.75rem;"></div>
              </form>
            </div>
          </div>
        </div>
      </section>

      <!-- Dynamiczny kontener sekcji dopasowujący architekturę do aktywnego wariantu (1–5) -->
      <div id="home-dynamic-flow">
        <!-- 1. NAJBLIŻSZE WYDARZENIA -->
        <section class="section" id="sekcja-najblizsze">
          <div class="container">
            <div class="section__head">
              <div>
                <div class="section__eyebrow">AKTUALNY REPERTUAR KOCIEWIA</div>
                <h2 class="section__title">NAJBLIŻSZE WYDARZENIA</h2>
                <p class="section__subtitle">Nadchodzące wydarzenia kulturalne, sportowe i społeczne potwierdzone w źródłach regionalnych.</p>
              </div>
              <a href="${prefix}wydarzenia.html?when=upcoming" class="btn btn--secondary">
                Zobacz wszystkie (${upcomingEvents.length}) ${window.WKIcons.svg('arrow-right', 16)}
              </a>
            </div>
            <div class="featured-layout">
              ${upcomingEvents.slice(0, 6).map((ev, i) => renderEventCardHtml(ev, i)).join('')}
            </div>
          </div>
        </section>

        <!-- 2. WYDARZENIA W TEN WEEKEND -->
        <section class="section" id="sekcja-weekend" style="background:var(--bg-elevated);border-block:1px solid var(--border-subtle);">
          <div class="container">
            <div class="section__head">
              <div>
                <div class="section__eyebrow">ZAPLANUJ WOLNY CZAS</div>
                <h2 class="section__title">WYDARZENIA W TEN WEEKEND</h2>
                <p class="section__subtitle">Jarmarki bożonarodzeniowe, koncerty, spektakle teatralne, mecze i wydarzenia mikołajkowe.</p>
              </div>
              <a href="${prefix}wydarzenia.html?when=weekend" class="btn btn--secondary">
                Pełny plan weekendu (${weekendEvents.length}) ${window.WKIcons.svg('arrow-right', 16)}
              </a>
            </div>
            <div class="events-grid">
              ${weekendEvents.slice(0, 6).map((ev, i) => renderEventCardHtml(ev, i + 2)).join('')}
            </div>
          </div>
        </section>

        <!-- 3. POPULARNE KATEGORIE (16 KATEGORII) -->
        <section class="section" id="sekcja-kategorie">
          <div class="container">
            <div class="section__head">
              <div>
                <div class="section__eyebrow">16 KATEGORII TEMATYCZNYCH</div>
                <h2 class="section__title">POPULARNE KATEGORIE</h2>
                <p class="section__subtitle">Każda kategoria posiada dedykowaną ikonę i kolor przewodni ułatwiający orientację w kalendarzu.</p>
              </div>
            </div>
            <div class="categories-grid">
              ${store.categories
                .map(
                  (c) => `
                  <a href="${prefix}wydarzenia.html?cat=${esc(c.id)}&when=all" class="category-tile" style="--cat-color:${esc(c.color)}">
                    <span class="category-tile__icon">${window.WKIcons.svg(c.icon, 20)}</span>
                    <span class="category-tile__name">${esc(c.name)}</span>
                    <span class="category-tile__count">${catCounts.get(c.id) || 0} wydarzeń</span>
                  </a>
                `
                )
                .join('')}
            </div>
          </div>
        </section>

        <!-- 4. INTERAKTYWNY KALENDARZ WYDARZEŃ (4 WIDOKI) -->
        <section class="section" id="sekcja-kalendarz" style="background:var(--bg-elevated);border-block:1px solid var(--border-subtle);">
          <div class="container">
            <div class="section__head">
              <div>
                <div class="section__eyebrow">MIESIĄC · TYDZIEŃ · LISTA · NAJBLIŻSZE</div>
                <h2 class="section__title">INTERAKTYWNY KALENDARZ WYDARZEŃ</h2>
                <p class="section__subtitle">Kliknij dowolny dzień z kolorowym oznaczeniem, aby zobaczyć listę wydarzeń i przejść do szczegółów.</p>
              </div>
              <a href="${prefix}wydarzenia.html" class="btn btn--primary">
                Otwórz pełny katalog z filtrami ${window.WKIcons.svg('sliders', 16)}
              </a>
            </div>
            <div id="home-calendar-mount"></div>
          </div>
        </section>

        <!-- 5. WYDARZENIA W TWOJEJ OKOLICY -->
        <section class="section" id="sekcja-okolica">
          <div class="container">
            <div class="section__head">
              <div>
                <div class="section__eyebrow">LOKALNY RADAR KOCIEWIA</div>
                <h2 class="section__title">WYDARZENIA W TWOJEJ OKOLICY</h2>
                <p class="section__subtitle">Wybierz swoją miejscowość lub użyj geolokalizacji przeglądarki, aby zobaczyć najbliższe wydarzenia w promieniu 25 km.</p>
              </div>
              <div style="display:flex;gap:0.55rem;flex-wrap:wrap;align-items:center;">
                <label class="sr-only" for="nearby-town-select">Twoja miejscowość</label>
                <select id="nearby-town-select" class="select-field" style="width:auto;min-width:210px;">
                  ${store.locations
                    .filter((l) => l.id !== 'kociewie-region')
                    .map((l) => `<option value="${esc(l.id)}" ${l.id === 'starogard-gdanski' ? 'selected' : ''}>Blisko: ${esc(l.name)}</option>`)
                    .join('')}
                </select>
                <button type="button" class="btn btn--secondary" id="nearby-gps-btn">
                  ${window.WKIcons.svg('map-pin', 16)} Moja lokalizacja GPS
                </button>
              </div>
            </div>
            <div id="nearby-status-note" style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:1rem;"></div>
            <div class="events-grid" id="nearby-events-grid"></div>
          </div>
        </section>

        <!-- 6. MAPA WYDARZEŃ KOCIEWIA (LEAFLET + OPENSTREETMAP) -->
        <section class="section" id="sekcja-mapa" style="background:var(--bg-elevated);border-block:1px solid var(--border-subtle);">
          <div class="container">
            <div class="section__head">
              <div>
                <div class="section__eyebrow">OPENSTREETMAP · ZWERYFIKOWANE WSPÓŁRZĘDNE</div>
                <h2 class="section__title">MAPA WYDARZEŃ KOCIEWIA</h2>
                <p class="section__subtitle">Kliknij znacznik miasta lub gminy na mapie, aby wyświetlić kartę wydarzeń w danej lokalizacji.</p>
              </div>
            </div>
            <div class="map-shell">
              <div id="home-leaflet-map" class="map-canvas" role="region" aria-label="Interaktywna mapa wydarzeń na Kociewiu"></div>
              <div id="home-map-side-list" class="map-side-list"></div>
            </div>
          </div>
        </section>

        <!-- 7. ODKRYJ KOCIEWIE -->
        <section class="section" id="sekcja-odkryj">
          <div class="container">
            <div class="section__head">
              <div>
                <div class="section__eyebrow">DZIEDZICTWO, KULTURA I PRZYRODA</div>
                <h2 class="section__title">ODKRYJ KOCIEWIE</h2>
                <p class="section__subtitle">Poznaj najważniejsze ośrodki kultury, zabytki i szlaki przyrodnicze regionu Kociewia.</p>
              </div>
            </div>
            <div class="grid-3">
              ${DISCOVER_PLACES.map(
                (place) => `
                <article class="event-card">
                  <a href="${prefix}wydarzenia.html?loc=${esc(place.locationId)}&when=all" class="event-card__media">
                    ${window.WKEvents.buildPictureHtml(place.image, null, place.title)}
                  </a>
                  <div class="event-card__body">
                    <span style="font-size:0.74rem;font-weight:800;color:var(--accent);text-transform:uppercase;">${esc(place.subtitle)}</span>
                    <h3 class="event-card__title"><a href="${prefix}wydarzenia.html?loc=${esc(place.locationId)}&when=all">${esc(place.title)}</a></h3>
                    <p class="event-card__desc">${esc(place.desc)}</p>
                    <div class="event-card__footer">
                      <a href="${prefix}wydarzenia.html?loc=${esc(place.locationId)}&when=all" class="event-card__cta">
                        Wydarzenia w tym miejscu ${window.WKIcons.svg('arrow-right', 15)}
                      </a>
                    </div>
                  </div>
                </article>
              `
              ).join('')}
            </div>
          </div>
        </section>

        <!-- 8. GALERIA REGIONU -->
        <section class="section" id="sekcja-galeria" style="background:var(--bg-elevated);border-top:1px solid var(--border-subtle);">
          <div class="container">
            <div class="section__head">
              <div>
                <div class="section__eyebrow">KRAJOBRAZY I ARCHITEKTURA REGIONU</div>
                <h2 class="section__title">GALERIA KOCIEWIA</h2>
                <p class="section__subtitle">Kliknij dowolną fotografię, aby otworzyć pełnoekranowy podgląd Lightbox (AVIF / WebP / JPG).</p>
              </div>
            </div>
            <div class="gallery-grid">
              ${GALLERY_ITEMS.map(
                (item, idx) => `
                <button type="button" class="gallery-item" data-lightbox-index="${idx}" aria-label="${esc(item.caption)}">
                  ${window.WKEvents.buildPictureHtml(item.src, null, item.caption)}
                  <span class="gallery-item__caption">${esc(item.caption)}</span>
                </button>
              `
              ).join('')}
            </div>
          </div>
        </section>
      </div>

      <!-- 9. SOCIAL MEDIA I UDOSTĘPNIANIE PORTALU -->
      <section class="section">
        <div class="container">
          <div style="padding:clamp(1.3rem,3vw,2.2rem);border-radius:var(--radius-xl);background:var(--bg-surface);border:1px solid var(--border-subtle);box-shadow:var(--shadow-card);display:flex;justify-content:space-between;align-items:center;gap:1.5rem;flex-wrap:wrap;">
            <div style="max-width:58ch;">
              <div class="section__eyebrow">BĄDŹ NA BIEŻĄCO Z REGIONEM</div>
              <h2 class="section__title" style="font-size:clamp(1.35rem,2.6vw,1.95rem);">PODZIEL SIĘ KALENDARZEM WYDARZEŃ KOCIEWIA</h2>
              <p style="color:var(--text-secondary);margin-top:0.4rem;font-size:0.92rem;">
                Wyślij link do portalu znajomym na Facebooku, WhatsAppie, Messengerze lub Telegramie i wspólnie zaplanujcie weekend na Kociewiu.
              </p>
            </div>
            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
              <a class="share-btn" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}" target="_blank" rel="noopener noreferrer">${window.WKIcons.svg('share-2', 15)} Facebook</a>
              <a class="share-btn" href="https://api.whatsapp.com/send?text=${encodeURIComponent('Sprawdź kalendarz WYDARZENIA KOCIEWIE: ' + window.location.href)}" target="_blank" rel="noopener noreferrer">${window.WKIcons.svg('share-2', 15)} WhatsApp</a>
              <a class="share-btn" href="https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent('WYDARZENIA KOCIEWIE – regionalny kalendarz wydarzeń')}" target="_blank" rel="noopener noreferrer">${window.WKIcons.svg('share-2', 15)} Telegram</a>
              <button type="button" class="share-btn" data-share-copy="${esc(window.location.href)}">${window.WKIcons.svg('copy', 15)} Kopiuj adres portalu</button>
            </div>
          </div>
        </div>
      </section>
    `;

    // Montowanie Kalendarza (startujemy od grudnia 2026 z pełnym podglądem nadchodzących wydarzeń, a przycisk DZIŚ skacze do dzisiejszej daty)
    window.WKCalendar.mountCalendar(document.getElementById('home-calendar-mount'), store.events, {
      initialView: 'month',
      initialDate: '2026-12-06'
    });

    // Montowanie wyszukiwania live pod polem HERO
    const heroInput = document.getElementById('home-q');
    const heroDropdown = document.getElementById('home-live-instant-dropdown');
    if (heroInput && heroDropdown) {
      heroInput.addEventListener('input', () => {
        const val = heroInput.value.trim();
        if (val.length < 2) {
          heroDropdown.innerHTML = '';
          return;
        }
        const results = window.WKSearch.quickSearch(store.events, val, 5);
        heroDropdown.innerHTML = `<div style="background:var(--bg-surface);border-radius:var(--radius-md);padding:0.65rem;border:1px solid var(--border-strong);max-height:310px;overflow-y:auto;">${window.WKSearch.renderQuickResultsHtml(results)}</div>`;
      });
    }

    // Sekcja „Wydarzenia w Twojej okolicy”
    const nearbySelect = document.getElementById('nearby-town-select');
    const nearbyGrid = document.getElementById('nearby-events-grid');
    const nearbyNote = document.getElementById('nearby-status-note');
    const nearbyGpsBtn = document.getElementById('nearby-gps-btn');

    function renderNearbyFromCoords(lat, lng, labelName) {
      const withDist = upcomingEvents
        .map((ev) => {
          const evLat = typeof ev.lat === 'number' ? ev.lat : ev.locationMeta?.lat;
          const evLng = typeof ev.lng === 'number' ? ev.lng : ev.locationMeta?.lng;
          const km = typeof evLat === 'number' && typeof evLng === 'number'
            ? window.WKEvents.haversineKm(lat, lng, evLat, evLng)
            : 999;
          return { ev, km };
        })
        .filter((x) => x.km <= 28)
        .sort((a, b) => a.km - b.km || a.ev.startDate.localeCompare(b.ev.startDate));

      const chosen = withDist.length ? withDist.slice(0, 6) : upcomingEvents.slice(0, 6).map((ev) => ({ ev, km: null }));
      if (nearbyNote) {
        nearbyNote.textContent = `Pokazujemy nadchodzące wydarzenia w promieniu do 28 km od punktu: ${labelName} (${withDist.length} znalezionych).`;
      }
      if (nearbyGrid) {
        nearbyGrid.innerHTML = chosen.map(({ ev }, idx) => renderEventCardHtml(ev, idx + 4)).join('');
      }
    }

    if (nearbySelect) {
      const updateFromSelect = () => {
        const loc = store.locMap.get(nearbySelect.value) || store.locations[0];
        renderNearbyFromCoords(loc.lat, loc.lng, loc.name);
      };
      nearbySelect.addEventListener('change', updateFromSelect);
      updateFromSelect();
    }

    if (nearbyGpsBtn) {
      nearbyGpsBtn.addEventListener('click', () => {
        if (!navigator.geolocation) {
          window.WKSocial.showToast('Przeglądarka nie udostępnia geolokalizacji – wybierz miasto z listy');
          return;
        }
        nearbyGpsBtn.disabled = true;
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            nearbyGpsBtn.disabled = false;
            renderNearbyFromCoords(pos.coords.latitude, pos.coords.longitude, 'Twoja pozycja GPS');
            window.WKSocial.showToast('Zaktualizowano wydarzenia według Twojej lokalizacji!');
          },
          () => {
            nearbyGpsBtn.disabled = false;
            window.WKSocial.showToast('Brak zgody na GPS – wyświetlamy wydarzenia z wybranej miejscowości');
          },
          { timeout: 6000 }
        );
      });
    }

    // Mapa regionalna Leaflet + OSM
    createRegionalLeafletMap('home-leaflet-map', 'home-map-side-list', store);

    // Dopasowanie układu do aktywnego wariantu 1–5
    syncHomepageVariantAdaptation();
  }

  /* ========================================================================
     STRONA KATALOGU, WYSZUKIWARKI I KALENDARZA (wydarzenia.html)
     ======================================================================== */
  function initCatalogPage(store) {
    const main = document.getElementById('page-main');
    if (!main) return;

    const { esc } = window.WKUtils;
    const criteria = window.WKFilters.readCriteriaFromUrl();

    // Lista unikalnych organizatorów
    const organizers = Array.from(
      new Set(store.events.map((e) => e.organizer).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, 'pl'));

    main.innerHTML = `
      <section class="section" style="padding-top:clamp(1.4rem,3vw,2.4rem);">
        <div class="container">
          <div class="section__head">
            <div>
              <div class="section__eyebrow">PEŁNY KATALOG I FILTRY LIVE</div>
              <h1 class="section__title">KALENDARZ I KATALOG WYDARZEŃ KOCIEWIA</h1>
              <p class="section__subtitle">Filtruj według terminu, 16 kategorii, 15 miejscowości, organizatora lub bezpłatnego wstępu.</p>
            </div>
          </div>

          <!-- Panel Wyszukiwania i Filtrów -->
          <div class="filter-bar" role="search" aria-label="Filtry wydarzeń">
            <div class="filter-bar__grid">
              <div>
                <label for="cat-q" style="display:block;font-size:0.72rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);margin-bottom:0.3rem;">Szukaj frazy</label>
                <input id="cat-q" type="search" class="input-field" value="${esc(criteria.query)}" placeholder="Nazwa wydarzenia, artysta, miejsce, data…">
              </div>

              <div>
                <label for="cat-select" style="display:block;font-size:0.72rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);margin-bottom:0.3rem;">Kategoria (16)</label>
                <select id="cat-select" class="select-field">
                  <option value="all">Wszystkie kategorie</option>
                  ${store.categories
                    .map((c) => `<option value="${esc(c.id)}" ${criteria.category === c.id ? 'selected' : ''}>${esc(c.name)}</option>`)
                    .join('')}
                </select>
              </div>

              <div>
                <label for="loc-select" style="display:block;font-size:0.72rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);margin-bottom:0.3rem;">Miejscowość</label>
                <select id="loc-select" class="select-field">
                  <option value="all">Wszystkie miejscowości</option>
                  ${store.locations
                    .map((l) => `<option value="${esc(l.id)}" ${criteria.locationId === l.id ? 'selected' : ''}>${esc(l.name)}</option>`)
                    .join('')}
                </select>
              </div>

              <div>
                <label for="org-select" style="display:block;font-size:0.72rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);margin-bottom:0.3rem;">Organizator</label>
                <select id="org-select" class="select-field">
                  <option value="all">Wszyscy organizatorzy</option>
                  ${organizers.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}
                </select>
              </div>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.85rem;flex-wrap:wrap;">
              <div class="chip-scroll" id="quick-filter-chips" role="group" aria-label="Szybkie filtry daty">
                ${window.WKFilters.QUICK_FILTERS.map(
                  (qf) =>
                    `<button type="button" class="chip ${criteria.quick === qf.id ? 'is-active' : ''}" data-quick-filter="${esc(qf.id)}" aria-pressed="${criteria.quick === qf.id}">${esc(qf.label)}</button>`
                ).join('')}
              </div>

              <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;">
                <label style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.82rem;font-weight:700;cursor:pointer;">
                  <input type="checkbox" id="free-only-toggle" ${criteria.onlyFree ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--accent);">
                  Tylko wstęp wolny
                </label>
                <button type="button" class="btn btn--ghost" id="reset-filters-btn" style="min-height:38px;font-size:0.78rem;">Wyczyść filtry</button>
              </div>
            </div>
          </div>

          <!-- Przełącznik między Kartami a Pełnym Kalendarzem -->
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.85rem;flex-wrap:wrap;margin:1.35rem 0 1rem;">
            <div id="catalog-results-summary" style="font-weight:800;font-size:0.95rem;text-transform:uppercase;"></div>
            <div style="display:flex;gap:0.45rem;">
              <button type="button" class="chip is-active" id="mode-cards-btn" aria-pressed="true">KARTY WYDARZEŃ</button>
              <button type="button" class="chip" id="mode-calendar-btn" aria-pressed="false">WIDOK KALENDARZA (4 TRYBY)</button>
            </div>
          </div>

          <div id="catalog-cards-container" class="events-grid"></div>
          <div id="catalog-calendar-container" style="display:none;"></div>
        </div>
      </section>
    `;

    const qInput = document.getElementById('cat-q');
    const catSelect = document.getElementById('cat-select');
    const locSelect = document.getElementById('loc-select');
    const orgSelect = document.getElementById('org-select');
    const freeToggle = document.getElementById('free-only-toggle');
    const summaryEl = document.getElementById('catalog-results-summary');
    const cardsEl = document.getElementById('catalog-cards-container');
    const calWrapEl = document.getElementById('catalog-calendar-container');

    const calInstance = window.WKCalendar.mountCalendar(calWrapEl, store.events, {
      initialView: 'month',
      initialDate: '2026-12-06'
    });

    function applyAndRender() {
      const filtered = window.WKFilters.filterEvents(store.events, criteria);
      if (summaryEl) {
        summaryEl.textContent = `ZNALEZIONO: ${filtered.length} ${filtered.length === 1 ? 'WYDARZENIE' : 'WYDARZEŃ'}`;
      }

      if (!filtered.length) {
        cardsEl.innerHTML = `
          <div style="grid-column:1/-1;padding:2.4rem 1.5rem;border-radius:var(--radius-lg);background:var(--bg-surface);border:1px dashed var(--border-strong);text-align:center;">
            <h2 style="font-size:1.2rem;font-weight:800;text-transform:uppercase;margin-bottom:0.45rem;">Brak wydarzeń spełniających wybrane kryteria</h2>
            <p style="color:var(--text-secondary);margin-bottom:1rem;">Zmień zakres czasowy na „NADCHODZĄCE” lub „WSZYSTKIE (Z ARCHIWUM)”, aby zobaczyć pełną bazę 76 wydarzeń z Kociewia.</p>
            <button type="button" class="btn btn--primary" id="empty-show-all-btn">Pokaż wszystkie nadchodzące wydarzenia</button>
          </div>
        `;
        document.getElementById('empty-show-all-btn')?.addEventListener('click', () => {
          resetAll();
        });
      } else {
        cardsEl.innerHTML = filtered.map((ev, i) => renderEventCardHtml(ev, i)).join('');
      }

      if (calInstance) calInstance.setEvents(filtered.length ? filtered : store.events);
    }

    function resetAll() {
      criteria.query = '';
      criteria.category = 'all';
      criteria.locationId = 'all';
      criteria.organizer = 'all';
      criteria.quick = 'upcoming';
      criteria.onlyFree = false;
      qInput.value = '';
      catSelect.value = 'all';
      locSelect.value = 'all';
      orgSelect.value = 'all';
      freeToggle.checked = false;
      syncQuickButtons();
      applyAndRender();
    }

    function syncQuickButtons() {
      document.querySelectorAll('[data-quick-filter]').forEach((btn) => {
        const active = btn.dataset.quickFilter === criteria.quick;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }

    qInput.addEventListener('input', () => {
      criteria.query = qInput.value;
      applyAndRender();
    });
    catSelect.addEventListener('change', () => {
      criteria.category = catSelect.value;
      applyAndRender();
    });
    locSelect.addEventListener('change', () => {
      criteria.locationId = locSelect.value;
      applyAndRender();
    });
    orgSelect.addEventListener('change', () => {
      criteria.organizer = orgSelect.value;
      applyAndRender();
    });
    freeToggle.addEventListener('change', () => {
      criteria.onlyFree = freeToggle.checked;
      applyAndRender();
    });
    document.getElementById('reset-filters-btn')?.addEventListener('click', resetAll);

    document.getElementById('quick-filter-chips')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-quick-filter]');
      if (!btn) return;
      criteria.quick = btn.dataset.quickFilter;
      syncQuickButtons();
      applyAndRender();
    });

    const modeCardsBtn = document.getElementById('mode-cards-btn');
    const modeCalBtn = document.getElementById('mode-calendar-btn');
    modeCardsBtn?.addEventListener('click', () => {
      modeCardsBtn.classList.add('is-active');
      modeCalBtn.classList.remove('is-active');
      cardsEl.style.display = '';
      calWrapEl.style.display = 'none';
    });
    modeCalBtn?.addEventListener('click', () => {
      modeCalBtn.classList.add('is-active');
      modeCardsBtn.classList.remove('is-active');
      cardsEl.style.display = 'none';
      calWrapEl.style.display = 'block';
    });

    applyAndRender();
  }

  /* ========================================================================
     STRONA SZCZEGÓŁÓW WYDARZENIA (wydarzenie.html oraz /wydarzenia/<id>.html)
     ======================================================================== */
  function initEventDetailPage(store) {
    const main = document.getElementById('page-main');
    if (!main) return;

    const params = new URLSearchParams(window.location.search);
    const eventId =
      window.__PRESELECTED_EVENT_ID__ ||
      window.__PRELOADED_EVENT_ID__ ||
      params.get('id') ||
      store.events[0]?.id;
    const ev = store.events.find((item) => item.id === eventId) || store.events[0];
    const { esc } = window.WKUtils;
    const prefix = window.WKEvents.getRootPrefix();

    if (!ev) {
      main.innerHTML = `<div class="container section"><h1>Nie znaleziono wydarzenia</h1><a href="${prefix}wydarzenia.html" class="btn btn--primary">Wróć do katalogu</a></div>`;
      return;
    }

    // Aktualizacja tytułu dokumentu i Schema.org JSON-LD w locie
    document.title = `${ev.title.toUpperCase()} – ${ev.city} | WYDARZENIA KOCIEWIE`;

    const hasOriginalPoster = Boolean(ev.posterLocal || ev.posterRemote);
    const posterPictureHtml = hasOriginalPoster
      ? window.WKEvents.buildPictureHtml(ev.posterLocal, ev.posterRemote, `Plakat wydarzenia: ${ev.title}`, true)
      : window.WKEvents.buildPictureHtml(ev.fallbackImage, null, `Zdjęcie poglądowe lokalizacji: ${ev.city}`, true);

    const similarEvents = store.events
      .filter((other) => other.id !== ev.id && (other.category === ev.category || other.locationId === ev.locationId))
      .slice(0, 3);

    const detailGallery = [];
    if (ev.posterLocal) detailGallery.push({ src: ev.posterLocal, caption: `Oryginalny plakat: ${ev.title}` });
    if (Array.isArray(ev.gallery) && ev.gallery.length) {
      ev.gallery.forEach((gSrc, idx) =>
        detailGallery.push({ src: gSrc, caption: `${ev.title} – zdjęcie ${idx + 1}` })
      );
    } else if (ev.fallbackImage) {
      detailGallery.push({ src: ev.fallbackImage, caption: `${ev.city} – fotografia regionalna Kociewia` });
    }
    detailGallery.push(GALLERY_ITEMS[0], GALLERY_ITEMS[1]);
    window.__DETAIL_GALLERY__ = detailGallery;

    const hasCoords = typeof ev.lat === 'number' && typeof ev.lng === 'number';

    main.innerHTML = `
      <section class="section" style="padding-top:clamp(1.25rem,2.6vw,2.2rem);">
        <div class="container">
          <nav aria-label="Ścieżka nawigacji" style="margin-bottom:1.1rem;font-size:0.82rem;color:var(--text-muted);display:flex;gap:0.45rem;flex-wrap:wrap;align-items:center;">
            <a href="${prefix}index.html">Start</a>
            <span>/</span>
            <a href="${prefix}wydarzenia.html">Wydarzenia</a>
            <span>/</span>
            <a href="${prefix}wydarzenia.html?cat=${esc(ev.category)}&when=all">${esc(ev.categoryMeta.name)}</a>
            <span>/</span>
            <span style="color:var(--text-primary);font-weight:700;">${esc(ev.city)}</span>
          </nav>

          <div class="detail-grid">
            <!-- Kolumna plakatu / wizualizacji -->
            <div style="display:flex;flex-direction:column;gap:1rem;">
              <div class="detail-poster">
                ${posterPictureHtml}
                <div style="padding:0.65rem 0.9rem;background:var(--bg-elevated);border-top:1px solid var(--border-subtle);font-size:0.75rem;color:var(--text-muted);display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
                  <span>${hasOriginalPoster ? 'Oryginalny materiał wizualny organizatora' : `Fotografia poglądowa lokalizacji (${esc(ev.city)}) – organizator nie opublikował plakatu`}</span>
                </div>
              </div>

              ${window.WKSocial.renderShareButtonsHtml(ev)}
            </div>

            <!-- Kolumna szczegółów merytorycznych -->
            <div>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;margin-bottom:0.75rem;">
                <span class="cat-badge" style="--cat-color:${esc(ev.categoryMeta.color)}">
                  ${window.WKIcons.svg(ev.categoryMeta.icon, 14)} ${esc(ev.categoryMeta.name)}
                </span>
                ${
                  ev.isFree === true
                    ? `<span class="cat-badge" style="--cat-color:#16a34a">WSTĘP WOLNY</span>`
                    : ev.priceText
                    ? `<span class="cat-badge" style="--cat-color:#ea580c">BILETY: ${esc(ev.priceText)}</span>`
                    : ''
                }
              </div>

              <!-- WYMAGANE: Nazwa wydarzenia DRUKOWANYMI LITERAMI -->
              <h1 class="detail-title">${esc(ev.title.toUpperCase())}</h1>

              <!-- Duża czytelna data i godziny -->
              <div class="detail-date-hero">
                ${window.WKIcons.svg('calendar', 24)}
                <div>
                  <div style="font-size:0.7rem;letter-spacing:0.08em;text-transform:uppercase;opacity:0.85;">TERMIN WYDARZENIA</div>
                  <div>${esc(window.WKEvents.formatDateHuman(ev.startDate, ev.endDate).toUpperCase())}${ev.startTime ? ` · GODZ. ${esc(ev.startTime)}${ev.endTime ? `–${esc(ev.endTime)}` : ''}` : ''}</div>
                </div>
              </div>

              <!-- Siatka potwierdzonych metadanych (bez zmyślania brakujących pól!) -->
              <div class="detail-meta-grid">
                <div class="detail-meta-box">
                  <div class="detail-meta-box__label">Miejscowość i miejsce</div>
                  <div class="detail-meta-box__value">${esc(ev.city)}${ev.venue ? ` – ${esc(ev.venue)}` : ''}</div>
                  ${ev.address ? `<div style="font-size:0.8rem;color:var(--text-secondary);margin-top:0.15rem;">${esc(ev.address)}</div>` : ''}
                </div>

                ${
                  ev.organizer
                    ? `<div class="detail-meta-box">
                        <div class="detail-meta-box__label">Organizator</div>
                        <div class="detail-meta-box__value">${esc(ev.organizer)}</div>
                      </div>`
                    : ''
                }

                <div class="detail-meta-box">
                  <div class="detail-meta-box__label">Wstęp / Bilety</div>
                  <div class="detail-meta-box__value">
                    ${
                      ev.isFree === true
                        ? 'Wstęp bezpłatny (potwierdzony u źródła)'
                        : ev.priceText
                        ? esc(ev.priceText)
                        : 'Sprawdź szczegóły na stronie organizatora'
                    }
                  </div>
                </div>

                <div class="detail-meta-box">
                  <div class="detail-meta-box__label">Zweryfikowane źródło</div>
                  <div class="detail-meta-box__value">
                    <a href="${esc(ev.sourceUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent);text-decoration:underline;">
                      ${esc(ev.sourceName)} ↗
                    </a>
                    ${
                      Array.isArray(ev.additionalSources) && ev.additionalSources.length
                        ? `<div style="font-size:0.74rem;color:var(--text-muted);font-weight:500;margin-top:0.2rem;">Potwierdzone również w: ${ev.additionalSources.map((s) => esc(s.name)).join(', ')}</div>`
                        : ''
                    }
                  </div>
                </div>
              </div>

              <!-- Opis wydarzenia -->
              <div style="background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-lg);padding:clamp(1.15rem,2.5vw,1.75rem);margin-bottom:1.5rem;">
                <h2 style="font-size:0.95rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent);margin-bottom:0.75rem;">OPIS WYDARZENIA</h2>
                <p style="font-size:1.02rem;line-height:1.72;color:var(--text-primary);white-space:pre-line;">${esc(ev.description || ev.shortDescription || '')}</p>

                <div style="display:flex;gap:0.7rem;flex-wrap:wrap;margin-top:1.4rem;padding-top:1.15rem;border-top:1px solid var(--border-subtle);">
                  ${
                    ev.ticketUrl
                      ? `<a href="${esc(ev.ticketUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">
                          ${window.WKIcons.svg('ticket', 18)} Kup bilet / Zapisy u organizatora ↗
                        </a>`
                      : ''
                  }
                  <a href="${esc(ev.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--secondary">
                    ${window.WKIcons.svg('external-link', 17)} Przejdź do oficjalnego źródła (${esc(ev.sourceName)})
                  </a>
                </div>
              </div>

              <!-- Mapa lokalizacji Leaflet + OpenStreetMap (tylko gdy istnieją zweryfikowane współrzędne) -->
              ${
                hasCoords
                  ? `<div style="background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-lg);padding:1rem;margin-bottom:1.5rem;">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.75rem;">
                        <h2 style="font-size:0.95rem;font-weight:800;text-transform:uppercase;">MAPA LOKALIZACJI (${esc(ev.city.toUpperCase())})</h2>
                        <a href="https://www.openstreetmap.org/?mlat=${ev.lat}&mlon=${ev.lng}#map=15/${ev.lat}/${ev.lng}" target="_blank" rel="noopener noreferrer" style="font-size:0.8rem;font-weight:700;color:var(--accent);">Otwórz w OpenStreetMap ↗</a>
                      </div>
                      <div id="detail-leaflet-map" style="height:290px;border-radius:var(--radius-md);overflow:hidden;"></div>
                    </div>`
                  : ''
              }

              <!-- Galeria wydarzenia / miejsca -->
              <div>
                <h2 style="font-size:0.95rem;font-weight:800;text-transform:uppercase;margin-bottom:0.75rem;">GALERIA ZDJĘĆ</h2>
                <div class="gallery-grid" style="grid-template-columns:repeat(auto-fill,minmax(170px,1fr));">
                  ${detailGallery
                    .map(
                      (g, idx) => `
                      <button type="button" class="gallery-item" data-lightbox-group="detail" data-lightbox-index="${idx}">
                        ${window.WKEvents.buildPictureHtml(g.src, null, g.caption)}
                        <span class="gallery-item__caption">${esc(g.caption)}</span>
                      </button>
                    `
                    )
                    .join('')}
                </div>
              </div>
            </div>
          </div>

          <!-- PODOBNE WYDARZENIA -->
          ${
            similarEvents.length
              ? `<div style="margin-top:clamp(2.5rem,5vw,4rem);padding-top:2rem;border-top:1px solid var(--border-subtle);">
                  <div class="section__head">
                    <div>
                      <div class="section__eyebrow">ZOBACZ RÓWNIEŻ W REGIONIE</div>
                      <h2 class="section__title">PODOBNE WYDARZENIA</h2>
                    </div>
                    <a href="${prefix}wydarzenia.html" class="btn btn--secondary">Cały katalog →</a>
                  </div>
                  <div class="events-grid">
                    ${similarEvents.map((sim, idx) => renderEventCardHtml(sim, idx + 3)).join('')}
                  </div>
                </div>`
              : ''
          }
        </div>
      </section>
    `;

    if (hasCoords && typeof window.L !== 'undefined') {
      const mapEl = document.getElementById('detail-leaflet-map');
      if (mapEl) {
        const dMap = window.L.map(mapEl, { center: [ev.lat, ev.lng], zoom: 14, scrollWheelZoom: false });
        activeLeafletMaps.push(dMap);
        const layer = window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 18,
          attribution: '&copy; OpenStreetMap'
        });
        layer.on('tileerror', () => {
          mapEl.style.background =
            'radial-gradient(circle at 50% 50%, rgba(249,115,22,0.18), rgba(15,23,42,0.08) 70%), repeating-linear-gradient(0deg, rgba(148,163,184,0.14) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(148,163,184,0.14) 0 1px, transparent 1px 24px)';
        });
        layer.addTo(dMap);

        const pin = window.L.divIcon({
          className: 'wk-detail-pin',
          html: `<div style="padding:6px 12px;border-radius:999px;background:var(--accent);color:#fff;font-weight:800;font-size:12px;border:2px solid #fff;box-shadow:0 6px 16px rgba(0,0,0,0.35);white-space:nowrap;">${esc(ev.venue || ev.city)}</div>`,
          iconSize: [160, 32],
          iconAnchor: [80, 16]
        });
        window.L.marker([ev.lat, ev.lng], { icon: pin }).addTo(dMap);
        setTimeout(() => dMap.invalidateSize(), 180);
      }
    }
  }

  /* ========================================================================
     DEDYKOWANA STRONA WYBORU WYGLĄDU (wybor-wygladu.html – 5 wariantów × 4 palety)
     ======================================================================== */
  function initAppearanceStudioPage(store) {
    const main = document.getElementById('page-main');
    if (!main) return;
    const prefix = window.WKEvents.getRootPrefix();
    const sampleEvents = store.events.slice(0, 3);

    main.innerHTML = `
      <section class="section" style="padding-top:clamp(1.5rem,3vw,2.6rem);">
        <div class="container">
          <div class="section__head">
            <div>
              <div class="section__eyebrow">5 ARCHITEKTUR UI/UX × 4 PALETY KOLORÓW = 20 KOMBINACJI</div>
              <h1 class="section__title">WYBIERZ WYGLĄD PORTALU WYDARZENIA KOCIEWIE</h1>
              <p class="section__subtitle">
                Każdy z 5 wariantów posiada własną strukturę nagłówka, typografię, siatkę kart i hierarchię sekcji. Przetestuj dowolną kombinację na żywo i kliknij <strong>„ZATWIERDŹ WYBRANY WYGLĄD”</strong> — portal zapamięta Twój wybór między wizytami.
              </p>
            </div>
            <a href="${prefix}index.html" class="btn btn--secondary">
              Przejdź na stronę główną w aktywnym wyglądzie →
            </a>
          </div>

          <div id="studio-controls-mount">
            ${renderAppearanceControlsHtml(false)}
          </div>

          <!-- Żywa makieta kart wydarzeń reagująca w ułamku sekundy na zmianę wariantu i palety -->
          <div style="margin-top:clamp(2.2rem,4vw,3.4rem);padding-top:2rem;border-top:1px solid var(--border-subtle);">
            <div class="section__head">
              <div>
                <div class="section__eyebrow">PODGLĄD KOMPONENTÓW NA ŻYWO</div>
                <h2 class="section__title">JAK WYGLĄDAJĄ KARTY WYDARZEŃ W WYBRANYM WARIANCIE</h2>
              </div>
            </div>
            <div class="events-grid">
              ${sampleEvents.map((ev, i) => renderEventCardHtml(ev, i)).join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     INICJALIZACJA APLIKACJI PO ZAŁADOWANIU DOM
     ======================================================================== */
  async function boot() {
    const pageId = document.body?.dataset?.page || 'home';
    renderGlobalChrome(pageId);

    try {
      const store = await window.WKEvents.loadAllData();
      if (store.isOfflineFallback) {
        window.WKSocial.showToast('Tryb offline – wyświetlono zapisane wcześniej dane wydarzeń');
      }

      if (pageId === 'home') initHomePage(store);
      else if (pageId === 'catalog') initCatalogPage(store);
      else if (pageId === 'detail') initEventDetailPage(store);
      else if (pageId === 'appearance') initAppearanceStudioPage(store);
    } catch (err) {
      const main = document.getElementById('page-main');
      if (main) {
        main.innerHTML = `
          <section class="section">
            <div class="container" style="text-align:center;padding:3rem 1rem;">
              <h1 class="section__title">Nie udało się wczytać bazy wydarzeń</h1>
              <p style="color:var(--text-secondary);margin:0.75rem auto 1.25rem;max-width:50ch;">
                Upewnij się, że strona jest uruchomiona przez serwer HTTP (np. GitHub Pages lub lokalny serwer), aby przeglądarka mogła pobrać plik <code>/data/events.json</code>.
              </p>
              <button type="button" class="btn btn--primary" onclick="location.reload()">Spróbuj ponownie</button>
            </div>
          </section>
        `;
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
