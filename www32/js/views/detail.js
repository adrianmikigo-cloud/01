/** KOCIEWIE LIVE — karta wydarzenia: opis, galeria, mapa, organizator, źródło. */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { link, setDocumentMeta } from '../core/router.js';
import {
  eventBySlug,
  relatedEvents,
  getConfig,
  getSiteUrl,
  locationById,
  categoryById,
} from '../core/data.js';
import {
  formatDate,
  formatDateRange,
  formatTime,
  formatWeekdayDate,
  priceLabel,
  eventPhase,
  phaseLabel,
  eventDateSummary,
} from '../core/format.js';
import { eventCard, picture } from '../components/cards.js';
import { shareButtons, initShare } from '../components/share.js';
import { initGallery } from '../components/lightbox.js';
import { createEventMap } from '../components/map.js';
import { getFavorites, getWeekendPlan } from '../core/store.js';
import { downloadEventsICS, googleCalendarUrl } from '../core/calendar-export.js';
import { freshnessInfo } from '../core/freshness.js';
import { refreshReveals } from '../core/motion.js';
import { render as renderNotFound } from './notfound.js';

function warsawISO(date, time = '00:00') {
  const local = new Date(`${date}T${time}:00`);
  let offset = '+01:00';
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Warsaw',
      timeZoneName: 'longOffset',
    }).formatToParts(local);
    const zone = parts.find((part) => part.type === 'timeZoneName')?.value || 'GMT+01:00';
    offset = zone.replace('GMT', '') || '+01:00';
  } catch {
    /* starsze przeglądarki: zostaje CET */
  }
  return `${date}T${time}:00${offset}`;
}

function paragraphize(text) {
  return String(text || '')
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `<p>${esc(paragraph)}</p>`)
    .join('');
}

function fact(label, value) {
  if (!value) return '';
  return `<div class="detail-fact"><dt>${esc(label)}</dt><dd>${value}</dd></div>`;
}

function galleryMarkup(event) {
  const gallery = (event.gallery || []).filter((item) => item && item.jpg);
  const unique = [];
  const seen = new Set();
  gallery.forEach((item) => {
    if (!seen.has(item.jpg)) {
      seen.add(item.jpg);
      unique.push(item);
    }
  });
  const sourceImages = (event.sourceArticleImages || []).filter((url) => {
    try {
      const image = new URL(url);
      const allowedOrigins = event.sourceArticleImageOrigins || [new URL(event.sourceUrl).origin];
      return image.protocol === 'https:' && allowedOrigins.includes(image.origin);
    } catch { return false; }
  });
  sourceImages.forEach((url) => {
    if (!seen.has(url)) {
      seen.add(url);
      unique.push({ jpg: url, source: true });
    }
  });
  if (!unique.length) return '';
  return `<section aria-labelledby="galleryTitle">
    <h2 class="detail-section-title" id="galleryTitle">Galeria (${unique.length})</h2>
    <div class="detail-gallery">
      ${unique
        .map(
          (item, index) => `<button type="button"
            data-gallery-item
            data-gallery-group="${esc(event.slug)}"
            data-gallery-jpg="${esc(item.jpg)}"
            data-gallery-webp="${esc(item.webp || '')}"
            data-gallery-avif="${esc(item.avif || '')}"
            data-gallery-alt="${esc(`${event.title} — zdjęcie ${index + 1}`)}"
            data-gallery-caption="${esc(event.title)}"
            aria-label="Powiększ zdjęcie ${index + 1} z ${unique.length}">
            ${picture(item, `${event.title} — zdjęcie ${index + 1}`, { sizes: '20vw' })}
            <span class="detail-gallery__zoom">${icon('search')}</span>
          </button>`,
        )
        .join('')}
    </div>
    <p class="detail-note">Zdjęcia pochodzą z materiałów organizatora lub regionalnego archiwum portalu. Oryginalne źródło: ${esc(event.sourceName)}.${sourceImages.length ? ` <a href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer">Zobacz materiały źródłowe ↗</a>` : ''}</p>
  </section>`;
}

function mapSection(event, config) {
  if (event.lat == null || event.lng == null) {
    return `<section aria-labelledby="placeTitle">
      <h2 class="detail-section-title" id="placeTitle">Miejsce</h2>
      <p class="detail-description">${esc(event.venue || '')}${event.address ? `<br>${esc(event.address)}` : ''}<br><span class="muted">Brak potwierdzonych współrzędnych — nie umieszczamy znacznika na mapie.</span></p>
    </section>`;
  }
  return `<section aria-labelledby="placeTitle">
    <h2 class="detail-section-title" id="placeTitle">Miejsce i dojazd</h2>
    <div class="place-grid">
      <div class="detail-map" id="eventMap" role="application" aria-label="Mapa miejsca wydarzenia"></div>
      <div class="place-info">
        <dl class="detail-facts">
          ${fact('Miejsce', esc(event.venue || '—'))}
          ${fact('Adres', esc(event.address || `${event.city}, Polska`))}
          ${fact(
            'Współrzędne',
            `<span class="mono">${event.lat.toFixed(4)}, ${event.lng.toFixed(4)}</span><br><span class="detail-note">Precyzja: ${esc(event.coordinatePrecision || 'venue')}</span>`,
          )}
        </dl>
        <div class="place-actions">
          <a class="btn btn--outline btn--sm" href="https://www.openstreetmap.org/?mlat=${event.lat}&mlon=${event.lng}#map=16/${event.lat}/${event.lng}" target="_blank" rel="noopener noreferrer">${icon('map')} Otwórz w OpenStreetMap ${icon('external')}</a>
          <a class="btn btn--ghost btn--sm" href="https://www.google.com/maps/dir/?api=1&destination=${event.lat},${event.lng}" target="_blank" rel="noopener noreferrer">${icon('navigation')} Trasa w Google Maps ${icon('external')}</a>
        </div>
        <p class="detail-note">Mapa: Leaflet + OpenStreetMap (kafelki OSM). Centrum mapy ustawione na potwierdzone współrzędne: ${esc(config.name || 'Kociewie')}.</p>
      </div>
    </div>
  </section>`;
}

function asideMarkup(event, config) {
  const location = locationById(event.locationId);
  const isFav = getFavorites().includes(event.slug);
  const planned = getWeekendPlan().includes(event.slug);
  const freshness = freshnessInfo(event);
  const poster = event.image?.jpg?.includes('/posters/') ? event.image : null;
  const dateLine =
    event.endDate && event.endDate !== event.startDate
      ? formatDateRange(event.startDate, event.endDate)
      : formatWeekdayDate(event.startDate);
  const timeLine = event.startTime
    ? `${formatTime(event.startTime)}${event.endTime ? `–${formatTime(event.endTime)}` : ''}`
    : 'godzina niepodana — sprawdź u organizatora';

  return `<aside class="detail-aside" data-share-slug="${esc(event.slug)}">
    <div class="detail-card">
      <h2>${icon('calendar')} Kiedy i gdzie</h2>
      <dl class="detail-facts">
        ${fact('Data', esc(dateLine))}
        ${fact('Godzina', esc(timeLine))}
        ${fact('Miejscowość', `${esc(event.city)}${location ? ` · ${esc(location.region || 'Kociewie')}` : ''}`)}
        ${fact('Obiekt', esc(event.venue || '—'))}
        ${fact('Wstęp', esc(priceLabel(event)))}
      </dl>
      <div class="detail-cta">
        ${
          event.ticketUrl
            ? `<a class="btn btn--primary" href="${esc(event.ticketUrl)}" target="_blank" rel="noopener noreferrer">${icon('ticket')} Bilety u organizatora ${icon('external')}</a>`
            : `<p class="detail-note">${icon('ticket')} ${event.isFree ? 'Wstęp wolny — bilety nie są wymagane. Organizator nie podał linku do rezerwacji.' : 'Organizator nie podał linku do biletów. Sprawdź szczegóły w źródle poniżej.'}</p>`
        }
        <a class="btn btn--outline" href="${link('/kontakt', { temat: event.slug })}">${icon('mail')} Zgłoś poprawkę</a>
      </div>
      ${shareButtons(event)}
      <div class="detail-freshness detail-freshness--${freshness.state}" title="${esc(freshness.title)}">
        ${icon(freshness.state === 'stale' ? 'alert' : 'check')} <strong>${esc(freshness.label)}</strong>
        <span>Źródło: <a href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(event.sourceName)} ${icon('external')}</a></span>
      </div>
    </div>
    <div class="detail-card">
      <h3>${icon('info')} Informacje praktyczne</h3>
      <dl class="detail-facts">
        ${fact('Organizator', esc(event.organizer || 'nie podano'))}
        ${fact('Status', esc(phaseLabel(eventPhase(event))))}
        ${fact('Kategoria', esc(categoryById(event.category)?.label || event.category))}
        ${event.familyFriendly ? fact('Dla rodzin', 'tak — wydarzenie oznaczone jako rodzinne') : ''}
        ${event.price ? fact('Cena', esc(event.price)) : ''}
      </dl>
      <div class="detail-source">
        ${icon('database')}
        <span>Źródło:</span>
        <a href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(event.sourceName)} ${icon('external')}</a>
      </div>
      ${
        event.additionalSources?.length
          ? `<div class="detail-note">Źródła dodatkowe: ${event.additionalSources
              .map(
                (source) =>
                  `<a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.name)}</a>`,
              )
              .join(' · ')}</div>`
          : ''
      }
      <p class="detail-note">${esc(event.dataNotes || 'Rekord zweryfikowany w oficjalnym kalendarzu organizatora.')}</p>
    </div>
    <div class="detail-card">
      <h3>${icon('bookmark')} Twoja lista</h3>
      <button type="button" class="btn ${isFav ? 'btn--primary' : 'btn--outline'} btn--block" data-fav="${esc(event.slug)}" aria-pressed="${isFav}">
        ${icon('heart')} <span data-fav-label>${isFav ? 'W ulubionych' : 'Dodaj do ulubionych'}</span>
      </button>
      <button type="button" class="btn ${planned ? 'btn--primary' : 'btn--outline'} btn--block" data-plan="${esc(event.slug)}" aria-pressed="${planned}">${icon(planned ? 'calendar-x' : 'calendar-plus')} <span data-plan-label>${planned ? 'W planie weekendowym' : 'Dodaj do planu weekendowego'}</span></button>
      <div class="feature-actions">
        ${
          poster
            ? `<a class="btn btn--outline btn--sm" href="${esc(poster.jpg)}" download>${icon('download')} Pobierz plakat (JPG)</a>`
            : ''
        }
        <button class="btn btn--outline btn--sm" type="button" data-download-event-ics>${icon('download')} Pobierz .ics</button>
        <a class="btn btn--ghost btn--sm" href="${esc(googleCalendarUrl(event))}" target="_blank" rel="noopener noreferrer">${icon('calendar-plus')} Google Calendar</a>
      </div>
      <a class="btn btn--ghost btn--block" href="${link('/powiadomienia')}">${icon('bell')} Przypomnij mi o ulubionych</a>
      <p class="detail-note">Ulubione i plan zapisują się tylko w tej przeglądarce (localStorage).</p>
    </div>
  </aside>`;
}

export function render(root, ctx) {
  const slug = ctx.params?.slug || ctx.segments?.[1] || '';
  const event = eventBySlug(slug);

  if (!event) {
    return renderNotFound(root, ctx);
  }

  const config = getConfig();
  const related = relatedEvents(event, 3);
  const methods = { cleanup: [] };
  const staticUrl = `${getSiteUrl()}wydarzenia/${event.slug}.html`;

  root.innerHTML = `<div class="view view--detail">
    <section class="detail-hero">
      <div class="detail-hero__media">
        ${picture(event.image, `${event.title} — ${event.venue || event.city}`, { eager: true, sizes: '100vw' })}
      </div>
      <div class="container detail-hero__inner">
        <nav class="breadcrumbs breadcrumbs--light" aria-label="Ścieżka nawigacji">
          <a href="${link('/')}">Start</a> ${icon('chevron-right')}
          <a href="${link('/wydarzenia')}">Wydarzenia</a> ${icon('chevron-right')}
          <a href="${link(`/kategoria/${event.category}`)}">${esc(event.categoryMeta.label)}</a>
        </nav>
        <div class="detail-hero__badges">
          <span class="badge" style="--cat-color:${esc(event.categoryMeta.color)}">${icon(event.categoryMeta.icon)} ${esc(event.categoryMeta.label)}</span>
          <span class="badge badge--phase">${esc(phaseLabel(eventPhase(event)))}</span>
          ${event.featured ? `<span class="badge badge--featured">${icon('star')} Wyróżnione</span>` : ''}
          ${event.familyFriendly ? `<span class="badge">${icon('users')} Dla rodzin</span>` : ''}
          ${event.isFree ? `<span class="badge badge--free">${icon('ticket')} Wstęp wolny</span>` : ''}
        </div>
        <h1>${esc(event.title)}</h1>
        <div class="detail-hero__meta">
          <span>${icon('calendar')} ${esc(eventDateSummary(event))}</span>
          <span>${icon('map-pin')} ${esc(event.city)} · ${esc(event.venue)}</span>
          <span>${icon('ticket')} ${esc(priceLabel(event))}</span>
        </div>
      </div>
    </section>

    <div class="container detail-layout">
      <div class="detail-main">
        <section aria-labelledby="aboutTitle">
          <h2 class="detail-section-title" id="aboutTitle">O wydarzeniu</h2>
          <div class="detail-description">${paragraphize(event.description || event.shortDescription)}</div>
          <p class="detail-note util-mt">Opis redakcyjny na podstawie materiałów organizatora. Pełne informacje i ewentualne zmiany — w źródle: <a href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(event.sourceName)}</a>.</p>
        </section>

        ${event.sourceArticleText ? `<section aria-labelledby="sourceArticleTitle">
          <h2 class="detail-section-title" id="sourceArticleTitle">Więcej szczegółów ze źródła</h2>
          <div class="detail-description detail-description--source">${paragraphize(event.sourceArticleText)}</div>
          <p class="detail-note util-mt">Rozwinięty opis został sprawdzony redakcyjnie na podstawie <a href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer">materiału źródłowego</a>.</p>
        </section>` : ''}

        ${galleryMarkup(event)}

        ${mapSection(event, config)}

        <section aria-labelledby="organizerTitle">
          <h2 class="detail-section-title" id="organizerTitle">Organizator</h2>
          <div class="organizer-card">
            <span class="organizer-card__mark">${icon('building')}</span>
            <div>
              <h3>${esc(event.organizer || 'Nie podano organizatora')}</h3>
              <p class="muted">${esc(event.sourceName)} · dane zweryfikowane ${formatDate(event.verifiedAt)}</p>
              <a class="btn btn--ghost btn--sm" href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer">Strona wydarzenia ${icon('external')}</a>
            </div>
          </div>
        </section>

        ${
          related.length
            ? `<section aria-labelledby="similarTitle">
          <h2 class="detail-section-title" id="similarTitle">Podobne wydarzenia</h2>
          <div class="similar card-grid card-grid--3">${related.map((item) => eventCard(item, { variant: 'premium' })).join('')}</div>
        </section>`
            : ''
        }

        <section aria-labelledby="sourceTitle">
          <h2 class="detail-section-title" id="sourceTitle">Źródło i wiarygodność</h2>
          <div class="detail-source">
            ${icon('database')}
            <span>Ten wpis opieramy na:</span>
            <a href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(event.sourceName)} ${icon('external')}</a>
            <span>· kontrola: ${formatDate(event.verifiedAt)}</span>
          </div>
          <p class="detail-source-note">Treść i grafiki publikujemy na podstawie oryginalnej strony wydarzenia po weryfikacji redakcyjnej. Zawsze linkujemy do źródła. Jeśli dane się zmieniły, <a href="${link('/kontakt', { temat: `${event.title} · ${event.startDate} · ${event.city} · Źródło: ${event.sourceUrl}` })}">zgłoś poprawkę do tego wydarzenia</a>. Formularz przygotuje zgłoszenie do ręcznej moderacji.</p>
        </section>
      </div>

      ${asideMarkup(event, config)}
    </div>

    <div class="action-bar" data-action-bar data-share-slug="${esc(event.slug)}">
      <button type="button" class="btn ${getFavorites().includes(event.slug) ? 'btn--primary' : 'btn--outline'} btn--sm" data-fav="${esc(event.slug)}" aria-pressed="${getFavorites().includes(event.slug)}">${icon('heart')} Ulubione</button>
      ${
        event.ticketUrl
          ? `<a class="btn btn--primary btn--sm" href="${esc(event.ticketUrl)}" target="_blank" rel="noopener noreferrer">${icon('ticket')} Bilety</a>`
          : `<a class="btn btn--outline btn--sm" href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer">${icon('external')} Źródło</a>`
      }
      <button class="btn btn--ghost btn--sm" type="button" data-share="native">${icon('share')} Udostępnij</button>
    </div>
  </div>`;

  setDocumentMeta({
    title: `${event.title} — ${event.city} | ${config.name}`,
    description: event.shortDescription || event.description.slice(0, 158),
    canonical: staticUrl,
    image: `${getSiteUrl()}${event.image.jpg}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: event.title,
      description: event.shortDescription || event.description,
      startDate: warsawISO(event.startDate, event.startTime || '00:00'),
      endDate: warsawISO(event.endDate || event.startDate, event.endTime || event.startTime || '23:59'),
      eventStatus: event.status === 'cancelled' ? 'https://schema.org/EventCancelled' : 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      inLanguage: 'pl-PL',
      image: [`${getSiteUrl()}${event.image.jpg}`],
      url: staticUrl,
      isAccessibleForFree: event.isFree === true,
      location: {
        '@type': 'Place',
        name: event.venue,
        address: {
          '@type': 'PostalAddress',
          streetAddress: event.address || '',
          addressLocality: event.city,
          addressCountry: 'PL',
        },
       ...(event.lat != null && event.lng != null ? { geo: { '@type': 'GeoCoordinates', latitude: event.lat, longitude: event.lng } } : {}),
      },
      organizer: event.organizer ? { '@type': 'Organization', name: event.organizer } : undefined,
      offers: event.ticketUrl
        ? {
            '@type': 'Offer',
            url: event.ticketUrl,
            availability: 'https://schema.org/InStock',
            priceCurrency: 'PLN',
          }
        : undefined,
    },
  });

  methods.cleanup.push(initShare(root));
  methods.cleanup.push(initGallery(root));
  const exportButton = root.querySelector('[data-download-event-ics]');
  const exportEvent = () => downloadEventsICS([event], `${event.slug}.ics`);
  exportButton?.addEventListener('click', exportEvent);
  methods.cleanup.push(() => exportButton?.removeEventListener('click', exportEvent));

  const mapEl = root.querySelector('#eventMap');
  let mapApi = null;
  if (mapEl) {
    mapApi = createEventMap(mapEl, {
      events: [event],
      center: [event.lat, event.lng],
      zoom: 15,
      single: true,
    });
    methods.cleanup.push(() => mapApi?.destroy());
  }

  const onFavChange = () => {
    const active = getFavorites().includes(event.slug);
    root.querySelectorAll('[data-fav]').forEach((button) => {
      button.setAttribute('aria-pressed', String(active));
      button.classList.toggle('btn--primary', active);
      button.classList.toggle('btn--outline', !active);
      const label = button.querySelector('[data-fav-label]');
      if (label) label.textContent = active ? 'W ulubionych' : 'Dodaj do ulubionych';
    });
  };
  document.addEventListener('kl:favorites', onFavChange);
  methods.cleanup.push(() => document.removeEventListener('kl:favorites', onFavChange));

  refreshReveals(root);

  return () => methods.cleanup.forEach((cleanup) => cleanup?.());
}
