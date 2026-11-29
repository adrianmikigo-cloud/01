# 01 — Projekty WWW + Wspólne Skille

Repozytorium przechowuje kolejne projekty stron internetowych w osobnych podkatalogach (`www01/`, `www02/`, …) oraz wspólne skille AI zainstalowane w katalogu głównym dla wszystkich projektów.

## Struktura repozytorium

```
.
├── www01/              # Projekt 01 — Strona Reksio Team (wersja bazowa)
├── www02/              # Projekt 02 — Reksio Team (Emil Kowalski Design Engineering)
├── skills/             # Własny pakiet skilli (strony-www, web-deploy, web-quality)
├── .agents/skills/     # Zainstalowane skille aktywne dla wszystkich projektów
├── .claude/skills/     # Symlinki skilli dla Claude Code
└── skills-lock.json    # Lockfile zainstalowanych skilli
```

## 1. Projekty stron WWW

### `www01/` — Strona Reksio Team (wersja bazowa)

- [`www01/index.html`](www01/index.html) — struktura one-page
- [`www01/style.css`](www01/style.css) — ciemny motyw, akcent `#e63946`, animacje, RWD
- [`www01/script.js`](www01/script.js) — nawigacja, slider hero, filtr grafiku, liczniki, lightbox, formularz

### `www02/` — Strona Reksio Team (Emil Kowalski Design Engineering)

Udoskonalona wersja zbudowana wg zasad pakietu **`emilkowalski/skills`** (`emil-design-eng`, `animate`, `choreograph`, `remove-animations`, `mobile-native`, `apple-design`):

- [`www02/index.html`](www02/index.html) — typografia `Space Grotesk` + `Inter`, zakładki z duplikowaną warstwą `clip-path`, interaktywne sloty grafiku, Sonner-style toast
- [`www02/style.css`](www02/style.css) — krzywe `--ease-out` / `--ease-in-out` / `--ease-drawer`, półprzezroczyste krawędzie świetlne, size-specific tracking, `tabular-nums`, `:hover` zamknięte w `@media (hover: hover) and (pointer: fine)`, pełny `mobile-native`
- [`www02/script.js`](www02/script.js) — płynny filtr `clip-path: inset(...)`, 0 ms na akcjach klawiatury (`←`/`→`), gesty `drag-to-dismiss` z `rubber-bandingiem` i progiem prędkości `> 0.11`, niejednorodny stagger

**Podgląd lokalny:**

```bash
python3 -m http.server 8080
# http://localhost:8080/www01/
# http://localhost:8080/www02/
```

**Wdrożenie:** GitHub Pages (`main` + `/(root)`) — projekty dostępne pod ścieżkami `/www01/`, `/www02/` itd.

## 2. Wspólne skille (dla wszystkich projektów `www01`, `www02`, …)

W katalogu głównym (`.agents/skills/` oraz `.claude/skills/`) zainstalowane są dwa zestawy skilli działające we wszystkich podprojektach:

1. **Emil Kowalski Skills** ([`emilkowalski/skills`](https://github.com/emilkowalski/skills)) — design engineering, UI polish i animacje (`emil-design-eng`, `animate`, `review-animations`, `improve-animations`, `choreograph`, `animation-performance`, `mobile-native`, `apple-design`, `gestures`, `break-ui`, `prototype` i inne).
2. **Pakiet własny — Kowalski Skills** ([`skills/`](skills/)) — budowa i wdrażanie stron www:

| Skill | Opis |
| --- | --- |
| `strony-www` | Budowa stron www od zera |
| `web-deploy` | GitHub Pages / Vercel, diagnoza błędów |
| `web-quality` | Audyt jakości przed publikacją |

**Odtworzenie / aktualizacja skilli:**

```bash
npx skills experimental_install
# lub dodanie na nowo:
npx skills add emilkowalski/skills
npx skills add adrianmikigo-cloud/01
```

Szczegóły własnego pakietu: [`skills/README.md`](skills/README.md).
