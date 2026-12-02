/**
 * KOCIEWIE LIVE — ruch i interakcje globalne:
 * odsłanianie sekcji, pasek postępu, sticky header, delikatna paralaksa.
 * Wszystko wyłączane przy prefers-reduced-motion. Lenis (jeśli dostępny)
 * odpowiada za płynne przewijanie, ale nie blokuje natywnego scrolla.
 */

import { rafThrottle } from './dom.js';

const reduceMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

let observer = null;
let lenis = null;

function ensureObserver() {
  if (observer || typeof IntersectionObserver === 'undefined') return;
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
  );
}

export function refreshReveals(root = document) {
  const items = root.querySelectorAll('[data-reveal]:not(.is-visible)');
  if (!items.length) return;
  if (reduceMotion() || typeof IntersectionObserver === 'undefined') {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  ensureObserver();
  items.forEach((el) => observer.observe(el));
}

export function initLenis() {
  if (lenis || reduceMotion() || typeof window.Lenis === 'undefined') return;
  try {
    lenis = new window.Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  } catch {
    lenis = null;
  }
}

export function smoothScrollTo(target) {
  if (lenis && typeof target === 'number') {
    lenis.scrollTo(target, { duration: 0.9 });
    return;
  }
  if (lenis && target && target.getBoundingClientRect) {
    lenis.scrollTo(target, { offset: -90, duration: 0.9 });
    return;
  }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: reduceMotion() ? 'auto' : 'smooth' });
  else if (target && target.scrollIntoView) target.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
}

function updateScrollProgress() {
  const bar = document.getElementById('scrollProgressBar');
  if (!bar) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
  bar.style.transform = `scaleX(${progress})`;
}

function updateHeaderState() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  header.classList.toggle('is-stuck', window.scrollY > 18);
}

function updateParallax() {
  if (reduceMotion()) return;
  document.querySelectorAll('[data-parallax]').forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const speed = Number(el.getAttribute('data-parallax')) || 0.12;
    const offset = (rect.top - window.innerHeight / 2) * speed;
    el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0) scale(1.06)`;
  });
}

const onScroll = rafThrottle(() => {
  updateScrollProgress();
  updateHeaderState();
  updateParallax();
});

export function initGlobalMotion() {
  initLenis();
  updateScrollProgress();
  updateHeaderState();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  // Płynne przewijanie linków-anchorów w obrębie strony (np. „przewiń do listy”).
  document.addEventListener('click', (event) => {
    const anchor = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    if (!anchor) return;
    const hash = anchor.getAttribute('href');
    if (!hash || hash === '#' || hash.startsWith('#/')) return;
    const target = document.querySelector(hash);
    if (!target) return;
    event.preventDefault();
    smoothScrollTo(target);
  });
}

export const prefersReducedMotion = reduceMotion;
