/**
 * Scroll reveal — IntersectionObserver, jednorazowo, z kaskadowym opóźnieniem
 * dla rodzeństwa. Przy prefers-reduced-motion elementy są widoczne od razu (CSS).
 */

import { qsa, prefersReducedMotion } from "../utils/dom.js";

const SELECTOR = ".reveal, .reveal-scale";

export function initReveal() {
  const nodes = qsa(SELECTOR);
  if (!nodes.length) return null;

  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    nodes.forEach((n) => n.classList.add("is-visible"));
    return null;
  }

  let io = null;

  const markVisible = (node) => {
    node.classList.add("is-visible");
    io?.unobserve(node);
  };

  io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      markVisible(entry.target);
    }
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  /* Kaskada: rodzeństwo z tą samą klasą dostaje rosnące opóźnienie */
  const groups = new Map();
  nodes.forEach((node) => {
    const parent = node.parentElement;
    if (!parent) return io.observe(node);
    if (!groups.has(parent)) groups.set(parent, []);
    const list = groups.get(parent);
    list.push(node);
    if (list.length <= 8) node.style.setProperty("--delay", `${(list.length - 1) * 70}ms`);
    io.observe(node);
  });

  /* Elementy, które użytkownik „przeskoczył” (znalazły się nad krawędzią okna, np. po skoku
     z menu), pokazujemy od razu — inaczej po przewinięciu zostawałyby niewidoczne. */
  const skipAbove = () => {
    const limit = window.innerHeight * 0.92;
    nodes.forEach((node) => {
      if (node.classList.contains("is-visible")) return;
      if (node.getBoundingClientRect().top < limit) markVisible(node);
    });
  };
  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        skipAbove();
      });
    },
    { passive: true }
  );

  return io;
}
