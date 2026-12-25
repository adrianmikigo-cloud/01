/* Test runtime obu galerii (jsdom): laduje strony z lokalnego serwera i symuluje
   strzalki klawiatury, szukanie, filtry grup, klik karty, fullscreen fallback i deep-link #id.
   Uruchomienie: 1) python3 -m http.server 8000 --bind 0.0.0.0 --directory galerie-multimedia
                 2) npm i jsdom@26.1.0  3) node galerie-multimedia/tests/smoke.cjs
   Oczekiwany wynik: 29 PASS, 0 FAIL. Media z github.io sa blokowane (sandbox) - testuje logike UI. */
const { JSDOM, ResourceLoader, VirtualConsole } = require("jsdom");
let pass = 0, fail = 0;
function assert(name, cond, extra) {
  if (cond) { pass++; console.log("  PASS", name); }
  else { fail++; console.log("  FAIL", name, extra !== undefined ? "-> " + extra : ""); }
}
class LocalOnly extends ResourceLoader {
  fetch(url, opts) {
    if (url.includes("127.0.0.1")) return super.fetch(url, opts);
    return Promise.resolve(Buffer.from("")); // media z github.io: w sandboxie niedostepne, nieistotne dla logiki
  }
}
async function loadGal(pathWithHash) {
  const vc = new VirtualConsole();
  vc.on("jsdomError", () => {}); // szum zwiazany z mediami/not-implemented
  const base = "http://127.0.0.1:8000" + pathWithHash.split("#")[0];
  const html = await (await fetch(base)).text();
  const dom = new JSDOM(html, {
    url: "http://127.0.0.1:8000" + pathWithHash,
    resources: new LocalOnly(), runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(window) {
      window.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      window.HTMLElement.prototype.scrollIntoView = function () {};
      window.Element.prototype.animate = function () { return { cancel() {}, finished: Promise.resolve() }; };
      window.Element.prototype.getAnimations = function () { return []; };
      window.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
      window.HTMLMediaElement.prototype.pause = function () {};
      window.HTMLMediaElement.prototype.load = function () {};
    }
  });
  await new Promise(r => setTimeout(r, 350));
  return dom;
}
const key = (dom, k) => dom.window.document.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
const wait = (ms) => new Promise(r => setTimeout(r, ms));

(async () => {
  console.log("== WUEBBE ==");
  let dom = await loadGal("/wuebbe-animacje/");
  let d = dom.window.document;
  assert("tytul poczatkowy = Złota godzina", d.title.includes("Złota godzina"), d.title);
  assert("counter 1/62", d.getElementById("counter").textContent === "1 / 62", d.getElementById("counter").textContent);
  assert("chips = 8 (Wszystkie+7 grup)", d.getElementById("chips").children.length === 8, d.getElementById("chips").children.length);
  assert("siatka = 62 karty", d.getElementById("grid").children.length === 62, d.getElementById("grid").children.length);
  assert("filmstrip = 62 miniatury", d.getElementById("filmstrip").children.length === 62);
  key(dom, "ArrowRight");
  assert("ArrowRight -> 94 Deszcz/62", d.getElementById("itemTitle").textContent === "Deszcz" && d.getElementById("counter").textContent === "2 / 62", d.getElementById("itemTitle").textContent);
  assert("aria-live oglasza Deszcz", d.getElementById("liveRegion").textContent.includes("Deszcz"), d.getElementById("liveRegion").textContent);
  key(dom, "ArrowLeft");
  assert("ArrowLeft -> wraca 1/62", d.getElementById("counter").textContent === "1 / 62");
  key(dom, "End");
  assert("End -> 62/62 Tęcza 2", d.getElementById("counter").textContent === "62 / 62" && d.getElementById("itemTitle").textContent === "Tęcza 2", d.getElementById("itemTitle").textContent);
  key(dom, "Home");
  assert("Home -> 1/62", d.getElementById("counter").textContent === "1 / 62");
  d.getElementById("nextBtn").click();
  assert("klik strzalki next -> 2/62", d.getElementById("counter").textContent === "2 / 62", d.getElementById("counter").textContent);
  const search = d.getElementById("searchInput");
  search.value = "kompas"; search.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  await wait(300);
  assert("szukaj 'kompas' -> 1 karta + 1/1", d.getElementById("grid").children.length === 1 && d.getElementById("counter").textContent === "1 / 1", d.getElementById("grid").children.length + " / " + d.getElementById("counter").textContent);
  search.value = ""; search.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  await wait(300);
  assert("wyczyszczenie szukania -> 62 karty", d.getElementById("grid").children.length === 62, d.getElementById("grid").children.length);
  const chips = d.getElementById("chips").children;
  chips[1].click(); // pierwsza grupa po "Wszystkie": 93-102, zgodnie z kolejnością items
  assert("chip grupy 93-102 -> 10 kart", d.getElementById("grid").children.length === 10, d.getElementById("grid").children.length);
  assert("chip aria-pressed=true", chips[1].getAttribute("aria-pressed") === "true");
  assert("fokus wraca na klikniety chip", d.activeElement === d.getElementById("chips").children[1], d.activeElement && d.activeElement.className);
  d.getElementById("chips").children[0].click();
  assert("chip Wszystkie -> 62", d.getElementById("grid").children.length === 62);
  assert("pobieranie MP4 = biezacy material (Kompas=96, zachowany po filtrach)", d.getElementById("dlBtn").href.includes("wuebbe_rolka-96-kompas_v1.mp4"), d.getElementById("dlBtn").href);
  d.getElementById("fsBtn").click();
  assert("fullscreen fallback pseudo-fs wlaczony", d.getElementById("slider").classList.contains("pseudo-fs"));
  key(dom, "Escape");
  assert("Escape wylacza pseudo-fs", !d.getElementById("slider").classList.contains("pseudo-fs"));
  dom.window.close();

  console.log("== WUEBBE deep-link #100 ==");
  dom = await loadGal("/wuebbe-animacje/#100");
  d = dom.window.document;
  assert("hash #100 startuje na Iskry 8/62", d.getElementById("itemTitle").textContent === "Iskry" && d.getElementById("counter").textContent === "8 / 62", d.getElementById("itemTitle").textContent + " " + d.getElementById("counter").textContent);
  dom.window.close();

  console.log("== TLA ==");
  dom = await loadGal("/tla-i-tekstury/");
  d = dom.window.document;
  assert("counter 1/96 Drift", d.getElementById("counter").textContent === "1 / 96" && d.getElementById("itemTitle").textContent === "Drift", d.getElementById("counter").textContent);
  assert("siatka = 96 kart", d.getElementById("grid").children.length === 96, d.getElementById("grid").children.length);
  assert("chips = 4", d.getElementById("chips").children.length === 4);
  key(dom, "ArrowRight");
  assert("ArrowRight -> Eskadra 2/96", d.getElementById("itemTitle").textContent === "Eskadra");
  d.getElementById("chips").children[2].click(); // Pionowe
  assert("chip Pionowe -> 36 kart", d.getElementById("grid").children.length === 36, d.getElementById("grid").children.length);
  d.getElementById("grid").children[0].click();
  assert("klik karty -> Suchy asfalt, obraz JPG pokazany", d.getElementById("itemTitle").textContent === "Suchy asfalt" && d.getElementById("stageImg").hidden === false && d.getElementById("stageVideo").hidden === true, d.getElementById("itemTitle").textContent);
  d.getElementById("chips").children[0].click(); // Wszystkie
  const s2 = d.getElementById("searchInput");
  s2.value = "zzzznieistnieje"; s2.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  await wait(300);
  assert("puste wyszukiwanie -> empty state + 0/0", d.getElementById("grid").children.length === 0 && d.getElementById("counter").textContent === "0 / 0" && d.getElementById("emptyState").hidden === false, d.getElementById("counter").textContent);
  s2.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await wait(150);
  assert("Escape w polu czysci wyszukiwanie -> 96", d.getElementById("grid").children.length === 96, d.getElementById("grid").children.length);
  dom.window.close();

  console.log(`\nWYNIK: ${pass} PASS, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error("SMOKE CRASH:", e); process.exit(2); });
