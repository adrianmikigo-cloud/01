/**
 * Pasek slajdów kategorii na stronie głównej.
 * Przewijanie w krokach szerokości kartek: przyciski „‹”/„›” oraz klawiatura
 * (strzałki, Home/End) dają identyczną ścieżkę. Pozycja przycisków jest
 * odświeżana na scrollu, żeby znikali na krańcach paska.
 */

const CARD_GAP = 8;
const EDGE_EPSILON = 1;
const KEY_STEP = { ArrowLeft: -1, ArrowRight: 1 };

const motionQuery = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : null;

let installed = false;

function behavior() {
  return motionQuery && motionQuery.matches ? 'auto' : 'smooth';
}

/** Szerokość jednego „przesunięcia” paska: karta + odstęp między kartami. */
export function cardStep(strip) {
  const card = strip ? strip.querySelector('.cat-slide') : null;
  return card ? card.getBoundingClientRect().width + CARD_GAP : 0;
}

export function scrollCategoryStrip(strip, delta) {
  const step = cardStep(strip);
  if (!strip || !step || !delta) return;
  strip.scrollBy({ left: delta * step, behavior: behavior() });
}

/** Pozycja karty w pasku — do komunikatu dla czytników ekranu. */
export function categoryPosition(strip) {
  const cards = strip ? strip.querySelectorAll('.cat-slide') : [];
  if (!strip || !cards.length) return '';
  const step = cardStep(strip) || 1;
  const index = Math.min(cards.length, Math.max(1, Math.round(strip.scrollLeft / step) + 1));
  return `${index} z ${cards.length}`;
}

/** Wyłącza przycisk, którego już nie ma czego przewijać. */
export function syncCategoryStrip(strip) {
  if (!strip) return;
  const wrap = strip.parentElement;
  const prev = wrap ? wrap.querySelector('[data-cat-scroll="-1"]') : null;
  const next = wrap ? wrap.querySelector('[data-cat-scroll="1"]') : null;
  const max = strip.scrollWidth - strip.clientWidth;
  const atStart = strip.scrollLeft <= EDGE_EPSILON;
  const atEnd = max <= EDGE_EPSILON || strip.scrollLeft >= max - EDGE_EPSILON;
  if (prev) prev.disabled = atStart;
  if (next) next.disabled = atEnd;
  const status = wrap ? wrap.querySelector('#cat-slides-status') : null;
  if (status) {
    const position = categoryPosition(strip);
    if (position && status.textContent !== position) status.textContent = position;
  }
}

export function syncAllCategoryStrips() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('.cat-slides').forEach(syncCategoryStrip);
}

function isStrip(target) {
  return typeof Element !== 'undefined' && target instanceof Element && target.classList.contains('cat-slides');
}

export function setupCategoryStrip() {
  if (installed || typeof document === 'undefined') return;
  installed = true;

  document.addEventListener('click', (event) => {
    const button = typeof Element !== 'undefined' && event.target instanceof Element ? event.target.closest('[data-cat-scroll]') : null;
    if (!button || button.disabled) return;
    const strip = button.closest('.cat-slides');
    scrollCategoryStrip(strip, Number(button.dataset.catScroll) || 0);
    syncCategoryStrip(strip);
  });

  document.addEventListener('keydown', (event) => {
    const strip = typeof Element !== 'undefined' && event.target instanceof Element ? event.target.closest('.cat-slides') : null;
    if (!strip) return;
    if (Object.prototype.hasOwnProperty.call(KEY_STEP, event.key)) {
      event.preventDefault();
      scrollCategoryStrip(strip, KEY_STEP[event.key]);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      strip.scrollTo({ left: event.key === 'Home' ? 0 : strip.scrollWidth, behavior: behavior() });
    } else {
      return;
    }
    syncCategoryStrip(strip);
  });

  document.addEventListener('scroll', (event) => {
    if (isStrip(event.target)) syncCategoryStrip(event.target);
  }, true);

  window.addEventListener('resize', syncAllCategoryStrips);
  syncAllCategoryStrips();
}
