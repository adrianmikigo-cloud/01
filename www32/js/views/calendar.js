/** KOCIEWIE LIVE — strona kalendarza (miesiąc / tydzień / lista) z filtrami. */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { link, setDocumentMeta, updateParams } from '../core/router.js';
import { calendarMarkup } from '../components/calendar.js';
import { categories, locations, categoryCounts, getSiteUrl } from '../core/data.js';
import { todayISO, addDays, startOfMonth, parseISO, toISODate, startOfWeek, formatDate } from '../core/format.js';
import { refreshReveals } from '../core/motion.js';
import { pageHead } from '../components/pagehead.js';

const VIEWS = ['month', 'week', 'list'];

function shiftMonth(iso, delta) {
  const date = parseISO(iso);
  const shifted = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + delta, 1));
  return toISODate(shifted);
}

function calendarOptions(state) {
  return {
    view: state.widok,
    anchor: state.data,
    selected: state.dzien,
    kategoria: state.kategoria,
    miejscowosc: state.miejscowosc,
  };
}

function sanitizeParams(params) {
  const today = todayISO();
  const view = VIEWS.includes(params.widok) ? params.widok : 'month';
  const anchor = /^\d{4}-\d{2}-\d{2}$/.test(params.data || '') ? params.data : today;
  const selected = /^\d{4}-\d{2}-\d{2}$/.test(params.dzien || '') ? params.dzien : anchor;
  const kategoria = categories().some((category) => category.id === params.kategoria) ? params.kategoria : '';
  const miejscowosc = locations().some((location) => location.id === params.miejscowosc) ? params.miejscowosc : '';
  return { widok: view, data: anchor, dzien: selected, kategoria, miejscowosc };
}

export function render(root, ctx) {
  let state = sanitizeParams(ctx.params || {});
  const page = document.createElement('div');
  page.className = 'view view--calendar';
  root.replaceChildren(page);

  page.innerHTML = `
    ${pageHead({
      eyebrow: 'Planer',
      title: 'Kalendarz wydarzeń',
      lead: 'Widok miesiąca, tygodnia i listy. Kliknij dzień, aby zobaczyć agendę; filtry kategorii i miejscowości działają we wszystkich widokach.',
      breadcrumbs: [{ label: 'Start', route: '/' }, { label: 'Kalendarz', route: '/kalendarz' }],
      actions: `<button type="button" class="btn btn--outline btn--sm" data-cal-jump="today">Dziś</button>
        <button type="button" class="btn btn--outline btn--sm" data-cal-jump="weekend">Weekend</button>
        <a class="btn btn--primary btn--sm" href="${link('/planer')}">${icon('calendar-plus')} Ułóż weekend</a>
        <a class="btn btn--ghost btn--sm" href="${link('/wydarzenia')}">Lista z filtrami ${icon('arrow-right')}</a>`,
    })}
    <div class="container">
    <div class="calendar-shell" id="calendarMount">${calendarMarkup(calendarOptions(state))}</div>
    <div class="calendar-legend">
      <span class="calendar-legend__title">Legenda kategorii</span>
      ${[...categories()]
        .sort((a, b) => (categoryCounts()[b.id] || 0) - (categoryCounts()[a.id] || 0))
        .slice(0, 10)
        .map(
          (category) =>
            `<a class="calendar-legend__item" href="${link('/wydarzenia', { kategoria: category.id })}">
              <i style="--dot:${esc(category.color)}"></i>${esc(category.label)}
            </a>`,
        )
        .join('')}
      <span class="calendar-legend__note">${icon('info')} Kalendarz pomija wydarzenia archiwalne i odwołane.</span>
    </div>
  </div>`;

  const mount = page.querySelector('#calendarMount');

  const syncURL = () => {
    updateParams({
      widok: state.widok === 'month' ? '' : state.widok,
      data: state.data,
      dzien: state.dzien,
      kategoria: state.kategoria,
      miejscowosc: state.miejscowosc,
    });
  };

  const paint = () => {
    mount.innerHTML = calendarMarkup(calendarOptions(state));
    syncURL();
    refreshReveals(page);
  };

  const setView = (view) => {
    state.widok = view;
    paint();
  };

  page.addEventListener('click', (event) => {
    const button = event.target.closest('button, a');
    if (!button || !page.contains(button)) return;

    if (button.matches('[data-cal-view]')) {
      event.preventDefault();
      setView(button.dataset.calView);
      return;
    }

    if (button.matches('[data-cal-nav]')) {
      event.preventDefault();
      const direction = button.dataset.calNav;
      if (direction === 'today') {
        state.data = todayISO();
        state.dzien = todayISO();
      } else if (state.widok === 'week') {
        state.data = addDays(state.data, direction === 'next' ? 7 : -7);
        state.dzien = state.data;
      } else {
        state.data = shiftMonth(state.data, direction === 'next' ? 1 : -1);
        state.dzien = startOfMonth(state.data);
      }
      paint();
      return;
    }

    if (button.matches('[data-cal-day]')) {
      event.preventDefault();
      const date = button.dataset.calDay;
      state.dzien = date;
      if (date.slice(0, 7) !== state.data.slice(0, 7)) state.data = date;
      paint();
      return;
    }

    if (button.matches('[data-cal-jump]')) {
      event.preventDefault();
      const target = button.dataset.calJump;
      if (target === 'today') {
        state.data = todayISO();
        state.dzien = todayISO();
      } else {
        const today = todayISO();
        const weekStart = startOfWeek(today);
        const saturday = addDays(weekStart, 5);
        state.data = weekStart;
        state.dzien = saturday;
        state.widok = 'week';
      }
      paint();
    }
  });

  page.addEventListener('change', (event) => {
    const field = event.target.closest('[data-cal-filter]');
    if (!field || !page.contains(field)) return;
    const key = field.dataset.calFilter;
    state = sanitizeParams({ ...state, [key]: field.value });
    paint();
    const selector = `[data-cal-filter="${key}"]`;
    page.querySelector(selector)?.focus();
  });

  const anchorLabel =
    state.widok === 'list'
      ? formatDate(state.data, 'month-year')
      : state.widok === 'week'
        ? `${formatDate(startOfWeek(state.data), 'short')} – ${formatDate(addDays(startOfWeek(state.data), 6), 'short')}`
        : formatDate(state.data, 'month-year');

  setDocumentMeta({
    title: `Kalendarz wydarzeń — ${anchorLabel} | KOCIEWIE LIVE`,
    description: `Kalendarz wydarzeń w Kociewiu: widok miesiąca, tygodnia i listy, filtry kategorii oraz miejscowości. ${anchorLabel}.`,
    canonical: `${getSiteUrl()}index.html#/kalendarz`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `Kalendarz wydarzeń — ${anchorLabel}`,
      url: `${getSiteUrl()}index.html#/kalendarz`,
      inLanguage: 'pl-PL',
      isPartOf: { '@type': 'WebSite', name: 'KOCIEWIE LIVE', url: getSiteUrl() },
    },
  });

  refreshReveals(page);

  return undefined;
}
