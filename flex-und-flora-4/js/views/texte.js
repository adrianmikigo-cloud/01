// Heft 4: Texte schreiben 4 — Haiku 5-7-5 Werkstatt, Fantasiegeschichte, Anleitung (ordering!), Bericht (W-Fragen), E-Mail

import {
  HAIKU_BANK,
  HAIKU_EXAMPLES,
  STORY_STARTERS,
  WORTFELD_HELPERS,
  ANLEITUNG_CHALLENGE,
  BERICHT_W_FRAGEN,
  EMAIL_TEMPLATE,
} from '../data/texte.js';
import { countLineSyllables } from '../core/syllables.js';
import { getState, saveWriting, deleteWriting } from '../core/store.js';
import { icons, escapeHtml, renderPlHint } from '../core/icons.js';
import { speakGerman, stopSpeaking } from '../core/speech.js';
import { playCorrect, playWrong, playFanfare } from '../core/sound.js';
import { t } from '../core/i18n.js';

const UMLAUTS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü', '„', '“'];

function analyzeText(text) {
  const clean = String(text || '').trim();
  const words = clean ? clean.split(/\s+/).filter(Boolean) : [];
  const sentences = clean ? clean.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean) : [];
  const startsUpper = sentences.length > 0 && sentences.every((s) => /^[A-ZÄÖÜ„"0-9]/.test(s));
  const endsPunct = /[.!?„“"]$/.test(clean);
  const openers = new Set(sentences.map((s) => (s.split(/\s+/)[0] || '').toLowerCase().replace(/[^a-zäöüß]/g, '')));
  const variedOpeners = sentences.length >= 3 && openers.size >= Math.min(3, sentences.length);
  const lower = clean.toLowerCase();
  const usedVivid = [...WORTFELD_HELPERS[0].words, ...WORTFELD_HELPERS[1].words].filter((w) =>
    lower.includes(w.slice(0, 5))
  );
  return {
    wordCount: words.length,
    sentenceCount: sentences.length,
    startsUpper,
    endsPunct,
    variedOpeners,
    usedVivid,
  };
}

function shuffledAnleitung() {
  const src = [...ANLEITUNG_CHALLENGE.correctOrder];
  // Deterministic non-sorted initial shuffle so the user actually solves it
  return [src[2], src[0], src[4], src[1], src[3]];
}

export function mountTexteView(container, { onToast, onConfetti }) {
  let tab = 'haiku'; // 'haiku' | 'geschichte' | 'anleitung' | 'bericht' | 'email'
  let haiku = { title: 'Mein Natur-Haiku', l1: '', l2: '', l3: '' };
  let activeHaikuField = 'l1';
  let story = { title: STORY_STARTERS[0].title, text: STORY_STARTERS[0].text + ' ' };
  let anleitungSteps = shuffledAnleitung();
  let anleitungChecked = false;
  let anleitungText = 'Zuerst \nDanach \nAnschließend \nZum Schluss ';
  let bericht = { title: 'Bericht: Unser Fahrrad-Parcours', wer: '', was: '', wann: '', wo: '', wie: '', warum: '' };
  let email = {
    subject: EMAIL_TEMPLATE.subject,
    text: `${EMAIL_TEMPLATE.greeting}\n\n${EMAIL_TEMPLATE.body}\n\n${EMAIL_TEMPLATE.closing}`,
  };

  function insertUmlaut(el, ch) {
    if (!el) return;
    const s = el.selectionStart ?? el.value.length;
    const e = el.selectionEnd ?? el.value.length;
    el.value = el.value.slice(0, s) + ch + el.value.slice(e);
    el.focus();
    el.setSelectionRange(s + ch.length, s + ch.length);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function downloadTxt(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function renderUmlautBar(targetId) {
    return `
      <div class="umlaut-bar">
        <span class="umlaut-bar__lbl">${escapeHtml(t('quiz.charsDE'))}:</span>
        ${UMLAUTS.map((u) => `<button type="button" class="umlaut-key" data-insert-to="${targetId}" data-char="${escapeHtml(u)}">${escapeHtml(u)}</button>`).join('')}
      </div>
    `;
  }

  function renderSyllableBubbles(count, target) {
    const bubbles = [];
    const max = Math.max(target, Math.min(count, target + 3));
    for (let i = 1; i <= max; i++) {
      let cls = 'syllable-bubble';
      if (i <= count) {
        if (count === target) cls += ' is-perfect';
        else if (count > target) cls += ' is-over';
        else cls += ' is-filled';
      }
      bubbles.push(`<span class="${cls}"></span>`);
    }
    const status = count === target ? t('texte.perfectStatus') : count > target ? `${count}/${target} ${t('texte.tooMany')}` : `${count}/${target}`;
    return `<span class="row" style="gap:0.45rem"><span class="syllable-bubbles" aria-hidden="true">${bubbles.join('')}</span><span style="color:${count === target ? 'var(--ok)' : count > target ? 'var(--err)' : 'var(--ink-muted)'}">${status}</span></span>`;
  }

  function renderTabBody() {
    if (tab === 'haiku') {
      const c1 = countLineSyllables(haiku.l1);
      const c2 = countLineSyllables(haiku.l2);
      const c3 = countLineSyllables(haiku.l3);
      const perfect = c1 === 5 && c2 === 7 && c3 === 5;
      return `
        <div class="workshop-grid">
          <div class="card p-card">
            <div class="row-between">
              <div>
                <h2>${t('texte.haikuH')}</h2>
                ${renderPlHint(t('texte.haikuHint'))}
              </div>
              <button type="button" class="tts-btn" id="btnSpeakHaiku">${icons.speaker(16)} <span>${escapeHtml(t('common.listen'))}</span></button>
            </div>

            <div class="mt-2">
              <label class="small" style="font-weight:800" for="haikuTitle">${escapeHtml(t('texte.headlineLabel'))}</label>
              <input id="haikuTitle" class="answer-input mt-1" style="font-size:1rem;padding:0.55rem 0.85rem" value="${escapeHtml(haiku.title)}" />
            </div>

            <div class="mt-2">
              <div class="haiku-row">
                <div class="haiku-row__head">
                  <label for="haikuL1">${escapeHtml(t('texte.line1'))}</label>
                  <span id="sylL1">${renderSyllableBubbles(c1, 5)}</span>
                </div>
                <input id="haikuL1" class="answer-input" placeholder="${escapeHtml(t('texte.ph1'))}" value="${escapeHtml(haiku.l1)}" />
              </div>

              <div class="haiku-row">
                <div class="haiku-row__head">
                  <label for="haikuL2">${escapeHtml(t('texte.line2'))}</label>
                  <span id="sylL2">${renderSyllableBubbles(c2, 7)}</span>
                </div>
                <input id="haikuL2" class="answer-input" placeholder="${escapeHtml(t('texte.ph2'))}" value="${escapeHtml(haiku.l2)}" />
              </div>

              <div class="haiku-row">
                <div class="haiku-row__head">
                  <label for="haikuL3">${escapeHtml(t('texte.line3'))}</label>
                  <span id="sylL3">${renderSyllableBubbles(c3, 5)}</span>
                </div>
                <input id="haikuL3" class="answer-input" placeholder="${escapeHtml(t('texte.ph3'))}" value="${escapeHtml(haiku.l3)}" />
              </div>
            </div>

            ${renderUmlautBar('__ACTIVE_HAIKU__')}

            <div id="haikuStatus" class="feedback ${perfect ? 'feedback--ok' : ''}" style="${perfect ? '' : 'background:var(--texte-soft);border-color:var(--texte-border);color:var(--texte-dark)'}">
              ${perfect
                ? t('texte.haikuPerfect')
                : t('texte.haikuSyllableTip')}
            </div>

            <div class="row mt-2">
              <button type="button" class="btn btn--primary" id="btnSaveHaiku">${icons.check(17)} <span>${escapeHtml(t('texte.savePortfolio4'))}</span></button>
              <button type="button" class="btn btn--secondary btn--sm" data-load-example="0">${escapeHtml(t('texte.example1'))}</button>
              <button type="button" class="btn btn--secondary btn--sm" data-load-example="1">${escapeHtml(t('texte.example2'))}</button>
            </div>
          </div>

          <aside class="card p-card">
            <h3>${escapeHtml(t('texte.treasureH'))}</h3>
            ${renderPlHint(t('texte.treasureHint'))}
            <div class="chip-bank mt-2">
              ${HAIKU_BANK.map(
                (w) =>
                  `<button type="button" class="word-chip" data-haiku-word="${escapeHtml(w.de)}" title="${escapeHtml(w.pl)}">${escapeHtml(w.de)} <span class="pl-hint" style="font-size:0.74rem">(${escapeHtml(w.pl)})</span></button>`
              ).join('')}
            </div>
            <p class="small muted mt-2">
              ${t('texte.syllableNote')}
            </p>
          </aside>
        </div>
      `;
    }

    if (tab === 'geschichte') {
      const a = analyzeText(story.text);
      return `
        <div class="workshop-grid">
          <div class="card p-card">
            <div class="row-between">
              <div>
                <h2>${escapeHtml(t('texte.storyH'))}</h2>
                ${renderPlHint(t('texte.storyHint'))}
              </div>
              <button type="button" class="tts-btn" id="btnSpeakStory">${icons.speaker(16)} <span>${escapeHtml(t('common.listen'))}</span></button>
            </div>

            <div class="pill-tabs mt-2">
              ${STORY_STARTERS.map(
                (s) =>
                  `<button type="button" class="btn btn--sm btn--soft" data-story-starter="${s.id}">📖 ${escapeHtml(s.title)}</button>`
              ).join('')}
            </div>

            <div class="mt-2">
              <label class="small" style="font-weight:800" for="storyTitle">${escapeHtml(t('texte.headlineLabel'))}</label>
              <input id="storyTitle" class="answer-input mt-1" style="font-size:1rem;padding:0.52rem 0.85rem" value="${escapeHtml(story.title)}" />
            </div>

            <div class="mt-2">
              <label class="sr-only" for="storyArea">${escapeHtml(t('texte.storyAreaLabel'))}</label>
              <textarea id="storyArea" class="lined-paper" rows="8">${escapeHtml(story.text)}</textarea>
            </div>

            ${renderUmlautBar('storyArea')}

            <div class="row mt-2">
              <button type="button" class="btn btn--primary" id="btnSaveStory">${icons.check(17)} <span>${escapeHtml(t('texte.save4'))}</span></button>
              <button type="button" class="btn btn--secondary btn--sm" id="btnExportStory">${icons.download(15)} <span>${escapeHtml(t('texte.exportTxt'))}</span></button>
            </div>
          </div>

          <aside class="stack">
            <div class="card p-card">
              <h3>${escapeHtml(t('texte.revisionH'))}</h3>
              ${renderPlHint(t('texte.revisionHint'))}
              <div class="check-list" id="storyChecks">
                <div class="check-item ${a.wordCount >= 35 ? 'is-done' : ''}">${a.wordCount >= 35 ? '✓' : '○'} ${escapeHtml(t('texte.check35', { N: a.wordCount }))}</div>
                <div class="check-item ${a.startsUpper ? 'is-done' : ''}">${a.startsUpper ? '✓' : '○'} ${escapeHtml(t('texte.checkUpper'))}</div>
                <div class="check-item ${a.endsPunct ? 'is-done' : ''}">${a.endsPunct ? '✓' : '○'} ${escapeHtml(t('texte.checkPunct'))}</div>
                <div class="check-item ${a.variedOpeners ? 'is-done' : ''}">${a.variedOpeners ? '✓' : '○'} ${escapeHtml(t('texte.checkVaried'))}</div>
                <div class="check-item ${a.usedVivid.length >= 1 ? 'is-done' : ''}">${a.usedVivid.length >= 1 ? '✓' : '○'} ${escapeHtml(t('texte.checkVerbs', { N: a.usedVivid.length }))}</div>
              </div>
            </div>

            <div class="card p-card">
              <h3>${escapeHtml(t('texte.wortfeldH'))}</h3>
              ${WORTFELD_HELPERS.slice(0, 3)
                .map(
                  (g) => `
                  <div class="mt-1">
                    <div class="small" style="font-weight:800;color:var(--texte-dark)">${escapeHtml(g.group)}</div>
                    <div class="chip-bank">
                      ${g.words.map((w) => `<button type="button" class="word-chip" data-append-story="${escapeHtml(w)}">${escapeHtml(w)}</button>`).join('')}
                    </div>
                  </div>
                `
                )
                .join('')}
            </div>
          </aside>
        </div>
      `;
    }

    if (tab === 'anleitung') {
      const correctIds = ANLEITUNG_CHALLENGE.correctOrder.map((s) => s.id);
      const allRight = anleitungSteps.every((s, i) => s.id === correctIds[i]);
      return `
        <div class="workshop-grid">
          <div class="card p-card">
            <h2>${escapeHtml(t('texte.orderH', { T: ANLEITUNG_CHALLENGE.titleDe }))}</h2>
            ${renderPlHint(ANLEITUNG_CHALLENGE.titlePl)}
            <div class="order-list">
              ${anleitungSteps
                .map((step, i) => {
                  let cls = 'order-row';
                  if (anleitungChecked) cls += step.id === correctIds[i] ? ' is-ok' : ' is-bad';
                  return `
                    <div class="${cls}">
                      <span><strong style="color:var(--texte-dark)">${i + 1}.</strong> ${escapeHtml(step.text)}</span>
                      <span class="order-row__btns">
                        <button type="button" class="icon-btn" style="width:32px;height:32px" data-move-step="${i}" data-dir="-1" aria-label="${escapeHtml(t('texte.upAria'))}" ${i === 0 ? 'disabled' : ''}>${icons.up(15)}</button>
                        <button type="button" class="icon-btn" style="width:32px;height:32px" data-move-step="${i}" data-dir="1" aria-label="${escapeHtml(t('texte.downAria'))}" ${i === anleitungSteps.length - 1 ? 'disabled' : ''}>${icons.down(15)}</button>
                      </span>
                    </div>
                  `;
                })
                .join('')}
            </div>
            ${anleitungChecked
              ? `<div class="feedback ${allRight ? 'feedback--ok' : 'feedback--err'}">
                   ${allRight ? t('texte.orderPerfect') : escapeHtml(t('texte.orderNotYet'))}
                 </div>`
              : ''}
            <div class="row mt-2">
              <button type="button" class="btn btn--primary" id="btnCheckOrder">${icons.check(17)} <span>${escapeHtml(t('texte.checkOrder'))}</span></button>
              <button type="button" class="btn btn--secondary btn--sm" id="btnShuffleOrder">${icons.rotate(15)} <span>${escapeHtml(t('texte.reshuffle'))}</span></button>
            </div>
          </div>

          <div class="card p-card">
            <h3>${escapeHtml(t('texte.ownAnleitungH'))}</h3>
            ${renderPlHint(t('texte.ownAnleitungHint'))}
            <div class="chip-bank mt-1">
              ${WORTFELD_HELPERS[3].words.map((w) => `<button type="button" class="word-chip" data-append-anl="${escapeHtml(w)}">${escapeHtml(w)}</button>`).join('')}
            </div>
            <textarea id="anlArea" class="lined-paper mt-2" rows="6">${escapeHtml(anleitungText)}</textarea>
            ${renderUmlautBar('anlArea')}
            <div class="row mt-2">
              <button type="button" class="btn btn--primary btn--sm" id="btnSaveAnl">${icons.check(16)} <span>${escapeHtml(t('texte.save4'))}</span></button>
            </div>
          </div>
        </div>
      `;
    }

    if (tab === 'bericht') {
      const filled = BERICHT_W_FRAGEN.filter((f) => (bericht[f.key] || '').trim().length > 2).length;
      const preview = BERICHT_W_FRAGEN.map((f) => (bericht[f.key] || '').trim()).filter(Boolean).join('. ') + (filled ? '.' : '');
      return `
        <div class="workshop-grid">
          <div class="card p-card">
            <h2>${escapeHtml(t('texte.berichtH'))}</h2>
            ${renderPlHint(t('texte.berichtHint'))}
            <div class="stack-sm mt-2">
              <div>
                <label class="small" style="font-weight:800" for="berTitle">${escapeHtml(t('texte.headlineLabel'))}</label>
                <input id="berTitle" class="answer-input" style="font-size:1rem;padding:0.5rem 0.8rem" value="${escapeHtml(bericht.title)}" />
              </div>
              ${BERICHT_W_FRAGEN.map(
                (f) => `
                <div>
                  <label class="small" style="font-weight:800" for="wf-${f.key}">
                    <span style="color:var(--texte-dark)">${f.q}</span>
                    <span class="pl-hint">(${escapeHtml(f.pl)})</span>
                  </label>
                  <input id="wf-${f.key}" data-wf="${f.key}" class="answer-input" style="font-size:0.96rem;padding:0.48rem 0.8rem" placeholder="${escapeHtml(f.sample)}" value="${escapeHtml(bericht[f.key])}" />
                </div>
              `
              ).join('')}
            </div>
            <div class="row mt-2">
              <button type="button" class="btn btn--primary" id="btnSaveBericht" ${filled < 3 ? 'disabled' : ''}>${icons.check(17)} <span>${escapeHtml(t('texte.saveBericht'))}</span></button>
              <button type="button" class="btn btn--secondary btn--sm" id="btnFillBericht">${escapeHtml(t('texte.fillExample'))}</button>
            </div>
          </div>

          <aside class="card p-card">
            <div class="row-between">
              <h3 id="berichtCountHead">${escapeHtml(t('texte.previewH', { N: filled }))}</h3>
              <button type="button" class="tts-btn" id="btnSpeakBericht">${icons.speaker(15)} <span>${escapeHtml(t('texte.listen'))}</span></button>
            </div>
            <div class="mt-2" style="background:var(--bg-warm);border:1.5px solid var(--border);border-radius:var(--r-md);padding:1rem;min-height:140px">
              <h4 id="berichtPrevTitle" style="margin-bottom:0.45rem">${escapeHtml(bericht.title || t('texte.myBericht'))}</h4>
              <p id="berichtPrevBody">${preview ? escapeHtml(preview.replace(/\.\./g, '.')) : `<span class="muted">${escapeHtml(t('texte.fillLeft'))}</span>`}</p>
            </div>
          </aside>
        </div>
      `;
    }

    // E-Mail tab
    return `
      <div class="card p-card" style="max-width:760px;margin-inline:auto">
        <div class="row-between">
          <div>
            <h2>${escapeHtml(t('texte.emailH'))}</h2>
            ${renderPlHint(t('texte.emailHint'))}
          </div>
          <button type="button" class="tts-btn" id="btnSpeakEmail">${icons.speaker(16)} <span>${escapeHtml(t('common.listen'))}</span></button>
        </div>
        <div class="mt-2">
          <label class="small" style="font-weight:800" for="emailSubj">${escapeHtml(t('texte.subjectLabel'))}</label>
          <input id="emailSubj" class="answer-input mt-1" style="font-size:1rem;padding:0.55rem 0.85rem" value="${escapeHtml(email.subject)}" />
        </div>
        <div class="mt-2">
          <label class="small" style="font-weight:800" for="emailBody">${escapeHtml(t('texte.messageLabel'))}</label>
          <textarea id="emailBody" class="lined-paper mt-1" rows="7">${escapeHtml(email.text)}</textarea>
        </div>
        ${renderUmlautBar('emailBody')}
        <div class="row mt-2">
          <button type="button" class="btn btn--primary" id="btnSaveEmail">${icons.check(17)} <span>${escapeHtml(t('texte.saveEmail'))}</span></button>
          <button type="button" class="btn btn--secondary btn--sm" id="btnExportEmail">${icons.download(15)} <span>${escapeHtml(t('texte.exportTxt'))}</span></button>
        </div>
      </div>
    `;
  }

  function render() {
    const st = getState();
    container.innerHTML = `
      <div class="container view-enter" data-heft="texte">
        <div class="heft-banner">
          <div>
            <a href="#home" class="heft-banner__crumb">${icons.arrowLeft(15)} <span>${escapeHtml(t('common.backHome'))}</span></a>
            <h1 class="heft-banner__title">${escapeHtml(t('texte.title'))}</h1>
            <p class="muted mt-1">
              ${escapeHtml(t('texte.desc'))}
              ${renderPlHint(t('texte.descHint'))}
            </p>
          </div>
          <div class="heft-banner__meta">
            <span class="stat-pill"><span class="stat-pill__icon">★</span> ${escapeHtml(t('texte.savedCount', { N: st.writings.length }))}</span>
          </div>
        </div>

        <div class="pill-tabs" style="margin-bottom:1.15rem">
          ${[
            { id: 'haiku', label: t('texte.tabHaiku') },
            { id: 'geschichte', label: t('texte.tabStory') },
            { id: 'anleitung', label: t('texte.tabAnleitung') },
            { id: 'bericht', label: t('texte.tabBericht') },
            { id: 'email', label: t('texte.tabEmail') },
          ]
            .map((f) => `<button type="button" class="pill-tab ${tab === f.id ? 'is-active' : ''}" data-wt="${f.id}">${escapeHtml(f.label)}</button>`)
            .join('')}
        </div>

        ${renderTabBody()}

        ${st.writings.length
          ? `
            <section class="mt-3">
              <div class="section-head">
                <div>
                  <p class="section-head__eyebrow">${escapeHtml(t('texte.collectionEyebrow'))}</p>
                  <h2 class="section-head__title">${escapeHtml(t('texte.collectionTitle', { N: st.writings.length }))}</h2>
                </div>
              </div>
              <div class="units-grid">
                ${st.writings
                  .map(
                    (w) => `
                    <article class="card p-card" style="display:flex;flex-direction:column;gap:0.5rem">
                      <div class="row-between">
                        <span class="unit-card__code">${escapeHtml(w.typeLabel)}</span>
                        <span class="small muted">${escapeHtml(w.date)}</span>
                      </div>
                      <h3>${escapeHtml(w.title)}</h3>
                      <p class="small" style="white-space:pre-line;background:var(--bg-warm);padding:0.6rem;border-radius:10px;border:1px solid var(--border)">${escapeHtml(w.content)}</p>
                      <div class="row" style="margin-top:auto">
                        <button type="button" class="btn btn--secondary btn--sm" data-read-saved="${w.id}">${icons.speaker(14)} <span>${escapeHtml(t('texte.listen'))}</span></button>
                        <button type="button" class="btn btn--secondary btn--sm" data-dl-saved="${w.id}">${icons.download(14)}</button>
                        <button type="button" class="btn btn--danger btn--sm" data-del-saved="${w.id}" aria-label="${escapeHtml(t('texte.delAria'))}">${icons.trash(14)}</button>
                      </div>
                    </article>
                  `
                  )
                  .join('')}
              </div>
            </section>
          `
          : ''}
      </div>
    `;

    bind();
  }

  function bind() {
    container.querySelectorAll('[data-wt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopSpeaking();
        tab = btn.dataset.wt;
        render();
      });
    });

    // Umlaut bar clicks
    container.querySelectorAll('[data-insert-to]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId =
          btn.dataset.insertTo === '__ACTIVE_HAIKU__'
            ? activeHaikuField === 'l1'
              ? 'haikuL1'
              : activeHaikuField === 'l2'
                ? 'haikuL2'
                : 'haikuL3'
            : btn.dataset.insertTo;
        insertUmlaut(container.querySelector(`#${targetId}`), btn.dataset.char);
      });
    });

    // Haiku live updates without losing cursor focus
    const updateHaikuIndicators = () => {
      const c1 = countLineSyllables(haiku.l1);
      const c2 = countLineSyllables(haiku.l2);
      const c3 = countLineSyllables(haiku.l3);
      const s1 = container.querySelector('#sylL1');
      const s2 = container.querySelector('#sylL2');
      const s3 = container.querySelector('#sylL3');
      if (s1) s1.innerHTML = renderSyllableBubbles(c1, 5);
      if (s2) s2.innerHTML = renderSyllableBubbles(c2, 7);
      if (s3) s3.innerHTML = renderSyllableBubbles(c3, 5);
      const box = container.querySelector('#haikuStatus');
      if (box) {
        const perf = c1 === 5 && c2 === 7 && c3 === 5;
        box.className = `feedback ${perf ? 'feedback--ok' : ''}`;
        box.style.cssText = perf ? '' : 'background:var(--texte-soft);border-color:var(--texte-border);color:var(--texte-dark)';
        box.innerHTML = perf
          ? t('texte.haikuPerfect')
          : t('texte.haikuSyllableTip');
      }
    };

    container.querySelector('#haikuTitle')?.addEventListener('input', (e) => { haiku.title = e.target.value; });
    ['l1', 'l2', 'l3'].forEach((k) => {
      const id = `#haiku${k.toUpperCase()}`;
      const el = container.querySelector(id);
      if (!el) return;
      el.addEventListener('focus', () => { activeHaikuField = k; });
      el.addEventListener('input', () => {
        haiku[k] = el.value;
        updateHaikuIndicators();
      });
    });

    container.querySelectorAll('[data-haiku-word]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = btn.dataset.haikuWord;
        const cur = haiku[activeHaikuField].trim();
        haiku[activeHaikuField] = cur ? `${cur} ${w}` : w;
        const el = container.querySelector(`#haiku${activeHaikuField.toUpperCase()}`);
        if (el) {
          el.value = haiku[activeHaikuField];
          el.focus();
        }
        updateHaikuIndicators();
      });
    });

    container.querySelectorAll('[data-load-example]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ex = HAIKU_EXAMPLES[Number(btn.dataset.loadExample)];
        haiku = { ...ex };
        render();
      });
    });

    container.querySelector('#btnSpeakHaiku')?.addEventListener('click', (e) => {
      const full = [haiku.l1, haiku.l2, haiku.l3].filter(Boolean).join('. ');
      if (!full) return onToast?.(t('texte.toastHaikuLine'), 'warn');
      speakGerman(full, { rate: 0.85, button: e.currentTarget, onError: (m) => onToast?.(m, 'warn') });
    });

    container.querySelector('#btnSaveHaiku')?.addEventListener('click', () => {
      const content = [haiku.l1.trim(), haiku.l2.trim(), haiku.l3.trim()].filter(Boolean).join('\n');
      if (!content) return onToast?.(t('texte.toastHaikuEmpty'), 'warn');
      saveWriting({ type: 'haiku', typeLabel: 'Haiku', title: haiku.title || t('texte.myHaiku'), content });
      playFanfare();
      onConfetti?.();
      onToast?.(t('texte.toastHaikuSaved'), 'ok');
      render();
    });

    // Story events
    container.querySelectorAll('[data-story-starter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = STORY_STARTERS.find((x) => x.id === btn.dataset.storyStarter);
        if (s) {
          story = { title: s.title, text: s.text + ' ' };
          render();
        }
      });
    });

    container.querySelector('#storyTitle')?.addEventListener('input', (e) => { story.title = e.target.value; });
    container.querySelector('#storyArea')?.addEventListener('input', (e) => {
      story.text = e.target.value;
      const a = analyzeText(story.text);
      const box = container.querySelector('#storyChecks');
      if (box) {
        box.innerHTML = `
          <div class="check-item ${a.wordCount >= 35 ? 'is-done' : ''}">${a.wordCount >= 35 ? '✓' : '○'} ${escapeHtml(t('texte.check35', { N: a.wordCount }))}</div>
          <div class="check-item ${a.startsUpper ? 'is-done' : ''}">${a.startsUpper ? '✓' : '○'} ${escapeHtml(t('texte.checkUpper'))}</div>
          <div class="check-item ${a.endsPunct ? 'is-done' : ''}">${a.endsPunct ? '✓' : '○'} ${escapeHtml(t('texte.checkPunct'))}</div>
          <div class="check-item ${a.variedOpeners ? 'is-done' : ''}">${a.variedOpeners ? '✓' : '○'} ${escapeHtml(t('texte.checkVaried'))}</div>
          <div class="check-item ${a.usedVivid.length >= 1 ? 'is-done' : ''}">${a.usedVivid.length >= 1 ? '✓' : '○'} ${escapeHtml(t('texte.checkVerbs', { N: a.usedVivid.length }))}</div>
        `;
      }
    });

    container.querySelectorAll('[data-append-story]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const el = container.querySelector('#storyArea');
        insertUmlaut(el, (el.value.endsWith(' ') || !el.value ? '' : ' ') + btn.dataset.appendStory + ' ');
      });
    });

    container.querySelector('#btnSpeakStory')?.addEventListener('click', (e) => {
      speakGerman(story.text, { rate: 0.9, button: e.currentTarget, onError: (m) => onToast?.(m, 'warn') });
    });

    container.querySelector('#btnSaveStory')?.addEventListener('click', () => {
      if (story.text.trim().length < 20) return onToast?.(t('texte.toastStoryShort'), 'warn');
      saveWriting({ type: 'geschichte', typeLabel: 'Geschichte', title: story.title, content: story.text });
      playFanfare();
      onToast?.(t('texte.toastStorySaved'), 'ok');
      render();
    });

    container.querySelector('#btnExportStory')?.addEventListener('click', () => {
      downloadTxt(`${(story.title || 'geschichte').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`, `${story.title}\n\n${story.text}`);
    });

    // Anleitung events
    container.querySelectorAll('[data-move-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.moveStep);
        const dir = Number(btn.dataset.dir);
        const j = i + dir;
        if (j < 0 || j >= anleitungSteps.length) return;
        [anleitungSteps[i], anleitungSteps[j]] = [anleitungSteps[j], anleitungSteps[i]];
        anleitungChecked = false;
        render();
      });
    });

    container.querySelector('#btnCheckOrder')?.addEventListener('click', () => {
      anleitungChecked = true;
      const correctIds = ANLEITUNG_CHALLENGE.correctOrder.map((s) => s.id);
      const ok = anleitungSteps.every((s, i) => s.id === correctIds[i]);
      if (ok) {
        playCorrect();
        onConfetti?.();
        onToast?.(t('texte.toastOrderOk'), 'ok');
      } else {
        playWrong();
      }
      render();
    });

    container.querySelector('#btnShuffleOrder')?.addEventListener('click', () => {
      anleitungSteps = shuffledAnleitung();
      anleitungChecked = false;
      render();
    });

    container.querySelector('#anlArea')?.addEventListener('input', (e) => { anleitungText = e.target.value; });
    container.querySelectorAll('[data-append-anl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const el = container.querySelector('#anlArea');
        insertUmlaut(el, `${btn.dataset.appendAnl} `);
      });
    });
    container.querySelector('#btnSaveAnl')?.addEventListener('click', () => {
      if (anleitungText.trim().length < 20) return onToast?.(t('texte.toastAnlShort'), 'warn');
      saveWriting({ type: 'anleitung', typeLabel: 'Anleitung', title: t('texte.myAnleitung'), content: anleitungText });
      playCorrect();
      onToast?.(t('texte.toastAnlSaved'), 'ok');
      render();
    });

    // Bericht events (live preview + enable save button while typing)
    const syncBerichtPreview = () => {
      const filled = BERICHT_W_FRAGEN.filter((f) => (bericht[f.key] || '').trim().length > 2).length;
      const preview = BERICHT_W_FRAGEN.map((f) => (bericht[f.key] || '').trim()).filter(Boolean).join('. ') + (filled ? '.' : '');
      const head = container.querySelector('#berichtCountHead');
      if (head) head.textContent = t('texte.previewH', { N: filled });
      const tEl = container.querySelector('#berichtPrevTitle');
      if (tEl) tEl.textContent = bericht.title || t('texte.myBericht');
      const bEl = container.querySelector('#berichtPrevBody');
      if (bEl) {
        bEl.innerHTML = preview
          ? escapeHtml(preview.replace(/\.\./g, '.'))
          : `<span class="muted">${escapeHtml(t('texte.fillLeft'))}</span>`;
      }
      const saveBtn = container.querySelector('#btnSaveBericht');
      if (saveBtn) saveBtn.disabled = filled < 3;
    };
    container.querySelector('#berTitle')?.addEventListener('input', (e) => {
      bericht.title = e.target.value;
      syncBerichtPreview();
    });
    container.querySelectorAll('[data-wf]').forEach((el) => {
      el.addEventListener('input', () => {
        bericht[el.dataset.wf] = el.value;
        syncBerichtPreview();
      });
    });
    container.querySelector('#btnFillBericht')?.addEventListener('click', () => {
      BERICHT_W_FRAGEN.forEach((f) => { bericht[f.key] = f.sample; });
      render();
    });
    container.querySelector('#btnSpeakBericht')?.addEventListener('click', (e) => {
      const txt = BERICHT_W_FRAGEN.map((f) => bericht[f.key]).filter(Boolean).join('. ');
      if (!txt) return onToast?.(t('texte.toastFillW'), 'warn');
      speakGerman(txt, { rate: 0.9, button: e.currentTarget, onError: (m) => onToast?.(m, 'warn') });
    });
    container.querySelector('#btnSaveBericht')?.addEventListener('click', () => {
      const content = BERICHT_W_FRAGEN.map((f) => (bericht[f.key] || '').trim()).filter(Boolean).join('. ').replace(/\.\./g, '.') + '.';
      saveWriting({ type: 'bericht', typeLabel: 'Bericht', title: bericht.title || t('texte.myBericht'), content });
      playFanfare();
      onToast?.(t('texte.toastBerichtSaved'), 'ok');
      render();
    });

    // Email events
    container.querySelector('#emailSubj')?.addEventListener('input', (e) => { email.subject = e.target.value; });
    container.querySelector('#emailBody')?.addEventListener('input', (e) => { email.text = e.target.value; });
    container.querySelector('#btnSpeakEmail')?.addEventListener('click', (e) => {
      speakGerman(email.text, { rate: 0.9, button: e.currentTarget, onError: (m) => onToast?.(m, 'warn') });
    });
    container.querySelector('#btnSaveEmail')?.addEventListener('click', () => {
      saveWriting({ type: 'email', typeLabel: 'E-Mail', title: email.subject || t('texte.myEmail'), content: email.text });
      playCorrect();
      onToast?.(t('texte.toastEmailSaved'), 'ok');
      render();
    });
    container.querySelector('#btnExportEmail')?.addEventListener('click', () => {
      downloadTxt('meine-email.txt', `Betreff: ${email.subject}\n\n${email.text}`);
    });

    // Saved writings actions
    const st = getState();
    container.querySelectorAll('[data-read-saved]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = st.writings.find((x) => x.id === btn.dataset.readSaved);
        if (w) speakGerman(`${w.title}. ${w.content}`, { rate: 0.9, button: btn, onError: (m) => onToast?.(m, 'warn') });
      });
    });
    container.querySelectorAll('[data-dl-saved]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = st.writings.find((x) => x.id === btn.dataset.dlSaved);
        if (w) downloadTxt(`${w.type}-${w.date}.txt`, `${w.title}\n\n${w.content}`);
      });
    });
    container.querySelectorAll('[data-del-saved]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deleteWriting(btn.dataset.delSaved);
        onToast?.(t('texte.toastDeleted'));
        render();
      });
    });
  }

  render();
  return () => stopSpeaking();
}
