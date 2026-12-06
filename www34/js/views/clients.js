/* ==========================================================================
   www34 — Widok: Klienci B2B (baza kontrahentów, segmenty, cykl kontaktu)
   ========================================================================== */

import {
  CLIENT_STATUSES, clientAddress, getClientStats, getState,
} from '../store.js';
import {
  debounce, downloadFile, escapeHtml, formatCompactPLN, formatDateShort,
  formatPLN, icon, initials, normalizeSearch, telHref, toCSV,
} from '../utils.js';
import { openClientDetail, openClientForm, openVisitForm } from '../forms.js';
import { showToast } from '../modals.js';

const ui = {
  q: '',
  filter: 'all',
  city: 'all',
  sort: 'stale',
  view: 'cards',
};

const FILTERS = [
  { id: 'all', label: 'Wszyscy' },
  { id: 'stale', label: 'Wymagają kontaktu' },
  { id: 'A', label: 'Segment A' },
  { id: 'B', label: 'Segment B' },
  { id: 'C', label: 'Segment C' },
  { id: 'prospect', label: 'Prospekty' },
  { id: 'dormant', label: 'Uśpieni' },
];

function filteredClients() {
  const { clients } = getState();
  const nq = normalizeSearch(ui.q);
  const enriched = clients.map((c) => ({ c, s: getClientStats(c.id) }));

  const list = enriched.filter(({ c, s }) => {
    if (ui.filter === 'stale' && !s.isStale) return false;
    if (['A', 'B', 'C'].includes(ui.filter) && c.segment !== ui.filter) return false;
    if (['prospect', 'dormant', 'active'].includes(ui.filter) && c.status !== ui.filter) return false;
    if (ui.city !== 'all' && c.city !== ui.city) return false;
    if (nq) {
      const hay = normalizeSearch([c.name, c.city, c.nip, c.contactPerson, c.industry, c.email, c.street].join(' '));
      if (!hay.includes(nq)) return false;
    }
    return true;
  });

  list.sort((a, b) => {
    if (ui.sort === 'name') return a.c.name.localeCompare(b.c.name, 'pl');
    if (ui.sort === 'sales') return b.s.totalSales - a.s.totalSales;
    if (ui.sort === 'segment') return a.c.segment.localeCompare(b.c.segment) || b.s.totalSales - a.s.totalSales;
    // stale: najpierw wymagający kontaktu, potem najstarsza data kontaktu
    const av = a.s.lastContact || '0000-00-00';
    const bv = b.s.lastContact || '0000-00-00';
    if (a.s.isStale !== b.s.isStale) return a.s.isStale ? -1 : 1;
    return av.localeCompare(bv);
  });

  return list;
}

function contactLabel(s) {
  if (s.daysSinceContact === null) return 'Brak kontaktu';
  if (s.daysSinceContact === 0) return 'Dziś';
  if (s.daysSinceContact === 1) return 'Wczoraj';
  return `${s.daysSinceContact} dni temu`;
}

function renderList(root) {
  const list = filteredClients();
  const container = root.querySelector('#clients-list');
  const countEl = root.querySelector('#clients-count');
  if (!container) return;

  if (countEl) {
    countEl.textContent = `${list.length} ${list.length === 1 ? 'firma' : list.length < 5 ? 'firmy' : 'firm'}`;
  }

  root.querySelectorAll('[data-filter]').forEach((btn) => {
    const f = btn.dataset.filter;
    const allCount = getState().clients.filter((c) => {
      const s = getClientStats(c.id);
      if (f === 'all') return true;
      if (f === 'stale') return s.isStale;
      if (['A', 'B', 'C'].includes(f)) return c.segment === f;
      return c.status === f;
    }).length;
    btn.setAttribute('aria-pressed', String(ui.filter === f));
    const badge = btn.querySelector('.count');
    if (badge) badge.textContent = allCount;
  });

  if (!list.length) {
    container.innerHTML = `
      <div class="card empty-state" style="padding:44px 20px">
        <div class="empty-state__icon">${icon('search')}</div>
        <strong>Brak klientów spełniających kryteria</strong>
        <p>Zmień wyszukiwaną frazę lub filtry, albo dodaj nowego kontrahenta.</p>
        <div class="btn-row" style="justify-content:center">
          <button type="button" class="btn btn--secondary btn--sm" data-act="clear-filters">Wyczyść filtry</button>
          <button type="button" class="btn btn--primary btn--sm" data-act="new-client">${icon('plus')} Nowy klient</button>
        </div>
      </div>`;
    return;
  }

  if (ui.view === 'table') {
    container.innerHTML = `
      <div class="card table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Firma</th>
              <th>Segm.</th>
              <th>Osoba kontaktowa</th>
              <th>Ostatni kontakt</th>
              <th class="num-cell">Sprzedaż (mies.)</th>
              <th class="num-cell">Otwarte oferty</th>
              <th><span class="sr-only">Akcje</span></th>
            </tr>
          </thead>
          <tbody>
            ${list.map(({ c, s }) => `
              <tr class="is-clickable">
                <td>
                  <button type="button" class="strong" style="background:none;border:0;padding:0;text-align:left;color:inherit" data-act="open" data-id="${c.id}">${escapeHtml(c.name)}</button>
                  <div class="small muted">${escapeHtml(c.city || '—')}${c.industry ? ` · ${escapeHtml(c.industry)}` : ''}</div>
                </td>
                <td><span class="seg-badge seg-${escapeHtml(c.segment)}">${escapeHtml(c.segment)}</span></td>
                <td>
                  <div>${escapeHtml(c.contactPerson || '—')}</div>
                  ${c.phone ? `<a class="small text-accent" href="${escapeHtml(telHref(c.phone))}">${escapeHtml(c.phone)}</a>` : ''}
                </td>
                <td>
                  ${s.isStale ? `<span class="badge badge--warning">${icon('alert')} ${escapeHtml(contactLabel(s))}</span>` : `<span class="small">${escapeHtml(contactLabel(s))}</span>`}
                  ${s.nextVisit ? `<div class="tiny muted" style="margin-top:3px">Wizyta: ${escapeHtml(formatDateShort(s.nextVisit.date))}</div>` : ''}
                </td>
                <td class="num-cell strong">${escapeHtml(formatPLN(s.monthSales))}</td>
                <td class="num-cell">${s.openDeals.length ? `<span class="badge badge--accent">${escapeHtml(formatCompactPLN(s.openDealsValue))}</span>` : '<span class="muted">—</span>'}</td>
                <td>
                  <div class="btn-row" style="flex-wrap:nowrap;justify-content:flex-end">
                    <button type="button" class="btn btn--sm btn--soft" data-act="visit" data-id="${c.id}">${icon('plus')} Wizyta</button>
                    <button type="button" class="btn btn--sm btn--ghost" data-act="open" data-id="${c.id}" aria-label="Otwórz kartę ${escapeHtml(c.name)}">${icon('arrow-right')}</button>
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
    return;
  }

  container.innerHTML = `
    <div class="client-grid">
      ${list.map(({ c, s }) => `
        <article class="card client-card">
          <div class="client-card__top">
            <span class="avatar">${escapeHtml(initials(c.name))}</span>
            <div class="client-card__info">
              <div class="btn-row" style="gap:5px;margin-bottom:3px">
                <span class="badge badge--${CLIENT_STATUSES[c.status]?.tone || 'outline'}" style="min-height:19px;font-size:10px">${CLIENT_STATUSES[c.status]?.label || escapeHtml(c.status)}</span>
                ${s.isStale ? `<span class="badge badge--warning" style="min-height:19px;font-size:10px">${icon('alert')} Wymaga kontaktu</span>` : ''}
              </div>
              <button type="button" class="client-card__name clamp-2" data-act="open" data-id="${c.id}">${escapeHtml(c.name)}</button>
              <p class="client-card__sub truncate">${escapeHtml(c.city || '—')}${c.industry ? ` · ${escapeHtml(c.industry)}` : ''}</p>
            </div>
            <span class="seg-badge seg-${escapeHtml(c.segment)}" title="Segment ${escapeHtml(c.segment)}">${escapeHtml(c.segment)}</span>
          </div>

          <div class="client-card__stats">
            <div class="client-card__stat">
              <strong>${escapeHtml(formatCompactPLN(s.monthSales))}</strong>
              <small>ten miesiąc</small>
            </div>
            <div class="client-card__stat">
              <strong>${s.openDeals.length ? escapeHtml(formatCompactPLN(s.openDealsValue)) : '—'}</strong>
              <small>oferty (${s.openDeals.length})</small>
            </div>
            <div class="client-card__stat">
              <strong class="${s.isStale ? 'text-warning' : ''}">${escapeHtml(contactLabel(s))}</strong>
              <small>ostatni kontakt</small>
            </div>
          </div>

          ${s.nextVisit
            ? `<p class="small text-accent">${icon('calendar', 'icon icon--sm')} Wizyta: <strong>${escapeHtml(formatDateShort(s.nextVisit.date))} ${escapeHtml(s.nextVisit.time)}</strong></p>`
            : `<p class="small muted truncate">${c.contactPerson ? `${icon('user', 'icon icon--sm')} ${escapeHtml(c.contactPerson)}` : 'Brak zaplanowanej wizyty'}</p>`}

          <div class="client-card__foot">
            <div class="btn-row" style="gap:6px">
              <button type="button" class="btn btn--sm btn--soft" data-act="visit" data-id="${c.id}">${icon('route')} Wizyta</button>
              ${c.phone ? `<a class="icon-btn icon-btn--bordered" style="width:32px;height:32px" href="${escapeHtml(telHref(c.phone))}" aria-label="Zadzwoń: ${escapeHtml(c.name)}">${icon('phone', 'icon icon--sm')}</a>` : ''}
            </div>
            <button type="button" class="btn btn--sm btn--ghost" data-act="open" data-id="${c.id}">Karta klienta ${icon('arrow-right')}</button>
          </div>
        </article>`).join('')}
    </div>`;
}

export function renderClients(root, params = {}) {
  if (params.filter) ui.filter = params.filter;
  const cities = [...new Set(getState().clients.map((c) => c.city).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pl'));
  const staleCount = getState().clients.filter((c) => getClientStats(c.id).isStale).length;

  root.innerHTML = `
    <div class="view-enter view-stack">
      <div class="view-toolbar">
        <div class="view-toolbar__group" style="flex:1;min-width:min(100%,320px)">
          <div class="search-input-wrap">
            ${icon('search')}
            <input type="search" class="input" id="clients-search" placeholder="Szukaj: firma, miasto, NIP, osoba…" value="${escapeHtml(ui.q)}" aria-label="Szukaj klientów">
          </div>
          <select class="select" id="clients-city" aria-label="Filtruj po mieście" style="width:auto;min-height:38px">
            <option value="all">Wszystkie miasta</option>
            ${cities.map((city) => `<option value="${escapeHtml(city)}" ${ui.city === city ? 'selected' : ''}>${escapeHtml(city)}</option>`).join('')}
          </select>
          <select class="select" id="clients-sort" aria-label="Sortuj klientów" style="width:auto;min-height:38px">
            <option value="stale" ${ui.sort === 'stale' ? 'selected' : ''}>Wymagający kontaktu</option>
            <option value="sales" ${ui.sort === 'sales' ? 'selected' : ''}>Największa sprzedaż</option>
            <option value="segment" ${ui.sort === 'segment' ? 'selected' : ''}>Segment A → C</option>
            <option value="name" ${ui.sort === 'name' ? 'selected' : ''}>Nazwa A–Z</option>
          </select>
        </div>
        <div class="view-toolbar__group no-print">
          <div class="segmented" role="group" aria-label="Widok listy klientów">
            <button type="button" data-view="cards" aria-selected="${ui.view === 'cards'}">Karty</button>
            <button type="button" data-view="table" aria-selected="${ui.view === 'table'}">Tabela</button>
          </div>
          <button type="button" class="btn btn--secondary" data-act="csv">${icon('download')} CSV</button>
          <button type="button" class="btn btn--primary" data-act="new-client">${icon('plus')} Nowy klient</button>
        </div>
      </div>

      <div class="view-toolbar">
        <div class="view-toolbar__group" style="overflow-x:auto;flex-wrap:nowrap;padding-bottom:2px">
          ${FILTERS.map((f) => `
            <button type="button" class="chip" data-filter="${f.id}" aria-pressed="${ui.filter === f.id}">
              ${escapeHtml(f.label)} <span class="count tiny" style="opacity:.75">0</span>
            </button>`).join('')}
        </div>
        <span class="small muted" id="clients-count"></span>
      </div>

      ${staleCount ? `
        <div class="notice notice--warn no-print">
          ${icon('alert')}
          <div><strong>${staleCount} ${staleCount === 1 ? 'klient wymaga' : 'klienci wymagają'} kontaktu</strong> — minął zalecany odstęp dla ich segmentu i nie mają zaplanowanej wizyty. <button type="button" class="text-warning strong" style="background:none;border:0;padding:0;text-decoration:underline;font:inherit" data-filter-jump="stale">Pokaż tylko ich</button></div>
        </div>` : ''}

      <div id="clients-list"></div>
    </div>`;

  renderList(root);

  const search = root.querySelector('#clients-search');
  const onSearch = debounce(() => {
    ui.q = search.value;
    renderList(root);
  }, 120);
  search.addEventListener('input', onSearch);

  root.querySelector('#clients-city').addEventListener('change', (e) => {
    ui.city = e.target.value;
    renderList(root);
  });
  root.querySelector('#clients-sort').addEventListener('change', (e) => {
    ui.sort = e.target.value;
    renderList(root);
  });

  root.onclick = (e) => {
    const viewBtn = e.target.closest('[data-view]');
    if (viewBtn) {
      ui.view = viewBtn.dataset.view;
      root.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-selected', String(b === viewBtn)));
      renderList(root);
      return;
    }
    const jump = e.target.closest('[data-filter-jump]');
    if (jump) {
      ui.filter = jump.dataset.filterJump;
      renderList(root);
      return;
    }
    const filterBtn = e.target.closest('[data-filter]');
    if (filterBtn) {
      ui.filter = filterBtn.dataset.filter;
      renderList(root);
      return;
    }
    const actBtn = e.target.closest('[data-act]');
    if (!actBtn) return;
    const { act, id } = actBtn.dataset;
    if (act === 'open') openClientDetail(id);
    else if (act === 'visit') openVisitForm(null, { clientId: id });
    else if (act === 'new-client') openClientForm();
    else if (act === 'clear-filters') {
      ui.q = '';
      ui.filter = 'all';
      ui.city = 'all';
      renderClients(root);
    } else if (act === 'csv') {
      const rows = filteredClients().map(({ c, s }) => [
        c.name, c.nip || '', c.segment, CLIENT_STATUSES[c.status]?.label || c.status,
        c.industry || '', clientAddress(c), c.contactPerson || '', c.contactRole || '',
        c.phone || '', c.email || '', s.lastContact || '', s.monthSales, s.totalSales, s.openDealsValue,
      ]);
      const csv = toCSV(
        ['Nazwa firmy', 'NIP', 'Segment', 'Status', 'Branża', 'Adres', 'Osoba kontaktowa', 'Rola', 'Telefon', 'E-mail', 'Ostatni kontakt', 'Sprzedaż mies. netto', 'Sprzedaż łącznie netto', 'Otwarte oferty netto'],
        rows,
      );
      downloadFile('klienci-b2b.csv', csv, 'text/csv;charset=utf-8');
      showToast(`Wyeksportowano ${rows.length} klientów do CSV.`);
    }
  };
}

export function refreshClients(root) {
  renderClients(root, { filter: ui.filter });
}
