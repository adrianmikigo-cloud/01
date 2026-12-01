/** KOCIEWIE LIVE — powiadomienia (Sonner-style). */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';

let stack = null;

function ensureStack() {
  if (stack && document.body.contains(stack)) return stack;
  stack = document.createElement('div');
  stack.className = 'toast-stack';
  stack.setAttribute('role', 'status');
  stack.setAttribute('aria-live', 'polite');
  document.body.appendChild(stack);
  return stack;
}

/**
 * @param {string} message
 * @param {{type?: 'success'|'error'|'info', duration?: number}} [options]
 */
export function toast(message, { type = 'success', duration = 3600 } = {}) {
  const host = ensureStack();
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  const iconName = type === 'error' ? 'alert' : type === 'success' ? 'check' : 'info';
  el.innerHTML = `${icon(iconName)}<span>${esc(message)}</span>`;
  host.appendChild(el);

  const remove = () => {
    if (!el.isConnected) return;
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 240);
  };

  const timer = setTimeout(remove, duration);
  el.addEventListener('click', () => {
    clearTimeout(timer);
    remove();
  });
  return remove;
}
