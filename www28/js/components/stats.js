/**
 * Statystyki kanału z animowanymi licznikami (IntersectionObserver + rAF, ease-out).
 * Liczby pochodzą wyłącznie z danych YouTube (snapshot lub API).
 */

import { el, qs, qsa, clear, icon, prefersReducedMotion } from "../utils/dom.js";
import { formatNumber, formatViews, splitTitle } from "../utils/format.js";
import { formatDatePl } from "../utils/config.js";

export function initStats(config, data) {
  const grid = qs("#statsGrid");
  const note = qs("#statsNote");
  if (!grid || !data) return;

  const videos = data.videos.filter((v) => v.kind === "video");
  const top = [...videos].sort((a, b) => (b.views ?? 0) - (a.views ?? 0))[0];
  const since = data.channel?.joinedAt ? formatDatePl(String(data.channel.joinedAt).slice(0, 10)) : null;

  const items = [
    { label: "Utwory", value: videos.length, suffix: "" },
    { label: "Wyświetlenia", value: data.stats.views ?? 0, suffix: "" },
    data.stats.hiddenSubscriberCount
      ? { label: "Od", value: null, text: since ?? "2026" }
      : { label: "Subskrybenci", value: data.stats.subscribers ?? 0, suffix: "" },
  ];

  clear(grid);
  items.forEach((item, index) => {
    const dd = el("dd", { class: "stat__value num" });
    if (item.value === null) {
      dd.textContent = item.text;
    } else {
      dd.append(el("span", { "data-count": String(item.value), text: formatNumber(item.value) }));
      if (item.suffix) dd.append(el("small", { text: item.suffix }));
    }
    grid.append(
      el("div", { class: "stat reveal", style: { "--delay": `${index * 80}ms` } }, [
        el("dt", { class: "stat__label", text: item.label }),
        dd,
      ])
    );
  });

  if (top) {
    const { artist, title } = splitTitle(top.title);
    grid.append(
      el("div", { class: "stat stat--feature reveal", style: { "--delay": "240ms" } }, [
        el("dt", { class: "stat__label" }, ["Najczęściej odtwarzany"]),
        el("dd", { class: "stat__value" }, [
          el("a", { class: "text-link", href: top.url, target: "_blank", rel: "noopener" }, [document.createTextNode(title), icon("external", { class: "icon--arrow" })]),
        ]),
        el("p", { class: "stat__sub" }, [
          document.createTextNode(
            `${artist ? `${artist} · ` : ""}${formatViews(top.views) ?? "—"} wyświetleń${since ? ` · od ${since}` : ""}`
          ),
        ]),
      ])
    );
  }

  if (note) {
    note.textContent =
      data.source === "api"
        ? "Dane na żywo z YouTube Data API v3."
        : `Dane z publicznego profilu YouTube — stan na ${formatDatePl(data.snapshotDate)}.`;
  }

  /* Animowane liczniki */
  const counters = qsa("[data-count]", grid);
  if (!counters.length) return;

  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    counters.forEach((c) => (c.textContent = formatNumber(Number(c.dataset.count))));
    return;
  }

  const io = new IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        obs.unobserve(entry.target);
        animateCount(entry.target);
      }
    },
    { threshold: 0.4 }
  );
  counters.forEach((c) => io.observe(c));
}

function animateCount(node) {
  const target = Number(node.dataset.count) || 0;
  const duration = 1400;
  // Punkt startu = znacznik pierwszej klatki (ta sama baza czasu co `now` w rAF),
  // a `t` jest ograniczone do [0, 1] — licznik nigdy nie przekracza wartości docelowej,
  // niezależnie od różnic między performance.now() a znacznikami rAF.
  let start = null;
  const tick = (now) => {
    if (start === null) start = now;
    const t = Math.max(0, Math.min(1, (now - start) / duration));
    const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
    node.textContent = formatNumber(Math.min(target, Math.round(target * eased)));
    if (t < 1) requestAnimationFrame(tick);
    else node.textContent = formatNumber(target);
  };
  requestAnimationFrame(tick);
}
