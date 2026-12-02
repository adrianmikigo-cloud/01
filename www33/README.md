# www33 — REKSIO FIGHT TEAM (audyt, weryfikacja i korekta istniejącej strony · 8 układów × 7 motywów)

Katalog `www33/` to **ta sama strona, co `www31/`** — zachowana architektura, wygląd, układy, motywy, animacje, nawigacja, galeria, grafik zajęć, mapa i formularz zapisów. Wersja `www31/` została zabezpieczona kopią przed zmianami (`.backups/www31-przed-audytem-2026-12-02.tar.gz` + plik SHA-256), a `www33/` zawiera wyłącznie korekty merytoryczne, nową sekcję kariery zawodowej trenera i poprawioną kolejność sekcji.

## Co zostało zmienione

- **Nowa sekcja `#kariera`** („Od maty PZKb do heksagonu Fight Mode”) umieszczona po galerii: rozbudowany blok **Fight Mode** (formuła federacji, gale FM1/FM2, wynik Rekowski vs Eryk Woś, linki do oficjalnych źródeł) oraz — celowo niżej — blok **GROMDA** z pełnym rekordem 5-2 i linkiem do serwisu organizatora.
- **Blok „Źródła i informacje wymagające potwierdzenia”** (`<details>` w sekcji `#kariera`): 15 źródeł i 7 pozycji oznaczonych jako niepotwierdzone.
- **Korekty merytoryczne** w `js/data/club-data.js`, `js/modules/hero-renderer.js`, `js/modules/sections-renderer.js` (m.in. błędne „zwycięzca GROMDA 12”, błędnie opisane zdjęcie, pisownia „Giriewoj Sport”, aktualizacja liczby obserwujących i wyników 2025–2026).
- **Kolejność sekcji** — `kariera` dodana do `sectionOrder` wszystkich 8 układów; nawigacja generuje się z tej samej tablicy, więc zmiana jest spójna w każdym układzie.
- **Nowe klasy CSS** (`record-list`, `sources-block`, `career-*`) dopisane na końcu `css/components.css`; korzystają wyłącznie z istniejących tokenów motywów, więc działają w 7 motywach i nie zmieniają stylu pozostałych sekcji.

Pełny raport: [`RAPORT-AUDYT.md`](RAPORT-AUDYT.md).

## Najważniejsze elementy (bez zmian funkcjonalnych)

- **8 układów strony** przełączanych bez przeładowania: `FIGHTER PREMIUM` (domyślny), `DARK COMBAT`, `MODERN SPORT`, `EDITORIAL MAGAZINE`, `IMMERSIVE CINEMATIC`, `URBAN STREET FIGHT`, `MINIMAL PRO`, `DYNAMIC ARENA`.
- **7 motywów kolorystycznych**: `BLACK & RED` (domyślny), `BLACK & GOLD`, `DARK BLUE`, `GRAPHITE`, `WHITE & RED`, `MILITARY`, `PURPLE NEON` — zapis w `localStorage`.
- **Visual Customization Studio** — panel „Studio Wyglądu (8×7)”.
- **Interakcje**: GSAP + ScrollTrigger + Lenis, grafik 17 jednostek z filtrowaniem i przenoszeniem terminu do formularza, przełącznik mapy OpenStreetMap (Skarszewy / Starogard Gdański), Lightbox galerii, walidacja formularza zapisów, `prefers-reduced-motion`.

## Uruchomienie lokalne

```bash
cd /home/user/01
python3 -m http.server 8000
# http://localhost:8000/www33/
```

Strona jest statyczna (moduły ES, bez build-stepu) — działa też na GitHub Pages pod `/www33/`.
