// Home view (Übersicht): Hero with Fiete & Lotta, daily goal ring, 4 tactile Themenhefte, Beilagen strip

import { HEFTE } from '../data/hefte.js';
import { SPRACHE_UNITS } from '../data/sprache.js';
import { SCHREIBEN_UNITS } from '../data/schreiben.js';
import { LESEN_TEXTS } from '../data/lesen.js';
import { FLASHCARDS } from '../data/fiszki.js';
import { getState } from '../core/store.js';
import { icons, escapeHtml, renderPlHint } from '../core/icons.js';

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
    const done = LESEN_TEXTS.filter((t) => st.reading[t.id]?.done).length;
    return { earned: done, total, pct: Math.round((done / total) * 100), label: `${done}/${total} Texte` };
  }
  if (id === 'texte') {
    const count = st.writings.length;
    const target = 4;
    return { earned: count, total: target, pct: Math.min(100, Math.round((count / target) * 100)), label: `${count} gespeichert` };
  }
  return { earned: 0, total: 1, pct: 0, label: '0%' };
}

function getGreeting(st) {
  const name = st.studentName ? `, ${escapeHtml(st.studentName)}` : '';
  const solved = st.stats.todaySolved || 0;
  if (solved === 0) return `Hallo${name}! Bereit für Deutsch 4?`;
  if (solved < st.settings.dailyGoal) return `Super Start${name}! Noch ${st.settings.dailyGoal - solved} bis zum Tagesziel!`;
  return `Klasse gemacht${name}! Tagesziel erreicht!`;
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
            <span>Grundschule · 4. Klasse · DE ↔ PL</span>
          </span>
          <h1 id="heroTitle" class="hero__title">
            Lerne Deutsch <span>mit Fiete &amp; Lotta!</span>
          </h1>
          <p class="hero__desc">
            Vier interaktive Themenhefte nach dem Konzept von <strong>Flex und Flora 4</strong> – auf drei Niveaustufen (I–III), mit Vorlesefunktion und polnischer Hilfe.
            ${renderPlHint('Cztery interaktywne zeszyty tematyczne dopasowane do programu Flex und Flora 4: gramatyka, ortografia, dyktando z lektorem DE, czytanie, warsztat Haiku i fiszki poleceń.')}
          </p>

          <div class="hero__actions">
            <button type="button" class="btn btn--primary btn--lg" data-action="start-quick-round">
              ${icons.spark(19)}
              <span>Los geht’s! · Szybka runda (5)</span>
            </button>
            <a href="#diktat" class="btn btn--secondary btn--lg">
              ${icons.speaker(19)}
              <span>Hör-Diktat (TTS)</span>
            </a>
            <a href="#fiszki" class="btn btn--secondary btn--lg">
              ${icons.fiszki(18)}
              <span>Polecenia DE↔PL</span>
            </a>
          </div>

          <div class="hero__stats" aria-label="Twoje statystyki">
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
                <div class="mini-stat__lbl">Tagesziel · Dziś</div>
              </div>
            </div>

            <div class="mini-stat">
              <span style="color:#cf4336">${icons.flame(22)}</span>
              <div>
                <div class="mini-stat__val">${st.stats.streak || 0} ${st.stats.streak === 1 ? 'Tag' : 'Tage'}</div>
                <div class="mini-stat__lbl">Seria nauki</div>
              </div>
            </div>

            <div class="mini-stat">
              <span style="color:#2463d1">${icons.check(22)}</span>
              <div>
                <div class="mini-stat__val">${st.stats.solvedTotal > 0 ? `${accuracy}%` : '–'}</div>
                <div class="mini-stat__lbl">Trafność (${st.stats.solvedTotal})</div>
              </div>
            </div>
          </div>
        </div>

        <div class="hero__art">
          <picture>
            <source srcset="./assets/mascot-duo.webp" type="image/webp" />
            <img
              src="./assets/mascot-duo.jpg"
              alt="Fiete der Fuchs und Lotta die Eule — Twoi pomocnicy do nauki niemieckiego"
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
            <p class="section-head__eyebrow">Lernpaket Deutsch 4 · 4 Kompetenzbereiche</p>
            <h2 id="hefteHeading" class="section-head__title">Wähle dein Themenheft · Wybierz zeszyt</h2>
          </div>
          <span class="small muted">Arbeite in deinem eigenen Tempo! (I · II · III)</span>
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
                  <div class="progress-bar" role="progressbar" aria-valuenow="${p.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Postęp ${escapeHtml(h.titleDe)}">
                    <div class="progress-bar__fill" style="width:${p.pct}%"></div>
                  </div>
                  <span class="notebook-card__pct">${p.label}</span>
                </div>
              </a>
            `;
          }).join('')}
        </div>
      </section>

      <section aria-labelledby="beilagenHeading">
        <div class="section-head">
          <div>
            <p class="section-head__eyebrow">Digitale Beilagen · Pomocniki z pakietu</p>
            <h2 id="beilagenHeading" class="section-head__title">Wachlarz, fiszki i test Stoppschild</h2>
          </div>
        </div>

        <div class="beilagen-grid">
          <a href="#fiszki" class="beilage-card">
            <span class="beilage-card__icon" style="background:#f3eeff;color:#6d3fd1">${icons.fiszki(20)}</span>
            <span class="beilage-card__title">Fachwörter &amp; Fiszki</span>
            <span class="beilage-card__desc">${knownCards}/${FLASHCARDS.length} opanowanych · w tym polecenia z książki!</span>
          </a>

          <a href="#fiszki/faecher" class="beilage-card">
            <span class="beilage-card__icon" style="background:#fef0ee;color:#cf4336">${icons.fan(20)}</span>
            <span class="beilage-card__title">Rechtschreib-Fächer</span>
            <span class="beilage-card__desc">5 strategii pisowni: Schwingen, Verlängern, Ableiten…</span>
          </a>

          <a href="#portfolio/diagnose" class="beilage-card">
            <span class="beilage-card__icon" style="background:#fef0ee;color:#cf4336">${icons.shield(20)}</span>
            <span class="beilage-card__title">Stoppschild · Test</span>
            <span class="beilage-card__desc">Krótki test diagnostyczny z podpowiedzią, co powtórzyć.</span>
          </a>

          <a href="#portfolio" class="beilage-card">
            <span class="beilage-card__icon" style="background:#fff8db;color:#945504">${icons.portfolio(20)}</span>
            <span class="beilage-card__title">„Das kann ich jetzt!“</span>
            <span class="beilage-card__desc">Portfolio postępów, odznaki i dyplom do wydruku.</span>
          </a>
        </div>
      </section>
    </div>
  `;
}
