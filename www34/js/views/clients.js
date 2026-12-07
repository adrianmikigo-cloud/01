/* ==========================================================================
   www34 — Widok: Baza punktów sprzedaży / klientów (v2: meta + wynik audytu)
   ========================================================================== */

import {
  CLIENT_STATUSES, clientAddress, getActiveDomain, getClientStats, getState,
} from '../store.js';
import {
  debounce, downloadFile, escapeHtml, formatCompactPLN, formatDateShort,
  icon, initials, mapsUrl, normalizeSearch, scoreTone, telHref, toCSV,
} from '../utils.js';
import { openClientDetail, openClientForm, openVisitForm } from '../forms.js';
import { showToast } from '../modals.js';

const ui = {
  q: '',
  segment: 'all',
  status: 'all',
  staleOnly: false,
  lowAuditOnly: false,
  sort: 'sales', // sales | name | contact | segment | audit
};

function getFiltered() {
  const nq = normalizeSearch(ui.q);
  const enriched = getState().clients.map((c) => ({ c, s: getClientStats(c.id) }));
  const filtered = enriched.filter(({ c, s }) => {
    if (ui.segment !== 'all' && c.segment !== ui.segment) return false;
    if (ui.status !== 'all' && c.status !== ui.status) return false;
    if (ui.staleOnly && !s.isStale) return false;
    if (ui.lowAuditOnly && !(s.auditScore != null && s.auditScore < 85)) return false;
    if (nq) {
      const metaText = c.meta ? Object.values(c.meta).join(' ') : '';
      const hay = normalizeSearch([
        c.name, c.city, c.street, c.nip, c.industry, c.contactPerson, c.phone, c.email, metaText,
      ].join(' '));
      if (!hay.includes(nq)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (ui.sort === 'name') return a.c.name.localeCompare(b.c.name, 'pl');
    if (ui.sort === 'segment') return a.c.segment.localeCompare(b.c.segment) || b.s.totalSales - a.s.totalSales;
    if (ui.sort === 'audit') return (a.s.auditScore ?? 999) - (b.s.auditScore ?? 999);
    if (ui.sort === 'contact') {
      const da = a.s.daysSinceContact ?? 9999;
      const db = b.s.daysSinceContact ?? 9999;
      return db - da;
    }
    return b.s.monthSales - a.s.monthSales || b.s.totalSales - a.s.totalSales;
  });
  return filtered;
}

function renderList(root) {
  const dom = getActiveDomain();
  const list = getFiltered();
  const allCount = getState().clients.length;
  const staleTotal = getState().clients.filter((c) => getClientStats(c.id).isStale).length;

  const counter = root.querySelector('#clients-count');
  if (counter) counter.textContent = list.length === allCount ? `${allCount} pozycji` : `${list.length} z ${allCount}`;
  const staleChip = root.querySelector('[data-stale-chip]');
  if (staleChip) staleChip.textContent = `Wymagają kontaktu (${staleTotal})`;

  const wrap = root.querySelector('#clients-results');
  if (!wrap) return;

  if (!list.length) {
    wrap.innerHTML = `
      <div class="card empty-state" style="padding:48px 20px">
        <div class="empty-state__icon">${icon('clients')}</div>
        <strong>${allCount ? 'Brak pasujących rekordów' : `Brak pozycji w bazie (${escapeHtml(dom.terminology.clientLabel)})`}</strong>
        <p>${allCount ? 'Zmień frazę wyszukiwania lub wyczyść aktywne filtry.' : `Dodaj pierwszy ${escapeHtml(dom.terminology.clientSingular)}, aby planować trasy i audyty.`}</p>
        <div class="btn-row" style="justify-content:center">
          ${allCount ? `<button type="button" class="btn btn--secondary btn--sm" data-act="clear-filters">Wyczyść filtry</button>` : ''}
          <button type="button" class="btn btn--primary btn--sm" data-act="add-client">${icon('plus')} Dodaj</button>
        </div>
      </div>`;
    return;
  }

  const desktopTable = `
    <div class="card table-wrap clients-desktop">
      <table class="table">
        <thead>
          <tr>
            <th>${escapeHtml(dom.terminology.clientLabel)} / miasto</th>
            <th>Seg.</th>
            <th>Status / profil</th>
            <th>Kontakt</th>
            <th>Audyt POSM</th>
            <th class="num-cell">Sprzedaż (m-c)</th>
            <th><span class="sr-only">Akcje</span></th>
          </tr>
        </thead>
        <tbody>
          ${list.map(({ c, s }) => {
            const addr = clientAddress(c);
            const status = CLIENT_STATUSES[c.status] || { label: c.status, tone: 'outline' };
            const contactText = s.daysSinceContact === null
              ? 'Brak'
              : s.daysSinceContact === 0 ? 'Dziś' : `${s.daysSinceContact} dni temu`;
            const metaVals = c.meta ? Object.values(c.meta).filter(Boolean).slice(0, 2) : [];
            return `
              <tr class="is-clickable" data-open-client="${c.id}">
                <td>
                  <div style="display:flex;align-items:center;gap:11px;min-width:0">
                    <span class="avatar">${escapeHtml(initials(c.name))}</span>
                    <div style="min-width:0">
                      <div class="strong truncate" style="max-width:250px">${escapeHtml(c.name)}</div>
                      <div class="tiny muted truncate" style="max-width:250px">${escapeHtml(c.city || '—')}${c.industry ? ` · ${escapeHtml(c.industry)}` : ''}</div>
                    </div>
                  </div>
                </td>
                <td><span class="seg-badge seg-${escapeHtml(c.segment)}">${escapeHtml(c.segment)}</span></td>
                <td>
                  <span class="badge badge--${status.tone}">${status.label}</span>
                  ${metaVals.length ? `<div class="tiny muted truncate" style="max-width:170px;margin-top:3px">${escapeHtml(metaVals.join(' · '))}</div>` : ''}
                </td>
                <td>
                  <div class="small">${escapeHtml(c.contactPerson || '—')}</div>
                  <div class="tiny ${s.isStale ? 'text-danger strong' : 'muted'}">${s.isStale ? '⚠ ' : ''}${escapeHtml(contactText)}</div>
                </td>
                <td>
                  ${s.auditScore != null
                    ? `<span class="badge badge--${scoreTone(s.auditScore)}">${s.auditScore}%</span>${s.latestAudit?.oosIds?.length ? `<div class="tiny text-danger" style="margin-top:2px">${s.latestAudit.oosIds.length} OOS</div>` : ''}`
                    : '<span class="tiny faint">Brak audytu</span>'}
                </td>
                <td class="num-cell">
                  <div class="strong">${escapeHtml(formatCompactPLN(s.monthSales))}</div>
                  ${s.openDealsValue > 0 ? `<div class="tiny muted">Lejek: ${escapeHtml(formatCompactPLN(s.openDealsValue))}</div>` : ''}
                </td>
                <td class="no-print" data-stop>
                  <div class="btn-row" style="justify-content:flex-end;flex-wrap:nowrap;gap:4px">
                    <a class="icon-btn" style="width:30px;height:30px" href="#/audyt?clientId=${encodeURIComponent(c.id)}" aria-label="Audyt ${escapeHtml(c.name)}" title="Rozpocznij audyt POSM">${icon('audit', 'icon icon--sm')}</a>
                    ${c.phone ? `<a class="icon-btn" style="width:30px;height:30px" href="${escapeHtml(telHref(c.phone))}" aria-label="Zadzwoń">${icon('phone', 'icon icon--sm')}</a>` : ''}
                    ${addr ? `<a class="icon-btn" style="width:30px;height:30px" href="${escapeHtml(mapsUrl(addr))}" target="_blank" rel="noopener noreferrer" aria-label="Nawiguj">${icon('nav', 'icon icon--sm')}</a>` : ''}
                    <button type="button" class="icon-btn" style="width:30px;height:30px" data-act="visit" data-id="${c.id}" aria-label="Zaplanuj wizytę">${icon('calendar', 'icon icon--sm')}</button>
                  </div>
                </td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;

  const mobileCards = `
    <div class="clients-cards">
      ${list.map(({ c, s }) => {
        const addr = clientAddress(c);
        const status = CLIENT_STATUSES[c.status] || { label: c.status, tone: 'outline' };
        const metaVals = c.meta ? Object.values(c.meta).filter(Boolean).slice(0, 2) : [];
        return `
          <article class="card client-card" data-open-client="${c.id}">
            <div class="client-card__head">
              <span class="avatar">${escapeHtml(initials(c.name))}</span>
              <div style="flex:1;min-width:0">
                <div class="strong truncate">${escapeHtml(c.name)}</div>
                <div class="tiny muted truncate">${escapeHtml(c.city || '—')}${c.industry ? ` · ${escapeHtml(c.industry)}` : ''}</div>
              </div>
              <span class="seg-badge seg-${escapeHtml(c.segment)}">${escapeHtml(c.segment)}</span>
            </div>
            <div class="btn-row" style="gap:5px">
              <span class="badge badge--${status.tone}">${status.label}</span>
              ${s.auditScore != null ? `<span class="badge badge--${scoreTone(s.auditScore)}">Audyt ${s.auditScore}%</span>` : ''}
              ${s.isStale ? '<span class="badge badge--danger">Wymaga kontaktu</span>' : ''}
              ${metaVals.map((v) => `<span class="badge">${escapeHtml(v)}</span>`).join('')}
            </div>
            <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)">
              <span>M-c: <strong class="num" style="color:var(--text)">${escapeHtml(formatCompactPLN(s.monthSales))}</strong></span>
              <span>${s.nextVisit ? `Wizyta: ${escapeHtml(formatDateShort(s.nextVisit.date))}` : (s.daysSinceContact != null ? `Kontakt ${s.daysSinceContact}d temu` : 'Brak kontaktu')}</span>
            </div>
            <div class="btn-row no-print" data-stop style="padding-top:4px;border-top:1px solid var(--border)">
              ${c.phone ? `<a class="btn btn--sm btn--secondary" href="${escapeHtml(telHref(c.phone))}">${icon('phone')} Zadzwoń</a>` : ''}
              <a class="btn btn--sm btn--soft" href="#/audyt?clientId=${encodeURIComponent(c.id)}">${icon('audit')} Audyt</a>
              ${addr ? `<a class="btn btn--sm btn--ghost" href="${escapeHtml(mapsUrl(addr))}" target="_blank" rel="noopener noreferrer">${icon('nav')}</a>` : ''}
              <button type="button" class="btn btn--sm btn--ghost" style="margin-left:auto" data-act="visit" data-id="${c.id}">${icon('plus')} Wizyta</button>
            </div>
          </article>`;
      }).join('')}
    </div>`;

  wrap.innerHTML = desktopTable + mobileCards;
}

export function renderClients(root, params = {}) {
  const dom = getActiveDomain();
  if (params.stale === '1') ui.staleOnly = true;

  root.innerHTML = `
    <div class="view-enter view-stack">
      <div class="view-toolbar no-print">
        <div class="view-toolbar__group" style="flex:1;min-width:min(100%,300px)">
          <div class="search-input-wrap">
            ${icon('search')}
            <input type="search" class="input" id="clients-search" placeholder="Szukaj nazwy, miasta, NIP, terminala, osoby…" value="${escapeHtml(ui.q)}" aria-label="Szukaj w bazie">
          </div>
          <select class="select" id="clients-sort" aria-label="Sortuj" style="width:auto;min-height:38px">
            <option value="sales" ${ui.sort === 'sales' ? 'selected' : ''}>Sortuj: sprzedaż (m-c)</option>
            <option value="audit" ${ui.sort === 'audit' ? 'selected' : ''}>Sortuj: najniższy audyt</option>
            <option value="contact" ${ui.sort === 'contact' ? 'selected' : ''}>Sortuj: najdłużej bez kontaktu</option>
            <option value="segment" ${ui.sort === 'segment' ? 'selected' : ''}>Sortuj: segment A–C</option>
            <option value="name" ${ui.sort === 'name' ? 'selected' : ''}>Sortuj: nazwa A–Z</option>
          </select>
        </div>
        <div class="view-toolbar__group">
          <span class="small muted" id="clients-count"></span>
          <button type="button" class="btn btn--secondary btn--sm" data-act="csv">${icon('download')} CSV</button>
          <button type="button" class="btn btn--primary" data-act="add-client">${icon('plus')} Nowy</button>
        </div>
      </div>

      <div class="view-toolbar__group no-print" style="overflow-x:auto;flex-wrap:nowrap">
        ${['all', 'A', 'B', 'C'].map((seg) => `<button type="button" class="chip" data-seg="${seg}" aria-pressed="${ui.segment === seg}">${seg === 'all' ? 'Wszystkie seg.' : `Segment ${seg}`}</button>`).join('')}
        ${['all', 'active', 'prospect', 'dormant'].map((st) => `<button type="button" class="chip" data-status="${st}" aria-pressed="${ui.status === st}">${st === 'all' ? 'Każdy status' : CLIENT_STATUSES[st].label}</button>`).join('')}
        <button type="button" class="chip" data-stale-chip aria-pressed="${ui.staleOnly}">Wymagają kontaktu</button>
        <button type="button" class="chip" data-low-audit aria-pressed="${ui.lowAuditOnly}">Audyt &lt;85%</button>
      </div>

      <div id="clients-results"></div>
    </div>`;

  renderList(root);

  const search = root.querySelector('#clients-search');
  search.addEventListener('input', debounce(() => {
    ui.q = search.value;
    renderList(root);
  }, 120));

  root.querySelector('#clients-sort').addEventListener('change', (e) => {
    ui.sort = e.target.value;
    renderList(root);
  });

  root.onclick = (e) => {
    const segBtn = e.target.closest('[data-seg]');
    if (segBtn) {
      ui.segment = segBtn.dataset.seg;
      root.querySelectorAll('[data-seg]').forEach((b) => b.setAttribute('aria-pressed', String(b === segBtn)));
      renderList(root);
      return;
    }
    const stBtn = e.target.closest('[data-status]');
    if (stBtn) {
      ui.status = stBtn.dataset.status;
      root.querySelectorAll('[data-status]').forEach((b) => b.setAttribute('aria-pressed', String(b === stBtn)));
      renderList(root);
      return;
    }
    if (e.target.closest('[data-stale-chip]')) {
      ui.staleOnly = !ui.staleOnly;
      e.target.closest('[data-stale-chip]').setAttribute('aria-pressed', String(ui.staleOnly));
      renderList(root);
      return;
    }
    if (e.target.closest('[data-low-audit]')) {
      ui.lowAuditOnly = !ui.lowAuditOnly;
      e.target.closest('[data-low-audit]').setAttribute('aria-pressed', String(ui.lowAuditOnly));
      renderList(root);
      return;
    }
    const actBtn = e.target.closest('[data-act]');
    if (actBtn) {
      const { act, id } = actBtn.dataset;
      if (act === 'add-client') openClientForm();
      else if (act === 'visit') openVisitForm(null, { clientId: id });
      else if (act === 'clear-filters') {
        ui.q = ''; ui.segment = 'all'; ui.status = 'all'; ui.staleOnly = false; ui.lowAuditOnly = false;
        renderClients(root);
      } else if (act === 'csv') {
        const metaDefs = dom.metaFields || [];
        const headers = ['Nazwa', 'NIP', 'Segment', 'Status', 'Typ/Branża', 'Miasto', 'Ulica', 'Kod', 'Osoba', 'Telefon', 'E-mail', 'Wynik audytu %', 'Sprzedaż m-c netto', ...metaDefs.map((m) => m.label)];
        const rows = getFiltered().map(({ c, s }) => [
          c.name, c.nip, c.segment, CLIENT_STATUSES[c.status]?.label || c.status, c.industry,
          c.city, c.street, c.postal, c.contactPerson, c.phone, c.email,
          s.auditScore ?? '', s.monthSales,
          ...metaDefs.map((m) => c.meta?.[m.key] || ''),
        ]);
        downloadFile(`baza-${dom.id}.csv`, toCSV(headers, rows), 'text/csv;charset=utf-8');
        showToast(`Wyeksportowano ${rows.length} rekordów do CSV.`);
      }
      return;
    }
    if (e.target.closest('[data-stop]')) return;
    const row = e.target.closest('[data-open-client]');
    if (row) openClientDetail(row.dataset.openClient);
  };
}
