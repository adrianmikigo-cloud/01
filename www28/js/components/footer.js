/**
 * Stopka — rok, nawigacja sekcji (z konfiguracji).
 */

import { el, qs, clear } from "../utils/dom.js";
import { sectionsEnabled } from "../utils/config.js";

export function initFooter(config) {
  const year = qs("#footerYear");
  if (year) year.textContent = String(new Date().getFullYear());

  const nav = qs("#footerNav");
  if (nav) {
    clear(nav);
    const enabled = sectionsEnabled(config);
    config.nav
      .filter((item) => enabled[item.id] !== false)
      .forEach((item) => nav.append(el("li", {}, [el("a", { href: `#${item.id}`, text: item.label })])));
  }

  const brandNote = qs(".footer__brand p");
  if (brandNote && config.footer?.note) brandNote.textContent = config.footer.note;
}
