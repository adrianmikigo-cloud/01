/**
 * KOCIEWIE LIVE — mapa wydarzeń (Leaflet 1.9.4 + OpenStreetMap, lokalny vendor).
 * Używamy wyłącznie współrzędnych zapisanych w bazie (verifiedAt). Wydarzenia
 * z tego samego obiektu są grupowane w jeden znacznik, aby nie tworzyć
 * sztucznych przesunięć. Kolor znacznika odpowiada kategorii.
 */

import { icon } from '../core/icons.js';
import { esc, href } from '../core/dom.js';
import { formatDate, formatTime, dayNumber, monthShort, formatDateRange } from '../core/format.js';

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> · KOCIEWIE LIVE';

function hasCoords(event) {
  return typeof event.lat === 'number' && typeof event.lng === 'number' && Number.isFinite(event.lat) && Number.isFinite(event.lng);
}

function groupByPlace(events) {
  const groups = new Map();
  events.filter(hasCoords).forEach((event) => {
    const key = `${event.lat.toFixed(5)},${event.lng.toFixed(5)}`;
    if (!groups.has(key)) groups.set(key, { lat: event.lat, lng: event.lng, events: [] });
    groups.get(key).events.push(event);
  });
  return [...groups.values()];
}

function popupMarkup(group) {
  const items = group.events.slice(0, 4);
  const more = group.events.length - items.length;
  return `<div class="map-popup">
    <span class="map-popup__cat"><i style="--dot:${esc(group.events[0].categoryMeta.color)}"></i>${esc(group.events[0].categoryMeta.label)}${group.events.length > 1 ? ` · ${group.events.length} wydarzenia` : ''}</span>
    ${items
      .map(
        (event) => `<div class="map-popup__item">
          <h3><a href="${href(`/wydarzenie/${event.slug}`)}">${esc(event.title)}</a></h3>
          <div class="map-popup__meta">
            <span>${esc(event.endDate && event.endDate !== event.startDate ? formatDateRange(event.startDate, event.endDate) : formatDate(event.startDate))}${event.startTime ? `, ${formatTime(event.startTime)}` : ''}</span>
            <span>${esc(event.venue || event.city)}</span>
          </div>
          <a class="map-popup__link" href="${href(`/wydarzenie/${event.slug}`)}">Szczegóły i źródło ${icon('arrow-right')}</a>
        </div>`,
      )
      .join('')}
    ${more > 0 ? `<a class="map-popup__link" href="${href(`/wydarzenia?miejscowosc=${encodeURIComponent(group.events[0].locationId)}`)}">+${more} więcej w tej okolicy ${icon('arrow-right')}</a>` : ''}
  </div>`;
}

/**
 * Tworzy mapę i zwraca API do aktualizacji znaczników.
 * @param {HTMLElement} container
 * @param {{events: object[], center?: [number, number], zoom?: number, height?: string}} options
 */
export function createEventMap(container, { events = [], center = [53.94, 18.6], zoom = 9 } = {}) {
  if (!container) return null;
  if (typeof window.L === 'undefined') {
    container.innerHTML = `<div class="map-fallback">
      ${icon('map')}
      <p>Nie udało się wczytać biblioteki mapy. Lista wydarzeń obok zawiera wszystkie lokalizacje i linki.</p>
    </div>`;
    return null;
  }

  const map = window.L.map(container, {
    center,
    zoom,
    scrollWheelZoom: false,
    zoomControl: true,
    attributionControl: true,
    preferCanvas: false,
    worldCopyJump: true,
  });

  window.L.tileLayer(TILE_URL, {
    maxZoom: 18,
    minZoom: 7,
    attribution: ATTRIBUTION,
    crossOrigin: true,
  }).addTo(map);

  const layer = window.L.layerGroup().addTo(map);
  const markers = new Map();

  function render(list) {
    layer.clearLayers();
    markers.clear();
    const groups = groupByPlace(list);
    const bounds = [];
    groups.forEach((group) => {
      const first = group.events[0];
      const color = first.categoryMeta.color;
      const count = group.events.length;
      const html = `<div class="ev-marker ${count > 1 ? 'ev-marker--featured' : ''}" style="--dot:${esc(color)}">${
        count > 1 ? `<span>${count}</span>` : icon(first.categoryMeta.icon)
      }</div>`;
      const marker = window.L.marker([group.lat, group.lng], {
        icon: window.L.divIcon({ className: 'ev-marker-wrap', html, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28] }),
        title: `${first.city}: ${count} ${count === 1 ? 'wydarzenie' : 'wydarzenia'}`,
        alt: `Wydarzenia w ${first.city}`,
        keyboard: true,
      });
      marker.bindPopup(popupMarkup(group), { maxWidth: 300, minWidth: 240, closeButton: true });
      marker.addTo(layer);
      group.events.forEach((event) => markers.set(event.slug, marker));
      bounds.push([group.lat, group.lng]);
    });

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 12);
    } else {
      map.setView(center, zoom);
    }
  }

  render(events);

  return {
    map,
    update(nextEvents) {
      render(nextEvents);
    },
    focus(slug, { open = true } = {}) {
      const marker = markers.get(slug);
      if (!marker) return false;
      map.panTo(marker.getLatLng(), { animate: true });
      if (open) marker.openPopup();
      return true;
    },
    invalidate() {
      map.invalidateSize();
    },
    destroy() {
      map.remove();
    },
  };
}

/** Miniaturowa mapa na stronie głównej. */
export function mapTeaserMarkup(events, { id = 'homeMap', title = 'Mapa wydarzeń' } = {}) {
  const count = events.filter(hasCoords).length;
  return `<div class="map-teaser">
    <div class="map-canvas" id="${esc(id)}" role="application" aria-label="Interaktywna mapa wydarzeń w Kociewiu"></div>
    <div class="map-teaser__overlay">
      <div>
        <strong>${esc(title)}</strong>
        <p>${count} ${count === 1 ? 'miejsce na mapie' : 'miejsc na mapie'} · kolor znacznika = kategoria</p>
      </div>
      <a class="btn btn--primary btn--sm" href="${href('/mapa')}">Otwórz mapę ${icon('arrow-right')}</a>
    </div>
  </div>`;
}
