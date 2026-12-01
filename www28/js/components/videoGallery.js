/**
 * Sekcja „Najnowsze utwory”: sortowanie (najnowsze / najpopularniejsze),
 * karuzela „Wybrane”, siatka kart z ładowaniem kolejnych porcji,
 * odtwarzanie w modalu (fasada — iframe dopiero po kliknięciu).
 */

import { el, qs, clear, icon } from "../utils/dom.js";
import { formatViews, formatDate, youtubeThumb, splitTitle } from "../utils/format.js";
import { sourceLabel } from "../utils/config.js";

export function initVideoGallery(config, data, player, revealObserver = null) {
  const grid = qs("#videoGrid");
  if (!grid) return;

  const settings = config.videos ?? {};
  const videos = data.videos.filter((v) => v.kind === "video");
  const byId = new Map(data.videos.map((v) => [v.id, v]));

  let sort = "latest";
  let visibleCount = Math.min(settings.initialCount ?? 9, videos.length) || videos.length;

  const source = qs("#videoSource");
  if (source) source.replaceChildren(icon("check"), document.createTextNode(sourceLabel(data, config)));

  const sortGroup = qs("#videoSort");
  sortGroup?.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-sort]");
    if (!button) return;
    sort = button.dataset.sort;
    sortGroup.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    visibleCount = Math.min(settings.initialCount ?? 9, videos.length) || videos.length;
    render();
  });

  const moreBtn = qs("#videoMore");
  moreBtn?.addEventListener("click", () => {
    visibleCount = Math.min(videos.length, visibleCount + (settings.pageSize ?? 6));
    render();
  });

  /* Karuzela „Wybrane utwory” */
  const featuredWrap = qs("#featuredWrap");
  const featuredScroller = qs("#featuredScroller");
  const featured = (settings.featuredIds ?? []).map((id) => byId.get(id)).filter((v) => v && v.kind === "video");
  if (featuredWrap && featuredScroller && featured.length) {
    featuredWrap.hidden = false;
    clear(featuredScroller);
    featured.forEach((video, index) => {
      const card = createCard(video, { large: true, player });
      card.classList.add("reveal");
      card.style.setProperty("--delay", `${index * 70}ms`);
      featuredScroller.append(card);
      revealObserver ? revealObserver.observe(card) : card.classList.add("is-visible");
    });
    enableArrowScroll(featuredScroller);
  }

  function sorted() {
    if (sort === "popular") return [...videos].sort((a, b) => (b.views ?? -1) - (a.views ?? -1));
    return [...videos].sort((a, b) => String(b.publishedAt ?? "").localeCompare(String(a.publishedAt ?? "")));
  }

  function render() {
    const list = sorted().slice(0, visibleCount);
    clear(grid);
    grid.setAttribute("aria-busy", "false");
    if (!list.length) {
      grid.append(el("p", { class: "shorts__empty", text: "Brak filmów do wyświetlenia." }));
      return;
    }
    list.forEach((video, index) => {
      const card = createCard(video, { player });
      card.classList.add("reveal");
      card.style.setProperty("--delay", `${(index % 3) * 70}ms`);
      grid.append(card);
      revealObserver ? revealObserver.observe(card) : card.classList.add("is-visible");
    });

    if (moreBtn) {
      moreBtn.hidden = visibleCount >= videos.length;
      moreBtn.textContent = `Załaduj więcej (pozostało ${videos.length - visibleCount})`;
    }
    const count = qs("#videoCount");
    if (count) count.textContent = `Wyświetlono ${list.length} z ${videos.length} utworów`;
  }

  render();
  return { render };
}

/** Karta filmu — wspólna dla siatki i karuzeli. */
export function createCard(video, { large = false, player } = {}) {
  const { artist, title } = splitTitle(video.title);
  const article = el("article", { class: `video-card${large ? " video-card--large" : ""}` });
  const meta = [];
  const date = formatDate(video.publishedAt, video.publishedPrecision);
  if (date) meta.push(el("span", {}, [icon("calendar"), document.createTextNode(date)]));
  if (video.views !== null && video.views !== undefined) {
    const v = formatViews(video.views);
    if (v) meta.push(el("span", {}, [icon("eye"), document.createTextNode(v)]));
  }
  if (video.isCollab) meta.push(el("span", { class: "badge badge--accent" }, [document.createTextNode("Współpraca")]));

  const media = el("a", {
    class: "video-card__media",
    href: video.url,
    "data-video-id": video.id,
    "aria-label": `Odtwórz na stronie: ${video.title}`,
  });
  media.append(
    el("img", {
      src: youtubeThumb(video.id, large ? "hq" : "mq"),
      alt: `Miniatura: ${video.title}`,
      width: large ? 480 : 320,
      height: large ? 270 : 180,
      loading: "lazy",
      decoding: "async",
    }),
    el("span", { class: "video-card__play", "aria-hidden": "true" }, [icon("play")]),
    video.duration ? el("span", { class: "video-card__duration", text: video.duration }) : null,
  );

  const titleLink = el("a", { class: "video-card__title", href: video.url, "data-video-id": video.id }, [
    artist ? el("span", { class: "video-card__artist", text: artist }) : null,
    document.createTextNode(title),
  ]);
  // h3 opakowuje link — poprawna hierarchia nagłówków (display: contents w CSS)
  const heading = el("h3", { class: "video-card__heading" }, [titleLink]);

  const body = el("div", { class: "video-card__body" }, [
    heading,
    el("p", { class: "video-card__meta" }, meta),
  ]);

  article.append(media, body);

  const onActivate = (event) => {
    if (!player || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.target.closest("[data-video-id]")) {
      event.preventDefault();
      player.open(video);
    }
  };
  article.addEventListener("click", onActivate);
  return article;
}

/** Strzałki ←/→ przewijają karuzele (dla klawiatury). */
export function enableArrowScroll(scroller) {
  scroller.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const step = Math.max(240, scroller.clientWidth * 0.8);
    scroller.scrollBy({ left: event.key === "ArrowRight" ? step : -step, behavior: "smooth" });
    event.preventDefault();
  });
}
