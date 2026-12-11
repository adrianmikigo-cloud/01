/**
 * SIGNAL / FORM — Mikrointerakcje, gesty Drag-to-Dismiss, zakładki Clip-Path,
 * asymetryczny Hold-to-Confirm, Page Transitions oraz subtelne cząsteczki Canvas.
 */

import { STUDIO_WORKS } from './studio-data.js';
import { SpringValue, prefersReducedMotion } from './spring-engine.js';

/**
 * 1. Emil Kowalski Duplicated Clip-Path Tabs + filtrowanie siatki dzieł
 */
export function initClipPathWorkTabs(onAfterFilter) {
  const wrap = document.querySelector('[data-clip-tabs]');
  const grid = document.getElementById('works-grid');
  if (!wrap || !grid) return;

  const baseButtons = [...wrap.querySelectorAll('[data-tab-filter]')];
  const overlayEl = wrap.querySelector('[data-clip-tabs-overlay]');

  const updateClipForButton = (btn) => {
    if (!overlayEl || !btn) return;
    const totalW = wrap.offsetWidth || 1;
    const leftPct = (btn.offsetLeft / totalW) * 100;
    const rightPct = Math.max(0, 100 - ((btn.offsetLeft + btn.offsetWidth) / totalW) * 100);
    overlayEl.style.clipPath = `inset(0 ${rightPct.toFixed(2)}% 0 ${leftPct.toFixed(2)}% round 999px)`;
  };

  let currentCat = 'all';

  const applyFilter = (cat, btn) => {
    currentCat = cat;
    baseButtons.forEach((b) => {
      const active = b.getAttribute('data-tab-filter') === cat;
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    updateClipForButton(btn);

    const cards = [
      ...grid.querySelectorAll('[data-work-cat]'),
      ...document.querySelectorAll('#layout-slider-showcase [data-work-cat]')
    ];
    cards.forEach((card) => {
      const cCat = card.getAttribute('data-work-cat');
      const visible = cat === 'all' || cCat === cat;
      if (visible) {
        card.hidden = false;
        requestAnimationFrame(() => {
          card.classList.remove('is-filtered-out');
        });
      } else {
        card.classList.add('is-filtered-out');
        card.hidden = true;
      }
    });

    document.dispatchEvent(new CustomEvent('kinetic:work-filter', { detail: { category: cat } }));
    if (typeof onAfterFilter === 'function') onAfterFilter();
  };

  wrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tab-filter]');
    if (!btn) return;
    const cat = btn.getAttribute('data-tab-filter') || 'all';
    const matchingBase = baseButtons.find((b) => b.getAttribute('data-tab-filter') === cat);
    applyFilter(cat, matchingBase || btn);
  });

  window.addEventListener(
    'resize',
    () => {
      const activeBtn = baseButtons.find((b) => b.getAttribute('data-tab-filter') === currentCat);
      if (activeBtn) updateClipForButton(activeBtn);
    },
    { passive: true }
  );

  requestAnimationFrame(() => {
    updateClipForButton(baseButtons[0]);
    requestAnimationFrame(() => wrap.setAttribute('data-clip-ready', 'true'));
  });
}

/**
 * 2. Lightbox z gestem Drag-to-Dismiss (1:1 tracking, rubber-banding, velocity > 0.11, 0ms klawiatura)
 */
export function initGestureLightbox() {
  const modal = document.getElementById('k-lightbox');
  const stageCard = document.getElementById('k-lightbox-card');
  const imgEl = document.getElementById('k-lightbox-img');
  const titleEl = document.getElementById('k-lightbox-title');
  const roleEl = document.getElementById('k-lightbox-role');
  const counterEl = document.getElementById('k-lightbox-counter');
  const caseLinkEl = document.getElementById('k-lightbox-case-link');
  if (!modal || !stageCard || !imgEl) return;

  let currentIdx = 0;
  let lastTrigger = null;

  const renderSlide = (idx, instantKeyboard = false) => {
    currentIdx = (idx + STUDIO_WORKS.length) % STUDIO_WORKS.length;
    const w = STUDIO_WORKS[currentIdx];

    if (instantKeyboard) {
      stageCard.classList.add('is-instant');
    } else {
      stageCard.classList.remove('is-instant');
    }

    imgEl.src = w.detailImage || w.image;
    imgEl.alt = w.title;
    if (titleEl) titleEl.textContent = w.title;
    if (roleEl) roleEl.textContent = `${w.categoryLabel} · ${w.role}`;
    if (counterEl) {
      counterEl.textContent = `${String(currentIdx + 1).padStart(2, '0')} / ${String(STUDIO_WORKS.length).padStart(2, '0')}`;
    }
    if (caseLinkEl) {
      caseLinkEl.href = `work.html?id=${encodeURIComponent(w.id)}`;
    }
  };

  const openLightbox = (idx, triggerEl) => {
    lastTrigger = triggerEl || null;
    stageCard.style.transform = '';
    modal.style.setProperty('--lb-backdrop-alpha', '1');
    renderSlide(idx, false);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  };

  const closeLightbox = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    window.setTimeout(() => {
      stageCard.style.transform = '';
    }, 260);
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  document.addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-open-lightbox]');
    if (openBtn) {
      e.preventDefault();
      const workId = openBtn.getAttribute('data-open-lightbox');
      const idx = STUDIO_WORKS.findIndex((w) => w.id === workId);
      openLightbox(idx >= 0 ? idx : 0, openBtn);
      return;
    }

    if (e.target.closest('[data-lb-close]') || e.target === modal) {
      closeLightbox();
      return;
    }

    if (e.target.closest('[data-lb-prev]')) {
      renderSlide(currentIdx - 1, false);
      return;
    }

    if (e.target.closest('[data-lb-next]')) {
      renderSlide(currentIdx + 1, false);
    }
  });

  // 0 ms opóźnienia dla akcji klawiaturowych (zgodnie z review-animations/STANDARDS.md)
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowRight') {
      renderSlide(currentIdx + 1, true);
    } else if (e.key === 'ArrowLeft') {
      renderSlide(currentIdx - 1, true);
    }
  });

  // Gest Drag-to-Dismiss z setPointerCapture, ochroną multi-touch, rubber-bandingiem i sprężyną powrotu
  let activePointerId = null;
  let startY = 0;
  let startTime = 0;
  let currentOffsetY = 0;
  let snapSpringRaf = null;

  stageCard.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button')) return;
    if (activePointerId !== null) return; // ochrona przed drugim palcem
    if (snapSpringRaf) {
      cancelAnimationFrame(snapSpringRaf);
      snapSpringRaf = null;
    }

    activePointerId = e.pointerId;
    startY = e.clientY - currentOffsetY;
    startTime = performance.now();
    stageCard.setPointerCapture(e.pointerId);
    stageCard.style.transition = 'none';
  });

  stageCard.addEventListener('pointermove', (e) => {
    if (e.pointerId !== activePointerId) return;
    const rawDy = e.clientY - startY;
    // Rubber-banding przy przeciąganiu w górę, 1:1 w dół
    const dampedDy = rawDy < 0 ? rawDy * 0.28 : rawDy;
    currentOffsetY = dampedDy;
    const scale = Math.max(0.92, 1 - Math.abs(dampedDy) / 1400);
    stageCard.style.transform = `translate3d(0, ${dampedDy.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
  });

  const finishDrag = (e) => {
    if (e.pointerId !== activePointerId) return;
    activePointerId = null;
    const elapsed = Math.max(1, performance.now() - startTime);
    const velocity = Math.abs(currentOffsetY) / elapsed; // px/ms

    if (currentOffsetY > 120 || (currentOffsetY > 36 && velocity > 0.45)) {
      currentOffsetY = 0;
      stageCard.style.transition = '';
      closeLightbox();
      return;
    }

    // Powrót sprężyną z zachowaniem prędkości
    const spring = new SpringValue(currentOffsetY, { stiffness: 320, damping: 24 });
    let last = performance.now();
    const stepSnap = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      const moving = spring.step(dt);
      currentOffsetY = spring.value;
      stageCard.style.transform = `translate3d(0, ${currentOffsetY.toFixed(2)}px, 0)`;
      if (moving) {
        snapSpringRaf = requestAnimationFrame(stepSnap);
      } else {
        currentOffsetY = 0;
        stageCard.style.transform = '';
        stageCard.style.transition = '';
        snapSpringRaf = null;
      }
    };
    snapSpringRaf = requestAnimationFrame(stepSnap);
  };

  stageCard.addEventListener('pointerup', finishDrag);
  stageCard.addEventListener('pointercancel', finishDrag);
}

/**
 * 3. Asymetryczny przycisk Hold-to-Confirm (2s linear na wciśnięciu, 200ms ease-out przy puszczeniu)
 */
export function initHoldToPulse() {
  const holdBtn = document.getElementById('k-hold-pulse-btn');
  const pulseRing = document.getElementById('k-pulse-burst');
  if (!holdBtn) return;

  let holdTimer = null;
  let completed = false;

  const startHold = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    completed = false;
    holdBtn.classList.add('is-holding');
    clearTimeout(holdTimer);
    holdTimer = window.setTimeout(() => {
      completed = true;
      holdBtn.classList.remove('is-holding');
      holdBtn.classList.add('is-triggered');
      pulseRing?.classList.remove('is-active');
      void pulseRing?.offsetWidth;
      pulseRing?.classList.add('is-active');
      showSonnerToast('Impuls kinetyczny wyzwolony — 120 Hz w pełnej synchronizacji.');
      window.setTimeout(() => holdBtn.classList.remove('is-triggered'), 900);
    }, 1350);
  };

  const cancelHold = () => {
    clearTimeout(holdTimer);
    if (!completed) {
      holdBtn.classList.remove('is-holding');
    }
  };

  holdBtn.addEventListener('pointerdown', startHold);
  holdBtn.addEventListener('pointerup', cancelHold);
  holdBtn.addEventListener('pointerleave', cancelHold);
  holdBtn.addEventListener('pointercancel', cancelHold);
  holdBtn.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      startHold(e);
    }
  });
  holdBtn.addEventListener('keyup', (e) => {
    if (e.key === ' ' || e.key === 'Enter') cancelHold();
  });
}

/**
 * 4. Płynne Page Transitions między index.html a work.html (bez migania i bez blokowania Ctrl/Cmd)
 */
export function initPageTransitions() {
  const curtain = document.getElementById('k-page-transition');
  if (!curtain) return;

  // Odsłoń kurtynę na wejściu podstrony
  requestAnimationFrame(() => {
    curtain.classList.add('is-entered');
  });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-page-link]');
    if (!link) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

    const href = link.getAttribute('href');
    if (!href || href.startsWith('#')) return;

    const targetUrl = new URL(href, window.location.href);
    if (targetUrl.origin !== window.location.origin) return;
    const html = document.documentElement;
    const currentVariant = html.getAttribute('data-variant') || 'dark-future';
    if (!targetUrl.searchParams.has('variant')) targetUrl.searchParams.set('variant', currentVariant);
    for (const key of ['layout', 'palette', 'motion']) {
      const value = key === 'motion' ? (html.dataset.selectedMotion || html.dataset.motion) : html.dataset[key];
      if (value && !targetUrl.searchParams.has(key)) targetUrl.searchParams.set(key, value);
    }
    const enabledEffects = (html.dataset.effects || '').split('|')
      .filter((entry) => entry.endsWith(':1'))
      .map((entry) => entry.split(':')[0]);
    if (!targetUrl.searchParams.has('effects')) targetUrl.searchParams.set('effects', enabledEffects.join(','));
    if (html.dataset.intensity && !targetUrl.searchParams.has('intensity')) {
      targetUrl.searchParams.set('intensity', html.dataset.intensity);
    }
    if (html.dataset.abMode && !targetUrl.searchParams.has('ab')) targetUrl.searchParams.set('ab', html.dataset.abMode);
    if (!targetUrl.searchParams.has('reduce')) {
      targetUrl.searchParams.set('reduce', html.dataset.previewReducedMotion === 'on' ? '1' : '0');
    }
    if (!targetUrl.searchParams.has('contrast')) targetUrl.searchParams.set('contrast', html.dataset.contrast || 'normal');

    e.preventDefault();
    if (prefersReducedMotion() || html.dataset.effectTransitions === 'off') {
      window.location.href = targetUrl.toString();
      return;
    }

    curtain.classList.remove('is-entered');
    curtain.classList.add('is-exiting');
    window.setTimeout(() => {
      window.location.href = targetUrl.toString();
    }, 310);
  });
}

/**
 * 5. Nawigacja mobilna + Szuflada Kontaktu
 */
export function initDrawersAndForms() {
  const menuBtn = document.getElementById('k-menu-toggle');
  const mobileNav = document.getElementById('k-mobile-drawer');
  const contactModal = document.getElementById('k-contact-modal');
  const contactForm = document.getElementById('k-contact-form');

  const closeMenu = () => {
    if (!mobileNav || !menuBtn) return;
    mobileNav.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  };

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('menu-open', open);
    });

    mobileNav.querySelectorAll('a, [data-close-menu]').forEach((el) => {
      el.addEventListener('click', closeMenu);
    });
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-contact]')) {
      e.preventDefault();
      closeMenu();
      contactModal?.classList.add('is-open');
      contactModal?.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      return;
    }

    if (e.target.closest('[data-close-contact]') || e.target === contactModal) {
      contactModal?.classList.remove('is-open');
      contactModal?.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
      if (contactModal?.classList.contains('is-open')) {
        contactModal.classList.remove('is-open');
        contactModal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
      }
    }
  });

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = contactForm.querySelector('#cf-name');
      const emailInput = contactForm.querySelector('#cf-email');
      if (!nameInput?.value.trim() || !emailInput?.value.includes('@')) {
        showSonnerToast('Uzupełnij imię oraz poprawny adres e-mail.');
        return;
      }
      contactForm.reset();
      contactModal?.classList.remove('is-open');
      contactModal?.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      showSonnerToast('Dziękujemy — wiadomość pokazowa została zapisana.');
    });
  }
}

/**
 * 6. Subtelne cząsteczki świetlne na Canvasie (automatycznie pauzowane poza ekranem i wyłączane dla reduced-motion)
 */
export function initAmbientParticles(canvasId = 'k-particles-canvas') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let visible = true;
  let rafId = null;
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const shouldAnimate = () => !prefersReducedMotion();

  const count = window.innerWidth < 768 ? 12 : 26;
  const particles = [];

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();

  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.26,
      vy: -0.14 - Math.random() * 0.28,
      alpha: 0.18 + Math.random() * 0.42
    });
  }

  const draw = () => {
    if (!visible || !shouldAnimate()) {
      rafId = null;
      return;
    }
    ctx.clearRect(0, 0, width, height);
    const variant = document.documentElement.getAttribute('data-variant') || 'dark-future';
    const rgb =
      variant === 'creative-studio'
        ? '20, 20, 24'
        : variant === 'premium-motion'
          ? '228, 201, 151'
          : '110, 231, 255';

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) p.y = height + 10;
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, ${p.alpha})`;
      ctx.fill();
    }

    rafId = requestAnimationFrame(draw);
  };

  const syncLoop = () => {
    if (visible && shouldAnimate() && rafId === null) {
      rafId = requestAnimationFrame(draw);
    } else if ((!visible || !shouldAnimate()) && rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  motionPreference.addEventListener('change', syncLoop);

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? false;
      syncLoop();
    },
    { threshold: 0.02 }
  );
  io.observe(canvas);
  document.addEventListener('kinetic:motion-change', syncLoop);
  document.addEventListener('kinetic:accessibility-change', syncLoop);
  document.addEventListener('kinetic:effects-change', syncLoop);
  window.addEventListener('resize', resize, { passive: true });
}

/**
 * 7. Sonner-style Toast (400ms ease, translateY(100%) -> 0)
 */
let toastTimer = null;
export function showSonnerToast(message) {
  let el = document.getElementById('k-sonner-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'k-sonner-toast';
    el.className = 'k-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.innerHTML = `<span class="k-toast__dot" aria-hidden="true"></span><span>${message}</span>`;
  el.classList.add('is-mounted');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.classList.remove('is-mounted');
  }, 3000);
}
