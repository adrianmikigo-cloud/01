/**
 * Galeria „Okładki i multimedia” — siatka bento z kafli wg rozmiarów z konfiguracji
 * (large / tall / wide / normal) + kafel banera kanału. Kliknięcie otwiera odtwarzacz.
 */

import { el, qs, clear, icon } from "../utils/dom.js";
import { youtubeThumb } from "../utils/format.js";

const SIZE_CLASS = { large: "tile--large", tall: "tile--tall", wide: "tile--wide", normal: "tile--normal" };

export function initGallery(config, data, player, revealObserver = null) {
  const grid = qs("#galleryGrid");
  if (!grid) return;

  const byId = new Map((data?.videos ?? []).map((v) => [v.id, v]));
  const items = config.gallery?.items ?? [];

  clear(grid);
  grid.setAttribute("aria-busy", "false");

  items.forEach((item, index) => {
    const video = byId.get(item.videoId) ?? {
      id: item.videoId,
      title: item.title,
      kind: "video",
      url: `https://www.youtube.com/watch?v=${item.videoId}`,
    };
    const size = SIZE_CLASS[item.size] ?? "tile--normal";
    const large = item.size === "large";
    const tile = el("a", {
      class: `tile ${size} reveal-scale`,
      href: video.url,
      "data-video-id": video.id,
      "aria-label": `Odtwórz na stronie: ${video.title}`,
    });
    tile.style.setProperty("--delay", `${(index % 4) * 60}ms`);
    tile.append(
      el("img", {
        src: youtubeThumb(video.id, large || item.size === "tall" ? "hq" : "mq"),
        alt: `Okładka utworu „${item.title}”`,
        loading: "lazy",
        decoding: "async",
      }),
      el("span", { class: "tile__play", "aria-hidden": "true" }, [icon("play")]),
      el("span", { class: "tile__caption" }, [el("strong", { text: item.title }), el("small", { text: item.caption ?? "" })])
    );
    tile.addEventListener("click", (event) => {
      if (!player || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      player.open(video);
    });
    grid.append(tile);
  });

  if (data?.channel?.bannerUrl) {
    const banner = el("a", {
      class: "tile tile--banner reveal-scale",
      href: config.youtube.channelUrl,
      target: "_blank",
      rel: "noopener",
      "aria-label": "Grafika kanału PRECIZION music — otwórz kanał na YouTube",
    });
    banner.append(
      el("img", { src: data.channel.bannerUrl, alt: "Oficjalna grafika kanału PRECIZION music", loading: "lazy", decoding: "async" }),
      el("span", { class: "tile__caption" }, [
        el("strong", { text: "Kanał PRECIZION music" }),
        el("small", { text: "Oficjalna grafika YouTube · wszystkie publikacje" }),
      ])
    );
    grid.append(banner);
  }

  grid.querySelectorAll(".reveal-scale").forEach((n) => (revealObserver ? revealObserver.observe(n) : n.classList.add("is-visible")));
}
