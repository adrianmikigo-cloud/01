/* ==========================================================================
   www34 — Widok: Zamówienia i dokumenty (v2: jednostki branżowe + druk PDF)
   ========================================================================== */

import {
  ORDER_STATUSES, getActiveDomain, getClient, getMonthStats, getState, saveOrder,
} from '../store.js';
import {
  addMonthsKey, debounce, downloadFile, escapeHtml, formatDateShort,
  formatMonthYear, formatPLN, icon, monthKey, normalizeSearch, toCSV, todayISO,
} from '../utils.js';
import { openClientDetail, openOrderForm, openQuotePreviewModal } from '../forms.js';
import { showToast } from '../modals.js';

const SOURCES = { visit: 'Wizyta', phone: 'Telefon', email: 'E-mail', offer: 'Oferta' };

const ui = {
  period: 'month', // month | prev | all
  status: 'all',
  q: '',
};

function filteredOrders() {
  const { orders } = getState();
  const curMk = monthKey(todayISO());
  const prevMk = addMonthsKey(curMk, -1);
  const nq = normalizeSearch(ui.q);
  return orders.filter((o) => {
    if (ui.period === 'month' && !o.date.startsWith(curMk)) return false;
    if (ui.period === 'prev' && !o.date.startsWith(prevMk)) return false;
    if (ui.status !== 'all' && o.status !== ui.status) return false;
    if (nq) {
      const c = getClient(o.clientId);
      const hay = normalizeSearch([o.number, c?.name || '', c?.city || '', o.note || ''].join(' '));
      if (!hay.includes(nq)) return false;
    }
    return true;
  }).sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number));
}

function renderList(root) {
  const dom = getActiveDomain();
  const list = filteredOrders();
  const active = list.filter((o) => o.status !== 'cancelled');
  const sum = active.reduce((s, o) => s + (Number(o.valueNet) || 0), 0);
  const sumUnits = active.reduce((s, o) => s + (Number(o.simUnits) || 0), 0);
  const avg = active.length ? sum / active.length : 0;

  const sEl = root.querySelector('#ord-sum');
  const uEl = root.querySelector('#ord-units');
  const aEl = root.querySelector('#ord-avg');
  const cEl = root.querySelector('#ord-cnt');
  if (sEl) sEl.textContent = formatPLN(sum);
  if (uEl) uEl.textContent = `${sumUnits} ${dom.unitMetric.unit}`;
  if (aEl) aEl.textContent = formatPLN(avg);
  if (cEl) cEl.textContent = `${active.length} aktywnych`;

  const wrap = root.querySelector('#orders-wrap');
  if (!wrap) return;
  if (!list.length) {
    wrap.innerHTML = `
      <div class="card empty-state" style="padding:46px 20px">
        <div class="empty-state__icon">${icon('orders')}</div>
        <strong>Brak zamówień w tym widoku</strong>
        <p>Dodaj zamówienie ręcznie lub złóż je z katalogu SKU z kalkulatorem rabatów.</p>
        <div class="btn-row" style="justify-content:center">
          <a href="#/katalog" class="btn btn--soft btn--sm">${icon('cart')} Z katalogu SKU</a>
          <button type="button" class="btn btn--primary btn--sm" data-act="new">${icon('plus')} Szybkie zamówienie</button>
        </div>
      </div>`;
    return;
  }

  wrap.innerHTML = `
    <div class="card table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Numer / data</th>
            <th>${escapeHtml(dom.terminology.clientLabel)}</th>
            <th>Źródło / uwagi</th>
            <th class="num-cell">${escapeHtml(dom.unitMetric.unit)}</th>
            <th>Status</th>
            <th class="num-cell">Wartość netto</th>
            <th class="no-print"><span class="sr-only">Akcje</span></th>
          </tr>
        </thead>
        <tbody>
          ${list.map((o) => {
            const c = getClient(o.clientId);
            const isCanc = o.status === 'cancelled';
            return `
              <tr style="${isCanc ? 'opacity:.58' : ''}">
                <td>
                  <div class="mono small strong">${escapeHtml(o.number)}</div>
                  <div class="tiny muted">${escapeHtml(formatDateShort(o.date))}</div>
                </td>
                <td>
                  <button type="button" class="strong small" style="background:none;border:0;padding:0;color:inherit;font:inherit;text-align:left" data-open-client="${o.clientId}">
                    ${escapeHtml(c?.name || 'Punkt usunięty')}
                  </button>
                  <div class="tiny muted">${escapeHtml(c?.city || '')}</div>
                </td>
                <td>
                  <span class="badge" style="min-height:19px;font-size:10px">${SOURCES[o.source] || 'Inne'}</span>
                  ${o.note ? `<div class="tiny muted truncate" style="max-width:220px;margin-top:2px" title="${escapeHtml(o.note)}">${escapeHtml(o.note)}</div>` : ''}
                </td>
                <td class="num-cell small">${o.simUnits ? `<strong>${o.simUnits}</strong>` : '<span class="faint">—</span>'}</td>
                <td>
                  <select class="select" data-status-order="${o.id}" aria-label="Status ${escapeHtml(o.number)}" style="min-height:28px;padding:2px 24px 2px 8px;font-size:11.5px;width:auto">
                    ${Object.entries(ORDER_STATUSES).map(([k, v]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${v.label}</option>`).join('')}
                  </select>
                </td>
                <td class="num-cell strong ${isCanc ? 'muted' : ''}" style="${isCanc ? 'text-decoration:line-through' : ''}">
                  ${escapeHtml(formatPLN(o.valueNet))}
                </td>
                <td class="no-print">
                  <div class="btn-row" style="justify-content:flex-end;flex-wrap:nowrap;gap:3px">
                    <button type="button" class="icon-btn" style="width:28px;height:28px" data-print-order="${o.id}" aria-label="Drukuj potwierdzenie PDF" title="Podgląd / drukuj PDF">${icon('printer', 'icon icon--sm')}</button>
                    <button type="button" class="icon-btn" style="width:28px;height:28px" data-edit-order="${o.id}" aria-label="Edytuj zamówienie">${icon('edit', 'icon icon--sm')}</button>
                  </div>
                </td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;
}

export function renderOrders(root) {
  const dom = getActiveDomain();
  const stats = getMonthStats();
  const curLabel = formatMonthYear(todayISO()).split(' ')[0];

  root.innerHTML = `
    <div class="view-enter view-stack">
      <section class="grid-kpi" style="grid-template-columns:repeat(auto-fit,minmax(175px,1fr))">
        <div class="card kpi"><div class="kpi__label">Suma w widoku (netto)</div><div class="kpi__value" id="ord-sum">—</div><div class="kpi__foot"><span id="ord-cnt">—</span></div></div>
        <div class="card kpi"><div class="kpi__label">${escapeHtml(dom.unitMetric.shortLabel)}</div><div class="kpi__value" id="ord-units">—</div><div class="kpi__foot"><span>Cel m-ca: ${stats.unitTarget} ${escapeHtml(dom.unitMetric.unit)}</span></div></div>
        <div class="card kpi"><div class="kpi__label">Średni koszyk</div><div class="kpi__value" id="ord-avg">—</div><div class="kpi__foot"><span>Aktywne zamówienia</span></div></div>
        <div class="card kpi"><div class="kpi__label">Prowizja + bonus (${escapeHtml(curLabel)})</div><div class="kpi__value text-success">${escapeHtml(formatPLN(stats.totalEarnings))}</div><div class="kpi__foot"><span>Prowizja ${getState().settings.commissionRate}%</span></div></div>
      </section>

      <div class="view-toolbar no-print">
        <div class="view-toolbar__group" style="flex:1;min-width:min(100%,300px)">
          <div class="segmented" role="group" aria-label="Okres">
            <button type="button" data-period="month" aria-selected="${ui.period === 'month'}">Ten mies.</button>
            <button type="button" data-period="prev" aria-selected="${ui.period === 'prev'}">Poprzedni</button>
            <button type="button" data-period="all" aria-selected="${ui.period === 'all'}">Wszystkie</button>
          </div>
          <div class="search-input-wrap" style="max-width:260px">
            ${icon('search')}
            <input type="search" class="input" id="ord-search" placeholder="Nr, klient, uwaga…" value="${escapeHtml(ui.q)}" aria-label="Szukaj zamówienia">
          </div>
        </div>
        <div class="view-toolbar__group">
          <button type="button" class="btn btn--secondary btn--sm" data-act="csv">${icon('download')} CSV</button>
          <a href="#/katalog" class="btn btn--soft btn--sm">${icon('cart')} Z katalogu</a>
          <button type="button" class="btn btn--primary" data-act="new">${icon('plus')} Nowe</button>
        </div>
      </div>

      <div class="view-toolbar__group no-print">
        <button type="button" class="chip" data-ost="all" aria-pressed="${ui.status === 'all'}">Wszystkie statusy</button>
        ${Object.entries(ORDER_STATUSES).map(([k, v]) => `<button type="button" class="chip" data-ost="${k}" aria-pressed="${ui.status === k}">${v.label}</button>`).join('')}
      </div>

      <div id="orders-wrap"></div>
    </div>`;

  renderList(root);

  const search = root.querySelector('#ord-search');
  search.addEventListener('input', debounce(() => { ui.q = search.value; renderList(root); }, 120));

  root.onchange = (e) => {
    const sel = e.target.closest('[data-status-order]');
    if (sel) {
      saveOrder({ status: sel.value }, sel.dataset.statusOrder);
      showToast(`Zmieniono status na: ${ORDER_STATUSES[sel.value]?.label || sel.value}`);
    }
  };

  root.onclick = (e) => {
    const pBtn = e.target.closest('[data-period]');
    if (pBtn) {
      ui.period = pBtn.dataset.period;
      root.querySelectorAll('[data-period]').forEach((b) => b.setAttribute('aria-selected', String(b === pBtn)));
      renderList(root);
      return;
    }
    const stBtn = e.target.closest('[data-ost]');
    if (stBtn) {
      ui.status = stBtn.dataset.ost;
      root.querySelectorAll('[data-ost]').forEach((b) => b.setAttribute('aria-pressed', String(b === stBtn)));
      renderList(root);
      return;
    }
    const openCli = e.target.closest('[data-open-client]');
    if (openCli) { openClientDetail(openCli.dataset.openClient); return; }
    const ed = e.target.closest('[data-edit-order]');
    if (ed) { openOrderForm(ed.dataset.editOrder); return; }
    const pr = e.target.closest('[data-print-order]');
    if (pr) {
      const o = getState().orders.find((x) => x.id === pr.dataset.printOrder);
      if (!o) return;
      openQuotePreviewModal({
        type: 'POTWIERDZENIE ZAMÓWIENIA',
        number: o.number,
        date: o.date,
        paymentDays: o.paymentDays ?? 14,
        discountPct: o.discountPct || 0,
        client: getClient(o.clientId),
        note: o.note,
        lines: o.items || [],
        totalNet: o.valueNet,
        totalGross: o.valueGross,
      });
      return;
    }
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'new') openOrderForm();
    else if (act === 'csv') {
      const rows = filteredOrders().map((o) => [
        o.number, o.date, getClient(o.clientId)?.name || '', o.valueNet,
        o.simUnits || 0, ORDER_STATUSES[o.status]?.label || o.status,
        SOURCES[o.source] || o.source, o.note || '',
      ]);
      downloadFile(
        `zamowienia-${dom.id}.csv`,
        toCSV(['Numer', 'Data', dom.terminology.clientLabel, 'Wartość netto PLN', dom.unitMetric.shortLabel, 'Status', 'Źródło', 'Uwagi'], rows),
        'text/csv;charset=utf-8',
      );
      showToast(`Wyeksportowano ${rows.length} zamówień do CSV.`);
    }
  };
}
