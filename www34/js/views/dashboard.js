/* ==========================================================================
   www34 — Widok: Pulpit dnia (multi-branżowy v2 z KPI, sparkline, kampaniami)
   ========================================================================== */

import {
  bumpCampaign, checkInVisit, clientAddress, getActiveDomain, getClient,
  getMonthStats, getNextVisit, getRoutePlan, getSmartVisitRecommendations,
  getState, getTaskBuckets, getVisitsByDate, toggleTask,
} from '../store.js';
import { salesBarChart, sparklineChart } from '../charts.js';
import {
  addMonthsKey, clamp, escapeHtml, formatCompactPLN, formatDateShort,
  formatElapsed, formatMonthShort, formatMonthYear, formatPLN, formatPct,
  greetingPL, icon, mapsUrl, scoreTone, telHref, todayISO,
} from '../utils.js';
import {
  openClientDetail, openDomainSwitcherModal, openOrderForm,
  openTaskForm, openVisitForm, openVisitReport,
} from '../forms.js';
import { showToast } from '../modals.js';

function monthlyHistorySeries(state, count = 6) {
  const today = todayISO();
  const baseKey = today.slice(0, 7);
  const res = [];
  for (let i = -(count - 1); i <= 0; i += 1) {
    const mk = addMonthsKey(baseKey, i);
    const val = state.orders
      .filter((o) => o.date.startsWith(mk) && o.status !== 'cancelled')
      .reduce((s, o) => s + (Number(o.valueNet) || 0), 0);
    const units = state.orders
      .filter((o) => o.date.startsWith(mk) && o.status !== 'cancelled')
      .reduce((s, o) => s + (Number(o.simUnits) || 0), 0);
    res.push({
      mk,
      label: formatMonthShort(mk),
      fullLabel: formatMonthYear(`${mk}-01`),
      value: val,
      units,
      target: state.settings.monthlyTarget,
      isCurrent: i === 0,
    });
  }
  return res;
}

export function renderDashboard(root) {
  const state = getState();
  const dom = getActiveDomain();
  const today = todayISO();
  const stats = getMonthStats(today);
  const buckets = getTaskBuckets();
  const todayVisits = getVisitsByDate(today);
  const next = getNextVisit();
  const nextClient = next ? getClient(next.clientId) : null;
  const nextAddr = next ? (next.address || clientAddress(nextClient)) : '';
  const recs = getSmartVisitRecommendations(4);
  const dayPlan = getRoutePlan(today);
  const series = monthlyHistorySeries(state, 6);
  const salesSpark = series.map((x) => x.value);
  const unitsSpark = series.map((x) => x.units);

  const todayDone = todayVisits.filter((v) => v.status === 'done').length;
  const todayTotal = todayVisits.filter((v) => v.status !== 'cancelled').length;
  const remainingToTarget = Math.max(0, stats.target - stats.sales);
  const firstName = (state.settings.repName || '').trim().split(/\s+/)[0] || '';
  const barScale = clamp(stats.pct / 100, 0, 1);
  const unitScale = clamp(stats.unitPct / 100, 0, 1);

  const urgentTasks = [...buckets.overdue, ...buckets.today]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || (a.dueTime || '99').localeCompare(b.dueTime || '99'))
    .slice(0, 5);

  const alerts = [];
  if (buckets.overdue.length) alerts.push({ tone: 'danger', text: `${buckets.overdue.length} zadania po terminie`, href: '#/zadania' });
  if (stats.oosTotal > 0) alerts.push({ tone: 'warning', text: `${stats.oosTotal} braków SKU (OOS) w audytach`, href: '#/audyt?tab=history' });
  if (stats.lowPosmCount > 0) alerts.push({ tone: 'warning', text: `${stats.lowPosmCount} niskie stany POSM w bagażniku`, href: '#/audyt?tab=trunk' });

  const isEmpty = !state.clients.length && !state.orders.length && !state.visits.length;

  root.innerHTML = `
    <div class="view-enter view-stack">
      ${state.settings.demoMode ? `
        <div class="demo-banner no-print" role="status">
          <span class="demo-banner__dot" aria-hidden="true"></span>
          <span>Tryb <strong>DEMO · ${escapeHtml(dom.shortName)}</strong> — realistyczne dane wzorcowe zapisywane lokalnie.</span>
          <div class="btn-row" style="margin-left:auto;gap:6px">
            <button type="button" class="btn btn--sm btn--soft" data-act="switch-domain">${icon('layers')} Zmień dziedzinę</button>
            <a class="btn btn--sm btn--ghost" href="#/ustawienia">Ustawienia</a>
          </div>
        </div>` : ''}

      <section class="hero-strip card">
        <div class="hero-strip__left">
          <div class="hero-strip__eyebrow">
            <button type="button" class="domain-chip" data-act="switch-domain" title="Przełącz dziedzinę sprzedaży">
              ${icon(dom.icon, 'icon icon--sm')}
              <span>${escapeHtml(dom.shortName)}</span>
              <span class="faint">· ${escapeHtml(dom.tagline)}</span>
              ${icon('chevron-down', 'icon icon--sm')}
            </button>
            <span class="tiny muted">${escapeHtml(state.settings.territory || '')}</span>
          </div>
          <h2 class="hero-strip__title">${escapeHtml(greetingPL(firstName))}</h2>
          <p class="hero-strip__sub">
            Dziś masz <strong>${todayTotal}</strong> ${todayTotal === 1 ? 'wizytę' : todayTotal >= 2 && todayTotal <= 4 ? 'wizyty' : 'wizyt'} w trasie
            (wykonane: <strong>${todayDone}</strong>),
            realizacja celu to <strong class="text-accent">${formatPct(stats.pct, 0)}</strong>.
            ${stats.sales >= stats.target && stats.target > 0
              ? 'Cel miesięczny osiągnięty!'
              : `Do planu brakuje <strong>${escapeHtml(formatPLN(remainingToTarget))}</strong>.`}
          </p>
        </div>
        <div class="hero-strip__actions no-print">
          <button type="button" class="btn btn--primary" data-act="new-visit">${icon('route')} Zaplanuj wizytę</button>
          <a href="#/audyt" class="btn btn--soft">${icon('audit')} Nowy audyt</a>
          <a href="#/katalog" class="btn btn--secondary">${icon('cart')} Katalog / oferta</a>
        </div>
      </section>

      ${alerts.length ? `
        <div class="alerts-strip no-print" aria-label="Szybkie alerty operacyjne">
          ${alerts.map((a) => `
            <a href="${a.href}" class="alert-pill alert-pill--${a.tone}">
              ${icon('alert', 'icon icon--sm')}
              <span>${escapeHtml(a.text)}</span>
              ${icon('arrow-right', 'icon icon--sm')}
            </a>`).join('')}
        </div>` : ''}

      <!-- KPI Bento Grid -->
      <section class="grid-kpi" aria-label="Kluczowe wskaźniki miesiąca">
        <article class="card kpi">
          <div class="kpi__top">
            <span class="kpi__label">Sprzedaż · ${escapeHtml(formatMonthYear(today).split(' ')[0])}</span>
            ${sparklineChart(salesSpark, { color: 'var(--accent)', width: 78, height: 24 })}
          </div>
          <div class="kpi__value">${escapeHtml(formatPLN(stats.sales))}</div>
          <div class="progress progress--sm"><span style="transform:scaleX(${barScale.toFixed(3)})"></span></div>
          <div class="kpi__foot">
            <span><strong class="${stats.pct >= 100 ? 'text-success' : 'text-accent'}">${formatPct(stats.pct, 0)}</strong> z ${escapeHtml(formatCompactPLN(stats.target))}</span>
            <span>${stats.ordersCount} zam.</span>
          </div>
        </article>

        <article class="card kpi">
          <div class="kpi__top">
            <span class="kpi__label">${escapeHtml(dom.unitMetric.shortLabel)}</span>
            ${sparklineChart(unitsSpark, { color: 'var(--success)', width: 78, height: 24 })}
          </div>
          <div class="kpi__value">${stats.simUnits} <small class="muted" style="font-size:14px">${escapeHtml(dom.unitMetric.unit)}</small></div>
          <div class="progress progress--sm progress--success"><span style="transform:scaleX(${unitScale.toFixed(3)})"></span></div>
          <div class="kpi__foot">
            <span><strong class="text-success">${formatPct(stats.unitPct, 0)}</strong> celu (${stats.unitTarget})</span>
            ${stats.bonusEarnings > 0 ? `<span class="text-success">+${escapeHtml(formatPLN(stats.bonusEarnings))}</span>` : `<span>${escapeHtml(dom.unitMetric.unit)}</span>`}
          </div>
        </article>

        <article class="card kpi">
          <div class="kpi__top">
            <span class="kpi__label">Prowizja + premie</span>
            <span class="kpi__icon kpi__icon--success">${icon('wallet')}</span>
          </div>
          <div class="kpi__value">${escapeHtml(formatPLN(stats.totalEarnings))}</div>
          <div class="kpi__foot">
            <span>Prow. ${state.settings.commissionRate}%: ${escapeHtml(formatCompactPLN(stats.commission))}</span>
            <span>Bonusy: ${escapeHtml(formatCompactPLN(stats.bonusEarnings))}</span>
          </div>
        </article>

        <article class="card kpi">
          <div class="kpi__top">
            <span class="kpi__label">Audyt Perfect Store</span>
            <span class="kpi__icon kpi__icon--info">${icon('award')}</span>
          </div>
          <div class="kpi__value ${stats.avgAuditScore != null ? `text-${scoreTone(stats.avgAuditScore)}` : ''}">
            ${stats.avgAuditScore != null ? formatPct(stats.avgAuditScore, 0) : '—'}
          </div>
          <div class="kpi__foot">
            <span>${stats.auditsCount} audytów · dystr. ${formatPct(stats.distributionPct, 0)}</span>
            <span>${stats.totalKm} km (${escapeHtml(formatCompactPLN(stats.mileageReimbursement))})</span>
          </div>
        </article>
      </section>

      ${isEmpty ? `
        <section class="card empty-state" style="padding:48px 20px">
          <div class="empty-state__icon">${icon(dom.icon)}</div>
          <strong>Pusta przestrzeń robocza (${escapeHtml(dom.shortName)})</strong>
          <p>Dodaj pierwszy punkt sprzedaży, ułóż trasę lub przywróć dane wzorcowe DEMO w ustawieniach.</p>
          <div class="btn-row" style="justify-content:center">
            <button type="button" class="btn btn--primary" data-act="new-visit">${icon('plus')} Dodaj wizytę</button>
            <a href="#/ustawienia" class="btn btn--secondary">${icon('refresh')} Przywróć DEMO</a>
          </div>
        </section>` : `

        <!-- Następna wizyta + Smart rekomendacje -->
        <div class="grid-dash">
          <div class="stack" style="gap:18px">
            ${next ? `
              <section class="card next-visit ${next.status === 'in_progress' ? 'is-live' : ''}" aria-label="Najbliższa wizyta">
                <div class="next-visit__bar">
                  <span class="badge ${next.status === 'in_progress' ? 'badge--warning' : 'badge--accent'}">
                    ${next.status === 'in_progress'
                      ? `<span class="live-dot" aria-hidden="true"></span> W TRAKCIE · <span class="mono" data-live-timer="${escapeHtml(next.checkInAt || '')}">${escapeHtml(formatElapsed(next.checkInAt))}</span>`
                      : `${next.date === today ? 'NASTĘPNA DZIŚ' : formatDateShort(next.date)} · ${escapeHtml(next.time)}`}
                  </span>
                  <div class="btn-row" style="gap:6px">
                    ${next.km ? `<span class="tiny muted">${icon('car', 'icon icon--sm')} ${next.km} km</span>` : ''}
                    ${nextClient?.segment ? `<span class="seg-badge seg-${escapeHtml(nextClient.segment)}">${escapeHtml(nextClient.segment)}</span>` : ''}
                  </div>
                </div>
                <div class="next-visit__main">
                  <h3 class="next-visit__name">
                    <button type="button" data-open-client="${next.clientId}" style="background:none;border:0;padding:0;color:inherit;font:inherit;text-align:left">
                      ${escapeHtml(nextClient?.name || 'Punkt sprzedaży')}
                    </button>
                  </h3>
                  <p class="small muted">${icon('pin', 'icon icon--sm')} ${escapeHtml(nextAddr || 'Brak adresu')}${nextClient?.contactPerson ? ` · ${escapeHtml(nextClient.contactPerson)}` : ''}</p>
                  ${next.purpose ? `<p class="next-visit__purpose">${escapeHtml(next.purpose)}</p>` : ''}
                </div>
                <div class="btn-row no-print">
                  ${next.status === 'in_progress'
                    ? `<button type="button" class="btn btn--success" data-act="finish-visit" data-id="${next.id}">${icon('check')} Zakończ i raportuj</button>`
                    : `<button type="button" class="btn btn--primary" data-act="checkin" data-id="${next.id}">${icon('play')} Check-in (jestem)</button>`}
                  <a class="btn btn--soft" href="#/audyt?clientId=${encodeURIComponent(next.clientId)}&visitId=${encodeURIComponent(next.id)}">${icon('audit')} Audyt POSM</a>
                  <a class="btn btn--secondary" href="#/katalog?clientId=${encodeURIComponent(next.clientId)}">${icon('cart')} Oferta</a>
                  ${nextAddr ? `<a class="btn btn--secondary" href="${escapeHtml(mapsUrl(nextAddr))}" target="_blank" rel="noopener noreferrer">${icon('nav')} Nawiguj</a>` : ''}
                  ${nextClient?.phone ? `<a class="btn btn--ghost" href="${escapeHtml(telHref(nextClient.phone))}">${icon('phone')} Zadzwoń</a>` : ''}
                </div>
              </section>` : `
              <section class="card empty-state" style="padding:32px 20px">
                <div class="empty-state__icon">${icon('check')}</div>
                <strong>Brak zaplanowanych wizyt na dziś</strong>
                <p>Wszystkie wizyty zamknięte albo dzień jest jeszcze wolny.</p>
                <div class="btn-row" style="justify-content:center">
                  <button type="button" class="btn btn--primary btn--sm" data-act="new-visit">${icon('plus')} Dodaj wizytę</button>
                  <a href="#/mapa" class="btn btn--soft btn--sm">${icon('map')} Otwórz mapę</a>
                </div>
              </section>`}

            <!-- Plan dnia z widoku trasy: harmonogram, dojazdy i diagnostyka -->
            <section class="card route-mini">
              <div class="card__head">
                <div>
                  <h3 class="card__title">${icon('route')} Plan dnia w trasie</h3>
                  <p class="card__subtitle">
                    ${dayPlan.stops.length
                      ? `${dayPlan.totals.doneCount}/${dayPlan.totals.stops} przystanków · ${dayPlan.totals.totalKm} km · koniec ok. ${escapeHtml(dayPlan.totals.finishAt)}`
                      : 'Brak przystanków na dziś'}
                  </p>
                </div>
                <div class="btn-row" style="gap:6px">
                  ${dayPlan.severities.danger || dayPlan.severities.warning
                    ? `<span class="badge badge--${dayPlan.severities.danger ? 'danger' : 'warning'}">${icon('alert', 'icon icon--sm')} ${dayPlan.severities.danger + dayPlan.severities.warning} do poprawy</span>`
                    : (dayPlan.stops.length ? `<span class="badge badge--success">${icon('check', 'icon icon--sm')} Plan spójny</span>` : '')}
                  <a href="#/trasa" class="btn btn--ghost btn--sm">Otwórz trasę ${icon('arrow-right', 'icon icon--sm')}</a>
                </div>
              </div>
              ${dayPlan.stops.length ? `
                <div class="route-mini__list">
                  ${dayPlan.stops.slice(0, 5).map((stop) => `
                    <a class="route-mini__row" href="#/trasa">
                      <span class="route-mini__time mono">${escapeHtml(stop.startAt)}</span>
                      <span class="route-mini__node ${stop.status === 'done' ? 'is-done' : stop.status === 'in_progress' ? 'is-live' : ''}" aria-hidden="true"></span>
                      <span class="route-mini__name truncate">${escapeHtml(stop.clientName)}</span>
                      <span class="route-mini__km tiny muted">${stop.legKm != null ? `${stop.legKm} km` : '—'}</span>
                      <span class="badge badge--${stop.status === 'done' ? 'success' : stop.status === 'in_progress' ? 'warning' : 'outline'}">${stop.status === 'done' ? 'OK' : stop.status === 'in_progress' ? 'LIVE' : 'plan'}</span>
                    </a>`).join('')}
                  ${dayPlan.stops.length > 5 ? `<a class="route-mini__more small" href="#/trasa">+${dayPlan.stops.length - 5} kolejnych przystanków →</a>` : ''}
                </div>` : `
                <div class="card__body">
                  <p class="small muted" style="margin-bottom:10px">Zaplanuj dzień: godziny przyjazdu, dojazdy i kilometrówka policzą się automatycznie.</p>
                  <a href="#/trasa" class="btn btn--primary btn--sm">${icon('spark')} Zaplanuj trasę</a>
                </div>`}
            </section>

            <!-- Wykres 6 miesięcy -->
            <section class="card">
              <div class="card__head">
                <div>
                  <h3 class="card__title">${icon('reports')} Sprzedaż netto (ostatnie 6 mies.)</h3>
                  <p class="card__subtitle">Realizacja względem planu ${escapeHtml(formatPLN(stats.target))} / mies.</p>
                </div>
                <a href="#/raporty" class="btn btn--ghost btn--sm">Pełne raporty ${icon('arrow-right', 'icon icon--sm')}</a>
              </div>
              <div class="card__body">
                ${salesBarChart(series)}
              </div>
            </section>

            <!-- Aktywne kampanie & premie -->
            ${state.campaigns.length ? `
              <section class="card">
                <div class="card__head">
                  <div>
                    <h3 class="card__title">${icon('award')} Aktywne kampanie i konkursy sprzedażowe</h3>
                    <p class="card__subtitle">Bieżący kwartał / miesiąc · ${escapeHtml(dom.shortName)}</p>
                  </div>
                </div>
                <div class="card__body stack" style="gap:12px">
                  ${state.campaigns.map((cmp) => {
                    const pct = cmp.target ? (cmp.current / cmp.target) * 100 : 0;
                    const done = pct >= 100;
                    return `
                      <div class="campaign-card ${done ? 'is-done' : ''}">
                        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
                          <div style="min-width:0">
                            <div class="btn-row" style="gap:6px;margin-bottom:2px">
                              <strong style="font-size:13.5px">${escapeHtml(cmp.title)}</strong>
                              <span class="badge badge--${done ? 'success' : 'accent'}" style="min-height:19px;font-size:10px">${escapeHtml(cmp.reward)}</span>
                            </div>
                            <p class="tiny muted">${escapeHtml(cmp.note || '')} · do ${escapeHtml(formatDateShort(cmp.endsAt))}</p>
                          </div>
                          <button type="button" class="btn btn--soft btn--sm no-print" data-bump-cmp="${cmp.id}" aria-label="Dodaj 1 do kampanii ${escapeHtml(cmp.title)}">+1</button>
                        </div>
                        <div style="display:flex;align-items:center;gap:10px;margin-top:8px">
                          <div class="progress progress--sm ${done ? 'progress--success' : ''}" style="flex:1">
                            <span style="transform:scaleX(${clamp(pct / 100, 0, 1).toFixed(3)})"></span>
                          </div>
                          <span class="num tiny strong">${cmp.current} / ${cmp.target} ${escapeHtml(cmp.unit)} (${Math.round(pct)}%)</span>
                        </div>
                      </div>`;
                  }).join('')}
                </div>
              </section>` : ''}
          </div>

          <div class="stack" style="gap:18px">
            <!-- Rekomendacje: Kogo odwiedzić -->
            <section class="card">
              <div class="card__head">
                <div>
                  <h3 class="card__title">${icon('spark')} Priorytety wizyt</h3>
                  <p class="card__subtitle">Scoring: segment, czas od kontaktu, audyt, OOS</p>
                </div>
                <a href="#/trasa" class="btn btn--ghost btn--sm">Trasa</a>
              </div>
              <div class="card__body card__body--flush">
                ${recs.length ? `
                  <ul class="compact-list">
                    ${recs.map((r) => `
                      <li class="compact-row">
                        <span class="seg-badge seg-${escapeHtml(r.client.segment)}">${escapeHtml(r.client.segment)}</span>
                        <div style="min-width:0;flex:1">
                          <button type="button" class="strong small truncate" style="display:block;max-width:100%;background:none;border:0;padding:0;color:inherit;font:inherit;text-align:left" data-open-client="${r.client.id}">
                            ${escapeHtml(r.client.name)}
                          </button>
                          <div class="tiny muted truncate">${escapeHtml(r.client.city || '')} · ${escapeHtml(r.reason)}</div>
                        </div>
                        <button type="button" class="btn btn--soft btn--sm no-print" data-plan-client="${r.client.id}" title="Dodaj wizytę">${icon('plus')}</button>
                      </li>`).join('')}
                  </ul>` : '<div class="empty-state" style="padding:20px"><p class="small">Wszystkie kluczowe punkty są pod opieką.</p></div>'}
              </div>
            </section>

            <!-- Pilne zadania -->
            <section class="card">
              <div class="card__head">
                <div>
                  <h3 class="card__title">${icon('tasks')} Pilne zadania (${buckets.urgentCount})</h3>
                  <p class="card__subtitle">Po terminie i na dziś</p>
                </div>
                <button type="button" class="btn btn--ghost btn--sm no-print" data-act="new-task">${icon('plus')}</button>
              </div>
              <div class="card__body card__body--flush">
                ${urgentTasks.length ? `
                  <ul class="compact-list">
                    ${urgentTasks.map((t) => {
                      const c = t.clientId ? getClient(t.clientId) : null;
                      const over = t.dueDate < today;
                      return `
                        <li class="compact-row">
                          <button type="button" class="task-check" data-toggle-task="${t.id}" aria-label="Oznacz wykonane: ${escapeHtml(t.title)}">${icon('check')}</button>
                          <div style="min-width:0;flex:1">
                            <div class="small strong truncate">${escapeHtml(t.title)}</div>
                            <div class="tiny ${over ? 'text-danger strong' : 'muted'}">${over ? `Po terminie (${escapeHtml(formatDateShort(t.dueDate))})` : 'Dziś'}${c ? ` · ${escapeHtml(c.name)}` : ''}</div>
                          </div>
                        </li>`;
                    }).join('')}
                  </ul>` : '<div class="empty-state" style="padding:22px"><p class="small">Brak zaległych zadań — dobra robota!</p></div>'}
              </div>
            </section>

            <!-- Dzisiejszy plan w skrócie -->
            <section class="card">
              <div class="card__head">
                <div>
                  <h3 class="card__title">${icon('route')} Trasa dziś (${todayDone}/${todayTotal})</h3>
                </div>
                <a href="#/mapa" class="btn btn--ghost btn--sm">${icon('map', 'icon icon--sm')} Mapa</a>
              </div>
              <div class="card__body card__body--flush">
                ${todayVisits.length ? `
                  <ul class="compact-list">
                    ${todayVisits.map((v) => {
                      const c = getClient(v.clientId);
                      const isDone = v.status === 'done';
                      const isLive = v.status === 'in_progress';
                      return `
                        <li class="compact-row ${isDone ? 'is-muted' : ''}">
                          <span class="mono tiny strong" style="min-width:38px;color:${isLive ? 'var(--warning)' : 'var(--muted)'}">${escapeHtml(v.time)}</span>
                          <div style="min-width:0;flex:1">
                            <button type="button" class="small strong truncate" style="display:block;max-width:100%;background:none;border:0;padding:0;color:inherit;font:inherit;text-align:left;${isDone ? 'text-decoration:line-through' : ''}" data-open-client="${v.clientId}">
                              ${escapeHtml(c?.name || 'Punkt')}
                            </button>
                            <div class="tiny muted truncate">${escapeHtml(c?.city || '')}${v.auditScore != null ? ` · Audyt ${v.auditScore}%` : ''}</div>
                          </div>
                          <span class="badge badge--${isDone ? 'success' : isLive ? 'warning' : 'outline'}" style="min-height:19px;font-size:10px">
                            ${isDone ? 'OK' : isLive ? 'Live' : 'Plan'}
                          </span>
                        </li>`;
                    }).join('')}
                  </ul>` : '<div class="empty-state" style="padding:20px"><p class="small">Brak przystanków na dziś.</p></div>'}
              </div>
            </section>
          </div>
        </div>`}
    </div>`;

  root.onclick = (e) => {
    const openCli = e.target.closest('[data-open-client]');
    if (openCli) { openClientDetail(openCli.dataset.openClient); return; }
    const planCli = e.target.closest('[data-plan-client]');
    if (planCli) { openVisitForm(null, { clientId: planCli.dataset.planClient, date: today }); return; }
    const togTask = e.target.closest('[data-toggle-task]');
    if (togTask) { toggleTask(togTask.dataset.toggleTask); showToast('Zaktualizowano zadanie.'); return; }
    const bump = e.target.closest('[data-bump-cmp]');
    if (bump) { bumpCampaign(bump.dataset.bumpCmp, 1); showToast('Zapisano +1 w kampanii!'); return; }

    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const { act, id } = btn.dataset;
    if (act === 'switch-domain') openDomainSwitcherModal();
    else if (act === 'new-visit') openVisitForm(null, { date: today });
    else if (act === 'new-order') openOrderForm();
    else if (act === 'new-task') openTaskForm();
    else if (act === 'checkin') { checkInVisit(id); showToast('Rozpoczęto wizytę (check-in). Timer uruchomiony!'); }
    else if (act === 'finish-visit') openVisitReport(id);
  };
}
