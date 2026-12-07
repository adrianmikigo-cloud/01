/* ==========================================================================
   www34 — Menedżer modali i szuflad, toasty, okna potwierdzeń
   ========================================================================== */

import { escapeHtml, icon, trapFocus } from './utils.js';

const modalRoot = document.getElementById('modal-root');
const toastRoot = document.getElementById('toast-root');
const stack = [];

export function isModalOpen() {
  return stack.length > 0;
}

function syncBodyLock() {
  document.body.classList.toggle('is-locked', stack.length > 0);
}

function attachSwipeToDismiss(panel, entry) {
  if (!window.matchMedia('(max-width: 767px)').matches || entry.variant === 'drawer') return;
  const grabZones = panel.querySelectorAll('.modal__handle, .modal__head');
  let startY = 0;
  let deltaY = 0;
  let startTime = 0;
  let dragging = false;

  grabZones.forEach((zone) => {
    zone.addEventListener('touchstart', (e) => {
      if (e.target.closest('button')) return;
      startY = e.touches[0].clientY;
      startTime = performance.now();
      deltaY = 0;
      dragging = true;
      panel.style.transition = 'none';
    }, { passive: true });

    zone.addEventListener('touchmove', (e) => {
      if (!dragging) return;
      deltaY = e.touches[0].clientY - startY;
      if (deltaY <= 0) {
        // Rubber-band przy ciągnięciu w górę
        panel.style.transform = `translateY(${Math.max(-12, deltaY * 0.12)}px)`;
      } else {
        panel.style.transform = `translateY(${deltaY * 0.9}px)`;
      }
    }, { passive: true });

    const end = () => {
      if (!dragging) return;
      dragging = false;
      const elapsed = Math.max(1, performance.now() - startTime);
      const velocity = deltaY / elapsed;
      panel.style.transition = '';
      panel.style.transform = '';
      if (deltaY > 110 || (deltaY > 40 && velocity > 0.5)) {
        closeModal(entry);
      }
    };

    zone.addEventListener('touchend', end);
    zone.addEventListener('touchcancel', end);
  });
}

/**
 * Otwiera modal lub szufladę. Wspiera zagnieżdżanie (stos).
 */
export function openModal({
  title,
  subtitle = '',
  body = '',
  footer = '',
  size = '',
  variant = 'modal',
  labelledBy = 'modal-title',
  hideClose = false,
  onMount = null,
  onClose = null,
} = {}) {
  const restoreFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const id = `${labelledBy}-${stack.length}-${Date.now().toString(36)}`;
  const backdrop = document.createElement('div');
  backdrop.className = `modal-backdrop${variant === 'drawer' ? ' modal-backdrop--drawer' : ''}${variant === 'palette' ? ' modal-backdrop--sheet-top' : ''}`;

  const panelTag = variant === 'palette' ? 'div' : 'section';
  const panelClass = variant === 'drawer' ? 'drawer' : variant === 'palette' ? 'palette' : `modal${size ? ` modal--${size}` : ''}`;

  backdrop.innerHTML = variant === 'palette'
    ? body
    : `
      <${panelTag} class="${panelClass}" role="dialog" aria-modal="true" aria-labelledby="${id}">
        <div class="modal__handle" aria-hidden="true"></div>
        <header class="modal__head">
          <div>
            <h2 class="modal__title" id="${id}">${escapeHtml(title)}</h2>
            ${subtitle ? `<p class="modal__subtitle">${escapeHtml(subtitle)}</p>` : ''}
          </div>
          ${hideClose ? '' : `<button type="button" class="icon-btn" data-modal-close aria-label="Zamknij okno">${icon('x')}</button>`}
        </header>
        <div class="modal__body">${body}</div>
        ${footer ? `<footer class="modal__foot">${footer}</footer>` : ''}
      </${panelTag}>`;

  const panel = backdrop.firstElementChild;
  const entry = { backdrop, panel, restoreFocus, onClose, variant, closed: false };
  stack.push(entry);
  modalRoot.appendChild(backdrop);
  syncBodyLock();

  backdrop.addEventListener('mousedown', (e) => {
    if (e.target === backdrop) closeModal(entry);
  });

  backdrop.querySelectorAll('[data-modal-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(entry));
  });

  requestAnimationFrame(() => {
    backdrop.classList.add('is-open');
    const autofocus = panel.querySelector('[autofocus]')
      || panel.querySelector('input:not([type="hidden"]):not([type="radio"]), select, textarea')
      || panel.querySelector('[data-modal-close], button, a[href]');
    if (autofocus && window.matchMedia('(min-width: 768px)').matches) {
      autofocus.focus({ preventScroll: true });
    } else if (variant === 'palette' && autofocus) {
      autofocus.focus({ preventScroll: true });
    }
  });

  attachSwipeToDismiss(panel, entry);
  if (typeof onMount === 'function') onMount(panel, entry);
  return entry;
}

export function closeModal(entry = stack[stack.length - 1], immediate = false) {
  if (!entry || entry.closed) return;
  entry.closed = true;
  const idx = stack.indexOf(entry);
  if (idx >= 0) stack.splice(idx, 1);

  const { backdrop, restoreFocus, onClose } = entry;
  backdrop.classList.remove('is-open');
  const remove = () => backdrop.remove();
  if (immediate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) remove();
  else setTimeout(remove, 240);

  syncBodyLock();
  if (typeof onClose === 'function') onClose();
  if (restoreFocus && restoreFocus.isConnected && !stack.length) {
    restoreFocus.focus({ preventScroll: true });
  }
}

export function closeAllModals() {
  [...stack].reverse().forEach((entry) => closeModal(entry, true));
}

document.addEventListener('keydown', (e) => {
  const top = stack[stack.length - 1];
  if (!top) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    closeModal(top);
    return;
  }
  trapFocus(top.panel, e);
});

/* --------------------------------------------------------------------------
   Komunikaty Toast
   -------------------------------------------------------------------------- */

export function showToast(message, type = 'success', duration = 3200) {
  const el = document.createElement('div');
  el.className = `toast${type !== 'success' ? ` toast--${type}` : ''}`;
  const iconName = type === 'error' ? 'alert' : type === 'info' ? 'info' : 'check';
  el.innerHTML = `
    ${icon(iconName)}
    <div class="toast__msg">${escapeHtml(message)}</div>
    <button type="button" class="icon-btn" style="width:24px;height:24px;margin:-3px -4px 0 0" aria-label="Zamknij komunikat">${icon('x', 'icon icon--sm')}</button>`;
  const dismiss = () => {
    if (!el.isConnected) return;
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 170);
  };
  el.querySelector('button').addEventListener('click', dismiss);
  toastRoot.appendChild(el);
  while (toastRoot.children.length > 3) toastRoot.firstElementChild.remove();
  if (duration > 0) setTimeout(dismiss, duration);
}

/* --------------------------------------------------------------------------
   Okno potwierdzenia (Promise<boolean>)
   -------------------------------------------------------------------------- */

export function confirmDialog({
  title = 'Potwierdź operację',
  message = '',
  confirmLabel = 'Potwierdź',
  cancelLabel = 'Anuluj',
  danger = false,
} = {}) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (val) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };
    const entry = openModal({
      title,
      body: `<p style="font-size:13.5px;color:var(--text-2);line-height:1.6">${escapeHtml(message)}</p>`,
      footer: `
        <button type="button" class="btn btn--secondary" data-act="cancel">${escapeHtml(cancelLabel)}</button>
        <button type="button" class="btn ${danger ? 'btn--danger' : 'btn--primary'}" data-act="ok">${escapeHtml(confirmLabel)}</button>`,
      onClose: () => done(false),
      onMount: (panel) => {
        panel.querySelector('[data-act="cancel"]').addEventListener('click', () => {
          done(false);
          closeModal(entry);
        });
        const okBtn = panel.querySelector('[data-act="ok"]');
        okBtn.addEventListener('click', () => {
          done(true);
          closeModal(entry);
        });
        if (window.matchMedia('(min-width: 768px)').matches) okBtn.focus();
      },
    });
  });
}

/* --------------------------------------------------------------------------
   Walidacja formularzy z komunikatami pod polami
   -------------------------------------------------------------------------- */

function fieldErrorEl(input) {
  const field = input.closest('.field');
  if (!field) return null;
  let err = field.querySelector('.field__error');
  if (!err) {
    err = document.createElement('p');
    err.className = 'field__error';
    err.setAttribute('aria-live', 'polite');
    field.appendChild(err);
  }
  return err;
}

export function validateField(input) {
  if (input.disabled || input.type === 'hidden') return true;
  const val = String(input.value || '').trim();
  let msg = '';
  if (input.required && !val) {
    msg = 'To pole jest wymagane.';
  } else if (val && input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    msg = 'Podaj poprawny adres e-mail.';
  } else if (val && input.type === 'number') {
    const n = Number(val);
    if (Number.isNaN(n)) msg = 'Podaj liczbę.';
    else if (input.min !== '' && n < Number(input.min)) msg = `Wartość nie może być mniejsza niż ${input.min}.`;
  } else if (val && input.dataset.nip === 'true' && !/^\d{10}$/.test(val.replace(/[\s-]/g, ''))) {
    msg = 'NIP powinien mieć 10 cyfr.';
  }
  const err = fieldErrorEl(input);
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (err) err.textContent = msg;
  return !msg;
}

export function validateForm(form) {
  const fields = Array.from(form.querySelectorAll('input, select, textarea'));
  let firstInvalid = null;
  fields.forEach((f) => {
    if (!validateField(f) && !firstInvalid) firstInvalid = f;
  });
  if (firstInvalid) {
    firstInvalid.focus();
    firstInvalid.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return false;
  }
  return true;
}

export function bindLiveValidation(form) {
  form.querySelectorAll('input, select, textarea').forEach((f) => {
    f.addEventListener('blur', () => {
      if (f.value || f.required) validateField(f);
    });
    f.addEventListener('input', () => {
      if (f.getAttribute('aria-invalid') === 'true') validateField(f);
    });
  });
}
