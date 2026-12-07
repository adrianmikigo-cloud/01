// Fiszki DE↔PL (3D flip + Leitner), searchable Wörterliste, and interactive Rechtschreib-Fächer

import { FLASHCARD_DECKS, FLASHCARDS } from '../data/fiszki.js';
import { STRATEGIES } from '../data/hefte.js';
import { getState, setFlashcardStatus } from '../core/store.js';
import { icons, escapeHtml, renderPlHint } from '../core/icons.js';
import { speakGerman, stopSpeaking } from '../core/speech.js';
import { playFlip, playCorrect } from '../core/sound.js';
import { t } from '../core/i18n.js';

export function mountFiszkiView(container, { initialMode = 'cards', initialDeck = 'auftraege', onToast }) {
  let mode = initialMode; // 'cards' | 'list' | 'faecher'
  let deck = initialDeck; // Default to the ultra-helpful textbook commands deck!
  let onlyUnlearned = false;
  let cardIdx = 0;
  let flipped = false;
  let search = '';

  function getFilteredCards() {
    const st = getState();
    return FLASHCARDS.filter((c) => {
      if (deck !== 'all' && c.deck !== deck) return false;
      if (onlyUnlearned && st.flashcards[c.id] === 'known') return false;
      if (mode === 'list' && search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          c.de.toLowerCase().includes(q) ||
          c.pl.toLowerCase().includes(q) ||
          c.ex.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }

  function render() {
    const st = getState();
    const knownTotal = Object.values(st.flashcards).filter((v) => v === 'known').length;
    const cards = getFilteredCards();
    if (cardIdx >= cards.length) cardIdx = 0;
    const card = cards[cardIdx];

    container.innerHTML = `
      <div class="container view-enter" style="--theme:var(--accent-plum);--theme-dark:#5127ad;--theme-soft:var(--accent-plum-soft);--theme-border:#cbb7f7">
        <div class="heft-banner">
          <div>
            <a href="#home" class="heft-banner__crumb">${icons.arrowLeft(15)} <span>${escapeHtml(t('common.backHome'))}</span></a>
            <h1 class="heft-banner__title">${escapeHtml(t('fiszki.title'))}</h1>
            <p class="muted mt-1">
              ${t('fiszki.desc')}
            </p>
          </div>
          <div class="heft-banner__meta">
            <span class="stat-pill"><span class="stat-pill__icon">★</span> ${escapeHtml(t('fiszki.knownCount', { N: knownTotal, A: FLASHCARDS.length }))}</span>
          </div>
        </div>

        <div class="row-between" style="margin-bottom:1.1rem">
          <div class="pill-tabs">
            <button type="button" class="pill-tab ${mode === 'cards' ? 'is-active' : ''}" data-mode="cards">${icons.fiszki(15)} <span>${escapeHtml(t('fiszki.tabCards'))}</span></button>
            <button type="button" class="pill-tab ${mode === 'list' ? 'is-active' : ''}" data-mode="list">📖 <span>${escapeHtml(t('fiszki.tabList'))}</span></button>
            <button type="button" class="pill-tab ${mode === 'faecher' ? 'is-active' : ''}" data-mode="faecher">${icons.fan(15)} <span>${escapeHtml(t('heft.faecherBtn'))}</span></button>
          </div>
          ${mode === 'list'
            ? `<input type="search" id="dictSearch" class="search-input" placeholder="${escapeHtml(t('fiszki.searchPh'))}" value="${escapeHtml(search)}" aria-label="${escapeHtml(t('fiszki.searchPh'))}" />`
            : ''}
        </div>

        ${mode !== 'faecher'
          ? `
            <div class="row-between" style="margin-bottom:0.85rem">
              <div class="pill-tabs">
                ${FLASHCARD_DECKS.map((d) => {
                  const cnt = d.id === 'all' ? FLASHCARDS.length : FLASHCARDS.filter((c) => c.deck === d.id).length;
                  return `<button type="button" class="btn btn--sm ${deck === d.id ? 'btn--primary' : 'btn--secondary'}" data-deck="${d.id}">${escapeHtml(d.labelDe)} (${cnt})</button>`;
                }).join('')}
              </div>
              ${mode === 'cards'
                ? `<label class="small row" style="font-weight:800;cursor:pointer"><input type="checkbox" id="chkUnlearned" ${onlyUnlearned ? 'checked' : ''} /> ${escapeHtml(t('fiszki.onlyUnlearned'))}</label>`
                : ''}
            </div>
          `
          : ''}

        ${mode === 'cards' ? renderCardsMode(cards, card, st) : ''}
        ${mode === 'list' ? renderListMode(cards, st) : ''}
        ${mode === 'faecher' ? renderFaecherMode() : ''}
      </div>
    `;

    bind(cards, card);
  }

  function renderCardsMode(cards, card, st) {
    if (!card) {
      return `
        <div class="card summary-card">
          <div style="font-size:2.6rem">🎉</div>
          <h2>${escapeHtml(t('fiszki.allLearnedH'))}</h2>
          <p class="muted mt-1">${escapeHtml(t('fiszki.allLearnedP'))}</p>
          <button type="button" class="btn btn--primary mt-2" id="btnShowAllCards">${escapeHtml(t('fiszki.showAll'))}</button>
        </div>
      `;
    }
    const status = st.flashcards[card.id];
    const deckMeta = FLASHCARD_DECKS.find((d) => d.id === card.deck);
    return `
      <div class="flashcard-stage">
        <div class="row-between" style="margin-bottom:0.55rem">
          <span class="small muted"><strong>${escapeHtml(deckMeta?.labelDe || '')}</strong> · ${escapeHtml(deckMeta?.labelPl || '')}</span>
          <span class="quiz-counter">${cardIdx + 1} / ${cards.length} ${status === 'known' ? escapeHtml(t('fiszki.knownBadge')) : ''}</span>
        </div>

        <div class="flashcard ${flipped ? 'is-flipped' : ''}" id="flashcardBox" role="button" tabindex="0" aria-label="${escapeHtml(t('fiszki.flipAria'))}">
          <div class="flashcard__face flashcard__face--front">
            <span class="strategy-chip">${escapeHtml(t('fiszki.german'))}</span>
            <div class="flashcard__term">${escapeHtml(card.de)}</div>
            <button type="button" class="tts-btn" id="btnSpeakCard">${icons.speaker(16)} <span>${escapeHtml(t('fiszki.listenDe'))}</span></button>
            <span class="flashcard__hint">${escapeHtml(t('fiszki.frontHint'))}</span>
          </div>
          <div class="flashcard__face flashcard__face--back">
            <span class="strategy-chip" style="background:#eaf9f1;color:#146340;border-color:#b3e5cb">${escapeHtml(t('fiszki.backChip'))}</span>
            <div class="flashcard__term" style="font-size:clamp(1.35rem,3vw,1.8rem)">${escapeHtml(card.pl)}</div>
            <div class="flashcard__example"><strong>${escapeHtml(t('fiszki.example'))}</strong> ${escapeHtml(card.ex)}</div>
            <button type="button" class="tts-btn" id="btnSpeakExample">${icons.speaker(15)} <span>${escapeHtml(t('fiszki.listenExample'))}</span></button>
            <span class="flashcard__hint">${escapeHtml(t('fiszki.backHint'))}</span>
          </div>
        </div>

        <div class="row mt-2" style="justify-content:center">
          <button type="button" class="btn btn--secondary" id="btnPrevCard" aria-label="${escapeHtml(t('fiszki.prevAria'))}">${icons.arrowLeft(16)}</button>
          <button type="button" class="btn btn--danger" id="btnPracticeCard">${escapeHtml(t('fiszki.practice'))}</button>
          <button type="button" class="btn btn--ok" id="btnKnowCard">${escapeHtml(t('fiszki.know'))}</button>
          <button type="button" class="btn btn--secondary" id="btnNextCard" aria-label="${escapeHtml(t('fiszki.nextAria'))}">${icons.arrowRight(16)}</button>
        </div>
      </div>
    `;
  }

  function renderListMode(cards, st) {
    return `
      <div class="card" style="overflow:hidden">
        <div class="data-table-wrap" style="margin-top:0;border:none">
          <table class="data-table">
            <thead>
              <tr>
                <th>${escapeHtml(t('fiszki.german'))}</th>
                <th>${escapeHtml(t('fiszki.polish'))}</th>
                <th>${escapeHtml(t('fiszki.example'))}</th>
                <th style="width:110px">${escapeHtml(t('fiszki.thAudio'))}</th>
              </tr>
            </thead>
            <tbody>
              ${cards.length
                ? cards
                    .map(
                      (c) => `
                      <tr>
                        <td><strong>${escapeHtml(c.de)}</strong></td>
                        <td>${escapeHtml(c.pl)}</td>
                        <td class="small muted">${escapeHtml(c.ex)}</td>
                        <td>
                          <div class="row" style="gap:0.3rem;flex-wrap:nowrap">
                            <button type="button" class="icon-btn" style="width:32px;height:32px" data-say="${escapeHtml(c.de)}" aria-label="${escapeHtml(t('fiszki.sayAria', { W: c.de }))}">${icons.speaker(15)}</button>
                            <button type="button" class="icon-btn ${st.flashcards[c.id] === 'known' ? 'is-active' : ''}" style="width:32px;height:32px" data-toggle-known="${c.id}" title="${escapeHtml(t('fiszki.markKnown'))}">${icons.check(15)}</button>
                          </div>
                        </td>
                      </tr>
                    `
                    )
                    .join('')
                : `<tr><td colspan="4" class="muted" style="text-align:center;padding:1.5rem">${escapeHtml(t('fiszki.noResults', { Q: search }))}</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderFaecherMode() {
    return `
      <section>
        <div class="card p-card" style="margin-bottom:1rem;background:var(--bg-warm)">
          <h2>${escapeHtml(t('fiszki.faecherH'))}</h2>
          <p class="muted small mt-1">
            ${t('fiszki.faecherP')}
          </p>
        </div>
        <div class="faecher-grid">
          ${STRATEGIES.map(
            (s) => `
            <article class="faecher-card" style="--faecher-color:${s.color}">
              <div style="font-size:1.5rem" aria-hidden="true">${s.icon}</div>
              <h3>${escapeHtml(s.titleDe)}</h3>
              <div class="small" style="font-weight:800;color:${s.color}">${escapeHtml(s.titlePl)}</div>
              <p class="small">${escapeHtml(s.ruleDe)}</p>
              ${renderPlHint(s.rulePl)}
              <div class="chip-bank" style="margin-top:auto;padding-top:0.5rem">
                ${s.examples
                  .map(
                    (ex) =>
                      `<button type="button" class="topic-tag" style="cursor:pointer" data-say="${escapeHtml(ex.replace(/→|←|-/g, ' '))}" title="${escapeHtml(t('fiszki.clickToListen'))}">🔊 ${escapeHtml(ex)}</button>`
                  )
                  .join('')}
              </div>
            </article>
          `
          ).join('')}
        </div>
      </section>
    `;
  }

  function bind(cards, card) {
    container.querySelectorAll('[data-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        stopSpeaking();
        mode = b.dataset.mode;
        render();
      });
    });

    container.querySelectorAll('[data-deck]').forEach((b) => {
      b.addEventListener('click', () => {
        stopSpeaking();
        deck = b.dataset.deck;
        cardIdx = 0;
        flipped = false;
        render();
      });
    });

    container.querySelector('#chkUnlearned')?.addEventListener('change', (e) => {
      onlyUnlearned = e.target.checked;
      cardIdx = 0;
      flipped = false;
      render();
    });

    container.querySelector('#btnShowAllCards')?.addEventListener('click', () => {
      onlyUnlearned = false;
      cardIdx = 0;
      render();
    });

    const dictSearch = container.querySelector('#dictSearch');
    if (dictSearch) {
      dictSearch.addEventListener('input', () => {
        search = dictSearch.value;
        const pos = dictSearch.selectionStart;
        render();
        const nextInp = container.querySelector('#dictSearch');
        if (nextInp) {
          nextInp.focus();
          nextInp.setSelectionRange(pos, pos);
        }
      });
    }

    const box = container.querySelector('#flashcardBox');
    if (box) {
      box.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        flipped = !flipped;
        playFlip();
        box.classList.toggle('is-flipped', flipped);
      });
    }

    container.querySelector('#btnSpeakCard')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (card) speakGerman(card.de, { rate: 0.88, button: e.currentTarget, onError: (m) => onToast?.(m, 'warn') });
    });

    container.querySelector('#btnSpeakExample')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (card) speakGerman(card.ex, { rate: 0.9, button: e.currentTarget, onError: (m) => onToast?.(m, 'warn') });
    });

    container.querySelector('#btnPrevCard')?.addEventListener('click', () => {
      cardIdx = (cardIdx - 1 + cards.length) % cards.length;
      flipped = false;
      render();
    });

    container.querySelector('#btnNextCard')?.addEventListener('click', () => {
      cardIdx = (cardIdx + 1) % cards.length;
      flipped = false;
      render();
    });

    container.querySelector('#btnPracticeCard')?.addEventListener('click', () => {
      if (!card) return;
      setFlashcardStatus(card.id, 'practice');
      cardIdx = (cardIdx + 1) % cards.length;
      flipped = false;
      render();
    });

    container.querySelector('#btnKnowCard')?.addEventListener('click', () => {
      if (!card) return;
      setFlashcardStatus(card.id, 'known');
      playCorrect();
      if (!onlyUnlearned) cardIdx = (cardIdx + 1) % cards.length;
      flipped = false;
      render();
    });

    container.querySelectorAll('[data-say]').forEach((b) => {
      b.addEventListener('click', () => {
        speakGerman(b.dataset.say, { rate: 0.88, button: b, onError: (m) => onToast?.(m, 'warn') });
      });
    });

    container.querySelectorAll('[data-toggle-known]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.toggleKnown;
        const cur = getState().flashcards[id];
        setFlashcardStatus(id, cur === 'known' ? 'practice' : 'known');
        render();
      });
    });
  }

  function onKey(e) {
    if (mode !== 'cards') return;
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    const cards = getFilteredCards();
    const card = cards[cardIdx];
    if (!card) return;
    if (e.code === 'Space') {
      e.preventDefault();
      flipped = !flipped;
      playFlip();
      container.querySelector('#flashcardBox')?.classList.toggle('is-flipped', flipped);
    } else if (e.key === '1') {
      container.querySelector('#btnPracticeCard')?.click();
    } else if (e.key === '2') {
      container.querySelector('#btnKnowCard')?.click();
    } else if (e.key.toLowerCase() === 'a') {
      speakGerman(card.de, { rate: 0.88, onError: (m) => onToast?.(m, 'warn') });
    }
  }

  window.addEventListener('keydown', onKey);
  render();

  return () => {
    window.removeEventListener('keydown', onKey);
    stopSpeaking();
  };
}
