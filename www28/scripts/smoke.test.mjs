#!/usr/bin/env node
/**
 * smoke.test.mjs — test dymny interfejsu w jsdom (bez przeglądarki).
 * Ładuje index.html, uruchamia prawdziwe moduły aplikacji (ten sam kod co na stronie)
 * i sprawdza: render sekcji, sortowanie, ładowanie więcej, odtwarzacz, menu mobilne,
 * scrollspy, formularz (walidacja + tryb demo) oraz brak błędów w konsoli.
 *
 * Uwaga: jsdom nie wykonuje <script type="module">, więc app.js importujemy w Node
 * po podpięciu globali DOM — to ten sam punkt wejścia, który uruchamia strona.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

let failures = 0;
let passes = 0;
const check = (label, cond, extra = "") => {
  if (cond) {
    passes += 1;
    console.log(`  ✔ ${label}${extra ? ` (${extra})` : ""}`);
  } else {
    failures += 1;
    console.log(`  ✘ ${label}${extra ? ` — ${extra}` : ""}`);
  }
};

const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const dom = new JSDOM(html, { url: "http://localhost:8080/www28/", pretendToBeVisual: true, runScripts: "outside-only" });
const { window } = dom;

/* --- Stub środowiska przeglądarki --- */
window.matchMedia = (query) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
  dispatchEvent() {
    return false;
  },
});
class IO {
  constructor(cb) {
    this.cb = cb;
  }
  observe(target) {
    setTimeout(() => this.cb([{ isIntersecting: true, target, intersectionRatio: 1 }], this), 0);
  }
  unobserve() {}
  disconnect() {}
}
window.IntersectionObserver = IO;
window.scrollTo = () => {};
Object.defineProperty(window, "scrollY", { value: 0, writable: true, configurable: true });

const consoleErrors = [];
const origError = console.error;
const origWarn = console.warn;
console.error = (...args) => {
  consoleErrors.push(args.map(String).join(" "));
};
console.warn = () => {};

for (const key of ["window", "document", "navigator", "HTMLElement", "Element", "Node", "IntersectionObserver", "matchMedia", "getComputedStyle", "location", "Event", "CustomEvent", "KeyboardEvent", "MouseEvent", "DOMParser", "HTMLIFrameElement", "HTMLInputElement"]) {
  const value = key === "window" ? window : window[key];
  if (value !== undefined) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
}
globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 16);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
globalThis.window = window;

const click = (node) => node.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));

async function main() {
  console.log("PRECIZION2026 — test dymny (jsdom)");
  const doc = window.document;

  await import("../js/app.js");
  await new Promise((r) => setTimeout(r, 50));

  console.log("\n[Render sekcji]");
  check("hero: karta najnowszej premiery", !!doc.querySelector("#heroLatest .latest-card"));
  check("hero: odznaki social", doc.querySelectorAll("#heroSocial a").length >= 1, `${doc.querySelectorAll("#heroSocial a").length}`);
  check("pasek tytułów wypełniony", doc.querySelectorAll("#tickerTrack .ticker__item").length >= 20, `${doc.querySelectorAll("#tickerTrack .ticker__item").length}`);
  check("statystyki: 4 kafle", doc.querySelectorAll("#statsGrid .stat").length === 4, `${doc.querySelectorAll("#statsGrid .stat").length}`);
  check("filmy: 9 kart początkowo", doc.querySelectorAll("#videoGrid .video-card").length === 9, `${doc.querySelectorAll("#videoGrid .video-card").length}`);
  check("filmy: karuzela wybranych (6)", doc.querySelectorAll("#featuredScroller .video-card").length === 6, `${doc.querySelectorAll("#featuredScroller .video-card").length}`);
  check("filmy: przycisk „Załaduj więcej” widoczny", !doc.querySelector("#videoMore").hidden);
  check("filmy: źródło danych opisane", /stan na/.test(doc.querySelector("#videoSource").textContent), doc.querySelector("#videoSource").textContent.trim());
  check("shorts: 1 karta + CTA", doc.querySelectorAll("#shortsScroller .short-card").length === 2, `${doc.querySelectorAll("#shortsScroller .short-card").length}`);
  check("galeria: 8 kafli + baner", doc.querySelectorAll("#galleryGrid .tile").length === 9, `${doc.querySelectorAll("#galleryGrid .tile").length}`);
  check("projekty: 4 karty", doc.querySelectorAll("#projectGrid .card").length === 4, `${doc.querySelectorAll("#projectGrid .card").length}`);
  check("projekty: 4 opcje współpracy", doc.querySelectorAll("#collabOptions .option").length === 4);
  check("social: 3 zweryfikowane karty", doc.querySelectorAll("#socialGrid .card").length === 3, `${doc.querySelectorAll("#socialGrid .card").length}`);
  check("nawigacja desktop: 7 pozycji", doc.querySelectorAll("#navList li").length === 7);
  check("nawigacja mobilna: 7 pozycji", doc.querySelectorAll("#mobileNavList li").length === 7);
  check("stopka: nawigacja 7 + YouTube 5", doc.querySelectorAll("#footerNav li").length === 7 && doc.querySelectorAll("#footerYoutube li").length === 5);
  check("stopka: rok bieżący", doc.querySelector("#footerYear").textContent === String(new Date().getFullYear()));
  check("brak styli inline w dynamicznym HTML", ![...doc.querySelectorAll("[style]")].some((n) => !n.getAttribute("style").startsWith("--")));

  console.log("\n[Filmy: sortowanie i ładowanie]");
  click(doc.querySelector('#videoSort button[data-sort="popular"]'));
  const firstTitle = doc.querySelector("#videoGrid .video-card__title").textContent;
  check("sortowanie „najpopularniejsze” — pierwszy: Grawitacja", /GRAwitacja/i.test(firstTitle), firstTitle.trim());
  check("aria-pressed przełączone", doc.querySelector('#videoSort button[data-sort="popular"]').getAttribute("aria-pressed") === "true");
  click(doc.querySelector('#videoSort button[data-sort="latest"]'));
  const latestTitle = doc.querySelector("#videoGrid .video-card__title").textContent;
  check("sortowanie „najnowsze” — pierwszy: Outro", /Outro/i.test(latestTitle), latestTitle.trim());
  click(doc.querySelector("#videoMore"));
  check("„Załaduj więcej” → 15 kart", doc.querySelectorAll("#videoGrid .video-card").length === 15, `${doc.querySelectorAll("#videoGrid .video-card").length}`);
  click(doc.querySelector("#videoMore"));
  click(doc.querySelector("#videoMore"));
  click(doc.querySelector("#videoMore"));
  check("wszystkie 29 utworów po kolejnych kliknięciach", doc.querySelectorAll("#videoGrid .video-card").length === 29, `${doc.querySelectorAll("#videoGrid .video-card").length}`);
  check("przycisk „Załaduj więcej” ukryty na końcu", doc.querySelector("#videoMore").hidden);
  check("licznik „Wyświetlono 29 z 29”", /29 z 29/.test(doc.querySelector("#videoCount").textContent));

  console.log("\n[Odtwarzacz]");
  const cardLink = doc.querySelector("#videoGrid .video-card__media");
  const videoId = cardLink.dataset.videoId;
  click(cardLink);
  const player = doc.querySelector("#player");
  check("modal otwarty", !player.hidden);
  const iframe = doc.querySelector("#playerFrame iframe");
  check("iframe youtube-nocookie z ID filmu", !!iframe && iframe.getAttribute("src").includes(`youtube-nocookie.com/embed/${videoId}`), iframe?.getAttribute("src"));
  check("tytuł w nagłówku modala", doc.querySelector("#playerTitle").textContent.length > 3);
  check("link „Otwórz na YouTube” wskazuje film", doc.querySelector("#playerLink").getAttribute("href").includes(videoId));
  check("html.is-locked (blokada scrolla)", doc.documentElement.classList.contains("is-locked"));
  doc.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  check("ESC zamyka modal", player.hidden);
  check("iframe usunięty po zamknięciu (stop)", !doc.querySelector("#playerFrame iframe"));
  check("blokada scrolla zdjęta", !doc.documentElement.classList.contains("is-locked"));

  const shortLink = doc.querySelector("#shortsScroller .short-card[data-video-id]");
  click(shortLink);
  check("Short otwiera się w trybie pionowym", !player.hidden && player.classList.contains("player--short"));
  click(doc.querySelector("#player .icon-btn[data-player-close]"));
  check("przycisk ✕ zamyka modal", player.hidden);

  console.log("\n[Nagłówek i menu mobilne]");
  const toggle = doc.querySelector("#menuToggle");
  const mobileMenu = doc.querySelector("#mobileMenu");
  click(toggle);
  check("menu mobilne otwarte", toggle.getAttribute("aria-expanded") === "true" && mobileMenu.classList.contains("is-open"));
  check("aria-hidden=false po otwarciu", mobileMenu.getAttribute("aria-hidden") === "false");
  click(doc.querySelector("#mobileNavList a[href='#filmy']"));
  check("klik w link zamyka menu", toggle.getAttribute("aria-expanded") === "false" && !mobileMenu.classList.contains("is-open"));
  click(toggle);
  doc.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  check("ESC zamyka menu", toggle.getAttribute("aria-expanded") === "false");

  Object.defineProperty(window, "scrollY", { value: 400, configurable: true });
  window.dispatchEvent(new window.Event("scroll"));
  await new Promise((r) => setTimeout(r, 40));
  check("header zmienia stan po przewinięciu", doc.querySelector("#siteHeader").dataset.state === "scrolled");
  check("przycisk „do góry” ukryty poniżej progu", !doc.querySelector("#toTop").classList.contains("is-visible"));
  Object.defineProperty(window, "scrollY", { value: 900, configurable: true });
  window.dispatchEvent(new window.Event("scroll"));
  await new Promise((r) => setTimeout(r, 40));
  check("przycisk „do góry” widoczny po progu", doc.querySelector("#toTop").classList.contains("is-visible"));

  console.log("\n[Kontakt]");
  const form = doc.querySelector("#contactForm");
  check("informacja o braku backendu", /trybie demo/.test(doc.querySelector("#contactNotice").textContent));
  form.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
  await new Promise((r) => setTimeout(r, 10));
  check("pusty formularz → błąd przy imieniu", doc.querySelector("#cfName").getAttribute("aria-invalid") === "true");
  check("pusty formularz → błąd przy e-mailu", doc.querySelector("#cfEmailError").textContent.length > 5);
  check("pusty formularz → błąd zgody", doc.querySelector("#cfConsentError").textContent.length > 5);
    check("tematy w select", doc.querySelectorAll("#cfTopic option").length === 5, `${doc.querySelectorAll("#cfTopic option").length}`);

  doc.querySelector("#cfName").value = "Jan";
  doc.querySelector("#cfEmail").value = "jan@example.com";
  doc.querySelector("#cfTopic").value = "Współpraca / feat";
  doc.querySelector("#cfMessage").value = "Cześć, chciałbym nagrać wspólny utwór.";
  doc.querySelector("#cfConsent").checked = true;
  form.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
  await new Promise((r) => setTimeout(r, 10));
  check("poprawny formularz → tryb demo (bez wysyłki)", doc.querySelector("#contactNotice").dataset.type === "demo");
  check("przycisk „Skopiuj treść” dostępny", !!doc.querySelector("#contactNotice [data-copy]"));
  check("brak błędów pól po walidacji", !doc.querySelector('#contactForm [aria-invalid="true"]'));

  console.log("\n[Konsola]");
  check("brak błędów console.error", consoleErrors.length === 0, consoleErrors.join(" | ").slice(0, 300));

  console.log(`\n${failures ? `✘ ${failures} niepowodzeń, ` : ""}✔ ${passes} sprawdzeń OK`);
  console.error = origError;
  console.warn = origWarn;
  process.exitCode = failures ? 1 : 0;
}

main().catch((error) => {
  console.error("Test się wysypał:", error);
  process.exitCode = 1;
});
