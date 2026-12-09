// Mathematik 4 view (orientiert an Flex und Flo 4):
// 4 sub-tabs: Themen (7 Einheiten inkl. Prüfung/Mathearbeit), Kopfrechnen-Blitz (infinite trainer), Stellenwerttafel (to 1 000 000 + DE TTS), Einheiten-Rechner

import { MATHE_UNITS, UNIT_CONVERSIONS } from '../data/mathe.js';
import { numberToGerman, formatDeNumber, generateKopfrechnen } from '../core/math-utils.js';
import { getState, recordAnswer, recordKopfrechnenComplete } from '../core/store.js';
import { icons, escapeHtml, renderPlHint } from '../core/icons.js';
import { speakGerman, stopSpeaking } from '../core/speech.js';
import { playCorrect, playWrong, playFanfare } from '../core/sound.js';
import { t } from '../core/i18n.js';

const PLACES = [
  { key: 'M', label: 'M', nameDe: 'Million', namePl: 'Milion', val: 1_000_000, max: 1 },
  { key: 'HT', label: 'HT', nameDe: 'Hunderttausend', namePl: 'Setki tys.', val: 100_000, max: 9 },
  { key: 'ZT', label: 'ZT', nameDe: 'Zehntausend', namePl: 'Dzies. tys.', val: 10_000, max: 9 },
  { key: 'T', label: 'T', nameDe: 'Tausend', namePl: 'Tysiące', val: 1_000, max: 9 },
  { key: 'H', label: 'H', nameDe: 'Hundert', namePl: 'Setki', val: 100, max: 9 },
  { key: 'Z', label: 'Z', nameDe: 'Zehner', namePl: 'Dziesiątki', val: 10, max: 9 },
  { key: 'E', label: 'E', nameDe: 'Einer', namePl: 'Jedności', val: 1, max: 9 },
];

function formatUnitNum(n) {
  if (!Number.isFinite(n)) return '0';
  const rounded = Math.abs(n - Math.round(n)) < 1e-9 ? Math.round(n) : Number(n.toFixed(4));
  const [intPart, decPart] = String(rounded).split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return decPart ? `${formattedInt},${decPart}` : formattedInt;
}

export function mountMatheView(container, { initialTab = 'themen', onStartUnit, onToast, onConfetti }) {
  let tab = initialTab; // 'themen' | 'blitz' | 'tafel' | 'einheiten'
  let niveauFilter = 'all';
  let openRuleId = null;

  // Kopfrechnen-Blitz state
  let blitzMode = 'mix';
  let blitzLevel = 1;
  let blitzItems = null; // null = lobby screen
  let blitzIdx = 0;
  let blitzInput = '';
  let blitzCorrect = 0;
  let blitzCombo = 0;
  let blitzBestCombo = 0;
  let blitzFeedback = null; // { ok, expected, tip }

  // Stellenwerttafel state
  let digits = [0, 3, 4, 5, 2, 0, 8]; // 345 208
  let tafelGoal = null; // optional challenge number
  let tafelStatus = null; // 'ok' | 'bad' | null

  // Einheiten-Rechner state
  let convCat = 'len';
  let convVal = '2,5';
  let convUnit = 'km';

  function currentTafelNumber() {
    if (digits[0] === 1) return 1_000_000;
    return PLACES.reduce((sum, p, i) => sum + digits[i] * p.val, 0);
  }

  function setTafelFromNumber(num) {
    const n = Math.max(0, Math.min(1_000_000, Math.floor(num)));
    const s = String(n).padStart(7, '0');
    digits = [...s].map((c) => Number(c));
  }

  function render() {
    const st = getState();
    const totalStars = MATHE_UNITS.length * 3;
    const earnedStars = MATHE_UNITS.reduce((s, u) => s + (st.units[u.id]?.stars || 0), 0);

    container.innerHTML = `
      <div class="container view-enter" data-heft="mathe">
        <div class="heft-banner math-grid-bg">
          <div>
            <a href="#home" class="heft-banner__crumb">${icons.arrowLeft(15)} <span>${escapeHtml(t('mathe.crumb'))}</span></a>
            <h1 class="heft-banner__title">${escapeHtml(t('mathe.title'))}</h1>
            <p class="muted mt-1">
              ${escapeHtml(t('mathe.desc'))}
              ${renderPlHint(t('mathe.descHint'))}
            </p>
          </div>
          <div class="heft-banner__meta">
            <span class="stat-pill"><span class="stat-pill__icon">★</span> ${earnedStars} / ${totalStars}</span>
            <button type="button" class="btn btn--primary" id="btnMatheMix">${icons.spark(18)} <span>${escapeHtml(t('mathe.mix'))}</span></button>
          </div>
        </div>

        <div class="pill-tabs" style="margin-bottom:1.2rem" role="tablist" aria-label="${escapeHtml(t('mathe.toolsAria'))}">
          <button type="button" class="pill-tab ${tab === 'themen' ? 'is-active' : ''}" data-mtab="themen">${escapeHtml(t('mathe.tabThemen'))}</button>
          <button type="button" class="pill-tab ${tab === 'blitz' ? 'is-active' : ''}" data-mtab="blitz">${escapeHtml(t('mathe.tabBlitz'))}</button>
          <button type="button" class="pill-tab ${tab === 'tafel' ? 'is-active' : ''}" data-mtab="tafel">${escapeHtml(t('mathe.tabTafel'))}</button>
          <button type="button" class="pill-tab ${tab === 'einheiten' ? 'is-active' : ''}" data-mtab="einheiten">${escapeHtml(t('mathe.tabEinheiten'))}</button>
        </div>

        ${tab === 'themen' ? renderThemen(st) : ''}
        ${tab === 'blitz' ? renderBlitz(st) : ''}
        ${tab === 'tafel' ? renderTafel() : ''}
        ${tab === 'einheiten' ? renderEinheiten() : ''}
      </div>
    `;

    bind();
  }

  function renderThemen(st) {
    const activeRule = openRuleId ? MATHE_UNITS.find((u) => u.id === openRuleId) : null;
    return `
      <div class="row-between">
        <div class="pill-tabs" aria-label="${escapeHtml(t('heft.filterAria'))}">
          ${[
            { v: 'all', l: t('common.niveauAll') },
            { v: '1', l: t('mathe.niv1') },
            { v: '2', l: t('mathe.niv2') },
            { v: '3', l: t('mathe.niv3') },
          ]
            .map(
              (f) =>
                `<button type="button" class="btn btn--sm ${String(niveauFilter) === f.v ? 'btn--primary' : 'btn--secondary'}" data-mniv="${f.v}">${escapeHtml(f.l)}</button>`
            )
            .join('')}
        </div>
        <a href="#fiszki/mathe" class="btn btn--sm btn--secondary">${icons.fiszki(15)} <span>${escapeHtml(t('mathe.glossaryBtn'))}</span></a>
      </div>

      ${activeRule
        ? `
          <section class="regel-card mt-2" aria-label="${escapeHtml(activeRule.rule.titleDe)}">
            <div class="regel-card__head">
              <div>
                <span class="regel-card__badge">${icons.bulb(14)} ${escapeHtml(t('heft.ruleBadge', { C: activeRule.code }))}</span>
                <h3 class="mt-1">${escapeHtml(activeRule.rule.titleDe)}</h3>
                ${renderPlHint(activeRule.rule.titlePl)}
              </div>
              <div class="row">
                <button type="button" class="tts-btn" id="btnSpeakMatheRule">${icons.speaker(16)} <span>${escapeHtml(t('common.listen'))}</span></button>
                <button type="button" class="btn btn--primary btn--sm" data-start-munit="${activeRule.id}">${escapeHtml(t('common.nowPractice'))}</button>
                <button type="button" class="btn btn--secondary btn--sm" id="btnCloseMRule" aria-label="${escapeHtml(t('common.close'))}">✕</button>
              </div>
            </div>
            <ul class="regel-list">
              ${activeRule.rule.points
                .map((pt) => `<li><div>${pt.de}</div>${renderPlHint(pt.pl)}</li>`)
                .join('')}
            </ul>
          </section>
        `
        : ''}

      <div class="diktat-banner" style="border-color:var(--mathe-border);background:linear-gradient(135deg,#fff6ec,#fdeede)">
        <div>
          <h3>📨 Mathearbeit · 15. Dezember</h3>
          <p class="muted small mt-1">NEU: die 7 Themen aus dem Elternbrief von G. Heise als <strong>Powtórka do testu</strong> – mit Übungen zu jedem Punkt (Nazywanie liczb, Stufenzahlen, Nachbartausender, Rechenstrich, Antwortsatz …).</p>
        </div>
        <div class="row">
          <button type="button" class="btn btn--soft btn--sm" data-mrule="ma-7">${icons.bulb(15)} <span>Elternbrief</span></button>
          <button type="button" class="btn btn--primary btn--sm" data-start-munit="ma-7"><span>Üben</span> ${icons.arrowRight(15)}</button>
        </div>
      </div>

      <div class="units-grid">
        ${MATHE_UNITS.map((u) => {
          const prog = st.units[u.id] || { stars: 0, bestPct: 0 };
          const count =
            niveauFilter === 'all'
              ? u.exercises.length
              : u.exercises.filter((e) => e.niveau === Number(niveauFilter)).length;
          const starsStr = [1, 2, 3].map((n) => (n <= prog.stars ? '★' : '☆')).join('');
          return `
            <article class="unit-card">
              <div class="unit-card__head">
                <span class="unit-card__code">${escapeHtml(u.code)}</span>
                <span class="unit-card__stars" title="${escapeHtml(t('heft.bestTitle', { N: prog.bestPct }))}">${starsStr}</span>
              </div>
              <h2 class="unit-card__title">${escapeHtml(u.titleDe)}</h2>
              <p class="unit-card__desc">
                ${renderPlHint(u.titlePl + ' · ' + u.descPl)}
                <span class="small muted" style="display:block;margin-top:0.3rem">
                  ${count === 1 ? escapeHtml(t('heft.taskCount', { N: count })) : escapeHtml(t('heft.tasksCount', { N: count }))}${prog.bestPct ? `${escapeHtml(t('heft.bestPct'))}<strong>${prog.bestPct}%</strong>` : ''}
                </span>
              </p>
              <div class="unit-card__actions">
                <button type="button" class="btn btn--soft btn--sm" data-mrule="${u.id}">${icons.bulb(15)} <span>${escapeHtml(t('common.rule'))}</span></button>
                <button type="button" class="btn btn--primary btn--sm" data-start-munit="${u.id}" ${count === 0 ? 'disabled' : ''}><span>${escapeHtml(t('common.practice'))}</span> ${icons.arrowRight(15)}</button>
              </div>
            </article>
          `;
        }).join('')}
      </div>

      <div class="diktat-banner" style="border-color:var(--mathe-border);background:linear-gradient(135deg,#f1fbfd,#e6f7fa)">
        <div>
          <h3>${escapeHtml(t('mathe.ctaH'))}</h3>
          <p class="muted small mt-1">
            ${t('mathe.ctaP')}
          </p>
        </div>
        <div class="row">
          <button type="button" class="btn btn--primary btn--sm" data-mtab="blitz">${escapeHtml(t('mathe.tabBlitz'))}</button>
          <button type="button" class="btn btn--secondary btn--sm" data-mtab="tafel">${escapeHtml(t('mathe.tabTafel'))}</button>
        </div>
      </div>
    `;
  }

  function renderBlitz(st) {
    // Lobby
    if (!blitzItems) {
      return `
        <div class="card p-card math-grid-bg" style="max-width:720px;margin-inline:auto">
          <div class="row-between">
            <div>
              <h2>${escapeHtml(t('mathe.blitzH'))}</h2>
              ${renderPlHint(t('mathe.blitzHint'))}
            </div>
            <span class="strategy-chip">${escapeHtml(t('mathe.blitzDone', { N: st.stats.kopfrechnenDone || 0 }))}</span>
          </div>

          <div class="stack mt-3">
            <div>
              <div class="small" style="font-weight:800;margin-bottom:0.4rem">${escapeHtml(t('mathe.blitzStep1'))}</div>
              <div class="pill-tabs">
                ${[
                  { v: 'mix', l: t('mathe.blitzMix') },
                  { v: 'addsub', l: t('mathe.blitzAddSub') },
                  { v: 'mul', l: t('mathe.blitzMul') },
                  { v: 'div', l: t('mathe.blitzDiv') },
                  { v: 'pvs', l: t('mathe.blitzPvs') },
                ]
                  .map((m) => `<button type="button" class="btn btn--sm ${blitzMode === m.v ? 'btn--primary' : 'btn--secondary'}" data-bmode="${m.v}">${escapeHtml(m.l)}</button>`)
                  .join('')}
              </div>
            </div>

            <div>
              <div class="small" style="font-weight:800;margin-bottom:0.4rem">${escapeHtml(t('mathe.blitzStep2'))}</div>
              <div class="pill-tabs">
                ${[
                  { v: 1, l: t('mathe.blitzLvl1') },
                  { v: 2, l: t('mathe.blitzLvl2') },
                  { v: 3, l: t('mathe.blitzLvl3') },
                ]
                  .map((l) => `<button type="button" class="btn btn--sm ${blitzLevel === l.v ? 'btn--primary' : 'btn--secondary'}" data-blvl="${l.v}">${escapeHtml(l.l)}</button>`)
                  .join('')}
              </div>
            </div>
          </div>

          <div class="mt-3">
            <button type="button" class="btn btn--primary btn--lg" id="btnStartBlitz">${icons.spark(19)} <span>${escapeHtml(t('mathe.blitzStart'))}</span></button>
          </div>
        </div>
      `;
    }

    // Finished summary
    if (blitzIdx >= blitzItems.length) {
      const total = blitzItems.length;
      const pct = Math.round((blitzCorrect / total) * 100);
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
      return `
        <div class="card summary-card">
          <div class="summary-stars">
            ${[1, 2, 3].map((n) => `<span class="${n <= stars ? '' : 'is-dim'}">★</span>`).join('')}
          </div>
          <div class="summary-score">${blitzCorrect} / ${total} (${pct}%)</div>
          <h2>${escapeHtml(pct >= 80 ? t('mathe.blitzFast') : t('mathe.blitzTrained'))}</h2>
          <p class="muted mt-1">${escapeHtml(t('mathe.blitzComboBest'))} <strong>${blitzBestCombo} 🔥</strong></p>
          <div class="row mt-3" style="justify-content:center">
            <button type="button" class="btn btn--primary" id="btnReplayBlitz">${icons.rotate(17)} <span>${escapeHtml(t('mathe.blitzReplay'))}</span></button>
            <button type="button" class="btn btn--secondary" id="btnLobbyBlitz">${escapeHtml(t('mathe.blitzSettings'))}</button>
          </div>
        </div>
      `;
    }

    // Active question
    const q = blitzItems[blitzIdx];
    const pct = Math.round((blitzIdx / blitzItems.length) * 100);
    return `
      <div class="quiz-wrap">
        <div class="quiz-topbar">
          <button type="button" class="btn btn--secondary btn--sm" id="btnLobbyBlitz">${icons.arrowLeft(15)} <span>${escapeHtml(t('mathe.blitzStop'))}</span></button>
          <div class="progress-bar"><div class="progress-bar__fill" style="width:${pct}%"></div></div>
          <span class="quiz-counter">${blitzIdx + 1} / ${blitzItems.length}</span>
        </div>

        <div class="card p-card math-grid-bg" style="text-align:center">
          <div class="row-between" style="margin-bottom:0.75rem">
            <span class="strategy-chip">✓ ${blitzCorrect}</span>
            <span class="strategy-chip" style="background:#fff6e5;color:#945504;border-color:#f7d79d">${escapeHtml(t('mathe.blitzCombo', { N: blitzCombo }))}</span>
            <button type="button" class="tts-btn" id="btnSpeakBlitz">${icons.speaker(15)} <span>DE</span></button>
          </div>

          <div class="blitz-expr" aria-live="polite">${escapeHtml(q.expr)} = <span class="blitz-expr__ans">${blitzInput ? escapeHtml(blitzInput) : '?'}</span></div>

          <div style="max-width:300px;margin:0.85rem auto 0">
            <label class="sr-only" for="blitzField">${escapeHtml(t('mathe.blitzFieldLabel'))}</label>
            <input
              id="blitzField"
              type="text"
              inputmode="numeric"
              autocomplete="off"
              class="answer-input"
              style="text-align:center;font-size:1.5rem"
              placeholder="?"
              value="${escapeHtml(blitzInput)}"
              ${blitzFeedback ? 'disabled' : ''}
            />
            <div class="numpad mt-2" aria-label="${escapeHtml(t('mathe.numpadAria'))}">
              ${['7', '8', '9', '4', '5', '6', '1', '2', '3', 'C', '0', '⌫']
                .map((k) => `<button type="button" class="numpad__key" data-numkey="${k}" ${blitzFeedback ? 'disabled' : ''}>${k}</button>`)
                .join('')}
            </div>
          </div>

          ${blitzFeedback
            ? `
              <div class="feedback ${blitzFeedback.ok ? 'feedback--ok' : 'feedback--err'}" style="text-align:left;max-width:460px;margin:1rem auto 0">
                <div class="feedback__title">${blitzFeedback.ok ? escapeHtml(t('mathe.blitzRight')) : escapeHtml(t('mathe.blitzClose', { N: formatDeNumber(blitzFeedback.expected) }))}</div>
                <div class="small">${escapeHtml(blitzFeedback.tip)}</div>
              </div>
              <button type="button" class="btn ${blitzFeedback.ok ? 'btn--ok' : 'btn--primary'} mt-2" id="btnNextBlitz">
                <span>${blitzIdx + 1 === blitzItems.length ? escapeHtml(t('common.result')) : escapeHtml(t('common.next'))}</span> ${icons.arrowRight(17)}
              </button>
            `
            : `
              <button type="button" class="btn btn--primary btn--lg mt-2" id="btnCheckBlitz" ${blitzInput.trim() ? '' : 'disabled'}>
                ${icons.check(18)} <span>${escapeHtml(t('common.check'))}</span>
              </button>
            `}
        </div>
      </div>
    `;
  }

  function renderTafel() {
    const val = currentTafelNumber();
    const wordDe = numberToGerman(val);
    return `
      <div class="card p-card math-grid-bg">
        <div class="row-between">
          <div>
            <h2>${escapeHtml(t('mathe.tafelH'))}</h2>
            ${renderPlHint(t('mathe.tafelHint'))}
          </div>
          <div class="row">
            <button type="button" class="btn btn--soft btn--sm" id="btnTafelChallenge">${escapeHtml(t('mathe.tafelChallenge'))}</button>
            <button type="button" class="btn btn--secondary btn--sm" id="btnTafelRandom">${escapeHtml(t('mathe.tafelRandom'))}</button>
            <button type="button" class="btn btn--secondary btn--sm" id="btnTafelZero">0</button>
          </div>
        </div>

        ${tafelGoal !== null
          ? `
            <div class="feedback mt-2" style="background:var(--mathe-soft);border-color:var(--mathe-border);color:var(--mathe-dark)">
              <div class="row-between">
                <div>
                  <strong>${escapeHtml(t('mathe.tafelGoal'))}</strong>
                  <div style="font-family:var(--font-display);font-size:1.15rem;margin-top:0.2rem;word-break:break-word">
                    „${escapeHtml(numberToGerman(tafelGoal))}“
                  </div>
                </div>
                <div class="row">
                  <button type="button" class="tts-btn" id="btnSpeakGoal">${icons.speaker(15)} <span>${escapeHtml(t('texte.listen'))}</span></button>
                  <button type="button" class="btn btn--primary btn--sm" id="btnCheckGoal">${icons.check(15)} <span>${escapeHtml(t('common.checkShort'))}</span></button>
                  <button type="button" class="btn btn--secondary btn--sm" id="btnCancelGoal">✕</button>
                </div>
              </div>
              ${tafelStatus === 'ok' ? `<div style="color:var(--ok);font-weight:800;margin-top:0.35rem">${escapeHtml(t('mathe.tafelOk', { N: formatDeNumber(tafelGoal) }))}</div>` : ''}
              ${tafelStatus === 'bad' ? `<div style="color:var(--err);font-weight:800;margin-top:0.35rem">${escapeHtml(t('mathe.tafelBad', { N: formatDeNumber(val) }))}</div>` : ''}
            </div>
          `
          : ''}

        <div class="tafel-grid mt-2" role="group" aria-label="${escapeHtml(t('mathe.tafelGridAria'))}">
          ${PLACES.map((p, i) => {
            const d = digits[i];
            const disabledForMillion = digits[0] === 1 && i > 0;
            return `
              <div class="tafel-col ${i === 3 ? 'tafel-col--sep' : ''}">
                <div class="tafel-col__head">
                  <strong>${p.label}</strong>
                  <span>${p.nameDe}</span>
                  <span class="pl-hint" style="font-size:0.68rem">${p.namePl}</span>
                </div>
                <button type="button" class="tafel-col__btn" data-tinc="${i}" aria-label="${escapeHtml(t('mathe.tafelIncAria', { L: p.label }))}" ${disabledForMillion || d >= p.max ? 'disabled' : ''}>+</button>
                <div class="tafel-col__digit">${disabledForMillion ? 0 : d}</div>
                <button type="button" class="tafel-col__btn" data-tdec="${i}" aria-label="${escapeHtml(t('mathe.tafelDecAria', { L: p.label }))}" ${disabledForMillion || d <= 0 ? 'disabled' : ''}>−</button>
                <div class="tafel-dots" aria-hidden="true">
                  ${Array.from({ length: disabledForMillion ? 0 : d }, () => '<i></i>').join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="tafel-readout mt-3">
          <div>
            <div class="tafel-readout__num">${formatDeNumber(val)}</div>
            <div class="tafel-readout__word">${escapeHtml(wordDe)}</div>
          </div>
          <div class="row">
            <button type="button" class="btn btn--primary" id="btnSpeakTafel">${icons.speaker(18)} <span>${escapeHtml(t('mathe.tafelSpeak'))}</span></button>
            <button type="button" class="btn btn--secondary" id="btnSpeakTafelSlow">${icons.snail(17)} <span>${escapeHtml(t('common.listenSlow'))}</span></button>
          </div>
        </div>
      </div>
    `;
  }

  function renderEinheiten() {
    const cat = UNIT_CONVERSIONS.find((c) => c.id === convCat) || UNIT_CONVERSIONS[0];
    const parsed = parseFloat(String(convVal).replace(',', '.'));
    const validNum = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    const baseUnit = cat.units.find((u) => u.key === convUnit) || cat.units[0];
    const inSmallest = validNum * baseUnit.factor;

    return `
      <div class="card p-card math-grid-bg" style="max-width:780px;margin-inline:auto">
        <h2>${escapeHtml(t('mathe.convH'))}</h2>
        ${renderPlHint(t('mathe.convHint'))}

        <div class="pill-tabs mt-2">
          ${UNIT_CONVERSIONS.map(
            (c) =>
              `<button type="button" class="btn btn--sm ${c.id === cat.id ? 'btn--primary' : 'btn--secondary'}" data-ccat="${c.id}">${escapeHtml(c.titleDe)}</button>`
          ).join('')}
        </div>

        <div class="row mt-3">
          <div style="flex:1;min-width:160px">
            <label class="small" style="font-weight:800" for="convInput">${escapeHtml(t('mathe.convValueLabel'))}</label>
            <input id="convInput" class="answer-input mt-1" inputmode="decimal" value="${escapeHtml(convVal)}" placeholder="${escapeHtml(t('mathe.convPh'))}" />
          </div>
          <div style="min-width:150px">
            <label class="small" style="font-weight:800" for="convSelect">${escapeHtml(t('mathe.convUnitLabel'))}</label>
            <select id="convSelect" class="answer-input mt-1" style="padding:0.86rem 0.9rem">
              ${cat.units.map((u) => `<option value="${u.key}" ${u.key === baseUnit.key ? 'selected' : ''}>${escapeHtml(u.label)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="beilagen-grid mt-3" id="convResults" style="grid-template-columns:repeat(auto-fit,minmax(145px,1fr))">
          ${cat.units
            .map((u) => {
              const out = inSmallest / u.factor;
              const isSrc = u.key === baseUnit.key;
              return `
                <div class="beilage-card" style="box-shadow:none;${isSrc ? 'border-color:var(--mathe);background:var(--mathe-soft)' : ''}">
                  <span class="small muted">${escapeHtml(u.label)}</span>
                  <strong style="font-family:var(--font-display);font-size:1.3rem;color:var(--mathe-dark);word-break:break-word">${formatUnitNum(out)}</strong>
                </div>
              `;
            })
            .join('')}
        </div>

        <div class="regel-card mt-3" style="margin-bottom:0">
          <strong>${escapeHtml(t('mathe.merkregel'))}</strong> ${escapeHtml(cat.tip)}
        </div>
      </div>
    `;
  }

  function submitBlitz() {
    if (!blitzItems || blitzFeedback) return;
    const q = blitzItems[blitzIdx];
    const clean = blitzInput.replace(/\s+/g, '');
    if (!clean) return;
    const ok = Number(clean) === q.answer;
    blitzFeedback = { ok, expected: q.answer, tip: q.tip };
    if (ok) {
      blitzCorrect += 1;
      blitzCombo += 1;
      blitzBestCombo = Math.max(blitzBestCombo, blitzCombo);
      playCorrect();
    } else {
      blitzCombo = 0;
      playWrong();
    }
    recordAnswer(ok, { points: ok ? 8 : 0 });
    render();
  }

  function nextBlitz() {
    blitzIdx += 1;
    blitzInput = '';
    blitzFeedback = null;
    if (blitzIdx >= blitzItems.length) {
      const res = recordKopfrechnenComplete(blitzCorrect, blitzItems.length);
      if (res.pct >= 70) {
        playFanfare();
        onConfetti?.();
      }
      if (res.bonus) onToast?.(t('mathe.blitzDoneToast', { N: res.bonus }), 'ok');
    }
    render();
  }

  function bind() {
    container.querySelectorAll('[data-mtab]').forEach((b) => {
      b.addEventListener('click', () => {
        stopSpeaking();
        tab = b.dataset.mtab;
        render();
      });
    });

    container.querySelector('#btnMatheMix')?.addEventListener('click', () => onStartUnit('__MIX__', niveauFilter));

    // Themen
    container.querySelectorAll('[data-mniv]').forEach((b) => {
      b.addEventListener('click', () => {
        niveauFilter = b.dataset.mniv;
        render();
      });
    });
    container.querySelectorAll('[data-mrule]').forEach((b) => {
      b.addEventListener('click', () => {
        openRuleId = openRuleId === b.dataset.mrule ? null : b.dataset.mrule;
        render();
      });
    });
    container.querySelector('#btnCloseMRule')?.addEventListener('click', () => {
      openRuleId = null;
      render();
    });
    container.querySelector('#btnSpeakMatheRule')?.addEventListener('click', (e) => {
      const u = MATHE_UNITS.find((x) => x.id === openRuleId);
      if (u?.rule?.audio) speakGerman(u.rule.audio, { rate: 0.9, button: e.currentTarget, onError: (m) => onToast?.(m, 'warn') });
    });
    container.querySelectorAll('[data-start-munit]').forEach((b) => {
      b.addEventListener('click', () => onStartUnit(b.dataset.startMunit, niveauFilter));
    });

    // Blitz
    container.querySelectorAll('[data-bmode]').forEach((b) => {
      b.addEventListener('click', () => { blitzMode = b.dataset.bmode; render(); });
    });
    container.querySelectorAll('[data-blvl]').forEach((b) => {
      b.addEventListener('click', () => { blitzLevel = Number(b.dataset.blvl); render(); });
    });
    const startBlitz = () => {
      blitzItems = generateKopfrechnen(blitzMode, blitzLevel, 10);
      blitzIdx = 0;
      blitzInput = '';
      blitzCorrect = 0;
      blitzCombo = 0;
      blitzBestCombo = 0;
      blitzFeedback = null;
      render();
    };
    container.querySelector('#btnStartBlitz')?.addEventListener('click', startBlitz);
    container.querySelector('#btnReplayBlitz')?.addEventListener('click', startBlitz);
    container.querySelector('#btnLobbyBlitz')?.addEventListener('click', () => {
      blitzItems = null;
      blitzFeedback = null;
      render();
    });

    const bf = container.querySelector('#blitzField');
    if (bf && !blitzFeedback) {
      bf.focus();
      bf.addEventListener('input', () => {
        bf.value = bf.value.replace(/[^\d]/g, '').slice(0, 7);
        blitzInput = bf.value;
        const ansSpan = container.querySelector('.blitz-expr__ans');
        if (ansSpan) ansSpan.textContent = blitzInput || '?';
        const chk = container.querySelector('#btnCheckBlitz');
        if (chk) chk.disabled = !blitzInput.trim();
      });
      bf.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && blitzInput.trim()) {
          e.preventDefault();
          submitBlitz();
        }
      });
    }

    container.querySelectorAll('[data-numkey]').forEach((b) => {
      b.addEventListener('click', () => {
        const k = b.dataset.numkey;
        if (k === 'C') blitzInput = '';
        else if (k === '⌫') blitzInput = blitzInput.slice(0, -1);
        else if (blitzInput.length < 7) blitzInput += k;
        const inp = container.querySelector('#blitzField');
        if (inp) inp.value = blitzInput;
        const ansSpan = container.querySelector('.blitz-expr__ans');
        if (ansSpan) ansSpan.textContent = blitzInput || '?';
        const chk = container.querySelector('#btnCheckBlitz');
        if (chk) chk.disabled = !blitzInput.trim();
      });
    });

    container.querySelector('#btnCheckBlitz')?.addEventListener('click', submitBlitz);
    container.querySelector('#btnNextBlitz')?.addEventListener('click', nextBlitz);
    container.querySelector('#btnSpeakBlitz')?.addEventListener('click', (e) => {
      const q = blitzItems?.[blitzIdx];
      if (q) speakGerman(q.tts, { rate: 0.9, button: e.currentTarget, onError: (m) => onToast?.(m, 'warn') });
    });

    // Stellenwerttafel
    container.querySelectorAll('[data-tinc]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.tinc);
        if (i === 0) {
          digits = [1, 0, 0, 0, 0, 0, 0];
        } else if (digits[i] < 9) {
          digits[i] += 1;
        }
        tafelStatus = null;
        render();
      });
    });
    container.querySelectorAll('[data-tdec]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.tdec);
        if (digits[i] > 0) digits[i] -= 1;
        tafelStatus = null;
        render();
      });
    });
    container.querySelector('#btnTafelRandom')?.addEventListener('click', () => {
      setTafelFromNumber(Math.floor(Math.random() * 980_000) + 1_200);
      tafelStatus = null;
      render();
    });
    container.querySelector('#btnTafelZero')?.addEventListener('click', () => {
      digits = [0, 0, 0, 0, 0, 0, 0];
      tafelStatus = null;
      render();
    });
    container.querySelector('#btnTafelChallenge')?.addEventListener('click', () => {
      // Friendly 4th grade challenge number (between 2 000 and 899 999)
      tafelGoal = Math.floor(Math.random() * 480_000) + 12_000;
      digits = [0, 0, 0, 0, 0, 0, 0];
      tafelStatus = null;
      render();
      speakGerman(numberToGerman(tafelGoal), { rate: 0.84 });
    });
    container.querySelector('#btnCancelGoal')?.addEventListener('click', () => {
      tafelGoal = null;
      tafelStatus = null;
      render();
    });
    container.querySelector('#btnSpeakGoal')?.addEventListener('click', (e) => {
      if (tafelGoal !== null) speakGerman(numberToGerman(tafelGoal), { rate: 0.82, button: e.currentTarget, onError: (m) => onToast?.(m, 'warn') });
    });
    container.querySelector('#btnCheckGoal')?.addEventListener('click', () => {
      if (currentTafelNumber() === tafelGoal) {
        tafelStatus = 'ok';
        playCorrect();
        recordAnswer(true);
        onConfetti?.();
      } else {
        tafelStatus = 'bad';
        playWrong();
      }
      render();
    });
    container.querySelector('#btnSpeakTafel')?.addEventListener('click', (e) => {
      speakGerman(numberToGerman(currentTafelNumber()), { rate: 0.88, button: e.currentTarget, onError: (m) => onToast?.(m, 'warn') });
    });
    container.querySelector('#btnSpeakTafelSlow')?.addEventListener('click', (e) => {
      speakGerman(numberToGerman(currentTafelNumber()), { rate: 0.65, button: e.currentTarget, onError: (m) => onToast?.(m, 'warn') });
    });

    // Einheiten-Rechner
    container.querySelectorAll('[data-ccat]').forEach((b) => {
      b.addEventListener('click', () => {
        convCat = b.dataset.ccat;
        const cat = UNIT_CONVERSIONS.find((c) => c.id === convCat);
        convVal = String(cat.defaultVal).replace('.', ',');
        convUnit = cat.defaultUnit;
        render();
      });
    });
    const convInp = container.querySelector('#convInput');
    const syncConv = () => {
      const cat = UNIT_CONVERSIONS.find((c) => c.id === convCat) || UNIT_CONVERSIONS[0];
      const parsed = parseFloat(String(convVal).replace(',', '.'));
      const validNum = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
      const baseUnit = cat.units.find((u) => u.key === convUnit) || cat.units[0];
      const inSmallest = validNum * baseUnit.factor;
      const grid = container.querySelector('#convResults');
      if (grid) {
        grid.innerHTML = cat.units
          .map((u) => {
            const out = inSmallest / u.factor;
            const isSrc = u.key === baseUnit.key;
            return `
              <div class="beilage-card" style="box-shadow:none;${isSrc ? 'border-color:var(--mathe);background:var(--mathe-soft)' : ''}">
                <span class="small muted">${escapeHtml(u.label)}</span>
                <strong style="font-family:var(--font-display);font-size:1.3rem;color:var(--mathe-dark);word-break:break-word">${formatUnitNum(out)}</strong>
              </div>
            `;
          })
          .join('');
      }
    };
    convInp?.addEventListener('input', () => {
      convVal = convInp.value;
      syncConv();
    });
    container.querySelector('#convSelect')?.addEventListener('change', (e) => {
      convUnit = e.target.value;
      syncConv();
    });
  }

  function onKey(e) {
    if (tab === 'blitz' && blitzItems && blitzFeedback && e.key === 'Enter') {
      e.preventDefault();
      nextBlitz();
    }
  }

  window.addEventListener('keydown', onKey);
  render();
  return () => {
    window.removeEventListener('keydown', onKey);
    stopSpeaking();
  };
}
