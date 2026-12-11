/**
 * SIGNAL / FORM — Custom Cursor, Magnetic Buttons & 3D Card Tilt
 * Aktywowane wyłącznie na urządzeniach z precyzyjnym kursorem (@media (hover: hover) and (pointer: fine)).
 * Pętla rAF usypia się automatycznie w stanie spoczynku (0% obciążenia CPU przy bezruchu).
 */

import { Spring2D, SpringValue, hasFinePointer, prefersReducedMotion } from './spring-engine.js';

const CURSOR_LABELS = {
  open: 'OTWÓRZ',
  view: 'ZOBACZ',
  scroll: 'PRZEWIŃ',
  play: 'POWTÓRZ'
};

let controllerCleanup = null;

export function initCursorAndMagnetics() {
  if (controllerCleanup) {
    controllerCleanup();
    controllerCleanup = null;
  }

  if (!hasFinePointer() || prefersReducedMotion()) {
    document.documentElement.classList.remove('has-custom-cursor');
    return;
  }

  const dotEl = document.getElementById('k-cursor-dot');
  const ringEl = document.getElementById('k-cursor-ring');
  const ringLabelEl = document.getElementById('k-cursor-label');
  const ambientGlowEl = document.getElementById('k-ambient-spotlight');
  if (!dotEl || !ringEl) return;

  document.documentElement.classList.add('has-custom-cursor');

  let pointerX = window.innerWidth * 0.5;
  let pointerY = window.innerHeight * 0.5;
  let cursorVisible = false;

  const ringPos = new Spring2D(pointerX, pointerY, { stiffness: 280, damping: 26 });
  const glowPos = new Spring2D(pointerX, pointerY, { stiffness: 90, damping: 22 });
  const ringScale = new SpringValue(1, { stiffness: 320, damping: 24 });

  // Zarejestrowane elementy magnetyczne
  const magnetics = [...document.querySelectorAll('[data-magnetic]')].map((el) => ({
    el,
    inner: el.querySelector('[data-magnetic-inner]'),
    strength: Number(el.getAttribute('data-magnetic')) || 0.28,
    spring: new Spring2D(0, 0, { stiffness: 240, damping: 18 }),
    active: false
  }));

  // Zarejestrowane karty 3D Tilt
  const tilts = [...document.querySelectorAll('[data-tilt]')].map((el) => ({
    el,
    glare: el.querySelector('.tilt-glare'),
    rot: new Spring2D(0, 0, { stiffness: 200, damping: 22 }),
    glarePos: new Spring2D(0, 0, { stiffness: 180, damping: 22 }),
    glareOpacity: new SpringValue(0, { stiffness: 220, damping: 24 })
  }));

  let rafId = null;
  let lastTs = performance.now();

  const wakeUp = () => {
    if (rafId === null) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  function tick(now) {
    const dt = (now - lastTs) / 1000;
    lastTs = now;

    // 1:1 kropka kursora
    dotEl.style.transform = `translate3d(${pointerX.toFixed(1)}px, ${pointerY.toFixed(1)}px, 0)`;

    let keepAlive = false;
    if (ringPos.step(dt)) keepAlive = true;
    if (ringScale.step(dt)) keepAlive = true;
    if (glowPos.step(dt)) keepAlive = true;

    ringEl.style.transform = `translate3d(${ringPos.x.value.toFixed(2)}px, ${ringPos.y.value.toFixed(2)}px, 0) scale(${ringScale.value.toFixed(3)})`;

    if (ambientGlowEl) {
      ambientGlowEl.style.transform = `translate3d(${(glowPos.x.value - 320).toFixed(1)}px, ${(glowPos.y.value - 320).toFixed(1)}px, 0)`;
    }

    for (const m of magnetics) {
      if (m.spring.step(dt)) {
        keepAlive = true;
        const tx = m.spring.x.value;
        const ty = m.spring.y.value;
        m.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
        if (m.inner) {
          m.inner.style.transform = `translate3d(${(tx * 0.42).toFixed(2)}px, ${(ty * 0.42).toFixed(2)}px, 0)`;
        }
      } else if (!m.active && m.spring.x.value === 0 && m.spring.y.value === 0) {
        m.el.style.transform = '';
        if (m.inner) m.inner.style.transform = '';
      }
    }

    for (const t of tilts) {
      const movingRot = t.rot.step(dt);
      const movingGlare = t.glarePos.step(dt);
      const movingOp = t.glareOpacity.step(dt);
      if (movingRot || movingGlare || movingOp) {
        keepAlive = true;
        const rx = t.rot.x.value;
        const ry = t.rot.y.value;
        t.el.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        if (t.glare) {
          t.glare.style.opacity = t.glareOpacity.value.toFixed(3);
          t.glare.style.transform = `translate3d(${t.glarePos.x.value.toFixed(1)}px, ${t.glarePos.y.value.toFixed(1)}px, 0)`;
        }
      } else if (t.rot.x.value === 0 && t.rot.y.value === 0) {
        t.el.style.transform = '';
      }
    }

    if (keepAlive) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  const onPointerMove = (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
    if (!cursorVisible) {
      cursorVisible = true;
      ringPos.jump(pointerX, pointerY);
      glowPos.jump(pointerX, pointerY);
      dotEl.classList.add('is-visible');
      ringEl.classList.add('is-visible');
    }
    ringPos.setTarget(pointerX, pointerY);
    glowPos.setTarget(pointerX, pointerY);

    // Sprawdź stan kursora nad interaktywnym celem
    const cursorZone = e.target.closest('[data-cursor]');
    const interactive = e.target.closest('a, button, [role="button"], input, select, textarea');

    if (cursorZone) {
      const mode = cursorZone.getAttribute('data-cursor');
      ringScale.setTarget(2.35);
      ringEl.classList.add('has-label');
      if (ringLabelEl) ringLabelEl.textContent = CURSOR_LABELS[mode] || mode.toUpperCase();
    } else if (interactive) {
      ringScale.setTarget(1.48);
      ringEl.classList.remove('has-label');
      if (ringLabelEl) ringLabelEl.textContent = '';
    } else {
      ringScale.setTarget(1);
      ringEl.classList.remove('has-label');
      if (ringLabelEl) ringLabelEl.textContent = '';
    }

    wakeUp();
  };

  const onPointerDown = () => {
    ringScale.setTarget(0.84);
    wakeUp();
  };

  const onPointerUp = () => {
    ringScale.setTarget(1);
    wakeUp();
  };

  const onMouseLeaveWindow = () => {
    cursorVisible = false;
    dotEl.classList.remove('is-visible');
    ringEl.classList.remove('is-visible');
  };

  // Obsługa przyciągania magnetycznego
  const magCleanups = magnetics.map((m) => {
    const move = (e) => {
      const rect = m.el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      m.active = true;
      m.spring.setTarget((e.clientX - cx) * m.strength, (e.clientY - cy) * m.strength);
      wakeUp();
    };
    const leave = () => {
      m.active = false;
      m.spring.setTarget(0, 0);
      wakeUp();
    };
    m.el.addEventListener('pointermove', move);
    m.el.addEventListener('pointerleave', leave);
    return () => {
      m.el.removeEventListener('pointermove', move);
      m.el.removeEventListener('pointerleave', leave);
    };
  });

  // Obsługa kart 3D Tilt
  const tiltCleanups = tilts.map((t) => {
    const move = (e) => {
      const rect = t.el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
      t.rot.setTarget(-ny * 12, nx * 12);
      t.glarePos.setTarget(nx * rect.width * 0.6, ny * rect.height * 0.6);
      t.glareOpacity.setTarget(1);
      wakeUp();
    };
    const leave = () => {
      t.rot.setTarget(0, 0);
      t.glarePos.setTarget(0, 0);
      t.glareOpacity.setTarget(0);
      wakeUp();
    };
    t.el.addEventListener('pointermove', move);
    t.el.addEventListener('pointerleave', leave);
    return () => {
      t.el.removeEventListener('pointermove', move);
      t.el.removeEventListener('pointerleave', leave);
    };
  });

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  document.addEventListener('mouseleave', onMouseLeaveWindow);

  controllerCleanup = () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    document.removeEventListener('mouseleave', onMouseLeaveWindow);
    magCleanups.forEach((fn) => fn());
    tiltCleanups.forEach((fn) => fn());
  };
}
