/* ==========================================================================
   www34 — Widok: Trasa i wizyty (plan dnia, check-in, raporty, nawigacja, ICS)
   ========================================================================== */

import {
  OUTCOMES, checkInVisit, clientAddress, getClient, getClientsMap, getState,
  getVisitsByDate, moveVisit, setVisitStatus,
} from '../store.js';
import {
  MONTHS_SHORT, WEEKDAYS_SHORT, addDays, addMinutesToHM, downloadFile,
  escapeHtml, formatDateShort, formatPLN, icon, mapsUrl, telHref, todayISO,
  visitsToICS,
} from '../utils.js';
import { openClientDetail, openVisitForm, openVisitReport } from '../forms.js';
import { confirmDialog, showToast } from '../modals.js';

let selectedDate = todayISO();

const STATUS_BADGE = {
  planned: '<span class="badge badge--info">Zaplanowana</span>',
  in_progress: '<span class="badge badge--accent"><span class="dot"></span>W toku</span>',
  done: '<span class="badge badge--success">Zakończona</span>',
  cancelled: '<span class="badge badge--outline">Odwołana</span>',
};

function visitCardHTML(v, idx, total) {
  const c = getClient(v.clientId);
  const addr = v.address || clientAddress(c);
  const endTime = addMinutesToHM(v.time, v.durationMin || 45);
  const isDone = v.status === 'done';
  const isActive = v.status === 'in_progress';
  const cls = `visit-card${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}${v.status === 'cancelled' ? ' is-cancelled' : ''}`;
  const outcome = v.report?.outcome ? OUTCOMES[v.report.outcome] : null;

  return `
    <article class="${cls}" data-visit-id="${v.id}">
      <div class="visit-card__time">
        <span class="visit-card__stop">${isDone ? icon('check', 'icon icon--sm') : idx + 1}</span>
        <strong>${escapeHtml(v.time)}</strong>
        <small>do ${escapeHtml(endTime)}</small>
      </div>
      <div class="visit-card__body">
        <div class="visit-card__head">
          <div style="min-width:0">
            <h3 class="visit-card__client">
              <button type="button" data-act="client" data-id="${v.clientId}">${escapeHtml(c?.name || 'Klient')}</button>
            </h3>
            <p class="visit-card__purpose">${escapeHtml(v.purpose || 'Spotkanie handlowe')}</p>
          </div>
          <div class="btn-row" style="gap:6px">
            ${c ? `<span class="seg-badge seg-${escapeHtml(c.segment)}" title="Segment ${escapeHtml(c.segment)} · ${escapeHtml(c.industry || '')}">${escapeHtml(c.segment)}</span>` : ''}
            ${STATUS_BADGE[v.status] || ''}
          </div>
        </div>

        <div class="visit-card__address">
          ${addr ? `<span>${icon('pin')} ${escapeHtml(addr)}</span>` : ''}
          ${c?.contactPerson ? `<span>${icon('user')} ${escapeHtml(c.contactPerson)}</span>` : ''}
          ${v.km ? `<span>${icon('car')} ${v.km} km</span>` : ''}
        </div>

        ${isDone && v.report ? `
          <div class="visit-card__report">
            <div class="btn-row" style="justify-content:space-between;margin-bottom:5px">
              <span class="badge badge--${outcome?.tone === 'muted' ? 'outline' : outcome?.tone || 'accent'}">${outcome ? icon(outcome.icon) : ''} ${escapeHtml(outcome?.label || 'Raport')}</span>
              ${v.report.orderValue ? `<strong class="num text-success">${escapeHtml(formatPLN(v.report.orderValue))}</strong>` : ''}
            </div>
            ${v.report.summary ? `<p>${escapeHtml(v.report.summary)}</p>` : ''}
            ${v.report.nextStep ? `<p class="small muted" style="margin-top:5px"><strong>Następny krok:</strong> ${escapeHtml(v.report.nextStep)}${v.report.nextDate ? ` (${escapeHtml(formatDateShort(v.report.nextDate))})` : ''}</p>` : ''}
          </div>` : ''}

        <div class="visit-card__actions no-print">
          ${v.status === 'planned' ? `
            <button type="button" class="btn btn--sm btn--primary" data-act="start" data-id="${v.id}">${icon('play')} Rozpocznij</button>
            <button type="button" class="btn btn--sm btn--soft" data-act="report" data-id="${v.id}">${icon('check')} Raport</button>
          ` : ''}
          ${isActive ? `
            <button type="button" class="btn btn--sm btn--success" data-act="report" data-id="${v.id}">${icon('check')} Zakończ i dodaj raport</button>
          ` : ''}
          ${isDone ? `
            <button type="button" class="btn btn--sm btn--soft" data-act="report" data-id="${v.id}">${icon('edit')} Edytuj raport</button>
          ` : ''}
          ${v.status === 'cancelled' ? `
            <button type="button" class="btn btn--sm btn--soft" data-act="restore" data-id="${v.id}">${icon('refresh')} Przywróć do planu</button>
          ` : ''}

          ${!isDone && v.status !== 'cancelled' && addr ? `<a class="btn btn--sm btn--secondary" href="${escapeHtml(mapsUrl(addr))}" target="_blank" rel="noopener noreferrer">${icon('nav')} Nawiguj</a>` : ''}
          ${c?.phone && !isDone ? `<a class="btn btn--sm btn--secondary" href="${escapeHtml(telHref(c.phone))}" aria-label="Zadzwoń do ${escapeHtml(c.name)}">${icon('phone')}</a>` : ''}

          <span style="flex:1"></span>

          ${v.status === 'planned' ? `
            <button type="button" class="icon-btn icon-btn--bordered" style="width:32px;height:32px" data-act="move" data-dir="-1" data-id="${v.id}" ${idx === 0 ? 'disabled' : ''} aria-label="Przesuń wizytę wcześniej">${icon('chevron-up', 'icon icon--sm')}</button>
            <button type="button" class="icon-btn icon-btn--bordered" style="width:32px;height:32px" data-act="move" data-dir="1" data-id="${v.id}" ${idx === total - 1 ? 'disabled' : ''} aria-label="Przesuń wizytę później">${icon('chevron-down', 'icon icon--sm')}</button>
            <button type="button" class="icon-btn icon-btn--bordered" style="width:32px;height:32px" data-act="edit" data-id="${v.id}" aria-label="Edytuj wizytę">${icon('edit', 'icon icon--sm')}</button>
            <button type="button" class="icon-btn icon-btn--bordered" style="width:32px;height:32px" data-act="cancel" data-id="${v.id}" aria-label="Odwołaj wizytę">${icon('x', 'icon icon--sm')}</button>
          ` : ''}
          ${isDone ? `
            <button type="button" class="btn btn--sm btn--ghost" data-act="reopen" data-id="${v.id}" title="Cofnij zakończenie wizyty">${icon('refresh')} Cofnij</button>
          ` : ''}
        </div>
      </div>
    </article>`;
}

function renderContent(root) {
  const visits = getVisitsByDate(selectedDate);
  const today = todayISO();
  const state = getState();
  const activeVisits = visits.filter((v) => v.status !== 'cancelled');
  const doneCount = visits.filter((v) => v.status === 'done').length;
  const totalMin = activeVisits.reduce((s, v) => s + (Number(v.durationMin) || 45), 0);
  const totalKm = visits.reduce((s, v) => s + (Number(v.km) || 0), 0);
  const daySales = state.orders
    .filter((o) => o.date === selectedDate && o.status !== 'cancelled')
    .reduce((s, o) => s + (Number(o.valueNet) || 0), 0);

  const remaining = visits.filter((v) => ['planned', 'in_progress'].includes(v.status));
  const waypoints = remaining.slice(0, -1).map((v) => v.address || clientAddress(getClient(v.clientId))).filter(Boolean);
  const lastStop = remaining[remaining.length - 1];
  const fullRouteUrl = lastStop
    ? mapsUrl(lastStop.address || clientAddress(getClient(lastStop.clientId)), waypoints.slice(0, 8), state.settings.routeStartCity || '')
    : null;

  const subtitleEl = document.getElementById('view-subtitle');
  if (subtitleEl) subtitleEl.textContent = `Plan dnia: ${formatDateShort(selectedDate)}${selectedDate === today ? ' (dziś)' : ''} · ${doneCount}/${activeVisits.length} wizyt`;

  const content = root.querySelector('#route-content');
  content.innerHTML = `
    <section class="route-summary" aria-label="Podsumowanie dnia">
      <div class="route-summary__item">
        ${icon('route', 'icon icon--lg')}
        <div><strong>${doneCount} / ${activeVisits.length}</strong><small>zakończone wizyty</small></div>
      </div>
      <div class="route-summary__item">
        ${icon('clock', 'icon icon--lg')}
        <div><strong>${Math.floor(totalMin / 60)} h ${totalMin % 60 ? `${totalMin % 60} min` : ''}</strong><small>czas u klientów</small></div>
      </div>
      <div class="route-summary__item">
        ${icon('car', 'icon icon--lg')}
        <div><strong>${totalKm} km</strong><small>przejechany / planowany dystans</small></div>
      </div>
      <div class="route-summary__item">
        ${icon('wallet', 'icon icon--lg')}
        <div><strong>${escapeHtml(formatPLN(daySales))}</strong><small>sprzedaż zaksięgowana tego dnia</small></div>
      </div>
    </section>

    ${visits.length ? `
      <div class="timeline">
        ${visits.map((v, i) => visitCardHTML(v, i, visits.length)).join('')}
      </div>` : `
      <div class="card empty-state" style="padding:48px 20px">
        <div class="empty-state__icon">${icon('route')}</div>
        <strong>Brak wizyt w planie na ${escapeHtml(formatDateShort(selectedDate))}</strong>
        <p>Dodaj przystanek ręcznie albo przejdź do bazy klientów i wybierz firmy wymagające kontaktu.</p>
        <div class="btn-row" style="justify-content:center">
          <button type="button" class="btn btn--primary" data-act="add-visit">${icon('plus')} Zaplanuj wizytę</button>
          <a class="btn btn--secondary" href="#/klienci">${icon('clients')} Przejdź do klientów</a>
        </div>
      </div>`}
  `;

  const navRouteBtn = root.querySelector('#route-nav-all');
  if (navRouteBtn) {
    if (fullRouteUrl) {
      navRouteBtn.href = fullRouteUrl;
      navRouteBtn.removeAttribute('aria-disabled');
    } else {
      navRouteBtn.removeAttribute('href');
      navRouteBtn.setAttribute('aria-disabled', 'true');
    }
  }
}

export function renderRoute(root, params = {}) {
  if (params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)) selectedDate = params.date;
  else if (!params.keepDate) selectedDate = todayISO();

  const today = todayISO();
  const stripStart = selectedDate === today ? addDays(today, -2) : addDays(selectedDate, -3);

  root.innerHTML = `
    <div class="view-enter view-stack">
      <div class="view-toolbar no-print">
        <div class="view-toolbar__group">
          <div class="btn-row" style="gap:4px;flex-wrap:nowrap">
            <button type="button" class="icon-btn icon-btn--bordered" data-act="prev-day" aria-label="Poprzedni dzień">${icon('chevron-left')}</button>
            <button type="button" class="btn btn--secondary" data-act="today">Dziś</button>
            <button type="button" class="icon-btn icon-btn--bordered" data-act="next-day" aria-label="Następny dzień">${icon('chevron-right')}</button>
          </div>
          <label class="sr-only" for="route-date-picker">Wybierz datę trasy</label>
          <input type="date" class="input" id="route-date-picker" value="${selectedDate}" style="width:auto;min-height:38px">
        </div>
        <div class="view-toolbar__group">
          <a id="route-nav-all" class="btn btn--secondary" target="_blank" rel="noopener noreferrer">${icon('nav')} Nawiguj całą trasę</a>
          <button type="button" class="btn btn--secondary" data-act="ics" title="Pobierz plik kalendarza z alarmami 30 min przed wizytą">${icon('calendar')} Do kalendarza (.ics)</button>
          <button type="button" class="btn btn--secondary" data-act="print">${icon('printer')} <span class="no-print-label">Drukuj</span></button>
          <button type="button" class="btn btn--primary" data-act="add-visit">${icon('plus')} Wizyta</button>
        </div>
      </div>

      <div class="date-strip no-print" id="route-date-strip" role="group" aria-label="Szybki wybór dnia">
        ${Array.from({ length: 7 }, (_, i) => {
          const iso = addDays(stripStart, i);
          const d = new Date(`${iso}T12:00:00`);
          const count = getVisitsByDate(iso).filter((v) => v.status !== 'cancelled').length;
          return `
            <button type="button" class="date-pill" data-act="pick-day" data-date="${iso}" aria-pressed="${iso === selectedDate}">
              <small>${iso === today ? 'DZIŚ' : WEEKDAYS_SHORT[d.getDay()]}</small>
              <strong>${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}</strong>
              <em>${count ? `${count} wizyt` : 'wolne'}</em>
            </button>`;
        }).join('')}
      </div>

      <div id="route-content"></div>
    </div>`;

  renderContent(root);

  root.onclick = async (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    if (el.getAttribute('aria-disabled') === 'true') {
      e.preventDefault();
      showToast('Brak zaplanowanych wizyt do nawigacji w tym dniu.', 'info');
      return;
    }
    const { act, id, dir, date } = el.dataset;
    if (act === 'prev-day' || act === 'next-day' || act === 'today' || act === 'pick-day') {
      selectedDate = act === 'today' ? todayISO() : act === 'pick-day' ? date : addDays(selectedDate, act === 'prev-day' ? -1 : 1);
      renderRoute(root, { date: selectedDate });
    } else if (act === 'add-visit') {
      openVisitForm(null, { date: selectedDate });
    } else if (act === 'start') {
      checkInVisit(id);
      showToast('Rozpoczęto wizytę — zapisano godzinę wejścia.', 'info');
    } else if (act === 'report') {
      openVisitReport(id);
    } else if (act === 'client') {
      openClientDetail(id);
    } else if (act === 'edit') {
      openVisitForm(id);
    } else if (act === 'move') {
      moveVisit(id, Number(dir));
    } else if (act === 'restore') {
      setVisitStatus(id, 'planned');
      showToast('Przywrócono wizytę do planu.');
    } else if (act === 'cancel') {
      const ok = await confirmDialog({
        title: 'Odwołać wizytę?',
        message: 'Wizyta zostanie oznaczona jako odwołana i nie będzie wliczana do aktywnej trasy. Możesz ją później przywrócić lub przełożyć w edycji.',
        confirmLabel: 'Odwołaj wizytę',
      });
      if (ok) {
        setVisitStatus(id, 'cancelled');
        showToast('Odwołano wizytę.');
      }
    } else if (act === 'reopen') {
      const ok = await confirmDialog({
        title: 'Cofnąć zakończenie wizyty?',
        message: 'Raport z wizyty zostanie usunięty, a wizyta wróci do planu. Już zaksięgowane zamówienia i zadania pozostaną bez zmian.',
        confirmLabel: 'Przywróć do planu',
      });
      if (ok) {
        setVisitStatus(id, 'planned');
        showToast('Wizyta wróciła do planu.');
      }
    } else if (act === 'ics') {
      const visits = getVisitsByDate(selectedDate).filter((v) => v.status !== 'cancelled');
      if (!visits.length) {
        showToast('Brak wizyt do wyeksportowania w tym dniu.', 'info');
        return;
      }
      const ics = visitsToICS(visits, getClientsMap(), getState().settings.repName);
      downloadFile(`trasa-${selectedDate}.ics`, ics, 'text/calendar;charset=utf-8');
      showToast(`Pobrano kalendarz (.ics) z ${visits.length} wizytami i alarmami.`);
    } else if (act === 'print') {
      window.print();
    }
  };

  const datePicker = root.querySelector('#route-date-picker');
  if (datePicker) {
    datePicker.onchange = () => {
      if (datePicker.value) {
        selectedDate = datePicker.value;
        renderRoute(root, { date: selectedDate });
      }
    };
  }
}

export function refreshRoute(root) {
  const content = root?.querySelector('#route-content');
  if (!content) return;
  const picker = root.querySelector('#route-date-picker');
  if (picker) picker.value = selectedDate;
  const strip = root.querySelector('#route-date-strip');
  if (strip) {
    const today = todayISO();
    const stripStart = selectedDate === today ? addDays(today, -2) : addDays(selectedDate, -3);
    strip.innerHTML = Array.from({ length: 7 }, (_, i) => {
      const iso = addDays(stripStart, i);
      const d = new Date(`${iso}T12:00:00`);
      const count = getVisitsByDate(iso).filter((v) => v.status !== 'cancelled').length;
      return `
        <button type="button" class="date-pill" data-act="pick-day" data-date="${iso}" aria-pressed="${iso === selectedDate}">
          <small>${iso === today ? 'DZIŚ' : WEEKDAYS_SHORT[d.getDay()]}</small>
          <strong>${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}</strong>
          <em>${count ? `${count} wizyt` : 'wolne'}</em>
        </button>`;
    }).join('');
  }
  renderContent(root);
}
