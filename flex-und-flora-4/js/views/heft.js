// Heft detail view for Heft 1 (Sprache untersuchen 4) and Heft 2 (Richtig schreiben 4)

import { HEFTE } from '../data/hefte.js';
import { SPRACHE_UNITS } from '../data/sprache.js';
import { SCHREIBEN_UNITS } from '../data/schreiben.js';
import { getState } from '../core/store.js';
import { icons, escapeHtml, renderPlHint } from '../core/icons.js';
import { speakGerman } from '../core/speech.js';

export function getUnitsForHeft(heftId) {
  return heftId === 'sprache' ? SPRACHE_UNITS : SCHREIBEN_UNITS;
}

export function renderHeftView(container, heftId, { niveauFilter = 'all', openRuleId = null, onFilter, onToggleRule, onStartUnit, onToast }) {
  const meta = HEFTE.find((h) => h.id === heftId);
  const units = getUnitsForHeft(heftId);
  const st = getState();
  const totalStars = units.length * 3;
  const earnedStars = units.reduce((s, u) => s + (st.units[u.id]?.stars || 0), 0);

  container.innerHTML = `
    <div class="container view-enter" data-heft="${heftId}">
      <div class="heft-banner">
        <div>
          <a href="#home" class="heft-banner__crumb">${icons.arrowLeft(15)} <span>Alle Themenhefte</span></a>
          <h1 class="heft-banner__title">${meta.nr}: ${escapeHtml(meta.titleDe)}</h1>
          <p class="muted mt-1">
            ${escapeHtml(meta.descDe)}
            ${renderPlHint(meta.titlePl + ' — ' + meta.descPl)}
          </p>
        </div>
        <div class="heft-banner__meta">
          <span class="stat-pill"><span class="stat-pill__icon">★</span> ${earnedStars} / ${totalStars}</span>
          ${heftId === 'schreiben'
            ? `<a href="#diktat" class="btn btn--primary">${icons.speaker(18)} <span>Hör-Diktat starten</span></a>`
            : `<button type="button" class="btn btn--primary" id="btnHeftMix">${icons.spark(18)} <span>Heft-Mix (6)</span></button>`}
        </div>
      </div>

      <div class="row-between">
        <div class="pill-tabs" role="tablist" aria-label="Filtr poziomu trudności">
          ${[
            { v: 'all', label: 'Alle Niveaus (I–III)' },
            { v: '1', label: '● Niveau I · Basis' },
            { v: '2', label: '●● Niveau II · Standard' },
            { v: '3', label: '●●● Niveau III · Knobel' },
          ]
            .map(
              (t) =>
                `<button type="button" class="pill-tab ${String(niveauFilter) === t.v ? 'is-active' : ''}" data-filter-niveau="${t.v}">${t.label}</button>`
            )
            .join('')}
        </div>
        <a href="#fiszki/faecher" class="btn btn--sm btn--secondary">${icons.fan(16)} <span>Rechtschreib-Fächer</span></a>
      </div>

      ${openRuleId ? renderRulePanel(units.find((u) => u.id === openRuleId)) : ''}

      <div class="units-grid">
        ${units
          .map((u) => {
            const prog = st.units[u.id] || { stars: 0, bestPct: 0, attempts: 0 };
            const count =
              niveauFilter === 'all'
                ? u.exercises.length
                : u.exercises.filter((e) => e.niveau === Number(niveauFilter)).length;
            const starsStr = [1, 2, 3].map((n) => (n <= prog.stars ? '★' : '☆')).join('');
            return `
              <article class="unit-card">
                <div class="unit-card__head">
                  <span class="unit-card__code">${escapeHtml(u.code)}</span>
                  <span class="unit-card__stars" title="Najlepszy wynik: ${prog.bestPct}%">${starsStr}</span>
                </div>
                <h2 class="unit-card__title">${escapeHtml(u.titleDe)}</h2>
                <p class="unit-card__desc">
                  ${renderPlHint(u.titlePl + ' · ' + u.descPl)}
                  <span class="small muted" style="display:block;margin-top:0.3rem">
                    ${count} ${count === 1 ? 'Aufgabe' : 'Aufgaben'}${prog.bestPct ? ` · Bestwert: <strong>${prog.bestPct}%</strong>` : ''}
                  </span>
                </p>
                <div class="unit-card__actions">
                  <button type="button" class="btn btn--soft btn--sm" data-open-rule="${u.id}">
                    ${icons.bulb(15)} <span>Regel</span>
                  </button>
                  <button type="button" class="btn btn--primary btn--sm" data-start-unit="${u.id}" ${count === 0 ? 'disabled' : ''}>
                    <span>Üben</span> ${icons.arrowRight(15)}
                  </button>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>

      ${heftId === 'schreiben'
        ? `
          <div class="diktat-banner">
            <div>
              <h3>🎧 Interaktywne Hör-Diktat (Dyktando ze słuchu DE)</h3>
              <p class="muted small mt-1">
                Lektor czyta słowo lub zdanie po niemiecku (normalnie i wolno). Wpisujesz z pomocą klawiatury <strong>ä ö ü ß</strong>, a aplikacja podświetla każdą literę!
              </p>
            </div>
            <div class="row">
              <a href="#diktat/1" class="btn btn--secondary btn--sm">I · Słowa (6)</a>
              <a href="#diktat/2" class="btn btn--secondary btn--sm">II · Trudne (6)</a>
              <a href="#diktat/3" class="btn btn--primary btn--sm">III · Zdania (6)</a>
            </div>
          </div>
        `
        : ''}
    </div>
  `;

  container.querySelectorAll('[data-filter-niveau]').forEach((btn) => {
    btn.addEventListener('click', () => onFilter(btn.dataset.filterNiveau));
  });

  container.querySelectorAll('[data-open-rule]').forEach((btn) => {
    btn.addEventListener('click', () => onToggleRule(btn.dataset.openRule));
  });

  container.querySelectorAll('[data-start-unit]').forEach((btn) => {
    btn.addEventListener('click', () => onStartUnit(btn.dataset.startUnit));
  });

  container.querySelector('#btnCloseRule')?.addEventListener('click', () => onToggleRule(null));

  const speakRuleBtn = container.querySelector('#btnSpeakRule');
  if (speakRuleBtn) {
    const activeUnit = units.find((u) => u.id === openRuleId);
    speakRuleBtn.addEventListener('click', () => {
      speakGerman(activeUnit?.rule?.audio || '', {
        rate: 0.9,
        button: speakRuleBtn,
        onError: (msg) => onToast?.(msg, 'warn'),
      });
    });
  }

  container.querySelector('#btnHeftMix')?.addEventListener('click', () => onStartUnit('__MIX__'));
}

function renderRulePanel(unit) {
  if (!unit) return '';
  return `
    <section class="regel-card mt-2" aria-label="${escapeHtml(unit.rule.titleDe)}">
      <div class="regel-card__head">
        <div>
          <span class="regel-card__badge">${icons.bulb(14)} ${escapeHtml(unit.code)} · Merkkasten</span>
          <h3 class="mt-1">${escapeHtml(unit.rule.titleDe)}</h3>
          ${renderPlHint(unit.rule.titlePl)}
        </div>
        <div class="row">
          <button type="button" class="tts-btn" id="btnSpeakRule">${icons.speaker(16)} <span>Vorlesen</span></button>
          <button type="button" class="btn btn--primary btn--sm" data-start-unit="${unit.id}">Jetzt üben →</button>
          <button type="button" class="btn btn--secondary btn--sm" id="btnCloseRule" aria-label="Zamknij ściągawkę">✕</button>
        </div>
      </div>
      <ul class="regel-list">
        ${unit.rule.points
          .map(
            (pt) => `
            <li>
              <div>${pt.de}</div>
              ${renderPlHint(pt.pl)}
            </li>`
          )
          .join('')}
      </ul>
    </section>
  `;
}
