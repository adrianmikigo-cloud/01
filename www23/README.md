# WYDARZENIA KOCIEWIE (`/www23/`)

Nowoczesny, w pełni responsywny (Mobile-First) portal regionalny i interaktywny kalendarz wydarzeń kulturalnych, sportowych, historycznych, turystycznych i rodzinnych z całego regionu **Kociewia** (Starogard Gdański, Tczew, Skarszewy, Pelplin, Gniew, Skórcz, Czarna Woda, Świecie i okolice, Grodzisko Owidz, Zblewo, Kaliska, Lubichowo/Osowo Leśne, Osiek, Stara Kiszewa, Smoląg).

---

## Najważniejsze funkcje projektu

1. **5 rzeczywistych wariantów architektury UI/UX** (przełączanych na żywo na stronie `wybor-wygladu.html` lub z szuflady *Wygląd* w nagłówku, z trwałym zapisem w `localStorage`):
   - **Wariant 1 – MODERN EVENT PORTAL** (`v1-portal`)
   - **Wariant 2 – PREMIUM MAGAZINE** (`v2-magazine`)
   - **Wariant 3 – DYNAMIC EVENT DISCOVERY** (`v3-discovery`)
   - **Wariant 4 – VISUAL EXPERIENCE** (`v4-visual`)
   - **Wariant 5 – CLEAN MODERN** (`v5-clean`)
2. **4 palety kolorystyczne oparte o CSS Variables** (zmiana w ułamku sekundy bez przebudowy kodu):
   - **Paleta A – DARK PREMIUM**
   - **Paleta B – KOCIEWSKI NATURAL**
   - **Paleta C – MODERN BLUE**
   - **Paleta D – LIGHT EDITORIAL**
3. **Interaktywny Kalendarz w 4 widokach**: `MIESIĄC`, `TYDZIEŃ`, `LISTA`, `NAJBLIŻSZE WYDARZENIA` z nawigacją po miesiącach/tygodniach, skokiem do `DZIŚ`, kolorami 16 kategorii i podglądem wydarzeń wybranego dnia.
4. **Wyszukiwarka Live i Szybkie Filtry**: `DZIŚ`, `JUTRO`, `TEN WEEKEND`, `TEN TYDZIEŃ`, `TEN MIESIĄC`, `NADCHODZĄCE`, filtr bezpłatnego wstępu, filtr 16 kategorii, 15 miejscowości oraz organizatorów.
5. **Mapa Regionalna i Mapa Obiektu (Leaflet + OpenStreetMap)**: prawdziwe współrzędne geograficzne miast i obiektów Kociewia z interaktywnymi znacznikami i bezpiecznym podkładem awaryjnym w trybie offline.
6. **Radar „Wydarzenia w Twojej okolicy”**: obliczanie odległości Haversine (w km) od wybranej miejscowości Kociewia lub bieżącej pozycji GPS z przeglądarki.
7. **Prawdziwe, oddzielone dane (`/data/events.json`) i modularny Scraper Node.js (`/scraper/`)**: 76 zweryfikowanych wydarzeń z autentycznych źródeł regionalnych, statyczne strony SEO/OpenGraph (`/wydarzenia/<id>.html`), `sitemap.xml`, `robots.txt` oraz obsługa trybu offline (`localStorage` + `sw.js`).

---

## Szybkie uruchomienie lokalne

Portal działa na każdym prostym serwerze plików statycznych (oraz bezpośrednio po wdrożeniu na **GitHub Pages**):

```bash
cd www23

# 1. Walidacja bazy danych, deduplikacja i wygenerowanie stron SEO + sitemap.xml:
npm run validate

# 2. Uruchomienie lokalnego serwera HTTP (np. Python 3 lub Node):
python3 -m http.server 8080 --bind 0.0.0.0
```

Następnie otwórz w przeglądarce:
- Strona główna: `http://localhost:8080/index.html`
- Studio wyboru wyglądu (5×4): `http://localhost:8080/wybor-wygladu.html`
- Katalog i kalendarz wydarzeń: `http://localhost:8080/wydarzenia.html`
- Karta wydarzenia: `http://localhost:8080/wydarzenie.html?id=xv-owidzki-jarmark-bozonarodzeniowy-2026`

---

## Aktualizacja wydarzeń i dodawanie nowych źródeł

1. **Aktualizacja ze źródeł zewnętrznych (środowisko z dostępem do sieci lub GitHub Actions)**:
   ```bash
   cd www23
   npm run scrape
   ```
   Skrypt sprawdza `robots.txt`, korzysta z cache w `scraper/.cache/`, normalizuje i deduplikuje rekordy, aktualizuje `data/events.json` i regeneruje `wydarzenia/*.html` oraz `sitemap.xml`.
2. **Ręczne dodanie wydarzenia**: dopisz obiekt zgodny ze schematem do `data/events.json` i uruchom `npm run validate`, aby automatycznie sprawdzić poprawność pól, uniknąć duplikatów i wygenerować podstronę OpenGraph.
3. **Automatyczna aktualizacja na GitHub Pages**: skopiuj plik `scraper/github-workflow-scrape-events.yml` do `.github/workflows/scrape-www23.yml` w repozytorium docelowym.

Szczegółowy opis architektury znajduje się w [`docs/PROJECT_MAP.md`](docs/PROJECT_MAP.md), a audyt źródeł regionalnych w [`docs/DATA_SOURCES.md`](docs/DATA_SOURCES.md).
