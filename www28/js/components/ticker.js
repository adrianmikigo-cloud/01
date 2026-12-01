/**
 * Pasek tytułów (marquee) pod hero — tytuły utworów w pętli (CSS animation, linear).
 * Dekoracyjny: aria-hidden. Zatrzymany przy prefers-reduced-motion (reguła w base.css).
 */

import { qs, clear, el } from "../utils/dom.js";
import { splitTitle } from "../utils/format.js";

export function initTicker(data) {
  const groupA = qs("#tickerGroupA");
  const groupB = qs("#tickerGroupB");
  if (!groupA || !groupB) return;

  const titles = (data?.videos ?? [])
    .filter((v) => v.kind === "video")
    .slice()
    .reverse() // od najstarszego do najnowszego — jak oś czasu
    .map((v) => splitTitle(v.title).title || v.title);

  if (!titles.length) return;

  const build = (group) => {
    clear(group);
    titles.forEach((title) => group.append(el("span", { class: "ticker__item", text: title })));
  };
  build(groupA);
  build(groupB);
}
