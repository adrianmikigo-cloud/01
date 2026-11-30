# Mapa Projektu – WYDARZENIA KOCIEWIE (`/www23/`)

## 1. Cel i założenia architektoniczne

**WYDARZENIA KOCIEWIE** to regionalny portal informacyjny i interaktywny kalendarz wydarzeń kulturalnych, sportowych, historycznych, turystycznych i rodzinnych obejmujący **Starogard Gdański, Tczew, Skarszewy, Pelplin, Gniew, Skórcz, Czarną Wodę, Świecie i okolice, Grodzisko Owidz, Zblewo, Kaliska, Lubichowo/Osowo Leśne, Osiek, Starą Kiszewę oraz Smoląg/Bobowo**.

Projekt został zaprojektowany z zachowaniem pełnej separacji warstw:
- **Warstwa danych (`/data/*.json`)** – statyczne, ustrukturyzowane pliki JSON gotowe do serwowania z GitHub Pages i dowolnego hostingu statycznego.
- **Warstwa pozyskiwania i walidacji danych (`/scraper/*.js`)** – modularny scraper Node.js (CLI / GitHub Actions) działający poza przeglądarką użytkownika, wyposażony w cache HTTP, kontrolę `robots.txt`, rate-limit, sanityzację HTML, deduplikację oraz generator statycznych podstron SEO/OpenGraph i `sitemap.xml`.
- **Warstwa prezentacji (`/css/*.css`, `/js/*.js`, `/*.html`)** – lekki, natywny frontend bez ciężkich frameworków, oferujący **5 niezależnych wariantów architektury UI/UX** oraz **4 palety kolorystyczne CSS Variables** przełączane na żywo z trwałym zapisem w `localStorage`.

---

## 2. Struktura katalogów `/www23/`

```text
/www23/
├── index.html                        # Strona główna portalu (HERO, wyszukiwarka, kalendarz, mapa, okolica, galeria)
├── wybor-wygladu.html                # Studio Wyboru Wyglądu (5 wariantów UI/UX × 4 palety kolorów na żywo)
├── wydarzenia.html                   # Pełny katalog wydarzeń, zaawansowane filtry live i kalendarz 4-widokowy
├── wydarzenie.html                   # Dynamiczny widok szczegółowy wydarzenia (?id=<slug>)
├── wydarzenia/                       # 76 statycznych podstron SEO/OpenGraph (<id>.html) z Schema.org Event
├── manifest.webmanifest              # Manifest aplikacji webowej (PWA / instalacja mobilna)
├── sw.js                             # Service Worker zapewniający działanie offline wcześniej załadowanych danych
├── robots.txt                        # Konfiguracja dla robotów wyszukiwarek
├── sitemap.xml                       # Automatycznie generowana mapa XML wszystkich podstron i wydarzeń
├── package.json                      # Skrypty uruchomieniowe Node.js (validate, scrape) – zero zewnętrznych zależności npm
│
├── css/
│   ├── fonts.css                     # Lokalne fonty .woff2 (Plus Jakarta Sans, Inter, Bebas Neue, Oswald, Montserrat, Manrope)
│   ├── variables.css                 # Tokeny projektowe, 4 palety kolorystyczne oraz tokeny 5 wariantów UI/UX
│   ├── global.css                    # Reset, dostępność (:focus-visible, skip-link), prefers-reduced-motion
│   ├── layout.css                    # Architektura nagłówka, stopki i układu dla 5 wariantów (v1..v5)
│   ├── components.css                # Karty wydarzeń, filtry, szuflady Vaul, Lightbox, toasty i udostępnianie
│   ├── calendar.css                  # Style 4 widoków kalendarza (MIESIĄC, TYDZIEŃ, LISTA, NAJBLIŻSZE)
│   └── responsive.css                # Reguły Mobile-First (360px – 1920px+) i pasek nawigacji mobilnej
│
├── js/
│   ├── device.js                     # Detekcja urządzenia (smartphone/tablet/desktop), ikony Lucide SVG i escapowanie XSS
│   ├── theme.js                      # Zarządzanie 5 wariantami i 4 paletami (podgląd na żywo + zapis w localStorage)
│   ├── events.js                     # Pobieranie /data/*.json, cache offline w localStorage, daty PL, dystans Haversine
│   ├── filters.js                    # Silnik filtrów czasowych (DZIŚ, JUTRO, TEN WEEKEND, TEN TYDZIEŃ, TEN MIESIĄC), kategorii i miast
│   ├── search.js                     # Błyskawiczna wyszukiwarka bezogonkowa (tytuł, miasto, kategoria, data, organizator)
│   ├── calendar.js                   # Interaktywny komponent kalendarza w 4 widokach z nawigacją i wyborem dnia
│   ├── social.js                     # Udostępnianie (Facebook, WhatsApp, Messenger, Telegram, Kopiuj link, Web Share API, .ics)
│   └── app.js                        # Orkiestracja stron, mapa Leaflet + OpenStreetMap, szuflady Vaul i Lightbox
│
├── data/
│   ├── events.json                   # 76 prawdziwych, zdeduplikowanych wydarzeń z regionu Kociewia
│   ├── categories.json               # 16 kategorii z przypisanymi ikonami Lucide i kolorami
│   ├── locations.json                # 15 lokalizacji Kociewia ze zweryfikowanymi współrzędnymi WGS84 (OSM)
│   └── sources.json                  # Rejestr i status techniczny 11 regionalnych źródeł danych
│
├── scraper/
│   ├── scraper.js                    # Punkt wejścia CLI (pobieranie, cache, robots.txt, zapis JSON, generowanie SEO)
│   ├── sources.js                    # Konfiguracja źródeł, limitów zapytań i nagłówków
│   ├── parser.js                     # Parsery HTML / RSS 2.0 XML / iCal (.ics) dla portali regionalnych
│   ├── normalize.js                  # Sanityzacja tekstu, normalizacja dat ISO 8601, klasyfikacja 16 kategorii i miast
│   ├── deduplicate.js                # Wykrywanie i łączenie duplikatów między źródłami (np. SCK + Kociewie24 + Starogard.pl)
│   └── github-workflow-scrape-events.yml # Przykładowy workflow GitHub Actions do cyklicznej aktualizacji bazy
│
├── assets/
│   ├── images/{avif,webp,jpg}/       # 28 lokalnych fotografii Kociewia w 3 formatach (AVIF, WebP, JPG)
│   ├── posters/{avif,webp,jpg}/      # 13 oryginalnych plakatów pobranych z oficjalnych źródeł w 3 formatach
│   ├── icons/                        # Ikony SVG (favicon, chaber kociewski)
│   ├── fonts/                        # Lokalne pliki czcionek .woff2 (latin + latin-ext)
│   └── vendor/leaflet/               # Lokalna biblioteka map Leaflet 1.9.4 (bez zewnętrznych CDN)
│
└── docs/
    ├── PROJECT_MAP.md                # Niniejsza mapa architektury projektu
    └── DATA_SOURCES.md               # Dokumentacja źródeł danych, ograniczeń i reguł uczciwości danych
```

---

## 3. Pięć wariantów UI/UX oraz cztery palety kolorystyczne

### Warianty struktury i UX (`data-variant` na `<html>`)
1. **`v1-portal` – MODERN EVENT PORTAL**: Dwukolumnowy moduł HERO z fotografią Starogardu Gdańskiego i konsolą wyszukiwania, asymetryczna siatka wyróżnionych wydarzeń, 3-kolumnowe karty z plakatami i dwupanelowa mapa z kalendarzem.
2. **`v2-magazine` – PREMIUM MAGAZINE**: Redakcyjna winieta wydania nad nagłówkiem, kondensowana typografia `Oswald`/`Bebas Neue` DRUKOWANYMI LITERAMI, cienkie linie szpaltowe (`1px`), ostre narożniki i układ artykułu okładkowego.
3. **`v3-discovery` – DYNAMIC EVENT DISCOVERY**: Kompaktowe centrum dowodzenia — po wejściu na stronę od razu eksponuje kafelki 16 kategorii, interaktywny kalendarz oraz mapę OpenStreetMap i radar okolicznych wydarzeń, a karty mają gęsty układ poziomy.
4. **`v4-visual` – VISUAL EXPERIENCE**: Pełnoekranowy HERO (`100svh`), wielkoformatowe karty plakatowe (`aspect-ratio: 3 / 4.2`) z typografią osadzoną na przyciemnionym gradiencie fotograficznym i wyeksponowana galeria regionu.
5. **`v5-clean` – CLEAN MODERN**: Minimalistyczny, wycentrowany układ z dużą ilością przestrzeni, miękkimi kartami (`24px`), spokojną hierarchią typograficzną i najwyższą ergonomią mobilną.

### Palety kolorystyczne (`data-palette` na `<html>`)
- **`dark-premium`** – ciemny grafit `#0d0f14`, czysta biel, energetyczny pomarańcz `#f97316`.
- **`kociewski-natural`** – leśna zieleń Borów Tucholskich `#1d6340`, jasny krem `#f4efe3`, ciepły bursztyn `#b96d22`.
- **`modern-blue`** – chabrowy błękit `#135bec`, głęboki granat `#0b1d3a`, chłodna biel `#f2f7fd`.
- **`light-editorial`** – papierowa biel `#ffffff`, głęboka czerń `#09090b`, redakcyjna czerwień `#dc2626`.

---

## 4. Standardy inżynieryjne UI/UX (Emil Kowalski Design Engineering)

- **Brak skoków i przybliżeń na iOS**: Wszystkie pola formularzy (`input`, `select`) wymuszają `font-size: 16px` na ekranach mobilnych; meta viewport korzysta z `viewport-fit=cover, interactive-widget=resizes-content`.
- **Ochrona przed „fałszywym hoverem” na ekranach dotykowych**: Wszystkie efekty `:hover` są zamknięte w `@media (hover: hover) and (pointer: fine)`, a przyciski i karty posiadają natychmiastową odpowiedź dotykową `:active` (`scale(0.97)`).
- **Animacje wyłącznie na kompozytorze GPU**: Przejścia szuflad mobilnych (styl Vaul `cubic-bezier(0.32, 0.72, 0, 1)`), modali i kart operują wyłącznie na `transform` i `opacity`, z pełnym wsparciem `@media (prefers-reduced-motion: reduce)`.
- **Bezpieczeństwo XSS**: Wszystkie dane zewnętrzne są oczyszczane na etapie scrapera oraz dodatkowo escapowane przez `WKUtils.esc()` podczas budowania drzewa DOM.
