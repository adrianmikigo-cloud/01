// Home view (Übersicht): Hero with Fiete & Lotta, daily goal ring, 4 tactile Themenhefte, Beilagen strip

import { HEFTE } from '../data/hefte.js';
import { SPRACHE_UNITS } from '../data/sprache.js';
import { SCHREIBEN_UNITS } from '../data/schreiben.js';
import { LESEN_TEXTS } from '../data/lesen.js';
import { MATHE_UNITS } from '../data/mathe.js';
import { FLASHCARDS } from '../data/fiszki.js';
import { getState } from '../core/store.js';
import { icons, escapeHtml, renderPlHint } from '../core/icons.js';
import { t, tl } from '../core/i18n.js';

function getHeftProgress(id, st) {
  if (id === 'sprache') {
    const total = SPRACHE_UNITS.length * 3;
    const earned = SPRACHE_UNITS.reduce((sum, u) => sum + (st.units[u.id]?.stars || 0), 0);
    return { earned, total, pct: Math.round((earned / total) * 100), label: `${earned}/${total} ★` };
  }
  if (id === 'schreiben') {
    const total = SCHREIBEN_UNITS.length * 3;
    const earned = SCHREIBEN_UNITS.reduce((sum, u) => sum + (st.units[u.id]?.stars || 0), 0);
    return { earned, total, pct: Math.round((earned / total) * 100), label: `${earned}/${total} ★` };
  }
  if (id === 'lesen') {
    const total = LESEN_TEXTS.length;
    const done = LESEN_TEXTS.filter((tx) => st.reading[tx.id]?.done).length;
    return { earned: done, total, pct: Math.round((done / total) * 100), label: t('common.textsCount', { N: `${done}/${total}` }) };
  }
  if (id === 'texte') {
    const count = st.writings.length;
    const target = 4;
    return { earned: count, total: target, pct: Math.min(100, Math.round((count / target) * 100)), label: t('common.savedCount', { N: count }) };
  }
  if (id === 'mathe') {
    const total = MATHE_UNITS.length * 3;
    const earned = MATHE_UNITS.reduce((sum, u) => sum + (st.units[u.id]?.stars || 0), 0);
    return { earned, total, pct: Math.round((earned / total) * 100), label: `${earned}/${total} ★` };
  }
  return { earned: 0, total: 1, pct: 0, label: '0%' };
}

function getGreeting(st) {
  const name = st.studentName ? `, ${escapeHtml(st.studentName)}` : '';
  const solved = st.stats.todaySolved || 0;
  if (solved === 0) return t('home.greetNew', { X: name });
  if (solved < st.settings.dailyGoal) return t('home.greetHalf', { X: name, N: st.settings.dailyGoal - solved });
  return t('home.greetDone', { X: name });
}

export function renderHome() {
  const st = getState();
  const goal = st.settings.dailyGoal || 10;
  const today = Math.min(st.stats.todaySolved || 0, goal);
  const ringR = 13;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - today / goal);
  const knownCards = Object.values(st.flashcards).filter((v) => v === 'known').length;
  const accuracy = st.stats.solvedTotal > 0 ? Math.round((st.stats.correctTotal / st.stats.solvedTotal) * 100) : 0;

  return `
    <div class="container view-enter">
      <section class="hero" aria-labelledby="heroTitle">
        <div>
          <span class="hero__tag">
            ${icons.spark(15)}
            <span>${escapeHtml(t('home.tag'))}</span>
          </span>
          <h1 id="heroTitle" class="hero__title">
            ${escapeHtml(t('home.title1'))} <span>${escapeHtml(t('home.title2'))}</span>
          </h1>
          <p class="hero__desc">
            ${t('home.desc')}
            ${renderPlHint(t('home.descHint'))}
          </p>

          <div class="hero__actions">
            <button type="button" class="btn btn--primary btn--lg" data-action="start-quick-round">
              ${icons.spark(19)}
              <span>${escapeHtml(t('home.ctaQuick'))}</span>
            </button>
            <a href="#mathe" class="btn btn--secondary btn--lg" style="border-color:var(--mathe-border);color:var(--mathe-dark)">
              ${icons.mathe(19)}
              <span>${escapeHtml(t('home.ctaMathe'))}</span>
            </a>
            <a href="#diktat" class="btn btn--secondary btn--lg">
              ${icons.speaker(19)}
              <span>${escapeHtml(t('home.ctaDiktat'))}</span>
            </a>
          </div>

          <div class="hero__stats" aria-label="${escapeHtml(t('home.statsAria'))}">
            <div class="mini-stat">
              <svg class="mini-stat__ring" viewBox="0 0 34 34" aria-hidden="true">
                <circle cx="17" cy="17" r="${ringR}" fill="none" stroke="#e9dfc4" stroke-width="4"/>
                <circle cx="17" cy="17" r="${ringR}" fill="none" stroke="#1c8556" stroke-width="4"
                  stroke-linecap="round"
                  stroke-dasharray="${ringC.toFixed(2)}"
                  stroke-dashoffset="${ringOffset.toFixed(2)}"
                  transform="rotate(-90 17 17)"/>
              </svg>
              <div>
                <div class="mini-stat__val">${st.stats.todaySolved || 0} / ${goal}</div>
                <div class="mini-stat__lbl">${escapeHtml(t('home.goal'))}</div>
              </div>
            </div>

            <div class="mini-stat">
              <span style="color:#cf4336">${icons.flame(22)}</span>
              <div>
                <div class="mini-stat__val">${st.stats.streak || 0} ${st.stats.streak === 1 ? escapeHtml(t('home.streakOne')) : escapeHtml(t('home.streakMany'))}</div>
                <div class="mini-stat__lbl">${escapeHtml(t('home.streakLabel'))}</div>
              </div>
            </div>

            <div class="mini-stat">
              <span style="color:#2463d1">${icons.check(22)}</span>
              <div>
                <div class="mini-stat__val">${st.stats.solvedTotal > 0 ? `${accuracy}%` : '–'}</div>
                <div class="mini-stat__lbl">${escapeHtml(t('home.accuracy'))} (${st.stats.solvedTotal})</div>
              </div>
            </div>
          </div>
        </div>

        <div class="hero__art">
          <picture>
            <source srcset="./assets/mascot-duo.webp" type="image/webp" />
            <img
              src="./assets/mascot-duo.jpg"
              alt="${escapeHtml(t('home.mascotAlt'))}"
              class="hero__img"
              width="320"
              height="320"
              fetchpriority="high"
            />
          </picture>
          <div class="hero__bubble" role="note">
            „${getGreeting(st)}“
          </div>
        </div>
      </section>

      <section aria-labelledby="hefteHeading">
        <div class="section-head">
          <div>
            <p class="section-head__eyebrow">${escapeHtml(t('home.eyebrowDe'))}</p>
            <h2 id="hefteHeading" class="section-head__title">${escapeHtml(t('home.pickHeft'))}</h2>
          </div>
          <span class="small muted">${escapeHtml(t('home.ownPace'))}</span>
        </div>

        <div class="hefte-grid">
          ${HEFTE.map((h) => {
            const p = getHeftProgress(h.id, st);
            return `
              <a href="${h.route}" class="notebook-card" data-heft="${h.id}">
                <div class="notebook-card__top">
                  <span class="notebook-card__label">${h.nr}</span>
                  <span class="notebook-card__icon">${icons[h.icon](24)}</span>
                </div>
                <h3 class="notebook-card__title">${escapeHtml(h.titleDe)}</h3>
                <p class="notebook-card__sub">
                  ${escapeHtml(h.descDe)}
                  ${renderPlHint(h.titlePl + ' — ' + h.descPl)}
                </p>
                <div class="notebook-card__topics">
                  ${h.chips.map((c) => `<span class="topic-tag">${escapeHtml(c)}</span>`).join('')}
                </div>
                <div class="notebook-card__foot">
                  <div class="progress-bar" role="progressbar" aria-valuenow="${p.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(t('common.progress'))} ${escapeHtml(h.titleDe)}">
                    <div class="progress-bar__fill" style="width:${p.pct}%"></div>
                  </div>
                  <span class="notebook-card__pct">${p.label}</span>
                </div>
              </a>
            `;
          }).join('')}
        </div>
      </section>

      <section aria-labelledby="matheHeading">
        <div class="section-head">
          <div>
            <p class="section-head__eyebrow">${escapeHtml(t('home.eyebrowMathe'))}</p>
            <h2 id="matheHeading" class="section-head__title">${escapeHtml(t('home.matheHead'))}</h2>
          </div>
          <span class="small muted">${escapeHtml(t('home.matheMeta'))}</span>
        </div>

        ${(() => {
          const mp = getHeftProgress('mathe', st);
          return `
            <div class="notebook-card notebook-card--wide math-grid-bg" data-heft="mathe" style="cursor:default">
              <div class="notebook-card__top">
                <span class="notebook-card__label">${escapeHtml(t('home.matheLabel'))}</span>
                <span class="notebook-card__icon">${icons.mathe(24)}</span>
              </div>
              <div class="row-between" style="align-items:flex-start;gap:1.25rem">
                <div style="flex:1;min-width:240px">
                  <h3 class="notebook-card__title" style="font-size:1.5rem">${t('home.matheTitle')}</h3>
                  <p class="notebook-card__sub">
                    ${t('home.matheDesc')}
                    ${renderPlHint(t('home.matheHint'))}
                  </p>
                  <div class="notebook-card__topics">
                    ${[0, 1, 2, 3, 4, 5].map((i) => `<span class="topic-tag">${tl('home.matheTopics', i)}</span>`).join('')}
                  </div>
                </div>
                <div class="stack" style="gap:0.5rem;min-width:220px">
                  <a href="#mathe" class="btn btn--primary">📘 ${escapeHtml(t('home.openTopics'))}</a>
                  <a href="#mathe/blitz" class="btn btn--secondary btn--sm">⚡ ${escapeHtml(t('home.blitz'))} (${st.stats.kopfrechnenDone || 0})</a>
                  <a href="#mathe/tafel" class="btn btn--secondary btn--sm">🔢 ${escapeHtml(t('home.tafel'))}</a>
                  <a href="#mathe/einheiten" class="btn btn--secondary btn--sm">📏 ${escapeHtml(t('home.units'))}</a>
                </div>
              </div>
              <div class="notebook-card__foot">
                <div class="progress-bar" role="progressbar" aria-valuenow="${mp.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(t('common.progress'))} ${escapeHtml(t('home.matheLabel'))}">
                  <div class="progress-bar__fill" style="width:${mp.pct}%"></div>
                </div>
                <span class="notebook-card__pct">${mp.label}</span>
              </div>
            </div>
          `;
        })()}
      </section>

      <section aria-labelledby="beilagenHeading">
        <div class="section-head">
          <div>
            <p class="section-head__eyebrow">${escapeHtml(t('home.eyebrowBeilagen'))}</p>
            <h2 id="beilagenHeading" class="section-head__title">${escapeHtml(t('home.beilagenHead'))}</h2>
          </div>
        </div>

        <div class="beilagen-grid">
          <a href="#fiszki" class="beilage-card">
            <span class="beilage-card__icon" style="background:#f3eeff;color:#6d3fd1">${icons.fiszki(20)}</span>
            <span class="beilage-card__title">${t('home.fiszkiTitle')}</span>
            <span class="beilage-card__desc">${escapeHtml(t('home.fiszkiDesc', { N: `${knownCards}/${FLASHCARDS.length}` }))}</span>
          </a>

          <a href="#fiszki/faecher" class="beilage-card">
            <span class="beilage-card__icon" style="background:#fef0ee;color:#cf4336">${icons.fan(20)}</span>
            <span class="beilage-card__title">${escapeHtml(t('home.faecherTitle'))}</span>
            <span class="beilage-card__desc">${escapeHtml(t('home.faecherDesc'))}</span>
          </a>

          <a href="#portfolio/diagnose" class="beilage-card">
            <span class="beilage-card__icon" style="background:#fef0ee;color:#cf4336">${icons.shield(20)}</span>
            <span class="beilage-card__title">${escapeHtml(t('home.stopTitle'))}</span>
            <span class="beilage-card__desc">${escapeHtml(t('home.stopDesc'))}</span>
          </a>

          <a href="#portfolio" class="beilage-card">
            <span class="beilage-card__icon" style="background:#fff8db;color:#945504">${icons.portfolio(20)}</span>
            <span class="beilage-card__title">${t('home.portfolioTitle')}</span>
            <span class="beilage-card__desc">${escapeHtml(t('home.portfolioDesc'))}</span>
          </a>

          <a href="#spiele" class="beilage-card" data-nav="spiele">
            <span class="beilage-card__icon" style="background:#eafaf0;color:#1c8556">🎮</span>
            <span class="beilage-card__title">${t('home.gamesTitle')}</span>
            <span class="beilage-card__desc">${escapeHtml(t('home.gamesDesc'))}</span>
          </a>
        </div>
      </section>
    </div>
  `;
}
