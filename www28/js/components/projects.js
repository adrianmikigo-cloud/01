/**
 * Projekty i współpraca — karty realizacji z konfiguracji (miniatury klikalne → odtwarzacz),
 * opcje współpracy i CTA do kontaktu.
 */

import { el, qs, clear, icon } from "../utils/dom.js";
import { youtubeThumb } from "../utils/format.js";

export function initProjects(config, data, player, revealObserver = null) {
  const grid = qs("#projectGrid");
  const options = qs("#collabOptions");
  const byId = new Map((data?.videos ?? []).map((v) => [v.id, v]));

  if (grid) {
    clear(grid);
    grid.setAttribute("aria-busy", "false");
    (config.projects?.items ?? []).forEach((project, index) => {
      const card = el("article", { class: "card project-card reveal" });
      card.style.setProperty("--delay", `${(index % 4) * 70}ms`);
      card.append(el("span", { class: "badge", text: project.type ?? "Projekt" }), el("h3", { class: "card__title", text: project.title }), el("p", { class: "card__text", text: project.description }));

      const ids = (project.videoIds ?? []).slice(0, 3);
      if (ids.length) {
        const thumbs = el("div", { class: "project-card__thumbs", "aria-label": "Materiały projektu" });
        ids.forEach((id) => {
          const video = byId.get(id);
          const button = el("button", {
            type: "button",
            "data-video-id": id,
            "aria-label": video ? `Odtwórz na stronie: ${video.title}` : `Odtwórz materiał ${id}`,
          });
          button.append(el("img", { src: youtubeThumb(id, "mq"), alt: "", width: 160, height: 100, loading: "lazy", decoding: "async" }));
          if (video && player) {
            button.addEventListener("click", () => player.open(video));
          } else {
            button.addEventListener("click", () => window.open(`https://www.youtube.com/watch?v=${id}`, "_blank", "noopener"));
          }
          thumbs.append(button);
        });
        card.append(thumbs);
      }

      const links = el("div", { class: "project-card__links" });
      (project.links ?? []).forEach((link) => {
        links.append(
          el("a", { class: "btn btn--ghost btn--sm", href: link.href, target: link.external ? "_blank" : undefined, rel: link.external ? "noopener" : undefined }, [
            document.createTextNode(link.label),
            link.external ? icon("external") : null,
          ])
        );
      });
      if (links.childElementCount) card.append(links);
      grid.append(card);
      revealObserver ? revealObserver.observe(card) : card.classList.add("is-visible");
    });
  }

  if (options) {
    clear(options);
    (config.projects?.collaboration?.options ?? []).forEach((option, index) => {
      options.append(
        el("li", { class: "option" }, [
          el("span", { class: "option__num", text: String(index + 1).padStart(2, "0") }),
          el("span", { class: "option__title", text: option.title }),
          el("span", { class: "option__text", text: option.description }),
        ])
      );
    });
  }

  const cta = qs("#collab .collab__cta a");
  if (cta && config.projects?.collaboration) {
    cta.setAttribute("href", config.projects.collaboration.ctaHref ?? "#kontakt");
    cta.firstChild.textContent = `${config.projects.collaboration.ctaLabel ?? "Kontakt"}\n                  `;
  }
}
