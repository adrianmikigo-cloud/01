// Home view (Übersicht): Hero with Fiete & Lotta, daily goal ring, 4 tactile Themenhefte, Beilagen strip

import { HEFTE } from '../data/hefte.js';
import { SPRACHE_UNITS } from '../data/sprache.js';
import { SCHREIBEN_UNITS } from '../data/schreiben.js';
import { LESEN_TEXTS } from '../data/lesen.js';
import { MATHE_UNITS } from '../data/mathe.js';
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
  if (solved === 0) return `Hallo${name}! Bereit für Deutsch & Mathe 4?`;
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
            Deutsch &amp; Mathe 4 <span>mit Fiete &amp; Lotta!</span>
          </h1>
          <p class="hero__desc">
            Interaktive Themenhefte nach dem Konzept von <strong>Flex und Flora 4 (Deutsch)</strong> &amp; <strong>Flex und Flo 4 (Mathematik)</strong> – auf drei Niveaustufen (I–III), mit Vorlesefunktion und polnischer Hilfe.
            ${renderPlHint('4 zeszyty z języka niemieckiego oraz pełny dział matematyki dla 4. klasy Grundschule: 108 zadań, dyktando TTS, Kopfrechnen-Blitz, tabela pozycyjna do 1 000 000 i fiszki DE↔PL.')}
          </p>

          <div class="hero__actions">
            <button type="button" class="btn btn--primary btn--lg" data-action="start-quick-round">
              ${icons.spark(19)}
              <span>Los geht’s! · Szybka runda (5)</span>
            </button>
            <a href="#mathe" class="btn btn--secondary btn--lg" style="border-color:var(--mathe-border);color:var(--mathe-dark)">
              ${icons.mathe(19)}
              <span>Mathematik 4 · NOWOŚĆ</span>
            </a>
            <a href="#diktat" class="btn btn--secondary btn--lg">
              ${icons.speaker(19)}
              <span>Hör-Diktat (TTS)</span>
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

      <section aria-labelledby="matheHeading">
        <div class="section-head">
          <div>
            <p class="section-head__eyebrow">Lernpaket Mathematik 4 · Flex und Flo Companion</p>
            <h2 id="matheHeading" class="section-head__title">Mathematik 4 · Klasa 4 (NOWOŚĆ)</h2>
          </div>
          <span class="small muted">6 Themen (36 Aufgaben) + 3 interaktive Trainer</span>
        </div>

        ${(() => {
          const mp = getHeftProgress('mathe', st);
          return `
            <div class="notebook-card notebook-card--wide math-grid-bg" data-heft="mathe" style="cursor:default">
              <div class="notebook-card__top">
                <span class="notebook-card__label">Mathe 4 · Bis 1 000 000</span>
                <span class="notebook-card__icon">${icons.mathe(24)}</span>
              </div>
              <div class="row-between" style="align-items:flex-start;gap:1.25rem">
                <div style="flex:1;min-width:240px">
                  <h3 class="notebook-card__title" style="font-size:1.5rem">Mathematik 4 · Zahlen, Rechnen, Geometrie &amp; Größen</h3>
                  <p class="notebook-card__sub">
                    Zahlenraum bis 1 000 000, schriftliches Rechnen, Punkt vor Strich, Geometrie mit SVG-Skizzen, Sachrechnen, Brüche und Diagramme.
                    ${renderPlHint('Pełny program matematyki 4. klasy z rysunkami SVG, klawiaturą numeryczną, lektorem niemieckich liczb oraz słowniczkiem pojęć matematycznych DE↔PL.')}
                  </p>
                  <div class="notebook-card__topics">
                    <span class="topic-tag">Bis 1 000 000</span>
                    <span class="topic-tag">+ / − schriftlich</span>
                    <span class="topic-tag">· / : &amp; Punkt vor Strich</span>
                    <span class="topic-tag">Geometrie &amp; Körper</span>
                    <span class="topic-tag">Größen &amp; Sachrechnen</span>
                    <span class="topic-tag">Brüche &amp; Daten</span>
                  </div>
                </div>
                <div class="stack" style="gap:0.5rem;min-width:220px">
                  <a href="#mathe" class="btn btn--primary">📘 Otwórz 6 tematów →</a>
                  <a href="#mathe/blitz" class="btn btn--secondary btn--sm">⚡ Kopfrechnen-Blitz (${st.stats.kopfrechnenDone || 0})</a>
                  <a href="#mathe/tafel" class="btn btn--secondary btn--sm">🔢 Stellenwerttafel (TTS)</a>
                  <a href="#mathe/einheiten" class="btn btn--secondary btn--sm">📏 Einheiten-Rechner</a>
                </div>
              </div>
              <div class="notebook-card__foot">
                <div class="progress-bar" role="progressbar" aria-valuenow="${mp.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Postęp Mathematik 4">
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
