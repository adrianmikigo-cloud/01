/**
 * PRECIZION2026 — punkt wejścia aplikacji.
 * Kolejność: kolory marki → nagłówek → dane YouTube (API lub migawka) → sekcje → reveal.
 */

import siteConfig from "./data/siteConfig.js";
import { applyBrandColors, sectionsEnabled } from "./utils/config.js";
import { qs, qsa } from "./utils/dom.js";
import { showToast } from "./utils/toast.js";
import { isLiveMode, loadChannelData } from "./services/youtube.js";

import { initHeader } from "./components/header.js";
import { createPlayer } from "./components/player.js";
import { initFooter } from "./components/footer.js";
import { initSocial } from "./components/socialMedia.js";
import { initContact } from "./components/contact.js";
import { initTicker } from "./components/ticker.js";
import { initReveal } from "./components/reveal.js";
import { initHero } from "./components/hero.js";
import { initStats } from "./components/stats.js";
import { initVideoGallery } from "./components/videoGallery.js";
import { initShortsGallery } from "./components/shortsGallery.js";
import { initGallery } from "./components/gallery.js";
import { initProjects } from "./components/projects.js";

const SECTION_IDS = {
  stats: "#stats",
  about: "#o-mnie",
  videos: "#filmy",
  shorts: "#shorts",
  gallery: "#galeria",
  projects: "#projekty",
  social: "#social",
  contact: "#kontakt",
};

function applySectionVisibility() {
  const enabled = sectionsEnabled(siteConfig);
  for (const [key, selector] of Object.entries(SECTION_IDS)) {
    if (enabled[key] === false) qs(selector)?.setAttribute("hidden", "");
  }
}

function showSkeletons(count = 6) {
  const grid = qs("#videoGrid");
  if (!grid) return;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i += 1) {
    const s = document.createElement("div");
    s.className = "skeleton";
    s.style.aspectRatio = "16 / 11";
    s.setAttribute("aria-hidden", "true");
    frag.append(s);
  }
  grid.append(frag);
}

async function main() {
  applyBrandColors(siteConfig);
  applySectionVisibility();

  const player = createPlayer();
  const header = initHeader(siteConfig);
  initFooter(siteConfig);
  initContact(siteConfig, { onToast: showToast });
  const revealObserver = initReveal();

  if (isLiveMode()) showSkeletons();

  const data = await loadChannelData();

  initHero(siteConfig, data, player);
  initTicker(data);
  if (sectionsEnabled(siteConfig).stats) initStats(siteConfig, data);
  if (sectionsEnabled(siteConfig).videos) initVideoGallery(siteConfig, data, player, revealObserver);
  if (sectionsEnabled(siteConfig).shorts) initShortsGallery(siteConfig, data, player, revealObserver);
  if (sectionsEnabled(siteConfig).gallery) initGallery(siteConfig, data, player, revealObserver);
  if (sectionsEnabled(siteConfig).projects) initProjects(siteConfig, data, player, revealObserver);
  if (sectionsEnabled(siteConfig).social) initSocial(siteConfig, revealObserver);

  // Elementy dodane dynamicznie bez własnego observera (np. kafle statystyk)
  if (revealObserver) {
    qsa(".reveal:not(.is-visible), .reveal-scale:not(.is-visible)").forEach((n) => revealObserver.observe(n));
  }

  document.documentElement.dataset.appReady = "true";
  return { header, player, data };
}

main().catch((error) => {
  console.error("[PRECIZION] Błąd inicjalizacji:", error);
  // Awaryjnie: pokaż wszystko, co było ukryte animacją
  qsa(".reveal, .reveal-scale").forEach((n) => n.classList.add("is-visible"));
});
