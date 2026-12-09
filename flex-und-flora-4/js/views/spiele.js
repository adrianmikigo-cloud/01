// Mini-games hub: vocabulary practice plus three maths games tied to the current test topics.
//  - Memory and Wort-Schnapp: practise German ↔ Polish vocabulary.
//  - Million Mission: one dynamic question for each of the seven Elternbrief topics.
//  - Number Line Rally: place targets interactively from 10,000 to 1,000,000.
//  - Fahrkarten-Fuchs: calculate a round trip and choose a complete German answer sentence.

import { FLASHCARDS } from '../data/fiszki.js';
import { getState, addPoints, getLevel } from '../core/store.js';
import { icons, escapeHtml } from '../core/icons.js';
import { speakGerman } from '../core/speech.js';
import { t } from '../core/i18n.js';
import { getAvatarSvg } from '../core/avatars.js';
import { mountFahrkartenFox, mountMathMission, mountNumberLineRally } from './math-games.js';

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export function mountSpieleView(container, opts = {}) {
  const { onToast, onConfetti, onPickAvatar, initialGame = 'list' } = opts;
  let current = ['memory', 'snap', 'mission', 'line', 'travel'].includes(initialGame) ? initialGame : 'list';
  let activeGameCleanup = null;
  let timers = [];

  const inARow = (fn, ms) => {
    const id = setTimeout(() => {
      timers = timers.filter((x) => x !== id);
      fn();
    }, ms);
    timers.push(id);
    return id;
  };
  const every = (fn, ms) => {
    const id = setInterval(fn, ms);
    timers.push(id);
    return id;
  };
  const stopTimers = () => {
    timers.forEach((id) => {
      clearTimeout(id);
      clearInterval(id);
    });
    timers = [];
  };

  function shell(inner) {
    const pts = getState().stats.points || 0;
    const lvl = getLevel(pts);
    return `
      <div class="container view-enter" data-heft="spiele">
        <div class="spiele-hero">
          <button type="button" class="avatar-hero" id="btnSpieleAvatar" title="${escapeHtml(
            t('avatar.title')
          )}" aria-label="${escapeHtml(t('avatar.title'))}">${getAvatarSvg(getState().avatarId)}</button>
          <div style="flex:1;min-width:200px">
            <h1 class="spiele-hero__title">${escapeHtml(t('spiele.title'))}</h1>
            <p class="muted mt-1">${escapeHtml(t('spiele.desc'))}</p>
            <div class="spiele-hero__stats">
              <span class="stat-pill stat-pill--points" data-i18n-title="punkte.title">
                <span class="stat-pill__icon" aria-hidden="true">🪙</span> ${pts}
                <span class="stat-pill__lvl">L<span>${lvl}</span></span>
              </span>
            </div>
          </div>
        </div>
        ${inner}
      </div>`;
  }

  function render() {
    activeGameCleanup?.();
    activeGameCleanup = null;
    if (current === 'memory') renderMemory();
    else if (current === 'snap') renderSnap();
    else if (current === 'mission') {
      activeGameCleanup = mountMathMission(container, {
        shell,
        onBack: backToList,
        onConfetti,
        onToast,
      });
    } else if (current === 'line') {
      activeGameCleanup = mountNumberLineRally(container, {
        shell,
        onBack: backToList,
        onConfetti,
      });
    } else if (current === 'travel') {
      activeGameCleanup = mountFahrkartenFox(container, {
        shell,
        onBack: backToList,
        onConfetti,
        onToast,
      });
    } else renderList();
  }

  function backToList() {
    current = 'list';
    render();
  }

  function renderList() {
    container.innerHTML = shell(`
      <h2 class="section-head__title mt-3">${escapeHtml(t('spiele.subtitle'))}</h2>
      <div class="games-grid">
        <button type="button" class="game-card" data-game="memory">
          <span class="game-card__icon">🃏</span>
          <h3>${escapeHtml(t('spiele.memoryTitle'))}</h3>
          <p class="muted small">${escapeHtml(t('spiele.memoryDesc'))}</p>
          <span class="btn btn--primary btn--sm mt-2">${escapeHtml(t('spiele.play'))} ${icons.arrowRight(15)}</span>
        </button>
        <button type="button" class="game-card" data-game="snap">
          <span class="game-card__icon">⚡</span>
          <h3>${escapeHtml(t('spiele.snapTitle'))}</h3>
          <p class="muted small">${escapeHtml(t('spiele.snapDesc'))}</p>
          <span class="btn btn--primary btn--sm mt-2">${escapeHtml(t('spiele.play'))} ${icons.arrowRight(15)}</span>
        </button>
        <button type="button" class="game-card game-card--math" data-game="mission">
          <span class="game-card__icon" aria-hidden="true">🧭</span>
          <h3>${escapeHtml(t('spiele.missionTitle'))}</h3>
          <p class="muted small">${escapeHtml(t('spiele.missionDesc'))}</p>
          <span class="btn btn--primary btn--sm mt-2">${escapeHtml(t('spiele.play'))} ${icons.arrowRight(15)}</span>
        </button>
        <button type="button" class="game-card game-card--math" data-game="line">
          <span class="game-card__icon" aria-hidden="true">📍</span>
          <h3>${escapeHtml(t('spiele.lineTitle'))}</h3>
          <p class="muted small">${escapeHtml(t('spiele.lineDesc'))}</p>
          <span class="btn btn--primary btn--sm mt-2">${escapeHtml(t('spiele.play'))} ${icons.arrowRight(15)}</span>
        </button>
        <button type="button" class="game-card game-card--math" data-game="travel">
          <span class="game-card__icon" aria-hidden="true">🦊</span>
          <h3>${escapeHtml(t('spiele.travelTitle'))}</h3>
          <p class="muted small">${escapeHtml(t('spiele.travelDesc'))}</p>
          <span class="btn btn--primary btn--sm mt-2">${escapeHtml(t('spiele.play'))} ${icons.arrowRight(15)}</span>
        </button>
      </div>
    `);
    container.querySelectorAll('[data-game]').forEach((b) =>
      b.addEventListener('click', () => {
        current = b.dataset.game;
        render();
      })
    );
    container.querySelector('#btnSpieleAvatar')?.addEventListener('click', () => onPickAvatar && onPickAvatar());
  }

  // ——— Game 1: Memory (Paare finden) ———
  function renderMemory() {
    const pairs = shuffle(FLASHCARDS.filter((f) => f.deck === 'auftraege')).slice(0, 6);
    let cards = [];
    pairs.forEach((p) => {
      cards.push({ id: p.id + '-de', pair: p.id, text: p.de, side: 'de' });
      cards.push({ id: p.id + '-pl', pair: p.id, text: p.pl, side: 'pl' });
    });
    cards = shuffle(cards);
    let first = null;
    let lock = false;
    let found = 0;
    let moves = 0;

    function drawBoard() {
      container.innerHTML = shell(`
        <button type="button" class="btn btn--secondary btn--sm" id="btnBack">${icons.arrowLeft(15)} <span>${escapeHtml(
          t('spiele.back')
        )}</span></button>
        <div class="row-between mt-2">
          <span class="strategy-chip">${escapeHtml(t('spiele.pairsFound', { N: found, M: pairs.length }))}</span>
          <span class="strategy-chip">${escapeHtml(t('spiele.moves', { N: moves }))}</span>
        </div>
        <div class="memory-grid">
          ${cards
            .map(
              (c, i) => `
            <button type="button" class="memory-card ${c.done ? 'is-done' : ''} ${
                c.flipped ? 'is-flipped' : ''
              }" data-idx="${i}" ${c.done ? 'disabled' : ''} aria-label="${escapeHtml(t('spiele.tapCard'))}">
              <span class="memory-card__face">${escapeHtml(c.flipped || c.done ? c.text : '?')}</span>
            </button>`
            )
            .join('')}
        </div>
      `);
      container.querySelector('#btnBack').addEventListener('click', () => {
        current = 'list';
        render();
      });
      container.querySelectorAll('.memory-card').forEach((btn) =>
        btn.addEventListener('click', () => onCard(Number(btn.dataset.idx)))
      );
    }

    function onCard(i) {
      const c = cards[i];
      if (lock || c.flipped || c.done) return;
      c.flipped = true;
      if (first === null) {
        first = i;
        drawBoard();
        return;
      }
      moves += 1;
      const a = cards[first];
      const b = cards[i];
      if (a.pair === b.pair) {
        a.done = b.done = true;
        found += 1;
        addPoints(20);
        onToast && onToast(t('spiele.pointsEarned', { N: 20 }), 'ok');
        const last = found === pairs.length;
        first = null;
        drawBoard();
        if (last) win();
      } else {
        lock = true;
        drawBoard();
        inARow(() => {
          a.flipped = b.flipped = false;
          lock = false;
          first = null;
          drawBoard();
        }, 900);
      }
    }

    function win() {
      onConfetti && onConfetti();
      container.innerHTML = shell(`
        <div class="card summary-card">
          <h2>${escapeHtml(t('spiele.win'))} 🎉</h2>
          <p class="muted">${escapeHtml(t('spiele.winMemory'))}</p>
          <p class="mt-1">${escapeHtml(t('spiele.pairsFound', { N: found, M: pairs.length }))} · ${escapeHtml(
            t('spiele.moves', { N: moves })
          )}</p>
          <div class="row mt-3" style="justify-content:center">
            <button type="button" class="btn btn--primary" id="btnAgain">${icons.rotate(17)} <span>${escapeHtml(
              t('spiele.again')
            )}</span></button>
            <button type="button" class="btn btn--secondary" id="btnHome">${escapeHtml(t('spiele.back'))}</button>
          </div>
        </div>
      `);
      container.querySelector('#btnAgain').addEventListener('click', () => {
        current = 'memory';
        render();
      });
      container.querySelector('#btnHome').addEventListener('click', () => {
        current = 'list';
        render();
      });
    }

    drawBoard();
  }

  // ——— Game 2: Wort-Schnapp (Schnell denken) ———
  function renderSnap() {
    const pool = FLASHCARDS.filter((f) => f.deck === 'auftraege');
    const ROUNDS = 12;
    const TIME = 9000;
    let round = 0;
    let correct = 0;
    let streak = 0;
    let best = 0;
    let totalEarned = 0;
    let q = null;
    let opts = [];
    let answered = false;
    let timeLeft = TIME;
    let clock = null;

    const stopClock = () => {
      if (clock) {
        clearInterval(clock);
        clock = null;
      }
    };

    function paint() {
      container.innerHTML = shell(`
        <button type="button" class="btn btn--secondary btn--sm" id="btnBack">${icons.arrowLeft(15)} <span>${escapeHtml(
          t('spiele.back')
        )}</span></button>
        <div class="row-between mt-2">
          <span class="strategy-chip">${escapeHtml(t('spiele.round', { N: round, M: ROUNDS }))}</span>
          <span class="strategy-chip">✓ ${correct}/${ROUNDS} · 🔥 ${streak}</span>
        </div>
        <div class="snap-card">
          <div class="snap-word">${escapeHtml(q.de)}</div>
          <button type="button" class="tts-btn" id="btnSpeakQ">${icons.speaker(16)} <span>DE</span></button>
          <div class="snap-time" aria-hidden="true"><div class="snap-time__bar" id="snapTime" style="width:100%"></div></div>
          <p class="small muted">${escapeHtml(t('spiele.timeLeft'))}</p>
          <div class="options-grid">
            ${opts
              .map(
                (o, i) =>
                  `<button type="button" class="opt-btn" data-opt="${i}" ${
                    answered ? 'disabled' : ''
                  }>${escapeHtml(o)}</button>`
              )
              .join('')}
          </div>
        </div>
      `);
      container.querySelector('#btnBack').addEventListener('click', () => {
        stopClock();
        current = 'list';
        render();
      });
      container.querySelector('#btnSpeakQ')?.addEventListener('click', () =>
        speakGerman(q.de, { rate: 0.9 })
      );
      container.querySelectorAll('[data-opt]').forEach((b) =>
        b.addEventListener('click', () => resolve(Number(b.dataset.opt)))
      );
    }

    function paintResult(ok, chosen) {
      container.innerHTML = shell(`
        <button type="button" class="btn btn--secondary btn--sm" id="btnBack" style="visibility:hidden"><span>${escapeHtml(
          t('spiele.back')
        )}</span></button>
        <div class="row-between mt-2">
          <span class="strategy-chip">${escapeHtml(t('spiele.round', { N: round, M: ROUNDS }))}</span>
          <span class="strategy-chip">✓ ${correct}/${ROUNDS} · 🔥 ${streak}</span>
        </div>
        <div class="snap-card">
          <div class="snap-word">${escapeHtml(q.de)}</div>
          <div class="feedback ${ok ? 'feedback--ok' : 'feedback--err'}" role="alert">
            <div class="feedback__title">${escapeHtml(ok ? t('quiz.feedbackOk') : t('quiz.feedbackBad'))}</div>
            <div>${escapeHtml(q.pl)}</div>
          </div>
          <div class="options-grid">
            ${opts
              .map(
                (o, i) =>
                  `<button type="button" class="opt-btn ${
                    o === q.pl ? 'is-correct' : o === chosen && !ok ? 'is-wrong' : ''
                  }" disabled>${escapeHtml(o)}</button>`
              )
              .join('')}
          </div>
        </div>
      `);
    }

    function resolve(choiceIdx) {
      if (answered) return;
      answered = true;
      stopClock();
      const chosen = opts[choiceIdx];
      const ok = chosen === q.pl;
      if (ok) {
        correct += 1;
        streak += 1;
        best = Math.max(best, streak);
        const g = 15;
        totalEarned += g;
        addPoints(g);
        onToast && onToast(t('spiele.pointsEarned', { N: g }), 'ok');
      } else {
        streak = 0;
      }
      paintResult(ok, chosen);
      inARow(() => next(), 1300);
    }

    function next() {
      if (round >= ROUNDS) return end();
      const item = pool[Math.floor(Math.random() * pool.length)];
      q = item;
      const wrong = shuffle(pool.filter((f) => f.id !== item.id)).slice(0, 3).map((f) => f.pl);
      opts = shuffle([item.pl, ...wrong]);
      answered = false;
      timeLeft = TIME;
      round += 1;
      paint();
      clock = every(() => {
        timeLeft -= 100;
        const bar = container.querySelector('#snapTime');
        if (bar) bar.style.width = `${Math.max(0, (timeLeft / TIME) * 100)}%`;
        if (timeLeft <= 0) {
          stopClock();
          if (!answered) resolve(-1);
        }
      }, 100);
    }

    function end() {
      onConfetti && onConfetti();
      container.innerHTML = shell(`
        <div class="card summary-card">
          <h2>${escapeHtml(t('spiele.win'))} 🎉</h2>
          <p class="muted">${escapeHtml(t('spiele.snapSummary', { N: correct, M: ROUNDS, S: best }))}</p>
          <p class="mt-1">${escapeHtml(t('spiele.pointsEarned', { N: totalEarned }))}</p>
          <div class="row mt-3" style="justify-content:center">
            <button type="button" class="btn btn--primary" id="btnAgain">${icons.rotate(17)} <span>${escapeHtml(
              t('spiele.again')
            )}</span></button>
            <button type="button" class="btn btn--secondary" id="btnHome">${escapeHtml(t('spiele.back'))}</button>
          </div>
        </div>
      `);
      container.querySelector('#btnAgain').addEventListener('click', () => {
        current = 'snap';
        render();
      });
      container.querySelector('#btnHome').addEventListener('click', () => {
        current = 'list';
        render();
      });
    }

    next();
  }

  render();

  return () => {
    stopTimers();
    activeGameCleanup?.();
    activeGameCleanup = null;
  };
}
