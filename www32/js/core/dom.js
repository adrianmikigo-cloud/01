/** KOCIEWIE LIVE — pomocniki DOM i tekstowe. */

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/** Bezpieczne escapowanie tekstu do HTML. */
export function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Skrót tekstu do podanej długości (bez rozcinania encji). */
export function truncate(text, max = 160) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

export function debounce(fn, wait = 180) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

export function rafThrottle(fn) {
  let queued = false;
  return (...args) => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      fn(...args);
    });
  };
}

/** Delegacja zdarzeń z automatycznym sprzątaniem po re-renderze. */
export function on(root, type, selector, handler) {
  if (!root) return () => {};
  const listener = (event) => {
    const target = event.target instanceof Element ? event.target.closest(selector) : null;
    if (target && root.contains(target)) handler(event, target);
  };
  root.addEventListener(type, listener);
  return () => root.removeEventListener(type, listener);
}

export function setAttrs(el, attrs) {
  Object.entries(attrs).forEach(([key, value]) => {
    if (value === null || value === undefined || value === false) return;
    if (key === 'text') el.textContent = value;
    else el.setAttribute(key, value === true ? '' : String(value));
  });
  return el;
}

export function createElement(tag, attrs = {}, html = '') {
  const el = document.createElement(tag);
  setAttrs(el, attrs);
  if (html) el.innerHTML = html;
  return el;
}

/** Bazowy prefiks ścieżek (statyczne podstrony wydarzeń leżą w /wydarzenia/). */
export function assetRoot() {
  return typeof window !== 'undefined' && window.__KOCIEWIE_ROOT__ ? window.__KOCIEWIE_ROOT__ : '';
}

/** Link do widoku aplikacji — działa też ze statycznych podstron wydarzeń. */
export function href(route = '/') {
  const clean = route.startsWith('#') ? route.slice(1) : route;
  const hash = `#${clean.startsWith('/') ? clean : `/${clean}`}`;
  const root = assetRoot();
  return root ? `${root}index.html${hash}` : hash;
}

export function classNames(...parts) {
  return parts.filter(Boolean).join(' ');
}
