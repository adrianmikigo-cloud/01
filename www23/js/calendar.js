/* ==========================================================================
   WYDARZENIA KOCIEWIE – Interaktywny Kalendarz w 4 Widokach (calendar.js)
   Widoki: MIESIĄC | TYDZIEŃ | LISTA | NAJBLIŻSZE WYDARZENIA
   ========================================================================== */
(function () {
  'use strict';

  const WEEKDAY_HEADERS = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Ndz'];

  function mountCalendar(containerEl, events, options = {}) {
    if (!containerEl) return null;

    const todayIso = window.WKEvents.getReferenceTodayIso();
    const initialDate = window.WKEvents.parseIsoDateLocal(options.initialDate || todayIso);

    const state = {
      view: options.initialView || 'month', // 'month' | 'week' | 'list' | 'upcoming'
      year: initialDate.getFullYear(),
      month: initialDate.getMonth(), // 0-11
      selectedDate: options.initialDate || todayIso,
      weekAnchor: options.initialDate || todayIso,
      events: events || []
    };

    function setEvents(nextEvents) {
      state.events = nextEvents || [];
      render();
    }

    function getMondayOfWeek(isoDate) {
      const d = window.WKEvents.parseIsoDateLocal(isoDate);
      const day = d.getDay(); // 0=Nd, 1=Pn...
      const diff = day === 0 ? -6 : 1 - day;
      d.setDate(d.getDate() + diff);
      return d;
    }

    function shiftPeriod(delta) {
      if (state.view === 'week') {
        const d = window.WKEvents.parseIsoDateLocal(state.weekAnchor);
        d.setDate(d.getDate() + delta * 7);
        state.weekAnchor = window.WKEvents.toIsoDate(d);
        state.year = d.getFullYear();
        state.month = d.getMonth();
      } else {
        const d = new Date(state.year, state.month + delta, 1, 12, 0, 0);
        state.year = d.getFullYear();
        state.month = d.getMonth();
        const firstDayIso = window.WKEvents.toIsoDate(d);
        state.selectedDate = firstDayIso;
        state.weekAnchor = firstDayIso;
      }
      render();
    }

    function jumpToToday() {
      const d = window.WKEvents.parseIsoDateLocal(todayIso);
      state.year = d.getFullYear();
      state.month = d.getMonth();
      state.selectedDate = todayIso;
      state.weekAnchor = todayIso;
      render();
    }

    function getEventsForDay(isoDate) {
      return state.events.filter((ev) => window.WKEvents.eventOccursOnDate(ev, isoDate));
    }

    function renderEventRow(ev) {
      const { esc } = window.WKUtils;
      const href = window.WKEvents.getEventHref(ev);
      const badgeDate = window.WKEvents.formatDateBadge(ev.startDate, ev.endDate);
      return `<a href="${esc(href)}" class="calendar-row-item">
        <div class="calendar-row-item__date">${esc(badgeDate)}${ev.startTime ? `<div style="font-size:0.68rem;opacity:0.85;">${esc(ev.startTime)}</div>` : ''}</div>
        <div style="min-width:0;">
          <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;margin-bottom:0.22rem;">
            <span class="cat-badge" style="--cat-color:${esc(ev.categoryMeta.color)}">${window.WKIcons.svg(ev.categoryMeta.icon, 12)} ${esc(ev.categoryMeta.name)}</span>
            <span style="font-size:0.78rem;font-weight:700;color:var(--text-secondary);">${window.WKIcons.svg('map-pin', 13)} ${esc(ev.city)}</span>
          </div>
          <div style="font-family:var(--font-display);font-weight:800;font-size:0.96rem;text-transform:uppercase;color:var(--text-primary);">${esc(ev.title)}</div>
          ${ev.venue ? `<div style="font-size:0.78rem;color:var(--text-muted);margin-top:0.12rem;">${esc(ev.venue)}</div>` : ''}
        </div>
        <span style="color:var(--accent);display:inline-flex;align-items:center;gap:0.25rem;font-size:0.76rem;font-weight:800;text-transform:uppercase;">Szczegóły ${window.WKIcons.svg('arrow-right', 15)}</span>
      </a>`;
    }

    function renderMonthView() {
      const { esc } = window.WKUtils;
      const firstOfMonth = new Date(state.year, state.month, 1, 12, 0, 0);
      const startDow = firstOfMonth.getDay(); // 0=Nd
      const offset = startDow === 0 ? 6 : startDow - 1;
      const gridStart = new Date(state.year, state.month, 1 - offset, 12, 0, 0);

      const cells = [];
      for (let i = 0; i < 42; i++) {
        const cellDate = new Date(gridStart);
        cellDate.setDate(gridStart.getDate() + i);
        const iso = window.WKEvents.toIsoDate(cellDate);
        const inMonth = cellDate.getMonth() === state.month;
        const isToday = iso === todayIso;
        const isSelected = iso === state.selectedDate;
        const dayEvents = getEventsForDay(iso);

        const classes = [
          'cal-day',
          !inMonth ? 'cal-day--outside' : '',
          isToday ? 'cal-day--today' : '',
          isSelected ? 'cal-day--selected' : ''
        ]
          .filter(Boolean)
          .join(' ');

        const pillsHtml = dayEvents
          .slice(0, 2)
          .map(
            (ev) =>
              `<span class="cal-event-pill" style="--cat-color:${esc(ev.categoryMeta.color)}" title="${esc(ev.title)}">${esc(ev.title)}</span>`
          )
          .join('');
        const moreCount = dayEvents.length > 2 ? `<span style="font-size:0.65rem;font-weight:800;color:var(--accent);">+${dayEvents.length - 2} więcej</span>` : '';

        const dotsHtml = dayEvents
          .slice(0, 5)
          .map((ev) => `<span class="cal-dot" style="--cat-color:${esc(ev.categoryMeta.color)}"></span>`)
          .join('');

        cells.push(`<button type="button" class="${classes}" data-cal-day="${esc(iso)}" aria-label="${esc(window.WKEvents.formatFullWeekdayDate(iso))} – wydarzeń: ${dayEvents.length}">
          <div class="cal-day__top">
            <span class="cal-day__num">${cellDate.getDate()}</span>
            ${dayEvents.length ? `<span class="cal-day__count">${dayEvents.length}</span>` : ''}
          </div>
          <div class="cal-day__pills">${pillsHtml}${moreCount}</div>
          <div class="cal-day__dots">${dotsHtml}</div>
        </button>`);
      }

      const selectedEvents = getEventsForDay(state.selectedDate);
      const selectedDateFormatted = window.WKEvents.formatFullWeekdayDate(state.selectedDate);

      return `
        <div class="calendar-weekdays" role="row">
          ${WEEKDAY_HEADERS.map((w) => `<div class="calendar-weekday">${w}</div>`).join('')}
        </div>
        <div class="calendar-month-grid">
          ${cells.join('')}
        </div>
        <div class="calendar-day-drawer" id="cal-day-panel">
          <div class="calendar-day-drawer__head">
            <div>
              <div style="font-size:0.72rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:var(--accent);">WYBRANY DZIEŃ KALENDARZA</div>
              <h3 style="font-size:1.1rem;font-weight:800;text-transform:uppercase;margin-top:0.15rem;">${esc(selectedDateFormatted)}</h3>
            </div>
            <span class="cat-badge">${selectedEvents.length} ${selectedEvents.length === 1 ? 'wydarzenie' : 'wydarzeń'}</span>
          </div>
          <div class="calendar-day-list">
            ${
              selectedEvents.length
                ? selectedEvents.map(renderEventRow).join('')
                : `<div style="padding:1rem;border-radius:var(--radius-md);background:var(--bg-surface);border:1px dashed var(--border-strong);color:var(--text-muted);font-size:0.88rem;">
                    W wybranym dniu (${esc(state.selectedDate)}) nie zgłoszono wydarzeń w aktywnych filtrach. Kliknij dzień oznaczony kolorowym znacznikiem lub przejdź na grudzień 2026, aby zobaczyć jarmarki, koncerty i spektakle!
                  </div>`
            }
          </div>
        </div>
      `;
    }

    function renderWeekView() {
      const { esc } = window.WKUtils;
      const monday = getMondayOfWeek(state.weekAnchor);
      const cols = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        const iso = window.WKEvents.toIsoDate(d);
        const dayEvents = getEventsForDay(iso);
        const isToday = iso === todayIso;
        cols.push(`<div class="cal-week-col" style="${isToday ? 'background:var(--accent-soft);' : ''}">
          <div class="cal-week-col__head">
            <div style="font-size:0.7rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);">${WEEKDAY_HEADERS[i]}</div>
            <div style="font-family:var(--font-display);font-size:1.1rem;font-weight:800;color:${isToday ? 'var(--accent)' : 'var(--text-primary)'};">${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}</div>
          </div>
          ${
            dayEvents.length
              ? dayEvents
                  .map(
                    (ev) => `<a href="${esc(window.WKEvents.getEventHref(ev))}" class="cal-week-card" style="--cat-color:${esc(ev.categoryMeta.color)}">
                      <span style="font-size:0.65rem;font-weight:800;text-transform:uppercase;color:${esc(ev.categoryMeta.color)};">${esc(ev.categoryMeta.name)}</span>
                      <strong style="font-size:0.78rem;line-height:1.25;text-transform:uppercase;">${esc(ev.title)}</strong>
                      <span style="font-size:0.7rem;color:var(--text-muted);">${esc(ev.city)}${ev.startTime ? ` · ${esc(ev.startTime)}` : ''}</span>
                    </a>`
                  )
                  .join('')
              : `<div style="font-size:0.73rem;color:var(--text-muted);text-align:center;padding-top:0.75rem;">Brak wpisów</div>`
          }
        </div>`);
      }
      return `<div class="calendar-week-grid">${cols.join('')}</div>`;
    }

    function renderListView() {
      const monthStart = `${state.year}-${String(state.month + 1).padStart(2, '0')}-01`;
      const lastDay = new Date(state.year, state.month + 1, 0).getDate();
      const monthEnd = `${state.year}-${String(state.month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
      const listEvents = state.events.filter((ev) => window.WKEvents.eventOverlapsRange(ev, monthStart, monthEnd));

      if (!listEvents.length) {
        return `<div class="calendar-agenda"><p style="color:var(--text-muted);padding:1rem 0;">Brak wydarzeń w wybranym miesiącu (${window.WKUtils.esc(window.WKEvents.getMonthLabel(state.year, state.month))}). Zmień miesiąc strzałkami powyżej.</p></div>`;
      }
      return `<div class="calendar-agenda">${listEvents.map(renderEventRow).join('')}</div>`;
    }

    function renderUpcomingView() {
      const upcoming = state.events.filter((ev) => (ev.endDate || ev.startDate) >= todayIso).slice(0, 14);
      if (!upcoming.length) {
        return `<div class="calendar-agenda"><p style="color:var(--text-muted);padding:1rem 0;">Brak nadchodzących wydarzeń dla wybranych kryteriów.</p></div>`;
      }
      return `<div class="calendar-agenda">${upcoming.map(renderEventRow).join('')}</div>`;
    }

    function getHeaderTitle() {
      if (state.view === 'upcoming') return 'NAJBLIŻSZE WYDARZENIA';
      if (state.view === 'week') {
        const mon = getMondayOfWeek(state.weekAnchor);
        const sun = new Date(mon);
        sun.setDate(mon.getDate() + 6);
        return `${mon.getDate()}.${String(mon.getMonth() + 1).padStart(2, '0')} – ${sun.getDate()}.${String(sun.getMonth() + 1).padStart(2, '0')}.${sun.getFullYear()}`;
      }
      return window.WKEvents.getMonthLabel(state.year, state.month);
    }

    function render() {
      const { esc } = window.WKUtils;
      let bodyHtml = '';
      if (state.view === 'month') bodyHtml = renderMonthView();
      else if (state.view === 'week') bodyHtml = renderWeekView();
      else if (state.view === 'list') bodyHtml = renderListView();
      else bodyHtml = renderUpcomingView();

      containerEl.innerHTML = `
        <div class="calendar-widget">
          <div class="calendar-toolbar">
            <div class="calendar-nav">
              <button type="button" class="calendar-nav__btn" data-cal-action="prev" aria-label="Poprzedni okres">${window.WKIcons.svg('chevron-left', 18)}</button>
              <div class="calendar-nav__title tabular-nums">${esc(getHeaderTitle())}</div>
              <button type="button" class="calendar-nav__btn" data-cal-action="next" aria-label="Następny okres">${window.WKIcons.svg('chevron-right', 18)}</button>
              <button type="button" class="calendar-nav__btn" data-cal-action="today">DZIŚ</button>
            </div>
            <div class="calendar-views" role="tablist" aria-label="Widoki kalendarza">
              <button type="button" role="tab" aria-selected="${state.view === 'month'}" class="calendar-view-btn ${state.view === 'month' ? 'is-active' : ''}" data-cal-view="month">MIESIĄC</button>
              <button type="button" role="tab" aria-selected="${state.view === 'week'}" class="calendar-view-btn ${state.view === 'week' ? 'is-active' : ''}" data-cal-view="week">TYDZIEŃ</button>
              <button type="button" role="tab" aria-selected="${state.view === 'list'}" class="calendar-view-btn ${state.view === 'list' ? 'is-active' : ''}" data-cal-view="list">LISTA</button>
              <button type="button" role="tab" aria-selected="${state.view === 'upcoming'}" class="calendar-view-btn ${state.view === 'upcoming' ? 'is-active' : ''}" data-cal-view="upcoming">NAJBLIŻSZE</button>
            </div>
          </div>
          ${bodyHtml}
        </div>
      `;
    }

    containerEl.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('[data-cal-action]');
      if (actionBtn) {
        const act = actionBtn.dataset.calAction;
        if (act === 'prev') shiftPeriod(-1);
        else if (act === 'next') shiftPeriod(1);
        else if (act === 'today') jumpToToday();
        return;
      }

      const viewBtn = e.target.closest('[data-cal-view]');
      if (viewBtn) {
        state.view = viewBtn.dataset.calView;
        render();
        return;
      }

      const dayBtn = e.target.closest('[data-cal-day]');
      if (dayBtn) {
        state.selectedDate = dayBtn.dataset.calDay;
        render();
        if (window.WKDevice.getState().isMobile) {
          const panel = containerEl.querySelector('#cal-day-panel');
          if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        if (typeof options.onDaySelect === 'function') {
          options.onDaySelect(state.selectedDate, getEventsForDay(state.selectedDate));
        }
      }
    });

    render();
    return { setEvents, jumpToToday, getState: () => ({ ...state }) };
  }

  window.WKCalendar = { mountCalendar };
})();
