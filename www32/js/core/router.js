/**
 * KOCIEWIE LIVE — router oparty na hash (#/sciezka?parametry).
 * Działa na GitHub Pages bez przekierowań serwera; stan filtrów jest częścią
 * adresu, więc każdy widok można udostępnić lub dodać do zakładek.
 */

import { assetRoot } from './dom.js';

const listeners = new Set();
let current = null;
let started = false;

export function parseRoute(hash = window.location.hash) {
  const raw = String(hash || '').replace(/^#/, '');
  const [pathPart, queryPart = ''] = raw.split('?');
  const path = pathPart.replace(/^\/+|\/+$/g, '');
  const segments = path ? path.split('/').filter(Boolean) : [];
  return {
    path,
    segments,
    params: new URLSearchParams(queryPart),
    full: raw,
  };
}

export function routeParamsObject(params) {
  if (params instanceof URLSearchParams) {
    return Object.fromEntries(params.entries());
  }
  return { ...(params || {}) };
}

export function buildHash(route, params = {}) {
  const path = String(route || '/').replace(/^#?\/?/, '').replace(/\/$/, '');
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '') return;
    search.set(key, String(value));
  });
  const query = search.toString();
  return `#/${path}${query ? `?${query}` : ''}`;
}

/** Link do trasy — z prefiksem dla statycznych podstron wydarzeń. */
export function link(route, params = {}) {
  const hash = buildHash(route, params);
  const root = assetRoot();
  return root ? `${root}index.html${hash}` : hash;
}

export function currentRoute() {
  return current || parseRoute();
}

export function navigate(route, params = {}, { replace = false } = {}) {
  const hash = buildHash(route, params);
  if (replace) {
    history.replaceState(null, '', hash);
    handleChange();
  } else if (window.location.hash === hash) {
    handleChange();
  } else {
    window.location.hash = hash;
  }
}

/** Aktualizacja parametrów bieżącej trasy (np. filtry) bez przeładowania. */
export function updateParams(patch, { replace = true } = {}) {
  const route = currentRoute();
  const params = routeParamsObject(route.params);
  Object.entries(patch).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '') delete params[key];
    else params[key] = String(value);
  });
  const hash = buildHash(route.path || '/', params);
  if (replace) {
    history.replaceState(null, '', hash);
    current = parseRoute(hash);
  } else {
    navigate(route.path, params);
  }
}

export function onRoute(handler) {
  listeners.add(handler);
  return () => listeners.delete(handler);
}

function handleChange() {
  const route = parseRoute();
  current = route;
  listeners.forEach((handler) => handler(route));
}

export function startRouter() {
  if (started) return;
  started = true;
  window.addEventListener('hashchange', handleChange);
  handleChange();
}

export function scrollTop(behavior = 'auto') {
  try {
    window.scrollTo({ top: 0, left: 0, behavior });
  } catch {
    window.scrollTo(0, 0);
  }
}

/** Meta tytułu i opisu dla danego widoku. */
export function setDocumentMeta({ title, description, canonical, image, jsonLd }) {
  if (title) document.title = title;
  const set = (selector, attr, value) => {
    if (!value) return;
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  };
  if (description) {
    set('meta[name="description"]', 'content', description);
    set('meta[property="og:description"]', 'content', description);
    set('meta[name="twitter:description"]', 'content', description);
  }
  if (title) {
    set('meta[property="og:title"]', 'content', title);
    set('meta[name="twitter:title"]', 'content', title);
  }
  if (canonical) {
    set('link[rel="canonical"]', 'href', canonical);
    set('meta[property="og:url"]', 'content', canonical);
  }
  if (image) {
    set('meta[property="og:image"]', 'content', image);
    set('meta[name="twitter:image"]', 'content', image);
  }
  const existing = document.getElementById('routeJsonLd');
  if (existing) existing.remove();
  if (jsonLd) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'routeJsonLd';
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);
  }
}
