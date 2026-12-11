/** KOCIEWIE LIVE — panel filtrów i pasek aktywnych filtrów. */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { categories, locations, filterSummary } from '../core/data.js';

const DATE_PRESETS = [
  { id: '', label: 'Wszystkie' },
  { id: 'today', label: 'Dziś' },
  { id: 'tomorrow', label: 'Jutro' },
  { id: 'weekend', label: 'Weekend' },
  { id: 'week', label: '7 dni' },
  { id: 'month', label: 'Ten miesiąc' },
  { id: 'custom', label: 'Zakres dat' },
  { id: 'archiwum', label: 'Archiwum' },
];

/**
 * @param {object} params aktualne parametry widoku
 * @param {{mobile?: boolean}} [options]
 */
export function filtersPanel(params = {}, { mobile = false } = {}) {
  const idPrefix = mobile ? 'mob' : 'desk';
  const catOptions = categories()
    .map((cat) => `<option value="${esc(cat.id)}" ${params.kategoria === cat.id ? 'selected' : ''}>${esc(cat.label)} (${cat.group})</option>`)
    .join('');
  const locOptions = locations()
    .map((loc) => `<option value="${esc(loc.id)}" ${params.miejscowosc === loc.id ? 'selected' : ''}>${esc(loc.name)}</option>`)
    .join('');

  return `<div class="filters" data-filters-panel>
    <div class="filters__head">
      <span class="filters__title">${icon('sliders')} Filtry wydarzeń</span>
      <button type="button" class="btn btn--ghost btn--sm" data-reset-filters>${icon('refresh')} Wyczyść</button>
    </div>

    <div class="filter-group">
      <label class="filter-group__label" for="${idPrefix}-q">Szukana fraza</label>
      <input class="input" id="${idPrefix}-q" type="search" data-filter="q" value="${esc(params.q || '')}" placeholder="np. jarmark, koncert, Pelplin" autocomplete="off">
    </div>

    <div class="filter-group">
      <span class="filter-group__label">Kiedy</span>
      <div class="filter-chips" role="group" aria-label="Zakres dat">
        ${DATE_PRESETS.map(
          (preset) =>
            `<button type="button" class="chip ${(params.data || '') === preset.id ? 'is-active' : ''}" data-date-preset="${preset.id}" aria-pressed="${(params.data || '') === preset.id}">${preset.label}</button>`,
        ).join('')}
      </div>
      <div class="form-grid form-grid--2" data-custom-range ${params.data === 'custom' ? '' : 'hidden'}>
        <label class="field">
          <span class="filter-group__label">Od</span>
          <input class="input" type="date" data-filter="od" value="${esc(params.od || '')}" aria-label="Data od">
        </label>
        <label class="field">
          <span class="filter-group__label">Do</span>
          <input class="input" type="date" data-filter="do" value="${esc(params.do || '')}" aria-label="Data do">
        </label>
      </div>
    </div>

    <div class="filter-group">
      <label class="filter-group__label" for="${idPrefix}-kat">Kategoria</label>
      <select class="select" id="${idPrefix}-kat" data-filter="kategoria">
        <option value="">Wszystkie kategorie</option>
        ${catOptions}
      </select>
    </div>

    <div class="filter-group">
      <label class="filter-group__label" for="${idPrefix}-loc">Miejscowość</label>
      <select class="select" id="${idPrefix}-loc" data-filter="miejscowosc">
        <option value="">Całe Kociewie</option>
        ${locOptions}
      </select>
    </div>

    <div class="filter-group">
      <span class="filter-group__label">Cena</span>
      <div class="filter-chips" role="group" aria-label="Cena">
        <button type="button" class="chip ${params.cena === 'free' ? 'is-active' : ''}" data-price="free" aria-pressed="${params.cena === 'free'}">Bezpłatne</button>
        <button type="button" class="chip ${params.cena === 'paid' ? 'is-active' : ''}" data-price="paid" aria-pressed="${params.cena === 'paid'}">Płatne</button>
      </div>
    </div>

    <div class="filter-group">
      <span class="filter-group__label">Dodatkowe</span>
      <label class="checkbox"><input type="checkbox" data-filter="rodzinne" ${params.rodzinne === '1' ? 'checked' : ''}> Wydarzenia rodzinne</label>
      <label class="checkbox"><input type="checkbox" data-filter="ulubione" ${params.ulubione === '1' ? 'checked' : ''}> Tylko moje ulubione</label>
      <label class="checkbox"><input type="checkbox" data-filter="aktualne" ${params.aktualne === '1' ? 'checked' : ''}> Sprawdzone w ciągu 30 dni</label>
    </div>

    ${mobile ? `<div class="filters__actions">
      <button type="button" class="btn btn--primary btn--block" data-close-filters>Pokaż wyniki</button>
      <button type="button" class="btn btn--ghost btn--block" data-reset-filters>Wyczyść filtry</button>
    </div>` : ''}
  </div>`;
}

/** Pasek z aktywnymi filtrami (każdy można usunąć pojedynczo). */
export function activeFiltersBar(params) {
  const chips = [];
  if (params.q) chips.push(`<span class="active-filters__pill">Fraza: ${esc(params.q)}<button type="button" data-remove-filter="q" aria-label="Usuń filtr frazy">${icon('close')}</button></span>`);
  if (params.kategoria) chips.push(`<span class="active-filters__pill">Kategoria: ${esc(categories().find((c) => c.id === params.kategoria)?.label || params.kategoria)}<button type="button" data-remove-filter="kategoria" aria-label="Usuń filtr kategorii">${icon('close')}</button></span>`);
  if (params.miejscowosc) chips.push(`<span class="active-filters__pill">Miejsce: ${esc(locations().find((l) => l.id === params.miejscowosc)?.name || params.miejscowosc)}<button type="button" data-remove-filter="miejscowosc" aria-label="Usuń filtr miejscowości">${icon('close')}</button></span>`);
  if (params.data) {
    const labels = { today: 'Dziś', tomorrow: 'Jutro', weekend: 'Weekend', week: '7 dni', month: 'Ten miesiąc', custom: 'Zakres dat', archiwum: 'Archiwum' };
    chips.push(`<span class="active-filters__pill">Kiedy: ${esc(labels[params.data] || params.data)}<button type="button" data-remove-filter="data" aria-label="Usuń filtr daty">${icon('close')}</button></span>`);
  }
  if (params.cena) chips.push(`<span class="active-filters__pill">Cena: ${params.cena === 'free' ? 'bezpłatne' : 'płatne'}<button type="button" data-remove-filter="cena" aria-label="Usuń filtr ceny">${icon('close')}</button></span>`);
  if (params.rodzinne === '1') chips.push(`<span class="active-filters__pill">Rodzinne<button type="button" data-remove-filter="rodzinne" aria-label="Usuń filtr rodzinny">${icon('close')}</button></span>`);
  if (params.ulubione === '1') chips.push(`<span class="active-filters__pill">Ulubione<button type="button" data-remove-filter="ulubione" aria-label="Usuń filtr ulubionych">${icon('close')}</button></span>`);
  if (params.aktualne === '1') chips.push(`<span class="active-filters__pill">Sprawdzone ≤30 dni<button type="button" data-remove-filter="aktualne" aria-label="Usuń filtr świeżości weryfikacji">${icon('close')}</button></span>`);
  if (params.od || params.do) chips.push(`<span class="active-filters__pill">${esc(params.od || '…')} – ${esc(params.do || '…')}<button type="button" data-remove-filter="od" aria-label="Usuń zakres dat">${icon('close')}</button></span>`);
  return chips.length ? `<div class="active-filters">${chips.join('')}</div>` : '';
}

export function summaryText(params) {
  const parts = filterSummary(params);
  return parts.length ? parts.join(' · ') : 'Wszystkie wydarzenia';
}

export { DATE_PRESETS };
