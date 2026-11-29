# 01 — Projekty WWW + Wspólne Skille

Repozytorium przechowuje kolejne projekty stron internetowych w osobnych podkatalogach (`www01/`, `www02/`, `www03/`, …) oraz wspólne skille AI zainstalowane w katalogu głównym dla wszystkich projektów.

## Struktura repozytorium

```
.
├── www01/              # Projekt 01 — Strona Reksio Team (wersja bazowa)
├── www02/              # Projekt 02 — Reksio Team (Emil Kowalski Design Engineering)
├── www03/              # Projekt 03 — REKSIO Fight Team Skarszewy (autentyczne zdjęcia i media FB/IG)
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

### `www03/` — REKSIO Fight Team Skarszewy (Design Engineering + autentyczne media FB/IG)

Wersja oparta na architekturze `www02`, zasilona oryginalnymi zdjęciami, rolkami i danymi **Stowarzyszenia REKSIO Fight Team Skarszewy** z oficjalnego profilu [Facebook](https://www.facebook.com/profile.php?id=100095186708608), [Instagram (`@reksio_fight_team`)](https://www.instagram.com/reksio_fight_team/) oraz licencji PZKb:

- [`www03/index.html`](www03/index.html) — sylwetki trenerów Przemysława „Reksia” Rekowskiego i Mariny Marzeny Soczek, realne sekcje (Kickboxing PZKb, Boks, Fitness & Kettlebell, Grupy Dziecięce), grafik Skarszewy + Starogard Gdański, wyniki turniejowe (Puchar DFN, MP PZKb, Fight Mode 2, GROMDA), sekcja `#media` z rolkami Instagram i kanałem Facebook oraz kontakt (Skarszewskie Centrum Sportu)
- [`www03/style.css`](www03/style.css) — widescreen desktop layout (`1320px`, dwukolumnowy Hero ze showcase’em i pieczęcią PZKb, karty sekcji 2×2 w układzie poziomym, bezlukowa 12-kolumnowa siatka Bento galerii, poziome karty kanałów społecznościowych) z zachowaniem dedykowanego widoku mobilnego i wysuwanego panelu `#mobileDrawer`
- [`www03/script.js`](www03/script.js) — obsługa zakładek `clip-path`, Lightboxa (0 ms klawiatura, drag-to-dismiss), formularza zapisów, `#mobileDrawer`, animacji split-word i Sonner toast
- [`www03/assets/`](www03/assets/) — 15 oryginalnych fotografii klubowych, ringowych i turniejowych REKSIO Fight Team (wyłącznie autentyczne zdjęcia, 0 grafik generowanych przez AI)

**Podgląd lokalny:**

```bash
python3 -m http.server 8080
# http://localhost:8080/www01/
# http://localhost:8080/www02/
# http://localhost:8080/www03/
```

**Wdrożenie:** GitHub Pages (`main` + `/(root)`) — projekty dostępne pod ścieżkami `/www01/`, `/www02/`, `/www03/` itd.

## 2. Wspólne skille (dla wszystkich projektów `www01`, `www02`, `www03`, …)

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
