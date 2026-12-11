/** KOCIEWIE LIVE — pasek wyszukiwania (hero, podstrony, nagłówek). */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { categories, locations, allEvents } from '../core/data.js';

function searchSuggestions() {
  const values = new Map();
  allEvents().forEach((event) => {
    [event.title, event.organizer, event.venue, event.city].forEach((value) => {
      const label = String(value || '').trim();
      const key = label.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      if (label.length > 2 && !values.has(key)) values.set(key, label);
    });
  });
  return [...values.values()].slice(0, 48);
}

/**
 * @param {{value?: string, category?: string, location?: string, variant?: string, id?: string, label?: string}} [options]
 */
export function searchBar(options = {}) {
  const {
    value = '',
    category = '',
    location = '',
    variant = 'hero',
    id = 'searchMain',
    label = 'Szukaj wydarzeń w Kociewiu',
    showLocation = true,
  } = options;

  const categoryOptions = categories()
    .map(
      (cat) =>
        `<option value="${esc(cat.id)}" ${cat.id === category ? 'selected' : ''}>${esc(cat.label)}</option>`,
    )
    .join('');

  const locationOptions = locations()
    .map(
      (loc) =>
        `<option value="${esc(loc.id)}" ${loc.id === location ? 'selected' : ''}>${esc(loc.name)}</option>`,
    )
    .join('');

  return `<form class="searchbar searchbar--${esc(variant)}" role="search" data-search-form aria-label="${esc(label)}">
    <label class="searchbar__field" for="${esc(id)}">
      ${icon('search')}
      <span class="visually-hidden">${esc(label)}</span>
      <input id="${esc(id)}" type="search" name="q" value="${esc(value)}" placeholder="Koncert, warsztaty, jarmark, miejsce…" autocomplete="off" list="${esc(id)}-suggestions">
    </label>
    <span class="searchbar__divider" aria-hidden="true"></span>
    <label class="visually-hidden" for="${esc(id)}-cat">Kategoria</label>
    <select class="searchbar__select" id="${esc(id)}-cat" name="kategoria" aria-label="Kategoria wydarzenia">
      <option value="">Wszystkie kategorie</option>
      ${categoryOptions}
    </select>
    ${showLocation ? `<span class="searchbar__divider" aria-hidden="true"></span>
      <label class="visually-hidden" for="${esc(id)}-loc">Miejscowość</label>
      <select class="searchbar__select" id="${esc(id)}-loc" name="miejscowosc" aria-label="Miejscowość">
        <option value="">Całe Kociewie</option>
        ${locationOptions}
      </select>` : ''}
    <button class="btn btn--primary" type="submit">${icon('search')} Szukaj</button>
    <datalist id="${esc(id)}-suggestions">${searchSuggestions().map((item) => `<option value="${esc(item)}"></option>`).join('')}</datalist>
  </form>`;
}

/** Globalna obsługa formularzy wyszukiwania (działa po każdym renderze). */
export function initSearchForms(onSubmit) {
  document.addEventListener('submit', (event) => {
    const form = event.target instanceof Element ? event.target.closest('[data-search-form], [data-header-search]') : null;
    if (!form) return;
    event.preventDefault();
    const data = new FormData(form);
    const params = {};
    const q = String(data.get('q') || '').trim();
    const kategoria = String(data.get('kategoria') || '');
    const miejscowosc = String(data.get('miejscowosc') || '');
    if (q) params.q = q;
    if (kategoria) params.kategoria = kategoria;
    if (miejscowosc) params.miejscowosc = miejscowosc;
    onSubmit(params);
  });
}
