/**
 * SIGNAL / FORM — Kontroler podstrony Studium Przypadku (work.html?id=01..06)
 * Zapewnia płynne Page Transitions między stroną główną a kolejnymi projektami.
 */

import { STUDIO_WORKS, getWorkById } from './studio-data.js';
import { initCursorAndMagnetics } from './cursor-magnetic.js';
import { prepareSplitHeadings, initScrollChoreography } from './scroll-choreography.js';
import { initPageTransitions, initDrawersAndForms } from './interactions.js';
import { initVariantPicker } from './variant-picker.js';

function initWorkPage() {
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id') || '01';
  const work = getWorkById(requestedId);
  const currentIdx = STUDIO_WORKS.findIndex((w) => w.id === work.id);
  const nextWork = STUDIO_WORKS[(currentIdx + 1) % STUDIO_WORKS.length];

  document.title = `${work.title} — SIGNAL / FORM`;

  const mount = document.getElementById('work-case-mount');
  if (mount) {
    mount.innerHTML = `
      <section class="case-hero">
        <div class="container">
          <div class="case-hero__meta">
            <a href="index.html#works" class="btn-pill btn-pill--ghost" data-page-link data-magnetic="0.22">
              <span data-magnetic-inner>← Powrót do ekspozycji</span>
            </a>
            <span class="case-hero__tag">${work.id} · ${work.categoryLabel} · ${work.year}</span>
          </div>

          <h1 class="case-hero__title" data-split="words">${work.title}</h1>
          <p class="case-hero__lead">${work.summary}</p>

          <div class="case-metrics-row">
            <div class="case-metric">
              <span>Zakres</span>
              <strong>${work.role}</strong>
            </div>
            ${work.metrics
              .map(
                (m, i) => `
                  <div class="case-metric">
                    <span>Motyw 0${i + 1}</span>
                    <strong>${m}</strong>
                  </div>
                `
              )
              .join('')}
          </div>
        </div>

        <div class="container">
          <div class="case-visual-frame" data-reveal="mask">
            <img src="${work.image}" alt="${work.title}" data-parallax="0.1" width="1600" height="960" />
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container case-duo-grid">
          <div class="case-duo-copy" data-reveal="up">
            <span class="eyebrow">Detal ilustracji</span>
            <h2 data-split="words">${work.title} z bliska</h2>
            <p>
              ${work.summary} Zbliżenie pokazuje drugi wycinek tej samej kompozycji.
            </p>
            ${work.category === 'music' ? '<a class="btn-pill" href="index.html#audio-visualizer" data-page-link>Wypróbuj wizualizator ↗</a>' : ''}
          </div>
          <div class="case-duo-media" data-reveal="mask">
            <img src="${work.detailImage}" alt="${work.title} — detal" data-parallax="0.08" width="1200" height="840" />
          </div>
        </div>
      </section>

      <section class="section case-next-section">
        <div class="container">
          <span class="eyebrow">Kolejne studium</span>
          <a href="work.html?id=${nextWork.id}" class="case-next-link" data-page-link data-cursor="open">
            <span class="case-next-link__title">${nextWork.title}</span>
            <span class="case-next-link__arrow">→</span>
          </a>
        </div>
      </section>
    `;
  }

  prepareSplitHeadings(document);
  initVariantPicker();
  initPageTransitions();
  initDrawersAndForms();
  initScrollChoreography();
  initCursorAndMagnetics();

  requestAnimationFrame(() => {
    document.querySelectorAll('.case-hero [data-split-ready]').forEach((el) => {
      el.classList.add('is-revealed');
    });
  });

  const yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

document.addEventListener('DOMContentLoaded', initWorkPage);
