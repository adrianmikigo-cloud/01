/* ==========================================================================
   www34 — Widok: Pulpit (poranny brief, następna wizyta, KPI, pilne zadania)
   ========================================================================== */

import {
  TASK_TYPES, checkInVisit, clientAddress,
  getClient, getMonthStats, getNextVisit, getState, getTaskBuckets,
  getVisitsByDate, toggleTask,
} from '../store.js';
import {
  addMonths, clamp, diffDays, escapeHtml, formatCompactPLN, formatDateFull,
  formatMonthYear, formatPLN, formatPct, icon, mapsUrl, telHref, todayISO,
} from '../utils.js';
import {
  openClientDetail, openOrderForm, openTaskForm, openVisitForm, openVisitReport,
} from '../forms.js';
import { showToast } from '../modals.js';

let demoNoticeDismissed = false;

function greeting() {
  const h = new Date().getHours();
  if (h < 10) return 'Dzień dobry';
  if (h < 17) return 'Miłego dnia w trasie';
  return 'Dobry wieczór';
}

function nextVisitCard(next) {
  if (!next) {
    return `
      <section class="next-visit" aria-label="Następna wizyta">
        <div class="next-visit__eyebrow">${icon('route')} Plan wizyt</div>
        <div class="next-visit__main">
          <div>
            <div class="next-visit__time" style="font-size:22px">Brak zaplanowanych wizyt</div>
            <div class="next-visit__meta">Dodaj przystanki do trasy, aby mieć plan dnia pod ręką.</div>
          </div>
        </div>
        <div class="next-visit__actions">
          <button type="button" class="btn btn--white" data-act="plan-visit">${icon('plus')} Zaplanuj wizytę</button>
        </div>
      </section>`;
  }

  const c = getClient(next.clientId);
  const addr = next.address || clientAddress(c);
  const isActive = next.status === 'in_progress';
  const today = todayISO();
  const isToday = next.date === today;
  let whenPill = formatMonthYear(next.date);
  if (isActive) {
    const start = next.checkInAt ? new Date(next.checkInAt) : null;
    whenPill = `WIZYTA W TOKU${start && !Number.isNaN(start.getTime()) ? ` · od ${String(start.getHours()).padStart(2, '0')}:${String(start.getMinutes()).padStart(2, '0')}` : ''}`;
  } else if (isToday) {
    whenPill = 'DZIŚ W PLANIE';
  } else {
    const d = diffDays(next.date, today);
    whenPill = d === 1 ? 'JUTRO' : `ZA ${d} DNI`;
  }

  return `
    <section class="next-visit" aria-label="${isActive ? 'Bieżąca wizyta' : 'Następna wizyta'}">
      <div class="next-visit__eyebrow">
        ${icon(isActive ? 'play' : 'pin')}
        <span>${isActive ? 'Trwa spotkanie' : 'Następna wizyta'}</span>
        <span class="next-visit__pill">${escapeHtml(whenPill)}</span>
      </div>
      <div class="next-visit__main">
        <div style="min-width:0">
          <div class="next-visit__time">${escapeHtml(next.time)} <span style="font-size:14px;font-weight:600;opacity:.8">· ${next.durationMin || 45} min</span></div>
          <div class="next-visit__client">${escapeHtml(c?.name || 'Klient')}</div>
          <div class="next-visit__meta">
            <span>${icon('briefcase', 'icon icon--sm')} ${escapeHtml(next.purpose || 'Spotkanie handlowe')}</span>
            ${addr ? `<span>${icon('pin', 'icon icon--sm')} ${escapeHtml(addr)}</span>` : ''}
          </div>
        </div>
        ${c ? `<span class="seg-badge seg-${escapeHtml(c.segment)}" style="background:rgba(255,255,255,.2);color:#fff" title="Segment ${escapeHtml(c.segment)}">${escapeHtml(c.segment)}</span>` : ''}
      </div>
      ${c?.notes ? `<p class="small" style="position:relative;z-index:1;margin-top:12px;padding:8px 10px;border-radius:8px;background:rgba(0,0,0,.12);color:rgba(255,255,255,.92)">${icon('info', 'icon icon--sm')} <strong>Wskazówka:</strong> ${escapeHtml(c.notes.length > 150 ? `${c.notes.slice(0, 150)}…` : c.notes)}</p>` : ''}
      <div class="next-visit__actions">
        ${isActive
          ? `<button type="button" class="btn btn--white" data-act="report" data-id="${next.id}">${icon('check')} Zakończ i dodaj raport</button>`
          : `<button type="button" class="btn btn--white" data-act="start" data-id="${next.id}">${icon('play')} Rozpocznij wizytę</button>`}
        ${addr ? `<a class="btn btn--glass" href="${escapeHtml(mapsUrl(addr))}" target="_blank" rel="noopener noreferrer">${icon('nav')} Nawiguj</a>` : ''}
        ${c?.phone ? `<a class="btn btn--glass" href="${escapeHtml(telHref(c.phone))}">${icon('phone')} Zadzwoń</a>` : ''}
        ${c ? `<button type="button" class="btn btn--glass" data-act="client" data-id="${c.id}">${icon('clients')} Karta klienta</button>` : ''}
      </div>
    </section>`;
}

export function renderDashboard(root) {
  const state = getState();
  const today = todayISO();
  const stats = getMonthStats(today);
  const prevDate = addMonths(today, -1);
  const prevStats = getMonthStats(prevDate);
  const next = getNextVisit();
  const todayVisits = getVisitsByDate(today);
  const buckets = getTaskBuckets();
  const urgentTasks = [...buckets.overdue, ...buckets.today].slice(0, 5);
  const firstName = (state.settings.repName || 'Handlowcze').trim().split(/\s+/)[0];

  const doneToday = todayVisits.filter((v) => v.status === 'done').length;
  const kmToday = todayVisits.reduce((s, v) => s + (Number(v.km) || 0), 0);
  const remaining = Math.max(0, stats.target - stats.sales);
  const forecastTotal = stats.sales + stats.weightedPipeline;
  const forecastPct = stats.target > 0 ? (forecastTotal / stats.target) * 100 : 0;

  const commDelta = prevStats.commission > 0
    ? ((stats.commission - prevStats.commission) / prevStats.commission) * 100
    : null;

  root.innerHTML = `
    <div class="view-enter view-stack">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px">
        <div>
          <p class="eyebrow">${escapeHtml(formatDateFull(today))}</p>
          <h2 style="font-size:clamp(21px,2.4vw,27px);font-weight:800;letter-spacing:-0.03em;margin-top:4px">${escapeHtml(greeting())}, ${escapeHtml(firstName)} 👋</h2>
          <p class="muted" style="margin-top:4px;font-size:13px">
            ${todayVisits.length
              ? `Masz dziś <strong class="text-accent">${todayVisits.length} ${todayVisits.length === 1 ? 'wizytę' : 'wizyty'}</strong> (${doneToday} zakończone)${buckets.urgentCount ? ` oraz <strong class="${buckets.overdue.length ? 'text-danger' : 'text-warning'}">${buckets.urgentCount} pilnych follow-upów</strong>` : ''}.`
              : 'Nie masz dziś wizyt w trasie — dobry dzień na domknięcie follow-upów i ofert.'}
          </p>
        </div>
        <div class="btn-row no-print">
          <button type="button" class="btn btn--secondary" data-act="quick-order">${icon('orders')} Dodaj zamówienie</button>
          <button type="button" class="btn btn--soft" data-act="quick-task">${icon('plus')} Follow-up</button>
        </div>
      </div>

      ${state.settings.demoMode && !demoNoticeDismissed ? `
        <div class="notice notice--accent no-print" role="status">
          ${icon('info')}
          <div style="flex:1">
            Pracujesz na <strong>przykładowych danych DEMO</strong> (fikcyjne firmy z Pomorza i Kujaw). Każda zmiana zapisuje się lokalnie w tej przeglądarce.
            Możesz <a href="#/ustawienia" class="text-accent strong" style="text-decoration:underline">wyczyścić bazę w Ustawieniach</a>, aby wprowadzić własnych klientów.
          </div>
          <button type="button" class="icon-btn" data-act="dismiss-demo" aria-label="Ukryj komunikat DEMO" style="width:28px;height:28px">${icon('x', 'icon icon--sm')}</button>
        </div>` : ''}

      <section class="grid-kpi" aria-label="Kluczowe wskaźniki miesiąca">
        <article class="card kpi">
          <div class="kpi__top">
            <span class="kpi__label">Sprzedaż · ${escapeHtml(formatMonthYear(today).split(' ')[0])}</span>
            <span class="kpi__icon">${icon('trend')}</span>
          </div>
          <div class="kpi__value">${escapeHtml(formatCompactPLN(stats.sales))}</div>
          <div class="progress progress--sm" role="progressbar" aria-valuenow="${Math.round(stats.pct)}" aria-valuemin="0" aria-valuemax="100" aria-label="Realizacja celu sprzedażowego">
            <span style="transform:scaleX(${clamp(stats.pct / 100, 0, 1).toFixed(3)})"></span>
          </div>
          <div class="kpi__foot">
            <span><strong class="${stats.pct >= 100 ? 'text-success' : 'text-accent'}">${formatPct(stats.pct, 0)}</strong> celu</span>
            <span>${remaining > 0 ? `brakuje ${escapeHtml(formatCompactPLN(remaining))}` : `+${escapeHtml(formatCompactPLN(stats.sales - stats.target))} ponad cel`}</span>
          </div>
        </article>

        <article class="card kpi">
          <div class="kpi__top">
            <span class="kpi__label">Szacowana prowizja</span>
            <span class="kpi__icon kpi__icon--success">${icon('wallet')}</span>
          </div>
          <div class="kpi__value">${escapeHtml(formatPLN(stats.commission))}</div>
          <div class="kpi__foot">
            <span>Stawka ${escapeHtml(String(state.settings.commissionRate))}% netto</span>
            ${commDelta !== null ? `<span class="${commDelta >= 0 ? 'text-success' : 'text-danger'}">${commDelta >= 0 ? '+' : ''}${formatPct(commDelta, 0)} m/m</span>` : `<span>${stats.ordersCount} zamówień</span>`}
          </div>
        </article>

        <article class="card kpi">
          <div class="kpi__top">
            <span class="kpi__label">Wizyty w tym miesiącu</span>
            <span class="kpi__icon kpi__icon--info">${icon('route')}</span>
          </div>
          <div class="kpi__value">${stats.visitsDone} <span class="muted" style="font-size:15px;font-weight:600">/ ${stats.visitsTotal}</span></div>
          <div class="kpi__foot">
            <span>Skuteczność: <strong class="text-success">${formatPct(stats.visitConversion, 0)}</strong></span>
            <span>${stats.visitsPlanned} w planie</span>
          </div>
        </article>

        <article class="card kpi">
          <div class="kpi__top">
            <span class="kpi__label">Otwarty lejek ofert</span>
            <span class="kpi__icon kpi__icon--warning">${icon('pipeline')}</span>
          </div>
          <div class="kpi__value">${escapeHtml(formatCompactPLN(stats.openPipeline))}</div>
          <div class="kpi__foot">
            <span>Ważony: <strong>${escapeHtml(formatCompactPLN(stats.weightedPipeline))}</strong></span>
            <a href="#/lejek" class="text-accent strong">${stats.openDealsCount} szans →</a>
          </div>
        </article>
      </section>

      <div class="grid-dash">
        <div class="stack">
          ${nextVisitCard(next)}

          <section class="card" aria-labelledby="dash-route-title">
            <div class="card__head">
              <div>
                <h3 class="card__title" id="dash-route-title">${icon('route')} Dzisiejsza trasa</h3>
                <p class="card__subtitle">${doneToday}/${todayVisits.length} wizyt zakończonych${kmToday ? ` · ${kmToday} km w planie/trasie` : ''}</p>
              </div>
              <a href="#/trasa" class="btn btn--sm btn--ghost no-print">Pełna trasa ${icon('arrow-right')}</a>
            </div>
            <div class="card__body card__body--flush">
              ${todayVisits.length ? `
                <div class="route-compact">
                  ${todayVisits.map((v) => {
                    const c = getClient(v.clientId);
                    const nodeCls = v.status === 'done' ? 'route-compact__node--done' : v.status === 'in_progress' ? 'route-compact__node--active' : '';
                    const stBadge = v.status === 'done'
                      ? '<span class="badge badge--success">Zakończona</span>'
                      : v.status === 'in_progress'
                        ? '<span class="badge badge--accent">W toku</span>'
                        : v.status === 'cancelled'
                          ? '<span class="badge badge--outline">Odwołana</span>'
                          : `<button type="button" class="btn btn--sm btn--soft no-print" data-act="report" data-id="${v.id}">Raport</button>`;
                    return `
                      <div class="route-compact__item">
                        <span class="route-compact__time">${escapeHtml(v.time)}</span>
                        <span class="route-compact__node ${nodeCls}"></span>
                        <button type="button" style="background:none;border:0;padding:0;text-align:left;min-width:0" data-act="client" data-id="${v.clientId}">
                          <div class="route-compact__name truncate">${escapeHtml(c?.name || 'Klient')}</div>
                          <div class="route-compact__city truncate">${escapeHtml(c?.city || '')}${v.purpose ? ` · ${escapeHtml(v.purpose)}` : ''}</div>
                        </button>
                        ${stBadge}
                      </div>`;
                  }).join('')}
                </div>` : `
                <div class="empty-state">
                  <div class="empty-state__icon">${icon('calendar')}</div>
                  <strong>Brak wizyt na dziś</strong>
                  <p>Zaplanuj trasę na dziś lub przejrzyj klientów wymagających kontaktu.</p>
                  <button type="button" class="btn btn--soft btn--sm" data-act="plan-visit">${icon('plus')} Zaplanuj wizytę</button>
                </div>`}
            </div>
          </section>
        </div>

        <div class="stack">
          <section class="card" aria-labelledby="dash-goal-title">
            <div class="card__head">
              <div>
                <h3 class="card__title" id="dash-goal-title">${icon('target')} Cel miesięczny</h3>
                <p class="card__subtitle">${escapeHtml(formatMonthYear(today))} · wartość netto</p>
              </div>
              <a href="#/ustawienia" class="icon-btn no-print" aria-label="Zmień cel miesięczny w ustawieniach">${icon('edit')}</a>
            </div>
            <div class="card__body goal-hero">
              <div class="goal-hero__numbers">
                <span class="goal-hero__value">${escapeHtml(formatPLN(stats.sales))}</span>
                <span class="goal-hero__target">z ${escapeHtml(formatPLN(stats.target))}</span>
              </div>
              <div class="progress ${stats.pct >= 100 ? 'progress--success' : ''}" role="progressbar" aria-valuenow="${Math.round(stats.pct)}" aria-valuemin="0" aria-valuemax="100" aria-label="Cel miesięczny">
                <span style="transform:scaleX(${clamp(stats.pct / 100, 0, 1).toFixed(3)})"></span>
              </div>
              <div class="goal-hero__legend">
                <span><i class="dot" style="color:var(--accent)"></i>Zrealizowano: <strong>${formatPct(stats.pct, 1)}</strong></span>
                <span><i class="dot" style="color:var(--warning)"></i>Prognoza z lejkiem ważonym: <strong>${formatPct(forecastPct, 0)}</strong></span>
              </div>
              <hr class="divider">
              <p class="small muted">
                ${forecastPct >= 100
                  ? `Łącznie z ważonym lejkiem (${escapeHtml(formatCompactPLN(stats.weightedPipeline))}) jesteś na dobrej drodze do przekroczenia celu.`
                  : `Aby domknąć cel wyłącznie z obecnego lejku, potrzebujesz jeszcze ok. <strong>${escapeHtml(formatCompactPLN(Math.max(0, stats.target - forecastTotal)))}</strong> nowej sprzedaży.`}
              </p>
            </div>
          </section>

          <section class="card" aria-labelledby="dash-tasks-title">
            <div class="card__head">
              <div>
                <h3 class="card__title" id="dash-tasks-title">${icon('tasks')} Pilne follow-upy</h3>
                <p class="card__subtitle">
                  ${buckets.overdue.length ? `<span class="text-danger strong">${buckets.overdue.length} po terminie</span> · ` : ''}${buckets.today.length} na dziś
                </p>
              </div>
              <a href="#/zadania" class="btn btn--sm btn--ghost no-print">Wszystkie ${icon('arrow-right')}</a>
            </div>
            <div class="card__body card__body--flush">
              ${urgentTasks.length ? `
                <ul class="mini-list">
                  ${urgentTasks.map((t) => {
                    const c = t.clientId ? getClient(t.clientId) : null;
                    const overdue = t.dueDate < today;
                    const type = TASK_TYPES[t.type] || TASK_TYPES.other;
                    return `
                      <li class="mini-list__item task-row ${t.done ? 'is-done' : ''}">
                        <button type="button" class="task-check" data-act="toggle-task" data-id="${t.id}" aria-pressed="${t.done}" aria-label="Oznacz zadanie jako wykonane: ${escapeHtml(t.title)}">${icon('check')}</button>
                        <div class="mini-list__body">
                          <div class="mini-list__title task-row__title"><span class="priority-flag priority-${escapeHtml(t.priority)}" style="margin-right:6px"></span>${escapeHtml(t.title)}</div>
                          <div class="mini-list__meta">
                            <span class="${overdue ? 'text-danger strong' : 'text-warning'}">${overdue ? 'Po terminie' : 'Dziś'}${t.dueTime ? ` ${escapeHtml(t.dueTime)}` : ''}</span>
                            <span>${icon(type.icon, 'icon icon--sm')} ${escapeHtml(type.label)}</span>
                            ${c ? `<button type="button" class="text-accent" style="background:none;border:0;padding:0;font:inherit" data-act="client" data-id="${c.id}">${escapeHtml(c.name)}</button>` : ''}
                          </div>
                        </div>
                        ${c?.phone && t.type === 'call' ? `<a class="icon-btn no-print" href="${escapeHtml(telHref(c.phone))}" aria-label="Zadzwoń do ${escapeHtml(c.name)}" style="width:32px;height:32px">${icon('phone', 'icon icon--sm')}</a>` : ''}
                      </li>`;
                  }).join('')}
                </ul>` : `
                <div class="empty-state" style="padding:24px 16px">
                  <div class="empty-state__icon">${icon('check')}</div>
                  <strong>Wszystko na bieżąco!</strong>
                  <p>Brak przeterminowanych i dzisiejszych follow-upów.</p>
                </div>`}
            </div>
          </section>

          <section class="card" aria-labelledby="dash-activity-title">
            <div class="card__head">
              <h3 class="card__title" id="dash-activity-title">${icon('clock')} Ostatnia aktywność</h3>
            </div>
            <div class="card__body card__body--flush">
              ${state.activities.length ? `
                <ul class="mini-list">
                  ${state.activities.slice(0, 4).map((a) => `
                    <li class="mini-list__item" style="padding-top:10px;padding-bottom:10px">
                      <span class="dot" style="margin-top:6px;color:var(--accent)"></span>
                      <div class="mini-list__body">
                        <div class="mini-list__title" style="font-weight:500">${escapeHtml(a.text)}</div>
                        <div class="mini-list__meta"><span>${escapeHtml(a.at.slice(0, 10))}${a.at.length >= 16 ? ` · ${escapeHtml(a.at.slice(11, 16))}` : ''}</span></div>
                      </div>
                    </li>`).join('')}
                </ul>` : `<div class="empty-state" style="padding:22px"><p>Brak zapisanej aktywności.</p></div>`}
            </div>
          </section>
        </div>
      </div>
    </div>`;

  root.onclick = (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const { act, id } = btn.dataset;
    if (act === 'dismiss-demo') {
      demoNoticeDismissed = true;
      btn.closest('.notice').remove();
    } else if (act === 'start') {
      checkInVisit(id);
      showToast('Rozpoczęto wizytę. Gdy skończysz, kliknij „Zakończ i dodaj raport”.', 'info');
    } else if (act === 'report') {
      openVisitReport(id);
    } else if (act === 'client') {
      openClientDetail(id);
    } else if (act === 'plan-visit') {
      openVisitForm(null, { date: today });
    } else if (act === 'quick-order') {
      openOrderForm(null, { clientId: next?.clientId });
    } else if (act === 'quick-task') {
      openTaskForm();
    } else if (act === 'toggle-task') {
      toggleTask(id);
      const t = getState().tasks.find((x) => x.id === id);
      if (t?.done) showToast('Zadanie wykonane — dobra robota!');
    }
  };
}
