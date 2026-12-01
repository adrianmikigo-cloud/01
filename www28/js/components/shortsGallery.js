/**
 * Sekcja „Shorts”: pionowe karty (9:16) w poziomym scrollerze ze snap,
 * karta CTA do zakładki Shorts, obsługa braku materiałów.
 */

import { el, qs, clear, icon } from "../utils/dom.js";
import { formatDate, youtubeShortThumb, youtubeThumb } from "../utils/format.js";
import { enableArrowScroll } from "./videoGallery.js";

export function initShortsGallery(config, data, player, revealObserver) {
  const scroller = qs("#shortsScroller");
  if (!scroller) return;

  const shorts = data.shorts ?? [];
  clear(scroller);
  scroller.setAttribute("aria-busy", "false");

  if (!shorts.length) {
    scroller.replaceWith(
      el("p", { class: "shorts__empty" }, [
        document.createTextNode("Na kanale nie ma jeszcze Shorts. "),
        el("a", { class: "text-link", href: config.youtube.shortsUrl, target: "_blank", rel: "noopener" }, [
          document.createTextNode("Sprawdź zakładkę Shorts na YouTube"),
          icon("external"),
        ]),
      ])
    );
    return;
  }

  shorts.forEach((video) => {
    const card = el("a", {
      class: "short-card reveal",
      href: video.url,
      "data-video-id": video.id,
      "aria-label": `Odtwórz Short na stronie: ${video.title}`,
    });
    const media = el("span", { class: "short-card__media" });
    const img = el("img", {
      src: youtubeShortThumb(video.id),
      alt: `Miniatura Shorta: ${video.title}`,
      width: 230,
      height: 409,
      loading: "lazy",
      decoding: "async",
    });
    img.addEventListener("error", () => {
      if (!img.dataset.fallback) {
        img.dataset.fallback = "1";
        img.src = youtubeThumb(video.id, "hq");
      } else {
        img.hidden = true;
      }
    });
    media.append(img, el("span", { class: "short-card__play", "aria-hidden": "true" }, [icon("play")]));
    card.append(
      media,
      el("span", { class: "short-card__title", text: video.title.replace(/^PRECIZION - /, "") }),
      el("span", { class: "short-card__meta", text: formatDate(video.publishedAt, video.publishedPrecision) ?? "Short" })
    );
    card.addEventListener("click", (event) => {
      if (!player || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      player.open(video);
    });
    scroller.append(card);
  });

  const cta = el("a", { class: "short-card short-card--cta reveal", href: config.youtube.shortsUrl, target: "_blank", rel: "noopener" }, [
    el("span", { class: "short-card__media" }, [
      el("span", {}, [icon("shorts"), el("strong", { text: config.shorts.linkLabel ?? "Zobacz wszystkie Shorts" }), el("small", { text: "Otwórz zakładkę Shorts kanału na YouTube" })]),
    ]),
  ]);
  scroller.append(cta);

  enableArrowScroll(scroller);
  scroller.querySelectorAll(".reveal").forEach((n) => revealObserver?.observe(n) ?? n.classList.add("is-visible"));
}
