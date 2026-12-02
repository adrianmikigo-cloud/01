/**
 * KOCIEWIE LIVE — interaktywny kalendarz (miesiąc / tydzień / lista).
 * Kliknięcie dnia pokazuje agendę, kliknięcie wydarzenia prowadzi do karty.
 * Filtry kategorii i miejscowości działają w każdym widoku.
 */

import { icon } from '../core/icons.js';
import { esc, href } from '../core/dom.js';
import { link } from '../core/router.js';
import {
  todayISO,
  parseISO,
  toISODate,
  addDays,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  dayNumber,
  weekdayShort,
  formatDate,
  formatWeekdayDate,
  formatTime,
} from '../core/format.js';
import { allEvents, categories, locations } from '../core/data.js';
import { eventRow, miniEvent } from './cards.js';

const CATEGORY_DOTS = 3;

function filteredEvents({ kategoria = '', miejscowosc = '' } = {}) {
  return allEvents().filter((event) => {
    if (event.phase === 'past' || event.status === 'cancelled') return false;
    if (kategoria && !(event.categories || []).some((c) => c.id === kategoria)) return false;
    if (miejscowosc && event.locationId !== miejscowosc) return false;
    return true;
  });
}

function eventsByDay(events) {
  const map = new Map();
  events.forEach((event) => {
    const start = parseISO(event.startDate);
    const end = parseISO(event.endDate || event.startDate);
    if (!start || !end) return;
    for (let cursor = new Date(start); cursor <= end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
      const key = toISODate(cursor);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(event);
    }
  });
  return map;
}

function monthMatrix(anchor) {
  const first = startOfMonth(anchor);
  const last = endOfMonth(anchor);
  const gridStart = startOfWeek(first);
  const gridEnd = endOfWeek(last);
  const matrix = [];
  let cursor = gridStart;
  while (cursor <= gridEnd) {
    const row = [];
    for (let i = 0; i < 7; i += 1) {
      row.push(cursor);
      cursor = addDays(cursor, 1);
    }
    matrix.push(row);
  }
  return matrix;
}

function dotsFor(events) {
  const seen = [];
  events.forEach((event) => {
    const color = event.categoryMeta.color;
    if (!seen.includes(color)) seen.push(color);
  });
  return seen
    .slice(0, CATEGORY_DOTS)
    .map((color) => `<i style="--dot:${esc(color)}"></i>`)
    .join('');
}

function agendaMarkup(date, events, params) {
  const dayEvents = events.filter((event) => {
    const start = event.startDate;
    const end = event.endDate || event.startDate;
    return date >= start && date <= end;
  });
  return `<aside class="calendar-agenda" aria-live="polite">
    <div class="calendar-agenda__head">
      <h3>${formatWeekdayDate(date)}</h3>
      <span class="calendar-agenda__count">${dayEvents.length} ${dayEvents.length === 1 ? 'wydarzenie' : 'wydarzeń'}</span>
    </div>
    <div class="calendar-agenda__list">
      ${
        dayEvents.length
          ? dayEvents
              .map(
                (event) => `<a class="agenda-item" href="${href(`/wydarzenie/${event.slug}`)}">
                  <span class="agenda-item__time">${esc(event.startTime ? formatTime(event.startTime) : 'cały dzień')}</span>
                  <span>
                    <span class="agenda-item__title">${esc(event.title)}</span>
                    <span class="agenda-item__meta"><i style="--dot:${esc(event.categoryMeta.color)}"></i>${esc(event.city)} · ${esc(event.venue)}</span>
                  </span>
                </a>`,
              )
              .join('')
          : `<p class="muted util-8xs">Brak wydarzeń tego dnia w wybranych filtrach. Wybierz inny dzień lub wyczyść filtry.</p>`
      }
    </div>
    <a class="btn btn--outline btn--block btn--sm" href="${link('/wydarzenia', { data: 'custom', od: date, do: date, kategoria: params.kategoria || '', miejscowosc: params.miejscowosc || '' })}">${icon('list')} Pokaż ten dzień jako listę</a>
  </aside>`;
}

function monthView(anchor, selected, byDay, params) {
  const matrix = monthMatrix(anchor);
  const today = todayISO();
  const month = anchor.slice(0, 7);
  return `<div class="calendar-body">
    <div class="calendar-month">
      <div class="calendar-weekdays" aria-hidden="true">
        ${['pon', 'wt', 'śr', 'czw', 'pt', 'sob', 'niedz'].map((day) => `<span>${day}</span>`).join('')}
      </div>
      <div class="calendar-grid" role="grid" aria-label="Kalendarz miesięczny">
        ${matrix
          .flat()
          .map((date) => {
            const events = byDay.get(date) || [];
            const outside = date.slice(0, 7) !== month;
            const classes = [
              'cal-cell',
              outside ? 'is-outside' : '',
              date === today ? 'is-today' : '',
              date === selected ? 'is-selected' : '',
              events.length ? 'has-events' : '',
              [5, 6].includes(parseISO(date).getUTCDay()) ? 'is-weekend' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return `<button type="button" class="${classes}" data-cal-day="${date}" aria-label="${formatWeekdayDate(date)}${events.length ? `, ${events.length} wydarzeń` : ', brak wydarzeń'}" aria-selected="${date === selected}" role="gridcell">
              <span class="cal-cell__num">${dayNumber(date)}</span>
              <span class="cal-cell__meta">
                ${events.length ? `<span class="cal-cell__dots">${dotsFor(events)}</span><span class="cal-cell__count">${events.length}</span>` : ''}
              </span>
            </button>`;
          })
          .join('')}
      </div>
    </div>
    ${agendaMarkup(selected, [...byDay.values()].flat(), params)}
  </div>`;
}

function weekView(anchor, selected, byDay, params) {
  const weekStart = startOfWeek(anchor);
  const today = todayISO();
  const columns = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  return `<div class="calendar-week" role="grid" aria-label="Kalendarz tygodniowy">
    ${columns
      .map((date) => {
        const events = byDay.get(date) || [];
        const isToday = date === today;
        return `<div class="cal-week-col ${isToday ? 'is-today' : ''} ${date === selected ? 'is-selected' : ''}" role="gridcell">
          <button type="button" class="cal-week-col__head" data-cal-day="${date}" aria-label="Wybierz ${formatWeekdayDate(date)}">
            <span class="cal-week-col__day">${weekdayShort(date)}</span>
            <span class="cal-week-col__num">${dayNumber(date)}</span>
          </button>
          <div class="cal-week-col__events">
            ${
              events.length
                ? events
                    .slice(0, 4)
                    .map((event) => miniEvent(event))
                    .join('') + (events.length > 4 ? `<span class="cal-week-col__empty">+${events.length - 4} więcej</span>` : '')
                : '<span class="cal-week-col__empty">wolny dzień</span>'
            }
          </div>
        </div>`;
      })
      .join('')}
  </div>
  <div class="util-mt">${agendaMarkup(selected, [...byDay.values()].flat(), params)}</div>`;
}

function listView(anchor, events, params) {
  const start = startOfMonth(anchor);
  const end = endOfMonth(anchor);
  const inMonth = events
    .filter((event) => event.startDate <= end && (event.endDate || event.startDate) >= start)
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || String(a.startTime || '99').localeCompare(String(b.startTime || '99')));
  if (!inMonth.length) {
    return `<div class="empty-state">
      <h3>Brak wydarzeń w ${formatDate(anchor, 'month-year')}</h3>
      <p>Zmień miesiąc lub wyczyść filtry kategorii i miejscowości. Możesz też przejść do pełnej listy wydarzeń.</p>
      <a class="btn btn--primary" href="${link('/wydarzenia')}">Wszystkie wydarzenia</a>
    </div>`;
  }
  const groups = new Map();
  inMonth.forEach((event) => {
    const key = event.startDate;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(event);
  });
  return `<div class="calendar-list">
    ${[...groups.entries()]
      .map(
        ([date, items]) => `<section class="cal-group">
          <div class="cal-group__head">
            <span class="cal-group__date">${formatWeekdayDate(date)}</span>
            <span class="cal-group__count">${items.length} ${items.length === 1 ? 'wydarzenie' : 'wydarzeń'}</span>
          </div>
          <div class="cal-group__list">${items.map((event) => eventRow(event)).join('')}</div>
        </section>`,
      )
      .join('')}
  </div>`;
}

/**
 * @param {{view?: 'month'|'week'|'list', anchor?: string, selected?: string, kategoria?: string, miejscowosc?: string, compact?: boolean}} options
 */
export function calendarMarkup(options = {}) {
  const {
    view = 'month',
    anchor = todayISO(),
    selected = todayISO(),
    kategoria = '',
    miejscowosc = '',
  } = options;

  const events = filteredEvents({ kategoria, miejscowosc });
  const byDay = eventsByDay(events);
  const label =
    view === 'week'
      ? `${formatDate(startOfWeek(anchor), 'short')} – ${formatDate(endOfWeek(anchor), 'short')}`
      : formatDate(anchor, 'month-year');

  const catOptions = categories()
    .map((category) => `<option value="${esc(category.id)}" ${category.id === kategoria ? 'selected' : ''}>${esc(category.label)}</option>`)
    .join('');
  const locOptions = locations()
    .map((location) => `<option value="${esc(location.id)}" ${location.id === miejscowosc ? 'selected' : ''}>${esc(location.name)}</option>`)
    .join('');

  const body =
    view === 'week'
      ? weekView(anchor, selected, byDay, { kategoria, miejscowosc })
      : view === 'list'
        ? listView(anchor, events, { kategoria, miejscowosc })
        : monthView(anchor, selected, byDay, { kategoria, miejscowosc });

  return `<div class="calendar-app" data-calendar>
    <div class="calendar-toolbar">
      <div class="pill-tabs" role="group" aria-label="Widok kalendarza">
        ${[
          ['month', 'Miesiąc'],
          ['week', 'Tydzień'],
          ['list', 'Lista'],
        ]
          .map(
            ([id, labelText]) =>
              `<button type="button" class="pill-tabs__btn ${view === id ? 'is-active' : ''}" data-cal-view="${id}" aria-pressed="${view === id}">${labelText}</button>`,
          )
          .join('')}
      </div>
      <div class="calendar-nav">
        <button type="button" class="calendar-nav__btn" data-cal-nav="prev" aria-label="Poprzedni okres">${icon('chevron-left')}</button>
        <span class="calendar-nav__label" aria-live="polite">${esc(label)}</span>
        <button type="button" class="calendar-nav__btn" data-cal-nav="next" aria-label="Następny okres">${icon('chevron-right')}</button>
        <button type="button" class="btn btn--ghost btn--sm" data-cal-nav="today">Dziś</button>
      </div>
      <div class="calendar-toolbar__spacer"></div>
      <label class="visually-hidden" for="calCat">Kategoria</label>
      <select class="select" id="calCat" data-cal-filter="kategoria" aria-label="Filtruj kalendarz po kategorii">
        <option value="">Wszystkie kategorie</option>
        ${catOptions}
      </select>
      <label class="visually-hidden" for="calLoc">Miejscowość</label>
      <select class="select" id="calLoc" data-cal-filter="miejscowosc" aria-label="Filtruj kalendarz po miejscowości">
        <option value="">Całe Kociewie</option>
        ${locOptions}
      </select>
    </div>
    ${body}
  </div>`;
}
