/**
 * Odtwarzacz YouTube w modalu (privacy-enhanced: youtube-nocookie.com).
 * Iframe powstaje dopiero po kliknięciu (fasada) — zero kosztów przed interakcją.
 * Zamykanie: ESC, klik w tło, przycisk. Pułapka fokusu + zwrot fokusu.
 */

import { el, qs, lockScroll, icon } from "../utils/dom.js";
import siteConfig from "../data/siteConfig.js";
import { youtubeEmbedUrl, youtubeWatchUrl, formatDate, formatViews } from "../utils/format.js";

export function createPlayer() {
  const root = qs("#player");
  if (!root) return { open() {}, close() {} };

  const panel = qs(".player__panel", root);
  const frame = qs("#playerFrame", root);
  const titleEl = qs("#playerTitle", root);
  const linkEl = qs("#playerLink", root);
  const metaEl = qs("#playerMeta", root);
  const closeBtn = qs(".icon-btn[data-player-close]", root);

  let isOpen = false;
  let lastFocus = null;

  function open(video) {
    if (!video?.id) return;
    if (isOpen) close(true);

    lastFocus = document.activeElement;
    titleEl.textContent = video.title;
    root.classList.toggle("player--short", video.kind === "short");

    frame.replaceChildren(
      el("iframe", {
        src: youtubeEmbedUrl(video.id, siteConfig.youtube.embedParams),
        title: `${video.title} — odtwarzacz YouTube`,
        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
        allowfullscreen: "",
        referrerpolicy: "strict-origin-when-cross-origin",
        loading: "eager",
      })
    );

    linkEl.href = video.url ?? youtubeWatchUrl(video.id, video.kind);
    const parts = [];
    const date = formatDate(video.publishedAt, video.publishedPrecision);
    if (date) parts.push(date);
    const views = formatViews(video.views);
    if (views) parts.push(`${views} wyświetleń`);
    if (video.duration) parts.push(video.duration);
    metaEl.textContent = parts.join(" · ");

    root.hidden = false;
    lockScroll(true);
    isOpen = true;
    document.addEventListener("keydown", onKeyDown);
    closeBtn?.focus();
  }

  function close(keepLock = false) {
    if (!isOpen) return;
    isOpen = false;
    root.hidden = true;
    frame.replaceChildren(); // zatrzymuje odtwarzanie
    if (!keepLock) lockScroll(false);
    document.removeEventListener("keydown", onKeyDown);
    if (!keepLock && lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  function onKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;
    const focusables = panel.querySelectorAll('a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])');
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  root.addEventListener("click", (event) => {
    if (event.target.closest("[data-player-close]")) close();
  });

  return {
    open,
    close,
    get isOpen() {
      return isOpen;
    },
    icon,
  };
}
