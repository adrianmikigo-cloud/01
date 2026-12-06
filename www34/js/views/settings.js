/* ==========================================================================
   www34 — Widok: Ustawienia (profil, cel i prowizja, wygląd, kopia zapasowa)
   ========================================================================== */

import {
  clearAllData, getState, importJSON, resetDemo, updateSettings,
} from '../store.js';
import { downloadFile, escapeHtml, formatPLN, icon, todayISO } from '../utils.js';
import { bindLiveValidation, confirmDialog, showToast, validateForm } from '../modals.js';

const ACCENTS = [
  { id: 'cobalt', label: 'Kobalt', color: '#2563eb' },
  { id: 'emerald', label: 'Szmaragd', color: '#059669' },
  { id: 'copper', label: 'Miedź', color: '#ea580c' },
  { id: 'violet', label: 'Fiolet', color: '#7c3aed' },
];

export function renderSettings(root) {
  const { settings } = getState();

  root.innerHTML = `
    <div class="view-enter view-stack">
      <div class="grid-2" style="align-items:start">
        <section class="card" aria-labelledby="set-profile">
          <div class="card__head">
            <div>
              <h2 class="card__title" id="set-profile">${icon('user')} Profil i cele sprzedażowe</h2>
              <p class="card__subtitle">Dane widoczne na pulpicie oraz parametry wyliczania prowizji</p>
            </div>
          </div>
          <div class="card__body">
            <form id="settings-form" class="form-grid" novalidate>
              <div class="field span-2">
                <label for="sf-name">Imię i nazwisko <span class="req">*</span></label>
                <input class="input" id="sf-name" name="repName" required maxlength="80" value="${escapeHtml(settings.repName)}">
              </div>
              <div class="field span-2">
                <label for="sf-company">Firma / dystrybucja</label>
                <input class="input" id="sf-company" name="company" maxlength="100" value="${escapeHtml(settings.company || '')}">
              </div>
              <div class="field">
                <label for="sf-territory">Region / terytorium</label>
                <input class="input" id="sf-territory" name="territory" maxlength="80" value="${escapeHtml(settings.territory || '')}" placeholder="Np. Pomorze i Kujawy">
              </div>
              <div class="field">
                <label for="sf-city">Miasto startowe trasy</label>
                <input class="input" id="sf-city" name="routeStartCity" maxlength="80" value="${escapeHtml(settings.routeStartCity || '')}" placeholder="Np. Gdańsk">
              </div>
              <div class="field">
                <label for="sf-target">Miesięczny cel netto (PLN) <span class="req">*</span></label>
                <input class="input num" type="number" id="sf-target" name="monthlyTarget" required min="0" step="1000" value="${Number(settings.monthlyTarget) || 0}">
              </div>
              <div class="field">
                <label for="sf-rate">Stawka prowizji (%) <span class="req">*</span></label>
                <input class="input num" type="number" id="sf-rate" name="commissionRate" required min="0" max="100" step="0.1" value="${Number(settings.commissionRate) || 0}">
              </div>
              <div class="span-2" style="display:flex;justify-content:flex-end">
                <button type="submit" class="btn btn--primary">${icon('check')} Zapisz ustawienia</button>
              </div>
            </form>
          </div>
        </section>

        <div class="stack">
          <section class="card" aria-labelledby="set-appearance">
            <div class="card__head">
              <div>
                <h2 class="card__title" id="set-appearance">${icon('sun')} Studio wyglądu</h2>
                <p class="card__subtitle">Dopasuj czytelność do biura i pracy w samochodzie</p>
              </div>
            </div>
            <div class="card__body stack" style="gap:18px">
              <div class="field">
                <span class="field__label">Motyw interfejsu</span>
                <div class="theme-options" role="group" aria-label="Motyw interfejsu">
                  <button type="button" class="swatch-btn" data-theme-opt="light" aria-pressed="${settings.theme !== 'dark'}">
                    <span class="swatch-dot" style="background:#f8fafc"></span>${icon('sun', 'icon icon--sm')} Jasny
                  </button>
                  <button type="button" class="swatch-btn" data-theme-opt="dark" aria-pressed="${settings.theme === 'dark'}">
                    <span class="swatch-dot" style="background:#121826"></span>${icon('moon', 'icon icon--sm')} Ciemny
                  </button>
                </div>
              </div>
              <div class="field">
                <span class="field__label">Kolor akcentu</span>
                <div class="accent-options" role="group" aria-label="Kolor akcentu">
                  ${ACCENTS.map((a) => `
                    <button type="button" class="swatch-btn" data-accent-opt="${a.id}" aria-pressed="${settings.accent === a.id}">
                      <span class="swatch-dot" style="background:${a.color}"></span>${a.label}
                    </button>`).join('')}
                </div>
              </div>
            </div>
          </section>

          <section class="card" aria-labelledby="set-data">
            <div class="card__head">
              <div>
                <h2 class="card__title" id="set-data">${icon('download')} Dane i kopia zapasowa</h2>
                <p class="card__subtitle">Wszystko zapisuje się wyłącznie w localStorage tej przeglądarki</p>
              </div>
            </div>
            <div class="card__body stack" style="gap:12px">
              <div class="notice">
                ${icon('info')}
                <div>Pulpit działa w 100% lokalnie — żadne dane klientów nie są wysyłane na serwer. Przed zmianą urządzenia lub czyszczeniem danych przeglądarki pobierz kopię <strong>.json</strong>.</div>
              </div>
              <div class="btn-row">
                <button type="button" class="btn btn--secondary" data-act="export">${icon('download')} Pobierz kopię (.json)</button>
                <button type="button" class="btn btn--secondary" data-act="import">${icon('upload')} Importuj kopię</button>
              </div>
              <hr class="divider" style="margin:4px 0">
              <div class="btn-row">
                <button type="button" class="btn btn--soft" data-act="reset-demo">${icon('refresh')} Przywróć dane DEMO</button>
                <button type="button" class="btn btn--danger" data-act="clear">${icon('trash')} Wyczyść i zacznij od zera</button>
              </div>
            </div>
          </section>

          <section class="card" aria-labelledby="set-shortcuts">
            <div class="card__head">
              <h2 class="card__title" id="set-shortcuts">${icon('search')} Skróty klawiszowe</h2>
            </div>
            <div class="card__body" style="display:grid;gap:9px;font-size:12.5px;color:var(--text-2)">
              <div style="display:flex;justify-content:space-between;gap:10px"><span>Wyszukiwarka klientów, ofert i akcji</span><span><kbd class="kbd">Ctrl</kbd> + <kbd class="kbd">K</kbd> lub <kbd class="kbd">/</kbd></span></div>
              <div style="display:flex;justify-content:space-between;gap:10px"><span>Szybkie dodanie (wizyta, zamówienie, zadanie)</span><kbd class="kbd">N</kbd></div>
              <div style="display:flex;justify-content:space-between;gap:10px"><span>Zamknięcie okna / szuflady</span><kbd class="kbd">Esc</kbd></div>
            </div>
          </section>
        </div>
      </div>
    </div>`;

  const form = root.querySelector('#settings-form');
  bindLiveValidation(form);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm(form)) return;
    const fd = new FormData(form);
    updateSettings({
      repName: String(fd.get('repName')).trim(),
      company: String(fd.get('company') || '').trim(),
      territory: String(fd.get('territory') || '').trim(),
      routeStartCity: String(fd.get('routeStartCity') || '').trim(),
      monthlyTarget: Math.max(0, Number(fd.get('monthlyTarget')) || 0),
      commissionRate: Math.min(100, Math.max(0, Number(fd.get('commissionRate')) || 0)),
    });
    showToast('Zapisano profil i parametry celu.');
  });

  // Motyw i akcent stosujemy natychmiast przed zapisem (rerender widoku zaktualizuje aria-pressed)
  root.querySelectorAll('[data-theme-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const theme = btn.dataset.themeOpt;
      document.documentElement.setAttribute('data-theme', theme);
      updateSettings({ theme });
    });
  });

  root.querySelectorAll('[data-accent-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const accent = btn.dataset.accentOpt;
      document.documentElement.setAttribute('data-accent', accent);
      updateSettings({ accent });
    });
  });

  root.onclick = async (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === 'export') {
      downloadFile(`handlowiec-kopia-${todayISO()}.json`, JSON.stringify(getState(), null, 2), 'application/json');
      showToast('Pobrano kopię zapasową wszystkich danych (.json).');
    } else if (act === 'import') {
      const input = document.getElementById('import-file');
      input.value = '';
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const ok = await confirmDialog({
            title: 'Importować kopię zapasową?',
            message: `Plik „${file.name}” zastąpi obecne dane w tej przeglądarce. Zalecamy wcześniej pobrać kopię obecnego stanu.`,
            confirmLabel: 'Importuj i zastąp',
          });
          if (!ok) return;
          importJSON(text);
          showToast('Zaimportowano kopię zapasową.');
        } catch (err) {
          showToast(`Nie udało się zaimportować pliku: ${err.message || 'niepoprawny JSON'}`, 'error', 5200);
        }
      };
      input.click();
    } else if (act === 'reset-demo') {
      const ok = await confirmDialog({
        title: 'Przywrócić dane demonstracyjne?',
        message: 'Obecni klienci, wizyty, oferty i zamówienia zostaną zastąpione świeżym zestawem danych DEMO. Ustawienia motywu pozostaną bez zmian.',
        confirmLabel: 'Przywróć DEMO',
      });
      if (!ok) return;
      resetDemo();
      showToast('Przywrócono przykładowe dane DEMO.');
    } else if (act === 'clear') {
      const ok = await confirmDialog({
        title: 'Wyczyścić całą bazę?',
        message: 'Usuniesz wszystkich klientów, wizyty, oferty, zamówienia i zadania z tej przeglądarki. Twój profil, cel i stawka prowizji zostaną zachowane.',
        confirmLabel: 'Tak, zacznij od zera',
        danger: true,
      });
      if (!ok) return;
      clearAllData();
      showToast('Baza wyczyszczona — możesz dodać pierwszych klientów.');
    }
  };
}
