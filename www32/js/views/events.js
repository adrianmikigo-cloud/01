/**
 * KOCIEWIE LIVE — lista wydarzeń z filtrami, sortowaniem i widokiem siatki/listy.
 * Filtry są zapisane w adresie (hash), więc wynik można udostępnić lub dodać do zakładek.
 */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { link, setDocumentMeta, updateParams, navigate, buildHash } from '../core/router.js';
import {
  queryEvents,
  locations,
  categoryById,
  getStats,
  getSiteUrl,
  hasActiveFilters,
  isDateRangeValid,
} from '../core/data.js';
import { formatDate, countEvents } from '../core/format.js';
import { eventCard, eventRow } from '../components/cards.js';
import { downloadEventsICS } from '../core/calendar-export.js';
import { toast } from '../components/toast.js';
import { filtersPanel, activeFiltersBar, summaryText, DATE_PRESETS } from '../components/filters.js';
import { searchBar } from '../components/searchbar.js';
import { pageHead } from '../components/pagehead.js';
import { refreshReveals } from '../core/motion.js';
import { getSavedSearches, saveSearchPreset, removeSearchPreset } from '../core/saved-searches.js';

const PAGE_SIZE = 18;
const SORTS = [
  { id: 'najblizsze', label: 'Najbliższe' },
  { id: 'dodane', label: 'Najnowsze' },
  { id: 'polecane', label: 'Polecane' },
  { id: 'alfabetycznie', label: 'A–Z' },
  { id: 'zweryfikowane', label: 'Ostatnio sprawdzone' },
];

const VALID_KEYS = ['q', 'kategoria', 'miejscowosc', 'data', 'od', 'do', 'cena', 'rodzinne', 'ulubione', 'aktualne', 'sort', 'widok'];

function sanitize(params) {
  const clean = {};
  VALID_KEYS.forEach((key) => {
    const value = params[key];
    if (value !== undefined && value !== null && `${value}`.trim() !== '') clean[key] = `${value}`.trim();
  });
  if (clean.kategoria && !categoryById(clean.kategoria)) delete clean.kategoria;
  if (clean.miejscowosc && !locations().some((location) => location.id === clean.miejscowosc)) delete clean.miejscowosc;
  if (clean.sort && !SORTS.some((sort) => sort.id === clean.sort)) delete clean.sort;
  if (clean.cena && !['free', 'paid'].includes(clean.cena)) delete clean.cena;
  if (clean.rodzinne && clean.rodzinne !== '1') delete clean.rodzinne;
  if (clean.ulubione && clean.ulubione !== '1') delete clean.ulubione;
  if (clean.aktualne && clean.aktualne !== '1') delete clean.aktualne;
  if (clean.widok && !['siatka', 'lista', 'czas'].includes(clean.widok)) delete clean.widok;
  if (clean.data && !DATE_PRESETS.some((preset) => preset.id === clean.data)) delete clean.data;
  if (clean.data !== 'custom') {
    delete clean.od;
    delete clean.do;
  }
  if (clean.data === 'custom' && !isDateRangeValid(clean.od, clean.do)) {
    delete clean.od;
    delete clean.do;
  }
  return clean;
}

function distanceKm(origin, event) {
  if (!Number.isFinite(event.lat) || !Number.isFinite(event.lng)) return null;
  const radians = (value) => value * Math.PI / 180;
  const latDelta = radians(event.lat - origin.lat);
  const lngDelta = radians(event.lng - origin.lng);
  const rawA = Math.sin(latDelta / 2) ** 2 + Math.cos(radians(origin.lat)) * Math.cos(radians(event.lat)) * Math.sin(lngDelta / 2) ** 2;
  const a = Math.min(1, Math.max(0, rawA));
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function timelineMarkup(items, shown) {
  const chronological = [...items].sort((a, b) => `${a.startDate}T${a.startTime || '00:00'}`.localeCompare(`${b.startDate}T${b.startTime || '00:00'}`));
  const visible = chronological.slice(0, shown);
  const groups = new Map();
  visible.forEach((event) => {
    const day = event.startDate || 'unknown';
    if (!groups.has(day)) groups.set(day, []);
    groups.get(day).push(event);
  });
  return `<div class="events-timeline" aria-label="Wydarzenia uporządkowane według dnia">
    ${[...groups.entries()].map(([day, events]) => `<section class="events-timeline__day" aria-labelledby="timeline-${day}">
      <header class="events-timeline__date" id="timeline-${day}"><span>${day === 'unknown' ? 'Termin niepodany' : esc(formatDate(day, 'long'))}</span><b>${events.length}</b></header>
      <div class="events-timeline__items">${events.map((event) => eventRow(event, { distance: event.distanceFromUserKm ?? null })).join('')}</div>
    </section>`).join('')}
  </div>`;
}

function resultsMarkup(items, params, shown, nearbyActive = false) {
  if (!items.length) {
    return `<div class="empty-state">
      <span class="empty-state__icon">${icon('search')}</span>
      <h3>Brak wydarzeń dla tych filtrów</h3>
      <p>Spróbuj usunąć jeden z warunków lub poszerzyć zakres dat. Baza zawiera tylko wydarzenia potwierdzone w źródłach — nie dopełniamy kalendarza fikcyjnymi wpisami.</p>
      <div class="empty-state__actions">
        <a class="btn btn--primary" href="${link('/wydarzenia')}">Wyczyść filtry</a>
        <a class="btn btn--outline" href="${link('/kalendarz')}">Przeglądaj kalendarz</a>
        ${params.kategoria ? `<a class="btn btn--ghost" href="${link('/wydarzenia')}">Wszystkie kategorie</a>` : ''}
      </div>
    </div>`;
  }

  const visible = items.slice(0, shown);
  const isTimeline = !nearbyActive && params.widok === 'czas';
  const isList = nearbyActive || params.widok === 'lista';
  const cards = isTimeline
    ? timelineMarkup(items, shown)
    : isList
      ? `<div class="card-list card-list--results">${visible.map((event) => eventRow(event, { distance: event.distanceFromUserKm ?? null })).join('')}</div>`
      : `<div class="card-grid card-grid--3 results-grid">${visible.map((event, index) => eventCard(event, { eager: index < 3, distance: event.distanceFromUserKm ?? null })).join('')}</div>`;

  const more = items.length > visible.length
    ? `<div class="results-more"><button class="btn btn--outline" type="button" data-load-more>Pokaż więcej (${items.length - visible.length}) ${icon('chevron-down')}</button></div>`
    : '';

  return `${cards}${more}`;
}

function heading(params, total) {
  return pageHead({
    eyebrow: 'Kalendarz Kociewia',
    title: 'Wydarzenia w Kociewiu',
    lead: hasActiveFilters(params) ? summaryText(params) : `Przeglądaj ${countEvents(total)} z oficjalnych kalendarzy. Filtruj po dacie, kategorii, miejscowości i cenie — bez przeładowania strony.`,
    count: { value: total, label: total === 1 ? 'wydarzenie' : 'wydarzeń' },
  });
}

function activeFilterCount(params) {
  return ['q', 'kategoria', 'miejscowosc', 'data', 'cena', 'rodzinne', 'ulubione', 'aktualne'].filter((key) => Boolean(params[key])).length;
}

function eventWord(count) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (count === 1) return 'wydarzenie';
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'wydarzenia';
  return 'wydarzeń';
}

function quickFilterButton(id, label, active, iconName) {
  return `<button class="results-quick-filter" type="button" data-quick-filter="${id}" aria-pressed="${active}">${icon(iconName)}<span>${label}</span></button>`;
}

function toolbar(params, total, shown, nearbyActive = false) {
  const visible = Math.min(total, shown);
  const filters = activeFilterCount(params);
  return `<div class="results-bar" data-results-bar>
    <p class="results-bar__count"><strong>${visible === 0 ? 0 : 1}–${visible}</strong> z <strong>${total}</strong> ${eventWord(total)} ${params.data === 'archiwum' ? 'w archiwum' : ''}${nearbyActive ? ' · najbliżej Twojej lokalizacji' : ''}</p>
    <div class="results-bar__quick" role="group" aria-label="Szybkie filtry">
      ${quickFilterButton('today', 'Dziś', params.data === 'today', 'sun')}
      ${quickFilterButton('tomorrow', 'Jutro', params.data === 'tomorrow', 'clock')}
      ${quickFilterButton('week', '7 dni', params.data === 'week', 'calendar-days')}
      ${quickFilterButton('month', 'Ten miesiąc', params.data === 'month', 'calendar')}
      ${quickFilterButton('weekend', 'Weekend', params.data === 'weekend', 'calendar-days')}
      ${quickFilterButton('free', 'Bezpłatne', params.cena === 'free', 'ticket')}
      ${quickFilterButton('family', 'Rodzinne', params.rodzinne === '1', 'users')}
      ${quickFilterButton('favorites', 'Ulubione', params.ulubione === '1', 'heart')}
      ${quickFilterButton('verified', 'Sprawdzone ≤30 dni', params.aktualne === '1', 'check-circle')}
    </div>
    <div class="results-bar__actions">
      <button class="btn btn--outline btn--sm filters-open" type="button" data-open-filters>${icon('filter')} Filtry${filters ? ` <span class="results-filter-count">${filters}</span>` : ''}</button>
      <button class="btn btn--ghost btn--sm" type="button" data-copy-results aria-label="Skopiuj link do tych wyników">${icon('link')} Link</button>
      <button class="btn btn--ghost btn--sm" type="button" data-export-results ${total ? '' : 'disabled'} aria-label="Pobierz pasujące wydarzenia jako plik ICS">${icon('calendar-plus')} ICS</button>
      <div class="segmented" role="group" aria-label="Widok wyników">
        <button type="button" class="segmented__btn ${!nearbyActive && (!params.widok || params.widok === 'siatka') ? 'is-active' : ''}" data-view-toggle="siatka" aria-pressed="${!nearbyActive && (!params.widok || params.widok === 'siatka')}" aria-label="Widok siatki">${icon('grid')}<span class="sr-only">Siatka</span></button>
        <button type="button" class="segmented__btn ${nearbyActive || params.widok === 'lista' ? 'is-active' : ''}" data-view-toggle="lista" aria-pressed="${nearbyActive || params.widok === 'lista'}" aria-label="Widok listy">${icon('list')}<span class="sr-only">Lista</span></button>
        <button type="button" class="segmented__btn ${!nearbyActive && params.widok === 'czas' ? 'is-active' : ''}" data-view-toggle="czas" aria-pressed="${!nearbyActive && params.widok === 'czas'}" aria-label="Widok osi czasu">${icon('clock')}<span class="sr-only">Oś czasu</span></button>
      </div>
      <button type="button" class="btn ${nearbyActive ? 'btn--outline' : 'btn--ghost'} btn--sm results-nearby-toggle" data-sort-nearby aria-pressed="${nearbyActive}" aria-label="${nearbyActive ? 'Wyłącz sortowanie według odległości' : 'Posortuj wydarzenia według odległości od Ciebie'}">${icon('navigation')} <span>${nearbyActive ? 'Wyłącz blisko mnie' : 'Blisko mnie'}</span></button>
      <label class="sort-control">
        <span class="sr-only">Sortowanie</span>
        ${icon('sort')}
        <select class="select select--sm" data-sort aria-label="Sortowanie">
          ${SORTS.map(
            (sort) => `<option value="${sort.id}" ${(params.sort || 'najblizsze') === sort.id ? 'selected' : ''}>${sort.label}</option>`,
          ).join('')}
        </select>
      </label>
    </div>
  </div>`;
}

function savedSearchesMarkup() {
  const presets = getSavedSearches();
  return `<details class="results-saved-searches" data-saved-searches>
    <summary>${icon('bookmark')} Zapisane filtry <span>${presets.length}</span></summary>
    <form class="results-saved-searches__form" data-save-search>
      <label class="sr-only" for="savedSearchName">Nazwa zestawu filtrów</label>
      <input class="input" id="savedSearchName" name="name" maxlength="40" required placeholder="np. Bezpłatne koncerty w Tczewie">
      <button class="btn btn--outline btn--sm" type="submit">${icon('save')} Zapisz obecne</button>
    </form>
    <div class="results-saved-searches__list" aria-live="polite">
      ${presets.length ? presets.map((preset) => `<div class="results-saved-searches__item"><button class="btn btn--ghost btn--sm" type="button" data-load-saved-search="${esc(preset.id)}">${icon('filter')} ${esc(preset.name)}</button><button class="icon-btn" type="button" data-delete-saved-search="${esc(preset.id)}" aria-label="Usuń zapisane wyszukiwanie: ${esc(preset.name)}">${icon('trash')}</button></div>`).join('') : '<p class="muted">Zapisane zestawy są prywatne i dostępne tylko w tej przeglądarce.</p>'}
    </div>
  </details>`;
}

function resultsArea(params, shown, origin = null) {
  const result = queryEvents(params);
  const items = origin
    ? result.items.map((event) => ({ ...event, distanceFromUserKm: distanceKm(origin, event) }))
      .sort((a, b) => (a.distanceFromUserKm ?? Infinity) - (b.distanceFromUserKm ?? Infinity))
    : result.items;
  return `<div class="results" data-results>
    ${toolbar(params, result.total, shown, Boolean(origin))}
    ${savedSearchesMarkup()}
    ${activeFiltersBar(params)}
    <div data-results-content tabindex="-1">${resultsMarkup(items, params, shown, Boolean(origin))}</div>
  </div>`;
}

export function render(root, ctx) {
  const routeParams = ctx.params instanceof URLSearchParams ? Object.fromEntries(ctx.params.entries()) : (ctx.params || {});
  const params = sanitize({ sort: 'najblizsze', ...routeParams });
  let shown = PAGE_SIZE;
  const result = queryEvents(params);

  root.innerHTML = `<div class="view view--events">
    ${heading(params, result.total)}
    <div class="container listing-wrap">
      <div class="events-search">${searchBar({ value: params.q || '', category: params.kategoria || '', location: params.miejscowosc || '', variant: 'panel', id: 'eventsSearch', label: 'Szukaj w wydarzeniach' })}</div>
      <div class="listing">
        <aside class="listing__aside" id="filtersPanel" aria-label="Filtry wydarzeń">
          ${filtersPanel(params, { mobile: false })}
        </aside>
        <div class="listing__main">
          ${resultsArea(params, shown)}
        </div>
      </div>
    </div>
    <div class="filters-drawer" id="filtersDrawer" aria-hidden="true">
      <div class="filters-drawer__panel" role="dialog" aria-modal="true" aria-label="Filtry wydarzeń">
        <div class="filters-drawer__head">
          <h2>Filtry</h2>
          <button class="icon-btn" type="button" data-close-filters aria-label="Zamknij filtry">${icon('x')}</button>
        </div>
        <div class="filters-drawer__body">${filtersPanel(params, { mobile: true })}</div>
      </div>
    </div>
    <div class="drawer-scrim" data-filters-scrim hidden></div>
  </div>`;

  const page = root.querySelector('.view--events');
  let nearbyOrigin = null;
  let disposed = false;
  let state = { params, shown };

  const refreshURL = (next) => {
    const patch = Object.fromEntries(VALID_KEYS.map((key) => [key, next[key] ?? '']));
    updateParams(patch);
  };

  const renderResults = ({ keepFocus = false } = {}) => {
    const area = page.querySelector('[data-results]');
    const scrollY = window.scrollY;
    const active = document.activeElement;
    const focusKey = keepFocus && active?.dataset?.filter ? active.dataset.filter : null;
    const focusPanel = active?.closest('.filters-drawer') ? '.filters-drawer' : '.listing__aside';
    const actionFocus = active?.matches?.('[data-quick-filter]')
      ? `[data-quick-filter="${active.dataset.quickFilter}"]`
      : active?.matches?.('[data-view-toggle]')
        ? `[data-view-toggle="${active.dataset.viewToggle}"]`
        : active?.matches?.('[data-load-saved-search]') ? `[data-load-saved-search="${active.dataset.loadSavedSearch}"]`
          : active?.matches?.('[data-sort]') ? '[data-sort]'
          : active?.matches?.('[data-sort-nearby]') ? '[data-sort-nearby]' : '';
    const wasLoadMore = active?.matches?.('[data-load-more]') || false;
    const target = queryEvents(state.params);
    area.outerHTML = resultsArea(state.params, state.shown, nearbyOrigin);
    if (focusKey) {
      const field = page.querySelector(`${focusPanel} [data-filter="${focusKey}"]`);
      field?.focus();
      field?.setSelectionRange?.(field.value.length, field.value.length);
    } else if (actionFocus) {
      page.querySelector(`[data-results] ${actionFocus}`)?.focus({ preventScroll: true });
    } else if (wasLoadMore) {
      (page.querySelector('[data-results-content] [data-load-more]') || page.querySelector('[data-results-content]'))?.focus({ preventScroll: true });
    }
    const deskPanel = page.querySelector('.listing__aside .filters');
    const mobilePanel = page.querySelector('.filters-drawer .filters');
    syncPanels([deskPanel, mobilePanel].filter(Boolean), state.params);
    refreshReveals(page);
    if (target.total && state.shown === PAGE_SIZE) window.scrollTo({ top: scrollY });
  };

  const apply = (patch, options = {}) => {
    const next = sanitize({ ...state.params, ...patch });
    state.params = next;
    state.shown = options.reset === false ? state.shown : PAGE_SIZE;
    refreshURL(next);
    renderResults({ keepFocus: options.keepFocus });
    updateHead(next);
  };

  const updateHead = (next) => {
    const nextResult = queryEvents(next);
    const headCount = document.querySelector('.page-head__count b');
    if (headCount) headCount.textContent = nextResult.total;
    const headWord = document.querySelector('.page-head__count span');
    if (headWord) headWord.textContent = nextResult.total === 1 ? 'wydarzenie' : 'wydarzeń';
    setDocumentMeta({
      title: `${hasActiveFilters(next) ? `${summaryText(next)} — ` : ''}Wydarzenia w Kociewiu | ${getStats().upcoming} nadchodzących`,
      description: `${nextResult.total} wydarzeń w Kociewiu według wybranych filtrów. Kalendarz, mapa i linki do oficjalnych źródeł.`,
      canonical: `${getSiteUrl()}index.html${buildHash('/wydarzenia', next)}`,
    });
  };

  const syncPanels = (panels, next) => {
    panels.forEach((panel) => {
      panel.querySelectorAll('[data-filter]').forEach((field) => {
        const key = field.dataset.filter;
        const value = next[key] || '';
        if (field.type === 'checkbox') field.checked = value === '1';
        else if (field.type === 'date') field.value = value;
        else if (field.tagName === 'SELECT') field.value = value || '';
        else if (document.activeElement !== field) field.value = value;
      });
      panel.querySelectorAll('[data-date-preset]').forEach((button) => {
        const id = button.dataset.datePreset;
        const active = (id === '' && !next.data) || (id !== '' && next.data === id);
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      panel.querySelectorAll('[data-custom-range]').forEach((range) => {
        range.hidden = next.data !== 'custom';
      });
      panel.querySelectorAll('[data-price]').forEach((button) => {
        button.classList.toggle('is-active', next.cena === button.dataset.price);
        button.setAttribute('aria-pressed', String(next.cena === button.dataset.price));
      });
      panel.querySelectorAll('[data-fav-filter]').forEach((button) => {
        button.classList.toggle('is-active', next.ulubione === '1');
      });
    });
  };

  const readPanel = (panel) => {
    const data = { ...state.params };
    panel.querySelectorAll('[data-filter]').forEach((field) => {
      const key = field.dataset.filter;
      if (field.type === 'checkbox') {
        if (field.checked) data[key] = '1';
        else delete data[key];
      } else {
        const value = field.value.trim();
        if (value) data[key] = value;
        else delete data[key];
      }
    });
    return data;
  };

  page.addEventListener('click', (event) => {
    const target = event.target.closest('button, a');
    if (!target || !page.contains(target)) return;

    if (target.matches('[data-load-saved-search]')) {
      const preset = getSavedSearches().find((item) => item.id === target.dataset.loadSavedSearch);
      if (!preset) return;
      apply({ q: '', kategoria: '', miejscowosc: '', data: '', od: '', do: '', cena: '', rodzinne: '', ulubione: '', aktualne: '', sort: 'najblizsze', ...preset.params });
      toast(`Wczytano filtry: ${preset.name}`);
      return;
    }

    if (target.matches('[data-delete-saved-search]')) {
      const success = removeSearchPreset(target.dataset.deleteSavedSearch);
      renderResults();
      page.querySelector('.results-saved-searches > summary')?.focus({ preventScroll: true });
      toast(success ? 'Usunięto zapisany zestaw filtrów.' : 'Nie udało się usunąć zestawu filtrów.', { type: success ? 'success' : 'error' });
      return;
    }

    if (target.matches('[data-quick-filter]')) {
      const kind = target.dataset.quickFilter;
      if (['today', 'tomorrow', 'weekend', 'week', 'month'].includes(kind)) {
        const value = state.params.data === kind ? '' : kind;
        apply({ data: value, od: '', do: '' });
      } else if (kind === 'free') apply({ cena: state.params.cena === 'free' ? '' : 'free' });
      else if (kind === 'family') apply({ rodzinne: state.params.rodzinne === '1' ? '' : '1' });
      else if (kind === 'favorites') apply({ ulubione: state.params.ulubione === '1' ? '' : '1' });
      else if (kind === 'verified') apply({ aktualne: state.params.aktualne === '1' ? '' : '1' });
      return;
    }

    if (target.matches('[data-copy-results]')) {
      const url = `${location.origin}${location.pathname}${buildHash('/wydarzenia', state.params)}`;
      const fallbackCopy = () => {
        const input = document.createElement('textarea');
        input.value = url;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.append(input);
        input.select();
        let copied = false;
        try { copied = document.execCommand('copy'); } catch { copied = false; }
        input.remove();
        if (copied) toast('Link do wyników skopiowany.');
        else toast('Nie udało się skopiować linku.', { type: 'error' });
      };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(() => toast('Link do wyników skopiowany.'), fallbackCopy);
      else fallbackCopy();
      return;
    }

    if (target.matches('[data-export-results]')) {
      const matches = queryEvents(state.params).items;
      if (downloadEventsICS(matches, 'kociewie-live-wyniki.ics')) toast(`Pobrano ${matches.length} wydarzeń do kalendarza.`);
      else toast('Brak wydarzeń do wyeksportowania.', { type: 'error' });
      return;
    }

    if (target.matches('[data-date-preset]')) {
      const preset = target.dataset.datePreset;
      apply({ data: preset === 'dowolna' ? '' : preset, od: '', do: '' });
      return;
    }

    if (target.matches('[data-price]')) {
      const value = target.dataset.price;
      apply({ cena: state.params.cena === value ? '' : value });
      return;
    }

    if (target.matches('[data-fav-filter]')) {
      apply({ ulubione: state.params.ulubione === '1' ? '' : '1' });
      return;
    }

    if (target.matches('[data-sort-nearby]')) {
      if (nearbyOrigin) {
        nearbyOrigin = null;
        renderResults({ keepFocus: true });
        toast('Sortowanie według odległości wyłączone.');
        return;
      }
      if (!navigator.geolocation) {
        toast('Ta przeglądarka nie udostępnia lokalizacji.', { type: 'error' });
        return;
      }
      target.disabled = true;
      target.querySelector('span')?.replaceChildren(document.createTextNode('Ustalam lokalizację…'));
      navigator.geolocation.getCurrentPosition(
        (position) => {
          if (disposed) return;
          nearbyOrigin = { lat: position.coords.latitude, lng: position.coords.longitude };
          renderResults({ keepFocus: true });
          toast('Posortowano według odległości. Twoja lokalizacja nie jest zapisywana ani wysyłana.');
        },
        (error) => {
          if (disposed) return;
          const message = error?.code === 1
            ? 'Zezwól przeglądarce na lokalizację, aby sortować wydarzenia blisko Ciebie.'
            : 'Nie udało się ustalić lokalizacji. Sprawdź ustawienia urządzenia i spróbuj ponownie.';
          toast(message, { type: 'error' });
          renderResults({ keepFocus: true });
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
      );
      return;
    }

    if (target.matches('[data-view-toggle]')) {
      nearbyOrigin = null;
      const view = target.dataset.viewToggle;
      apply({ widok: view === 'siatka' ? '' : view }, { reset: false });
      return;
    }

    if (target.matches('[data-load-more]')) {
      state.shown += PAGE_SIZE;
      renderResults();
      return;
    }

    if (target.matches('[data-reset-filters]')) {
      navigate('/wydarzenia');
      return;
    }

    if (target.matches('[data-open-filters]')) {
      openFilters();
      return;
    }

    if (target.matches('[data-close-filters]') || target.closest('[data-filters-scrim]')) {
      closeFilters();
      return;
    }

    if (target.matches('[data-remove-filter]')) {
      const key = target.dataset.removeFilter;
      apply({ [key]: '', ...(key === 'data' ? { od: '', do: '' } : {}) });
      return;
    }

  });

  page.addEventListener('submit', (event) => {
    const form = event.target.closest('[data-save-search]');
    if (!form) return;
    event.preventDefault();
    const name = String(new FormData(form).get('name') || '').trim();
    const result = saveSearchPreset(name, state.params);
    if (!result.ok) {
      const message = result.reason === 'limit' ? 'Możesz zapisać maksymalnie 8 zestawów. Usuń jeden, aby dodać kolejny.' : result.reason === 'storage' ? 'Przeglądarka nie pozwoliła zapisać zestawu lokalnie.' : 'Wpisz nazwę zestawu filtrów.';
      toast(message, { type: 'error' });
      return;
    }
    renderResults();
    const details = page.querySelector('[data-saved-searches]');
    if (details) details.open = true;
    page.querySelector('#savedSearchName')?.focus({ preventScroll: true });
    toast(result.replaced ? `Zaktualizowano zapis: ${result.preset.name}` : `Zapisano filtry: ${result.preset.name}`);
  });

  let debounce = null;
  const onSearchInput = (event) => {
    const field = event.target.closest('[data-filter="q"]');
    if (!field || !page.contains(field)) return;
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      const next = { ...state.params, q: field.value.trim() || undefined };
      apply({ q: next.q || '' }, { keepFocus: true });
    }, 280);
  };

  page.addEventListener('input', onSearchInput);

  page.addEventListener('change', (event) => {
    const field = event.target.closest('[data-filter], [data-sort]');
    if (!field || !page.contains(field)) return;

    if (field.matches('[data-sort]')) {
      nearbyOrigin = null;
      apply({ sort: field.value });
      return;
    }

    const panel = field.closest('.filters, .filters-drawer');
    if (!panel) return;
    const next = readPanel(panel);
    const range = panel.querySelector('[data-custom-range]');
    if (field.type === 'date' && range) {
      // Ręczna zmiana daty włącza zakres własny.
      next.data = 'custom';
      if (next.od && next.do) state.shown = PAGE_SIZE;
    }
    apply(next);
  });

  const scrim = page.querySelector('[data-filters-scrim]');
  let filterTrigger = null;
  const openFilters = () => {
    filterTrigger = document.activeElement;
    const drawer = page.querySelector('#filtersDrawer');
    drawer?.classList.add('is-open');
    drawer?.setAttribute('aria-hidden', 'false');
    const scrimEl = page.querySelector('[data-filters-scrim]');
    scrimEl?.removeAttribute('hidden');
    scrimEl?.classList.add('is-visible');
    document.body.classList.add('no-scroll');
    page.querySelector('[data-close-filters]')?.focus();
  };
  const closeFilters = () => {
    const drawer = page.querySelector('#filtersDrawer');
    const wasOpen = drawer?.classList.contains('is-open');
    drawer?.classList.remove('is-open');
    drawer?.setAttribute('aria-hidden', 'true');
    const scrimEl = page.querySelector('[data-filters-scrim]');
    scrimEl?.setAttribute('hidden', '');
    scrimEl?.classList.remove('is-visible');
    document.body.classList.remove('no-scroll');
    if (wasOpen) {
      const trigger = filterTrigger?.isConnected ? filterTrigger : page.querySelector('[data-open-filters]');
      trigger?.focus({ preventScroll: true });
    }
  };
  scrim?.addEventListener('click', closeFilters);

  const onKey = (event) => {
    const drawer = page.querySelector('#filtersDrawer');
    if (event.key === 'Escape' && drawer?.classList.contains('is-open')) {
      closeFilters();
      return;
    }
    if (event.key !== 'Tab' || !drawer?.classList.contains('is-open')) return;
    const focusable = [...drawer.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((element) => !element.hidden && element.getAttribute('aria-hidden') !== 'true');
    if (!focusable.length) { event.preventDefault(); return; }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  };
  document.addEventListener('keydown', onKey);

  const onFavoritesChange = () => {
    if (state.params.ulubione === '1') renderResults();
  };
  document.addEventListener('kl:favorites', onFavoritesChange);

  setDocumentMeta({
    title: `Wydarzenia w Kociewiu${hasActiveFilters(params) ? ` — ${summaryText(params)}` : ''}`,
    description: `${result.total} wydarzeń w Kociewiu: koncerty, jarmarki, teatr, sport i wydarzenia rodzinne. Filtry daty, kategorii i miejscowości.`,
    canonical: `${getSiteUrl()}index.html#/wydarzenia`,
  });

  syncPanels([page.querySelector('.listing__aside .filters'), page.querySelector('.filters-drawer .filters')].filter(Boolean), params);
  refreshReveals(page);

  if (params.fokus === '1') {
    const searchField = page.querySelector('.events-search input[type="search"]');
    searchField?.focus({ preventScroll: false });
    searchField?.select?.();
  }

  return () => {
    disposed = true;
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('kl:favorites', onFavoritesChange);
    document.body.classList.remove('no-scroll');
    clearTimeout(debounce);
  };
}
