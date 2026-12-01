/**
 * Social media — karty wyłącznie zweryfikowanych profilów (z konfiguracji),
 * odznaki w hero/menu mobilnym, ikony w stopce i kolumna linków YouTube.
 */

import { el, qs, clear, icon } from "../utils/dom.js";
import { verifiedSocials, socialIconName } from "../utils/config.js";

export function initSocial(config, revealObserver = null) {
  const socials = verifiedSocials(config);
  const grid = qs("#socialGrid");

  if (grid) {
    clear(grid);
    grid.setAttribute("aria-busy", "false");
    socials.forEach((item, index) => {
      const card = el("a", {
        class: `card card--social reveal${item.primary ? " card--primary" : ""}`,
        href: item.url,
        target: "_blank",
        rel: "noopener",
        "aria-label": `${item.name}${item.handle ? ` — ${item.handle}` : ""} (otwiera się w nowej karcie)`,
      });
      card.style.setProperty("--delay", `${index * 70}ms`);
      card.append(
        el("span", { class: "card__icon", "aria-hidden": "true" }, [icon(socialIconName(item.id))]),
        el("h3", { class: "card__title", text: item.name }),
        item.handle ? el("p", { class: "card__handle", text: item.handle }) : null,
        item.description ? el("p", { class: "card__text", text: item.description }) : null,
        el("span", { class: "card__foot" }, [el("span", { class: "btn btn--ghost btn--sm" }, [document.createTextNode("Otwórz"), icon("external")])])
      );
      grid.append(card);
      revealObserver ? revealObserver.observe(card) : card.classList.add("is-visible");
    });
  }

  /* Ikony w menu mobilnym */
  const mobileSocial = qs("#mobileMenuSocial");
  if (mobileSocial) {
    clear(mobileSocial);
    socials.forEach((item) => {
      mobileSocial.append(
        el("li", {}, [
          el("a", { class: "icon-btn", href: item.url, target: "_blank", rel: "noopener", "aria-label": `${item.name} (otwiera się w nowej karcie)` }, [
            icon(socialIconName(item.id)),
          ]),
        ])
      );
    });
  }

  /* Ikony w stopce */
  const footerSocial = qs("#footerSocial");
  if (footerSocial) {
    clear(footerSocial);
    socials.forEach((item) => {
      footerSocial.append(
        el("li", {}, [
          el("a", { class: "icon-btn", href: item.url, target: "_blank", rel: "noopener", "aria-label": `${item.name} (otwiera się w nowej karcie)` }, [
            icon(socialIconName(item.id)),
          ]),
        ])
      );
    });
  }

  /* Kolumna YouTube w stopce */
  const yt = config.youtube;
  const footerYoutube = qs("#footerYoutube");
  if (footerYoutube) {
    clear(footerYoutube);
    [
      { label: "Kanał", href: yt.channelUrl },
      { label: "Wszystkie filmy", href: yt.videosUrl },
      { label: "Shorts", href: yt.shortsUrl },
      { label: "Playlista „Te Pierwsze”", href: `https://www.youtube.com/playlist?list=${yt.featuredPlaylistId}` },
      { label: "Subskrybuj", href: yt.subscribeUrl },
    ].forEach((link) => {
      footerYoutube.append(el("li", {}, [el("a", { href: link.href, target: "_blank", rel: "noopener" }, [icon("external"), document.createTextNode(link.label)])]));
    });
  }
}
