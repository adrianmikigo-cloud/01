/* ==========================================================================
   www34 — Widok: Lejek i oferty (Kanban z drag&drop i strzałkami + tabela)
   ========================================================================== */

import {
  STAGES, getClient, getMonthStats, getState, moveDeal, stageInfo,
} from '../store.js';
import {
  diffDays, downloadFile, escapeHtml, formatCompactPLN, formatDateShort,
  formatPLN, formatPct, icon, todayISO, toCSV,
} from '../utils.js';
import { openClientDetail, openDealForm } from '../forms.js';
import { confirmDialog, showToast } from '../modals.js';

const ui = {
  mode: 'kanban', // kanban | list | lost
};

let draggedDealId = null;

function dealCardHTML(d) {
  const c = getClient(d.clientId);
  const today = todayISO();
  const isOpen = !['won', 'lost'].includes(d.stage);
  const lateDays = isOpen ? diffDays(today, d.expectedClose) : 0;
  const idx = STAGES.findIndex((s) => s.id === d.stage);
  const prev = idx > 0 ? STAGES[idx - 1] : null;
  const next = idx >= 0 && idx < STAGES.length - 1 ? STAGES[idx + 1] : null;

  return `
    <article class="deal-card" draggable="true" data-deal-id="${d.id}" tabindex="0" aria-label="Szansa: ${escapeHtml(d.title)}, ${escapeHtml(formatPLN(d.value))}">
      <button type="button" class="deal-card__client truncate" style="display:block;width:100%;background:none;border:0;padding:0;text-align:left" data-act="client" data-id="${d.clientId}">${escapeHtml(c?.name || 'Klient')}</button>
      <h4 class="deal-card__title">${escapeHtml(d.title)}</h4>
      <div class="deal-card__value">${escapeHtml(formatPLN(d.value))}</div>
      <div class="deal-card__meta">
        <span class="badge badge--outline" style="min-height:20px;font-size:10.5px">${d.probability}%</span>
        ${d.stage === 'won'
          ? `<span class="text-success strong">Wygrana ${escapeHtml(formatDateShort(d.expectedClose))}</span>`
          : lateDays > 0
            ? `<span class="text-danger strong">${icon('alert', 'icon icon--sm')} ${lateDays} dni po terminie</span>`
            : `<span class="${diffDays(d.expectedClose, today) <= 3 ? 'text-warning strong' : ''}">${icon('calendar', 'icon icon--sm')} ${escapeHtml(formatDateShort(d.expectedClose))}</span>`}
      </div>
      <div class="deal-card__move">
        ${prev
          ? `<button type="button" class="icon-btn" style="width:28px;height:28px" data-act="stage" data-id="${d.id}" data-stage="${prev.id}" aria-label="Cofnij do etapu: ${escapeHtml(prev.label)}" title="← ${escapeHtml(prev.label)}">${icon('chevron-left', 'icon icon--sm')}</button>`
          : `<button type="button" class="icon-btn" style="width:28px;height:28px" data-act="edit" data-id="${d.id}" aria-label="Edytuj szansę">${icon('edit', 'icon icon--sm')}</button>`}
        <button type="button" class="btn btn--sm btn--ghost" style="min-height:28px;padding:3px 8px" data-act="edit" data-id="${d.id}">Szczegóły</button>
        ${next
          ? `<button type="button" class="icon-btn" style="width:28px;height:28px;color:var(--accent-text)" data-act="stage" data-id="${d.id}" data-stage="${next.id}" aria-label="Przenieś do etapu: ${escapeHtml(next.label)}" title="${escapeHtml(next.label)} →">${icon('chevron-right', 'icon icon--sm')}</button>`
          : `<span style="width:28px"></span>`}
      </div>
    </article>`;
}

function kanbanHTML() {
  const { deals } = getState();
  const today = todayISO();
  return `
    <div class="kanban-scroll">
      <div class="kanban" role="region" aria-label="Tablica Kanban lejka sprzedaży">
        ${STAGES.map((stage) => {
          const items = deals
            .filter((d) => d.stage === stage.id)
            .sort((a, b) => {
              const aLate = stage.id !== 'won' && a.expectedClose < today ? 0 : 1;
              const bLate = stage.id !== 'won' && b.expectedClose < today ? 0 : 1;
              if (aLate !== bLate) return aLate - bLate;
              return a.expectedClose.localeCompare(b.expectedClose) || b.value - a.value;
            });
          const sum = items.reduce((s, d) => s + d.value, 0);
          return `
            <section class="kanban-col" data-stage-col="${stage.id}" aria-label="${escapeHtml(stage.label)}">
              <div class="kanban-col__head">
                <span class="kanban-col__title">
                  <span class="dot" style="color:${stage.color}"></span>
                  ${escapeHtml(stage.label)}
                  <span class="badge" style="min-height:20px">${items.length}</span>
                </span>
              </div>
              <div class="kanban-col__sum">${escapeHtml(formatCompactPLN(sum))}${stage.id !== 'won' ? ` · ${stage.probability}%` : ''}</div>
              <div class="kanban-col__list">
                ${items.map(dealCardHTML).join('')}
                ${!items.length ? `<div class="empty-state" style="padding:20px 8px;border:1px dashed var(--border-strong);border-radius:var(--r-md)"><p class="small">Upuść kartę tutaj</p></div>` : ''}
              </div>
            </section>`;
        }).join('')}
      </div>
    </div>
    <p class="small muted no-print" style="margin-top:4px">${icon('info', 'icon icon--sm')} Przeciągnij kartę między kolumnami lub użyj strzałek ← / → na karcie (działa też na telefonie i z klawiatury).</p>`;
}

function listHTML(lostOnly = false) {
  const today = todayISO();
  const deals = getState().deals
    .filter((d) => (lostOnly ? d.stage === 'lost' : !['lost'].includes(d.stage)))
    .sort((a, b) => a.expectedClose.localeCompare(b.expectedClose));

  if (!deals.length) {
    return `
      <div class="card empty-state" style="padding:44px 20px">
        <div class="empty-state__icon">${icon('pipeline')}</div>
        <strong>${lostOnly ? 'Brak przegranych szans' : 'Lejek jest pusty'}</strong>
        <p>${lostOnly ? 'Nie masz jeszcze szans oznaczonych jako przegrane.' : 'Dodaj pierwszą ofertę lub zakończ wizytę wynikiem „Oferta / wycena”.'}</p>
        ${!lostOnly ? `<button type="button" class="btn btn--primary btn--sm" data-act="new">${icon('plus')} Nowa szansa</button>` : ''}
      </div>`;
  }

  return `
    <div class="card table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Szansa / klient</th>
            <th>Etap</th>
            <th class="num-cell">Wartość netto</th>
            <th class="num-cell">Ważona</th>
            <th>Planowane zamknięcie</th>
            <th><span class="sr-only">Akcje</span></th>
          </tr>
        </thead>
        <tbody>
          ${deals.map((d) => {
            const c = getClient(d.clientId);
            const late = !['won', 'lost'].includes(d.stage) && d.expectedClose < today;
            return `
              <tr class="is-clickable">
                <td>
                  <button type="button" class="strong" style="background:none;border:0;padding:0;text-align:left;color:inherit" data-act="edit" data-id="${d.id}">${escapeHtml(d.title)}</button>
                  <div class="small muted">${escapeHtml(c?.name || '—')}${d.stage === 'lost' && d.lostReason ? ` · Powód: ${escapeHtml(d.lostReason)}` : ''}</div>
                </td>
                <td>
                  ${lostOnly
                    ? '<span class="badge badge--danger">Przegrana</span>'
                    : `<select class="select" data-stage-select="${d.id}" aria-label="Etap dla ${escapeHtml(d.title)}" style="min-height:32px;padding:4px 8px;font-size:12px;width:auto">
                        ${[...STAGES, { id: 'lost', label: 'Przegrana' }].map((s) => `<option value="${s.id}" ${d.stage === s.id ? 'selected' : ''}>${escapeHtml(s.label)}</option>`).join('')}
                      </select>`}
                </td>
                <td class="num-cell strong">${escapeHtml(formatPLN(d.value))}</td>
                <td class="num-cell muted">${escapeHtml(formatPLN((d.value * d.probability) / 100))} <span class="tiny">(${d.probability}%)</span></td>
                <td><span class="${late ? 'badge badge--danger' : 'small'}">${late ? icon('alert') : ''}${escapeHtml(formatDateShort(d.expectedClose))}</span></td>
                <td>
                  <button type="button" class="btn btn--sm btn--ghost" data-act="edit" data-id="${d.id}">${icon('edit')} Edytuj</button>
                </td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;
}

function renderBody(root) {
  const container = root.querySelector('#pipeline-body');
  if (!container) return;
  container.innerHTML = ui.mode === 'kanban' ? kanbanHTML() : listHTML(ui.mode === 'lost');

  root.querySelectorAll('[data-mode]').forEach((b) => {
    b.setAttribute('aria-selected', String(b.dataset.mode === ui.mode));
  });

  // Drag & drop (desktop / mysz i rysik)
  container.querySelectorAll('.deal-card[draggable="true"]').forEach((card) => {
    card.addEventListener('dragstart', (e) => {
      draggedDealId = card.dataset.dealId;
      card.classList.add('is-dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', draggedDealId);
    });
    card.addEventListener('dragend', () => {
      draggedDealId = null;
      card.classList.remove('is-dragging');
      container.querySelectorAll('.kanban-col').forEach((col) => col.classList.remove('is-drag-over'));
    });
    card.addEventListener('keydown', (e) => {
      if (e.target !== card) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDealForm(card.dataset.dealId);
      }
    });
  });

  container.querySelectorAll('[data-stage-col]').forEach((col) => {
    col.addEventListener('dragover', (e) => {
      if (!draggedDealId) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      col.classList.add('is-drag-over');
    });
    col.addEventListener('dragleave', (e) => {
      if (!col.contains(e.relatedTarget)) col.classList.remove('is-drag-over');
    });
    col.addEventListener('drop', (e) => {
      e.preventDefault();
      const id = draggedDealId || e.dataTransfer.getData('text/plain');
      const stage = col.dataset.stageCol;
      col.classList.remove('is-drag-over');
      draggedDealId = null;
      if (id) changeStage(id, stage);
    });
  });
}

function changeStage(id, stage) {
  const deal = getState().deals.find((d) => d.id === id);
  if (!deal || deal.stage === stage) return;
  if (stage === 'lost') {
    openDealForm(id);
    showToast('Wybierz „Przegrana” i podaj powód w formularzu szansy.', 'info');
    return;
  }
  moveDeal(id, stage);
  if (stage !== 'won') {
    showToast(`Przeniesiono do etapu: ${stageInfo(stage).label}`);
  }
}

export function renderPipeline(root) {
  const { deals } = getState();
  const stats = getMonthStats();
  const today = todayISO();
  const open = deals.filter((d) => !['won', 'lost'].includes(d.stage));
  const overdue = open.filter((d) => d.expectedClose < today);
  const soon = open.filter((d) => d.expectedClose >= today && diffDays(d.expectedClose, today) <= 7);
  const won = deals.filter((d) => d.stage === 'won');
  const lost = deals.filter((d) => d.stage === 'lost');
  const winRate = won.length + lost.length ? (won.length / (won.length + lost.length)) * 100 : 0;
  const avgDeal = open.length ? stats.openPipeline / open.length : 0;

  root.innerHTML = `
    <div class="view-enter view-stack">
      <section class="pipeline-summary" aria-label="Podsumowanie lejka">
        <article class="card kpi">
          <div class="kpi__top"><span class="kpi__label">Aktywny lejek (${open.length})</span><span class="kpi__icon">${icon('pipeline')}</span></div>
          <div class="kpi__value">${escapeHtml(formatCompactPLN(stats.openPipeline))}</div>
          <div class="kpi__foot"><span>Średnia szansa: <strong>${escapeHtml(formatCompactPLN(avgDeal))}</strong></span></div>
        </article>
        <article class="card kpi">
          <div class="kpi__top"><span class="kpi__label">Prognoza ważona</span><span class="kpi__icon kpi__icon--success">${icon('trend')}</span></div>
          <div class="kpi__value">${escapeHtml(formatCompactPLN(stats.weightedPipeline))}</div>
          <div class="kpi__foot"><span>Wartość × prawdopodobieństwo etapu</span></div>
        </article>
        <article class="card kpi">
          <div class="kpi__top"><span class="kpi__label">Wymaga uwagi</span><span class="kpi__icon kpi__icon--warning">${icon('alert')}</span></div>
          <div class="kpi__value">${overdue.length} <span class="muted" style="font-size:14px;font-weight:600">po terminie</span></div>
          <div class="kpi__foot"><span><strong class="text-warning">${soon.length}</strong> do zamknięcia w 7 dni</span></div>
        </article>
        <article class="card kpi">
          <div class="kpi__top"><span class="kpi__label">Skuteczność ofert</span><span class="kpi__icon kpi__icon--info">${icon('target')}</span></div>
          <div class="kpi__value">${formatPct(winRate, 0)}</div>
          <div class="kpi__foot"><span><strong class="text-success">${won.length} wygrane</strong> · ${lost.length} przegrane</span></div>
        </article>
      </section>

      <div class="view-toolbar no-print">
        <div class="segmented" role="tablist" aria-label="Widok lejka">
          <button type="button" role="tab" data-mode="kanban" aria-selected="${ui.mode === 'kanban'}">${icon('pulpit', 'icon icon--sm')} Kanban</button>
          <button type="button" role="tab" data-mode="list" aria-selected="${ui.mode === 'list'}">${icon('file', 'icon icon--sm')} Lista ofert</button>
          <button type="button" role="tab" data-mode="lost" aria-selected="${ui.mode === 'lost'}">Przegrane <span class="count">${lost.length}</span></button>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn--secondary" data-act="csv">${icon('download')} CSV</button>
          <button type="button" class="btn btn--primary" data-act="new">${icon('plus')} Nowa szansa</button>
        </div>
      </div>

      <div id="pipeline-body"></div>
    </div>`;

  renderBody(root);

  root.onclick = (e) => {
    const modeBtn = e.target.closest('[data-mode]');
    if (modeBtn) {
      ui.mode = modeBtn.dataset.mode;
      renderBody(root);
      return;
    }
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const { act, id, stage } = btn.dataset;
    if (act === 'new') openDealForm();
    else if (act === 'edit') openDealForm(id);
    else if (act === 'client') openClientDetail(id);
    else if (act === 'stage') changeStage(id, stage);
    else if (act === 'csv') {
      const rows = getState().deals.map((d) => [
        d.title, getClient(d.clientId)?.name || '', stageInfo(d.stage).label,
        d.value, `${d.probability}%`, Math.round((d.value * d.probability) / 100),
        d.expectedClose, d.lostReason || '', d.notes || '',
      ]);
      downloadFile(
        'lejek-ofert.csv',
        toCSV(['Szansa', 'Klient', 'Etap', 'Wartość netto', 'Prawdopodobieństwo', 'Wartość ważona', 'Planowane zamknięcie', 'Powód przegranej', 'Notatki'], rows),
        'text/csv;charset=utf-8',
      );
      showToast(`Wyeksportowano ${rows.length} szans do CSV.`);
    }
  };

  root.onchange = (e) => {
    const sel = e.target.closest('[data-stage-select]');
    if (sel) changeStage(sel.dataset.stageSelect, sel.value);
  };
}

export function refreshPipeline(root) {
  renderPipeline(root);
}
