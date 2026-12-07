/* ==========================================================================
   www34 — Widok: Raporty, Perfect Store & Kilometrówka (v2)
   ========================================================================== */

import {
  OUTCOMES, STAGES, getActiveDomain, getAuditStats, getClient,
  getMileageSummary, getMonthStats, getState,
} from '../store.js';
import { donutChart, funnelChart, salesBarChart, trendLineChart } from '../charts.js';
import {
  addMonthsKey, clamp, downloadFile, escapeHtml, formatCompactPLN,
  formatDateShort, formatDec, formatMonthShort, formatMonthYear, formatPLN,
  formatPct, icon, scoreTone, toCSV, todayISO,
} from '../utils.js';
import { openClientDetail } from '../forms.js';
import { showToast } from '../modals.js';

export function renderReports(root) {
  const state = getState();
  const dom = getActiveDomain();
  const today = todayISO();
  const baseMk = today.slice(0, 7);
  const stats = getMonthStats(today);
  const auditStats = getAuditStats();
  const mileage = getMileageSummary(today);

  // Seria 6 miesięcy
  const months = [];
  for (let i = -5; i <= 0; i += 1) {
    const mk = addMonthsKey(baseMk, i);
    const orders = state.orders.filter((o) => o.date.startsWith(mk) && o.status !== 'cancelled');
    const value = orders.reduce((s, o) => s + (Number(o.valueNet) || 0), 0);
    const units = orders.reduce((s, o) => s + (Number(o.simUnits) || 0), 0);
    months.push({
      mk,
      label: formatMonthShort(mk),
      fullLabel: formatMonthYear(`${mk}-01`),
      value,
      units,
      target: state.settings.monthlyTarget,
      isCurrent: i === 0,
    });
  }

  // Wyniki wizyt w bieżącym miesiącu
  const doneVisits = state.visits.filter((v) => v.status === 'done');
  const outcomeColors = {
    order: '#10b981', offer: '#8b5cf6', followup: '#0284c7', info: '#2563eb', no_interest: '#94a3b8',
  };
  const outcomeSegs = Object.entries(OUTCOMES).map(([k, def]) => ({
    label: def.label,
    value: doneVisits.filter((v) => v.report?.outcome === k).length,
    color: outcomeColors[k] || '#64748b',
  }));

  // Lejek sprzedaży
  const funnelData = STAGES.map((s) => {
    const items = state.deals.filter((d) => d.stage === s.id);
    return {
      label: s.label,
      color: s.color,
      count: items.length,
      value: items.reduce((acc, d) => acc + (Number(d.value) || 0), 0),
    };
  });

  // Trend Perfect Store Score (ostatnie 8 audytów chronologicznie)
  const auditTrend = [...state.audits]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-8)
    .map((a) => ({
      label: formatDateShort(a.date),
      title: `${getClient(a.clientId)?.name || 'Punkt'} (${a.date})`,
      value: Number(a.score) || 0,
    }));

  // TOP punkty sprzedaży wg bieżącego miesiąca
  const byClient = new Map();
  state.orders
    .filter((o) => o.date.startsWith(baseMk) && o.status !== 'cancelled')
    .forEach((o) => {
      const cur = byClient.get(o.clientId) || { val: 0, units: 0, cnt: 0 };
      cur.val += Number(o.valueNet) || 0;
      cur.units += Number(o.simUnits) || 0;
      cur.cnt += 1;
      byClient.set(o.clientId, cur);
    });
  const topClients = [...byClient.entries()]
    .map(([id, d]) => ({ c: getClient(id), ...d }))
    .filter((x) => x.c)
    .sort((a, b) => b.val - a.val)
    .slice(0, 6);
  const maxTopVal = topClients[0]?.val || 1;

  // Wartość wg segmentów A / B / C
  const segColors = { A: 'var(--accent)', B: '#0284c7', C: '#64748b' };
  const segSales = ['A', 'B', 'C'].map((seg) => ({
    label: `Segment ${seg}`,
    value: Math.round(state.orders
      .filter((o) => o.date.startsWith(baseMk) && o.status !== 'cancelled' && getClient(o.clientId)?.segment === seg)
      .reduce((s, o) => s + (Number(o.valueNet) || 0), 0)),
    color: segColors[seg],
  }));

  root.innerHTML = `
    <div class="view-enter view-stack">
      <div class="view-toolbar no-print">
        <div>
          <h2 style="font-size:17px;font-weight:800">Raport menedżerski · ${escapeHtml(formatMonthYear(today))}</h2>
          <p class="small muted">${escapeHtml(dom.name)} · Opiekun: ${escapeHtml(state.settings.repName)} (${escapeHtml(state.settings.territory || '—')})</p>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn--secondary btn--sm" data-act="export-csv">${icon('download')} Eksport CSV</button>
          <button type="button" class="btn btn--primary btn--sm" data-act="print">${icon('printer')} Drukuj / PDF</button>
        </div>
      </div>

      <section class="grid-kpi">
        <div class="card kpi">
          <div class="kpi__label">Realizacja planu sprzedaży</div>
          <div class="kpi__value">${formatPct(stats.pct, 0)}</div>
          <div class="progress progress--sm"><span style="transform:scaleX(${clamp(stats.pct / 100, 0, 1).toFixed(3)})"></span></div>
          <div class="kpi__foot"><span>${escapeHtml(formatPLN(stats.sales))}</span><span>cel ${escapeHtml(formatCompactPLN(stats.target))}</span></div>
        </div>
        <div class="card kpi">
          <div class="kpi__label">${escapeHtml(dom.unitMetric.shortLabel)}</div>
          <div class="kpi__value">${stats.simUnits} <small class="muted" style="font-size:14px">${escapeHtml(dom.unitMetric.unit)}</small></div>
          <div class="progress progress--sm progress--success"><span style="transform:scaleX(${clamp(stats.unitPct / 100, 0, 1).toFixed(3)})"></span></div>
          <div class="kpi__foot"><span>${formatPct(stats.unitPct, 0)} z ${stats.unitTarget}</span><span class="text-success">+${escapeHtml(formatPLN(stats.bonusEarnings))}</span></div>
        </div>
        <div class="card kpi">
          <div class="kpi__label">Dystrybucja numeryczna</div>
          <div class="kpi__value">${formatPct(stats.distributionPct, 0)}</div>
          <div class="kpi__foot"><span>${stats.orderingClients} z ${stats.activeClients} akt. zamawia</span><span>Konw. wizyt: ${formatPct(stats.visitConversion, 0)}</span></div>
        </div>
        <div class="card kpi">
          <div class="kpi__label">Śr. Perfect Store / km</div>
          <div class="kpi__value ${auditStats.avgScore != null ? `text-${scoreTone(auditStats.avgScore)}` : ''}">${auditStats.avgScore != null ? formatPct(auditStats.avgScore, 0) : '—'}</div>
          <div class="kpi__foot"><span>${mileage.totalKm} km · ${escapeHtml(formatPLN(mileage.mileageReimbursement))}</span><span>Koszty: ${escapeHtml(formatCompactPLN(mileage.totalCost))}</span></div>
        </div>
      </section>

      <div class="grid-reports">
        <section class="card">
          <div class="card__head">
            <div>
              <h3 class="card__title">${icon('reports')} Sprzedaż 6 miesięcy vs cel</h3>
              <p class="card__subtitle">Wszystkie zamówienia netto (bez anulowanych)</p>
            </div>
          </div>
          <div class="card__body">${salesBarChart(months)}</div>
        </section>

        <section class="card">
          <div class="card__head">
            <div>
              <h3 class="card__title">${icon('route')} Wyniki wizyt w terenie</h3>
              <p class="card__subtitle">Wszystkie zakończone wizyty (${doneVisits.length})</p>
            </div>
          </div>
          <div class="card__body">${donutChart(outcomeSegs, { centerValue: String(doneVisits.length), centerLabel: 'wizyt' })}</div>
        </section>
      </div>

      <div class="grid-2">
        <section class="card">
          <div class="card__head">
            <div>
              <h3 class="card__title">${icon('award')} Trend jakości audytów (Perfect Store)</h3>
              <p class="card__subtitle">Próg wzorowy: 85% · śr. wynik: ${auditStats.avgScore != null ? formatPct(auditStats.avgScore, 1) : '—'}</p>
            </div>
          </div>
          <div class="card__body">${trendLineChart(auditTrend, { maxY: 100, target: 85, unit: '%', color: 'var(--success)' })}</div>
        </section>

        <section class="card">
          <div class="card__head">
            <div>
              <h3 class="card__title">${icon('pipeline')} Lejek sprzedaży wg etapów</h3>
              <p class="card__subtitle">Otwarte: ${escapeHtml(formatPLN(stats.openPipeline))} (ważone: ${escapeHtml(formatPLN(stats.weightedPipeline))})</p>
            </div>
          </div>
          <div class="card__body">${funnelChart(funnelData)}</div>
        </section>
      </div>

      <div class="grid-reports">
        <section class="card">
          <div class="card__head">
            <div>
              <h3 class="card__title">${icon('clients')} TOP ${escapeHtml(dom.terminology.clientLabel.toLowerCase())} w bieżącym miesiącu</h3>
            </div>
          </div>
          <div class="card__body stack" style="gap:11px">
            ${topClients.length ? topClients.map((t, i) => `
              <div>
                <div style="display:flex;justify-content:space-between;gap:8px;font-size:12.5px;margin-bottom:4px">
                  <button type="button" class="strong truncate" style="background:none;border:0;padding:0;color:inherit;font:inherit;text-align:left" data-open-client="${t.c.id}">
                    <span class="faint mono">${i + 1}.</span> ${escapeHtml(t.c.name)} <span class="tiny muted">(${escapeHtml(t.c.city || '')})</span>
                  </button>
                  <span class="num strong">${escapeHtml(formatPLN(t.val))}${t.units ? ` <small class="muted">· ${t.units} ${escapeHtml(dom.unitMetric.unit)}</small>` : ''}</span>
                </div>
                <div class="progress progress--sm"><span style="transform:scaleX(${(t.val / maxTopVal).toFixed(3)})"></span></div>
              </div>`).join('') : '<p class="small muted">Brak zamówień w bieżącym miesiącu.</p>'}
          </div>
        </section>

        <section class="card">
          <div class="card__head">
            <h3 class="card__title">${icon('wallet')} Sprzedaż wg segmentów A/B/C</h3>
          </div>
          <div class="card__body">
            ${donutChart(segSales, { centerValue: formatCompactPLN(stats.sales).replace(' zł', ''), centerLabel: 'PLN netto' })}
          </div>
        </section>
      </div>

      <section class="card">
        <div class="card__head">
          <h3 class="card__title">${icon('wallet')} Kalkulator wynagrodzenia zmiennego i zwrotów (${escapeHtml(formatMonthYear(today))})</h3>
        </div>
        <div class="card__body detail-kv" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">
          <div class="detail-kv__item"><small>Prowizja (${formatDec(state.settings.commissionRate)}% od obrotu)</small><strong class="num text-success">${escapeHtml(formatPLN(stats.commission, true))}</strong></div>
          <div class="detail-kv__item"><small>Bonusy (${stats.simUnits} × ${formatDec(state.settings.unitBonus, 2)} zł)</small><strong class="num text-accent">${escapeHtml(formatPLN(stats.bonusEarnings, true))}</strong></div>
          <div class="detail-kv__item"><small>Razem zmienne (brutto/B2B)</small><strong class="num">${escapeHtml(formatPLN(stats.totalEarnings, true))}</strong></div>
          <div class="detail-kv__item"><small>Zwrot kilometrówki (${mileage.totalKm} km × ${formatDec(mileage.rate, 2)} zł)</small><strong class="num">${escapeHtml(formatPLN(mileage.mileageReimbursement, true))}</strong></div>
        </div>
      </section>
    </div>`;

  root.onclick = (e) => {
    const cli = e.target.closest('[data-open-client]');
    if (cli) { openClientDetail(cli.dataset.openClient); return; }
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'print') window.print();
    else if (act === 'export-csv') {
      const rows = months.map((m) => [
        m.mk, m.fullLabel, m.value, m.target, m.target ? Math.round((m.value / m.target) * 100) : 0, m.units,
      ]);
      downloadFile(
        `raport-6m-${dom.id}-${baseMk}.csv`,
        toCSV(['Miesiąc', 'Nazwa', 'Sprzedaż netto PLN', 'Cel PLN', 'Realizacja %', dom.unitMetric.shortLabel], rows),
        'text/csv;charset=utf-8',
      );
      showToast('Wyeksportowano raport miesięczny do CSV.');
    }
  };
}
