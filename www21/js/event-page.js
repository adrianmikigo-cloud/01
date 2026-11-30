/**
 * KOCIEWIE ARENA & EVENTS MAGAZINE (www21) — Standalone Event Landing Page Controller
 * Powers all 43 pre-rendered /wydarzenia/<id>.html pages + /event.html?id=<id>
 * Implements all 10 required landing page sections + Open Graph sync + Social Share Suite
 */

(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const U = window.PortalUtils;
    const S = window.PortalShare;
    if (!U || !S) return;

    U.initGlobalChrome();

    const root = document.getElementById('eventLandingRoot');
    if (!root) return;

    const events = window.KOCIEWIE_EVENTS || [];
    const videos = window.KOCIEWIE_VIDEOS || [];
    const refDate = (window.KOCIEWIE_PORTAL_META && window.KOCIEWIE_PORTAL_META.referenceDate) || '2026-11-30';

    const presetId = document.body.dataset.eventId || '';
    const queryId = new URLSearchParams(window.location.search).get('id') || '';
    const targetId = presetId || queryId;
    const ev = events.find((x) => x.id === targetId) || events[0];
    if (!ev) return;

    const gd = U.parseGraphicDate(ev.startDate);
    const status = U.computeStatus(ev, refDate);
    const isSaved = U.PortalFavorites.has(ev.id);
    const mapUrl = U.getMapUrl(ev);
    const homeHref = `${U.getRootPrefix()}index.html`;

    // Sync Document Title & Open Graph Meta Tags Dynamically (in addition to static HTML OG tags)
    const canonicalUrl = U.getCanonicalEventUrl(ev.id);
    document.title = `${ev.title.toUpperCase()} — ${gd.fullCaps} | KOCIEWIE ARENA`;
    const setMeta = (prop, content) => {
      const m = document.querySelector(`meta[property="${prop}"]`);
      if (m) m.setAttribute('content', content);
    };
    setMeta('og:title', `${ev.title.toUpperCase()} — ${gd.fullCaps}`);
    setMeta('og:description', ev.excerpt);
    setMeta('og:url', canonicalUrl);

    const gallery = ev.gallery && ev.gallery.length ? ev.gallery : [{ local: ev.localPoster, caption: ev.title }];

    // Match optional YouTube video for this event/source
    const matchedYoutube =
      ev.sourceId === 'diably' ? videos.find((v) => v.youtubeId === 'SY6LpEV0upk') : null;

    // Similar Events (Same category or town)
    const similar = events
      .filter((x) => x.id !== ev.id && (x.category === ev.category || x.townSlug === ev.townSlug))
      .slice(0, 3);

    root.innerHTML = `
      <!-- 1–4. FULL-BLEED EVENT HERO + LARGE POSTER + ALL-CAPS TITLE + GRAPHIC DATE + VENUE -->
      <section class="event-landing-hero">
        <div class="event-landing-hero__bg">
          ${U.buildPicture(ev.localPoster, '', '', true)}
        </div>
        <div class="event-landing-hero__shade"></div>

        <div class="container event-landing-hero__inner">
          <nav class="landing-breadcrumb" aria-label="Ścieżka nawigacji">
            <a href="${U.escapeHtml(homeHref)}">← PORTAL GŁÓWNY</a>
            <span>/</span>
            <a href="${U.escapeHtml(homeHref + '?cat=' + encodeURIComponent(ev.category) + '#repertuar')}">${U.escapeHtml(ev.categoryLabel)}</a>
            <span>/</span>
            <span>${U.escapeHtml(ev.townName)}</span>
          </nav>

          <div class="landing-hero-grid">
            <!-- 1. DUŻY PLAKAT / HERO IMAGE -->
            <div class="landing-poster-showcase">
              ${U.buildPicture(ev.localPoster, ev.title, '', true)}
              <button type="button" class="hero-poster-card__zoom" id="landingZoomPosterBtn" aria-label="Powiększ plakat na cały ekran">
                ${U.Icons.zoom} PEŁNY PLAKAT
              </button>
            </div>

            <div class="landing-hero-meta">
              <div class="hero-badges">
                <span class="status-badge ${status.cls}">${status.label}</span>
                <span class="hero-cat-pill">${U.escapeHtml(ev.categoryLabel)}</span>
              </div>

              <!-- 3. DATA — DUŻA GRAFICZNA TYPOGRAFIA DRUKOWANYMI LITERAMI -->
              <div class="landing-date-banner">
                <span class="landing-date-banner__main">${gd.fullCaps}</span>
                <span class="landing-date-banner__time">${gd.weekday} · ${U.escapeHtml(ev.time)}</span>
              </div>

              <!-- 2. NAZWA WYDARZENIA — DRUKOWANE LITERY -->
              <h1 class="landing-title">${U.escapeHtml(ev.title)}</h1>

              <!-- 4. MIEJSCE I LOKALIZACJA -->
              <div class="landing-venue-block">
                <span class="landing-venue-block__city">${U.escapeHtml(ev.townName)} / ${U.escapeHtml(ev.subregion)}</span>
                <span class="landing-venue-block__place">${U.escapeHtml(ev.venue)} · ${U.escapeHtml(ev.address)}</span>
              </div>

              <div class="hero-actions">
                ${
                  ev.ticketUrl
                    ? `<a href="${U.escapeHtml(ev.ticketUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">
                        <span>BILETY / ZAPISY ONLINE</span>
                        ${U.Icons.external}
                      </a>`
                    : `<a href="${U.escapeHtml(ev.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">
                        <span>STRONA ORGANIZATORA / ZGŁOSZENIA</span>
                        ${U.Icons.external}
                      </a>`
                }
                <a href="${U.escapeHtml(mapUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--glass">
                  ${U.Icons.pin}
                  <span>NAWIGUJ NA MAPIE</span>
                </a>
                <button
                  type="button"
                  class="btn btn--glass"
                  data-save-trigger="${U.escapeHtml(ev.id)}"
                  aria-pressed="${isSaved ? 'true' : 'false'}"
                >
                  ${U.Icons.heart}
                  <span>${isSaved ? 'ZAPISANO' : 'ZAPISZ'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- MAIN LANDING CONTENT + SIDEBAR -->
      <div class="container landing-body-grid">
        <div class="landing-sidebar">
          <!-- 5. OBSZERNY OPIS WYDARZENIA -->
          <article class="landing-card">
            <span class="eyebrow-tag">OFICJALNA ZAPOWIEDŹ WYDARZENIA</span>
            <h2 class="landing-section-title">OPIS I PROGRAM IMPREZY</h2>
            <div class="landing-prose">
              ${(ev.description || [ev.excerpt])
                .map((p) => `<p>${U.escapeHtml(p)}</p>`)
                .join('')}
            </div>

            ${
              ev.highlights && ev.highlights.length
                ? `
                  <ul class="landing-highlights">
                    ${ev.highlights.map((h) => `<li><span>${U.escapeHtml(h)}</span></li>`).join('')}
                  </ul>
                `
                : ''
            }
          </article>

          <!-- 6. GALERIA ZDJĘĆ I MATERIAŁÓW -->
          <section class="landing-card">
            <span class="eyebrow-tag">PLAKATY, ZDJĘCIA I MULTIMEDIA</span>
            <h2 class="landing-section-title">GALERIA ZDJĘĆ I MATERIAŁÓW (${gallery.length})</h2>

            <div class="landing-gallery-grid">
              ${gallery
                .map(
                  (g, idx) => `
                    <button
                      type="button"
                      class="landing-gallery-item"
                      data-landing-gal="${idx}"
                      aria-label="Powiększ zdjęcie ${idx + 1}: ${U.escapeHtml(g.caption || ev.title)}"
                    >
                      ${U.buildPicture(g.local || ev.localPoster, g.caption || ev.title, '', false)}
                      <span class="gallery-tile__caption">${U.escapeHtml(g.caption || ev.title)}</span>
                    </button>
                  `
                )
                .join('')}
            </div>

            ${
              matchedYoutube
                ? `
                  <div class="video-stage-player landing-video-embed">
                    <iframe
                      src="https://www.youtube-nocookie.com/embed/${U.escapeHtml(matchedYoutube.youtubeId)}?rel=0"
                      title="${U.escapeHtml(matchedYoutube.title)}"
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowfullscreen
                    ></iframe>
                  </div>
                `
                : ''
            }
          </section>

          <!-- 9. PRZYCISKI SOCIAL MEDIA — UDOSTĘPNIANIE WYDARZENIA -->
          <section class="landing-card" id="udostepnij">
            <span class="eyebrow-tag">PROMUJ I WYŚLIJ ZNAJOMYM</span>
            <h2 class="landing-section-title">UDOSTĘPNIJ WYDARZENIE W SOCIAL MEDIA</h2>
            ${S.renderShareSuiteMarkup(ev)}
          </section>
        </div>

        <aside class="landing-sidebar">
          <!-- 7. NAJWAŻNIEJSZE INFORMACJE -->
          <section class="landing-card">
            <span class="eyebrow-tag">KARTA INFORMACYJNA</span>
            <h2 class="landing-section-title">NAJWAŻNIEJSZE INFORMACJE</h2>
            <div class="key-facts-list">
              <div class="key-fact-row">
                <span class="key-fact-row__label">STATUS WYDARZENIA</span>
                <span class="key-fact-row__value">${status.label}</span>
              </div>
              <div class="key-fact-row">
                <span class="key-fact-row__label">DATA</span>
                <span class="key-fact-row__value">${gd.fullCaps} (${U.escapeHtml(ev.displayDate)})</span>
              </div>
              <div class="key-fact-row">
                <span class="key-fact-row__label">GODZINA</span>
                <span class="key-fact-row__value">${U.escapeHtml(ev.time)}</span>
              </div>
              <div class="key-fact-row">
                <span class="key-fact-row__label">OBIEKT / MIEJSCE</span>
                <span class="key-fact-row__value">${U.escapeHtml(ev.venue)}</span>
              </div>
              <div class="key-fact-row">
                <span class="key-fact-row__label">ADRES I MIEJSCOWOŚĆ</span>
                <span class="key-fact-row__value">${U.escapeHtml(ev.address)}</span>
              </div>
              <div class="key-fact-row">
                <span class="key-fact-row__label">BILETY / REJESTRACJA</span>
                <span class="key-fact-row__value">${U.escapeHtml(ev.priceText)}</span>
              </div>
              <div class="key-fact-row">
                <span class="key-fact-row__label">ORGANIZATOR</span>
                <span class="key-fact-row__value">${U.escapeHtml(ev.organizer)}</span>
              </div>
            </div>
          </section>

          <!-- 8. LINKI DO ZAPISÓW, BILETÓW, ORGANIZATORA I MAPY -->
          <section class="landing-card">
            <span class="eyebrow-tag">OFICJALNE ODNOŚNIKI</span>
            <h2 class="landing-section-title">ZAPISY, BILETY I DOJAZD</h2>
            <div class="action-links-stack">
              ${
                ev.ticketUrl
                  ? `<a href="${U.escapeHtml(ev.ticketUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">
                      <span>ZAPISY / KUP BILET ONLINE</span>
                      ${U.Icons.external}
                    </a>`
                  : ''
              }
              <a href="${U.escapeHtml(ev.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--outline">
                <span>OFICJALNA STRONA ORGANIZATORA (${U.escapeHtml(ev.sourceName)})</span>
                ${U.Icons.external}
              </a>
              <a href="${U.escapeHtml(mapUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--volt">
                <span>OTWÓRZ LOKALIZACJĘ NA MAPIE GOOGLE</span>
                ${U.Icons.pin}
              </a>
              ${(ev.multimedia || [])
                .map(
                  (m) => `
                    <a href="${U.escapeHtml(m.url)}" target="_blank" rel="noopener noreferrer" class="btn btn--outline">
                      <span>${U.escapeHtml(m.label)}</span>
                      ${U.Icons.external}
                    </a>
                  `
                )
                .join('')}
            </div>
          </section>
        </aside>
      </div>

      <!-- 10. PODOBNE WYDARZENIA -->
      <section class="portal-section portal-section--alt">
        <div class="container">
          <div class="section-heading-wrap">
            <div class="section-heading-group">
              <span class="eyebrow-tag">KOLEJNE EMOCJE W REGIONIE</span>
              <h2 class="section-title">PODOBNE WYDARZENIA</h2>
            </div>
            <a href="${U.escapeHtml(homeHref + '#repertuar')}" class="btn btn--outline">
              <span>WSZYSTKIE WYDARZENIA</span>
              ${U.Icons.arrowRight}
            </a>
          </div>

          <div class="upcoming-poster-grid">
            ${similar.map((item) => U.renderPosterCard(item)).join('')}
          </div>
        </div>
      </section>
    `;

    // Bind Lightbox & Share Buttons
    document.getElementById('landingZoomPosterBtn')?.addEventListener('click', () => {
      U.PortalLightbox.open(ev.localPoster, `${ev.title.toUpperCase()} — ${ev.venue.toUpperCase()}`);
    });

    root.querySelectorAll('[data-landing-gal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = gallery[Number(btn.dataset.landingGal)] || gallery[0];
        U.PortalLightbox.open(g.local || ev.localPoster, (g.caption || ev.title).toUpperCase());
      });
    });

    S.bindShareEvents(root);
  });
})();
