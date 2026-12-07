/* ==========================================================================
   www34 — Formularze CRUD, raport z wizyty i szuflada szczegółów klienta
   ========================================================================== */

import {
  DOMAIN_LIST, EXPENSE_CATEGORIES, STAGES, STAGE_LOST, OUTCOMES, TASK_TYPES,
  ORDER_STATUSES, CLIENT_STATUSES, THREAT_LEVELS,
  addClientNote, checkInVisit, clientAddress, completeVisit, deleteClient, deleteDeal,
  deleteOrder, deleteProduct, deleteTask, deleteVisit, getActiveDomain, getClient,
  getClientsMap, getClientStats, getClientTimeline, getDomainOverview, getNextVisit,
  getProduct, getState, getVisitsByDate, saveClient, saveCompetitor, saveDeal, saveExpense, saveOrder,
  saveProduct, saveTask, saveVisit, setVisitStatus, stageInfo, switchDomain,
} from './store.js';
import {
  MILEAGE_RATES_2026, addDays, addMinutesToHM, buildAutoVisitSchedule, escapeHtml,
  formatCompactPLN, formatDateShort, formatDec, formatPLN, icon, initials, mapsUrl,
  optimizeRouteOrder, scoreTone, telHref, todayISO,
} from './utils.js';
import {
  bindLiveValidation, closeAllModals, closeModal, confirmDialog,
  openModal, showToast, validateForm,
} from './modals.js';

export function clientOptionsHTML(selectedId = '', { allowEmpty = false, emptyLabel = '— Wybierz klienta —' } = {}) {
  const sorted = [...getState().clients].sort((a, b) => a.name.localeCompare(b.name, 'pl'));
  const opts = sorted.map((c) => `<option value="${escapeHtml(c.id)}" ${c.id === selectedId ? 'selected' : ''}>${escapeHtml(c.name)} (${escapeHtml(c.city || '—')})</option>`);
  if (allowEmpty) opts.unshift(`<option value="">${escapeHtml(emptyLabel)}</option>`);
  else if (!selectedId) opts.unshift(`<option value="" disabled selected>— Wybierz klienta —</option>`);
  return opts.join('');
}

/* --------------------------------------------------------------------------
   Szybkie dodawanie (+)
   -------------------------------------------------------------------------- */

export function openQuickAdd() {
  const dom = getActiveDomain();
  const next = getNextVisit();
  const actions = [
    { id: 'visit', icon: 'route', title: 'Wizyta w trasie', desc: 'Dodaj przystanek do planu dnia' },
    { id: 'audit', icon: 'audit', title: 'Audyt POSM / półki', desc: `Checklista ${dom.shortName} i braki OOS` },
    { id: 'catalog', icon: 'cart', title: 'Zamówienie z katalogu', desc: 'Koszyk SKU, rabaty i oferta PDF' },
    { id: 'order', icon: 'orders', title: 'Szybkie zamówienie', desc: 'Zaksięguj kwotę netto u klienta' },
    { id: 'task', icon: 'tasks', title: 'Zadanie / follow-up', desc: 'Telefon, e-mail lub ponowny kontakt' },
    { id: 'client', icon: 'clients', title: `Nowy: ${dom.terminology.clientSingular}`, desc: 'Nazwa, kontakt, segment i adres' },
    { id: 'deal', icon: 'pipeline', title: 'Oferta / szansa', desc: 'Dodaj wartość do lejka sprzedaży' },
    { id: 'expense', icon: 'car', title: 'Kilometrówka / koszt', desc: 'Przejazd 2026, parking, autostrada' },
    { id: 'competitor', icon: 'eye', title: 'Wpis konkurencji', desc: 'Promocja, ekspozycja lub cena' },
    { id: 'note', icon: 'note', title: 'Notatka / rozmowa', desc: 'Zapisz ustalenia przy karcie' },
  ];
  if (next) {
    const c = getClient(next.clientId);
    actions.unshift({
      id: 'report',
      icon: 'check',
      title: next.status === 'in_progress' ? 'Zakończ bieżącą wizytę' : 'Rozpocznij następną wizytę',
      desc: `${next.time} · ${c?.name || dom.terminology.clientLabel}`,
    });
  }

  const entry = openModal({
    title: 'Szybkie dodanie',
    subtitle: `${dom.shortName} · najczęstsze akcje w terenie`,
    size: 'lg',
    body: `
      <div class="quick-grid">
        ${actions.map((a) => `
          <button type="button" class="quick-action" data-quick="${a.id}">
            <span class="quick-action__icon">${icon(a.icon)}</span>
            <span><strong>${escapeHtml(a.title)}</strong><small>${escapeHtml(a.desc)}</small></span>
          </button>`).join('')}
      </div>`,
    onMount: (panel) => {
      panel.querySelectorAll('[data-quick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.quick;
          closeModal(entry, true);
          if (act === 'visit') openVisitForm();
          else if (act === 'audit') { location.hash = next ? `#/audyt?clientId=${encodeURIComponent(next.clientId)}` : '#/audyt'; }
          else if (act === 'catalog') { location.hash = next ? `#/katalog?clientId=${encodeURIComponent(next.clientId)}` : '#/katalog'; }
          else if (act === 'order') openOrderForm(null, { clientId: next?.clientId });
          else if (act === 'task') openTaskForm();
          else if (act === 'client') openClientForm();
          else if (act === 'deal') openDealForm();
          else if (act === 'expense') openExpenseForm();
          else if (act === 'competitor') openCompetitorForm(null, { clientId: next?.clientId });
          else if (act === 'note') openNoteForm();
          else if (act === 'report' && next) {
            if (next.status === 'in_progress') openVisitReport(next.id);
            else openVisitReport(next.id, { checkInFirst: true });
          }
        });
      });
    },
  });
}

/* --------------------------------------------------------------------------
   Klient — formularz dodawania / edycji
   -------------------------------------------------------------------------- */

export function openClientForm(clientId = null, onSaved = null) {
  const dom = getActiveDomain();
  const c = clientId ? getClient(clientId) : null;
  const isEdit = Boolean(c);
  const metaFieldsHTML = (dom.metaFields || []).map((mf) => {
    const val = c?.meta?.[mf.key] || '';
    if (mf.options) {
      return `
        <div class="field">
          <label for="cf-meta-${escapeHtml(mf.key)}">${escapeHtml(mf.label)}</label>
          <select class="select" id="cf-meta-${escapeHtml(mf.key)}" name="meta_${escapeHtml(mf.key)}">
            <option value="">— Wybierz —</option>
            ${mf.options.map((o) => `<option value="${escapeHtml(o)}" ${val === o ? 'selected' : ''}>${escapeHtml(o)}</option>`).join('')}
          </select>
        </div>`;
    }
    return `
      <div class="field">
        <label for="cf-meta-${escapeHtml(mf.key)}">${escapeHtml(mf.label)}</label>
        <input class="input" id="cf-meta-${escapeHtml(mf.key)}" name="meta_${escapeHtml(mf.key)}" maxlength="80" value="${escapeHtml(val)}">
      </div>`;
  }).join('');

  const entry = openModal({
    title: isEdit ? `Edytuj: ${dom.terminology.clientSingular}` : `Nowy: ${dom.terminology.clientSingular}`,
    subtitle: isEdit ? c.name : `${dom.shortName} · baza w Twoim regionie`,
    size: 'lg',
    body: `
      <form id="client-form" class="form-grid" novalidate>
        <div class="field span-2">
          <label for="cf-name">Nazwa (${escapeHtml(dom.terminology.clientSingular)}) <span class="req">*</span></label>
          <input class="input" id="cf-name" name="name" required maxlength="120" value="${escapeHtml(c?.name || '')}" placeholder="Np. Delikatesy Centrum / Baltic Pack" autofocus>
        </div>
        <div class="field">
          <label for="cf-nip">NIP</label>
          <input class="input mono" id="cf-nip" name="nip" data-nip="true" inputmode="numeric" maxlength="12" value="${escapeHtml(c?.nip || '')}" placeholder="10 cyfr">
        </div>
        <div class="field">
          <label for="cf-industry">Typ / branża</label>
          <input class="input" id="cf-industry" name="industry" maxlength="80" value="${escapeHtml(c?.industry || '')}" placeholder="Np. Sklep spożywczy, stacja, logistyka">
        </div>
        <div class="field">
          <label for="cf-segment">Segment potencjału</label>
          <select class="select" id="cf-segment" name="segment">
            ${['A', 'B', 'C'].map((s) => `<option value="${s}" ${(c?.segment || 'B') === s ? 'selected' : ''}>Segment ${s}${s === 'A' ? ' — kluczowy (kontakt co 14 dni)' : s === 'B' ? ' — rozwój (co 21 dni)' : ' — okazjonalny (co 35 dni)'}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="cf-status">Status współpracy</label>
          <select class="select" id="cf-status" name="status">
            ${Object.entries(CLIENT_STATUSES).map(([k, v]) => `<option value="${k}" ${(c?.status || 'prospect') === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
        </div>
        ${metaFieldsHTML}
        <div class="field">
          <label for="cf-contact">Osoba kontaktowa</label>
          <input class="input" id="cf-contact" name="contactPerson" maxlength="80" value="${escapeHtml(c?.contactPerson || '')}" placeholder="Imię i nazwisko">
        </div>
        <div class="field">
          <label for="cf-role">Rola / stanowisko</label>
          <input class="input" id="cf-role" name="contactRole" maxlength="80" value="${escapeHtml(c?.contactRole || '')}" placeholder="Np. Właściciel / Kierownik">
        </div>
        <div class="field">
          <label for="cf-phone">Telefon</label>
          <input class="input" id="cf-phone" name="phone" type="tel" maxlength="24" value="${escapeHtml(c?.phone || '')}" placeholder="+48 500 000 000">
        </div>
        <div class="field">
          <label for="cf-email">E-mail</label>
          <input class="input" id="cf-email" name="email" type="email" maxlength="120" value="${escapeHtml(c?.email || '')}" placeholder="kontakt@firma.pl">
        </div>
        <div class="field span-2">
          <label for="cf-street">Ulica i numer</label>
          <input class="input" id="cf-street" name="street" maxlength="120" value="${escapeHtml(c?.street || '')}" placeholder="ul. Przemysłowa 14">
        </div>
        <div class="field">
          <label for="cf-postal">Kod pocztowy</label>
          <input class="input" id="cf-postal" name="postal" maxlength="10" value="${escapeHtml(c?.postal || '')}" placeholder="80-298">
        </div>
        <div class="field">
          <label for="cf-city">Miasto <span class="req">*</span></label>
          <input class="input" id="cf-city" name="city" required maxlength="80" value="${escapeHtml(c?.city || '')}" placeholder="Gdańsk">
        </div>
        <div class="field span-2">
          <label for="cf-notes">Notatki handlowe</label>
          <textarea class="textarea" id="cf-notes" name="notes" maxlength="1500" placeholder="Cykl zamówień, preferencje, ekspozycja, ustalenia…">${escapeHtml(c?.notes || '')}</textarea>
        </div>
      </form>`,
    footer: `
      <button type="button" class="btn btn--secondary" data-modal-close>Anuluj</button>
      <button type="submit" form="client-form" class="btn btn--primary">${icon('check')} ${isEdit ? 'Zapisz zmiany' : `Dodaj: ${dom.terminology.clientSingular}`}</button>`,
    onMount: (panel) => {
      const form = panel.querySelector('#client-form');
      bindLiveValidation(form);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateForm(form)) return;
        const fd = new FormData(form);
        const raw = Object.fromEntries(fd.entries());
        const meta = { ...(c?.meta || {}) };
        const data = {};
        Object.entries(raw).forEach(([k, v]) => {
          if (k.startsWith('meta_')) meta[k.slice(5)] = String(v || '').trim();
          else data[k] = v;
        });
        data.meta = meta;
        data.nip = String(data.nip || '').replace(/[\s-]/g, '');
        const saved = saveClient(data, clientId);
        closeModal(entry);
        showToast(isEdit ? 'Zapisano zmiany.' : `Dodano: ${saved.name}`);
        if (typeof onSaved === 'function') onSaved(saved);
      });
    },
  });
}

/* --------------------------------------------------------------------------
   Klient — szuflada szczegółów (360°)
   -------------------------------------------------------------------------- */

export function openClientDetail(clientId, activeTab = 'timeline') {
  const c = getClient(clientId);
  if (!c) {
    showToast('Nie znaleziono klienta.', 'error');
    return;
  }

  const renderBody = (panel, tab) => {
    const s = getClientStats(clientId);
    const state = getState();
    const addr = clientAddress(c);
    const phone = c.phone || '';

    let tabContent = '';
    if (tab === 'timeline') {
      const timeline = getClientTimeline(clientId);
      tabContent = `
        <form id="inline-note-form" class="card" style="padding:13px;display:grid;gap:9px;margin-bottom:16px" novalidate>
          <label for="in-note" class="small strong">Dodaj notatkę lub wynik rozmowy</label>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <select class="select" name="kind" aria-label="Rodzaj wpisu" style="flex:1;min-width:150px;min-height:36px">
              <option value="note">Notatka</option>
              <option value="call">Rozmowa telefoniczna</option>
              <option value="email">Kontakt e-mail</option>
            </select>
            <label class="checkbox-row small"><input type="checkbox" name="touch" checked> Kontakt dziś</label>
          </div>
          <textarea class="textarea" id="in-note" name="text" required maxlength="800" style="min-height:68px" placeholder="Np. Rozmowa z Anną — prosi o wycenę 2 palet folii do piątku…"></textarea>
          <p class="field__error" aria-live="polite"></p>
          <div style="display:flex;justify-content:flex-end">
            <button type="submit" class="btn btn--soft btn--sm">${icon('plus')} Zapisz wpis</button>
          </div>
        </form>
        ${timeline.length ? `
          <div class="timeline-notes">
            ${timeline.map((t) => `
              <article class="timeline-note">
                <div class="timeline-note__meta">
                  <strong>${escapeHtml(formatDateShort(t.date))}${t.time ? ` · ${escapeHtml(t.time)}` : ''}</strong>
                  <span>· ${escapeHtml(t.title)}</span>
                  ${t.outcome && OUTCOMES[t.outcome] ? `<span class="badge badge--${OUTCOMES[t.outcome].tone === 'muted' ? 'outline' : OUTCOMES[t.outcome].tone}">${OUTCOMES[t.outcome].label}</span>` : ''}
                </div>
                ${t.text ? `<p>${escapeHtml(t.text)}</p>` : ''}
                ${t.extra ? `<p class="small muted" style="margin-top:6px">${escapeHtml(t.extra)}</p>` : ''}
              </article>`).join('')}
          </div>` : `
          <div class="empty-state">
            <div class="empty-state__icon">${icon('note')}</div>
            <strong>Brak historii kontaktów</strong>
            <p>Zakończ wizytę raportem lub dodaj pierwszą notatkę powyżej.</p>
          </div>`}`;
    } else if (tab === 'deals') {
      const deals = state.deals.filter((d) => d.clientId === clientId);
      tabContent = deals.length ? `
        <ul class="stack" style="gap:9px">
          ${deals.map((d) => {
            const st = stageInfo(d.stage);
            return `
              <li class="card" style="padding:13px">
                <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">
                  <div style="min-width:0">
                    <span class="badge badge--${d.stage === 'won' ? 'success' : d.stage === 'lost' ? 'danger' : 'accent'}">${escapeHtml(st.label)}</span>
                    <p class="strong" style="margin-top:6px;font-size:13.5px">${escapeHtml(d.title)}</p>
                    <p class="small muted" style="margin-top:3px">Planowane zamknięcie: ${escapeHtml(formatDateShort(d.expectedClose))} · ${d.probability}%</p>
                    ${d.notes ? `<p class="small" style="margin-top:6px;color:var(--text-2)">${escapeHtml(d.notes)}</p>` : ''}
                  </div>
                  <strong class="num" style="white-space:nowrap;font-size:14px">${escapeHtml(formatPLN(d.value))}</strong>
                </div>
                <div class="btn-row" style="margin-top:10px">
                  <button type="button" class="btn btn--sm btn--secondary" data-edit-deal="${d.id}">${icon('edit')} Edytuj</button>
                </div>
              </li>`;
          }).join('')}
        </ul>` : `<div class="empty-state"><div class="empty-state__icon">${icon('pipeline')}</div><strong>Brak szans w lejku</strong><p>Dodaj ofertę dla tego klienta.</p></div>`;
    } else if (tab === 'orders') {
      const orders = state.orders.filter((o) => o.clientId === clientId).sort((a, b) => b.date.localeCompare(a.date));
      tabContent = orders.length ? `
        <div class="table-wrap card">
          <table class="table">
            <thead><tr><th>Numer / data</th><th>Status</th><th class="num-cell">Netto</th></tr></thead>
            <tbody>
              ${orders.map((o) => `
                <tr>
                  <td><div class="mono small strong">${escapeHtml(o.number)}</div><div class="tiny muted">${escapeHtml(formatDateShort(o.date))}${o.note ? ` · ${escapeHtml(o.note)}` : ''}</div></td>
                  <td><span class="badge badge--${ORDER_STATUSES[o.status]?.tone || 'outline'}">${ORDER_STATUSES[o.status]?.label || o.status}</span></td>
                  <td class="num-cell strong">${escapeHtml(formatPLN(o.valueNet))}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>` : `<div class="empty-state"><div class="empty-state__icon">${icon('orders')}</div><strong>Brak zamówień</strong><p>Pierwsze zamówienie możesz dodać przyciskiem poniżej.</p></div>`;
    }

    const contactLabel = s.daysSinceContact === null
      ? 'Brak kontaktu'
      : s.daysSinceContact === 0 ? 'Kontakt dziś' : `${s.daysSinceContact} dni temu`;

    panel.querySelector('.modal__body').innerHTML = `
      <div class="stack" style="gap:16px">
        <div class="detail-hero">
          <span class="avatar avatar--lg">${escapeHtml(initials(c.name))}</span>
          <div style="flex:1;min-width:0">
            <div class="btn-row" style="gap:6px;margin-bottom:4px">
              <span class="seg-badge seg-${escapeHtml(c.segment)}" title="Segment ${escapeHtml(c.segment)}">${escapeHtml(c.segment)}</span>
              <span class="badge badge--${CLIENT_STATUSES[c.status]?.tone || 'outline'}">${CLIENT_STATUSES[c.status]?.label || escapeHtml(c.status)}</span>
              ${c.industry ? `<span class="badge">${escapeHtml(c.industry)}</span>` : ''}
            </div>
            <h3>${escapeHtml(c.name)}</h3>
            <p class="small muted" style="margin-top:2px">${escapeHtml(addr || 'Brak adresu')}</p>
          </div>
        </div>

        <div class="btn-row">
          ${phone ? `<a class="btn btn--sm btn--primary" href="${escapeHtml(telHref(phone))}">${icon('phone')} Zadzwoń</a>` : ''}
          ${addr ? `<a class="btn btn--sm btn--secondary" href="${escapeHtml(mapsUrl(addr))}" target="_blank" rel="noopener noreferrer">${icon('nav')} Nawiguj</a>` : ''}
          <button type="button" class="btn btn--sm btn--soft" data-c-act="audit">${icon('audit')} Audyt</button>
          <button type="button" class="btn btn--sm btn--soft" data-c-act="catalog">${icon('cart')} Oferta</button>
          <button type="button" class="btn btn--sm btn--soft" data-c-act="visit">${icon('plus')} Wizyta</button>
          <button type="button" class="btn btn--sm btn--ghost" data-c-act="task">${icon('tasks')} Zadanie</button>
        </div>

        ${s.isStale ? `
          <div class="notice notice--warn">
            ${icon('alert')}
            <div><strong>Wymaga kontaktu.</strong> Ostatni kontakt: ${escapeHtml(contactLabel)} (limit dla segmentu ${escapeHtml(c.segment)}: ${s.staleLimit} dni) i brak zaplanowanej wizyty.</div>
          </div>` : s.nextVisit ? `
          <div class="notice notice--accent">
            ${icon('calendar')}
            <div>Następna wizyta: <strong>${escapeHtml(formatDateShort(s.nextVisit.date))} o ${escapeHtml(s.nextVisit.time)}</strong> — ${escapeHtml(s.nextVisit.purpose || '')}</div>
          </div>` : ''}

        <div class="detail-kv" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">
          <div class="detail-kv__item"><small>Sprzedaż (m-c)</small><strong class="num">${escapeHtml(formatCompactPLN(s.monthSales))}</strong></div>
          <div class="detail-kv__item"><small>Otwarte oferty</small><strong class="num">${escapeHtml(formatCompactPLN(s.openDealsValue))}</strong></div>
          <div class="detail-kv__item"><small>Audyt POSM</small><strong class="num ${s.auditScore != null ? `text-${scoreTone(s.auditScore)}` : ''}">${s.auditScore != null ? `${s.auditScore}%` : 'Brak'}</strong></div>
          <div class="detail-kv__item"><small>Ostatni kontakt</small><strong>${escapeHtml(contactLabel)}</strong></div>
        </div>

        ${(getActiveDomain().metaFields || []).some((mf) => c.meta?.[mf.key]) ? `
          <div class="detail-kv">
            ${(getActiveDomain().metaFields || []).filter((mf) => c.meta?.[mf.key]).map((mf) => `
              <div class="detail-kv__item"><small>${escapeHtml(mf.label)}</small><strong>${escapeHtml(c.meta[mf.key])}</strong></div>`).join('')}
          </div>` : ''}

        <div class="detail-kv">
          <div class="detail-kv__item"><small>Osoba kontaktowa</small><strong>${escapeHtml(c.contactPerson || '—')}${c.contactRole ? ` <span class="muted small">(${escapeHtml(c.contactRole)})</span>` : ''}</strong></div>
          <div class="detail-kv__item"><small>NIP</small><strong class="mono">${escapeHtml(c.nip || '—')}</strong></div>
          <div class="detail-kv__item"><small>Telefon</small>${phone ? `<a href="${escapeHtml(telHref(phone))}">${escapeHtml(phone)}</a>` : '<strong>—</strong>'}</div>
          <div class="detail-kv__item"><small>E-mail</small>${c.email ? `<a href="mailto:${escapeHtml(c.email)}">${escapeHtml(c.email)}</a>` : '<strong>—</strong>'}</div>
        </div>

        ${c.notes ? `<div class="notice">${icon('info')}<div>${escapeHtml(c.notes)}</div></div>` : ''}

        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:12px">
            <div class="segmented" role="tablist" aria-label="Szczegóły klienta">
              <button type="button" role="tab" data-c-tab="timeline" aria-selected="${tab === 'timeline'}">Historia</button>
              <button type="button" role="tab" data-c-tab="deals" aria-selected="${tab === 'deals'}">Oferty <span class="count">${s.dealsCount}</span></button>
              <button type="button" role="tab" data-c-tab="orders" aria-selected="${tab === 'orders'}">Zamówienia <span class="count">${s.ordersCount}</span></button>
            </div>
            ${tab === 'deals' ? `<button type="button" class="btn btn--sm btn--soft" data-c-act="deal">${icon('plus')} Oferta</button>` : ''}
            ${tab === 'orders' ? `<button type="button" class="btn btn--sm btn--soft" data-c-act="order">${icon('plus')} Zamówienie</button>` : ''}
          </div>
          <div id="client-tab-panel">${tabContent}</div>
        </div>
      </div>`;

    bindBodyEvents(panel, tab);
  };

  let currentEntry = null;
  const bindBodyEvents = (panel, tab) => {
    panel.querySelectorAll('[data-c-tab]').forEach((btn) => {
      btn.addEventListener('click', () => renderBody(panel, btn.dataset.cTab));
    });

    panel.querySelectorAll('[data-c-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.cAct;
        const after = () => {
          if (currentEntry && !currentEntry.closed) renderBody(panel, tab);
        };
        if (act === 'visit') openVisitForm(null, { clientId }, after);
        else if (act === 'task') openTaskForm(null, { clientId }, after);
        else if (act === 'deal') openDealForm(null, { clientId }, after);
        else if (act === 'order') openOrderForm(null, { clientId }, after);
        else if (act === 'audit') { closeAllModals(); location.hash = `#/audyt?clientId=${encodeURIComponent(clientId)}`; }
        else if (act === 'catalog') { closeAllModals(); location.hash = `#/katalog?clientId=${encodeURIComponent(clientId)}`; }
      });
    });

    panel.querySelectorAll('[data-edit-deal]').forEach((btn) => {
      btn.addEventListener('click', () => openDealForm(btn.dataset.editDeal, {}, () => {
        if (currentEntry && !currentEntry.closed) renderBody(panel, 'deals');
      }));
    });

    const noteForm = panel.querySelector('#inline-note-form');
    if (noteForm) {
      noteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = noteForm.elements.text.value.trim();
        const errEl = noteForm.querySelector('.field__error');
        if (!text) {
          errEl.textContent = 'Wpisz treść notatki.';
          noteForm.elements.text.focus();
          return;
        }
        const kind = noteForm.elements.kind.value;
        const touch = noteForm.elements.touch.checked;
        addClientNote(clientId, text, touch, kind);
        showToast('Zapisano wpis w historii klienta.');
        renderBody(panel, 'timeline');
      });
    }
  };

  currentEntry = openModal({
    title: c.name,
    subtitle: 'Karta klienta B2B',
    variant: 'drawer',
    body: '<div></div>',
    footer: `
      <button type="button" class="btn btn--danger btn--sm" id="cd-delete">${icon('trash')} Usuń</button>
      <span style="flex:1"></span>
      <button type="button" class="btn btn--secondary" id="cd-edit">${icon('edit')} Edytuj dane</button>
      <button type="button" class="btn btn--primary" id="cd-visit">${icon('route')} Zaplanuj wizytę</button>`,
    onMount: (panel) => {
      renderBody(panel, activeTab);
      panel.querySelector('#cd-edit').addEventListener('click', () => {
        openClientForm(clientId, () => {
          closeModal(currentEntry, true);
          openClientDetail(clientId);
        });
      });
      panel.querySelector('#cd-visit').addEventListener('click', () => {
        openVisitForm(null, { clientId });
      });
      panel.querySelector('#cd-delete').addEventListener('click', async () => {
        const ok = await confirmDialog({
          title: 'Usunąć klienta?',
          message: `Usuniesz kartę „${c.name}” wraz z planowanymi wizytami, ofertami i zadaniami. Operacji nie można cofnąć.`,
          confirmLabel: 'Usuń klienta',
          danger: true,
        });
        if (!ok) return;
        const res = deleteClient(clientId);
        if (!res.ok) {
          showToast(res.reason, 'error', 5200);
          return;
        }
        closeAllModals();
        showToast('Usunięto klienta.');
      });
    },
  });
}

/* --------------------------------------------------------------------------
   Plan zbiorczy — wiele adresów, automatyczne terminy i GPS dla klientów
   -------------------------------------------------------------------------- */

function normalizeRouteAddress(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pl-PL')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function routeRowsForAddresses(addresses) {
  const clients = getState().clients;
  return addresses.map((address, index) => {
    const normalized = normalizeRouteAddress(address);
    const client = clients.find((candidate) => normalizeRouteAddress(clientAddress(candidate)) === normalized) || null;
    return { address, index, client, clientId: client?.id || '' };
  });
}

function orderRouteRows(rows) {
  const canOptimize = rows.length > 1 && rows.every((row) => row.client
    && row.client.lat != null && row.client.lng != null
    && Number.isFinite(Number(row.client.lat)) && Number.isFinite(Number(row.client.lng)));
  if (!canOptimize) return { rows, optimized: false };
  const ordered = optimizeRouteOrder(
    rows.map((row) => ({ ...row, clientId: row.client.id })),
    getClientsMap(),
    getActiveDomain().startCoords,
  ).ordered;
  return { rows: ordered, optimized: true };
}

export function openBulkVisitPlanner(preset = {}) {
  const initialDate = preset.date || todayISO();
  const existing = getVisitsByDate(initialDate).filter((visit) => visit.status !== 'cancelled');
  const lastExisting = existing.reduce((latest, visit) => {
    const [hour, minute] = String(visit.time || '09:00').split(':').map(Number);
    return Math.max(latest, hour * 60 + minute + (Number(visit.durationMin) || 45));
  }, 8 * 60 + 30);
  const nextStartMinute = lastExisting + 20;
  const initialStart = existing.length && nextStartMinute < 23 * 60 + 59
    ? `${String(Math.floor(nextStartMinute / 60)).padStart(2, '0')}:${String(nextStartMinute % 60).padStart(2, '0')}`
    : '09:00';

  const entry = openModal({
    title: 'Zaplanuj kilka przystanków',
    subtitle: 'Wklej adresy — system wyliczy godziny, a rozpoznane punkty ułoży według GPS.',
    size: 'lg',
    body: `
      <form id="bulk-route-form" class="form-grid" novalidate>
        <div class="field span-2">
          <label for="br-addresses">Adresy <span class="req">*</span></label>
          <textarea class="input" id="br-addresses" name="addresses" rows="6" required maxlength="5000" placeholder="Jeden adres w każdym wierszu, np.&#10;ul. Długa 10, 80-827 Gdańsk&#10;ul. Grunwaldzka 20, 80-236 Gdańsk&#10;al. Zwycięstwa 5, 80-219 Gdańsk"></textarea>
          <p class="field__hint">Każdy niepusty wiersz to osobny przystanek. Możesz wkleić listę prosto z notatnika.</p>
        </div>
        <div class="field">
          <label for="br-date">Dzień trasy <span class="req">*</span></label>
          <input class="input" type="date" id="br-date" name="date" required value="${escapeHtml(initialDate)}">
        </div>
        <div class="field">
          <label for="br-start">Początek dnia</label>
          <input class="input" type="time" id="br-start" name="startTime" required value="${escapeHtml(initialStart)}">
        </div>
        <div class="field">
          <label for="br-duration">Czas jednej wizyty</label>
          <select class="select" id="br-duration" name="durationMin">
            ${[30, 45, 60, 90].map((m) => `<option value="${m}" ${m === 45 ? 'selected' : ''}>${m} min</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="br-buffer">Przerwa / dojazd</label>
          <select class="select" id="br-buffer" name="travelBufferMin">
            ${[0, 15, 20, 30, 45, 60].map((m) => `<option value="${m}" ${m === 20 ? 'selected' : ''}>${m} min</option>`).join('')}
          </select>
        </div>
        <div class="field span-2">
          <div id="br-preview" class="card" aria-live="polite" style="padding:14px 16px"></div>
        </div>
      </form>`,
    footer: `
      <button type="button" class="btn btn--secondary" data-modal-close>Anuluj</button>
      <button type="submit" form="bulk-route-form" class="btn btn--primary">${icon('spark')} Ułóż i dodaj do trasy</button>`,
    onMount: (panel) => {
      const form = panel.querySelector('#bulk-route-form');
      const addressesInput = form.elements.addresses;
      const preview = panel.querySelector('#br-preview');

      const getPlan = () => {
        const addresses = addressesInput.value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
        if (!addresses.length) return { addresses, rows: [], slots: [], optimized: false, error: 'Wklej adresy — po jednym w każdym wierszu.' };
        if (addresses.length > 20) return { addresses, rows: [], slots: [], optimized: false, error: 'Jedna trasa może mieć maksymalnie 20 przystanków.' };
        const route = orderRouteRows(routeRowsForAddresses(addresses));
        try {
          const slots = buildAutoVisitSchedule(route.rows.map((row) => row.address), {
            startTime: form.elements.startTime.value,
            durationMin: Number(form.elements.durationMin.value),
            travelBufferMin: Number(form.elements.travelBufferMin.value),
          });
          return { addresses, ...route, slots, error: '' };
        } catch (error) {
          return { addresses, ...route, slots: [], error: error.message };
        }
      };

      const renderPreview = () => {
        const plan = getPlan();
        if (plan.error) {
          preview.innerHTML = `<p class="small muted">${escapeHtml(plan.error)}</p>`;
          return;
        }
        const matchedCount = plan.rows.filter((row) => row.client).length;
        const routeNote = plan.optimized
          ? `Kolejność dobrana według zapisanych współrzędnych GPS (${matchedCount} dopasowanych klientów).`
          : 'Godziny wyliczane automatycznie; kolejność zgodna z listą. Adresy można później zoptymalizować GPS, jeśli są zapisane w kartach klientów.';
        preview.innerHTML = `
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap">
            <strong>Podgląd · ${plan.slots.length} przystanków</strong>
            <span class="tiny muted">${escapeHtml(routeNote)}</span>
          </div>
          <ol style="margin:10px 0 0;padding-left:22px;display:grid;gap:5px">
            ${plan.slots.map((slot, index) => `<li class="small"><strong class="mono">${escapeHtml(slot.time)}–${escapeHtml(slot.endTime)}</strong> · ${escapeHtml(slot.address)}${plan.rows[index]?.client ? ` <span class="tiny muted">(${escapeHtml(plan.rows[index].client.name)})</span>` : ''}</li>`).join('')}
          </ol>`;
      };

      ['input', 'change'].forEach((eventName) => form.addEventListener(eventName, renderPreview));
      renderPreview();

      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const plan = getPlan();
        if (plan.error) {
          showToast(plan.error, 'warning');
          return;
        }
        if (plan.slots.length < 2) {
          showToast('Dodaj co najmniej dwa adresy, aby zaplanować serię.', 'warning');
          return;
        }
        const date = form.elements.date.value;
        if (!date) {
          showToast('Wybierz dzień trasy.', 'warning');
          return;
        }

        const existingVisits = getVisitsByDate(date).filter((visit) => visit.status !== 'cancelled');
        const overlaps = plan.slots.some((slot) => {
          const start = slot.time.split(':').reduce((sum, n) => sum * 60 + Number(n), 0);
          const end = start + slot.durationMin;
          return existingVisits.some((visit) => {
            const [hour, minute] = String(visit.time || '09:00').split(':').map(Number);
            const oldStart = hour * 60 + minute;
            const oldEnd = oldStart + (Number(visit.durationMin) || 45);
            return start < oldEnd && end > oldStart;
          });
        });
        if (overlaps) {
          showToast('Plan nakłada się na istniejącą wizytę. Zmień godzinę startu lub dzień.', 'warning');
          return;
        }

        const purpose = getActiveDomain().visitPurposes[0] || 'Wizyta handlowa';
        plan.slots.forEach((slot, index) => {
          const row = plan.rows[index];
          saveVisit({
            date,
            time: slot.time,
            durationMin: slot.durationMin,
            clientId: row.client?.id || '',
            stopName: row.client?.name || `Przystanek ${index + 1}`,
            address: row.address,
            purpose,
            status: 'planned',
            order: index,
          });
        });
        closeModal(entry);
        showToast(`Zaplanowano ${plan.slots.length} przystanków na ${formatDateShort(date)}.`);
      });
    },
  });
  return entry;
}

/* --------------------------------------------------------------------------
   Wizyta — planowanie / edycja
   -------------------------------------------------------------------------- */

export function openVisitForm(visitId = null, preset = {}, onSaved = null) {
  const v = visitId ? getState().visits.find((x) => x.id === visitId) : null;
  const isEdit = Boolean(v);
  const next = getNextVisit();
  const defaultTime = v?.time || (next ? addMinutesToHM(next.time, (next.durationMin || 45) + 30) : '09:00');
  const selectedClient = v?.clientId || preset.clientId || '';
  const c0 = selectedClient ? getClient(selectedClient) : null;

  const entry = openModal({
    title: isEdit ? 'Edytuj wizytę' : 'Zaplanuj wizytę w trasie',
    subtitle: 'Przystanek pojawi się w planie dnia i na pulpicie',
    body: `
      <form id="visit-form" class="form-grid" novalidate>
        <div class="field span-2">
          <label for="vf-client">Klient${isEdit && !v.clientId ? ' (opcjonalnie dla adresu spoza bazy)' : ' <span class="req">*</span>'}</label>
          <select class="select" id="vf-client" name="clientId" ${isEdit && !v.clientId ? '' : 'required'}>${clientOptionsHTML(selectedClient, { allowEmpty: isEdit && !v.clientId, emptyLabel: '— Adres spoza bazy —' })}</select>
        </div>
        ${isEdit && !v.clientId ? `<div class="field span-2"><label for="vf-stop-name">Nazwa przystanku</label><input class="input" id="vf-stop-name" name="stopName" maxlength="100" value="${escapeHtml(v.stopName || '')}" placeholder="Np. Hurtownia — wejście od zaplecza"></div>` : ''}
        <div class="field">
          <label for="vf-date">Data <span class="req">*</span></label>
          <input class="input" type="date" id="vf-date" name="date" required value="${escapeHtml(v?.date || preset.date || todayISO())}">
        </div>
        <div class="field">
          <label for="vf-time">Godzina <span class="req">*</span></label>
          <div style="display:grid;grid-template-columns:1fr auto;gap:8px">
            <input class="input" type="time" id="vf-time" name="time" required value="${escapeHtml(defaultTime)}">
            <select class="select" name="durationMin" aria-label="Czas trwania" style="width:96px">
              ${[30, 45, 60, 90, 120].map((m) => `<option value="${m}" ${Number(v?.durationMin || 45) === m ? 'selected' : ''}>${m} min</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field span-2">
          <label for="vf-purpose">Cel wizyty <span class="req">*</span></label>
          <input class="input" id="vf-purpose" name="purpose" required list="purpose-list" maxlength="140" value="${escapeHtml(v?.purpose || preset.purpose || 'Uzupełnienie zamówienia')}" placeholder="Np. Prezentacja oferty, negocjacje, odbiór zamówienia">
          <datalist id="purpose-list">
            <option value="Uzupełnienie zamówienia"></option>
            <option value="Prezentacja oferty i próbek"></option>
            <option value="Pierwsze spotkanie — audyt potrzeb"></option>
            <option value="Negocjacje umowy ramowej"></option>
            <option value="Przegląd współpracy i prognoza"></option>
            <option value="Reaktywacja klienta"></option>
            <option value="Szkolenie / wdrożenie produktu"></option>
          </datalist>
        </div>
        <div class="field span-2">
          <label for="vf-address">Adres wizyty (opcjonalnie — domyślnie adres klienta)</label>
          <input class="input" id="vf-address" name="address" maxlength="180" value="${escapeHtml(v?.address || '')}" placeholder="${escapeHtml(c0 ? clientAddress(c0) : 'Inny adres, np. oddział / magazyn / budowa')}">
          <p class="field__hint">Zostaw puste, aby nawigować pod adres z karty klienta.</p>
        </div>
        <div class="field">
          <label for="vf-km">Dystans dojazdu (km)</label>
          <input class="input" type="number" id="vf-km" name="km" min="0" max="2000" step="0.5" value="${v?.km ?? ''}" placeholder="Np. 24">
        </div>
        ${isEdit ? `
        <div class="field">
          <label for="vf-status">Status</label>
          <select class="select" id="vf-status" name="status">
            <option value="planned" ${v.status === 'planned' ? 'selected' : ''}>Zaplanowana</option>
            <option value="cancelled" ${v.status === 'cancelled' ? 'selected' : ''}>Odwołana</option>
            <option value="done" ${v.status === 'done' ? 'selected' : ''} disabled>Zakończona (przez raport)</option>
          </select>
        </div>` : ''}
      </form>`,
    footer: `
      ${isEdit ? `<button type="button" class="btn btn--danger btn--sm" id="vf-delete">${icon('trash')} Usuń</button><span style="flex:1"></span>` : ''}
      <button type="button" class="btn btn--secondary" data-modal-close>Anuluj</button>
      <button type="submit" form="visit-form" class="btn btn--primary">${icon('check')} ${isEdit ? 'Zapisz wizytę' : 'Dodaj do trasy'}</button>`,
    onMount: (panel) => {
      const form = panel.querySelector('#visit-form');
      bindLiveValidation(form);
      const clientSel = form.elements.clientId;
      const addrInput = form.elements.address;
      clientSel.addEventListener('change', () => {
        const c = getClient(clientSel.value);
        addrInput.placeholder = c ? clientAddress(c) : '';
      });

      if (isEdit) {
        panel.querySelector('#vf-delete').addEventListener('click', async () => {
          const ok = await confirmDialog({
            title: 'Usunąć wizytę z trasy?',
            message: 'Wizyta zostanie usunięta z planu dnia. Zaksięgowane zamówienia pozostaną bez zmian.',
            confirmLabel: 'Usuń wizytę',
            danger: true,
          });
          if (!ok) return;
          deleteVisit(visitId);
          closeAllModals();
          showToast('Usunięto wizytę z planu.');
        });
      }

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateForm(form)) return;
        const fd = new FormData(form);
        const data = {
          clientId: fd.get('clientId'),
          stopName: String(fd.get('stopName') || '').trim(),
          date: fd.get('date'),
          time: fd.get('time'),
          durationMin: Number(fd.get('durationMin')) || 45,
          purpose: String(fd.get('purpose') || '').trim(),
          address: String(fd.get('address') || '').trim(),
          km: fd.get('km') !== '' ? Number(fd.get('km')) : null,
        };
        if (isEdit && fd.get('status') === 'cancelled') {
          setVisitStatus(visitId, 'cancelled');
        } else if (isEdit && v.status === 'cancelled') {
          data.status = 'planned';
        }
        saveVisit(data, visitId);
        closeModal(entry);
        showToast(isEdit ? 'Zaktualizowano wizytę.' : 'Dodano wizytę do trasy.');
        if (typeof onSaved === 'function') onSaved();
      });
    },
  });
}

/* --------------------------------------------------------------------------
   Wizyta — rozpoczęcie i raport zakończenia
   -------------------------------------------------------------------------- */

export function openVisitReport(visitId, { checkInFirst = false } = {}) {
  const v = getState().visits.find((x) => x.id === visitId);
  if (!v) return;
  const c = getClient(v.clientId);

  if (checkInFirst && v.status === 'planned') {
    const entryStart = openModal({
      title: 'Rozpocząć wizytę?',
      subtitle: `${v.time} · ${c?.name || 'Klient'}`,
      body: `
        <div class="stack" style="gap:12px">
          <p style="color:var(--text-2);font-size:13.5px"><strong>Cel:</strong> ${escapeHtml(v.purpose || 'Spotkanie handlowe')}</p>
          ${c?.notes ? `<div class="notice">${icon('info')}<div>${escapeHtml(c.notes)}</div></div>` : ''}
          <p class="small muted">Rejestracja rozpoczęcia zapisze godzinę wejścia. Po spotkaniu uzupełnisz krótki raport — wynik, zamówienie i kolejny krok zajmą Ci mniej niż 30 sekund.</p>
        </div>`,
      footer: `
        <button type="button" class="btn btn--secondary" data-act="skip">Raport od razu</button>
        <button type="button" class="btn btn--primary" data-act="start">${icon('play')} Rozpocznij wizytę</button>`,
      onMount: (panel) => {
        panel.querySelector('[data-act="skip"]').addEventListener('click', () => {
          closeModal(entryStart, true);
          openVisitReport(visitId);
        });
        panel.querySelector('[data-act="start"]').addEventListener('click', () => {
          checkInVisit(visitId);
          closeModal(entryStart);
          showToast(`Rozpoczęto wizytę u ${c?.name || 'klienta'}. Powodzenia!`, 'info');
        });
      },
    });
    return;
  }

  const defaultOutcome = v.report?.outcome || 'order';
  const entry = openModal({
    title: v.status === 'done' ? 'Edytuj raport z wizyty' : 'Zakończ wizytę — raport',
    subtitle: `${c?.name || 'Klient'} · ${v.date} ${v.time}`,
    size: 'lg',
    body: `
      <form id="report-form" class="stack" style="gap:16px" novalidate>
        <div class="field">
          <span class="field__label" id="outcome-label">Wynik wizyty <span class="req">*</span></span>
          <div class="outcome-grid" role="radiogroup" aria-labelledby="outcome-label">
            ${Object.entries(OUTCOMES).map(([key, o]) => `
              <div class="outcome-option">
                <input type="radio" name="outcome" id="oc-${key}" value="${key}" ${defaultOutcome === key ? 'checked' : ''}>
                <label for="oc-${key}">${icon(o.icon)} ${escapeHtml(o.label)}</label>
              </div>`).join('')}
          </div>
        </div>

        <div class="field">
          <label for="rf-summary">Co ustalono? <span class="req">*</span></label>
          <textarea class="textarea" id="rf-summary" name="summary" required maxlength="1200" placeholder="Np. Klient potwierdził wolumen na ten miesiąc, prosi o wycenę większego nakładu i dostawę w dwóch transzach…" autofocus>${escapeHtml(v.report?.summary || '')}</textarea>
        </div>

        <div id="rf-order-box" class="card" style="padding:14px;display:grid;gap:10px;background:var(--success-bg);border-color:var(--success-border)">
          <label class="checkbox-row strong"><input type="checkbox" name="createOrder" checked> Dodaj zamówienie do sprzedaży</label>
          <div class="form-grid">
            <div class="field">
              <label for="rf-order-value">Wartość netto (PLN) <span class="req">*</span></label>
              <input class="input num" type="number" id="rf-order-value" name="orderValue" min="1" step="0.01" value="${v.report?.orderValue || ''}" placeholder="Np. 12500">
            </div>
            <div class="field">
              <label for="rf-order-note">Czego dotyczy zamówienie</label>
              <input class="input" id="rf-order-note" name="orderNote" maxlength="140" value="${escapeHtml(v.purpose || '')}">
            </div>
          </div>
        </div>

        <div id="rf-offer-box" class="card" style="padding:14px;display:grid;gap:10px;background:var(--violet-bg)">
          <label class="checkbox-row strong"><input type="checkbox" name="createDeal" checked> Dodaj szansę do lejka (etap: Oferta wysłana)</label>
          <div class="form-grid">
            <div class="field">
              <label for="rf-deal-value">Wartość oferty netto (PLN) <span class="req">*</span></label>
              <input class="input num" type="number" id="rf-deal-value" name="dealValue" min="1" step="0.01" value="" placeholder="Np. 24000">
            </div>
            <div class="field">
              <label for="rf-deal-title">Nazwa oferty</label>
              <input class="input" id="rf-deal-title" name="dealTitle" maxlength="140" value="Oferta po wizycie — ${escapeHtml(c?.name || '')}">
            </div>
          </div>
        </div>

        <div class="card" style="padding:14px;display:grid;gap:10px">
          <label class="checkbox-row strong"><input type="checkbox" name="createTask" checked> Zaplanuj następny krok (follow-up)</label>
          <div class="form-grid">
            <div class="field span-2">
              <label for="rf-next-step">Następny krok</label>
              <input class="input" id="rf-next-step" name="nextStep" maxlength="140" value="${escapeHtml(v.report?.nextStep || '')}" placeholder="Np. Przesłać wycenę / zadzwonić z potwierdzeniem dostawy">
            </div>
            <div class="field">
              <label for="rf-next-date">Termin</label>
              <input class="input" type="date" id="rf-next-date" name="nextDate" value="${escapeHtml(v.report?.nextDate || addDays(todayISO(), 2))}">
            </div>
            <div class="field">
              <label for="rf-task-type">Rodzaj zadania</label>
              <select class="select" id="rf-task-type" name="taskType">
                ${Object.entries(TASK_TYPES).map(([k, t]) => `<option value="${k}">${t.label}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        <div class="field" style="max-width:200px">
          <label for="rf-km">Przejechane km (od poprzedniego punktu)</label>
          <input class="input num" type="number" id="rf-km" name="km" min="0" max="2000" step="0.5" value="${v.km ?? ''}" placeholder="Np. 18">
        </div>
      </form>`,
    footer: `
      <button type="button" class="btn btn--secondary" data-modal-close>Anuluj</button>
      <button type="submit" form="report-form" class="btn btn--success">${icon('check')} Zapisz i zakończ wizytę</button>`,
    onMount: (panel) => {
      const form = panel.querySelector('#report-form');
      bindLiveValidation(form);
      const orderBox = panel.querySelector('#rf-order-box');
      const offerBox = panel.querySelector('#rf-offer-box');

      const syncBoxes = () => {
        const oc = form.elements.outcome.value;
        const orderChecked = form.elements.createOrder.checked;
        const dealChecked = form.elements.createDeal.checked;
        orderBox.hidden = !(oc === 'order' || orderChecked);
        offerBox.hidden = !(oc === 'offer' || dealChecked);
        form.elements.orderValue.required = !orderBox.hidden && orderChecked;
        form.elements.dealValue.required = !offerBox.hidden && dealChecked;
      };

      form.querySelectorAll('input[name="outcome"]').forEach((r) => {
        r.addEventListener('change', () => {
          form.elements.createOrder.checked = r.value === 'order';
          form.elements.createDeal.checked = r.value === 'offer';
          syncBoxes();
        });
      });
      form.elements.createOrder.addEventListener('change', syncBoxes);
      form.elements.createDeal.addEventListener('change', syncBoxes);
      syncBoxes();

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateForm(form)) return;
        const fd = new FormData(form);
        const createOrder = form.elements.createOrder.checked;
        const createDeal = form.elements.createDeal.checked;
        const createTask = form.elements.createTask.checked && Boolean(String(fd.get('nextStep') || '').trim());
        const kmRaw = String(fd.get('km') || '').trim();

        const res = completeVisit(visitId, {
          outcome: fd.get('outcome'),
          summary: String(fd.get('summary') || '').trim(),
          orderValue: createOrder ? Number(fd.get('orderValue')) : null,
          nextStep: String(fd.get('nextStep') || '').trim(),
          nextDate: fd.get('nextDate') || null,
        }, {
          km: kmRaw !== '' ? Number(kmRaw) : undefined,
          createOrder,
          orderValue: Number(fd.get('orderValue')),
          orderNote: String(fd.get('orderNote') || '').trim(),
          createDeal,
          dealValue: Number(fd.get('dealValue')),
          dealTitle: String(fd.get('dealTitle') || '').trim(),
          createTask,
          taskType: fd.get('taskType'),
        });

        closeAllModals();
        const parts = ['Wizyta zakończona'];
        if (res.createdOrder) parts.push(`zamówienie ${formatPLN(res.createdOrder.valueNet)}`);
        if (res.createdDeal) parts.push(`oferta ${formatPLN(res.createdDeal.value)}`);
        if (res.createdTask) parts.push('zadanie follow-up');
        showToast(parts.join(' · '));
      });
    },
  });
}

/* --------------------------------------------------------------------------
   Szansa / oferta w lejku
   -------------------------------------------------------------------------- */

export function openDealForm(dealId = null, preset = {}, onSaved = null) {
  const d = dealId ? getState().deals.find((x) => x.id === dealId) : null;
  const isEdit = Boolean(d);
  const allStages = [...STAGES, STAGE_LOST];
  const selectedClient = d?.clientId || preset.clientId || '';
  const initStage = d?.stage || 'lead';

  const entry = openModal({
    title: isEdit ? 'Edytuj szansę / ofertę' : 'Nowa szansa w lejku',
    subtitle: 'Wartość netto i prawdopodobieństwo zasilają prognozę sprzedaży',
    body: `
      <form id="deal-form" class="form-grid" novalidate>
        <div class="field span-2">
          <label for="df-client">Klient <span class="req">*</span></label>
          <select class="select" id="df-client" name="clientId" required>${clientOptionsHTML(selectedClient)}</select>
        </div>
        <div class="field span-2">
          <label for="df-title">Nazwa szansy / oferty <span class="req">*</span></label>
          <input class="input" id="df-title" name="title" required maxlength="140" value="${escapeHtml(d?.title || '')}" placeholder="Np. Roczna umowa na opakowania i folie" autofocus>
        </div>
        <div class="field">
          <label for="df-value">Wartość netto (PLN) <span class="req">*</span></label>
          <input class="input num" type="number" id="df-value" name="value" required min="1" step="0.01" value="${d?.value ?? ''}" placeholder="Np. 25000">
        </div>
        <div class="field">
          <label for="df-close">Planowane zamknięcie <span class="req">*</span></label>
          <input class="input" type="date" id="df-close" name="expectedClose" required value="${escapeHtml(d?.expectedClose || addDays(todayISO(), 14))}">
        </div>
        <div class="field">
          <label for="df-stage">Etap lejka</label>
          <select class="select" id="df-stage" name="stage">
            ${allStages.map((s) => `<option value="${s.id}" ${initStage === s.id ? 'selected' : ''}>${s.label}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="df-prob">Prawdopodobieństwo (%)</label>
          <input class="input num" type="number" id="df-prob" name="probability" min="0" max="100" step="5" value="${d?.probability ?? stageInfo(initStage).probability}">
        </div>
        <div class="field span-2" id="df-lost-wrap" hidden>
          <label for="df-lost">Powód przegranej</label>
          <input class="input" id="df-lost" name="lostReason" maxlength="160" value="${escapeHtml(d?.lostReason || '')}" placeholder="Np. cena konkurencji, brak budżetu, termin dostawy">
        </div>
        <div class="field span-2">
          <label for="df-notes">Notatki / warunki</label>
          <textarea class="textarea" id="df-notes" name="notes" maxlength="1000" placeholder="Rabat, warunki dostawy, osoba decyzyjna, obiekcje…">${escapeHtml(d?.notes || '')}</textarea>
        </div>
      </form>`,
    footer: `
      ${isEdit ? `<button type="button" class="btn btn--danger btn--sm" id="df-delete">${icon('trash')} Usuń</button><span style="flex:1"></span>` : ''}
      <button type="button" class="btn btn--secondary" data-modal-close>Anuluj</button>
      <button type="submit" form="deal-form" class="btn btn--primary">${icon('check')} ${isEdit ? 'Zapisz zmiany' : 'Dodaj do lejka'}</button>`,
    onMount: (panel) => {
      const form = panel.querySelector('#deal-form');
      bindLiveValidation(form);
      const stageSel = form.elements.stage;
      const probInput = form.elements.probability;
      const lostWrap = panel.querySelector('#df-lost-wrap');
      let probTouched = isEdit;
      probInput.addEventListener('input', () => { probTouched = true; });
      const syncStage = () => {
        if (!probTouched) probInput.value = stageInfo(stageSel.value).probability;
        lostWrap.hidden = stageSel.value !== 'lost';
      };
      stageSel.addEventListener('change', syncStage);
      syncStage();

      if (isEdit) {
        panel.querySelector('#df-delete').addEventListener('click', async () => {
          const ok = await confirmDialog({
            title: 'Usunąć szansę z lejka?',
            message: `Usuniesz „${d.title}”. Zaksięgowane zamówienia nie zostaną zmienione.`,
            confirmLabel: 'Usuń szansę',
            danger: true,
          });
          if (!ok) return;
          deleteDeal(dealId);
          closeAllModals();
          showToast('Usunięto szansę z lejka.');
        });
      }

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateForm(form)) return;
        const fd = new FormData(form);
        const data = {
          clientId: fd.get('clientId'),
          title: String(fd.get('title') || '').trim(),
          value: Number(fd.get('value')),
          expectedClose: fd.get('expectedClose'),
          stage: fd.get('stage'),
          probability: Math.min(100, Math.max(0, Number(fd.get('probability')) || 0)),
          lostReason: String(fd.get('lostReason') || '').trim(),
          notes: String(fd.get('notes') || '').trim(),
        };
        saveDeal(data, dealId);
        closeModal(entry);
        showToast(isEdit ? 'Zapisano szansę sprzedażową.' : 'Dodano szansę do lejka.');
        if (typeof onSaved === 'function') onSaved();
      });
    },
  });
}

/* --------------------------------------------------------------------------
   Zamówienie
   -------------------------------------------------------------------------- */

export function openOrderForm(orderId = null, preset = {}, onSaved = null) {
  const o = orderId ? getState().orders.find((x) => x.id === orderId) : null;
  const isEdit = Boolean(o);
  const selectedClient = o?.clientId || preset.clientId || '';

  const renderDealOptions = (clientId, selectedDeal) => {
    const deals = getState().deals.filter((d) => !clientId || d.clientId === clientId);
    return `<option value="">— Brak powiązania —</option>${deals.map((d) => `<option value="${d.id}" ${d.id === selectedDeal ? 'selected' : ''}>${escapeHtml(d.title)} (${escapeHtml(formatCompactPLN(d.value))})</option>`).join('')}`;
  };

  const entry = openModal({
    title: isEdit ? `Edytuj ${o.number}` : 'Nowe zamówienie',
    subtitle: 'Wartość netto wlicza się do celu miesiąca i prowizji',
    body: `
      <form id="order-form" class="form-grid" novalidate>
        <div class="field span-2">
          <label for="of-client">Klient <span class="req">*</span></label>
          <select class="select" id="of-client" name="clientId" required>${clientOptionsHTML(selectedClient)}</select>
        </div>
        <div class="field">
          <label for="of-value">Wartość netto (PLN) <span class="req">*</span></label>
          <input class="input num" type="number" id="of-value" name="valueNet" required min="1" step="0.01" value="${o?.valueNet ?? preset.valueNet ?? ''}" placeholder="Np. 14800" autofocus>
        </div>
        <div class="field">
          <label for="of-date">Data zamówienia <span class="req">*</span></label>
          <input class="input" type="date" id="of-date" name="date" required value="${escapeHtml(o?.date || preset.date || todayISO())}">
        </div>
        <div class="field">
          <label for="of-status">Status realizacji</label>
          <select class="select" id="of-status" name="status">
            ${Object.entries(ORDER_STATUSES).map(([k, s]) => `<option value="${k}" ${(o?.status || 'new') === k ? 'selected' : ''}>${s.label}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="of-source">Źródło zamówienia</label>
          <select class="select" id="of-source" name="source">
            <option value="visit" ${(o?.source || preset.source || 'visit') === 'visit' ? 'selected' : ''}>Wizyta w terenie</option>
            <option value="phone" ${(o?.source || preset.source) === 'phone' ? 'selected' : ''}>Telefon</option>
            <option value="email" ${(o?.source || preset.source) === 'email' ? 'selected' : ''}>E-mail</option>
            <option value="offer" ${(o?.source || preset.source) === 'offer' ? 'selected' : ''}>Wygrana oferta</option>
          </select>
        </div>
        <div class="field span-2">
          <label for="of-sim">${escapeHtml(getActiveDomain().unitMetric.label)} (${escapeHtml(getActiveDomain().unitMetric.unit)}) — opcjonalnie</label>
          <input class="input num" type="number" id="of-sim" name="simUnits" min="0" step="1" value="${o?.simUnits ?? preset.simUnits ?? 0}" placeholder="0">
        </div>
        <div class="field span-2">
          <label for="of-deal">Powiązana szansa z lejka (opcjonalnie)</label>
          <select class="select" id="of-deal" name="dealId">${renderDealOptions(selectedClient, o?.dealId || preset.dealId)}</select>
        </div>
        <div class="field span-2">
          <label for="of-note">Opis / asortyment</label>
          <input class="input" id="of-note" name="note" maxlength="180" value="${escapeHtml(o?.note || preset.note || '')}" placeholder="Np. 40 kartonów + 12 rolek stretch maszynowego">
        </div>
      </form>`,
    footer: `
      ${isEdit ? `<button type="button" class="btn btn--danger btn--sm" id="of-delete">${icon('trash')} Usuń</button><span style="flex:1"></span>` : ''}
      <button type="button" class="btn btn--secondary" data-modal-close>Anuluj</button>
      <button type="submit" form="order-form" class="btn btn--primary">${icon('check')} ${isEdit ? 'Zapisz zmiany' : 'Zaksięguj zamówienie'}</button>`,
    onMount: (panel) => {
      const form = panel.querySelector('#order-form');
      bindLiveValidation(form);
      const clientSel = form.elements.clientId;
      const dealSel = form.elements.dealId;
      clientSel.addEventListener('change', () => {
        dealSel.innerHTML = renderDealOptions(clientSel.value, null);
      });
      dealSel.addEventListener('change', () => {
        const d = getState().deals.find((x) => x.id === dealSel.value);
        if (d && !form.elements.valueNet.value) {
          form.elements.valueNet.value = d.value;
          form.elements.source.value = 'offer';
        }
      });

      if (isEdit) {
        panel.querySelector('#of-delete').addEventListener('click', async () => {
          const ok = await confirmDialog({
            title: 'Usunąć zamówienie?',
            message: `Usuniesz ${o.number} na kwotę ${formatPLN(o.valueNet)}. Cel miesiąca i prowizja przeliczą się automatycznie.`,
            confirmLabel: 'Usuń zamówienie',
            danger: true,
          });
          if (!ok) return;
          deleteOrder(orderId);
          closeAllModals();
          showToast('Usunięto zamówienie.');
        });
      }

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateForm(form)) return;
        const fd = new FormData(form);
        const data = {
          clientId: fd.get('clientId'),
          valueNet: Number(fd.get('valueNet')),
          simUnits: Math.max(0, Number(fd.get('simUnits')) || 0),
          date: fd.get('date'),
          status: fd.get('status'),
          source: fd.get('source'),
          dealId: fd.get('dealId') || null,
          visitId: o?.visitId || preset.visitId || null,
          note: String(fd.get('note') || '').trim(),
        };
        const saved = saveOrder(data, orderId);
        closeModal(entry);
        showToast(isEdit ? 'Zaktualizowano zamówienie.' : `Zaksięgowano ${saved.number} na ${formatPLN(saved.valueNet)}.`);
        if (typeof onSaved === 'function') onSaved(saved);
      });
    },
  });
}

/* --------------------------------------------------------------------------
   Zadanie / follow-up
   -------------------------------------------------------------------------- */

export function openTaskForm(taskId = null, preset = {}, onSaved = null) {
  const t = taskId ? getState().tasks.find((x) => x.id === taskId) : null;
  const isEdit = Boolean(t);
  const selectedClient = t?.clientId || preset.clientId || '';

  const entry = openModal({
    title: isEdit ? 'Edytuj zadanie' : 'Nowe zadanie / follow-up',
    subtitle: 'Nie pozwól, żeby obietnica złożona klientowi uciekła',
    body: `
      <form id="task-form" class="form-grid" novalidate>
        <div class="field span-2">
          <label for="tf-title">Co trzeba zrobić? <span class="req">*</span></label>
          <input class="input" id="tf-title" name="title" required maxlength="160" value="${escapeHtml(t?.title || preset.title || '')}" placeholder="Np. Zadzwonić z potwierdzeniem terminu dostawy" autofocus>
        </div>
        <div class="field span-2">
          <label for="tf-client">Klient (opcjonalnie)</label>
          <select class="select" id="tf-client" name="clientId">${clientOptionsHTML(selectedClient, { allowEmpty: true, emptyLabel: '— Bez powiązania z klientem —' })}</select>
        </div>
        <div class="field">
          <label for="tf-type">Rodzaj</label>
          <select class="select" id="tf-type" name="type">
            ${Object.entries(TASK_TYPES).map(([k, v]) => `<option value="${k}" ${(t?.type || preset.type || 'call') === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="tf-priority">Priorytet</label>
          <select class="select" id="tf-priority" name="priority">
            <option value="high" ${(t?.priority || preset.priority) === 'high' ? 'selected' : ''}>Wysoki</option>
            <option value="medium" ${(t?.priority || 'medium') === 'medium' ? 'selected' : ''}>Średni</option>
            <option value="low" ${(t?.priority) === 'low' ? 'selected' : ''}>Niski</option>
          </select>
        </div>
        <div class="field">
          <label for="tf-date">Termin <span class="req">*</span></label>
          <input class="input" type="date" id="tf-date" name="dueDate" required value="${escapeHtml(t?.dueDate || preset.dueDate || todayISO())}">
        </div>
        <div class="field">
          <label for="tf-time">Godzina (opcjonalnie)</label>
          <input class="input" type="time" id="tf-time" name="dueTime" value="${escapeHtml(t?.dueTime || preset.dueTime || '')}">
        </div>
        <div class="field span-2">
          <label for="tf-notes">Szczegóły</label>
          <textarea class="textarea" id="tf-notes" name="notes" maxlength="800" placeholder="Kontekst rozmowy, numer oferty, co obiecano klientowi…">${escapeHtml(t?.notes || '')}</textarea>
        </div>
      </form>`,
    footer: `
      ${isEdit ? `<button type="button" class="btn btn--danger btn--sm" id="tf-delete">${icon('trash')} Usuń</button><span style="flex:1"></span>` : ''}
      <button type="button" class="btn btn--secondary" data-modal-close>Anuluj</button>
      <button type="submit" form="task-form" class="btn btn--primary">${icon('check')} ${isEdit ? 'Zapisz zmiany' : 'Dodaj zadanie'}</button>`,
    onMount: (panel) => {
      const form = panel.querySelector('#task-form');
      bindLiveValidation(form);
      if (isEdit) {
        panel.querySelector('#tf-delete').addEventListener('click', async () => {
          const ok = await confirmDialog({
            title: 'Usunąć zadanie?',
            message: `Usuniesz zadanie „${t.title}”.`,
            confirmLabel: 'Usuń',
            danger: true,
          });
          if (!ok) return;
          deleteTask(taskId);
          closeAllModals();
          showToast('Usunięto zadanie.');
        });
      }
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateForm(form)) return;
        const fd = new FormData(form);
        const data = {
          title: String(fd.get('title') || '').trim(),
          clientId: fd.get('clientId') || null,
          type: fd.get('type'),
          priority: fd.get('priority'),
          dueDate: fd.get('dueDate'),
          dueTime: fd.get('dueTime') || '',
          notes: String(fd.get('notes') || '').trim(),
        };
        saveTask(data, taskId);
        closeModal(entry);
        showToast(isEdit ? 'Zapisano zadanie.' : 'Dodano zadanie do listy.');
        if (typeof onSaved === 'function') onSaved();
      });
    },
  });
}

/* --------------------------------------------------------------------------
   Szybka notatka / rozmowa (z poziomu +)
   -------------------------------------------------------------------------- */

export function openNoteForm(clientId = '') {
  const entry = openModal({
    title: 'Notatka / rozmowa z klientem',
    subtitle: 'Zapisz ustalenia przy karcie kontrahenta',
    body: `
      <form id="note-form" class="stack" style="gap:14px" novalidate>
        <div class="field">
          <label for="nf-client">Klient <span class="req">*</span></label>
          <select class="select" id="nf-client" name="clientId" required>${clientOptionsHTML(clientId)}</select>
        </div>
        <div class="field">
          <label for="nf-kind">Rodzaj kontaktu</label>
          <select class="select" id="nf-kind" name="kind">
            <option value="call">Rozmowa telefoniczna</option>
            <option value="note">Notatka własna</option>
            <option value="email">Kontakt e-mail</option>
          </select>
        </div>
        <div class="field">
          <label for="nf-text">Treść <span class="req">*</span></label>
          <textarea class="textarea" id="nf-text" name="text" required maxlength="1000" placeholder="Co ustalono? Jakie potrzeby lub obiekcje zgłosił klient?" autofocus></textarea>
        </div>
        <label class="checkbox-row"><input type="checkbox" name="touch" checked> Oznacz dzisiejszą datę jako ostatni kontakt z klientem</label>
      </form>`,
    footer: `
      <button type="button" class="btn btn--secondary" data-modal-close>Anuluj</button>
      <button type="submit" form="note-form" class="btn btn--primary">${icon('check')} Zapisz notatkę</button>`,
    onMount: (panel) => {
      const form = panel.querySelector('#note-form');
      bindLiveValidation(form);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateForm(form)) return;
        const fd = new FormData(form);
        const cid = fd.get('clientId');
        addClientNote(cid, String(fd.get('text') || '').trim(), form.elements.touch.checked, fd.get('kind'));
        closeModal(entry);
        showToast('Zapisano notatkę przy kliencie.');
      });
    },
  });
}

/* --------------------------------------------------------------------------
   Wygrana szansa → zamówienie
   -------------------------------------------------------------------------- */

export function promptWonDealToOrder(dealId) {
  const d = getState().deals.find((x) => x.id === dealId);
  if (!d) return;
  const already = getState().orders.some((o) => o.dealId === dealId);
  if (already) return;
  const c = getClient(d.clientId);
  const entry = openModal({
    title: 'Szansa wygrana! 🎉',
    subtitle: `${c?.name || 'Klient'} · ${d.title}`,
    body: `
      <p style="font-size:13.5px;color:var(--text-2);line-height:1.6">Czy dodać od razu zamówienie na kwotę <strong>${escapeHtml(formatPLN(d.value))}</strong>, aby wliczyło się do celu miesiąca i prowizji?</p>`,
    footer: `
      <button type="button" class="btn btn--secondary" data-modal-close>Później</button>
      <button type="button" class="btn btn--primary" id="won-add">${icon('orders')} Dodaj zamówienie</button>`,
    onMount: (panel) => {
      panel.querySelector('#won-add').addEventListener('click', () => {
        closeModal(entry, true);
        openOrderForm(null, {
          clientId: d.clientId,
          valueNet: d.value,
          dealId: d.id,
          source: 'offer',
          note: d.title,
        });
      });
    },
  });
}

/* --------------------------------------------------------------------------
   Przełącznik dziedziny / branży (6 gotowych profili terenowych)
   -------------------------------------------------------------------------- */

const ACCENT_HEX = {
  plus: '#007a3b',
  cobalt: '#1d4ed8',
  emerald: '#047857',
  copper: '#c2410c',
  violet: '#6d28d9',
  crimson: '#be123c',
};

export function openDomainSwitcherModal() {
  const current = getActiveDomain();
  const entry = openModal({
    title: 'Wybierz dziedzinę sprzedaży',
    subtitle: 'Każda branża ma własny katalog SKU, checklistę audytu, punkty, KPI i osobną bazę w localStorage',
    size: 'lg',
    body: `
      <div class="domain-grid">
        ${DOMAIN_LIST.map((d) => {
          const isCurrent = d.id === current.id;
          const ov = getDomainOverview(d.id);
          const hex = ACCENT_HEX[d.defaultAccent] || '#007a3b';
          return `
            <button type="button" class="domain-card ${isCurrent ? 'is-active' : ''}" data-pick-domain="${escapeHtml(d.id)}" style="--d-accent:${hex}">
              <div class="domain-card__top">
                <span class="domain-card__icon">${icon(d.icon)}</span>
                <div class="btn-row" style="gap:5px">
                  ${d.id === 'plus-retail' ? '<span class="badge badge--success" style="min-height:19px;font-size:9.5px">POLECANA</span>' : ''}
                  ${isCurrent ? '<span class="badge badge--accent" style="min-height:19px;font-size:9.5px">Aktywna</span>' : ''}
                </div>
              </div>
              <strong class="domain-card__name">${escapeHtml(d.shortName)}</strong>
              <p class="domain-card__tag">${escapeHtml(d.tagline)}</p>
              <p class="domain-card__desc">${escapeHtml(d.description)}</p>
              <div class="domain-card__meta">
                <span>${icon('clients', 'icon icon--sm')} ${ov.initialized ? `${ov.clients} poz. zapisanych` : 'Gotowe dane DEMO'}</span>
                <span>${icon('audit', 'icon icon--sm')} ${d.checklist.length} pkt audytu</span>
              </div>
            </button>`;
        }).join('')}
      </div>
      <div class="notice notice--accent" style="margin-top:14px">
        ${icon('info')}
        <div>Przełączenie dziedziny <strong>nie usuwa</strong> Twoich zmian — każda branża zapisuje się w osobnym kluczu <code class="mono">localStorage</code>.</div>
      </div>`,
    footer: `<button type="button" class="btn btn--secondary" data-modal-close>Zamknij</button>`,
    onMount: (panel) => {
      panel.querySelectorAll('[data-pick-domain]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.pickDomain;
          closeModal(entry, true);
          if (id === current.id) return;
          switchDomain(id);
          const nextDom = getActiveDomain();
          showToast(`Przełączono dziedzinę: ${nextDom.shortName} (${nextDom.tagline})`);
        });
      });
    },
  });
}

/* --------------------------------------------------------------------------
   Produkt / SKU w katalogu
   -------------------------------------------------------------------------- */

export function openProductForm(productId = null) {
  const p = productId ? getProduct(productId) : null;
  const isEdit = Boolean(p);
  const entry = openModal({
    title: isEdit ? `Edytuj ${p.sku}` : 'Nowy produkt (SKU)',
    subtitle: `${getActiveDomain().shortName} · cennik i kalkulator ofert`,
    size: 'lg',
    body: `
      <form id="product-form" class="form-grid" novalidate>
        <div class="field span-2">
          <label for="prf-name">Nazwa produktu <span class="req">*</span></label>
          <input class="input" id="prf-name" name="name" required maxlength="140" value="${escapeHtml(p?.name || '')}" placeholder="Np. Starter Plus 5G 5 zł (50 GB / 5 dni)" autofocus>
        </div>
        <div class="field">
          <label for="prf-sku">Kod SKU <span class="req">*</span></label>
          <input class="input mono" id="prf-sku" name="sku" required maxlength="32" value="${escapeHtml(p?.sku || '')}" placeholder="PLS-STR-5G">
        </div>
        <div class="field">
          <label for="prf-cat">Kategoria</label>
          <input class="input" id="prf-cat" name="category" maxlength="60" value="${escapeHtml(p?.category || 'Startery')}">
        </div>
        <div class="field">
          <label for="prf-price">Cena hurtowa netto (zł) <span class="req">*</span></label>
          <input class="input num" type="number" id="prf-price" name="priceNet" min="0" step="0.01" required value="${p?.priceNet ?? 0}">
        </div>
        <div class="field">
          <label for="prf-retail">Cena detaliczna (zł, opcj.)</label>
          <input class="input num" type="number" id="prf-retail" name="retailPrice" min="0" step="0.01" value="${p?.retailPrice ?? 0}">
        </div>
        <div class="field">
          <label for="prf-vat">Stawka VAT (%)</label>
          <select class="select" id="prf-vat" name="vatRate">
            ${[23, 8, 5, 0].map((v) => `<option value="${v}" ${(p?.vatRate ?? 23) === v ? 'selected' : ''}>${v}%</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="prf-unit">Jednostka</label>
          <input class="input" id="prf-unit" name="unit" maxlength="20" value="${escapeHtml(p?.unit || 'szt.')}">
        </div>
        <div class="field">
          <label for="prf-margin">Marża sklepu (%)</label>
          <input class="input num" type="number" id="prf-margin" name="marginPct" min="0" max="100" step="0.1" value="${p?.marginPct ?? 18}">
        </div>
        <div class="field">
          <label for="prf-bonus">Bonus PH za jedn. (zł)</label>
          <input class="input num" type="number" id="prf-bonus" name="bonusPln" min="0" step="0.1" value="${p?.bonusPln ?? 0}">
        </div>
        <div class="field">
          <label for="prf-sug">Sugerowana ilość zamówienia</label>
          <input class="input num" type="number" id="prf-sug" name="suggestedQty" min="1" step="1" value="${p?.suggestedQty ?? 5}">
        </div>
        <div class="field">
          <label for="prf-promo">Tekst promocji (opcj.)</label>
          <input class="input" id="prf-promo" name="promoText" maxlength="100" value="${escapeHtml(p?.promoText || '')}" placeholder="Np. 1 zł = 1 dzień i 10 GB">
        </div>
        <div class="field span-2">
          <label for="prf-desc">Opis / argumenty sprzedażowe</label>
          <textarea class="textarea" id="prf-desc" name="description" style="min-height:66px" maxlength="320">${escapeHtml(p?.description || '')}</textarea>
        </div>
        <div class="span-2 btn-row" style="gap:16px">
          <label class="checkbox-row"><input type="checkbox" name="isTop" ${p?.isTop ? 'checked' : ''}> TOP SKU</label>
          <label class="checkbox-row"><input type="checkbox" name="isPromo" ${p?.isPromo ? 'checked' : ''}> Aktywna promocja</label>
          <label class="checkbox-row"><input type="checkbox" name="isSim" ${p?.isSim ? 'checked' : ''}> Licz do celu sztuk (${escapeHtml(getActiveDomain().unitMetric.shortLabel)})</label>
          <label class="checkbox-row"><input type="checkbox" name="isPosm" ${p?.isPosm ? 'checked' : ''}> Materiał POSM</label>
        </div>
      </form>`,
    footer: `
      ${isEdit ? `<button type="button" class="btn btn--danger btn--sm" id="prf-del">${icon('trash')} Usuń</button><span style="flex:1"></span>` : ''}
      <button type="button" class="btn btn--secondary" data-modal-close>Anuluj</button>
      <button type="submit" form="product-form" class="btn btn--primary">${icon('check')} ${isEdit ? 'Zapisz zmiany' : 'Dodaj produkt'}</button>`,
    onMount: (panel) => {
      const form = panel.querySelector('#product-form');
      bindLiveValidation(form);
      if (isEdit) {
        panel.querySelector('#prf-del').addEventListener('click', async () => {
          const ok = await confirmDialog({
            title: 'Usunąć produkt z katalogu?',
            message: `Usuniesz ${p.name} (${p.sku}).`,
            confirmLabel: 'Usuń',
            danger: true,
          });
          if (!ok) return;
          deleteProduct(productId);
          closeAllModals();
          showToast('Usunięto produkt.');
        });
      }
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateForm(form)) return;
        const fd = new FormData(form);
        saveProduct({
          name: String(fd.get('name') || '').trim(),
          sku: String(fd.get('sku') || '').trim(),
          category: String(fd.get('category') || 'Ogólne').trim(),
          unit: String(fd.get('unit') || 'szt.').trim(),
          priceNet: Number(fd.get('priceNet')),
          retailPrice: Number(fd.get('retailPrice')),
          vatRate: Number(fd.get('vatRate')),
          marginPct: Number(fd.get('marginPct')),
          bonusPln: Number(fd.get('bonusPln')),
          suggestedQty: Number(fd.get('suggestedQty')),
          promoText: String(fd.get('promoText') || '').trim(),
          description: String(fd.get('description') || '').trim(),
          isTop: form.elements.isTop.checked,
          isPromo: form.elements.isPromo.checked,
          isSim: form.elements.isSim.checked,
          isPosm: form.elements.isPosm.checked,
        }, productId);
        closeModal(entry);
        showToast(isEdit ? 'Zapisano produkt.' : 'Dodano produkt do katalogu.');
      });
    },
  });
}

/* --------------------------------------------------------------------------
   Kilometrówka 2026 i koszty delegacji
   -------------------------------------------------------------------------- */

export function openExpenseForm() {
  const defaultRate = Number(getState().settings.mileageRate) || 1.15;
  const entry = openModal({
    title: 'Dodaj przejazd / wydatek',
    subtitle: 'Ewidencja przebiegu (stawki RP 2026) i kosztów delegacji',
    body: `
      <form id="expense-form" class="form-grid" novalidate>
        <div class="field">
          <label for="ex-date">Data <span class="req">*</span></label>
          <input class="input" type="date" id="ex-date" name="date" required value="${todayISO()}">
        </div>
        <div class="field">
          <label for="ex-cat">Kategoria</label>
          <select class="select" id="ex-cat" name="category">
            ${Object.entries(EXPENSE_CATEGORIES).map(([k, v]) => `<option value="${k}">${escapeHtml(v.label)}</option>`).join('')}
          </select>
        </div>
        <div class="field span-2">
          <label for="ex-title">Opis trasy / wydatku <span class="req">*</span></label>
          <input class="input" id="ex-title" name="title" required maxlength="140" placeholder="Np. Gdańsk → Tczew → Starogard (4 wizyty)" autofocus>
        </div>
        <div class="field" id="ex-km-wrap">
          <label for="ex-km">Liczba km <span class="req">*</span></label>
          <input class="input num" type="number" id="ex-km" name="km" min="0" step="1" value="42">
        </div>
        <div class="field" id="ex-rate-wrap">
          <label for="ex-rate">Stawka RP 2026 (zł/km)</label>
          <select class="select" id="ex-rate" name="ratePerKm">
            ${MILEAGE_RATES_2026.map((r) => `<option value="${r.rate}" ${r.rate === defaultRate ? 'selected' : ''}>${r.label} — ${formatDec(r.rate, 2)} zł</option>`).join('')}
          </select>
        </div>
        <div class="field span-2" id="ex-amt-wrap" hidden>
          <label for="ex-amt">Kwota brutto (PLN) <span class="req">*</span></label>
          <input class="input num" type="number" id="ex-amt" name="amount" min="0" step="0.01" placeholder="0,00">
        </div>
        <div class="field span-2">
          <label for="ex-notes">Uwagi / nr paragonu</label>
          <input class="input" id="ex-notes" name="notes" maxlength="160" placeholder="Np. Cel: audyt POSM i dowóz starterów">
        </div>
      </form>
      <div class="notice notice--accent" id="ex-preview" style="margin-top:12px"></div>`,
    footer: `
      <button type="button" class="btn btn--secondary" data-modal-close>Anuluj</button>
      <button type="submit" form="expense-form" class="btn btn--primary">${icon('check')} Zapisz wpis</button>`,
    onMount: (panel) => {
      const form = panel.querySelector('#expense-form');
      const catEl = form.elements.category;
      const kmWrap = panel.querySelector('#ex-km-wrap');
      const rateWrap = panel.querySelector('#ex-rate-wrap');
      const amtWrap = panel.querySelector('#ex-amt-wrap');
      const preview = panel.querySelector('#ex-preview');
      const sync = () => {
        const isMil = catEl.value === 'mileage';
        kmWrap.hidden = !isMil;
        rateWrap.hidden = !isMil;
        amtWrap.hidden = isMil;
        const km = Number(form.elements.km.value) || 0;
        const rate = Number(form.elements.ratePerKm.value) || defaultRate;
        const amt = isMil ? km * rate : (Number(form.elements.amount.value) || 0);
        preview.innerHTML = `${icon('wallet')} <div>Do rozliczenia: <strong class="num">${escapeHtml(formatPLN(amt, true))}</strong>${isMil ? ` (${km} km × ${formatDec(rate, 2)} zł/km)` : ''}</div>`;
      };
      catEl.addEventListener('change', sync);
      form.elements.km.addEventListener('input', sync);
      form.elements.ratePerKm.addEventListener('change', sync);
      form.elements.amount.addEventListener('input', sync);
      sync();
      bindLiveValidation(form);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateForm(form)) return;
        const fd = new FormData(form);
        saveExpense({
          date: fd.get('date'),
          category: fd.get('category'),
          title: String(fd.get('title') || '').trim(),
          km: Number(fd.get('km')) || 0,
          ratePerKm: Number(fd.get('ratePerKm')) || defaultRate,
          amount: Number(fd.get('amount')) || 0,
          notes: String(fd.get('notes') || '').trim(),
        });
        closeModal(entry);
        showToast('Dodano wpis do ewidencji kosztów.');
      });
    },
  });
}

/* --------------------------------------------------------------------------
   Monitoring konkurencji
   -------------------------------------------------------------------------- */

export function openCompetitorForm(compId = null, preset = {}) {
  const dom = getActiveDomain();
  const entry = openModal({
    title: 'Obserwacja konkurencji',
    subtitle: `${dom.shortName} · ceny, promocje, POSM w terenie`,
    body: `
      <form id="comp-form" class="form-grid" novalidate>
        <div class="field">
          <label for="cmp-brand">Marka konkurencji <span class="req">*</span></label>
          <select class="select" id="cmp-brand" name="brand" required>
            ${dom.competitorBrands.map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="cmp-threat">Poziom zagrożenia</label>
          <select class="select" id="cmp-threat" name="threat">
            ${Object.entries(THREAT_LEVELS).map(([k, v]) => `<option value="${k}" ${k === 'med' ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
        </div>
        <div class="field span-2">
          <label for="cmp-client">Punkt sprzedaży (opcjonalnie)</label>
          <select class="select" id="cmp-client" name="clientId">${clientOptionsHTML(preset.clientId || '', { allowEmpty: true, emptyLabel: '— Obserwacja ogólna w regionie —' })}</select>
        </div>
        <div class="field span-2">
          <label for="cmp-act">Aktywność / promocja <span class="req">*</span></label>
          <input class="input" id="cmp-act" name="activity" required maxlength="180" placeholder="Np. Nowy stand przy kasie + bonus za rejestrację SIM" autofocus>
        </div>
        <div class="field">
          <label for="cmp-price">Cena / warunki</label>
          <input class="input" id="cmp-price" name="priceInfo" maxlength="80" placeholder="Np. 35 zł / 30 dni">
        </div>
        <div class="field">
          <label for="cmp-date">Data</label>
          <input class="input" type="date" id="cmp-date" name="date" value="${todayISO()}">
        </div>
        <div class="field span-2">
          <label for="cmp-notes">Komentarz / kontrargument</label>
          <textarea class="textarea" id="cmp-notes" name="notes" style="min-height:66px" maxlength="400"></textarea>
        </div>
      </form>`,
    footer: `
      <button type="button" class="btn btn--secondary" data-modal-close>Anuluj</button>
      <button type="submit" form="comp-form" class="btn btn--primary">${icon('check')} Zapisz obserwację</button>`,
    onMount: (panel) => {
      const form = panel.querySelector('#comp-form');
      bindLiveValidation(form);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateForm(form)) return;
        const fd = new FormData(form);
        saveCompetitor({
          brand: fd.get('brand'),
          threat: fd.get('threat'),
          clientId: fd.get('clientId') || null,
          activity: String(fd.get('activity') || '').trim(),
          priceInfo: String(fd.get('priceInfo') || '').trim(),
          date: fd.get('date') || todayISO(),
          notes: String(fd.get('notes') || '').trim(),
        }, compId);
        closeModal(entry);
        showToast('Dodano obserwację konkurencji.');
      });
    },
  });
}

/* --------------------------------------------------------------------------
   Podgląd i wydruk A4 / PDF oferty lub potwierdzenia zamówienia
   -------------------------------------------------------------------------- */

export function openQuotePreviewModal(doc) {
  const s = getState().settings;
  const dom = getActiveDomain();
  const client = doc.client;
  const lines = doc.lines || [];
  const totalNet = Number(doc.totalNet) || 0;
  const totalVat = doc.totalVat != null ? Number(doc.totalVat) : Math.round(totalNet * 0.23 * 100) / 100;
  const totalGross = doc.totalGross != null ? Number(doc.totalGross) : Math.round((totalNet + totalVat) * 100) / 100;

  openModal({
    title: `${doc.type || 'OFERTA HANDLOWA'} · ${doc.number || ''}`,
    subtitle: 'Gotowy szablon A4 — kliknij „Drukuj / Zapisz PDF”',
    size: 'xl',
    body: `
      <div class="quote-sheet" id="printable-quote">
        <div class="quote-sheet__head">
          <div>
            <div class="quote-sheet__brand">${escapeHtml(s.company || dom.name)}</div>
            <div class="small muted">${escapeHtml(dom.tagline)}</div>
            <div class="tiny muted" style="margin-top:6px">
              Opiekun: <strong>${escapeHtml(s.repName)}</strong> · Region: ${escapeHtml(s.territory || '—')}
            </div>
          </div>
          <div style="text-align:right">
            <span class="badge badge--accent">${escapeHtml(doc.type || 'OFERTA HANDLOWA')}</span>
            <div class="mono strong" style="font-size:16px;margin-top:4px">${escapeHtml(doc.number || '—')}</div>
            <div class="tiny muted">Data wystawienia: ${escapeHtml(doc.date || todayISO())}</div>
            ${doc.validUntil ? `<div class="tiny muted">Ważna do: ${escapeHtml(doc.validUntil)}</div>` : ''}
          </div>
        </div>

        <div class="quote-sheet__parties">
          <div class="quote-box">
            <small class="tiny muted strong">NABYWCA / PUNKT SPRZEDAŻY</small>
            <div class="strong" style="margin-top:4px">${escapeHtml(client?.name || 'Klient nie wybrany')}</div>
            ${client ? `
              <div class="small muted">${escapeHtml(clientAddress(client))}</div>
              ${client.nip ? `<div class="tiny mono muted">NIP: ${escapeHtml(client.nip)}</div>` : ''}
              ${client.contactPerson ? `<div class="tiny muted">Kontakt: ${escapeHtml(client.contactPerson)}${client.phone ? ` · ${escapeHtml(client.phone)}` : ''}</div>` : ''}` : ''}
          </div>
          <div class="quote-box">
            <small class="tiny muted strong">WARUNKI HANDLOWE</small>
            <div class="small" style="margin-top:4px">Termin płatności: <strong>${doc.paymentDays === 0 ? 'Gotówka / od razu' : `${doc.paymentDays || 14} dni`}</strong></div>
            ${doc.discountPct ? `<div class="small text-success">Rabat globalny: <strong>−${doc.discountPct}%</strong></div>` : ''}
            <div class="small">Waluta: <strong>PLN (złoty polski)</strong></div>
          </div>
        </div>

        <table class="table quote-table">
          <thead>
            <tr>
              <th>Lp.</th>
              <th>SKU / Nazwa pozycji</th>
              <th class="num-cell">Ilość</th>
              <th class="num-cell">Cena netto</th>
              <th class="num-cell">VAT</th>
              <th class="num-cell">Wartość netto</th>
              <th class="num-cell">Brutto</th>
            </tr>
          </thead>
          <tbody>
            ${lines.length ? lines.map((l, idx) => `
              <tr>
                <td class="num muted">${idx + 1}</td>
                <td>
                  <div class="strong small">${escapeHtml(l.name)}</div>
                  <div class="tiny mono muted">${escapeHtml(l.sku || '')}</div>
                </td>
                <td class="num-cell">${l.qty} ${escapeHtml(l.unit || 'szt.')}</td>
                <td class="num-cell">${escapeHtml(formatPLN(l.unitPrice, true))}</td>
                <td class="num-cell">${l.vatRate ?? 23}%</td>
                <td class="num-cell strong">${escapeHtml(formatPLN(l.lineNet, true))}</td>
                <td class="num-cell">${escapeHtml(formatPLN(l.lineGross, true))}</td>
              </tr>`).join('') : `
              <tr>
                <td class="num muted">1</td>
                <td><div class="strong small">${escapeHtml(doc.note || 'Zamówienie zbiorcze')}</div></td>
                <td class="num-cell">1 kpl.</td>
                <td class="num-cell">${escapeHtml(formatPLN(totalNet, true))}</td>
                <td class="num-cell">23%</td>
                <td class="num-cell strong">${escapeHtml(formatPLN(totalNet, true))}</td>
                <td class="num-cell">${escapeHtml(formatPLN(totalGross, true))}</td>
              </tr>`}
          </tbody>
        </table>

        <div class="quote-sheet__totals">
          <div class="quote-sheet__row"><span>Razem netto</span><strong class="num">${escapeHtml(formatPLN(totalNet, true))}</strong></div>
          <div class="quote-sheet__row"><span>Podatek VAT</span><span class="num">${escapeHtml(formatPLN(totalVat, true))}</span></div>
          <div class="quote-sheet__row quote-sheet__row--grand"><span>DO ZAPŁATY BRUTTO</span><strong class="num">${escapeHtml(formatPLN(totalGross, true))}</strong></div>
        </div>

        ${doc.note ? `<div class="quote-sheet__note"><strong>Uwagi:</strong> ${escapeHtml(doc.note)}</div>` : ''}

        <div class="quote-sheet__signs">
          <div><div class="sign-line"></div><small class="tiny muted">Przedstawiciel: ${escapeHtml(s.repName)}</small></div>
          <div><div class="sign-line"></div><small class="tiny muted">Akceptacja punktu / podpis i pieczęć</small></div>
        </div>
      </div>`,
    footer: `
      <button type="button" class="btn btn--secondary" data-modal-close>Zamknij</button>
      <button type="button" class="btn btn--primary" id="quote-print-btn">${icon('printer')} Drukuj / Zapisz PDF</button>`,
    onMount: (panel) => {
      panel.querySelector('#quote-print-btn').addEventListener('click', () => {
        document.body.classList.add('printing-quote');
        const cleanup = () => document.body.classList.remove('printing-quote');
        window.addEventListener('afterprint', cleanup, { once: true });
        window.print();
        setTimeout(cleanup, 1200);
      });
    },
  });
}

