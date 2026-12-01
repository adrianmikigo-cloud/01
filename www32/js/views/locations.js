/** KOCIEWIE LIVE — katalog miejscowości i profil miejsca. */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { link, setDocumentMeta } from '../core/router.js';
import {
  locations,
  locationById,
  locationCounts,
  queryEvents,
  upcomingEvents,
  getSiteUrl,
} from '../core/data.js';
import { eventCard, locationTile, picture } from '../components/cards.js';
import { pageHead } from '../components/pagehead.js';
import { createEventMap } from '../components/map.js';
import { refreshReveals } from '../core/motion.js';
import { render as renderNotFound } from './notfound.js';

function searchField() {
  return `<label class="field locations-search">
    <span class="field__label">Szukaj miejscowości</span>
    <input class="input" type="search" data-location-search placeholder="np. Pelplin, Skarszewy, Zblewo…" autocomplete="off">
  </label>`;
}

export function renderIndex(root, ctx) {
  const counts = locationCounts();
  const sorted = [...locations()].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0));
  const page = document.createElement('div');
  page.className = 'view view--locations';
  root.replaceChildren(page);

  page.innerHTML = `
    ${pageHead({
      eyebrow: 'Region',
      title: 'Miejscowości Kociewia',
      lead: 'Od Starogardu Gdańskiego i Tczewa po mniejsze gminy. Wybierz miejsce, aby zobaczyć wydarzenia, zabytki i najbliższe terminy.',
      count: { value: locations().length, label: 'miejscowości' },
    })}
    <div class="container">
      ${searchField()}
      <div class="location-tiles" data-location-grid>
        ${sorted.map((location) => locationTile(location, counts[location.id] || 0)).join('')}
      </div>
      <p class="empty-state empty-state--sm" data-location-empty hidden>Brak miejscowości pasujących do frazy. Spróbuj wpisać inny fragment nazwy.</p>
    </div>`;

  const grid = page.querySelector('[data-location-grid]');
  const empty = page.querySelector('[data-location-empty]');
  const field = page.querySelector('[data-location-search]');
  field?.addEventListener('input', () => {
    const needle = field.value.trim().toLowerCase();
    let shown = 0;
    grid.querySelectorAll('.location-tile').forEach((tile) => {
      const match = tile.textContent.toLowerCase().includes(needle) || !needle;
      tile.hidden = !match;
      if (match) shown += 1;
    });
    if (empty) empty.hidden = shown > 0;
  });

  setDocumentMeta({
    title: 'Miejscowości Kociewia — wydarzenia i miejsca | KOCIEWIE LIVE',
    description: 'Starogard Gdański, Tczew, Pelplin, Gniew, Skarszewy, Zblewo i inne miejscowości Kociewia. Wydarzenia, zabytki i kalendarz regionalny.',
    canonical: `${getSiteUrl()}index.html#/miejscowosci`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Miejscowości Kociewia',
      url: `${getSiteUrl()}index.html#/miejscowosci`,
      inLanguage: 'pl-PL',
    },
  });
  refreshReveals(page);
  return undefined;
}

export function renderDetail(root, ctx) {
  const id = ctx.params?.id || ctx.segments?.[1] || '';
  const location = locationById(id);
  if (!location) return renderNotFound(root, ctx);

  const events = queryEvents({ miejscowosc: id }).items;
  const counts = locationCounts();
  const upcoming = upcomingEvents().filter((event) => event.locationId === id).slice(0, 6);
  const page = document.createElement('div');
  page.className = 'view view--location';
  root.replaceChildren(page);

  page.innerHTML = `
    <section class="location-hero">
      <div class="location-hero__media">${picture(location.image, `${location.name} — Kociewie`, { eager: true, sizes: '100vw' })}</div>
      <div class="container location-hero__inner">
        <nav class="breadcrumbs breadcrumbs--light" aria-label="Ścieżka nawigacji">
          <a href="${link('/')}">Start</a> ${icon('chevron-right')}
          <a href="${link('/miejscowosci')}">Miejscowości</a> ${icon('chevron-right')}
          <span aria-current="page">${esc(location.name)}</span>
        </nav>
        <span class="eyebrow">${esc(location.subregion || 'Kociewie')}</span>
        <h1>${esc(location.name)}</h1>
        <p class="location-hero__lead">${esc(location.description || '')}</p>
        <div class="location-hero__meta">
          <span>${icon('map-pin')} ${esc(location.county)}</span>
          <span>${icon('calendar')} ${counts[id] || 0} nadchodzących wydarzeń</span>
          <span>${icon('navigation')} ${location.distanceKmFromStarogard != null ? `${location.distanceKmFromStarogard} km od Starogardu` : 'Kociewie'}</span>
        </div>
      </div>
    </section>

    <div class="container location-layout">
      <div class="location-main">
        <section aria-labelledby="locEventsTitle">
          <div class="section-head section-head--compact">
            <div class="section-head__text">
              <span class="eyebrow">Kalendarz</span>
              <h2 id="locEventsTitle">Wydarzenia w ${esc(location.name)}</h2>
            </div>
            <div class="section-head__actions">
              <a class="btn btn--outline btn--sm" href="${link('/wydarzenia', { miejscowosc: id })}">Filtruj ${icon('filter')}</a>
            </div>
          </div>
          ${
            events.length
              ? `<div class="card-grid card-grid--2">${events.slice(0, 8).map((event, index) => eventCard(event, { eager: index < 2 })).join('')}</div>
                 ${events.length > 8 ? `<div class="results-more"><a class="btn btn--outline" href="${link('/wydarzenia', { miejscowosc: id })}">Wszystkie ${events.length} wydarzeń ${icon('arrow-right')}</a></div>` : ''}`
              : `<div class="empty-state empty-state--sm"><h3>Brak nadchodzących wydarzeń w tej miejscowości</h3><p>Miejsce jest w bazie, ale kalendarz jest pusty. Sprawdź archiwum lub wydarzenia w sąsiednich gminach.</p><a class="btn btn--primary" href="${link('/wydarzenia', { miejscowosc: id, data: 'archiwum' })}">Archiwum miejsca</a></div>`
          }
        </section>

        ${
          upcoming.length
            ? `<section aria-labelledby="locSoonTitle">
                <h2 class="detail-section-title" id="locSoonTitle">Najbliższe terminy</h2>
                <div class="card-list">${upcoming.map((event) => eventCard(event, { variant: 'minimal' })).join('')}</div>
              </section>`
            : ''
        }
      </div>

      <aside class="location-aside">
        <div class="detail-card">
          <h2>${icon('info')} O miejscu</h2>
          <dl class="detail-facts">
            <div class="detail-fact"><dt>Gmina</dt><dd>${esc(location.municipality || '—')}</dd></div>
            <div class="detail-fact"><dt>Powiat</dt><dd>${esc(location.county || '—')}</dd></div>
            <div class="detail-fact"><dt>Współrzędne</dt><dd class="mono">${location.lat?.toFixed(4)}, ${location.lng?.toFixed(4)}</dd></div>
          </dl>
          <h3>${icon('landmark')} Warto zobaczyć</h3>
          <p class="muted">${esc(location.landmarks || 'Opis zabytków pojawi się po weryfikacji źródeł gminnych.')}</p>
          <div class="detail-cta">
            <a class="btn btn--outline btn--sm" href="https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lng}#map=13/${location.lat}/${location.lng}" target="_blank" rel="noopener noreferrer">${icon('map')} Mapa miejscowości ${icon('external')}</a>
            <a class="btn btn--ghost btn--sm" href="${link('/kontakt', { temat: `miejsce-${id}` })}">${icon('mail')} Zgłoś poprawkę</a>
          </div>
        </div>
        <div class="detail-map detail-map--location" id="locationMap" role="application" aria-label="Mapa miejscowości ${esc(location.name)}"></div>
        <div class="detail-card">
          <h3>${icon('map-pin')} Inne miejscowości</h3>
          ${[...locations()]
            .filter((item) => item.id !== id)
            .sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0))
            .slice(0, 6)
            .map((item) => `<a class="mini-loc" href="${link(`/miejscowosc/${item.id}`)}"><span>${esc(item.name)}</span><b>${counts[item.id] || 0}</b></a>`)
            .join('')}
        </div>
      </aside>
    </div>`;

  const mapEl = page.querySelector('#locationMap');
  const mapApi = mapEl
    ? createEventMap(mapEl, {
        events: events.slice(0, 20),
        center: [location.lat, location.lng],
        zoom: 12,
      })
    : null;

  setDocumentMeta({
    title: `${location.name} — wydarzenia i miejsca | KOCIEWIE LIVE`,
    description: `${location.description || ''} Nadchodzące wydarzenia w ${location.name}: ${counts[id] || 0}. Kalendarz, mapa i linki do źródeł.`.slice(0, 300),
    canonical: `${getSiteUrl()}index.html#/miejscowosc/${id}`,
    image: `${getSiteUrl()}${location.image?.jpg || ''}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Place',
      name: location.name,
      description: location.description,
      address: { '@type': 'PostalAddress', addressLocality: location.name, addressRegion: 'Pomorskie', addressCountry: 'PL' },
      geo: { '@type': 'GeoCoordinates', latitude: location.lat, longitude: location.lng },
      url: `${getSiteUrl()}index.html#/miejscowosc/${id}`,
    },
  });
  refreshReveals(page);

  return () => mapApi?.destroy();
}
