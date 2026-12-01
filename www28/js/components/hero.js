/**
 * HERO — treść z konfiguracji, odznaki social, karta „najnowsza premiera”,
 * subtelny parallax tła (tylko desktop, tylko bez prefers-reduced-motion).
 */

import { el, qs, clear, icon, prefersReducedMotion, rafThrottle } from "../utils/dom.js";
import { verifiedSocials } from "../utils/config.js";
import { formatViews, formatDate, youtubeThumb, splitTitle } from "../utils/format.js";

export function initHero(config, data, player) {
  /* Teksty z konfiguracji (HTML zawiera identyczną kopię zapasową dla no-JS). */
  setText("#heroKicker", config.hero.kicker);
  setText("#heroSlogan", null, config.hero.slogan);
  setText("#heroLead", config.hero.lead);

  const primary = qs("#heroPrimaryCta");
  if (primary) {
    primary.setAttribute("href", config.hero.primaryCta.href);
    primary.firstChild.textContent = `${config.hero.primaryCta.label} `;
  }

  const secondary = qs("#heroSecondaryCta");
  if (secondary) {
    secondary.setAttribute("href", config.hero.secondaryCta.href);
    secondary.lastChild.textContent = ` ${config.hero.secondaryCta.label}`;
  }

  /* Odznaki social w hero */
  const heroSocial = qs("#heroSocial");
  if (heroSocial) {
    clear(heroSocial);
    verifiedSocials(config).forEach((item) => {
      heroSocial.append(
        el("li", {}, [
          el("a", { class: "badge badge--accent", href: item.url, target: "_blank", rel: "noopener" }, [
            icon(socialIcon(item.id), { width: 14, height: 14 }),
            document.createTextNode(`${item.name}${item.handle ? ` · ${item.handle}` : ""}`),
          ]),
        ])
      );
    });
  }

  /* Karta najnowszej premiery */
  const latestWrap = qs("#heroLatest");
  const latest = data?.videos?.find((v) => v.kind === "video");
  if (latestWrap && latest && config.hero.showLatestCard !== false) {
    const { artist, title } = splitTitle(latest.title);
    const card = el("a", {
      class: "latest-card",
      href: latest.url,
      "data-video-id": latest.id,
      "aria-label": `Odtwórz na stronie: ${latest.title}`,
    });
    const head = el("div", { class: "latest-card__head" }, [
      el("span", { class: "latest-card__label" }, [el("span", { class: "live-dot", "aria-hidden": "true" }), document.createTextNode("Najnowsza premiera")]),
    ]);
    const media = el("div", { class: "latest-card__media" });
    media.append(
      el("img", {
        src: youtubeThumb(latest.id, "hq"),
        alt: "",
        width: 480,
        height: 270,
        loading: "eager",
        decoding: "async",
      }),
      el("span", { class: "latest-card__play", "aria-hidden": "true" }, [icon("play")]),
      latest.duration ? el("span", { class: "latest-card__duration" }, latest.duration) : null,
    );
    const meta = [];
    const date = formatDate(latest.publishedAt, latest.publishedPrecision);
    if (date) meta.push(el("span", {}, [icon("calendar"), document.createTextNode(date)]));
    const views = formatViews(latest.views);
    if (views) meta.push(el("span", {}, [icon("eye"), document.createTextNode(`${views} wyświetleń`)]));

    const body = el("div", { class: "latest-card__body" }, [
      artist ? el("span", { class: "video-card__artist", text: artist }) : null,
      el("h2", { class: "latest-card__title", text: title }),
      el("p", { class: "latest-card__meta" }, meta),
    ]);

    card.append(head, media, body);
    card.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      player?.open(latest);
    });
    clear(latestWrap);
    latestWrap.append(card);
  }

  /* Parallax tła */
  const bg = qs(".hero__bg");
  if (bg && !prefersReducedMotion() && window.matchMedia("(min-width: 1024px)").matches) {
    const update = rafThrottle(() => {
      const y = window.scrollY;
      if (y > window.innerHeight * 1.2) return;
      bg.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
    });
    window.addEventListener("scroll", update, { passive: true });
  }
}

function setText(selector, plain, rich) {
  const node = qs(selector);
  if (!node) return;
  if (rich !== undefined) {
    // Obsługuje fragment „<strong>” zapisany jako ostatnie zdanie po kropce
    const [first, ...rest] = String(rich).split(/(?<=\.)\s+/);
    if (rest.length) {
      node.replaceChildren(document.createTextNode(`${first} `), el("strong", { text: rest.join(" ") }));
    } else {
      node.textContent = rich;
    }
  } else if (plain !== undefined && plain !== null) {
    node.textContent = plain;
  }
}

function socialIcon(id) {
  return id === "playlist" ? "playlist" : id === "shorts" ? "shorts" : id;
}
