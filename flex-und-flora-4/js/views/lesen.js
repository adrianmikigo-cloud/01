// Heft 3: Lesen 4 — line-numbered authentic texts, clickable vocab DE→PL tooltips, sequential TTS, questions

import { LESEN_TEXTS, LESE_LEPORELLO } from '../data/lesen.js';
import { getState, recordAnswer, recordReadingComplete } from '../core/store.js';
import { icons, escapeHtml, renderNiveau, renderPlHint } from '../core/icons.js';
import { speakGerman, speakLinesSequentially, stopSpeaking } from '../core/speech.js';
import { playCorrect, playWrong, playFanfare } from '../core/sound.js';
import { t } from '../core/i18n.js';

function annotateVocab(line, vocab) {
  if (!vocab) return escapeHtml(line);
  const keys = Object.keys(vocab).sort((a, b) => b.length - a.length);
  if (!keys.length) return escapeHtml(line);
  const escaped = keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  // Single-pass alternation prevents nested replacement bugs
  const re = new RegExp(`(?<![A-Za-zÄÖÜäöüß])(${escaped.join('|')})(?![A-Za-zÄÖÜäöüß])`, 'g');
  let out = '';
  let last = 0;
  for (const m of line.matchAll(re)) {
    const start = m.index;
    const match = m[0];
    out += escapeHtml(line.slice(last, start));
    out += `<button type="button" class="vocab-word" data-vocab-key="${escapeHtml(match)}">${escapeHtml(match)}</button>`;
    last = start + match.length;
  }
  out += escapeHtml(line.slice(last));
  return out;
}

export function mountLesenView(container, { onToast, onConfetti }) {
  let activeId = LESEN_TEXTS[0].id;
  let activeVocab = null;
  let activeLine = -1;
  let answers = {}; // questionId -> chosen option
  let savedForText = {};
  let stopReadingSeq = null;

  function stopSeq() {
    if (stopReadingSeq) {
      stopReadingSeq();
      stopReadingSeq = null;
    }
    stopSpeaking();
    activeLine = -1;
  }

  function highlightLine(idx) {
    activeLine = idx;
    container.querySelectorAll('.reading-line').forEach((el) => {
      el.classList.toggle('is-active', Number(el.dataset.lineIdx) === idx);
    });
  }

  function render() {
    const st = getState();
    const txt = LESEN_TEXTS.find((tx) => tx.id === activeId) || LESEN_TEXTS[0];
    const answeredCount = txt.questions.filter((q) => answers[q.id] !== undefined).length;
    const correctCount = txt.questions.filter((q) => answers[q.id] === q.answer).length;
    const allAnswered = answeredCount === txt.questions.length;

    container.innerHTML = `
      <div class="container view-enter" data-heft="lesen">
        <div class="heft-banner">
          <div>
            <a href="#home" class="heft-banner__crumb">${icons.arrowLeft(15)} <span>${escapeHtml(t('common.backHome'))}</span></a>
            <h1 class="heft-banner__title">${escapeHtml(t('lesen.title'))}</h1>
            <p class="muted mt-1">
              ${escapeHtml(t('lesen.desc'))}
              ${renderPlHint(t('lesen.descHint'))}
            </p>
          </div>
          <div class="heft-banner__meta">
            <span class="stat-pill"><span class="stat-pill__icon">★</span> ${LESEN_TEXTS.filter((tx) => st.reading[tx.id]?.done).length} / ${LESEN_TEXTS.length} ${escapeHtml(t('lesen.textsWord'))}</span>
          </div>
        </div>

        <div class="pill-tabs" role="tablist" aria-label="${escapeHtml(t('lesen.pickAria'))}" style="margin-bottom:1.15rem">
          ${LESEN_TEXTS.map((tx, i) => {
            const r = st.reading[tx.id];
            return `
              <button type="button" class="pill-tab ${tx.id === txt.id ? 'is-active' : ''}" data-pick-text="${tx.id}">
                <span>${i + 1}. ${escapeHtml(tx.kindDe)}</span>
                ${r?.done ? `<span aria-label="${escapeHtml(t('lesen.doneAria'))}">✓</span>` : ''}
              </button>
            `;
          }).join('')}
        </div>

        <div class="reading-layout">
          <article class="reading-sheet">
            ${txt.imageJpg
              ? `
                <picture>
                  <source srcset="${txt.imageWebp}" type="image/webp" />
                  <img src="${txt.imageJpg}" alt="${escapeHtml(txt.imageAlt)}" class="reading-sheet__hero" loading="eager" />
                </picture>
              `
              : ''}
            <div class="reading-sheet__body">
              <div class="row-between">
                <div class="row">
                  <span class="strategy-chip">${escapeHtml(txt.kindDe)}</span>
                  ${renderNiveau(txt.niveau)}
                </div>
                <div class="row">
                  <button type="button" class="tts-btn" id="btnReadAll">${icons.speaker(16)} <span>${escapeHtml(t('common.listen'))}</span></button>
                  <button type="button" class="tts-btn" id="btnReadSlow">${icons.snail(15)} <span>${escapeHtml(t('common.listenSlow'))}</span></button>
                </div>
              </div>

              <h2 class="mt-2" style="font-size:1.55rem">${escapeHtml(txt.titleDe)}</h2>
              ${renderPlHint(txt.titlePl)}

              <div class="reading-lines" role="region" aria-label="${escapeHtml(t('lesen.linesAria'))}">
                ${txt.lines
                  .map(
                    (line, i) => `
                    <div class="reading-line ${activeLine === i ? 'is-active' : ''}" data-line-idx="${i}">
                      <span class="reading-line__num" aria-label="${escapeHtml(t('lesen.lineAria', { N: i + 1 }))}">${i + 1}</span>
                      <span class="reading-line__text">${annotateVocab(line, txt.vocab)}</span>
                    </div>
                  `
                  )
                  .join('')}
              </div>

              ${txt.table
                ? `
                  <div class="data-table-wrap">
                    <table class="data-table">
                      <caption class="sr-only">${escapeHtml(txt.table.captionDe)}</caption>
                      <thead>
                        <tr>${txt.table.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
                      </thead>
                      <tbody>
                        ${txt.table.rows.map((row) => `<tr>${row.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}
                      </tbody>
                    </table>
                  </div>
                `
                : ''}

              ${txt.chat
                ? `
                  <div class="chat-mock" aria-label="${escapeHtml(t('lesen.chatAria'))}">
                    ${txt.chat
                      .map(
                        (m) => `
                        <div class="chat-msg ${m.right ? 'chat-msg--right' : ''}">
                          <span class="chat-msg__who">${escapeHtml(m.who)}</span>
                          <span>${escapeHtml(m.text)}</span>
                        </div>
                      `
                      )
                      .join('')}
                  </div>
                `
                : ''}

              ${activeVocab
                ? `
                  <div class="vocab-popover" role="status">
                    <div>
                      <strong>${escapeHtml(activeVocab.de)}</strong> = ${escapeHtml(activeVocab.pl)}
                    </div>
                    <div class="row">
                      <button type="button" class="tts-btn" id="btnSpeakVocab">${icons.speaker(14)} <span>${escapeHtml(t('lesen.listenShort'))}</span></button>
                      <button type="button" class="btn btn--sm btn--secondary" id="btnCloseVocab" aria-label="${escapeHtml(t('lesen.closeVocab'))}">✕</button>
                    </div>
                  </div>
                `
                : `<p class="small muted mt-1">${t('lesen.tip')}</p>`}

              <div class="leporello" aria-label="${escapeHtml(t('lesen.leporelloAria'))}">
                ${LESE_LEPORELLO.map(
                  (s) => `
                  <div class="leporello__step">
                    <strong>${s.step}</strong>
                    <span class="pl-hint" style="font-size:0.76rem;display:block">${s.pl}</span>
                    <span>${s.tip}</span>
                  </div>
                `
                ).join('')}
              </div>
            </div>
          </article>

          <section class="stack" aria-label="${escapeHtml(t('lesen.questionsAria'))}">
            <div class="card p-card">
              <div class="row-between">
                <h3>${escapeHtml(t('lesen.questionsH'))}</h3>
                <span class="small" style="font-weight:800;color:var(--lesen-dark)">${correctCount} / ${txt.questions.length} ✓</span>
              </div>
              ${renderPlHint(t('lesen.questionsHint'))}
            </div>

            ${txt.questions
              .map((q, qi) => {
                const picked = answers[q.id];
                const isDone = picked !== undefined;
                const isOk = picked === q.answer;
                return `
                  <div class="card p-card">
                    <div class="row-between" style="margin-bottom:0.4rem">
                      <span class="unit-card__code">${escapeHtml(t('lesen.questionN', { N: qi + 1 }))}</span>
                      ${isDone ? `<button type="button" class="btn btn--soft btn--sm" data-jump-line="${q.lineRef - 1}">${escapeHtml(t('lesen.jumpLine', { N: q.lineRef }))}</button>` : ''}
                    </div>
                    <p style="font-family:var(--font-display);font-weight:600;font-size:1.05rem">${escapeHtml(q.promptDe)}</p>
                    ${renderPlHint(q.promptPl)}
                    <div class="options-grid options-grid--single" style="margin-top:0.7rem">
                      ${q.options
                        .map((opt, oi) => {
                          let cls = 'opt-btn';
                          if (isDone) {
                            if (opt === q.answer) cls += ' is-correct';
                            else if (opt === picked) cls += ' is-wrong';
                          }
                          return `
                            <button type="button" class="${cls}" style="padding:0.62rem 0.85rem;font-size:0.94rem" data-q-id="${q.id}" data-q-opt="${oi}" ${isDone ? 'disabled' : ''}>
                              <span class="opt-btn__key">${String.fromCharCode(65 + oi)}</span>
                              <span>${escapeHtml(opt)}</span>
                            </button>
                          `;
                        })
                        .join('')}
                    </div>
                    ${isDone
                      ? `<div class="feedback ${isOk ? 'feedback--ok' : 'feedback--err'}" style="margin-top:0.7rem;padding:0.68rem 0.85rem;font-size:0.88rem">
                           <strong>${escapeHtml(isOk ? t('lesen.right') : t('lesen.lookLine', { N: q.lineRef }))}</strong>
                           <span>${escapeHtml(q.explainPl)}</span>
                         </div>`
                      : ''}
                  </div>
                `;
              })
              .join('')}

            ${allAnswered
              ? `
                <div class="card p-card" style="background:var(--lesen-soft);border-color:var(--lesen-border);text-align:center">
                  <h3>${escapeHtml(t('lesen.doneTitle', { N: correctCount, A: txt.questions.length }))}</h3>
                  <p class="small muted mt-1">${escapeHtml(t('lesen.savedPortfolio'))}</p>
                  <button type="button" class="btn btn--secondary btn--sm mt-2" id="btnResetText">${icons.rotate(15)} <span>${escapeHtml(t('lesen.repeatQuestions'))}</span></button>
                </div>
              `
              : ''}
          </section>
        </div>
      </div>
    `;

    bind(txt);
  }

  function bind(txt) {
    container.querySelectorAll('[data-pick-text]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopSeq();
        activeId = btn.dataset.pickText;
        activeVocab = null;
        render();
      });
    });

    const btnAll = container.querySelector('#btnReadAll');
    btnAll?.addEventListener('click', () => {
      if (stopReadingSeq) {
        stopSeq();
        btnAll.classList.remove('is-speaking');
        return;
      }
      btnAll.classList.add('is-speaking');
      stopReadingSeq = speakLinesSequentially(txt.lines, {
        rate: 0.92,
        onLine: highlightLine,
        onDone: () => {
          stopReadingSeq = null;
          btnAll.classList.remove('is-speaking');
        },
        onError: (msg) => onToast?.(msg, 'warn'),
      });
    });

    const btnSlow = container.querySelector('#btnReadSlow');
    btnSlow?.addEventListener('click', () => {
      if (stopReadingSeq) {
        stopSeq();
        btnSlow.classList.remove('is-speaking');
        return;
      }
      btnSlow.classList.add('is-speaking');
      stopReadingSeq = speakLinesSequentially(txt.lines, {
        rate: 0.68,
        onLine: highlightLine,
        onDone: () => {
          stopReadingSeq = null;
          btnSlow.classList.remove('is-speaking');
        },
        onError: (msg) => onToast?.(msg, 'warn'),
      });
    });

    container.querySelectorAll('[data-vocab-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.vocabKey;
        activeVocab = { de: key, pl: txt.vocab[key] || '' };
        render();
      });
    });

    container.querySelector('#btnSpeakVocab')?.addEventListener('click', (e) => {
      if (activeVocab) speakGerman(activeVocab.de, { rate: 0.85, button: e.currentTarget, onError: (m) => onToast?.(m, 'warn') });
    });

    container.querySelector('#btnCloseVocab')?.addEventListener('click', () => {
      activeVocab = null;
      render();
    });

    container.querySelectorAll('[data-jump-line]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.jumpLine);
        highlightLine(idx);
        const lineEl = container.querySelector(`.reading-line[data-line-idx="${idx}"]`);
        lineEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    container.querySelectorAll('[data-q-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qId = btn.dataset.qId;
        const optIdx = Number(btn.dataset.qOpt);
        const q = txt.questions.find((x) => x.id === qId);
        if (!q || answers[qId] !== undefined) return;
        const chosen = q.options[optIdx];
        answers[qId] = chosen;
        const ok = chosen === q.answer;
        recordAnswer(ok, { points: 10 });
        if (ok) playCorrect();
        else playWrong();

        const allDone = txt.questions.every((x) => answers[x.id] !== undefined);
        if (allDone && !savedForText[txt.id]) {
          savedForText[txt.id] = true;
          const cor = txt.questions.filter((x) => answers[x.id] === x.answer).length;
          const res = recordReadingComplete(txt.id, cor, txt.questions.length);
          if (res.pct >= 70) {
            playFanfare();
            onConfetti?.();
          }
          onToast?.(t('lesen.savedToast', { N: cor, A: txt.questions.length, B: res.bonus }), 'ok');
        }
        render();
      });
    });

    container.querySelector('#btnResetText')?.addEventListener('click', () => {
      txt.questions.forEach((q) => delete answers[q.id]);
      delete savedForText[txt.id];
      render();
    });
  }

  render();
  return () => stopSeq();
}
