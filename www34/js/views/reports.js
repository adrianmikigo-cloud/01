/* ==========================================================================
   www34 — Widok: Raporty i cele (konwersje, wyniki wizyt, top klienci)
   ========================================================================== */

import {
  OUTCOMES, STAGES, getClient, getMonthStats, getState,
} from '../store.js';
import { donutChart, funnelChart, salesBarChart } from '../charts.js';
import {
  MONTHS_SHORT, addDays, addMonths, clamp, downloadFile, escapeHtml,
  formatCompactPLN, formatMonthYear, formatPLN, formatPct, icon, monthKey,
  startOfMonth, todayISO, toCSV, toISODate,
} from '../utils.js';
import { openClientDetail } from '../forms.js';
import { showToast } from '../modals.js';

let period = 'month'; // month | prev_month | quarter | year

function periodRange() {
  const today = todayISO();
  if (period === 'prev_month') {
    const prev = addMonths(today, -1);
    const start = startOfMonth(prev);
    const nextStart = startOfMonth(addMonths(today, 0));
    return { from: start, to: addDays(nextStart, -1), label: formatMonthYear(start) };
  }
  if (period === 'quarter') {
    return { from: startOfMonth(addMonths(today, -2)), to: today, label: 'Ostatnie 3 miesiące' };
  }
  if (period === 'year') {
    return { from: `${today.slice(0, 4)}-01-01`, to: today, label: `Rok ${today.slice(0, 4)}` };
  }
  return { from: startOfMonth(today), to: today, label: formatMonthYear(today) };
}

export function renderReports(root) {
  const state = getState();
  const range = periodRange();
  const inRange = (iso) => iso >= range.from && iso <= range.to;

  const orders = state.orders.filter((o) => inRange(o.date) && o.status !== 'cancelled');
  const sales = orders.reduce((s, o) => s + o.valueNet, 0);
  const rate = (Number(state.settings.commissionRate) || 0) / 100;
  const commission = sales * rate;

  const visits = state.visits.filter((v) => inRange(v.date));
  const doneVisits = visits.filter((v) => v.status === 'done');
  const orderVisits = doneVisits.filter((v) => v.report?.outcome === 'order').length;
  const conversion = doneVisits.length ? (orderVisits / doneVisits.length) * 100 : 0;
  const kmSum = visits.reduce((s, v) => s + (Number(v.km) || 0), 0);

  const wonDeals = state.deals.filter((d) => d.stage === 'won');
  const lostDeals = state.deals.filter((d) => d.stage === 'lost');
  const winRate = wonDeals.length + lostDeals.length ? (wonDeals.length / (wonDeals.length + lostDeals.length)) * 100 : 0;

  const stats = getMonthStats();

  // Seria 6 miesięcy
  const chartData = Array.from({ length: 6 }, (_, i) => {
    const d = addMonths(todayISO(), i - 5);
    const st = getMonthStats(toISODate(d));
    return {
      label: MONTHS_SHORT[d.getMonth()],
      fullLabel: formatMonthYear(toISODate(d)),
      value: st.sales,
      target: stats.target,
      isCurrent: i === 5,
    };
  });

  // Wyniki wizyt
  const outcomeColors = {
    order: '#10b981',
    offer: '#8b5cf6',
    followup: '#0ea5e9',
    info: '#3b82f6',
    no_interest: '#94a3b8',
  };
  const outcomeSegments = Object.entries(OUTCOMES).map(([key, o]) => ({
    label: o.label,
    value: doneVisits.filter((v) => v.report?.outcome === key).length,
    color: outcomeColors[key],
  }));

  // Lejek (otwarte + wygrane)
  const funnelStages = STAGES.map((s) => {
    const list = state.deals.filter((d) => d.stage === s.id);
    return { label: s.label, count: list.length, value: list.reduce((sum, d) => sum + d.value, 0), color: s.color };
  });

  // Top klienci w okresie
  const byClient = new Map();
  orders.forEach((o) => {
    byClient.set(o.clientId, (byClient.get(o.clientId) || 0) + o.valueNet);
  });
  const topClients = [...byClient.entries()]
    .map(([id, val]) => ({ client: getClient(id), val }))
    .sort((a, b) => b.val - a.val)
    .slice(0, 5);
  const maxClientVal = topClients[0]?.val || 1;

  // Źródła zamówień
  const sourceDefs = [
    { key: 'visit', label: 'Wizyta w terenie', color: '#2563eb' },
    { key: 'phone', label: 'Telefon', color: '#0ea5e9' },
    { key: 'email', label: 'E-mail', color: '#f59e0b' },
    { key: 'offer', label: 'Wygrana oferta', color: '#10b981' },
  ];
  const sourceSegments = sourceDefs.map((s) => ({
    label: s.label,
    value: orders.filter((o) => (o.source || 'visit') === s.key).reduce((sum, o) => sum + o.valueNet, 0),
    color: s.color,
  }));

  root.innerHTML = `
    <div class="view-enter view-stack">
      <div class="view-toolbar">
        <div class="segmented" role="tablist" aria-label="Okres raportu">
          <button type="button" role="tab" data-period="month" aria-selected="${period === 'month'}">Ten miesiąc</button>
          <button type="button" role="tab" data-period="prev_month" aria-selected="${period === 'prev_month'}">Poprzedni miesiąc</button>
          <button type="button" role="tab" data-period="quarter" aria-selected="${period === 'quarter'}">Ostatnie 3 mies.</button>
          <button type="button" role="tab" data-period="year" aria-selected="${period === 'year'}">Ten rok</button>
        </div>
        <button type="button" class="btn btn--secondary no-print" data-act="csv">${icon('download')} Eksport klientów z okresu (CSV)</button>
      </div>

      <p class="small muted">Podsumowanie dla okresu: <strong class="text-accent">${escapeHtml(range.label)}</strong> (${escapeHtml(range.from)} – ${escapeHtml(range.to)})</p>

      <section class="grid-kpi" aria-label="Wyniki okresu">
        <article class="card kpi">
          <div class="kpi__top"><span class="kpi__label">Sprzedaż netto w okresie</span><span class="kpi__icon">${icon('trend')}</span></div>
          <div class="kpi__value">${escapeHtml(formatCompactPLN(sales))}</div>
          <div class="kpi__foot"><span>${orders.length} zamówień · śr. ${escapeHtml(formatCompactPLN(orders.length ? sales / orders.length : 0))}</span></div>
        </article>
        <article class="card kpi">
          <div class="kpi__top"><span class="kpi__label">Prowizja w okresie</span><span class="kpi__icon kpi__icon--success">${icon('wallet')}</span></div>
          <div class="kpi__value">${escapeHtml(formatPLN(commission))}</div>
          <div class="kpi__foot"><span>Przy stawce ${escapeHtml(String(state.settings.commissionRate))}%</span></div>
        </article>
        <article class="card kpi">
          <div class="kpi__top"><span class="kpi__label">Skuteczność wizyt</span><span class="kpi__icon kpi__icon--info">${icon('route')}</span></div>
          <div class="kpi__value">${formatPct(conversion, 0)}</div>
          <div class="kpi__foot"><span>${orderVisits} z zamówieniem / ${doneVisits.length} zakończonych</span><span>${kmSum} km</span></div>
        </article>
        <article class="card kpi">
          <div class="kpi__top"><span class="kpi__label">Wygrane oferty</span><span class="kpi__icon kpi__icon--warning">${icon('target')}</span></div>
          <div class="kpi__value">${formatPct(winRate, 0)}</div>
          <div class="kpi__foot"><span>${wonDeals.length} wygrane · ${lostDeals.length} przegrane (łącznie)</span></div>
        </article>
      </section>

      <section class="card" aria-labelledby="rep-sales-chart">
        <div class="card__head">
          <div>
            <h2 class="card__title" id="rep-sales-chart">${icon('reports')} Dynamika sprzedaży — 6 miesięcy</h2>
            <p class="card__subtitle">Porównanie z miesięcznym celem ${escapeHtml(formatPLN(stats.target))}</p>
          </div>
          <span class="badge badge--${stats.pct >= 100 ? 'success' : 'accent'}">Bieżący miesiąc: ${formatPct(stats.pct, 1)} celu</span>
        </div>
        <div class="card__body">
          ${salesBarChart(chartData, { height: 240 })}
        </div>
      </section>

      <div class="grid-reports">
        <section class="card" aria-labelledby="rep-funnel">
          <div class="card__head">
            <div>
              <h2 class="card__title" id="rep-funnel">${icon('pipeline')} Przepływ szans w lejku</h2>
              <p class="card__subtitle">Liczba szans i wartość netto na poszczególnych etapach</p>
            </div>
          </div>
          <div class="card__body">
            ${funnelChart(funnelStages)}
          </div>
        </section>

        <section class="card" aria-labelledby="rep-outcomes">
          <div class="card__head">
            <div>
              <h2 class="card__title" id="rep-outcomes">${icon('check')} Wyniki wizyt w okresie</h2>
              <p class="card__subtitle">Co przynoszą spotkania w terenie</p>
            </div>
          </div>
          <div class="card__body">
            ${donutChart(outcomeSegments, { centerValue: String(doneVisits.length), centerLabel: 'wizyt' })}
          </div>
        </section>
      </div>

      <div class="grid-2">
        <section class="card" aria-labelledby="rep-top">
          <div class="card__head">
            <div>
              <h2 class="card__title" id="rep-top">${icon('clients')} Top 5 klientów w okresie</h2>
              <p class="card__subtitle">Największy udział w sprzedaży netto</p>
            </div>
          </div>
          <div class="card__body">
            ${topClients.length ? `
              <div class="ranking-list">
                ${topClients.map(({ client, val }, i) => `
                  <div class="ranking-row">
                    <span class="ranking-row__rank">${i + 1}.</span>
                    <div style="min-width:0">
                      <div style="display:flex;justify-content:space-between;gap:8px;font-size:12.5px">
                        <button type="button" class="strong truncate" style="background:none;border:0;padding:0;text-align:left;color:inherit" data-client-id="${client?.id || ''}">${escapeHtml(client?.name || 'Klient usunięty')}</button>
                        <span class="muted tiny">${sales ? formatPct((val / sales) * 100, 0) : '0%'}</span>
                      </div>
                      <div class="ranking-row__bar"><span style="width:${((val / maxClientVal) * 100).toFixed(1)}%"></span></div>
                    </div>
                    <span class="ranking-row__val">${escapeHtml(formatPLN(val))}</span>
                  </div>`).join('')}
              </div>` : `<div class="empty-state" style="padding:24px"><p>Brak sprzedaży w wybranym okresie.</p></div>`}
          </div>
        </section>

        <section class="card" aria-labelledby="rep-sources">
          <div class="card__head">
            <div>
              <h2 class="card__title" id="rep-sources">${icon('phone')} Skąd przychodzą zamówienia</h2>
              <p class="card__subtitle">Wartość netto wg kanału pozyskania</p>
            </div>
          </div>
          <div class="card__body">
            ${donutChart(sourceSegments, { centerValue: formatCompactPLN(sales).replace(' zł', ''), centerLabel: 'netto' })}
          </div>
        </section>
      </div>
    </div>`;

  root.onclick = (e) => {
    const pBtn = e.target.closest('[data-period]');
    if (pBtn) {
      period = pBtn.dataset.period;
      renderReports(root);
      return;
    }
    const cBtn = e.target.closest('[data-client-id]');
    if (cBtn && cBtn.dataset.clientId) {
      openClientDetail(cBtn.dataset.clientId);
      return;
    }
    const actBtn = e.target.closest('[data-act="csv"]');
    if (actBtn) {
      const rows = [...byClient.entries()]
        .map(([id, val]) => {
          const c = getClient(id);
          const count = orders.filter((o) => o.clientId === id).length;
          return [c?.name || 'Klient usunięty', c?.segment || '', c?.city || '', count, val, Math.round(val * rate * 100) / 100];
        })
        .sort((a, b) => b[4] - a[4]);
      downloadFile(
        `raport-klientow-${range.from}_${range.to}.csv`,
        toCSV(['Klient', 'Segment', 'Miasto', 'Liczba zamówień', 'Sprzedaż netto PLN', 'Prowizja PLN'], rows),
        'text/csv;charset=utf-8',
      );
      showToast(`Pobrano raport CSV (${rows.length} klientów).`);
    }
  };
}
