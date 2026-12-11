/** KOCIEWIE LIVE — pełnoekranowa mapa wydarzeń z listą i filtrami. */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { link, setDocumentMeta, updateParams } from '../core/router.js';
import { allEvents, categories, locations, categoryCounts, getSiteUrl } from '../core/data.js';
import { eventRow } from '../components/cards.js';
import { createEventMap } from '../components/map.js';
import { refreshReveals } from '../core/motion.js';
import { pageHead } from '../components/pagehead.js';

const hasCoords = (event) => Number.isFinite(event.lat) && Number.isFinite(event.lng);
const fold = (value = '') => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').toLowerCase();

function sanitize(params) {
  return {
    kategoria: categories().some((c) => c.id === params.kategoria) ? params.kategoria : '',
    miejscowosc: locations().some((l) => l.id === params.miejscowosc) ? params.miejscowosc : '',
    q: (params.q || '').trim(),
  };
}

function matches(event, params) {
  if (!hasCoords(event)) return false;
  if (event.phase === 'past') return false;
  if (params.kategoria && !(event.categories || []).some((c) => c.id === params.kategoria)) return false;
  if (params.miejscowosc && event.locationId !== params.miejscowosc) return false;
  if (params.q) {
    const needle = fold(params.q);
    const haystack = event.searchText || fold(`${event.title} ${event.city} ${event.venue} ${event.organizer} ${event.sourceName} ${event.shortDescription}`);
    if (!haystack.includes(needle)) return false;
  }
  return true;
}

function filtered(params) {
  return allEvents().filter((event) => matches(event, params));
}

export function render(root, ctx) {
  const routeParams = ctx.params instanceof URLSearchParams ? Object.fromEntries(ctx.params.entries()) : (ctx.params || {});
  let params = sanitize(routeParams);
  let visible = filtered(params);

  const page = document.createElement('div');
  page.className = 'view view--map';
  root.replaceChildren(page);

  page.innerHTML = `
    ${pageHead({
      eyebrow: 'Kociewie na mapie',
      title: 'Mapa wydarzeń',
      lead: 'Kolor znacznika odpowiada kategorii. Kliknij znacznik lub pozycję listy, aby zobaczyć szczegóły. Pokazujemy wyłącznie miejsca z potwierdzonymi współrzędnymi.',
      count: { value: visible.length, label: 'miejsc na mapie' },
    })}
    <div class="container">
    <div class="map-filters">
      <label class="field">
        <span class="field__label">Szukaj</span>
        <input class="input" type="search" data-map-filter="q" value="${esc(params.q)}" placeholder="np. jarmark, koncert, Gniew" autocomplete="off">
      </label>
      <label class="field">
        <span class="field__label">Kategoria</span>
        <select class="select" data-map-filter="kategoria">
          <option value="">Wszystkie kategorie</option>
          ${categories()
            .map((category) => `<option value="${esc(category.id)}" ${params.kategoria === category.id ? 'selected' : ''}>${esc(category.label)}</option>`)
            .join('')}
        </select>
      </label>
      <label class="field">
        <span class="field__label">Miejscowość</span>
        <select class="select" data-map-filter="miejscowosc">
          <option value="">Całe Kociewie</option>
          ${locations()
            .map((location) => `<option value="${esc(location.id)}" ${params.miejscowosc === location.id ? 'selected' : ''}>${esc(location.name)}</option>`)
            .join('')}
        </select>
      </label>
      <button class="btn btn--ghost btn--sm" type="button" data-map-reset>${icon('refresh')} Wyczyść</button>
    </div>

    <div class="map-mode" role="group" aria-label="Tryb widoku mapy">
      <span class="map-mode__label">Widok:</span>
      <button type="button" class="chip is-active" data-map-mode="both" aria-pressed="true">Mapa + lista</button>
      <button type="button" class="chip" data-map-mode="map" aria-pressed="false">${icon('map')} Tylko mapa</button>
      <button type="button" class="chip" data-map-mode="list" aria-pressed="false">${icon('list')} Tylko lista</button>
    </div>

    <div class="map-page">
      <div class="map-page__canvas" id="eventsMap" role="region" aria-label="Mapa wydarzeń w Kociewiu — interaktywne znaczniki; lista wyników znajduje się obok"></div>
      <aside class="map-page__list" aria-label="Lista wydarzeń na mapie">
        <div class="map-page__list-head">
          <h2>Wyniki <span data-map-count-inline aria-live="polite" aria-atomic="true">${visible.length}</span></h2>
          <a class="btn btn--ghost btn--sm" href="${link('/wydarzenia')}">Widok listy ${icon('arrow-right')}</a>
        </div>
        <div class="map-page__items" data-map-items>
          ${
            visible.length
              ? visible.slice(0, 40).map((event) => eventRow(event)).join('')
              : `<div class="empty-state empty-state--sm"><h3>Brak miejsc dla tych filtrów</h3><p>Wyczyść filtry lub zmień miejscowość.</p></div>`
          }
        </div>
        ${visible.length > 40 ? `<p class="muted map-page__more">Na mapie: ${visible.length} miejsc. Lista pokazuje pierwsze 40; zawęź filtry, aby zobaczyć mniej.</p>` : ''}
      </aside>
    </div>

    <div class="map-legend">
      ${categories()
        .filter((category) => (categoryCounts()[category.id] || 0) > 0)
        .map(
          (category) => `<a class="map-legend__item" href="${link('/wydarzenia', { kategoria: category.id })}">
            <i style="--dot:${esc(category.color)}"></i>${esc(category.label)}
          </a>`,
        )
        .join('')}
      <span class="map-legend__note">${icon('info')} Kafelki: OpenStreetMap. Dane o miejscach: baza portalu, pole <code>coordinatePrecision</code>.</span>
    </div>
  </div>`;

  const mapApi = createEventMap(page.querySelector('#eventsMap'), {
    events: visible,
    center: [53.94, 18.6],
    zoom: 9,
  });

  const list = page.querySelector('[data-map-items]');
  const count = page.querySelector('[data-map-count]');
  const inlineCount = page.querySelector('[data-map-count-inline]');

  const paint = () => {
    visible = filtered(params);
    mapApi?.update(visible);
    if (list) {
      list.innerHTML = visible.length
        ? visible.slice(0, 40).map((event) => eventRow(event)).join('')
        : `<div class="empty-state empty-state--sm"><h3>Brak miejsc dla tych filtrów</h3><p>Wyczyść filtry lub zmień miejscowość.</p></div>`;
    }
    if (count) count.textContent = visible.length;
    if (inlineCount) inlineCount.textContent = visible.length;
    const more = page.querySelector('.map-page__more');
    if (more) more.hidden = visible.length <= 40;
    updateParams({ kategoria: params.kategoria, miejscowosc: params.miejscowosc, q: params.q });
    refreshReveals(page);
  };

  let debounce = null;
  page.addEventListener('input', (event) => {
    const field = event.target.closest('[data-map-filter="q"]');
    if (!field) return;
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      params = { ...params, q: field.value.trim() };
      paint();
    }, 260);
  });

  page.addEventListener('change', (event) => {
    const field = event.target.closest('[data-map-filter]');
    if (!field || field.type === 'search') return;
    params = sanitize({ ...params, [field.dataset.mapFilter]: field.value });
    paint();
  });

  page.addEventListener('click', (event) => {
    const reset = event.target.closest('[data-map-reset]');
    if (reset) {
      params = { kategoria: '', miejscowosc: '', q: '' };
      page.querySelectorAll('[data-map-filter]').forEach((field) => {
        field.value = '';
      });
      paint();
      return;
    }

    const modeButton = event.target.closest('[data-map-mode]');
    if (modeButton) {
      const mode = modeButton.dataset.mapMode;
      const layout = page.querySelector('.map-page');
      layout?.classList.toggle('is-map-only', mode === 'map');
      layout?.classList.toggle('is-list-only', mode === 'list');
      page.querySelectorAll('[data-map-mode]').forEach((button) => {
        const active = button.dataset.mapMode === mode;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      if (mode !== 'list') setTimeout(() => mapApi?.invalidate(), 60);
      return;
    }

    const linkEl = event.target.closest('[data-event-row]');
    if (linkEl && mapApi) {
      const slug = linkEl.dataset.eventRow;
      const focused = mapApi.focus(slug);
      if (focused) {
        // Na wąskich ekranach mapa jest nad listą — przewiń do niej.
        if (window.matchMedia('(max-width: 900px)').matches) {
          page.querySelector('#eventsMap')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
  });

  setDocumentMeta({
    title: 'Mapa wydarzeń w Kociewiu | KOCIEWIE LIVE',
    description: 'Interaktywna mapa wydarzeń w Kociewiu: koncerty, jarmarki, teatr, sport. Kolor znacznika oznacza kategorię, kliknięcie prowadzi do karty wydarzenia.',
    canonical: `${getSiteUrl()}index.html#/mapa`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Mapa wydarzeń w Kociewiu',
      url: `${getSiteUrl()}index.html#/mapa`,
      inLanguage: 'pl-PL',
    },
  });

  refreshReveals(page);

  return () => {
    clearTimeout(debounce);
    mapApi?.destroy();
  };
}
