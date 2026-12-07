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
        <span class="umlaut-bar__lbl">Zeichen DE:</span>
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
    const status = count === target ? '✓ Perfekt!' : count > target ? `${count}/${target} (za dużo)` : `${count}/${target}`;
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
                <h2>🌸 Haiku-Werkstatt (5 – 7 – 5 Silben)</h2>
                ${renderPlHint('Japoński krótki wiersz o przyrodzie — 3 wersy, bez rymów: 5, 7 i 5 sylab!')}
              </div>
              <button type="button" class="tts-btn" id="btnSpeakHaiku">${icons.speaker(16)} <span>Vorlesen</span></button>
            </div>

            <div class="mt-2">
              <label class="small" style="font-weight:800" for="haikuTitle">Überschrift / Tytuł</label>
              <input id="haikuTitle" class="answer-input mt-1" style="font-size:1rem;padding:0.55rem 0.85rem" value="${escapeHtml(haiku.title)}" />
            </div>

            <div class="mt-2">
              <div class="haiku-row">
                <div class="haiku-row__head">
                  <label for="haikuL1">1. Zeile (5 Silben)</label>
                  <span id="sylL1">${renderSyllableBubbles(c1, 5)}</span>
                </div>
                <input id="haikuL1" class="answer-input" placeholder="z. B. Leiser Herbstwind weht" value="${escapeHtml(haiku.l1)}" />
              </div>

              <div class="haiku-row">
                <div class="haiku-row__head">
                  <label for="haikuL2">2. Zeile (7 Silben)</label>
                  <span id="sylL2">${renderSyllableBubbles(c2, 7)}</span>
                </div>
                <input id="haikuL2" class="answer-input" placeholder="z. B. bunte Blätter tanzen sacht" value="${escapeHtml(haiku.l2)}" />
              </div>

              <div class="haiku-row">
                <div class="haiku-row__head">
                  <label for="haikuL3">3. Zeile (5 Silben)</label>
                  <span id="sylL3">${renderSyllableBubbles(c3, 5)}</span>
                </div>
                <input id="haikuL3" class="answer-input" placeholder="z. B. Ruhe im Garten" value="${escapeHtml(haiku.l3)}" />
              </div>
            </div>

            ${renderUmlautBar('__ACTIVE_HAIKU__')}

            <div id="haikuStatus" class="feedback ${perfect ? 'feedback--ok' : ''}" style="${perfect ? '' : 'background:var(--texte-soft);border-color:var(--texte-border);color:var(--texte-dark)'}">
              ${perfect
                ? '<strong>★ Perfektes Haiku (5 – 7 – 5)!</strong> Jetzt anhören und im Portfolio speichern!'
                : '<span>Klopfe jede Silbe mit der Hand mit (z. B. <em>Som-mer-wind</em> = 3 Silben).</span>'}
            </div>

            <div class="row mt-2">
              <button type="button" class="btn btn--primary" id="btnSaveHaiku">${icons.check(17)} <span>Im Portfolio speichern (+4 ★)</span></button>
              <button type="button" class="btn btn--secondary btn--sm" data-load-example="0">Beispiel 1: Herbst</button>
              <button type="button" class="btn btn--secondary btn--sm" data-load-example="1">Beispiel 2: Fluss</button>
            </div>
          </div>

          <aside class="card p-card">
            <h3>🌿 Wörter-Schatzkiste (klicke zum Einfügen!)</h3>
            ${renderPlHint('Kliknij zwrot, aby dodać go do aktywnego wersu Haiku:')}
            <div class="chip-bank mt-2">
              ${HAIKU_BANK.map(
                (w) =>
                  `<button type="button" class="word-chip" data-haiku-word="${escapeHtml(w.de)}" title="${escapeHtml(w.pl)}">${escapeHtml(w.de)} <span class="pl-hint" style="font-size:0.74rem">(${escapeHtml(w.pl)})</span></button>`
              ).join('')}
            </div>
            <p class="small muted mt-2">
              * Licznik sylab rozpoznaje niemieckie dwugłoski (<em>ei, au, eu, äu, ie</em>) oraz ponad 100 wyrazów przyrodniczych.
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
                <h2>✨ Fantasiegeschichte weiterschreiben</h2>
                ${renderPlHint('Wybierz początek historii i dopisz rozwinięcie (Höhepunkt) oraz zakończenie (Schluss) w czasie Präteritum!')}
              </div>
              <button type="button" class="tts-btn" id="btnSpeakStory">${icons.speaker(16)} <span>Vorlesen</span></button>
            </div>

            <div class="pill-tabs mt-2">
              ${STORY_STARTERS.map(
                (s) =>
                  `<button type="button" class="btn btn--sm btn--soft" data-story-starter="${s.id}">📖 ${escapeHtml(s.title)}</button>`
              ).join('')}
            </div>

            <div class="mt-2">
              <label class="small" style="font-weight:800" for="storyTitle">Überschrift / Tytuł</label>
              <input id="storyTitle" class="answer-input mt-1" style="font-size:1rem;padding:0.52rem 0.85rem" value="${escapeHtml(story.title)}" />
            </div>

            <div class="mt-2">
              <label class="sr-only" for="storyArea">Deine Geschichte</label>
              <textarea id="storyArea" class="lined-paper" rows="8">${escapeHtml(story.text)}</textarea>
            </div>

            ${renderUmlautBar('storyArea')}

            <div class="row mt-2">
              <button type="button" class="btn btn--primary" id="btnSaveStory">${icons.check(17)} <span>Speichern (+4 ★)</span></button>
              <button type="button" class="btn btn--secondary btn--sm" id="btnExportStory">${icons.download(15)} <span>Als .txt laden</span></button>
            </div>
          </div>

          <aside class="stack">
            <div class="card p-card">
              <h3>🔄 Überarbeitungskreis (Live-Check)</h3>
              ${renderPlHint('Cyfrowa wersja koła sprawdzającego z pakietu Flex und Flora 4:')}
              <div class="check-list" id="storyChecks">
                <div class="check-item ${a.wordCount >= 35 ? 'is-done' : ''}">${a.wordCount >= 35 ? '✓' : '○'} Mindestens 35 Wörter (${a.wordCount})</div>
                <div class="check-item ${a.startsUpper ? 'is-done' : ''}">${a.startsUpper ? '✓' : '○'} Satzanfänge großgeschrieben</div>
                <div class="check-item ${a.endsPunct ? 'is-done' : ''}">${a.endsPunct ? '✓' : '○'} Satzzeichen am Ende (. ! ?)</div>
                <div class="check-item ${a.variedOpeners ? 'is-done' : ''}">${a.variedOpeners ? '✓' : '○'} Abwechslungsreiche Satzanfänge</div>
                <div class="check-item ${a.usedVivid.length >= 1 ? 'is-done' : ''}">${a.usedVivid.length >= 1 ? '✓' : '○'} Treffende Verben genutzt (${a.usedVivid.length})</div>
              </div>
            </div>

            <div class="card p-card">
              <h3>💬 Wortfeld-Helfer (klicke zum Einfügen)</h3>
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
            <h2>🥣 Reihenfolge-Spiel: ${escapeHtml(ANLEITUNG_CHALLENGE.titleDe)}</h2>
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
                        <button type="button" class="icon-btn" style="width:32px;height:32px" data-move-step="${i}" data-dir="-1" aria-label="W górę" ${i === 0 ? 'disabled' : ''}>${icons.up(15)}</button>
                        <button type="button" class="icon-btn" style="width:32px;height:32px" data-move-step="${i}" data-dir="1" aria-label="W dół" ${i === anleitungSteps.length - 1 ? 'disabled' : ''}>${icons.down(15)}</button>
                      </span>
                    </div>
                  `;
                })
                .join('')}
            </div>
            ${anleitungChecked
              ? `<div class="feedback ${allRight ? 'feedback--ok' : 'feedback--err'}">
                   ${allRight ? '<strong>★ Perfekte Reihenfolge!</strong> Achte auf die Zeitwörter: Zuerst → Danach → Anschließend → Dann → Zum Schluss!' : 'Noch nicht ganz – schau genau auf die roten Schritte und die Zeitwörter am Satzanfang!'}
                 </div>`
              : ''}
            <div class="row mt-2">
              <button type="button" class="btn btn--primary" id="btnCheckOrder">${icons.check(17)} <span>Reihenfolge prüfen</span></button>
              <button type="button" class="btn btn--secondary btn--sm" id="btnShuffleOrder">${icons.rotate(15)} <span>Neu mischen</span></button>
            </div>
          </div>

          <div class="card p-card">
            <h3>✍️ Eigene Anleitung schreiben</h3>
            ${renderPlHint('Napisz własną krótką instrukcję (np. jak zrobić kanapkę lub samolot z papieru):')}
            <div class="chip-bank mt-1">
              ${WORTFELD_HELPERS[3].words.map((w) => `<button type="button" class="word-chip" data-append-anl="${escapeHtml(w)}">${escapeHtml(w)}</button>`).join('')}
            </div>
            <textarea id="anlArea" class="lined-paper mt-2" rows="6">${escapeHtml(anleitungText)}</textarea>
            ${renderUmlautBar('anlArea')}
            <div class="row mt-2">
              <button type="button" class="btn btn--primary btn--sm" id="btnSaveAnl">${icons.check(16)} <span>Speichern (+4 ★)</span></button>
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
            <h2>📰 Bericht schreiben (Die 6 W-Fragen)</h2>
            ${renderPlHint('W sprawozdaniu piszemy krótko, rzeczowo (bez wymyślania!) i w czasie przeszłym — odpowiedz na 6 pytań na W:')}
            <div class="stack-sm mt-2">
              <div>
                <label class="small" style="font-weight:800" for="berTitle">Überschrift / Nagłówek</label>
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
              <button type="button" class="btn btn--primary" id="btnSaveBericht" ${filled < 3 ? 'disabled' : ''}>${icons.check(17)} <span>Bericht speichern (+4 ★)</span></button>
              <button type="button" class="btn btn--secondary btn--sm" id="btnFillBericht">Beispiel einfügen</button>
            </div>
          </div>

          <aside class="card p-card">
            <div class="row-between">
              <h3 id="berichtCountHead">Vorschau · Podgląd (${filled}/6 W)</h3>
              <button type="button" class="tts-btn" id="btnSpeakBericht">${icons.speaker(15)} <span>Hören</span></button>
            </div>
            <div class="mt-2" style="background:var(--bg-warm);border:1.5px solid var(--border);border-radius:var(--r-md);padding:1rem;min-height:140px">
              <h4 id="berichtPrevTitle" style="margin-bottom:0.45rem">${escapeHtml(bericht.title || 'Mein Bericht')}</h4>
              <p id="berichtPrevBody">${preview ? escapeHtml(preview.replace(/\.\./g, '.')) : '<span class="muted">Wypełnij pola po lewej stronie…</span>'}</p>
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
            <h2>✉️ Eine freundliche E-Mail schreiben</h2>
            ${renderPlHint('Sprawdź części e-maila: Betreff (temat), Anrede (powitanie + przecinek!), Hauptteil (małą literą po przecinku!) i Grußformel (pozdrowienie).')}
          </div>
          <button type="button" class="tts-btn" id="btnSpeakEmail">${icons.speaker(16)} <span>Vorlesen</span></button>
        </div>
        <div class="mt-2">
          <label class="small" style="font-weight:800" for="emailSubj">Betreff (Temat)</label>
          <input id="emailSubj" class="answer-input mt-1" style="font-size:1rem;padding:0.55rem 0.85rem" value="${escapeHtml(email.subject)}" />
        </div>
        <div class="mt-2">
          <label class="small" style="font-weight:800" for="emailBody">Nachricht (Treść)</label>
          <textarea id="emailBody" class="lined-paper mt-1" rows="7">${escapeHtml(email.text)}</textarea>
        </div>
        ${renderUmlautBar('emailBody')}
        <div class="row mt-2">
          <button type="button" class="btn btn--primary" id="btnSaveEmail">${icons.check(17)} <span>E-Mail speichern (+4 ★)</span></button>
          <button type="button" class="btn btn--secondary btn--sm" id="btnExportEmail">${icons.download(15)} <span>Als .txt laden</span></button>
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
            <a href="#home" class="heft-banner__crumb">${icons.arrowLeft(15)} <span>Alle Themenhefte</span></a>
            <h1 class="heft-banner__title">Heft 4: Texte schreiben 4</h1>
            <p class="muted mt-1">
              Planen → Schreiben → Überarbeiten. Deine Texte landen automatisch im Portfolio!
              ${renderPlHint('Interaktywny warsztat pisania: Haiku 5-7-5 z licznikiem sylab, opowiadanie, instrukcja, sprawozdanie (W-Fragen) i e-mail.')}
            </p>
          </div>
          <div class="heft-banner__meta">
            <span class="stat-pill"><span class="stat-pill__icon">★</span> ${st.writings.length} Texte gespeichert</span>
          </div>
        </div>

        <div class="pill-tabs" style="margin-bottom:1.15rem">
          ${[
            { id: 'haiku', label: '🌸 Haiku (5-7-5)' },
            { id: 'geschichte', label: '✨ Fantasiegeschichte' },
            { id: 'anleitung', label: '🥣 Anleitung' },
            { id: 'bericht', label: '📰 Bericht (W-Fragen)' },
            { id: 'email', label: '✉️ E-Mail' },
          ]
            .map((t) => `<button type="button" class="pill-tab ${tab === t.id ? 'is-active' : ''}" data-wt="${t.id}">${t.label}</button>`)
            .join('')}
        </div>

        ${renderTabBody()}

        ${st.writings.length
          ? `
            <section class="mt-3">
              <div class="section-head">
                <div>
                  <p class="section-head__eyebrow">Deine Textsammlung</p>
                  <h2 class="section-head__title">Gespeicherte Texte (${st.writings.length})</h2>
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
                        <button type="button" class="btn btn--secondary btn--sm" data-read-saved="${w.id}">${icons.speaker(14)} <span>Hören</span></button>
                        <button type="button" class="btn btn--secondary btn--sm" data-dl-saved="${w.id}">${icons.download(14)}</button>
                        <button type="button" class="btn btn--danger btn--sm" data-del-saved="${w.id}" aria-label="Usuń tekst">${icons.trash(14)}</button>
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
          ? '<strong>★ Perfektes Haiku (5 – 7 – 5)!</strong> Jetzt anhören und im Portfolio speichern!'
          : '<span>Klopfe jede Silbe mit der Hand mit (z. B. <em>Som-mer-wind</em> = 3 Silben).</span>';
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
      if (!full) return onToast?.('Wpisz najpierw przynajmniej jeden wers Haiku!', 'warn');
      speakGerman(full, { rate: 0.85, button: e.currentTarget, onError: (m) => onToast?.(m, 'warn') });
    });

    container.querySelector('#btnSaveHaiku')?.addEventListener('click', () => {
      const content = [haiku.l1.trim(), haiku.l2.trim(), haiku.l3.trim()].filter(Boolean).join('\n');
      if (!content) return onToast?.('Napisz najpierw swoje Haiku!', 'warn');
      saveWriting({ type: 'haiku', typeLabel: 'Haiku', title: haiku.title || 'Mein Haiku', content });
      playFanfare();
      onConfetti?.();
      onToast?.('Haiku zapisane w portfolio (+4 ★)!', 'ok');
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
          <div class="check-item ${a.wordCount >= 35 ? 'is-done' : ''}">${a.wordCount >= 35 ? '✓' : '○'} Mindestens 35 Wörter (${a.wordCount})</div>
          <div class="check-item ${a.startsUpper ? 'is-done' : ''}">${a.startsUpper ? '✓' : '○'} Satzanfänge großgeschrieben</div>
          <div class="check-item ${a.endsPunct ? 'is-done' : ''}">${a.endsPunct ? '✓' : '○'} Satzzeichen am Ende (. ! ?)</div>
          <div class="check-item ${a.variedOpeners ? 'is-done' : ''}">${a.variedOpeners ? '✓' : '○'} Abwechslungsreiche Satzanfänge</div>
          <div class="check-item ${a.usedVivid.length >= 1 ? 'is-done' : ''}">${a.usedVivid.length >= 1 ? '✓' : '○'} Treffende Verben genutzt (${a.usedVivid.length})</div>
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
      if (story.text.trim().length < 20) return onToast?.('Dopisz jeszcze kilka słów!', 'warn');
      saveWriting({ type: 'geschichte', typeLabel: 'Geschichte', title: story.title, content: story.text });
      playFanfare();
      onToast?.('Opowiadanie zapisane (+4 ★)!', 'ok');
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
        onToast?.('Świetnie! Idealna kolejność przepisu!', 'ok');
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
      if (anleitungText.trim().length < 20) return onToast?.('Dokończ swoją instrukcję!', 'warn');
      saveWriting({ type: 'anleitung', typeLabel: 'Anleitung', title: 'Meine Anleitung', content: anleitungText });
      playCorrect();
      onToast?.('Instrukcja zapisana (+4 ★)!', 'ok');
      render();
    });

    // Bericht events (live preview + enable save button while typing)
    const syncBerichtPreview = () => {
      const filled = BERICHT_W_FRAGEN.filter((f) => (bericht[f.key] || '').trim().length > 2).length;
      const preview = BERICHT_W_FRAGEN.map((f) => (bericht[f.key] || '').trim()).filter(Boolean).join('. ') + (filled ? '.' : '');
      const head = container.querySelector('#berichtCountHead');
      if (head) head.textContent = `Vorschau · Podgląd (${filled}/6 W)`;
      const tEl = container.querySelector('#berichtPrevTitle');
      if (tEl) tEl.textContent = bericht.title || 'Mein Bericht';
      const bEl = container.querySelector('#berichtPrevBody');
      if (bEl) {
        bEl.innerHTML = preview
          ? escapeHtml(preview.replace(/\.\./g, '.'))
          : '<span class="muted">Wypełnij pola po lewej stronie…</span>';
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
      if (!txt) return onToast?.('Wypełnij najpierw pola W-Fragen!', 'warn');
      speakGerman(txt, { rate: 0.9, button: e.currentTarget, onError: (m) => onToast?.(m, 'warn') });
    });
    container.querySelector('#btnSaveBericht')?.addEventListener('click', () => {
      const content = BERICHT_W_FRAGEN.map((f) => (bericht[f.key] || '').trim()).filter(Boolean).join('. ').replace(/\.\./g, '.') + '.';
      saveWriting({ type: 'bericht', typeLabel: 'Bericht', title: bericht.title || 'Mein Bericht', content });
      playFanfare();
      onToast?.('Sprawozdanie zapisane (+4 ★)!', 'ok');
      render();
    });

    // Email events
    container.querySelector('#emailSubj')?.addEventListener('input', (e) => { email.subject = e.target.value; });
    container.querySelector('#emailBody')?.addEventListener('input', (e) => { email.text = e.target.value; });
    container.querySelector('#btnSpeakEmail')?.addEventListener('click', (e) => {
      speakGerman(email.text, { rate: 0.9, button: e.currentTarget, onError: (m) => onToast?.(m, 'warn') });
    });
    container.querySelector('#btnSaveEmail')?.addEventListener('click', () => {
      saveWriting({ type: 'email', typeLabel: 'E-Mail', title: email.subject || 'Meine E-Mail', content: email.text });
      playCorrect();
      onToast?.('E-Mail zapisany (+4 ★)!', 'ok');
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
        onToast?.('Tekst usunięty.');
        render();
      });
    });
  }

  render();
  return () => stopSpeaking();
}
