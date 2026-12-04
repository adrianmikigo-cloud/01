/* LokiStudio — lekki dashboard bez zewnętrznych zależności, routing hash i komponenty. */
"use strict";

const REPO = "https://github.com/adrianmikigo-cloud/01";
const BRANCH = "main";
const STUDIO_ROOT = "LokiStudio";

const encodePath = (path) =>
  path
    .split("/")
    .filter(Boolean)
    .map(encodeURIComponent)
    .join("/");

const studioTree = (path = "") =>
  `${REPO}/tree/${encodeURIComponent(BRANCH)}/${encodePath(path ? `${STUDIO_ROOT}/${path}` : STUDIO_ROOT)}`;

const studioBlob = (path) =>
  `${REPO}/blob/${encodeURIComponent(BRANCH)}/${encodePath(`${STUDIO_ROOT}/${path}`)}`;

const rootTree = (path) =>
  `${REPO}/tree/${encodeURIComponent(BRANCH)}/${encodePath(path)}`;

const STATUS_LABELS = {
  "In Progress": "W trakcie",
  Completed: "Ukończony",
  Planned: "Planowany",
  Experiment: "Eksperyment",
};

const sections = [
  [
    "dashboard",
    "Dashboard",
    "◫",
    "Przegląd studia",
    "Jedna przestrzeń robocza dla stron WWW, animacji, wideo, AI, gier i oprogramowania.",
  ],
  [
    "websites",
    "Strony WWW",
    "⌘",
    "Projekty webowe",
    "Strony internetowe, landing page i aplikacje tworzone dla przeglądarki.",
  ],
  [
    "animation",
    "Studio Animacji",
    "◇",
    "Wpraw pomysły w ruch",
    "Anime, animacja postaci 2D/3D i motion design.",
  ],
  [
    "video",
    "Produkcja Wideo",
    "▻",
    "Historie w ruchu",
    "Od pierwszego cięcia do finalnego eksportu.",
  ],
  [
    "ai",
    "AI Lab",
    "✧",
    "Nowe możliwości AI",
    "Workflow generowania obrazów, wideo i dźwięku.",
  ],
  [
    "games",
    "Studio Gier",
    "⊞",
    "Twórz interaktywne światy",
    "Gry przeglądarkowe i prototypy rozgrywki.",
  ],
  [
    "design",
    "Grafika",
    "◈",
    "Nadaj pomysłom styl",
    "Identyfikacja wizualna, branding, plakaty i miniatury.",
  ],
  [
    "software",
    "Software Lab",
    "⌥",
    "Narzędzia i audio",
    "Własne oprogramowanie, skrypty oraz produkcja dźwięku.",
  ],
  [
    "assets",
    "Biblioteka Assetów",
    "▧",
    "Twój zestaw narzędzi",
    "Wspólne zasoby studia i 23 zainstalowane Agent Skills z repozytorium 01.",
  ],
  [
    "portfolio",
    "Portfolio",
    "▥",
    "Prace warte pokazania",
    "Zatwierdzone realizacje, projekty klienckie i eksperymenty.",
  ],
  [
    "docs",
    "Dokumentacja",
    "▤",
    "Podręcznik studia",
    "Wszystkie 15 katalogów, 8 szablonów startowych i zasady pracy.",
  ],
];

const templates = [
  "website",
  "web-app",
  "anime",
  "video-production",
  "ai-generation",
  "browser-game",
  "graphic-design",
  "desktop-software",
];

const destinations = [
  "01-WEBSITES",
  "02-WEB-APPS",
  "03-ANIMATION",
  "04-VIDEO-PRODUCTION",
  "05-AI-GENERATION",
  "06-GAMES",
  "07-GRAPHIC-DESIGN",
  "09-TOOLS-AND-SOFTWARE",
];

const $ = (s) => document.querySelector(s);

const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

function safeUrl(value) {
  if (!value) return "";
  try {
    const u = new URL(value, location.href);
    return ["http:", "https:"].includes(u.protocol) ? u.href : "";
  } catch {
    return "";
  }
}

function external(url, label) {
  const safe = safeUrl(url);
  return safe
    ? `<a class="text-link" href="${esc(safe)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`
    : "";
}

function pluralProjects(n) {
  if (n === 1) return "1 projekt";
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) {
    return `${n} projekty`;
  }
  return `${n} projektów`;
}

function categoryLabel(name) {
  const found = CATEGORIES.find((c) => c.name === name);
  return found ? found.label : name;
}

function projectCard(p) {
  const preview = safeUrl(p.preview);
  const statusText = STATUS_LABELS[p.status] || p.status;
  return `<article class="project-card"><div class="project-preview">${
    preview
      ? `<img src="${esc(preview)}" alt="Podgląd projektu ${esc(p.name)}" loading="lazy">`
      : '<span class="preview-word">LOKI<br>STUDIO®</span>'
  }</div><div class="project-body"><div class="project-title"><h3>${esc(
    p.name,
  )}</h3><span class="status">${esc(statusText)}</span></div><p>${esc(
    p.description,
  )}</p><div class="tags"><span class="tag">${esc(
    categoryLabel(p.category),
  )}</span>${p.tech
    .map((t) => `<span class="tag">${esc(t)}</span>`)
    .join("")}</div><div class="folder">↳ ${esc(
    p.folder,
  )}</div><div class="project-links">${external(
    p.githubUrl,
    "Repozytorium",
  )}${external(p.liveUrl, "Wersja live")}${
    !p.liveUrl ? '<span class="small">Jeszcze nieopublikowany</span>' : ""
  }</div></div></article>`;
}

function areaCard(c) {
  const s = sections.find((item) => item[0] === c.section);
  const count = PROJECTS.filter((p) => p.category === c.name).length;
  return `<a class="area-card" href="#${c.section}"><span class="area-arrow">↗</span><span class="area-icon">${s[2]}</span><h3>${esc(
    c.label,
  )}</h3><p>${esc(c.desc)}</p><div class="area-meta"><span>${String(
    count,
  ).padStart(2, "0")} · ${esc(c.folder)}</span><span>Otwórz →</span></div></a>`;
}

function heading(title, link = "", label = "Zobacz wszystkie →") {
  return `<div class="section-heading"><h2>${title}</h2>${
    link ? `<a href="${link}">${label}</a>` : ""
  }</div>`;
}

function dashboard() {
  return `<section class="hero" aria-label="Witamy w LokiStudio"><div class="hero-copy"><span class="pill"><span class="online"></span> TUTAJ ZACZYNA SIĘ KOLEJNY POMYSŁ</span><h2>Jedno studio.<br><em>Nieograniczone możliwości.</em></h2><p>Od pierwszej koncepcji po finalny eksport.<br>Pełna struktura 15 folderów gotowa do produkcji.</p><a class="text-link" href="#docs">Przeglądaj wszystkie 15 folderów <span>↗</span></a></div><div class="hero-art" aria-hidden="true"><div class="orbit"></div><div class="orbit"></div><div class="orbit"></div><span class="art-letter">L</span><span class="star">✧</span></div></section><section class="stats" aria-label="Statystyki przestrzeni roboczej">${[
    [CATEGORIES.length, "Katalogi studia", "Obszary 01–15", "▤"],
    [
      PROJECTS.filter((p) => p.status === "In Progress").length,
      "W produkcji",
      "Aktywne projekty",
      "↗",
    ],
    [SKILLS.length, "Agent Skills", "Dostępne w repo 01", "✧"],
    [templates.length, "Szablony projektów", "Gotowe startery", "▧"],
  ]
    .map(
      ([n, l, d, i]) =>
        `<div class="stat"><div class="stat-top"><span>${l}</span><span>${i}</span></div><strong>${String(
          n,
        ).padStart(2, "0")}</strong><small>${d}</small></div>`,
    )
    .join("")}</section>${heading(
    "Obszary twórcze <span>Struktura jak w NATAN STUDIO</span>",
    "#docs",
    "Wszystkie 15 katalogów ↗",
  )}<section class="area-grid" aria-label="Obszary produkcyjne">${CATEGORIES.filter(
    (c) => ["01", "03", "04", "05", "06", "07"].includes(c.num),
  )
    .map(areaCard)
    .join("")}</section><div class="lower-grid"><section>${heading(
    "W trakcie realizacji",
    "#websites",
  )}${PROJECTS.map(projectCard).join("")}</section><section>${heading(
    "Notatki robocze",
  )}<div class="info-panel">${[
    [
      "Fundament studia",
      "15 numerowanych obszarów produkcyjnych (01–15), każdy z własnym README.md.",
    ],
    [
      "Start z szablonem",
      "8 gotowych starterów w 10-TEMPLATES/ (assets, source, exports, documentation, prompts).",
    ],
    [
      "Zestaw Agent Skills",
      "23 skille zainstalowane w .agents/skills/ w katalogu głównym repozytorium 01.",
    ],
    [
      "Czysta karta",
      "Zero fikcyjnych projektów — dodawaj realne realizacje w assets/js/projects.js.",
    ],
  ]
    .map(
      ([t, d]) =>
        `<div class="activity-row"><span class="activity-dot"></span><div><strong>${t}</strong><small>${d}</small></div></div>`,
    )
    .join(
      "",
    )}<a class="text-link" href="#docs">Przejdź do dokumentacji i folderów ↗</a></div></section></div>`;
}

function filters(categories) {
  return `<div class="filters"><input type="search" id="project-search" placeholder="Szukaj projektów…" aria-label="Szukaj projektów"><select id="category-filter" aria-label="Filtruj kategorię"><option value="">Wszystkie kategorie</option>${categories
    .map((c) => `<option value="${esc(c.name)}">${esc(c.label)}</option>`)
    .join("")}</select><select id="status-filter" aria-label="Filtruj status"><option value="">Wszystkie statusy</option>${Object.entries(
    STATUS_LABELS,
  )
    .map(([val, lbl]) => `<option value="${esc(val)}">${esc(lbl)}</option>`)
    .join("")}</select></div><div class="result-count" id="result-count" aria-live="polite"></div><div id="project-results" class="project-grid"></div>`;
}

function projectArea(id) {
  const cats = CATEGORIES.filter((c) => c.section === id);
  return `<div class="notice">${cats
    .map((c) => external(studioTree(c.folder), `LokiStudio/${c.folder}`))
    .join(" &nbsp; · &nbsp; ")}</div>${filters(cats)}${
    id === "portfolio"
      ? '<p class="small">Oznaczaj projekt jako „Ukończony” dopiero po dostarczeniu. Prace klienckie publikuj wyłącznie za zgodą klienta.</p>'
      : ""
  }`;
}

function bindProjects(id) {
  const allowed = CATEGORIES.filter((c) => c.section === id).map((c) => c.name);
  function update() {
    const q = $("#project-search").value.trim().toLowerCase();
    const cat = $("#category-filter").value;
    const status = $("#status-filter").value;
    const list = PROJECTS.filter(
      (p) =>
        allowed.includes(p.category) &&
        (!cat || p.category === cat) &&
        (!status || p.status === status) &&
        [p.name, p.description, p.folder, ...p.tech]
          .join(" ")
          .toLowerCase()
          .includes(q),
    );
    $("#result-count").textContent = `Znaleziono: ${pluralProjects(list.length)}`;
    $("#project-results").innerHTML = list.length
      ? list.map(projectCard).join("")
      : '<div class="empty"><h3>Miejsce na Twój kolejny pomysł.</h3><p>Brak projektów w tym widoku. Skopiuj gotowy szablon z 10-TEMPLATES lub zmień filtry wyszukiwania.</p><button class="primary" data-new>Wybierz szablon ↗</button></div>';
    $("#project-results [data-new]")?.addEventListener("click", openDialog);
  }
  ["#project-search", "#category-filter", "#status-filter"].forEach((s) =>
    $(s).addEventListener("input", update),
  );
  update();
}

function assetsView() {
  return `<div class="notice">Zainstalowane skille znajdują się w <code>.agents/skills/</code> w głównym katalogu repozytorium <code>01</code>. ${external(
    studioTree("11-ASSETS-LIBRARY"),
    "LokiStudio/11-ASSETS-LIBRARY",
  )}</div>${heading(
    `Agent Skills <span>${SKILLS.length} dostępnych</span>`,
  )}<div class="filters"><input id="skill-search" type="search" placeholder="Szukaj skilla lub źródła…" aria-label="Szukaj skilli"></div><div class="result-count" id="skill-count" aria-live="polite"></div><div class="skills-grid" id="skills-list"></div>`;
}

function bindSkills() {
  function update() {
    const q = $("#skill-search").value.trim().toLowerCase();
    const list = SKILLS.filter((s) =>
      `${s.name} ${s.source}`.toLowerCase().includes(q),
    );
    $("#skill-count").textContent = `Znaleziono: ${list.length} / ${SKILLS.length}`;
    $("#skills-list").innerHTML = list.length
      ? list
          .map(
            (s) =>
              `<a class="skill" href="${esc(
                rootTree(`.agents/skills/${s.name}`),
              )}" target="_blank" rel="noopener"><strong>${esc(
                s.name,
              )} ↗</strong><small>${esc(s.source)}</small></a>`,
          )
          .join("")
      : "<p>Brak pasujących skilli.</p>";
  }
  $("#skill-search").addEventListener("input", update);
  update();
}

function docsView() {
  return `<div class="doc-grid">${[
    [
      "Przewodnik LokiStudio",
      "Mapa wszystkich 15 folderów i szybki start nowego projektu.",
      "README.md",
    ],
    [
      "Podręcznik studia",
      "Konwencje, architektura dashboardu i przepływ produkcji.",
      "15-DOCUMENTATION/README.md",
    ],
    [
      "Rejestr projektów",
      "Jak dodawać realne projekty do PROJECTS.md i assets/js/projects.js.",
      "15-DOCUMENTATION/PROJECTS.md",
    ],
    [
      "Media i bezpieczeństwo",
      "Zasady ochrony sekretów, plików klientów i dużych mediów.",
      "15-DOCUMENTATION/MEDIA-AND-SECURITY.md",
    ],
  ]
    .map(
      ([t, d, p]) =>
        `<a class="doc-card" href="${esc(
          studioBlob(p),
        )}" target="_blank" rel="noopener"><span class="purple">▤ ↗</span><h3>${esc(
          t,
        )}</h3><p>${esc(d)}</p></a>`,
    )
    .join("")}</div>${heading(
    "Szablony startowe <span>8 starterów w 10-TEMPLATES/</span>",
  )}<div class="skills-grid">${templates
    .map(
      (t, idx) =>
        `<a class="skill" href="${esc(
          studioTree(`10-TEMPLATES/${t}`),
        )}" target="_blank" rel="noopener"><strong>${esc(
          t,
        )} ↗</strong><small>→ ${esc(
          destinations[idx],
        )}/ · assets / source / exports / docs / prompts</small></a>`,
    )
    .join("")}</div>${heading(
    "Katalogi studia <span>15 obszarów (01–15)</span>",
  )}<div class="skills-grid">${CATEGORIES.map(
    (c) =>
      `<a class="skill" href="${esc(
        studioTree(c.folder),
      )}" target="_blank" rel="noopener"><strong>${esc(c.num)} / ${esc(
        c.label,
      )} ↗</strong><small>${esc(c.folder)}</small></a>`,
  ).join("")}</div>`;
}

function closeMenu() {
  document.body.classList.remove("menu-open");
  $("#menu").setAttribute("aria-expanded", "false");
}

function route() {
  const id = location.hash.slice(1) || "dashboard";
  const current = sections.find((s) => s[0] === id) || sections[0];
  const key = current[0];
  $("#crumb").textContent = current[1];
  $("#page-title").innerHTML = `${esc(current[3])}<span class="purple">.</span>`;
  $("#page-description").textContent = current[4];
  document.title = `${current[1]} — LokiStudio`;
  document.querySelectorAll("nav a").forEach((a) => {
    const active = a.hash === "#" + key;
    a.classList.toggle("active", active);
    if (active) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  $("#view").innerHTML =
    key === "dashboard"
      ? dashboard()
      : key === "assets"
        ? assetsView()
        : key === "docs"
          ? docsView()
          : projectArea(key);
  if (key === "assets") bindSkills();
  else if (!["dashboard", "docs"].includes(key)) bindProjects(key);
  closeMenu();
  window.scrollTo(0, 0);
}

function command() {
  const i = Math.max(0, templates.indexOf($("#template-select").value));
  const value = `cp -R LokiStudio/10-TEMPLATES/${templates[i]} LokiStudio/${destinations[i]}/moj-projekt`;
  $("#copy-command").textContent = value;
  $("#template-link").href = studioTree(`10-TEMPLATES/${templates[i]}`);
  $("#copy-status").textContent =
    "Polecenie uruchom lokalnie w katalogu głównym repozytorium 01 — statyczny dashboard nie modyfikuje GitHuba.";
  return value;
}

function openDialog() {
  $("#project-dialog").showModal();
  command();
}

$("#navigation").innerHTML = sections
  .map(
    ([id, label, icon]) =>
      `<a href="#${id}"><span class="nav-icon" aria-hidden="true">${icon}</span>${esc(
        label,
      )}</a>`,
  )
  .join("");

$("#template-select").innerHTML = templates
  .map((t, idx) => `<option value="${esc(t)}">${esc(t)} → ${esc(destinations[idx])}/</option>`)
  .join("");

$("#template-select").addEventListener("change", command);

$("#copy-template").addEventListener("click", async () => {
  const value = command();
  try {
    await navigator.clipboard.writeText(value);
    $("#copy-status").textContent =
      "Skopiowano. Uruchom polecenie w katalogu głównym lokalnego repozytorium 01.";
  } catch {
    $("#copy-status").textContent =
      "Schowek niedostępny. Zaznacz i skopiuj polecenie ręcznie.";
  }
});

$("#new-project").addEventListener("click", openDialog);

$("#menu").addEventListener("click", () => {
  const open = document.body.classList.toggle("menu-open");
  $("#menu").setAttribute("aria-expanded", String(open));
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});

document.addEventListener("click", (e) => {
  if (!e.target.closest("#sidebar") && !e.target.closest("#menu")) closeMenu();
});

$("#project-dialog").addEventListener("click", (e) => {
  if (e.target === $("#project-dialog")) {
    const r = e.target.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    ) {
      e.target.close();
    }
  }
});

$("#year").textContent = new Date().getFullYear();
window.addEventListener("hashchange", route);
route();
