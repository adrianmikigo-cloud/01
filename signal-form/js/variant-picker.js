/**
 * SIGNAL / FORM — Obsługa przełącznika 3 wariantów stylistycznych (Emil Kowalski .proto-picker + karty podglądu)
 * Warianty: 1. DARK FUTURE (domyślny), 2. CREATIVE STUDIO, 3. PREMIUM MOTION
 * Klawisze: 1–3, ←/→ przełączają wariant, R odgrywa ponownie choreografię wejścia.
 */

import { STYLE_VARIANTS } from './studio-data.js';
import { playIntroSequence } from './scroll-choreography.js';
import { showSonnerToast } from './interactions.js';

const STORAGE_KEY = 'signal_form_variant_v1';
const PALETTE_LABELS = {
  'cyber-cyan': 'Cyber Cyan',
  'ivory-vermillion': 'Ivory / Vermilion',
  'obsidian-gold': 'Obsidian Gold',
  'arctic-silver': 'Arctic Silver',
  'amber-midnight': 'Amber Midnight',
  'acid-graphite': 'Acid Graphite',
  ultraviolet: 'Ultraviolet',
  'jade-copper': 'Jade / Copper'
};

export function initVariantPicker({ onReplay } = {}) {
  const picker = document.querySelector('.proto-picker');
  const highlight = picker?.querySelector('.proto-picker-highlight');
  const items = picker
    ? [...picker.querySelectorAll('.proto-picker-item:not(.proto-picker-replay)')]
    : [];
  const replayBtn = picker?.querySelector('.proto-picker-replay');

  let currentIdx = resolveInitialIndex();

  const moveHighlight = () => {
    if (!highlight || !items[currentIdx]) return;
    const el = items[currentIdx];
    highlight.style.width = `${el.offsetWidth}px`;
    highlight.style.transform = `translateX(${el.offsetLeft}px)`;
  };

  const applyVariantByIndex = (idx, { replay = false, announce = false } = {}) => {
    if (idx < 0 || idx >= STYLE_VARIANTS.length) return;
    currentIdx = idx;
    const variant = STYLE_VARIANTS[idx];

    document.documentElement.setAttribute('data-variant', variant.id);
    try {
      localStorage.setItem(STORAGE_KEY, variant.id);
    } catch {
      // ignoruj w trybie prywatnym
    }

    // Zaktualizuj stan w .proto-picker
    items.forEach((el, j) => {
      el.toggleAttribute('data-active', j === idx);
      if (j === idx) el.setAttribute('aria-current', 'true');
      else el.removeAttribute('aria-current');
    });
    moveHighlight();

    // Zaktualizuj karty podglądu 3 wariantów na stronie
    document.querySelectorAll('[data-variant-card]').forEach((card) => {
      const active = card.getAttribute('data-variant-card') === variant.id;
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    // Podmień dedykowane zdjęcie i podpis Hero dla wybranego świata stylistycznego
    const heroImg = document.getElementById('hero-main-img');
    const heroSecondaryImg = document.getElementById('about-lead-img');
    const variantLabelEl = document.getElementById('active-variant-badge');
    if (heroImg && heroImg.getAttribute('src') !== variant.heroImage) {
      heroImg.setAttribute('src', variant.heroImage);
    }
    if (heroImg) heroImg.alt = `Ilustracja SIGNAL / FORM — ${variant.name}`;
    if (heroSecondaryImg && variant.secondaryImage) {
      heroSecondaryImg.setAttribute('src', variant.secondaryImage);
      heroSecondaryImg.alt = `Detal ilustracji — ${variant.name}`;
    }
    if (variantLabelEl) {
      const paletteLabel = PALETTE_LABELS[document.documentElement.dataset.palette] || variant.accentLabel;
      variantLabelEl.textContent = `${variant.name} · ${paletteLabel}`;
    }

    // Zapisz w parametrze URL (?v=1..3 & variant=...)
    const url = new URL(window.location.href);
    url.searchParams.set('v', String(idx + 1));
    url.searchParams.set('variant', variant.id);
    window.history.replaceState(null, '', url.toString());

    if (replay) {
      playIntroSequence({ quick: true });
      if (typeof onReplay === 'function') onReplay(variant);
    }

    if (announce) {
      showSonnerToast(`Wariant stylistyczny: ${variant.name}`);
    }
  };

  items.forEach((el, idx) => {
    el.addEventListener('click', () => {
      applyVariantByIndex(idx, { replay: true, announce: true });
    });
  });

  replayBtn?.addEventListener('click', () => {
    playIntroSequence({ quick: false });
    if (typeof onReplay === 'function') onReplay(STYLE_VARIANTS[currentIdx]);
  });

  document.addEventListener('click', (e) => {
    const card = e.target.closest('[data-variant-card]');
    if (!card) return;
    const id = card.getAttribute('data-variant-card');
    const idx = STYLE_VARIANTS.findIndex((v) => v.id === id);
    if (idx >= 0) {
      applyVariantByIndex(idx, { replay: true, announce: true });
    }
  });

  window.addEventListener('resize', moveHighlight, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (
      /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) ||
      e.target.isContentEditable
    ) {
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    // Nie przechwytuj strzałek, gdy otwarty jest Lightbox
    if (document.getElementById('k-lightbox')?.classList.contains('is-open')) return;

    const num = parseInt(e.key, 10);
    if (num >= 1 && num <= STYLE_VARIANTS.length) {
      applyVariantByIndex(num - 1, { replay: true, announce: true });
    } else if (e.key === 'ArrowRight') {
      applyVariantByIndex((currentIdx + 1) % STYLE_VARIANTS.length, {
        replay: true,
        announce: true
      });
    } else if (e.key === 'ArrowLeft') {
      applyVariantByIndex(
        (currentIdx - 1 + STYLE_VARIANTS.length) % STYLE_VARIANTS.length,
        { replay: true, announce: true }
      );
    } else if (e.key === 'r' || e.key === 'R') {
      playIntroSequence({ quick: false });
    }
  });

  applyVariantByIndex(currentIdx, { replay: false, announce: false });

  if (picker) {
    requestAnimationFrame(() => {
      moveHighlight();
      requestAnimationFrame(() => picker.setAttribute('data-ready', ''));
    });
  }
}

function resolveInitialIndex() {
  const params = new URLSearchParams(window.location.search);
  const vNum = parseInt(params.get('v') || '', 10);
  if (vNum >= 1 && vNum <= STYLE_VARIANTS.length) {
    return vNum - 1;
  }
  const vSlug = params.get('variant');
  if (vSlug) {
    const found = STYLE_VARIANTS.findIndex((v) => v.id === vSlug);
    if (found >= 0) return found;
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const found = STYLE_VARIANTS.findIndex((v) => v.id === stored);
      if (found >= 0) return found;
    }
  } catch {
    // ignoruj
  }
  return 0; // Domyślnie: DARK FUTURE (najbardziej efektowny wizualnie)
}
