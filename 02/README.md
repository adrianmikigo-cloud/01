# 02 — Niezależne Repozytorium Skills & Dodatków (Agent Skills)

Niezależna, czysta kopia wyłącznie elementów związanych ze **Skills (Agent Skills / `SKILL.md`)** oraz **dodatkami / integracjami dla agentów AI**, wydzielona z repozytorium źródłowego `01` (bez stron WWW, aplikacji, multimediów, grafik, plików tymczasowych i historii projektu).

Repozytorium jest zgodne ze specyfikacją [agentskills.io](https://agentskills.io/specification) oraz ekosystemem [`npx skills`](https://skills.sh) i jest gotowe do pracy w **Claude Code**, **Cursor**, **Codex** oraz innych agentach obsługujących `.agents/skills/` lub `.claude/skills/`.

---

## Zawartość repozytorium

| Element | Ścieżka | Liczba | Opis |
| --- | --- | --- | --- |
| Zainstalowane Skills (wszystkie) | `.agents/skills/` | **23** skille (32 pliki `.md`) | Kompletna biblioteka aktywnych skilli: 20 skilli z `emilkowalski/skills` + 3 własne skille Kowalski Skills wraz z plikami pomocniczymi |
| Integracja Claude Code | `.claude/skills/` | **23** symlinki | Relatywne dowiązania symboliczne (`../../.agents/skills/<skill>`) udostępniające wszystkie skille bezpośrednio w Claude Code |
| Pakiet źródłowy Kowalski Skills | `skills/` | **3** skille + `README.md` | Źródłowy pakiet własny (`strony-www`, `web-deploy`, `web-quality`) publikowany w formacie `agentskills.io` dla `npx skills add` |
| Lockfile zależności | `skills-lock.json` | **23** wpisy (`version: 2`) | Rejestr źródeł GitHub, commitów, ścieżek `skillPath` oraz sum kontrolnych SHA-256 (`computedHash`) |

---

## Lista skopiowanych Skills (23)

### 1. Pakiet własny — Kowalski Skills (3)

Źródła w `skills/` oraz kopia robocza zainstalowana w `.agents/skills/` (i podlinkowana w `.claude/skills/`):

| # | Skill | Pliki | Opis |
| --- | --- | --- | --- |
| 1 | [`strony-www`](.agents/skills/strony-www/SKILL.md) | `SKILL.md` | Budowa nowoczesnych stron WWW (one-page, wizytówki, landing pages, portfolia) w HTML5/CSS3/Vanilla JS |
| 2 | [`web-deploy`](.agents/skills/web-deploy/SKILL.md) | `SKILL.md` | Wdrażanie statycznych stron WWW na GitHub Pages i Vercel, diagnoza błędów 404/403, konfiguracja domen |
| 3 | [`web-quality`](.agents/skills/web-quality/SKILL.md) | `SKILL.md` | Checklista jakości i audyt stron WWW przed publikacją (HTML/CSS/JS, dostępność a11y, wydajność, SEO, RWD) |

### 2. Pakiet Emil Kowalski Skills — `emilkowalski/skills` (20)

Zainstalowane w `.agents/skills/` (commit `64eb3deb9a5fbfa041faf783e0bc3fd635872e9c`) i podlinkowane w `.claude/skills/`:

| # | Skill | Pliki | Opis |
| --- | --- | --- | --- |
| 4 | [`animate`](.agents/skills/animate/SKILL.md) | `SKILL.md`, `RECIPES.md` | Projektowanie i implementacja animacji webowych od zera (decyzja, krzywe, czasy, przerywalność, wyjścia) |
| 5 | [`animate-expo`](.agents/skills/animate-expo/SKILL.md) | `SKILL.md`, `RECIPES.md` | Animacje i gesty w React Native / Expo (Reanimated, Gesture Handler, Expo Router, `expo-haptics`) |
| 6 | [`animation-performance`](.agents/skills/animation-performance/SKILL.md) | `SKILL.md` | Utrzymanie budżetu klatek, właściwości kompozytora GPU, diagnozowanie spadków FPS |
| 7 | [`animation-vocabulary`](.agents/skills/animation-vocabulary/SKILL.md) | `SKILL.md` | Słownik odwrotny terminologii animacji i efektów ruchu UI |
| 8 | [`apple-design`](.agents/skills/apple-design/SKILL.md) | `SKILL.md` | Zasady projektowania i fizyki ruchu Apple (WWDC) przełożone na przeglądarkę |
| 9 | [`ask-emil`](.agents/skills/ask-emil/SKILL.md) | `SKILL.md` | Router skilli — dobiera właściwy skill lub sekwencję (flow) do konkretnego zadania |
| 10 | [`ask-sonner`](.agents/skills/ask-sonner/SKILL.md) | `SKILL.md`, `API.md` | Przewodnik i referencja API dla biblioteki powiadomień React Sonner |
| 11 | [`break-ui`](.agents/skills/break-ui/SKILL.md) | `SKILL.md`, `CATALOG.md` | Stress-testowanie interfejsów danymi brzegowymi (długie nazwy, puste stany, emoji, skrajne wartości) |
| 12 | [`choreograph`](.agents/skills/choreograph/SKILL.md) | `SKILL.md`, `RECIPES.md` | Choreografia i koordynacja animacji wielu elementów jednocześnie (stagger, sekwencje, przejścia widoków) |
| 13 | [`emil-design-eng`](.agents/skills/emil-design-eng/SKILL.md) | `SKILL.md` | Główna filozofia design engineering: dopracowanie mikrointerakcji, komponentów i detali UI |
| 14 | [`find-animation-opportunities`](.agents/skills/find-animation-opportunities/SKILL.md) | `SKILL.md` | Audyt read-only wskazujący miejsca w interfejsie, gdzie warto dodać ruch (z konkretnymi parametrami) |
| 15 | [`gestures`](.agents/skills/gestures/SKILL.md) | `SKILL.md` | Interakcje sterowane gestami (drag, swipe, drawer, snap points, momentum, Vaul) |
| 16 | [`improve-animations`](.agents/skills/improve-animations/SKILL.md) | `SKILL.md`, `AUDIT.md`, `PLAN-TEMPLATE.md` | Kompleksowy audyt animacji w projekcie oraz generowanie planów wdrożeniowych dla agentów |
| 17 | [`learn-taste`](.agents/skills/learn-taste/SKILL.md) | `SKILL.md` | Zapisywanie korekt projektowych użytkownika jako trwałych reguł (`DESIGN.md`, skill, lint) |
| 18 | [`mobile-native`](.agents/skills/mobile-native/SKILL.md) | `SKILL.md` | Dopracowanie aplikacji webowych pod urządzenia mobilne (`100svh`, sticky hover, safe areas, tap highlight) |
| 19 | [`pick-ui-library`](.agents/skills/pick-ui-library/SKILL.md) | `SKILL.md` | Dobór sprawdzonych bibliotek frontendowych (prymitywy, toasty, szuflady, wykresy, drag-and-drop) |
| 20 | [`prototype`](.agents/skills/prototype/SKILL.md) | `SKILL.md`, `PICKER.md` | Budowanie kilku odmiennych wariantów UI za wspólnym przełącznikiem (pickerem) do porównania na żywo |
| 21 | [`remove-animations`](.agents/skills/remove-animations/SKILL.md) | `SKILL.md` | Usuwanie zbędnych, spowalniających animacji (akcje klawiaturowe, częste widoki, dekoracje bez funkcji) |
| 22 | [`review-animations`](.agents/skills/review-animations/SKILL.md) | `SKILL.md`, `STANDARDS.md` | Surowy code review kodu animacji według standardów jakości ruchu |
| 23 | [`write-swift`](.agents/skills/write-swift/SKILL.md) | `SKILL.md` | Nowoczesny Swift i Swift 6 (concurrency, aktorzy, value types, Swift Testing, makra) |

---

## Lista dodatków, rozszerzeń i integracji

W repozytorium źródłowym wykryto i skopiowano następujące moduły integracyjne/dodatkowe powiązane ze Skills:

1. **Integracja Claude Code (`.claude/skills/`)** — komplet 23 relatywnych dowiązań symbolicznych (`../../.agents/skills/<nazwa>`), umożliwiających automatyczne ładowanie i wywoływanie skilli (m.in. `/animate`, `/ask-emil`, `/strony-www`, `/web-quality`) przez Claude Code.
2. **Konfiguracja Agent Skills (`.agents/skills/`)** — standardowa struktura katalogu agentów AI kompatybilna z wieloma narzędziami (`npx skills`, Cursor, Codex i innymi agentami zgodnymi z `agentskills.io`).
3. **Manifest i lockfile (`skills-lock.json`)** — plik blokady wersji v2 śledzący źródła zewnętrzne (`emilkowalski/skills`) oraz lokalne (`adrianmikigo-cloud/01`), commity i sumy kontrolne wszystkich 23 skilli.
4. **Dystrybucyjny katalog pakietu (`skills/`)** — zawiera własne skille wraz z `skills/README.md`, dzięki czemu repozytorium `02` może pełnić bezpośrednio rolę źródła dla polecenia `npx skills add`.

*(W źródłowym repozytorium nie występowały odrębne katalogi `addons/`, `extensions/`, `integrations/` ani `config/` niezwiązane z konkretnymi stronami WWW, dlatego nie utworzono pustych katalogów.)*

---

## Struktura katalogów

```text
02/
├── .agents/
│   └── skills/
│       ├── animate/
│       │   ├── RECIPES.md
│       │   └── SKILL.md
│       ├── animate-expo/
│       │   ├── RECIPES.md
│       │   └── SKILL.md
│       ├── animation-performance/
│       │   └── SKILL.md
│       ├── animation-vocabulary/
│       │   └── SKILL.md
│       ├── apple-design/
│       │   └── SKILL.md
│       ├── ask-emil/
│       │   └── SKILL.md
│       ├── ask-sonner/
│       │   ├── API.md
│       │   └── SKILL.md
│       ├── break-ui/
│       │   ├── CATALOG.md
│       │   └── SKILL.md
│       ├── choreograph/
│       │   ├── RECIPES.md
│       │   └── SKILL.md
│       ├── emil-design-eng/
│       │   └── SKILL.md
│       ├── find-animation-opportunities/
│       │   └── SKILL.md
│       ├── gestures/
│       │   └── SKILL.md
│       ├── improve-animations/
│       │   ├── AUDIT.md
│       │   ├── PLAN-TEMPLATE.md
│       │   └── SKILL.md
│       ├── learn-taste/
│       │   └── SKILL.md
│       ├── mobile-native/
│       │   └── SKILL.md
│       ├── pick-ui-library/
│       │   └── SKILL.md
│       ├── prototype/
│       │   ├── PICKER.md
│       │   └── SKILL.md
│       ├── remove-animations/
│       │   └── SKILL.md
│       ├── review-animations/
│       │   ├── STANDARDS.md
│       │   └── SKILL.md
│       ├── strony-www/
│       │   └── SKILL.md
│       ├── web-deploy/
│       │   └── SKILL.md
│       ├── web-quality/
│       │   └── SKILL.md
│       └── write-swift/
│           └── SKILL.md
├── .claude/
│   └── skills/                      # 23 symlinki relatywne -> ../../.agents/skills/<skill>
├── skills/                          # Pakiet źródłowy Kowalski Skills (agentskills.io)
│   ├── README.md
│   ├── strony-www/
│   │   └── SKILL.md
│   ├── web-deploy/
│   │   └── SKILL.md
│   └── web-quality/
│       └── SKILL.md
├── .gitignore
├── README.md
└── skills-lock.json
```

---

## Zależności i powiązania między modułami

### Powiązania wewnętrzne (ścieżki relatywne)

Wszystkie powiązania relatywne zostały zachowane bez zmian:

- `.claude/skills/<skill>` → `../../.agents/skills/<skill>` (wszystkie 23 symlinki wskazują wewnątrz `02/`).
- `animate/SKILL.md` → `../pick-ui-library/SKILL.md` oraz lokalne `RECIPES.md`.
- `animate/RECIPES.md` → `../choreograph/SKILL.md`.
- `animate-expo/SKILL.md` → lokalne `RECIPES.md`.
- `apple-design/SKILL.md` → `../animation-performance/SKILL.md`.
- `ask-emil/SKILL.md` → router odwołujący się do wszystkich skilli z pakietu `emilkowalski/skills`.
- `ask-sonner/SKILL.md` → lokalne `API.md`.
- `break-ui/SKILL.md` → lokalne `CATALOG.md`.
- `choreograph/SKILL.md` ↔ lokalne `RECIPES.md`.
- `emil-design-eng/SKILL.md` → `../choreograph/SKILL.md`.
- `find-animation-opportunities/SKILL.md` → `../choreograph/SKILL.md`.
- `gestures/SKILL.md` → `../pick-ui-library/SKILL.md`.
- `improve-animations/SKILL.md` → lokalne `AUDIT.md`, `PLAN-TEMPLATE.md` oraz `../review-animations/STANDARDS.md`.
- `improve-animations/AUDIT.md` → `../choreograph/SKILL.md`.
- `prototype/SKILL.md` → lokalne `PICKER.md`.
- `review-animations/SKILL.md` → lokalne `STANDARDS.md`.
- `strony-www/SKILL.md` → odwołuje się do skilli `web-deploy` i `web-quality`.

### Narzędzia i zależności uruchomieniowe (opcjonalne)

Same pliki `SKILL.md` nie wymagają instalacji `node_modules` ani kompilacji — są czystymi instrukcjami Markdown dla agentów AI. Do zarządzania pakietem i uruchamiania pomocniczych poleceń używanych przez wybrane skille przydatne są:

- **Node.js + `npx`** — do zarządzania skillami przez CLI `skills` (`npx skills list`, `npx skills update`, `npx skills add ...`) oraz sprawdzania składni JS (`node --check` w `web-quality`).
- **Python 3** — do lokalnego serwera HTTP (`python3 -m http.server`) i testów HTML/CSS opisanych w `web-quality` i `web-deploy`.
- **GitHub CLI (`gh`) / Vercel CLI (`npx vercel`)** — opcjonalnie dla instrukcji wdrożeniowych z `web-deploy`.

---

## Uruchamianie, instalacja i konfiguracja

### 1. Korzystanie bezpośrednio z katalogu `02/`

Katalog `02/` jest samowystarczalny — wystarczy otworzyć go w agentach obsługujących `.agents/skills/` lub `.claude/skills/` (np. Claude Code, Cursor, Codex).

### 2. Zarządzanie skillami przez CLI `skills`

```bash
cd 02

# Wyświetlenie zainstalowanych skilli
npx skills list

# Odtworzenie skilli na podstawie skills-lock.json
npx skills experimental_install

# Aktualizacja skilli z repozytoriów źródłowych
npx skills update
```

### 3. Wydzielenie `02/` jako osobnego repozytorium Git

Aby nie tworzyć zagnieżdżonego repozytorium `.git` wewnątrz projektu `01`, katalog `02/` jest gotowy do przeniesienia i inicjalizacji jako odrębne repozytorium w dowolnym miejscu na dysku:

```bash
cp -a 02 /sciezka/do/nowego/repo-02
cd /sciezka/do/nowego/repo-02
git init
git add .
git commit -m "Initial commit: standalone skills & addons repository"
```

Po opublikowaniu na GitHubie (np. jako `<owner>/02`) własne skille z `skills/` można instalować w dowolnym innym projekcie:

```bash
npx skills add <owner>/02
```

### 4. Weryfikacja integralności symlinków (opcjonalnie)

```bash
cd 02
find .claude/skills -type l ! -exec test -e {} \; -print
```

Brak wyjścia oznacza, że wszystkie 23 symlinki wskazują na istniejące, kompletne katalogi skilli.
