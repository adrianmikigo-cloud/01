/** KOCIEWIE LIVE — galeria ze światłem (lightbox) dla zdjęć wydarzeń i miejsc. */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { picture } from './cards.js';

let overlay = null;
let items = [];
let index = 0;
let previousFocus = null;

function ensureOverlay() {
  if (overlay) return overlay;
  overlay = document.createElement('div');
  overlay.className = 'lightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Galeria zdjęć');
  overlay.hidden = true;
  overlay.innerHTML = `<div class="lightbox__backdrop" data-lightbox-close></div>
    <div class="lightbox__frame">
      <button class="lightbox__close" type="button" data-lightbox-close aria-label="Zamknij galerię">${icon('x')}</button>
      <button class="lightbox__nav lightbox__nav--prev" type="button" data-lightbox-prev aria-label="Poprzednie zdjęcie">${icon('chevron-left')}</button>
      <figure class="lightbox__figure">
        <div class="lightbox__media" data-lightbox-media></div>
        <figcaption class="lightbox__caption" data-lightbox-caption></figcaption>
      </figure>
      <button class="lightbox__nav lightbox__nav--next" type="button" data-lightbox-next aria-label="Następne zdjęcie">${icon('chevron-right')}</button>
    </div>`;
  document.body.appendChild(overlay);

  overlay.addEventListener('click', (event) => {
    if (event.target.closest('[data-lightbox-close]')) closeLightbox();
    if (event.target.closest('[data-lightbox-prev]')) move(-1);
    if (event.target.closest('[data-lightbox-next]')) move(1);
  });
  document.addEventListener('keydown', (event) => {
    if (!overlay || overlay.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  });
  return overlay;
}

function paint() {
  const item = items[index];
  if (!item || !overlay) return;
  overlay.querySelector('[data-lightbox-media]').innerHTML = picture(item.image, item.alt || '', {
    eager: true,
    sizes: '92vw',
    className: 'lightbox__img',
  });
  overlay.querySelector('[data-lightbox-caption]').innerHTML = `<span>${esc(item.caption || item.alt || '')}</span><span class="lightbox__counter">${index + 1} / ${items.length}</span>`;
  overlay.querySelector('[data-lightbox-prev]').disabled = items.length < 2;
  overlay.querySelector('[data-lightbox-next]').disabled = items.length < 2;
}

function move(step) {
  if (!items.length) return;
  index = (index + step + items.length) % items.length;
  paint();
}

export function openLightbox(galleryItems, startIndex = 0) {
  items = galleryItems;
  index = Math.max(0, Math.min(startIndex, items.length - 1));
  previousFocus = document.activeElement;
  ensureOverlay();
  paint();
  overlay.hidden = false;
  document.body.classList.add('no-scroll');
  overlay.querySelector('.lightbox__close')?.focus();
}

export function closeLightbox() {
  if (!overlay) return;
  overlay.hidden = true;
  document.body.classList.remove('no-scroll');
  previousFocus?.focus?.();
}

/**
 * Podpina galerię do kontenera — czyta przyciski [data-gallery-item]
 * z JSON-em w data-gallery-item (indeks) i wspólnym data-gallery-group.
 */
export function initGallery(root) {
  const handler = (event) => {
    const trigger = event.target.closest('[data-gallery-item]');
    if (!trigger || !root.contains(trigger)) return;
    event.preventDefault();
    const group = trigger.dataset.galleryGroup || 'default';
    const triggers = Array.from(root.querySelectorAll(`[data-gallery-item][data-gallery-group="${group}"]`));
    const galleryItems = triggers.map((node) => ({
      image: {
        jpg: node.dataset.galleryJpg,
        webp: node.dataset.galleryWebp,
        avif: node.dataset.galleryAvif,
      },
      alt: node.dataset.galleryAlt || '',
      caption: node.dataset.galleryCaption || '',
    }));
    openLightbox(galleryItems, triggers.indexOf(trigger));
  };
  root.addEventListener('click', handler);
  return () => root.removeEventListener('click', handler);
}
