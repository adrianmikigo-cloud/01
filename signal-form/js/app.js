/**
 * SIGNAL / FORM — Główny punkt wejścia strony (index.html)
 */

import {
  STYLE_VARIANTS,
  STUDIO_WORKS,
  HORIZONTAL_REEL,
  STORY_CHAPTERS,
  LAYOUT_SLIDES
} from './studio-data.js';
import { initCursorAndMagnetics } from './cursor-magnetic.js';
import {
  prepareSplitHeadings,
  playIntroSequence,
  initScrollChoreography
} from './scroll-choreography.js';
import {
  initClipPathWorkTabs,
  initGestureLightbox,
  initHoldToPulse,
  initPageTransitions,
  initDrawersAndForms,
  initAmbientParticles
} from './interactions.js';
import { initVariantPicker } from './variant-picker.js';

function renderWorksGrid() {
  const grid = document.getElementById('works-grid');
  if (!grid) return;

  grid.innerHTML = STUDIO_WORKS.map(
    (w, i) => `
      <article
        class="work-card"
        data-work-cat="${w.category}"
        data-tilt
        style="--stagger-ms:${Math.min(i * 55, 220)}ms"
      >
        <span class="tilt-glare" aria-hidden="true"></span>
        <div class="work-card__media" data-reveal="mask">
          <button
            type="button"
            class="work-card__img-trigger"
            data-open-lightbox="${w.id}"
            data-cursor="open"
            aria-label="Powiększ kadr: ${w.title}"
          >
            <img
              src="${w.image}"
              alt="${w.title}"
              class="work-card__img"
              loading="lazy"
              width="900"
              height="620"
            />
          </button>
          <span class="work-card__index">${w.id}</span>
          <span class="work-card__pill">${w.categoryLabel}</span>
        </div>

        <div class="work-card__body">
          <div class="work-card__top">
            <h3 class="work-card__title">${w.title}</h3>
            <span class="work-card__year">${w.year}</span>
          </div>
          <p class="work-card__summary">${w.summary}</p>
          <div class="work-card__footer">
            <div class="work-card__metrics">
              ${w.metrics.map((m) => `<span>${m}</span>`).join('')}
            </div>
            <a
              href="work.html?id=${w.id}"
              class="work-card__link"
              data-page-link
              data-magnetic="0.22"
            >
              <span data-magnetic-inner>Studium →</span>
            </a>
          </div>
        </div>
      </article>
    `
  ).join('');
}

function renderLayoutSlider() {
  const host = document.getElementById('layout-slider-showcase');
  if (!host) return;
  host.innerHTML = `
    <div class="layout-slider__main" role="region" aria-roledescription="karuzela" aria-label="Dziesięć wybranych kadrów">
      <div class="layout-slider__visual">
        <img class="layout-slider__image" data-slider-image src="${LAYOUT_SLIDES[0].image}" alt="${LAYOUT_SLIDES[0].title}" width="1500" height="950" />
        <span class="layout-slider__counter" data-slider-counter aria-live="polite">01 <i>/</i> ${String(LAYOUT_SLIDES.length).padStart(2, '0')}</span>
        <div class="layout-slider__arrows">
          <button type="button" data-slider-prev aria-label="Poprzedni kadr">←</button>
          <button type="button" data-slider-next aria-label="Następny kadr">→</button>
        </div>
        <div class="layout-slider__copy" aria-live="polite" aria-atomic="true">
          <span data-slider-category>${LAYOUT_SLIDES[0].category} · KADR 01</span>
          <h3 data-slider-title>${LAYOUT_SLIDES[0].title}</h3>
          <p data-slider-caption>${LAYOUT_SLIDES[0].caption}</p>
        </div>
      </div>
      <div class="layout-slider__thumbs" role="group" aria-label="Wybierz jeden z dziesięciu kadrów">
        ${LAYOUT_SLIDES.map((slide, index) => `
          <button type="button" class="layout-slider__thumb ${index === 0 ? 'is-active' : ''}" data-slider-to="${index}" data-work-cat="${slide.filter}" aria-pressed="${index === 0 ? 'true' : 'false'}" aria-label="Kadr ${index + 1}: ${slide.title}">
            <img src="${slide.image}" alt="" loading="lazy" width="180" height="120" />
            <span>${String(index + 1).padStart(2, '0')}</span>
          </button>
        `).join('')}
      </div>
    </div>`;

  let activeIndex = 0;
  const image = host.querySelector('[data-slider-image]');
  const counter = host.querySelector('[data-slider-counter]');
  const title = host.querySelector('[data-slider-title]');
  const category = host.querySelector('[data-slider-category]');
  const caption = host.querySelector('[data-slider-caption]');
  const thumbs = [...host.querySelectorAll('[data-slider-to]')];
  const selectSlide = (nextIndex) => {
    const available = thumbs.map((button, index) => button.hidden ? -1 : index).filter((index) => index >= 0);
    if (!available.length) return;
    const availablePosition = available.indexOf(nextIndex);
    if (availablePosition >= 0) activeIndex = nextIndex;
    else {
      const activePosition = Math.max(0, available.indexOf(activeIndex));
      const step = nextIndex > activeIndex ? 1 : -1;
      activeIndex = available[(activePosition + step + available.length) % available.length];
    }
    const slide = LAYOUT_SLIDES[activeIndex];
    image.classList.remove('is-changing');
    void image.offsetWidth;
    image.src = slide.image;
    image.alt = slide.title;
    image.classList.add('is-changing');
    counter.innerHTML = `${String(activeIndex + 1).padStart(2, '0')} <i>/</i> ${String(LAYOUT_SLIDES.length).padStart(2, '0')}`;
    title.textContent = slide.title;
    category.textContent = `${slide.category} · KADR ${String(activeIndex + 1).padStart(2, '0')}`;
    caption.textContent = slide.caption;
    thumbs.forEach((button, index) => {
      const selected = index === activeIndex;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
    thumbs[activeIndex].scrollIntoView({ behavior: document.documentElement.dataset.previewReducedMotion === 'on' || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'nearest', inline: 'nearest' });
  };
  document.addEventListener('kinetic:work-filter', (event) => {
    const categoryFilter = event.detail?.category || 'all';
    thumbs.forEach((button) => { button.hidden = categoryFilter !== 'all' && button.dataset.workCat !== categoryFilter; });
    if (thumbs[activeIndex]?.hidden) selectSlide(thumbs.findIndex((button) => !button.hidden));
  });
  host.querySelector('[data-slider-prev]').addEventListener('click', () => selectSlide(activeIndex - 1));
  host.querySelector('[data-slider-next]').addEventListener('click', () => selectSlide(activeIndex + 1));
  thumbs.forEach((button) => button.addEventListener('click', () => selectSlide(Number(button.dataset.sliderTo))));
  host.querySelector('.layout-slider__main').addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); selectSlide(activeIndex - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); selectSlide(activeIndex + 1); }
  });
}

function renderHorizontalReel() {
  const track = document.getElementById('horizontal-track');
  if (!track) return;

  track.innerHTML = HORIZONTAL_REEL.map(
    (item) => `
      <figure class="reel-frame" data-cursor="scroll">
        <div class="reel-frame__media">
          <img
            src="${item.image}"
            alt="${item.title}"
            class="reel-frame__img"
            loading="lazy"
            width="1100"
            height="720"
          />
        </div>
        <figcaption class="reel-frame__caption">
          <span class="reel-frame__num">${item.num}</span>
          <div>
            <h3>${item.title}</h3>
            <p>${item.caption}</p>
          </div>
        </figcaption>
      </figure>
    `
  ).join('');
}

function renderStoryStage() {
  const framesHost = document.getElementById('story-frames-host');
  const stepsHost = document.getElementById('story-steps-host');
  if (!framesHost || !stepsHost) return;

  framesHost.innerHTML = STORY_CHAPTERS.map(
    (ch, idx) => `
      <div class="story-frame ${idx === 0 ? 'is-active' : ''}" data-story-frame="${idx}">
        <img
          src="${ch.image}"
          alt="${ch.title}"
          class="story-frame__img"
          loading="${idx === 0 ? 'eager' : 'lazy'}"
          width="1200"
          height="840"
        />
      </div>
    `
  ).join('');

  stepsHost.innerHTML = STORY_CHAPTERS.map(
    (ch, idx) => `
      <button
        type="button"
        class="story-step-btn ${idx === 0 ? 'is-active' : ''}"
        data-story-step-btn="${idx}"
      >
        <span class="story-step-btn__num">${ch.step}</span>
        <span class="story-step-btn__bar">
          <span class="story-step-btn__fill" data-story-bar-fill></span>
        </span>
      </button>
    `
  ).join('');
}

function renderVariantPreviewCards() {
  const host = document.getElementById('variants-preview-grid');
  if (!host) return;

  host.innerHTML = STYLE_VARIANTS.map(
    (v) => `
      <button
        type="button"
        class="variant-preview-card ${v.index === 1 ? 'is-active' : ''}"
        data-variant-card="${v.id}"
        data-tilt
        aria-pressed="${v.index === 1 ? 'true' : 'false'}"
      >
        <span class="tilt-glare" aria-hidden="true"></span>
        <div class="variant-preview-card__media">
          <img src="${v.heroImage}" alt="${v.name}" loading="lazy" width="640" height="400" />
          <span class="variant-preview-card__badge">${v.badge}</span>
        </div>
        <div class="variant-preview-card__body">
          <strong>${v.name}</strong>
          <span>${v.tagline}</span>
        </div>
      </button>
    `
  ).join('');
}

let appBootstrapped = false;
let lastQuietMode = false;

document.addEventListener('kinetic:motion-change', () => {
  if (!appBootstrapped) return;
  const quiet = document.documentElement.dataset.motion === 'quiet';
  if (quiet === lastQuietMode) return;
  lastQuietMode = quiet;
  initScrollChoreography();
  initCursorAndMagnetics();
});

document.addEventListener('kinetic:effects-change', () => {
  if (appBootstrapped) window.dispatchEvent(new Event('scroll'));
});

document.addEventListener('kinetic:accessibility-change', () => {
  if (!appBootstrapped) return;
  initScrollChoreography();
  initCursorAndMagnetics();
});

function bootstrap() {
  renderWorksGrid();
  renderLayoutSlider();
  renderHorizontalReel();
  renderStoryStage();
  renderVariantPreviewCards();

  prepareSplitHeadings(document);
  initVariantPicker();
  initPageTransitions();
  initClipPathWorkTabs();
  initGestureLightbox();
  initHoldToPulse();
  initDrawersAndForms();
  initScrollChoreography();
  initCursorAndMagnetics();
  initAmbientParticles('k-particles-canvas');
  playIntroSequence({ quick: false });

  const yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  lastQuietMode = document.documentElement.dataset.motion === 'quiet';
  appBootstrapped = true;
}

document.addEventListener('DOMContentLoaded', bootstrap);
