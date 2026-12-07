/* ==========================================================================
   www34 — Widok: Audyt POSM, Perfect Store, Bagażnik & Konkurencja (#/audyt)
   ========================================================================== */

import {
  THREAT_LEVELS, addPosmItem, adjustPosmStock, deleteAudit, deleteCompetitor,
  getActiveDomain, getAuditStats, getClient, getState,
  loadSuggestedOrderToCart, saveAudit,
} from '../store.js';
import { donutChart, scoreGauge } from '../charts.js';
import {
  clamp, compressImageFile, escapeHtml, formatDateShort, formatPct, icon,
  scoreTone, todayISO,
} from '../utils.js';
import { clientOptionsHTML, openClientDetail, openCompetitorForm } from '../forms.js';
import { confirmDialog, showToast } from '../modals.js';

const ui = {
  tab: 'new', // new | history | trunk | competitors
  clientId: '',
  visitId: '',
  checks: {},
  skuStatus: {}, // productId -> 'ok' | 'low' | 'oos'
  posmIssued: {},
  simActivations: '',
  competitorBrand: '',
  competitorNote: '',
  competitorThreat: 'med',
  photoDataUrl: '',
  photoCaption: '',
  notes: '',
  compFilter: 'all',
};

function calcDraftScore() {
  const dom = getActiveDomain();
  const maxW = dom.checklist.reduce((s, i) => s + i.weight, 0) || 100;
  const gotW = dom.checklist.reduce((s, i) => s + (ui.checks[i.id] ? i.weight : 0), 0);
  return Math.round((gotW / maxW) * 100);
}

function resetDraft(clientId = '', visitId = '') {
  ui.clientId = clientId || getState().clients[0]?.id || '';
  ui.visitId = visitId || '';
  ui.checks = {};
  ui.skuStatus = {};
  ui.posmIssued = {};
  ui.simActivations = '';
  ui.competitorBrand = '';
  ui.competitorNote = '';
  ui.competitorThreat = 'med';
  ui.photoDataUrl = '';
  ui.photoCaption = '';
  ui.notes = '';
}

function renderNewAudit(root) {
  const dom = getActiveDomain();
  const state = getState();
  if (!ui.clientId && state.clients.length) ui.clientId = state.clients[0].id;
  const score = calcDraftScore();
  const scoreClass = scoreTone(score);
  const trackProducts = state.products.filter((p) => !p.isPosm).slice(0, 10);
  const oosCount = Object.values(ui.skuStatus).filter((v) => v === 'oos').length;
  const lowCount = Object.values(ui.skuStatus).filter((v) => v === 'low').length;

  if (!state.clients.length) {
    return `
      <div class="card empty-state" style="padding:48px 20px">
        <div class="empty-state__icon">${icon('audit')}</div>
        <strong>Dodaj najpierw ${escapeHtml(dom.terminology.clientSingular)}</strong>
        <p>Aby wykonać audyt Perfect Store, potrzebujesz co najmniej jednego punktu w bazie.</p>
        <a href="#/klienci" class="btn btn--primary btn--sm">${icon('clients')} Przejdź do bazy</a>
      </div>`;
  }

  return `
    <div class="audit-layout">
      <div class="stack" style="gap:16px">
        <section class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">${icon('audit')} Checklista standardów (${escapeHtml(dom.shortName)})</h2>
              <p class="card__subtitle">Zaznacz spełnione standardy — wynik Perfect Store przelicza się na żywo</p>
            </div>
            <div class="btn-row" style="gap:6px">
              <button type="button" class="btn btn--ghost btn--sm" data-act="check-all">Zaznacz wszystko</button>
              <button type="button" class="btn btn--ghost btn--sm" data-act="uncheck-all">Wyczyść</button>
            </div>
          </div>
          <div class="card__body stack" style="gap:14px">
            <div class="form-grid">
              <div class="field span-2">
                <label for="aud-client">Wybierz ${escapeHtml(dom.terminology.clientSingular)} <span class="req">*</span></label>
                <select class="select" id="aud-client" data-aud-field="clientId">
                  ${clientOptionsHTML(ui.clientId)}
                </select>
              </div>
            </div>

            <div class="checklist">
              ${dom.checklist.map((item) => {
                const checked = Boolean(ui.checks[item.id]);
                return `
                  <label class="check-row ${checked ? 'is-checked' : ''}">
                    <input type="checkbox" data-check-id="${escapeHtml(item.id)}" ${checked ? 'checked' : ''}>
                    <span class="check-row__body">
                      <span class="badge" style="min-height:18px;font-size:9.5px">${escapeHtml(item.cat)}</span>
                      <strong>${escapeHtml(item.label)}</strong>
                    </span>
                    <span class="check-row__weight num">+${item.weight}%</span>
                  </label>`;
              }).join('')}
            </div>
          </div>
        </section>

        ${trackProducts.length ? `
          <section class="card">
            <div class="card__head">
              <div>
                <h2 class="card__title">${icon('catalog')} Dostępność SKU / braki na półce (OOS)</h2>
                <p class="card__subtitle">Oznaczone braki trafią jednym kliknięciem do sugerowanego zamówienia</p>
              </div>
              <div class="btn-row" style="gap:6px">
                ${oosCount ? `<span class="badge badge--danger">${oosCount} brak (OOS)</span>` : ''}
                ${lowCount ? `<span class="badge badge--warning">${lowCount} niski stan</span>` : ''}
              </div>
            </div>
            <div class="card__body card__body--flush">
              <div class="oos-list">
                ${trackProducts.map((p) => {
                  const st = ui.skuStatus[p.id] || 'ok';
                  return `
                    <div class="oos-row">
                      <div style="min-width:0;flex:1">
                        <div class="strong small truncate">${escapeHtml(p.name)}</div>
                        <div class="tiny muted mono">${escapeHtml(p.sku)} ${p.isTop ? '· TOP' : ''} · suger. ${p.suggestedQty} ${escapeHtml(p.unit)}</div>
                      </div>
                      <div class="segmented" role="group" aria-label="Stan ${escapeHtml(p.name)}">
                        <button type="button" data-sku-id="${p.id}" data-sku-st="ok" aria-selected="${st === 'ok'}">OK</button>
                        <button type="button" data-sku-id="${p.id}" data-sku-st="low" aria-selected="${st === 'low'}">Niski</button>
                        <button type="button" data-sku-id="${p.id}" data-sku-st="oos" aria-selected="${st === 'oos'}">Brak</button>
                      </div>
                    </div>`;
                }).join('')}
              </div>
            </div>
          </section>` : ''}

        <div class="grid-2" style="align-items:start">
          <section class="card">
            <div class="card__head">
              <div>
                <h2 class="card__title">${icon('box')} Wydane z: ${escapeHtml(dom.terminology.trunkLabel)}</h2>
                <p class="card__subtitle">Automatycznie odejmie stan w bagażniku</p>
              </div>
            </div>
            <div class="card__body stack" style="gap:10px">
              ${state.posmStock.length ? state.posmStock.map((m) => {
                const issued = Number(ui.posmIssued[m.id]) || 0;
                return `
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
                    <div style="min-width:0">
                      <div class="small strong truncate">${escapeHtml(m.name)}</div>
                      <div class="tiny muted">W aucie: <strong class="${m.qty <= m.minQty ? 'text-warning' : ''}">${m.qty} ${escapeHtml(m.unit)}</strong></div>
                    </div>
                    <div class="qty-stepper">
                      <button type="button" data-posm-dec="${m.id}" aria-label="Mniej">−</button>
                      <span class="num strong">${issued}</span>
                      <button type="button" data-posm-inc="${m.id}" ${issued >= m.qty ? 'disabled' : ''} aria-label="Więcej">+</button>
                    </div>
                  </div>`;
              }).join('') : '<p class="small muted">Brak pozycji w magazynie mobilnym.</p>'}
            </div>
          </section>

          <section class="card">
            <div class="card__head">
              <div>
                <h2 class="card__title">${icon('camera')} Zdjęcie i notatka z punktu</h2>
                <p class="card__subtitle">Lokalny zapis skompresowanego JPEG (offline)</p>
              </div>
            </div>
            <div class="card__body stack" style="gap:11px">
              <div class="field">
                <label for="aud-sim">${escapeHtml(dom.unitMetric.label)} (od ostatniej wizyty)</label>
                <input type="number" class="input num" id="aud-sim" data-aud-field="simActivations" min="0" step="1" value="${escapeHtml(ui.simActivations)}" placeholder="Np. 18 ${escapeHtml(dom.unitMetric.unit)}">
              </div>
              <div class="field">
                <label for="aud-photo">Zdjęcie ekspozycji / półki</label>
                <input type="file" class="input" id="aud-photo" accept="image/*" capture="environment" style="padding:7px">
              </div>
              ${ui.photoDataUrl ? `
                <div class="audit-photo-preview">
                  <img src="${ui.photoDataUrl}" alt="Podgląd zdjęcia z audytu">
                  <button type="button" class="btn btn--danger btn--sm" data-act="clear-photo">${icon('trash')} Usuń zdjęcie</button>
                </div>` : ''}
              <div class="field">
                <label for="aud-notes">Wnioski / ustalenia z audytu</label>
                <textarea class="textarea" id="aud-notes" data-aud-field="notes" style="min-height:68px" placeholder="Np. Przesunięto stojak bliżej kasy, kasjerka przeszkolona…">${escapeHtml(ui.notes)}</textarea>
              </div>
            </div>
          </section>
        </div>

        <section class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">${icon('eye')} Szybki wpis: konkurencja w punkcie (opcjonalnie)</h2>
              <p class="card__subtitle">Zapisze się jednocześnie w rejestrze monitoringu konkurencji</p>
            </div>
          </div>
          <div class="card__body form-grid">
            <div class="field">
              <label for="aud-comp-brand">Marka konkurencji</label>
              <select class="select" id="aud-comp-brand" data-aud-field="competitorBrand">
                <option value="">— Brak obserwacji —</option>
                ${dom.competitorBrands.map((b) => `<option value="${escapeHtml(b)}" ${ui.competitorBrand === b ? 'selected' : ''}>${escapeHtml(b)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="aud-comp-threat">Poziom zagrożenia</label>
              <select class="select" id="aud-comp-threat" data-aud-field="competitorThreat">
                ${Object.entries(THREAT_LEVELS).map(([k, v]) => `<option value="${k}" ${ui.competitorThreat === k ? 'selected' : ''}>${v.label}</option>`).join('')}
              </select>
            </div>
            <div class="field span-2">
              <label for="aud-comp-note">Co zaobserwowano? (ekspozycja, cena, promocja)</label>
              <input class="input" id="aud-comp-note" data-aud-field="competitorNote" maxlength="200" value="${escapeHtml(ui.competitorNote)}" placeholder="Np. Nowy stand przy kasie głównej, promocja startera −10%">
            </div>
          </div>
        </section>
      </div>

      <aside class="card audit-sidebar">
        <div class="card__head">
          <h2 class="card__title">${icon('award')} Wynik na żywo</h2>
        </div>
        <div class="card__body stack" style="gap:14px;align-items:center;text-align:center">
          <div id="audit-gauge-box">
            ${scoreGauge(score, { label: score >= 85 ? 'PERFECT STORE' : score >= 65 ? 'DO POPRAWY' : 'KRYTYCZNY', size: 184 })}
          </div>
          <span class="badge badge--${scoreClass}" id="audit-status-badge">
            ${score >= 85 ? 'Standard wzorowy (≥85%)' : score >= 65 ? 'Wymaga korekty (65–84%)' : 'Poniżej standardu (<65%)'}
          </span>
          <div class="detail-kv" style="width:100%;text-align:left">
            <div class="detail-kv__item"><small>Spełnione pkt</small><strong class="num">${dom.checklist.filter((i) => ui.checks[i.id]).length} / ${dom.checklist.length}</strong></div>
            <div class="detail-kv__item"><small>Braki OOS / niskie</small><strong class="num ${oosCount ? 'text-danger' : ''}">${oosCount} / ${lowCount}</strong></div>
          </div>

          <div class="stack" style="gap:8px;width:100%">
            <button type="button" class="btn btn--primary" data-act="save-audit">${icon('check')} Zapisz audyt</button>
            ${(oosCount + lowCount) > 0 ? `
              <button type="button" class="btn btn--success" data-act="save-and-order">
                ${icon('cart')} Zapisz + zamów braki (${oosCount + lowCount})
              </button>` : ''}
          </div>
          <p class="tiny muted">Zapis aktualizuje datę ostatniego kontaktu punktu, stan bagażnika i KPI w raportach.</p>
        </div>
      </aside>
    </div>`;
}

function renderHistory() {
  const { audits, products } = getState();
  const prodMap = new Map(products.map((p) => [p.id, p]));
  const stats = getAuditStats();

  if (!audits.length) {
    return `
      <div class="card empty-state" style="padding:44px 20px">
        <div class="empty-state__icon">${icon('audit')}</div>
        <strong>Brak zapisanych audytów</strong>
        <p>Przeprowadź pierwszy audyt ekspozycji w zakładce „Nowy audyt”.</p>
        <button type="button" class="btn btn--primary btn--sm" data-tab="new">${icon('plus')} Nowy audyt</button>
      </div>`;
  }

  return `
    <div class="stack" style="gap:14px">
      <div class="grid-kpi" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">
        <div class="card kpi"><div class="kpi__label">Średni wynik</div><div class="kpi__value">${formatPct(stats.avgScore || 0, 0)}</div></div>
        <div class="card kpi"><div class="kpi__label">Perfect Store (≥85%)</div><div class="kpi__value text-success">${stats.perfectCount} / ${stats.count}</div></div>
        <div class="card kpi"><div class="kpi__label">Wykryte braki OOS</div><div class="kpi__value ${stats.oosTotal ? 'text-danger' : ''}">${stats.oosTotal}</div></div>
        <div class="card kpi"><div class="kpi__label">Wydane POSM</div><div class="kpi__value">${stats.posmIssuedCount} szt.</div></div>
      </div>

      <div class="stack" style="gap:10px">
        ${audits.map((a) => {
          const c = getClient(a.clientId);
          const tone = scoreTone(a.score);
          const missingIds = [...(a.oosIds || []), ...(a.lowStockIds || [])];
          return `
            <article class="card" style="padding:16px">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
                <div style="min-width:0;flex:1">
                  <div class="btn-row" style="gap:6px;margin-bottom:4px">
                    <span class="badge badge--${tone}">Wynik ${a.score}%</span>
                    <span class="small muted">${escapeHtml(formatDateShort(a.date))}</span>
                    ${a.simActivations ? `<span class="badge badge--accent">${a.simActivations} ${escapeHtml(getActiveDomain().unitMetric.unit)}</span>` : ''}
                    ${a.oosIds?.length ? `<span class="badge badge--danger">${a.oosIds.length} OOS</span>` : '<span class="badge badge--success">Pełny listing</span>'}
                  </div>
                  <h3 style="font-size:15px;font-weight:700">
                    <button type="button" style="background:none;border:0;padding:0;color:inherit;font:inherit;text-align:left" data-open-client="${a.clientId}">${escapeHtml(c?.name || 'Punkt usunięty')}</button>
                    <span class="small muted" style="font-weight:500">${c?.city ? ` · ${escapeHtml(c.city)}` : ''}</span>
                  </h3>
                  ${a.notes ? `<p class="small" style="margin-top:6px;color:var(--text-2)">${escapeHtml(a.notes)}</p>` : ''}
                  ${missingIds.length ? `
                    <p class="tiny muted" style="margin-top:6px">
                      <strong>Braki / niskie stany:</strong> ${missingIds.map((pid) => escapeHtml(prodMap.get(pid)?.sku || pid)).join(', ')}
                    </p>` : ''}
                  ${a.competitorBrand ? `<p class="tiny muted" style="margin-top:4px">${icon('eye', 'icon icon--sm')} <strong>${escapeHtml(a.competitorBrand)}:</strong> ${escapeHtml(a.competitorNote || '')}</p>` : ''}
                </div>
                ${a.photoDataUrl ? `<img src="${a.photoDataUrl}" alt="Zdjęcie z audytu" class="audit-thumb">` : ''}
              </div>
              <div class="btn-row no-print" style="margin-top:12px;justify-content:flex-end">
                ${missingIds.length ? `<button type="button" class="btn btn--soft btn--sm" data-suggest-client="${a.clientId}" data-suggest-ids="${escapeHtml(missingIds.join(','))}">${icon('cart')} Zamów braki (${missingIds.length})</button>` : ''}
                <button type="button" class="btn btn--ghost btn--sm" data-del-audit="${a.id}">${icon('trash')} Usuń</button>
              </div>
            </article>`;
        }).join('')}
      </div>
    </div>`;
}

function renderTrunk() {
  const dom = getActiveDomain();
  const { posmStock } = getState();
  return `
    <div class="stack" style="gap:16px">
      <section class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">${icon('box')} ${escapeHtml(dom.terminology.trunkLabel)} — stan w aucie</h2>
            <p class="card__subtitle">Śledź materiały promocyjne, stojaki, ulotki i próbki na pokładzie</p>
          </div>
        </div>
        <div class="card__body stack" style="gap:12px">
          ${posmStock.length ? posmStock.map((m) => {
            const low = m.qty <= m.minQty;
            const barPct = clamp((m.qty / Math.max(m.minQty * 3, m.qty, 1)) * 100, 4, 100);
            return `
              <div class="trunk-row">
                <div style="flex:1;min-width:180px">
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                    <strong style="font-size:13.5px">${escapeHtml(m.name)}</strong>
                    ${low ? '<span class="badge badge--warning">Niski stan — uzupełnij!</span>' : ''}
                  </div>
                  <div class="progress progress--sm" style="margin:7px 0 4px">
                    <span style="transform:scaleX(${(barPct / 100).toFixed(3)});background:${low ? 'var(--warning)' : 'var(--accent)'}"></span>
                  </div>
                  <div class="tiny muted">Minimum: ${m.minQty} ${escapeHtml(m.unit)} · Wydano łącznie w punktach: <strong>${m.issuedTotal || 0}</strong></div>
                </div>
                <div class="btn-row" style="gap:6px">
                  <button type="button" class="btn btn--secondary btn--sm" data-posm-adj="${m.id}" data-delta="-1">−1</button>
                  <strong class="num" style="min-width:58px;text-align:center;font-size:15px">${m.qty} <small class="tiny muted">${escapeHtml(m.unit)}</small></strong>
                  <button type="button" class="btn btn--secondary btn--sm" data-posm-adj="${m.id}" data-delta="1">+1</button>
                  <button type="button" class="btn btn--soft btn--sm" data-posm-adj="${m.id}" data-delta="10">+10 z magazynu</button>
                </div>
              </div>`;
          }).join('') : '<p class="small muted">Brak materiałów w ewidencji — dodaj pierwszy poniżej.</p>'}
        </div>
      </section>

      <section class="card">
        <div class="card__head">
          <h3 class="card__title">${icon('plus')} Dodaj nowy materiał do bagażnika</h3>
        </div>
        <div class="card__body">
          <form id="posm-add-form" class="form-grid" novalidate>
            <div class="field span-2">
              <label for="pf-name">Nazwa materiału / próbki <span class="req">*</span></label>
              <input class="input" id="pf-name" name="name" required maxlength="100" placeholder="Np. Nowy stojak ledowy lub ulotki promocyjne">
            </div>
            <div class="field">
              <label for="pf-qty">Ilość początkowa</label>
              <input type="number" class="input num" id="pf-qty" name="qty" min="0" value="15">
            </div>
            <div class="field">
              <label for="pf-min">Próg alarmowy (min.)</label>
              <input type="number" class="input num" id="pf-min" name="minQty" min="0" value="5">
            </div>
            <div class="span-2" style="display:flex;justify-content:flex-end">
              <button type="submit" class="btn btn--primary btn--sm">${icon('plus')} Dodaj pozycję</button>
            </div>
          </form>
        </div>
      </section>
    </div>`;
}

function renderCompetitors() {
  const dom = getActiveDomain();
  const { competitors } = getState();
  const filtered = ui.compFilter === 'all' ? competitors : competitors.filter((c) => c.brand === ui.compFilter);
  const colors = ['#f97316', '#8b5cf6', '#ec4899', '#0ea5e9', '#64748b'];
  const segments = dom.competitorBrands.map((b, i) => ({
    label: b,
    value: competitors.filter((c) => c.brand === b).length,
    color: colors[i % colors.length],
  }));

  return `
    <div class="stack" style="gap:16px">
      <div class="view-toolbar no-print">
        <div class="view-toolbar__group">
          <button type="button" class="chip" data-cfilter="all" aria-pressed="${ui.compFilter === 'all'}">Wszystkie (${competitors.length})</button>
          ${dom.competitorBrands.map((b) => `<button type="button" class="chip" data-cfilter="${escapeHtml(b)}" aria-pressed="${ui.compFilter === b}">${escapeHtml(b)}</button>`).join('')}
        </div>
        <button type="button" class="btn btn--primary btn--sm" data-act="new-comp">${icon('plus')} Nowa obserwacja</button>
      </div>

      <div class="grid-reports">
        <section class="stack" style="gap:10px">
          ${filtered.length ? filtered.map((co) => {
            const c = co.clientId ? getClient(co.clientId) : null;
            const thr = THREAT_LEVELS[co.threat] || THREAT_LEVELS.med;
            return `
              <article class="card" style="padding:14px">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
                  <div style="min-width:0">
                    <div class="btn-row" style="gap:6px;margin-bottom:4px">
                      <span class="badge badge--accent">${escapeHtml(co.brand)}</span>
                      <span class="badge badge--${thr.tone}">Zagrożenie: ${thr.label}</span>
                      <span class="tiny muted">${escapeHtml(formatDateShort(co.date))}</span>
                    </div>
                    <p class="strong" style="font-size:13.5px">${escapeHtml(co.activity)}</p>
                    ${co.priceInfo ? `<p class="small text-accent" style="margin-top:3px">Cena/warunki: <strong>${escapeHtml(co.priceInfo)}</strong></p>` : ''}
                    ${c ? `<p class="tiny muted" style="margin-top:3px">${icon('pin', 'icon icon--sm')} <button type="button" style="background:none;border:0;padding:0;color:inherit;text-decoration:underline;font:inherit" data-open-client="${c.id}">${escapeHtml(c.name)}</button> (${escapeHtml(c.city || '')})</p>` : ''}
                    ${co.notes ? `<p class="small muted" style="margin-top:5px">${escapeHtml(co.notes)}</p>` : ''}
                  </div>
                  <button type="button" class="icon-btn" style="width:28px;height:28px" data-del-comp="${co.id}" aria-label="Usuń wpis">${icon('trash', 'icon icon--sm')}</button>
                </div>
              </article>`;
          }).join('') : '<div class="card empty-state" style="padding:36px"><p>Brak wpisów konkurencji dla wybranego filtra.</p></div>'}
        </section>

        <section class="card" style="align-self:start">
          <div class="card__head">
            <h3 class="card__title">${icon('eye')} Aktywność marek w terenie</h3>
          </div>
          <div class="card__body">
            ${donutChart(segments, { centerValue: String(competitors.length), centerLabel: 'zgłoszeń' })}
          </div>
        </section>
      </div>
    </div>`;
}

export function renderAudit(root, params = {}) {
  const dom = getActiveDomain();
  const state = getState();
  if (params.tab && ['new', 'history', 'trunk', 'competitors'].includes(params.tab)) ui.tab = params.tab;
  if (params.clientId) {
    resetDraft(params.clientId, params.visitId || '');
    ui.tab = 'new';
  } else if (ui.clientId && !getClient(ui.clientId)) {
    resetDraft();
  }

  const lowPosm = state.posmStock.filter((p) => p.qty <= p.minQty).length;

  root.innerHTML = `
    <div class="view-enter view-stack">
      <div class="view-toolbar no-print">
        <div class="segmented" role="tablist" aria-label="Sekcje modułu audytu">
          <button type="button" role="tab" data-tab="new" aria-selected="${ui.tab === 'new'}">Nowy audyt</button>
          <button type="button" role="tab" data-tab="history" aria-selected="${ui.tab === 'history'}">Historia <span class="count">${state.audits.length}</span></button>
          <button type="button" role="tab" data-tab="trunk" aria-selected="${ui.tab === 'trunk'}">${escapeHtml(dom.terminology.trunkLabel)}${lowPosm ? ` <span class="badge badge--warning" style="min-height:16px;padding:0 5px;font-size:9.5px">${lowPosm}</span>` : ''}</button>
          <button type="button" role="tab" data-tab="competitors" aria-selected="${ui.tab === 'competitors'}">Konkurencja <span class="count">${state.competitors.length}</span></button>
        </div>
      </div>
      <div id="audit-body">
        ${ui.tab === 'new' ? renderNewAudit(root)
          : ui.tab === 'history' ? renderHistory()
          : ui.tab === 'trunk' ? renderTrunk()
          : renderCompetitors()}
      </div>
    </div>`;

  const photoInput = root.querySelector('#aud-photo');
  if (photoInput) {
    photoInput.addEventListener('change', async () => {
      const file = photoInput.files?.[0];
      if (!file) return;
      try {
        ui.photoDataUrl = await compressImageFile(file, 680, 0.6);
        showToast('Dodano skompresowane zdjęcie do audytu.');
        renderAudit(root);
      } catch (err) {
        showToast(err.message || 'Nie udało się wczytać zdjęcia.', 'error');
      }
    });
  }

  const posmForm = root.querySelector('#posm-add-form');
  if (posmForm) {
    posmForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = posmForm.elements.name.value.trim();
      if (!name) {
        showToast('Podaj nazwę materiału POSM.', 'error');
        return;
      }
      addPosmItem(name, Number(posmForm.elements.qty.value), Number(posmForm.elements.minQty.value));
      showToast(`Dodano „${name}” do bagażnika.`);
    });
  }

  root.onchange = (e) => {
    const chk = e.target.closest('[data-check-id]');
    if (chk) {
      ui.checks[chk.dataset.checkId] = chk.checked;
      renderAudit(root);
      return;
    }
    const fld = e.target.closest('[data-aud-field]');
    if (fld) {
      ui[fld.dataset.audField] = fld.value;
    }
  };

  root.onclick = async (e) => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      ui.tab = tabBtn.dataset.tab;
      renderAudit(root);
      return;
    }
    const skuBtn = e.target.closest('[data-sku-id]');
    if (skuBtn) {
      ui.skuStatus[skuBtn.dataset.skuId] = skuBtn.dataset.skuSt;
      renderAudit(root);
      return;
    }
    const incBtn = e.target.closest('[data-posm-inc]');
    if (incBtn) {
      const id = incBtn.dataset.posmInc;
      const stock = getState().posmStock.find((x) => x.id === id);
      const cur = Number(ui.posmIssued[id]) || 0;
      if (stock && cur < stock.qty) ui.posmIssued[id] = cur + 1;
      renderAudit(root);
      return;
    }
    const decBtn = e.target.closest('[data-posm-dec]');
    if (decBtn) {
      const id = decBtn.dataset.posmDec;
      ui.posmIssued[id] = Math.max(0, (Number(ui.posmIssued[id]) || 0) - 1);
      renderAudit(root);
      return;
    }
    const adjBtn = e.target.closest('[data-posm-adj]');
    if (adjBtn) {
      adjustPosmStock(adjBtn.dataset.posmAdj, Number(adjBtn.dataset.delta));
      showToast('Zaktualizowano stan w bagażniku.');
      return;
    }
    const cf = e.target.closest('[data-cfilter]');
    if (cf) {
      ui.compFilter = cf.dataset.cfilter;
      renderAudit(root);
      return;
    }
    const openCli = e.target.closest('[data-open-client]');
    if (openCli) {
      openClientDetail(openCli.dataset.openClient);
      return;
    }
    const sug = e.target.closest('[data-suggest-ids]');
    if (sug) {
      const ids = sug.dataset.suggestIds.split(',').filter(Boolean);
      loadSuggestedOrderToCart(sug.dataset.suggestClient, ids);
      showToast(`Załadowano ${ids.length} brakujące pozycje do koszyka!`);
      location.hash = '#/katalog';
      return;
    }
    const delAud = e.target.closest('[data-del-audit]');
    if (delAud) {
      const ok = await confirmDialog({
        title: 'Usunąć audyt?',
        message: 'Wpis zniknie z historii audytów Perfect Store.',
        confirmLabel: 'Usuń',
        danger: true,
      });
      if (ok) {
        deleteAudit(delAud.dataset.delAudit);
        showToast('Usunięto audyt.');
      }
      return;
    }
    const delComp = e.target.closest('[data-del-comp]');
    if (delComp) {
      deleteCompetitor(delComp.dataset.delComp);
      showToast('Usunięto obserwację konkurencji.');
      return;
    }
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (!act) return;

    if (act === 'check-all') {
      dom.checklist.forEach((i) => { ui.checks[i.id] = true; });
      renderAudit(root);
    } else if (act === 'uncheck-all') {
      ui.checks = {};
      renderAudit(root);
    } else if (act === 'clear-photo') {
      ui.photoDataUrl = '';
      renderAudit(root);
    } else if (act === 'new-comp') {
      openCompetitorForm();
    } else if (act === 'save-audit' || act === 'save-and-order') {
      if (!ui.clientId) {
        showToast('Wybierz punkt sprzedaży.', 'error');
        return;
      }
      // Pobierz świeże wartości tekstowe
      const noteEl = root.querySelector('#aud-notes');
      const simEl = root.querySelector('#aud-sim');
      const cnEl = root.querySelector('#aud-comp-note');
      if (noteEl) ui.notes = noteEl.value.trim();
      if (simEl) ui.simActivations = simEl.value;
      if (cnEl) ui.competitorNote = cnEl.value.trim();

      const oosIds = Object.entries(ui.skuStatus).filter(([, s]) => s === 'oos').map(([k]) => k);
      const lowStockIds = Object.entries(ui.skuStatus).filter(([, s]) => s === 'low').map(([k]) => k);
      const savedClient = ui.clientId;
      const saved = saveAudit({
        clientId: savedClient,
        visitId: ui.visitId || null,
        date: todayISO(),
        checks: { ...ui.checks },
        oosIds,
        lowStockIds,
        posmIssued: { ...ui.posmIssued },
        simActivations: Number(ui.simActivations) || 0,
        competitorBrand: ui.competitorBrand,
        competitorNote: ui.competitorNote,
        competitorThreat: ui.competitorThreat,
        photoDataUrl: ui.photoDataUrl,
        notes: ui.notes,
      });
      resetDraft();
      if (act === 'save-and-order') {
        const missing = [...oosIds, ...lowStockIds];
        loadSuggestedOrderToCart(savedClient, missing);
        showToast(`Audyt zapisany (${saved.score}%) — otwieram sugerowane zamówienie!`);
        location.hash = '#/katalog';
      } else {
        ui.tab = 'history';
        showToast(`Zapisano audyt Perfect Store — wynik ${saved.score}%!`);
        renderAudit(root);
      }
    }
  };
}

export function refreshAudit(root) {
  if (ui.tab !== 'new') renderAudit(root);
}
