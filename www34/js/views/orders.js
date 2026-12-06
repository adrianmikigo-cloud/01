/* ==========================================================================
   www34 — Widok: Zamówienia i sprzedaż (realizacja celu, prowizja, historia)
   ========================================================================== */

import {
  ORDER_STATUSES, getClient, getMonthStats, getState, saveOrder,
} from '../store.js';
import { salesBarChart } from '../charts.js';
import {
  MONTHS_SHORT, addMonths, clamp, debounce, downloadFile, escapeHtml,
  formatCompactPLN, formatDateShort, formatMonthYear, formatPLN, formatPct,
  icon, monthKey, normalizeSearch, startOfMonth, todayISO, toCSV, toISODate,
} from '../utils.js';
import { openClientDetail, openOrderForm } from '../forms.js';
import { showToast } from '../modals.js';

const ui = {
  month: startOfMonth(todayISO()),
  q: '',
  status: 'all',
};

const SOURCES = {
  visit: 'Wizyta',
  phone: 'Telefon',
  email: 'E-mail',
  offer: 'Oferta',
};

function chartSeries(endMonthISO) {
  const target = Number(getState().settings.monthlyTarget) || 0;
  const currentKey = monthKey(todayISO());
  return Array.from({ length: 6 }, (_, i) => {
    const d = addMonths(endMonthISO, i - 5);
    const iso = toISODate(d);
    const st = getMonthStats(iso);
    return {
      label: MONTHS_SHORT[d.getMonth()],
      fullLabel: formatMonthYear(iso),
      value: st.sales,
      target,
      isCurrent: monthKey(iso) === currentKey,
    };
  });
}

function renderTable(root) {
  const mk = monthKey(ui.month);
  const nq = normalizeSearch(ui.q);
  const rate = (Number(getState().settings.commissionRate) || 0) / 100;
  const orders = getState().orders
    .filter((o) => {
      if (!o.date.startsWith(mk)) return false;
      if (ui.status !== 'all' && o.status !== ui.status) return false;
      if (nq) {
        const c = getClient(o.clientId);
        const hay = normalizeSearch([o.number, c?.name || '', o.note || ''].join(' '));
        if (!hay.includes(nq)) return false;
      }
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number));

  const sum = orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.valueNet, 0);
  const container = root.querySelector('#orders-table-wrap');
  const summary = root.querySelector('#orders-filter-summary');
  if (summary) {
    summary.textContent = `${orders.length} ${orders.length === 1 ? 'zamówienie' : 'zamówienia'} · suma netto: ${formatPLN(sum)}`;
  }

  if (!orders.length) {
    container.innerHTML = `
      <div class="empty-state" style="padding:40px 16px">
        <div class="empty-state__icon">${icon('orders')}</div>
        <strong>Brak zamówień w tym widoku</strong>
        <p>Zmień filtry lub dodaj pierwsze zamówienie dla miesiąca ${escapeHtml(formatMonthYear(ui.month))}.</p>
        <button type="button" class="btn btn--primary btn--sm" data-act="new">${icon('plus')} Dodaj zamówienie</button>
      </div>`;
    return;
  }

  container.innerHTML = `
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Numer / data</th>
            <th>Klient i asortyment</th>
            <th>Źródło</th>
            <th>Status</th>
            <th class="num-cell">Wartość netto</th>
            <th class="num-cell">Prowizja</th>
            <th><span class="sr-only">Akcje</span></th>
          </tr>
        </thead>
        <tbody>
          ${orders.map((o) => {
            const c = getClient(o.clientId);
            const st = ORDER_STATUSES[o.status] || ORDER_STATUSES.new;
            return `
              <tr class="is-clickable" style="${o.status === 'cancelled' ? 'opacity:.6' : ''}">
                <td>
                  <div class="mono small strong">${escapeHtml(o.number)}</div>
                  <div class="tiny muted">${escapeHtml(formatDateShort(o.date))}</div>
                </td>
                <td>
                  <button type="button" class="strong" style="background:none;border:0;padding:0;text-align:left;color:inherit" data-act="client" data-id="${o.clientId}">${escapeHtml(c?.name || 'Klient')}</button>
                  ${o.note ? `<div class="small muted">${escapeHtml(o.note)}</div>` : ''}
                </td>
                <td><span class="badge">${escapeHtml(SOURCES[o.source] || o.source)}</span></td>
                <td>
                  <select class="select" data-order-status="${o.id}" aria-label="Status zamówienia ${escapeHtml(o.number)}" style="min-height:32px;padding:4px 8px;font-size:12px;width:auto;color:var(--${st.tone === 'outline' ? 'text' : st.tone})">
                    ${Object.entries(ORDER_STATUSES).map(([k, v]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${v.label}</option>`).join('')}
                  </select>
                </td>
                <td class="num-cell strong">${escapeHtml(formatPLN(o.valueNet))}</td>
                <td class="num-cell text-success">${o.status === 'cancelled' ? '—' : escapeHtml(formatPLN(o.valueNet * rate))}</td>
                <td>
                  <button type="button" class="btn btn--sm btn--ghost" data-act="edit" data-id="${o.id}">${icon('edit')} Edytuj</button>
                </td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;
}

export function renderOrders(root) {
  const stats = getMonthStats(ui.month);
  const isCurrentMonth = monthKey(ui.month) === monthKey(todayISO());
  const avg = stats.ordersCount ? stats.sales / stats.ordersCount : 0;

  root.innerHTML = `
    <div class="view-enter view-stack">
      <div class="view-toolbar no-print">
        <div class="view-toolbar__group">
          <div class="btn-row" style="gap:4px;flex-wrap:nowrap">
            <button type="button" class="icon-btn icon-btn--bordered" data-act="prev-month" aria-label="Poprzedni miesiąc">${icon('chevron-left')}</button>
            <strong style="min-width:145px;text-align:center;font-size:14px">${escapeHtml(formatMonthYear(ui.month))}</strong>
            <button type="button" class="icon-btn icon-btn--bordered" data-act="next-month" aria-label="Następny miesiąc">${icon('chevron-right')}</button>
          </div>
          ${!isCurrentMonth ? `<button type="button" class="btn btn--secondary btn--sm" data-act="this-month">Bieżący miesiąc</button>` : ''}
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn--secondary" data-act="csv">${icon('download')} CSV miesiąca</button>
          <button type="button" class="btn btn--primary" data-act="new">${icon('plus')} Nowe zamówienie</button>
        </div>
      </div>

      <section class="grid-kpi" aria-label="Wyniki wybranego miesiąca">
        <article class="card kpi">
          <div class="kpi__top"><span class="kpi__label">Sprzedaż netto</span><span class="kpi__icon">${icon('trend')}</span></div>
          <div class="kpi__value">${escapeHtml(formatPLN(stats.sales))}</div>
          <div class="progress progress--sm" style="margin-top:10px"><span style="transform:scaleX(${clamp(stats.pct / 100, 0, 1).toFixed(3)})"></span></div>
          <div class="kpi__foot"><span><strong class="text-accent">${formatPct(stats.pct, 1)}</strong> celu (${escapeHtml(formatCompactPLN(stats.target))})</span></div>
        </article>
        <article class="card kpi">
          <div class="kpi__top"><span class="kpi__label">Szacowana prowizja</span><span class="kpi__icon kpi__icon--success">${icon('wallet')}</span></div>
          <div class="kpi__value">${escapeHtml(formatPLN(stats.commission))}</div>
          <div class="kpi__foot"><span>Stawka ${escapeHtml(String(getState().settings.commissionRate))}% od sprzedaży netto</span></div>
        </article>
        <article class="card kpi">
          <div class="kpi__top"><span class="kpi__label">Liczba zamówień</span><span class="kpi__icon kpi__icon--info">${icon('orders')}</span></div>
          <div class="kpi__value">${stats.ordersCount}</div>
          <div class="kpi__foot"><span>Aktywne i zrealizowane (bez anulowanych)</span></div>
        </article>
        <article class="card kpi">
          <div class="kpi__top"><span class="kpi__label">Średnia wartość koszyka</span><span class="kpi__icon kpi__icon--warning">${icon('briefcase')}</span></div>
          <div class="kpi__value">${escapeHtml(formatCompactPLN(avg))}</div>
          <div class="kpi__foot"><span>Na jedno zamówienie w tym miesiącu</span></div>
        </article>
      </section>

      <section class="card" aria-labelledby="orders-chart-title">
        <div class="card__head">
          <div>
            <h2 class="card__title" id="orders-chart-title">${icon('reports')} Sprzedaż względem celu — ostatnie 6 miesięcy</h2>
            <p class="card__subtitle">Przerywana linia pokazuje Twój miesięczny cel netto</p>
          </div>
        </div>
        <div class="card__body">
          ${salesBarChart(chartSeries(ui.month), { height: 215 })}
        </div>
      </section>

      <section class="card" aria-labelledby="orders-list-title">
        <div class="card__head" style="flex-wrap:wrap">
          <div>
            <h2 class="card__title" id="orders-list-title">${icon('orders')} Rejestr zamówień</h2>
            <p class="card__subtitle" id="orders-filter-summary"></p>
          </div>
          <div class="view-toolbar__group no-print">
            <div class="search-input-wrap" style="min-width:190px;flex:0 1 240px">
              ${icon('search')}
              <input type="search" class="input" id="orders-search" placeholder="Numer, klient, opis…" value="${escapeHtml(ui.q)}" aria-label="Szukaj zamówień">
            </div>
            <select class="select" id="orders-status" aria-label="Filtruj status" style="width:auto;min-height:38px">
              <option value="all">Wszystkie statusy</option>
              ${Object.entries(ORDER_STATUSES).map(([k, v]) => `<option value="${k}" ${ui.status === k ? 'selected' : ''}>${v.label}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="card__body card__body--flush" id="orders-table-wrap" style="border-radius:0 0 var(--r-lg) var(--r-lg);overflow:hidden"></div>
      </section>
    </div>`;

  renderTable(root);

  const search = root.querySelector('#orders-search');
  search.addEventListener('input', debounce(() => {
    ui.q = search.value;
    renderTable(root);
  }, 120));

  root.querySelector('#orders-status').addEventListener('change', (e) => {
    ui.status = e.target.value;
    renderTable(root);
  });

  root.onclick = (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const { act, id } = btn.dataset;
    if (act === 'prev-month') {
      ui.month = toISODate(addMonths(ui.month, -1));
      renderOrders(root);
    } else if (act === 'next-month') {
      ui.month = toISODate(addMonths(ui.month, 1));
      renderOrders(root);
    } else if (act === 'this-month') {
      ui.month = startOfMonth(todayISO());
      renderOrders(root);
    } else if (act === 'new') {
      openOrderForm(null, { date: ui.month });
    } else if (act === 'edit') {
      openOrderForm(id);
    } else if (act === 'client') {
      openClientDetail(id);
    } else if (act === 'csv') {
      const mk = monthKey(ui.month);
      const rows = getState().orders
        .filter((o) => o.date.startsWith(mk))
        .map((o) => [
          o.number, o.date, getClient(o.clientId)?.name || '', o.note || '',
          SOURCES[o.source] || o.source, ORDER_STATUSES[o.status]?.label || o.status,
          o.valueNet, o.status === 'cancelled' ? 0 : Math.round(o.valueNet * ((Number(getState().settings.commissionRate) || 0) / 100) * 100) / 100,
        ]);
      downloadFile(
        `zamowienia-${mk}.csv`,
        toCSV(['Numer', 'Data', 'Klient', 'Opis', 'Źródło', 'Status', 'Netto PLN', 'Prowizja PLN'], rows),
        'text/csv;charset=utf-8',
      );
      showToast(`Wyeksportowano ${rows.length} zamówień do CSV.`);
    }
  };

  root.onchange = (e) => {
    const sel = e.target.closest('[data-order-status]');
    if (!sel) return;
    const o = getState().orders.find((x) => x.id === sel.dataset.orderStatus);
    if (!o) return;
    saveOrder({ ...o, status: sel.value }, o.id);
    showToast(`Zmieniono status ${o.number} na: ${ORDER_STATUSES[sel.value]?.label}`);
  };
}

export function refreshOrders(root) {
  renderOrders(root);
}
