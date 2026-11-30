/* ==========================================================================
   KOCIEWIE PULSE · SPORT & EVENT MAGAZINE (www22) — Standalone Event Page
   Enhances static /wydarzenia/<id>.html & dynamic event.html?id=<id>
   Includes Mobile Thumb-Zone Sticky Dock + Complete 6-Button Share Suite
   ========================================================================== */
(function (window) {
  'use strict';

  var U = window.KociewieUtils;
  var S = window.KociewieShare;
  var data = window.KOCIEWIE_DATA;
  if (!U || !data) return;

  function resolveCurrentEvent() {
    var rootEl = document.getElementById('eventLandingRoot');
    var attrId = rootEl ? rootEl.getAttribute('data-event-id') : '';
    var params = new URLSearchParams(window.location.search || '');
    var targetId = params.get('id') || attrId;
    if (!targetId) return data.events[0];

    for (var i = 0; i < data.events.length; i++) {
      if (data.events[i].id === targetId) return data.events[i];
    }
    return data.events[0];
  }

  function buildEventGallery(ev) {
    var imgs = [{ src: ev.image, caption: ev.title + ' — PLAKAT / GRAFIKA GŁÓWNA' }];
    var muni = (data.municipalities || []).find(function (m) {
      return ev.municipality === m.id || (ev.city && m.name.toLowerCase() === ev.city.toLowerCase());
    });
    if (muni && muni.image && muni.image !== ev.image) {
      imgs.push({ src: muni.image, caption: muni.name.toUpperCase() + ' — PANORAMA MIEJSCOWOŚCI' });
    }
    var related = (data.events || []).filter(function (other) {
      return other.id !== ev.id && (other.category === ev.category || other.city === ev.city) && other.image !== ev.image;
    }).slice(0, 2);
    related.forEach(function (r) {
      imgs.push({ src: r.image, caption: r.title + ' (' + (r.city || 'KOCIEWIE').toUpperCase() + ')' });
    });
    return imgs.slice(0, 4);
  }

  function renderDynamicEventPage(ev) {
    var root = document.getElementById('eventLandingRoot');
    if (!root || root.getAttribute('data-prerendered') === 'true') return;

    var status = U.computeEventStatus(ev);
    var gDate = U.formatGraphicDate(ev);
    var saved = U.isEventSaved(ev.id);
    var modernMain = U.toModernImageSources(ev.image);
    var gallery = buildEventGallery(ev);
    var mapQuery = encodeURIComponent((ev.venue || '') + ', ' + (ev.city || 'Kociewie') + ', Polska');
    var googleMapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + mapQuery;
    var osmUrl = ev.lat && ev.lng
      ? 'https://www.openstreetmap.org/?mlat=' + ev.lat + '&mlon=' + ev.lng + '#map=15/' + ev.lat + '/' + ev.lng
      : googleMapsUrl;

    var similar = (data.events || [])
      .filter(function (o) { return o.id !== ev.id && (o.category === ev.category || o.city === ev.city); })
      .slice(0, 4);

    var video = (data.videos || [])[0];
    var primaryTicketUrl = ev.ticketUrl || ev.sourceUrl || googleMapsUrl;
    var primaryTicketLabel = ev.ticketLabel ? ev.ticketLabel.toUpperCase() : 'STRONA ORGANIZATORA / BILETY';

    document.title = ev.title.toUpperCase() + ' — KOCIEWIE PULSE · PORTAL WYDARZEŃ';

    root.innerHTML =
      '<section class="event-landing-hero">' +
        '<div class="event-landing-hero__bg">' + U.renderPicture(ev.image, '', '', 'eager') + '</div>' +
        '<div class="event-landing-hero__shade"></div>' +
        '<div class="container event-landing-hero__inner">' +
          '<nav class="landing-breadcrumb" aria-label="Ścieżka nawigacji">' +
            '<a href="' + U.escapeHtml(U.getBasePrefix() + 'index.html') + '">STRONA GŁÓWNA</a>' +
            '<span>/</span>' +
            '<a href="' + U.escapeHtml(U.getBasePrefix() + 'index.html#repertuar') + '">' + U.escapeHtml(U.getCategoryShort(ev.category)) + '</a>' +
            '<span>/</span>' +
            '<span>' + U.escapeHtml((ev.city || 'KOCIEWIE').toUpperCase()) + '</span>' +
          '</nav>' +
          '<div class="landing-hero-grid">' +
            '<div class="landing-poster-showcase">' +
              U.renderPicture(ev.image, ev.imageAlt || ev.title, '', 'eager', 'high') +
            '</div>' +
            '<div class="landing-hero-meta">' +
              '<div class="hero-badges">' +
                '<span class="status-badge ' + status.badgeClass + '">' + U.escapeHtml(status.label) + '</span>' +
                '<span class="hero-cat-pill">' + U.escapeHtml(U.getCategoryLabel(ev.category)) + '</span>' +
              '</div>' +
              '<div class="landing-date-banner">' +
                '<span class="landing-date-banner__main">' + U.escapeHtml(gDate.fullBanner) + '</span>' +
                '<span class="landing-date-banner__time">· GODZ. ' + U.escapeHtml(ev.time || 'WG PROGRAMU') + '</span>' +
              '</div>' +
              '<h1 class="landing-title">' + U.escapeHtml(ev.title) + '</h1>' +
              '<div class="landing-venue-block">' +
                '<span class="landing-venue-block__city">' + U.escapeHtml((ev.city || 'KOCIEWIE').toUpperCase()) + '</span>' +
                '<span class="landing-venue-block__place">' + U.escapeHtml(ev.venue || '') + (ev.address ? ' · ' + U.escapeHtml(ev.address) : '') + '</span>' +
              '</div>' +
              '<div class="hero-actions">' +
                (ev.ticketUrl
                  ? '<a href="' + U.escapeHtml(ev.ticketUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn--primary"><span>' + U.escapeHtml(ev.ticketLabel || 'BILETY / REJESTRACJA') + '</span></a>'
                  : '<a href="' + U.escapeHtml(ev.sourceUrl || googleMapsUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn--primary"><span>STRONA ORGANIZATORA</span></a>') +
                '<button type="button" class="btn btn--glass" data-lightbox-src="' + U.escapeHtml(modernMain.webp || modernMain.jpg) + '" data-lightbox-caption="' + U.escapeHtml(ev.title) + '">POWIĘKSZ PLAKAT</button>' +
                '<button type="button" class="btn btn--glass js-save-btn' + (saved ? ' is-saved' : '') + '" data-save-id="' + U.escapeHtml(ev.id) + '" aria-pressed="' + (saved ? 'true' : 'false') + '">ZAPISZ WYDARZENIE</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<div class="container landing-body-grid">' +
        '<div class="landing-main-col">' +
          '<section class="landing-card">' +
            '<span class="eyebrow-tag">OPIS REDAKCYJNY WYDARZENIA</span>' +
            '<h2 class="landing-section-title">SZCZEGÓŁOWY OPIS I PROGRAM</h2>' +
            '<div class="landing-prose">' +
              '<p><strong>' + U.escapeHtml(ev.summary || '') + '</strong></p>' +
              '<p>' + U.escapeHtml(ev.description || '') + '</p>' +
              '<p>Wydarzenie odbywa się w miejscowości <strong>' + U.escapeHtml(ev.city || 'Kociewie') + '</strong> (' + U.escapeHtml(ev.venue || '') + '). Organizatorem przedsięwzięcia jest <strong>' + U.escapeHtml(ev.organizer || 'Instytucja Kultury i Sportu Kociewia') + '</strong>.</p>' +
            '</div>' +
            ((ev.highlights && ev.highlights.length)
              ? '<ul class="landing-highlights">' + ev.highlights.map(function (h) { return '<li><span>' + U.escapeHtml(h) + '</span></li>'; }).join('') + '</ul>'
              : '') +
          '</section>' +
          '<section class="landing-card">' +
            '<span class="eyebrow-tag">MULTIMEDIA I PLAKATY</span>' +
            '<h2 class="landing-section-title">GALERIA ZDJĘĆ I MATERIAŁÓW</h2>' +
            '<div class="landing-gallery-grid">' +
              gallery.map(function (g) {
                var m = U.toModernImageSources(g.src);
                return (
                  '<button type="button" class="landing-gallery-item" data-lightbox-src="' + U.escapeHtml(m.webp || m.jpg) + '" data-lightbox-caption="' + U.escapeHtml(g.caption) + '">' +
                    U.renderPicture(g.src, g.caption, '', 'lazy') +
                  '</button>'
                );
              }).join('') +
            '</div>' +
            (video
              ? '<div class="video-stage-player landing-video-embed">' +
                  U.renderPicture(video.thumb, video.title, '', 'lazy') +
                  '<a href="' + U.escapeHtml(video.url) + '" target="_blank" rel="noopener noreferrer" class="video-play-trigger">' +
                    '<span class="video-play-trigger__circle"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg></span>' +
                    '<span class="status-badge status-badge--reg">ZOBACZ WIDEO Z REGIONU NA YOUTUBE</span>' +
                  '</a>' +
                '</div>'
              : '') +
          '</section>' +
          '<section class="landing-card">' +
            '<span class="eyebrow-tag">ZAPROŚ ZNAJOMYCH</span>' +
            '<h2 class="landing-section-title">UDOSTĘPNIJ W SOCIAL MEDIA</h2>' +
            (S ? S.renderShareButtonsMarkup(ev) : '') +
          '</section>' +
        '</div>' +
        '<aside class="landing-sidebar">' +
          '<div class="landing-card">' +
            '<span class="eyebrow-tag">METRYCZKA</span>' +
            '<h2 class="landing-section-title">NAJWAŻNIEJSZE INFORMACJE</h2>' +
            '<div class="key-facts-list">' +
              '<div class="key-fact-row"><span class="key-fact-row__label">DATA WYDARZENIA</span><span class="key-fact-row__value tabular-nums">' + U.escapeHtml(gDate.fullBanner) + '</span></div>' +
              '<div class="key-fact-row"><span class="key-fact-row__label">GODZINA STARTU</span><span class="key-fact-row__value tabular-nums">' + U.escapeHtml(ev.time || 'WG HARMONOGRAMU') + '</span></div>' +
              '<div class="key-fact-row"><span class="key-fact-row__label">MIEJSCOWOŚĆ I OBIEKT</span><span class="key-fact-row__value">' + U.escapeHtml((ev.city || '') + ' · ' + (ev.venue || '')) + '</span></div>' +
              '<div class="key-fact-row"><span class="key-fact-row__label">WSTĘP / WPISOWE</span><span class="key-fact-row__value">' + U.escapeHtml(ev.price || 'SPRAWDŹ U ORGANIZATORA') + '</span></div>' +
              '<div class="key-fact-row"><span class="key-fact-row__label">ORGANIZATOR</span><span class="key-fact-row__value">' + U.escapeHtml(ev.organizer || 'ORGANIZATOR LOKALNY') + '</span></div>' +
              '<div class="key-fact-row"><span class="key-fact-row__label">DLA KOGO</span><span class="key-fact-row__value">' + U.escapeHtml(ev.audience || 'OTWARTE DLA PUBLICZNOŚCI') + '</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="landing-card">' +
            '<span class="eyebrow-tag">OFICJALNE ODNOŚNIKI</span>' +
            '<h2 class="landing-section-title">REJESTRACJA, BILETY I MAPA</h2>' +
            '<div class="action-links-stack">' +
              (ev.ticketUrl ? '<a href="' + U.escapeHtml(ev.ticketUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn--primary"><span>' + U.escapeHtml(ev.ticketLabel || 'ZAPISY / BILETY ONLINE') + '</span><span>→</span></a>' : '') +
              (ev.sourceUrl ? '<a href="' + U.escapeHtml(ev.sourceUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn--outline"><span>STRONA ORGANIZATORA (' + U.escapeHtml(ev.sourceName || 'ŹRÓDŁO') + ')</span><span>↗</span></a>' : '') +
              '<a href="' + U.escapeHtml(googleMapsUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn--outline"><span>NAWIGUJ W GOOGLE MAPS</span><span>↗</span></a>' +
              '<a href="' + U.escapeHtml(osmUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn--outline"><span>ZOBACZ NA MAPIE OPENSTREETMAP</span><span>↗</span></a>' +
            '</div>' +
          '</div>' +
        '</aside>' +
      '</div>' +
      '<section class="portal-section portal-section--alt">' +
        '<div class="container">' +
          '<div class="section-heading-wrap">' +
            '<div class="section-heading-group">' +
              '<span class="eyebrow-tag">ZOBACZ RÓWNIEŻ W REGIONIE</span>' +
              '<h2 class="section-title">PODOBNE WYDARZENIA</h2>' +
            '</div>' +
            '<a href="' + U.escapeHtml(U.getBasePrefix() + 'index.html#repertuar') + '" class="btn btn--outline">PEŁNY KALENDARZ (43)</a>' +
          '</div>' +
          '<div class="upcoming-poster-grid">' +
            similar.map(function (sim) { return U.renderPosterCard(sim); }).join('') +
          '</div>' +
        '</div>' +
      '</section>' +
      '<div class="mobile-event-dock" aria-label="Szybkie akcje mobilne">' +
        '<a href="' + U.escapeHtml(primaryTicketUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn--primary"><span>' + U.escapeHtml(primaryTicketLabel) + '</span></a>' +
        '<button type="button" class="btn btn--outline js-quick-share" data-share-id="' + U.escapeHtml(ev.id) + '" aria-label="Udostępnij wydarzenie">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>' +
        '</button>' +
      '</div>';
  }

  U.initGlobalChrome();
  var currentEv = resolveCurrentEvent();
  if (currentEv) {
    renderDynamicEventPage(currentEv);
    var saved = U.isEventSaved(currentEv.id);
    document.querySelectorAll('.js-save-btn[data-save-id="' + currentEv.id + '"]').forEach(function (btn) {
      btn.classList.toggle('is-saved', saved);
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    });
  }
})(window);
