/**
 * EVENTO — Moduł Interaktywnego Kalendarza Wydarzeń
 * Obsługuje szybkie widoki (Dzisiaj, Ten tydzień, Weekend, Ten miesiąc),
 * interaktywną siatkę miesięczną z licznikami wydarzeń, wybór dowolnej daty oraz filtr kategorii.
 */

import { EVENT_CATEGORIES } from './events-data.js';
import { getPresetDateRange, matchesDateRange, occursOnDate } from './filters.js';
import { favoritesStore } from './favorites.js';
import { formatPolishDateLong, icon, renderCalendarEventRow, escapeHtml } from './ui-components.js';

const MONTH_NAMES_PL = [
  'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
  'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'
];

function toIsoDate(year, monthIndex, day) {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function getTodayIso() {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

export class EventCalendarController {
  constructor({ rootEl, events, getLocationState }) {
    this.rootEl = rootEl;
    this.events = events;
    this.getLocationState = getLocationState;

    const now = new Date();
    this.viewYear = now.getFullYear();
    this.viewMonth = now.getMonth(); // 0..11

    // Tryb widoku: 'today' | 'week' | 'weekend' | 'month' | 'day'
    this.activePreset = 'week';
    this.selectedDate = getTodayIso();
    this.selectedCategory = '';
  }

  init() {
    if (!this.rootEl) return;
    this.renderCategoryPills();
    this.bindEvents();
    this.refresh();
  }

  getScopedEvents() {
    const loc = this.getLocationState ? this.getLocationState() : {};
    return this.events.filter((ev) => {
      if (loc.voivodeship && ev.voivodeship !== loc.voivodeship) return false;
      if (loc.city && ev.city !== loc.city) return false;
      if (loc.district && ev.district !== loc.district) return false;
      if (this.selectedCategory && ev.category !== this.selectedCategory) return false;
      return true;
    });
  }

  renderCategoryPills() {
    const holder = this.rootEl.querySelector('[data-cal-categories]');
    if (!holder) return;
    const pills = [
      `<button type="button" class="cal-cat-pill ${this.selectedCategory === '' ? 'is-active' : ''}" data-cal-cat="">Wszystkie kategorie</button>`,
      ...EVENT_CATEGORIES.map(
        (cat) => `
          <button
            type="button"
            class="cal-cat-pill ${this.selectedCategory === cat.id ? 'is-active' : ''}"
            data-cal-cat="${escapeHtml(cat.id)}"
          >
            <span class="cal-cat-dot" style="background:${escapeHtml(cat.accent)}"></span>
            <span>${escapeHtml(cat.name)}</span>
          </button>
        `
      )
    ];
    holder.innerHTML = pills.join('');
  }

  bindEvents() {
    this.rootEl.addEventListener('click', (e) => {
      const presetBtn = e.target.closest('[data-cal-preset]');
      if (presetBtn) {
        const preset = presetBtn.getAttribute('data-cal-preset');
        this.activePreset = preset;
        if (preset === 'today') {
          const now = new Date();
          this.viewYear = now.getFullYear();
          this.viewMonth = now.getMonth();
          this.selectedDate = getTodayIso();
        }
        this.refresh();
        return;
      }

      const navBtn = e.target.closest('[data-cal-nav]');
      if (navBtn) {
        const dir = navBtn.getAttribute('data-cal-nav');
        if (dir === 'prev') {
          this.viewMonth -= 1;
          if (this.viewMonth < 0) {
            this.viewMonth = 11;
            this.viewYear -= 1;
          }
        } else if (dir === 'next') {
          this.viewMonth += 1;
          if (this.viewMonth > 11) {
            this.viewMonth = 0;
            this.viewYear += 1;
          }
        }
        this.renderMonthGrid();
        return;
      }

      const dayBtn = e.target.closest('[data-cal-day]');
      if (dayBtn) {
        const iso = dayBtn.getAttribute('data-cal-day');
        if (iso) {
          this.selectedDate = iso;
          this.activePreset = 'day';
          const dateInput = this.rootEl.querySelector('[data-cal-date-picker]');
          if (dateInput) dateInput.value = iso;
          this.refresh();
        }
        return;
      }

      const catBtn = e.target.closest('[data-cal-cat]');
      if (catBtn) {
        this.selectedCategory = catBtn.getAttribute('data-cal-cat') || '';
        this.renderCategoryPills();
        this.refresh();
        return;
      }
    });

    const dateInput = this.rootEl.querySelector('[data-cal-date-picker]');
    if (dateInput) {
      dateInput.value = this.selectedDate;
      dateInput.addEventListener('change', () => {
        if (dateInput.value) {
          this.selectedDate = dateInput.value;
          const [y, m] = dateInput.value.split('-').map(Number);
          if (y && m) {
            this.viewYear = y;
            this.viewMonth = m - 1;
          }
          this.activePreset = 'day';
          this.refresh();
        }
      });
    }
  }

  selectSpecificDate(isoDate) {
    if (!isoDate) return;
    this.selectedDate = isoDate;
    const [y, m] = isoDate.split('-').map(Number);
    if (y && m) {
      this.viewYear = y;
      this.viewMonth = m - 1;
    }
    this.activePreset = 'day';
    const dateInput = this.rootEl.querySelector('[data-cal-date-picker]');
    if (dateInput) dateInput.value = isoDate;
    this.refresh();
  }

  refresh() {
    this.syncPresetTabs();
    this.renderMonthGrid();
    this.renderAgendaList();
  }

  syncPresetTabs() {
    this.rootEl.querySelectorAll('[data-cal-preset]').forEach((btn) => {
      const val = btn.getAttribute('data-cal-preset');
      const active = val === this.activePreset;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  renderMonthGrid() {
    const titleEl = this.rootEl.querySelector('[data-cal-month-title]');
    const gridEl = this.rootEl.querySelector('[data-cal-grid]');
    if (!gridEl) return;

    if (titleEl) {
      titleEl.textContent = `${MONTH_NAMES_PL[this.viewMonth]} ${this.viewYear}`;
    }

    const scoped = this.getScopedEvents();
    const firstDay = new Date(this.viewYear, this.viewMonth, 1);
    const daysInMonth = new Date(this.viewYear, this.viewMonth + 1, 0).getDate();
    // Poniedziałek = 0 ... Niedziela = 6
    const startOffset = (firstDay.getDay() + 6) % 7;

    const todayIso = getTodayIso();
    let activeRange = { from: '', to: '' };
    if (this.activePreset !== 'day') {
      activeRange = getPresetDateRange(this.activePreset);
    }

    const cells = [];
    for (let i = 0; i < startOffset; i += 1) {
      cells.push(`<span class="cal-day cal-day--empty" aria-hidden="true"></span>`);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = toIsoDate(this.viewYear, this.viewMonth, day);
      const dayEvents = scoped.filter((ev) => occursOnDate(ev, iso));
      const count = dayEvents.length;
      const isToday = iso === todayIso;
      const isSelectedDay = this.activePreset === 'day' && iso === this.selectedDate;
      const isInRange =
        this.activePreset !== 'day' &&
        activeRange.from &&
        iso >= activeRange.from &&
        iso <= activeRange.to;

      const dots = dayEvents
        .slice(0, 3)
        .map(
          (ev) =>
            `<span class="cal-day__dot" style="background:${escapeHtml(ev.categoryAccent)}"></span>`
        )
        .join('');

      cells.push(`
        <button
          type="button"
          class="cal-day ${isToday ? 'is-today' : ''} ${isSelectedDay ? 'is-selected' : ''} ${isInRange ? 'is-in-range' : ''} ${count > 0 ? 'has-events' : ''}"
          data-cal-day="${iso}"
          aria-label="${day} ${MONTH_NAMES_PL[this.viewMonth]} ${this.viewYear} — liczba wydarzeń: ${count}"
        >
          <span class="cal-day__num">${day}</span>
          <span class="cal-day__dots" aria-hidden="true">${dots}</span>
          ${count > 0 ? `<span class="cal-day__badge">${count}</span>` : ''}
        </button>
      `);
    }

    gridEl.innerHTML = cells.join('');
  }

  renderAgendaList() {
    const headingEl = this.rootEl.querySelector('[data-cal-agenda-title]');
    const countEl = this.rootEl.querySelector('[data-cal-agenda-count]');
    const listEl = this.rootEl.querySelector('[data-cal-agenda-list]');
    if (!listEl) return;

    const scoped = this.getScopedEvents();
    let matching = [];
    let label = '';

    if (this.activePreset === 'day') {
      matching = scoped.filter((ev) => occursOnDate(ev, this.selectedDate));
      label = `Wybrany dzień: ${formatPolishDateLong(this.selectedDate)}`;
    } else {
      const range = getPresetDateRange(this.activePreset);
      matching = scoped.filter((ev) => matchesDateRange(ev, range.from, range.to));
      label = range.label;
    }

    matching.sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));

    if (headingEl) headingEl.textContent = label;
    if (countEl) countEl.textContent = `${matching.length} ${this.pluralizeEvents(matching.length)}`;

    if (matching.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state empty-state--compact">
          ${icon('calendar')}
          <h4>Brak wydarzeń w tym terminie dla wybranych kryteriów</h4>
          <p>Spróbuj przełączyć widok na „Ten tydzień” lub „Ten miesiąc”, albo wyczyścić filtr kategorii bądź miasta.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = matching
      .map((ev) => renderCalendarEventRow(ev, favoritesStore.has(ev.id)))
      .join('');
  }

  pluralizeEvents(n) {
    if (n === 1) return 'wydarzenie';
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'wydarzenia';
    return 'wydarzeń';
  }
}
