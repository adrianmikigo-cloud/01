/**
 * GALLERY — Lightbox mit Tastatur- und Touch-Bedienung.
 * Das Overlay wird genau einmal erzeugt; die Galerie-Items werden per
 * Delegation am Dokument abgefangen, damit ein Layout-Wechsel (Neu-Rendern)
 * keine doppelten Overlays oder toten Listener hinterlässt.
 */
let overlay = null;
let items = [];
let index = 0;
let lastFocus = null;
let bound = false;

const ensureOverlay = () => {
  if (overlay) return overlay;

  overlay = document.createElement('div');
  overlay.className = 'lightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Bildergalerie');
  overlay.innerHTML = `
    <button class="lightbox__close" type="button" aria-label="Schließen">×</button>
    <button class="lightbox__prev" type="button" aria-label="Vorheriges Bild">‹</button>
    <img class="lightbox__img" alt="">
    <button class="lightbox__next" type="button" aria-label="Nächstes Bild">›</button>
    <p class="lightbox__cap"></p>
  `;
  document.body.appendChild(overlay);
  return overlay;
};

const show = (i) => {
  if (!items.length) return;
  index = (i + items.length) % items.length;
  const item = items[index];
  const img = overlay.querySelector('.lightbox__img');
  img.src = item.src;
  img.alt = item.alt || '';
  overlay.querySelector('.lightbox__cap').textContent = item.caption || '';
};

const open = (i) => {
  ensureOverlay();
  lastFocus = document.activeElement;
  show(i);
  overlay.classList.add('is-open');
  document.body.style.overflow = 'hidden';
  overlay.querySelector('.lightbox__close').focus();
};

const close = () => {
  if (!overlay) return;
  overlay.classList.remove('is-open');
  document.body.style.overflow = '';
  if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
};

export const initGallery = (galleryItems = []) => {
  items = galleryItems;
  if (!items.length || bound) return;
  bound = true;

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest?.('.gallery__item');
    if (trigger) {
      open(Number(trigger.dataset.index) || 0);
      return;
    }
    if (!overlay || !overlay.classList.contains('is-open')) return;
    if (event.target === overlay || event.target.closest('.lightbox__close')) return close();
    if (event.target.closest('.lightbox__prev')) return show(index - 1);
    if (event.target.closest('.lightbox__next')) return show(index + 1);
  });

  document.addEventListener('keydown', (event) => {
    if (!overlay || !overlay.classList.contains('is-open')) return;
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
};
