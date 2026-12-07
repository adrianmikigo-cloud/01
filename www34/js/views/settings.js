/* ==========================================================================
   www34 — Widok: Ustawienia, Dziedziny, Wygląd (3 motywy / 6 akcentów / 3 gęstości)
   ========================================================================== */

import {
  DOMAIN_LIST, clearAllData, exportJSON, getActiveDomain, getDomainOverview,
  getState, importJSON, resetDemo, switchDomain, updateSettings,
} from '../store.js';
import {
  MILEAGE_RATES_2026, downloadFile, escapeHtml, formatDec, icon, todayISO,
} from '../utils.js';
import { bindLiveValidation, confirmDialog, showToast, validateForm } from '../modals.js';

const THEMES = [
  { id: 'light', label: 'Jasny', desc: 'Czysty pulpit biurowy i tablet' },
  { id: 'dark', label: 'Ciemny', desc: 'Komfort w aucie wieczorem' },
  { id: 'sun', label: 'W słońcu (AA+)', desc: 'Maksymalny kontrast w terenie' },
];

const ACCENTS = [
  { id: 'plus', label: 'Plus Zielony', hex: '#007a3b' },
  { id: 'cobalt', label: 'Kobalt', hex: '#1d4ed8' },
  { id: 'emerald', label: 'Szmaragd', hex: '#047857' },
  { id: 'copper', label: 'Miedź', hex: '#c2410c' },
  { id: 'violet', label: 'Fiolet', hex: '#6d28d9' },
  { id: 'crimson', label: 'Karmazyn', hex: '#be123c' },
];

const DENSITIES = [
  { id: 'modern', label: 'Nowoczesny', desc: 'Zbalansowany odstęp i karty' },
  { id: 'compact', label: 'Kompaktowy', desc: 'Więcej wierszy w tabelach' },
  { id: 'field', label: 'Terenowy (kciuk)', desc: 'Duże przyciski ≥48 px do auta' },
];

export function renderSettings(root) {
  const state = getState();
  const s = state.settings;
  const dom = getActiveDomain();

  root.innerHTML = `
    <div class="view-enter view-stack" style="max-width:960px">
      <!-- Wybór dziedziny -->
      <section class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">${icon('layers')} Dziedzina sprzedaży (6 profili branżowych)</h2>
            <p class="card__subtitle">Każda branża ma osobną bazę w localStorage, własny katalog SKU, checklistę audytu i KPI</p>
          </div>
        </div>
        <div class="card__body">
          <div class="domain-grid">
            ${DOMAIN_LIST.map((d) => {
              const active = d.id === dom.id;
              const ov = getDomainOverview(d.id);
              const acc = ACCENTS.find((a) => a.id === d.defaultAccent)?.hex || '#007a3b';
              return `
                <button type="button" class="domain-card ${active ? 'is-active' : ''}" data-set-domain="${escapeHtml(d.id)}" style="--d-accent:${acc}">
                  <div class="domain-card__top">
                    <span class="domain-card__icon">${icon(d.icon)}</span>
                    ${active ? '<span class="badge badge--accent" style="min-height:19px;font-size:9.5px">Aktywna</span>' : ''}
                  </div>
                  <strong class="domain-card__name">${escapeHtml(d.shortName)}</strong>
                  <p class="domain-card__tag">${escapeHtml(d.tagline)}</p>
                  <div class="domain-card__meta">
                    <span>${ov.initialized ? `${ov.clients} pkt · ${ov.orders} zam.` : 'Gotowe DEMO'}</span>
                  </div>
                </button>`;
            }).join('')}
          </div>
        </div>
      </section>

      <!-- Wygląd i ergonomia -->
      <section class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">${icon('sliders')} Wygląd, kolor akcentu i ergonomia w terenie</h2>
            <p class="card__subtitle">Wszystkie kombinacje spełniają kontrast WCAG AA (≥ 4,5:1)</p>
          </div>
        </div>
        <div class="card__body stack" style="gap:18px">
          <div>
            <div class="small strong" style="margin-bottom:8px">Motyw ekranu</div>
            <div class="choice-row">
              ${THEMES.map((t) => `
                <button type="button" class="choice-card" data-theme-pick="${t.id}" aria-pressed="${s.theme === t.id}">
                  <strong>${t.label}</strong>
                  <small class="tiny muted">${t.desc}</small>
                </button>`).join('')}
            </div>
          </div>

          <div>
            <div class="small strong" style="margin-bottom:8px">Kolor akcentu</div>
            <div class="btn-row" style="gap:8px">
              ${ACCENTS.map((a) => `
                <button type="button" class="swatch-pill" data-accent-pick="${a.id}" aria-pressed="${s.accent === a.id}">
                  <span class="swatch-dot" style="background:${a.hex}"></span>
                  <span>${a.label}</span>
                </button>`).join('')}
            </div>
          </div>

          <div>
            <div class="small strong" style="margin-bottom:8px">Gęstość interfejsu</div>
            <div class="choice-row">
              ${DENSITIES.map((d) => `
                <button type="button" class="choice-card" data-density-pick="${d.id}" aria-pressed="${(s.density || 'modern') === d.id}">
                  <strong>${d.label}</strong>
                  <small class="tiny muted">${d.desc}</small>
                </button>`).join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- Profil i cele -->
      <section class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">${icon('target')} Profil, cele i stawki · ${escapeHtml(dom.shortName)}</h2>
            <p class="card__subtitle">Używane w KPI, kalkulatorze prowizji, na ofertach PDF i w kilometrówce 2026</p>
          </div>
        </div>
        <div class="card__body">
          <form id="settings-form" class="form-grid" novalidate>
            <div class="field">
              <label for="st-name">Imię i nazwisko handlowca <span class="req">*</span></label>
              <input class="input" id="st-name" name="repName" required maxlength="80" value="${escapeHtml(s.repName)}">
            </div>
            <div class="field">
              <label for="st-company">Nazwa firmy / sieci (na ofertach PDF)</label>
              <input class="input" id="st-company" name="company" maxlength="100" value="${escapeHtml(s.company)}">
            </div>
            <div class="field">
              <label for="st-terr">Obsługiwany region</label>
              <input class="input" id="st-terr" name="territory" maxlength="100" value="${escapeHtml(s.territory)}">
            </div>
            <div class="field">
              <label for="st-city">Miasto startowe trasy</label>
              <input class="input" id="st-city" name="routeStartCity" maxlength="60" value="${escapeHtml(s.routeStartCity || '')}">
            </div>
            <div class="field">
              <label for="st-target">Cel miesięczny netto (PLN) <span class="req">*</span></label>
              <input class="input num" type="number" id="st-target" name="monthlyTarget" required min="1" step="100" value="${Number(s.monthlyTarget) || 0}">
            </div>
            <div class="field">
              <label for="st-comm">Prowizja od sprzedaży (%)</label>
              <input class="input num" type="number" id="st-comm" name="commissionRate" min="0" max="50" step="0.1" value="${Number(s.commissionRate) || 0}">
            </div>
            <div class="field">
              <label for="st-utarget">Cel sztukowy: ${escapeHtml(dom.unitMetric.shortLabel)} (${escapeHtml(dom.unitMetric.unit)})</label>
              <input class="input num" type="number" id="st-utarget" name="unitTarget" min="0" step="1" value="${Number(s.unitTarget) || 0}">
            </div>
            <div class="field">
              <label for="st-ubonus">Bonus za 1 ${escapeHtml(dom.unitMetric.unit)} (PLN)</label>
              <input class="input num" type="number" id="st-ubonus" name="unitBonus" min="0" step="0.5" value="${Number(s.unitBonus) || 0}">
            </div>
            <div class="field span-2">
              <label for="st-mileage">Stawka kilometrówki RP 2026 (zł/km)</label>
              <select class="select" id="st-mileage" name="mileageRate">
                ${MILEAGE_RATES_2026.map((r) => `<option value="${r.rate}" ${Number(s.mileageRate) === r.rate ? 'selected' : ''}>${r.label} — ${formatDec(r.rate, 2)} zł/km</option>`).join('')}
              </select>
            </div>
            <div class="span-2" style="display:flex;justify-content:flex-end">
              <button type="submit" class="btn btn--primary">${icon('check')} Zapisz ustawienia</button>
            </div>
          </form>
        </div>
      </section>

      <!-- Planowanie dnia w trasie -->
      <section class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">${icon('route')} Planowanie dnia w trasie</h2>
            <p class="card__subtitle">Godziny pracy i tempo przejazdów sterują harmonogramem na widoku <a href="#/trasa">Trasa i wizyty</a> (przyjazdy, kolizje, powrót do bazy)</p>
          </div>
        </div>
        <div class="card__body">
          <form id="route-plan-form" class="form-grid" novalidate>
            <div class="field">
              <label for="st-days">Początek dnia <span class="req">*</span></label>
              <input class="input" type="time" id="st-days" name="dayStart" required value="${escapeHtml(s.dayStart || '08:30')}">
            </div>
            <div class="field">
              <label for="st-daye">Koniec dnia (plan) <span class="req">*</span></label>
              <input class="input" type="time" id="st-daye" name="dayEnd" required value="${escapeHtml(s.dayEnd || '17:00')}">
            </div>
            <div class="field">
              <label for="st-speed">Średnia prędkość przejazdów (km/h)</label>
              <input class="input num" type="number" id="st-speed" name="avgSpeedKmh" min="10" max="120" step="1" value="${Number(s.avgSpeedKmh) || 42}">
              <p class="field__hint">Miasto ≈ 30–35, trasa mieszana ≈ 45–55 km/h.</p>
            </div>
            <div class="field">
              <label for="st-gap">Bufor między spotkaniami (min)</label>
              <input class="input num" type="number" id="st-gap" name="gapMin" min="0" max="120" step="5" value="${Number(s.gapMin) || 0}">
            </div>
            <div class="field">
              <label for="st-maxleg">Maksymalny odcinek bez przerwy (km)</label>
              <input class="input num" type="number" id="st-maxleg" name="maxLegKm" min="5" max="400" step="5" value="${Number(s.maxLegKm) || 35}">
              <p class="field__hint">Dłuższe przejazdy trafią do diagnostyki planu.</p>
            </div>
            <div class="field">
              <label for="st-tolerance">Tolerancja spóźnienia (min)</label>
              <input class="input num" type="number" id="st-tolerance" name="lateToleranceMin" min="0" max="120" step="5" value="${Number(s.lateToleranceMin) ?? 10}">
            </div>
            <div class="field span-2">
              <label class="checkbox-row" for="st-return">
                <input type="checkbox" id="st-return" name="returnToStart" ${s.returnToStart === false ? '' : 'checked'}>
                <span>Doliczaj powrót do bazy (miasto startowe) do kilometrówki i czasu dnia</span>
              </label>
            </div>
            <div class="span-2" style="display:flex;justify-content:flex-end">
              <button type="submit" class="btn btn--primary">${icon('check')} Zapisz plan dnia</button>
            </div>
          </form>
        </div>
      </section>

      <!-- Kopia zapasowa i reset -->
      <section class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">${icon('download')} Kopia zapasowa i zarządzanie danymi</h2>
            <p class="card__subtitle">Wszystkie dane zapisywane są wyłącznie lokalnie w przeglądarce (100% prywatności)</p>
          </div>
        </div>
        <div class="card__body stack" style="gap:14px">
          <div class="btn-row">
            <button type="button" class="btn btn--secondary" data-act="export-json">${icon('download')} Eksportuj JSON (${escapeHtml(dom.id)})</button>
            <label class="btn btn--secondary" style="cursor:pointer">
              ${icon('upload')} Importuj kopię JSON
              <input type="file" id="import-json-input" accept="application/json,.json" hidden>
            </label>
            <button type="button" class="btn btn--soft" data-act="reset-demo">${icon('refresh')} Przywróć dane DEMO</button>
            <button type="button" class="btn btn--danger" data-act="clear-all">${icon('trash')} Wyczyść do zera</button>
          </div>
          <p class="tiny muted">
            Aktualna baza (${escapeHtml(dom.shortName)}): <strong>${state.clients.length}</strong> punktów ·
            <strong>${state.products.length}</strong> SKU ·
            <strong>${state.visits.length}</strong> wizyt ·
            <strong>${state.audits.length}</strong> audytów ·
            <strong>${state.orders.length}</strong> zamówień ·
            <strong>${state.expenses.length}</strong> wydatków.
          </p>
        </div>
      </section>
    </div>`;

  const form = root.querySelector('#settings-form');
  bindLiveValidation(form);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm(form)) return;
    const fd = new FormData(form);
    updateSettings({
      repName: String(fd.get('repName') || '').trim(),
      company: String(fd.get('company') || '').trim(),
      territory: String(fd.get('territory') || '').trim(),
      routeStartCity: String(fd.get('routeStartCity') || '').trim(),
      monthlyTarget: Math.max(1, Number(fd.get('monthlyTarget')) || 1),
      commissionRate: Math.max(0, Number(fd.get('commissionRate')) || 0),
      unitTarget: Math.max(0, Number(fd.get('unitTarget')) || 0),
      unitBonus: Math.max(0, Number(fd.get('unitBonus')) || 0),
      mileageRate: Number(fd.get('mileageRate')) || 1.15,
    });
    showToast('Zapisano ustawienia profilu.');
  });

  const planForm = root.querySelector('#route-plan-form');
  planForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm(planForm)) return;
    const fd = new FormData(planForm);
    const dayStart = String(fd.get('dayStart') || '');
    const dayEnd = String(fd.get('dayEnd') || '');
    if (dayStart >= dayEnd) {
      showToast('Koniec dnia musi być później niż początek.', 'error');
      return;
    }
    updateSettings({
      dayStart,
      dayEnd,
      avgSpeedKmh: Math.min(120, Math.max(10, Number(fd.get('avgSpeedKmh')) || 42)),
      gapMin: Math.min(120, Math.max(0, Number(fd.get('gapMin')) || 0)),
      maxLegKm: Math.min(400, Math.max(5, Number(fd.get('maxLegKm')) || 35)),
      lateToleranceMin: Math.min(120, Math.max(0, Number(fd.get('lateToleranceMin')) || 0)),
      returnToStart: fd.get('returnToStart') === 'on',
    });
    showToast('Zapisano ustawienia planu dnia.');
  });

  root.querySelector('#import-json-input').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importJSON(text);
      showToast('Zaimportowano kopię zapasową JSON!');
    } catch (err) {
      showToast(err.message || 'Nieprawidłowy plik JSON.', 'error');
    }
    e.target.value = '';
  });

  root.onclick = async (e) => {
    const dBtn = e.target.closest('[data-set-domain]');
    if (dBtn) {
      const id = dBtn.dataset.setDomain;
      if (id !== dom.id) {
        switchDomain(id);
        showToast(`Przełączono dziedzinę: ${getActiveDomain().shortName}`);
      }
      return;
    }
    const th = e.target.closest('[data-theme-pick]');
    if (th) { updateSettings({ theme: th.dataset.themePick }); return; }
    const ac = e.target.closest('[data-accent-pick]');
    if (ac) { updateSettings({ accent: ac.dataset.accentPick }); return; }
    const dn = e.target.closest('[data-density-pick]');
    if (dn) { updateSettings({ density: dn.dataset.densityPick }); return; }

    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'export-json') {
      downloadFile(`handlowiec-pro-${dom.id}-${todayISO()}.json`, exportJSON(), 'application/json;charset=utf-8');
      showToast('Zapisano kopię zapasową JSON.');
    } else if (act === 'reset-demo') {
      const ok = await confirmDialog({
        title: `Przywrócić dane DEMO (${dom.shortName})?`,
        message: 'Bieżące zmiany w tej dziedzinie zostaną zastąpione świeżym zestawem wzorcowym. Pozostałe dziedziny pozostaną nienaruszone.',
        confirmLabel: 'Przywróć DEMO',
      });
      if (ok) {
        resetDemo(dom.id);
        showToast('Przywrócono dane DEMO.');
      }
    } else if (act === 'clear-all') {
      const ok = await confirmDialog({
        title: `Wyczyścić bazę (${dom.shortName}) do zera?`,
        message: 'Usuniesz klientów, wizyty, audyty, zamówienia, szanse i zadania w tej dziedzinie (zachowasz katalog SKU i profil).',
        confirmLabel: 'Wyczyść bazę',
        danger: true,
      });
      if (ok) {
        clearAllData();
        showToast('Wyczyszczono bazę — możesz zacząć na czysto.');
      }
    }
  };
}
