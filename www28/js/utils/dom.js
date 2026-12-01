/**
 * Narzędzia DOM — pomocnicze funkcje do budowania widżetów bez innerHTML
 * dla danych zewnętrznych (tytuły filmów) — ogranicza ryzyko XSS.
 */

export const qs = (selector, root = document) => root.querySelector(selector);

export const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/**
 * Tworzy element z atrybutami i dziećmi.
 * @param {string} tag
 * @param {Record<string, any>} [attrs]  className/class, text, html, dataset, on*, aria-*, data-*
 * @param {Array<Node|string>} [children]
 */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  applyAttrs(node, attrs);
  appendChildren(node, children);
  return node;
}

export function applyAttrs(node, attrs = {}) {
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === "class" || key === "className") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key === "html") node.innerHTML = value;
    else if (key === "dataset") Object.assign(node.dataset, value);
    else if (key === "style" && typeof value === "object") {
      for (const [prop, v] of Object.entries(value)) node.style.setProperty(prop, String(v));
    }
    else if (key.startsWith("--")) node.style.setProperty(key, String(value));
    else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value === true) node.setAttribute(key, "");
    else node.setAttribute(key, String(value));
  }
  return node;
}

export function appendChildren(node, children) {
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

/** Czyści element z dzieci. */
export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

/** Bezpieczny escape dla tekstów wstawianych do atrybutów/HTML. */
export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Ikona SVG z js/utils/icons.js jako Node. */
export function icon(name, attrs = {}) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const defaults = { viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false", width: "20", height: "20" };
  const tpl = ICON_PATHS[name];
  svg.setAttribute("class", `icon icon-${name}${attrs.class ? ` ${attrs.class}` : ""}`);
  for (const [k, v] of Object.entries(defaults)) if (!attrs[k]) svg.setAttribute(k, v);
  for (const [k, v] of Object.entries(attrs)) if (k !== "class") svg.setAttribute(k, String(v));
  if (tpl) svg.innerHTML = tpl;
  return svg;
}

/** Import leniwy — ścieżki ikon trzymane w icons.js (zapobiega cyklicznym importom). */
import { ICON_PATHS } from "./icons.js";

/** Czy przeglądarka preferuje ograniczony ruch. */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

/** Czy urządzenie ma precyzyjny kursor (hover). */
export const canHover = () =>
  typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(hover: hover) and (pointer: fine)").matches
    : false;

let scrollLocks = 0;

/** Blokada przewijania body (menu mobilne, modal) — z licznikiem, gdy otwarte są dwa nakładki. */
export function lockScroll(lock) {
  const { documentElement } = document;
  scrollLocks = Math.max(0, scrollLocks + (lock ? 1 : -1));
  if (scrollLocks > 0) {
    const sbw = window.innerWidth - documentElement.clientWidth;
    if (!documentElement.classList.contains("is-locked") && sbw > 0) {
      documentElement.style.setProperty("--scrollbar-compensation", `${sbw}px`);
    }
    documentElement.classList.add("is-locked");
  } else {
    documentElement.classList.remove("is-locked");
    documentElement.style.removeProperty("--scrollbar-compensation");
  }
}

/** Debounce. */
export function debounce(fn, wait = 150) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

/** Throttle oparty o rAF. */
export function rafThrottle(fn) {
  let ticking = false;
  return (...args) => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      fn(...args);
      ticking = false;
    });
  };
}
