// Reusable interactive exercise runner (MC, input + umlaut bar + diff, Umstellprobe tiles, Hör-Diktat TTS)

import { icons, escapeHtml, renderNiveau, renderPlHint } from '../core/icons.js';
import { speakGerman, stopSpeaking } from '../core/speech.js';
import { playCorrect, playWrong, playFanfare } from '../core/sound.js';
import { computeSpellingDiff, normalizeAnswer } from '../core/diff.js';
import { normalizeMathAnswer } from '../core/math-utils.js';
import { recordAnswer } from '../core/store.js';
import { t } from '../core/i18n.js';

const UMLAUTS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];
const NUM_KEYS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', ',', ':'];

function formatSentence(raw) {
  const escaped = escapeHtml(raw || '');
  return escaped
    .replace(/\[([^\]]+)\]/g, '<span class="mark-word">$1</span>')
    .replace(/___/g, `<span class="quiz-blank" aria-label="${escapeHtml(t('quiz.blank'))}">&nbsp;&nbsp;&nbsp;&nbsp;</span>`);
}

function renderDiffHtml(userVal, targetVal) {
  const ops = computeSpellingDiff(userVal, targetVal);
  return ops
    .map((op) => {
      const ch = op.ch === ' ' ? '&nbsp;' : escapeHtml(op.ch);
      if (op.type === 'ok') return `<span class="diff-ch diff-ch--ok">${ch}</span>`;
      if (op.type === 'bad') return `<span class="diff-ch diff-ch--bad" title="${escapeHtml(t('quiz.letterWrong'))}">${ch}</span>`;
      return `<span class="diff-ch diff-ch--miss" title="${escapeHtml(t('quiz.letterMissing'))}">${ch}</span>`;
    })
    .join('');
}

export function mountExerciseSession(container, config) {
  const {
    heft = 'sprache',
    titleDe,
    titlePl,
    items,
    backHash = '#home',
    backLabel = t('common.back'),
    onFinish,
    onToast,
    onConfetti,
    autoSpeakDiktat = true,
  } = config;

  const session = {
    idx: 0,
    correct: 0,
    answered: false,
    lastOk: false,
    userAnswer: '',
    selectedTiles: [], // indices into item.tiles
    showSilben: false,
    showPlDiktat: false,
    results: [], // { item, ok }
  };

  function current() {
    return items[session.idx];
  }

  function render() {
    stopSpeaking();
    if (session.idx >= items.length) {
      renderSummary();
      return;
    }

    const item = current();
    const pct = Math.round((session.idx / items.length) * 100);
    const activeHeft = item.heft || heft;

    let bodyHtml = '';

    if (item.type === 'diktat') {
      bodyHtml = `
        <h2 class="quiz-prompt">${escapeHtml(t('quiz.diktatPrompt'))}</h2>
        ${renderPlHint(t('quiz.diktatHint'))}
        <div class="diktat-stage">
          <div class="diktat-stage__btns">
            <button type="button" class="btn btn--primary" id="btnDiktatNormal">
              ${icons.speaker(19)} <span>${escapeHtml(t('quiz.diktatNormal'))}</span>
            </button>
            <button type="button" class="btn btn--secondary" id="btnDiktatSlow">
              ${icons.snail(18)} <span>${escapeHtml(t('quiz.diktatSlow'))}</span>
            </button>
          </div>
          <div class="row" style="justify-content:center">
            <button type="button" class="btn btn--sm btn--soft" id="btnDiktatSilben">
              ${session.showSilben ? escapeHtml(t('quiz.diktatSilbenHide')) : escapeHtml(t('quiz.diktatSilbenShow'))}
            </button>
            <button type="button" class="btn btn--sm btn--secondary" id="btnDiktatPl">
              ${session.showPlDiktat ? escapeHtml(t('quiz.diktatPlHide')) : escapeHtml(t('quiz.diktatPlShow'))}
            </button>
          </div>
          ${session.showSilben ? `<div class="diktat-hint">${escapeHtml(item.silben.replace(/[A-Za-zÄÖÜäöüß]/g, (c, i, str) => (i === 0 || str[i - 1] === ' ' ? c : '•')))} · ${escapeHtml(t('quiz.partsCount', { N: item.silben.split(/[\s-]+/).length }))}</div>` : ''}
          ${session.showPlDiktat ? `<div class="diktat-hint">PL: ${escapeHtml(item.hintPl)}</div>` : ''}
        </div>
        <div class="answer-input-wrap">
          <label class="sr-only" for="quizTextInput">${escapeHtml(t('quiz.yourSpelling'))}</label>
          <input
            id="quizTextInput"
            class="answer-input"
            type="text"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            spellcheck="false"
            placeholder="${escapeHtml(t('quiz.writeHere'))}"
            value="${escapeHtml(session.userAnswer)}"
            ${session.answered ? 'disabled' : ''}
          />
          <div class="umlaut-bar" aria-label="${escapeHtml(t('quiz.umlautAria'))}">
            <span class="umlaut-bar__lbl">${escapeHtml(t('quiz.charsDE'))}:</span>
            ${UMLAUTS.map((u) => `<button type="button" class="umlaut-key" data-umlaut="${u}" ${session.answered ? 'disabled' : ''}>${u}</button>`).join('')}
          </div>
        </div>
      `;
    } else if (item.type === 'mc') {
      const longOpts = item.options.some((o) => o.length > 28);
      bodyHtml = `
        <h2 class="quiz-prompt">${escapeHtml(item.promptDe)}</h2>
        ${renderPlHint(item.promptPl)}
        ${item.svg ? `<div class="math-svg-box">${item.svg}</div>` : ''}
        ${item.sentence ? `
          <div class="quiz-sentence">
            <span>${formatSentence(item.sentence)}</span>
            ${item.tts ? `<button type="button" class="tts-btn" id="btnSpeakItem" title="${escapeHtml(t('quiz.ttsTitle'))}">${icons.speaker(16)} <span>DE</span></button>` : ''}
          </div>
        ` : ''}
        <div class="options-grid ${longOpts ? 'options-grid--single' : ''}">
          ${item.options.map((opt, i) => {
            let cls = 'opt-btn';
            if (session.answered) {
              if (opt === item.answer) cls += ' is-correct';
              else if (opt === session.userAnswer) cls += ' is-wrong';
            }
            return `
              <button type="button" class="${cls}" data-opt-idx="${i}" ${session.answered ? 'disabled' : ''}>
                <span class="opt-btn__key">${i + 1}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (item.type === 'input') {
      const isNum = Boolean(item.numeric);
      bodyHtml = `
        <h2 class="quiz-prompt">${escapeHtml(item.promptDe)}</h2>
        ${renderPlHint(item.promptPl)}
        ${item.svg ? `<div class="math-svg-box">${item.svg}</div>` : ''}
        ${item.sentence ? `
          <div class="quiz-sentence">
            <span>${formatSentence(item.sentence)}</span>
            ${item.tts ? `<button type="button" class="tts-btn" id="btnSpeakItem" title="${escapeHtml(t('quiz.ttsTitle'))}">${icons.speaker(16)} <span>DE</span></button>` : ''}
          </div>
        ` : ''}
        <div class="answer-input-wrap">
          <label class="sr-only" for="quizTextInput">${escapeHtml(t('quiz.yourAnswer'))}</label>
          <input
            id="quizTextInput"
            class="answer-input"
            type="text"
            ${isNum ? 'inputmode="decimal"' : ''}
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            spellcheck="false"
            placeholder="${escapeHtml(item.placeholder || t('quiz.answerPh'))}"
            value="${escapeHtml(session.userAnswer)}"
            ${session.answered ? 'disabled' : ''}
          />
          ${isNum
            ? `
              <div class="umlaut-bar" aria-label="${escapeHtml(t('quiz.numKeysAria'))}">
                <span class="umlaut-bar__lbl">${escapeHtml(t('quiz.digits'))}:</span>
                ${NUM_KEYS.map((k) => `<button type="button" class="umlaut-key" data-umlaut="${k}" ${session.answered ? 'disabled' : ''}>${k}</button>`).join('')}
                <button type="button" class="umlaut-key" data-backspace="1" aria-label="${escapeHtml(t('quiz.deleteChar'))}" ${session.answered ? 'disabled' : ''}>⌫</button>
              </div>
            `
            : `
              <div class="umlaut-bar" aria-label="${escapeHtml(t('quiz.umlautAria'))}">
                <span class="umlaut-bar__lbl">${escapeHtml(t('quiz.charsDE'))}:</span>
                ${UMLAUTS.map((u) => `<button type="button" class="umlaut-key" data-umlaut="${u}" ${session.answered ? 'disabled' : ''}>${u}</button>`).join('')}
              </div>
            `}
        </div>
      `;
    } else if (item.type === 'tiles') {
      const placedHtml = session.selectedTiles.length
        ? session.selectedTiles
            .map(
              (ti, pos) =>
                `<button type="button" class="word-tile word-tile--placed" data-tile-remove="${pos}" ${session.answered ? 'disabled' : ''}>${escapeHtml(item.tiles[ti])}</button>`
            )
            .join('') + (item.punctuation ? `<span style="font-family:var(--font-display);font-weight:700;font-size:1.35rem;color:var(--theme-dark)">${escapeHtml(item.punctuation)}</span>` : '')
        : `<span class="tile-zone__placeholder">${escapeHtml(t('quiz.tilePlaceholder'))}</span>`;

      bodyHtml = `
        <h2 class="quiz-prompt">${escapeHtml(item.promptDe)}</h2>
        ${renderPlHint(item.promptPl)}
        ${item.sentence ? `
          <div class="quiz-sentence">
            <span class="small muted">${escapeHtml(item.sentence)}</span>
            ${item.tts ? `<button type="button" class="tts-btn" id="btnSpeakItem" title="${escapeHtml(t('quiz.ttsTitle'))}">${icons.speaker(16)} <span>DE</span></button>` : ''}
          </div>
        ` : ''}
        <div class="tile-zone" aria-label="${escapeHtml(t('quiz.sentenceAria'))}">${placedHtml}</div>
        <div class="tile-bank" aria-label="${escapeHtml(t('quiz.tilesAria'))}">
          ${item.tiles
            .map((tile, i) => {
              const used = session.selectedTiles.includes(i);
              return `<button type="button" class="word-tile ${used ? 'is-used' : ''}" data-tile-add="${i}" ${session.answered || used ? 'disabled' : ''}>${escapeHtml(tile)}</button>`;
            })
            .join('')}
        </div>
      `;
    }

    let feedbackHtml = '';
    if (session.answered) {
      const target = item.type === 'diktat' ? item.text : item.type === 'tiles' ? item.answers[0] : item.answer;
      const showDiff = !session.lastOk && ((item.type === 'input' && !item.numeric) || item.type === 'diktat');
      feedbackHtml = `
        <div class="feedback ${session.lastOk ? 'feedback--ok' : 'feedback--err'}" role="alert">
          <div class="feedback__title">
            ${escapeHtml(session.lastOk ? t('quiz.feedbackOk') : t('quiz.feedbackBad'))}
          </div>
          ${!session.lastOk ? `<div><strong>${escapeHtml(t('quiz.solution'))}:</strong> <code>${escapeHtml(target)}</code></div>` : ''}
          ${showDiff ? `<div><span class="small">${escapeHtml(t('quiz.diffHint'))}</span><div class="diff-box">${renderDiffHtml(session.userAnswer, target)}</div></div>` : ''}
          ${item.type === 'diktat' ? `<div class="small">${escapeHtml(t('quiz.sylbenLabel'))}: <strong>${escapeHtml(item.silben)}</strong> · PL: ${escapeHtml(item.hintPl)}</div>` : ''}
          ${item.explainDe ? `<div>${escapeHtml(item.explainDe)}</div>` : ''}
          ${item.explainPl ? `<div class="pl-hint small">${escapeHtml(item.explainPl)}</div>` : ''}
        </div>
      `;
    }

    const canCheck =
      item.type === 'tiles'
        ? session.selectedTiles.length === item.tiles.length
        : item.type === 'input' || item.type === 'diktat'
          ? session.userAnswer.trim().length > 0
          : false;

    container.innerHTML = `
      <div class="container view-enter" data-heft="${activeHeft}">
        <div class="quiz-wrap">
          <div class="quiz-topbar">
            <a href="${backHash}" class="btn btn--secondary btn--sm">${icons.arrowLeft(16)} <span>${escapeHtml(backLabel)}</span></a>
            <div class="progress-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
              <div class="progress-bar__fill" style="width:${pct}%"></div>
            </div>
            <span class="quiz-counter">${session.idx + 1} / ${items.length}</span>
          </div>

          <div class="row-between" style="margin-bottom:0.65rem">
            <div class="small muted"><strong>${escapeHtml(titleDe)}</strong> ${titlePl ? `· ${escapeHtml(titlePl)}` : ''}</div>
            <div class="small" style="font-weight:800;color:var(--ok)">✓ ${session.correct}</div>
          </div>

          <div class="quiz-card ${activeHeft === 'mathe' ? 'math-grid-bg' : ''}">
            <div class="quiz-card__meta">
              ${renderNiveau(item.niveau || 1)}
              ${item.strategy ? `<span class="strategy-chip">${icons.bulb(14)} ${escapeHtml(item.strategy)}</span>` : ''}
            </div>

            ${bodyHtml}
            ${feedbackHtml}

            <div class="quiz-footer">
              <div>
                ${item.type === 'tiles' && !session.answered && session.selectedTiles.length > 0
                  ? `<button type="button" class="btn btn--secondary btn--sm" id="btnResetTiles">${icons.rotate(15)} <span>${escapeHtml(t('quiz.clear'))}</span></button>`
                  : ''}
              </div>
              <div class="row">
                ${!session.answered && item.type !== 'mc'
                  ? `<button type="button" class="btn btn--primary" id="btnCheck" ${canCheck ? '' : 'disabled'}>${icons.check(18)} <span>${escapeHtml(t('common.check'))}</span></button>`
                  : ''}
                ${session.answered
                  ? `<button type="button" class="btn ${session.lastOk ? 'btn--ok' : 'btn--primary'}" id="btnNext"><span>${session.idx + 1 === items.length ? escapeHtml(t('common.result')) : escapeHtml(t('common.next'))}</span> ${icons.arrowRight(18)}</button>`
                  : ''}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    bindEvents();

    if (item.type === 'diktat' && autoSpeakDiktat && !session.answered && !item._spoken) {
      item._spoken = true;
      setTimeout(() => {
        const btn = container.querySelector('#btnDiktatNormal');
        speakGerman(item.text, { rate: 0.9, button: btn });
      }, 250);
    }

    const inp = container.querySelector('#quizTextInput');
    if (inp && !session.answered) inp.focus();
  }

  function submitCheck(forcedValue = null) {
    if (session.answered) return;
    const item = current();
    let ok = false;

    if (item.type === 'mc') {
      session.userAnswer = forcedValue;
      ok = forcedValue === item.answer;
    } else if (item.type === 'input') {
      if (item.numeric) {
        const got = normalizeMathAnswer(session.userAnswer);
        const expectedList = Array.isArray(item.answers) ? item.answers : [item.answer];
        ok = expectedList.some((ans) => normalizeMathAnswer(ans) === got);
      } else {
        const cs = item.caseSensitive !== false;
        ok = normalizeAnswer(session.userAnswer, { caseSensitive: cs }) === normalizeAnswer(item.answer, { caseSensitive: cs });
      }
    } else if (item.type === 'diktat') {
      // Exact German capitalization & umlauts matter! Allow forgiving trailing dot on single words.
      const got = normalizeAnswer(session.userAnswer, { caseSensitive: true });
      const exp = normalizeAnswer(item.text, { caseSensitive: true });
      ok = got === exp;
    } else if (item.type === 'tiles') {
      const built = session.selectedTiles.map((i) => item.tiles[i]).join(' ') + (item.punctuation && !item.tiles[session.selectedTiles.at(-1)].endsWith(item.punctuation) ? item.punctuation : '');
      const cleanBuilt = normalizeAnswer(built, { caseSensitive: true });
      session.userAnswer = cleanBuilt;
      ok = item.answers.some((a) => normalizeAnswer(a, { caseSensitive: true }) === cleanBuilt);
    }

    session.answered = true;
    session.lastOk = ok;
    if (ok) {
      session.correct += 1;
      playCorrect();
    } else {
      playWrong();
    }
    session.results.push({ item, ok });
    recordAnswer(ok, { points: 5 + (item.niveau || 1) * 5 });
    render();
  }

  function nextQuestion() {
    session.idx += 1;
    session.answered = false;
    session.lastOk = false;
    session.userAnswer = '';
    session.selectedTiles = [];
    session.showSilben = false;
    session.showPlDiktat = false;
    render();
  }

  function bindEvents() {
    const item = current();
    if (!item) return;

    const speakBtn = container.querySelector('#btnSpeakItem');
    if (speakBtn) {
      speakBtn.addEventListener('click', () => {
        speakGerman(item.tts || item.sentence, {
          rate: 0.92,
          button: speakBtn,
          onError: (msg) => onToast?.(msg, 'warn'),
        });
      });
    }

    container.querySelector('#btnDiktatNormal')?.addEventListener('click', (e) => {
      speakGerman(item.text, {
        rate: 0.9,
        button: e.currentTarget,
        onError: (msg) => onToast?.(msg, 'warn'),
      });
    });

    container.querySelector('#btnDiktatSlow')?.addEventListener('click', (e) => {
      speakGerman(item.text, {
        rate: 0.64,
        button: e.currentTarget,
        onError: (msg) => onToast?.(msg, 'warn'),
      });
    });

    container.querySelector('#btnDiktatSilben')?.addEventListener('click', () => {
      session.showSilben = !session.showSilben;
      render();
    });

    container.querySelector('#btnDiktatPl')?.addEventListener('click', () => {
      session.showPlDiktat = !session.showPlDiktat;
      render();
    });

    container.querySelectorAll('[data-opt-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.optIdx);
        submitCheck(item.options[i]);
      });
    });

    const inp = container.querySelector('#quizTextInput');
    if (inp) {
      inp.addEventListener('input', () => {
        session.userAnswer = inp.value;
        const checkBtn = container.querySelector('#btnCheck');
        if (checkBtn) checkBtn.disabled = !inp.value.trim();
      });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && inp.value.trim()) {
          e.preventDefault();
          submitCheck();
        }
      });
    }

    container.querySelectorAll('[data-umlaut]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = container.querySelector('#quizTextInput');
        if (!target) return;
        const ch = btn.dataset.umlaut;
        const start = target.selectionStart ?? target.value.length;
        const end = target.selectionEnd ?? target.value.length;
        target.value = target.value.slice(0, start) + ch + target.value.slice(end);
        session.userAnswer = target.value;
        target.focus();
        target.setSelectionRange(start + ch.length, start + ch.length);
        const checkBtn = container.querySelector('#btnCheck');
        if (checkBtn) checkBtn.disabled = !target.value.trim();
      });
    });

    container.querySelectorAll('[data-backspace]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = container.querySelector('#quizTextInput');
        if (!target) return;
        target.value = target.value.slice(0, -1);
        session.userAnswer = target.value;
        target.focus();
        const checkBtn = container.querySelector('#btnCheck');
        if (checkBtn) checkBtn.disabled = !target.value.trim();
      });
    });

    container.querySelectorAll('[data-tile-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.tileAdd);
        if (!session.selectedTiles.includes(i)) {
          session.selectedTiles.push(i);
          render();
        }
      });
    });

    container.querySelectorAll('[data-tile-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pos = Number(btn.dataset.tileRemove);
        session.selectedTiles.splice(pos, 1);
        render();
      });
    });

    container.querySelector('#btnResetTiles')?.addEventListener('click', () => {
      session.selectedTiles = [];
      render();
    });

    container.querySelector('#btnCheck')?.addEventListener('click', () => submitCheck());
    container.querySelector('#btnNext')?.addEventListener('click', () => nextQuestion());
  }

  function renderSummary() {
    const total = items.length;
    const pct = total > 0 ? Math.round((session.correct / total) * 100) : 0;
    const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;

    if (pct >= 70) {
      playFanfare();
      onConfetti?.();
    }

    const extraHtml = onFinish ? onFinish({ correct: session.correct, total, pct, stars, results: session.results }) : '';

    container.innerHTML = `
      <div class="container view-enter" data-heft="${heft}">
        <div class="card summary-card">
          <div class="summary-stars" aria-label="${escapeHtml(t('quiz.starsWon', { N: stars }))}">
            ${[1, 2, 3].map((n) => `<span class="${n <= stars ? '' : 'is-dim'}">★</span>`).join('')}
          </div>
          <div class="summary-score">${session.correct} / ${total} (${pct}%)</div>
          <h2>${escapeHtml(pct >= 90 ? t('quiz.super') : pct >= 70 ? t('quiz.wellDone') : pct >= 40 ? t('quiz.goodStart') : t('quiz.practiceMore'))}</h2>
          <p class="muted mt-1">
            ${escapeHtml(titleDe)} ${titlePl ? `· ${escapeHtml(titlePl)}` : ''}
          </p>
          ${extraHtml || ''}
          <div class="row mt-3" style="justify-content:center">
            <button type="button" class="btn btn--primary" id="btnRetry">${icons.rotate(17)} <span>${escapeHtml(t('quiz.again'))}</span></button>
            <a href="${backHash}" class="btn btn--secondary">${icons.arrowLeft(17)} <span>${escapeHtml(backLabel)}</span></a>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#btnRetry')?.addEventListener('click', () => {
      items.forEach((it) => { delete it._spoken; });
      session.idx = 0;
      session.correct = 0;
      session.answered = false;
      session.userAnswer = '';
      session.selectedTiles = [];
      session.results = [];
      render();
    });
  }

  // Keyboard shortcuts (1-4 for MC, Enter for Next)
  function onKey(e) {
    if (!document.body.contains(container)) return;
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    const item = current();
    if (!item) return;

    if (session.answered && e.key === 'Enter') {
      e.preventDefault();
      nextQuestion();
      return;
    }

    if (!session.answered && item.type === 'mc' && ['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      if (item.options[idx] !== undefined) {
        e.preventDefault();
        submitCheck(item.options[idx]);
      }
    }
  }

  window.addEventListener('keydown', onKey);
  render();

  return () => {
    window.removeEventListener('keydown', onKey);
    stopSpeaking();
  };
}
