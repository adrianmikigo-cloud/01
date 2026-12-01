/**
 * Toast (Sonner-style) — jeden element #toast, pokazywany na 2,8 s.
 * Wejście/wyjście z tej samej strony (dół), ease-out, bez keyframes.
 */

import { qs, clear, icon } from "./dom.js";

let timer = null;

export function showToast(message, { duration = 2800 } = {}) {
  const node = qs("#toast");
  if (!node) return;
  clear(node);
  node.append(icon("check"), document.createTextNode(message));
  node.classList.add("is-visible");
  clearTimeout(timer);
  timer = setTimeout(() => node.classList.remove("is-visible"), duration);
}
