# www28 — PRECIZION2026 · oficjalna strona twórcy YouTube

Statyczna, mobilna strona dla kanału **PRECIZION music** ([@PRECIZION2026](https://www.youtube.com/@PRECIZION2026)) — niezależnego polskiego projektu muzycznego (utwory z polskimi tekstami oznaczone na YouTube jako „Utworzone z AI"). Strona jest po polsku, działa bez build-stepu i bez frameworka, a wszystkie treści pochodzą wyłącznie z publicznych, zweryfikowanych źródeł kanału.

- **Podgląd lokalny:** `cd www28 && python3 -m http.server 8080` → <http://localhost:8080/>
- **Produkcja (GitHub Pages, `main` + `/`):** <https://adrianmikigo-cloud.github.io/01/www28/>
- **Audyt jakości:** `npm run check` (HTML/CSS/JS/SEO/dane) · `npm test` (51 testów dymnych w jsdom, realny `js/app.js`)
- **Odświeżenie danych z YouTube:** `npm run sync` (RSS, bez klucza) · `YOUTUBE_API_KEY=… npm run sync` (YouTube Data API v3)

> Strona **nie zawiera żadnych fikcyjnych materiałów**: filmy, Shorts, miniatury, playlista, avatar i baner pochodzą z publicznego profilu kanału. Dekoracyjne grafiki hero/o twórcy są oznaczone jako wygenerowane (nie są okładkami twórcy).

---

## 1. Co zawiera strona

| Sekcja | Zakres |
| --- | --- |
| **Hero** | Duży nagłówek `PRECIZION2026`, slogan, lead, przyciski *OBEJRZYJ NAJNOWSZE FILMY* i *SUBSKRYBUJ NA YOUTUBE*, zweryfikowane linki (kanał, Shorts, playlista), karta „Najnowsza premiera”. |
| **Pasek tytułów** | Animowany ticker z tytułami utworów (pauza przy `prefers-reduced-motion`). |
| **Statystyki** | Liczniki animowane **wyłącznie z realnych danych** (subskrybenci, wyświetlenia, utwory, Shorts) + data migawki. |
| **O twórcy** | Fakty z publicznego profilu (start 31.05.2026, playlista „Te Pierwsze”, współpraca KATE × PRECIZION, oznaczenie AI), wyróżniki, baner kanału. |
| **Najnowsze filmy** | Karuzela „Wybrane utwory”, siatka kart z miniaturami, datami i wyświetleniami, sortowanie (najnowsze / najpopularniejsze), „Załaduj więcej”, odtwarzanie na stronie (modal `youtube-nocookie.com`, iframe dopiero po kliknięciu), *ZOBACZ WSZYSTKIE FILMY*. |
| **Shorts** | Pionowe karty 9:16 w scrollerze ze `scroll-snap`, odtwarzanie w modalu, link do zakładki Shorts, karta CTA. |
| **Galeria** | Kafelki z okładkami utworów (mozaika, warianty rozmiarów), lightbox z odtwarzaniem. |
| **Projekty i współpraca** | Playlista „Te Pierwsze”, cykl „Grawitacja — część 1 i 2”, współpraca i rozdzielczość, opcje współpracy, przycisk *KONTAKT*. |
| **Social media** | Tylko zweryfikowane profile (YouTube, Shorts, playlista); niepotwierdzone pozycje są ukryte (`verified: false`). |
| **Kontakt** | Formularz (imię/nick, e-mail, temat, treść, zgoda) z walidacją i komunikatem statusu; bez `formEndpoint` działa w **trybie demo** (niczego nie wysyła) i kopiuje treść do schowka. |
| **Stopka** | Logo, nawigacja, linki YouTube, social, polityka prywatności, copyright. |

Dodatkowo: sticky header zmieniający stan przy scrollu (`data-state="scrolled"`), nawigacja `HOME / O MNIE / FILMY / SHORTS / GALERIA / PROJEKTY / KONTAKT`, menu mobilne (hamburger, blokada scrolla, `Escape`), scroll-reveal, płynne przewijanie do sekcji, przycisk „do góry”, `prefers-reduced-motion`, strona **404** i **polityka prywatności**.

## 2. Struktura plików

```
www28/
├── index.html                  # jedyna strona główna (semantyczna, SEO, Schema.org JSON-LD)
├── 404.html                    # strona błędu (GitHub Pages)
├── polityka-prywatnosci.html   # polityka prywatności (EN: brak własnych cookies, nocookie, tryb demo)
├── favicon.svg · manifest.webmanifest · robots.txt · sitemap.xml · .nojekyll
├── css/
│   ├── variables.css           # design tokeny (kolory, typografia, ruch, layout)
│   ├── fonts.css               # lokalne WOFF2: Oswald + Inter (latin + latin-ext)
│   ├── base.css                # reset, typografia, narzędzia, reveal, reduced-motion
│   ├── components.css          # przyciski, header, menu, karty, player, formularz, toast
│   ├── sections.css            # hero, ticker, statystyki, o twórcy, filmy, shorts, galeria…
│   └── responsive.css          # breakpointy 380 · 520 · 768 · 1024 · 1280 · 1800
├── js/
│   ├── early.js                # (blokujący, 200 B) klasa .js — reveal tylko przy włączonym JS
│   ├── app.js                  # punkt wejścia: kolejność inicjalizacji sekcji
│   ├── data/siteConfig.js      # ★ JEDYNY plik do edycji treści (meta, YouTube, social, kontakt, kolory, sekcje…)
│   ├── data/videosSnapshot.js  # migawka danych kanału (fallback bez klucza API)
│   ├── services/youtube.js     # Data API v3 (klucz) albo migawka; nigdy nie rzuca wyjątku
│   ├── utils/{config,dom,format,icons,toast}.js
│   └── components/{header,hero,ticker,stats,videoGallery,shortsGallery,gallery,projects,socialMedia,contact,player,reveal,footer}.js
├── data/videos.json            # źródło migawki (wynik `npm run sync`)
├── scripts/
│   ├── sync-youtube.mjs        # RSS (bez klucza) / Data API (z kluczem) → videos.json + videosSnapshot.js
│   ├── check.mjs               # audyt: HTML, CSS, JS, dane, konfiguracja, SEO
│   └── smoke.test.mjs          # testy dymne (jsdom): render sekcji, sortowanie, modal, menu, formularz
└── assets/{fonts,images}       # WOFF2, grafiki hero/o twórcy (WebP + JPG), ikony PWA, og-image
```

Brak inline CSS, brak `transition: all`, animacje wyłącznie na `transform`/`opacity`, jedyna zależność deweloperska: `jsdom` (testy).

## 3. Dane z YouTube — jak to działa

1. **Bez klucza (domyślnie):** strona importuje `js/data/videosSnapshot.js` (30 publikacji: 29 utworów + 1 Short, daty, wyświetlenia, czas trwania, playlista, statystyki kanału). Odświeżenie: `npm run sync` (kanał RSS `feeds/videos.xml`, 15 najnowszych pozycji z dokładnymi datami) — bez klucza API.
2. **Z kluczem:** wklej klucz **YouTube Data API v3** do `siteConfig.youtube.apiKey` **lub** ustaw `YOUTUBE_API_KEY` → `npm run sync` zapisze pełne dane (do 300 filmów, statystyki kanału, czas trwania, klasyfikacja Shorts). Uwaga: klucz w pliku konfiguracyjnym jest publiczny — dla strony statycznej zalecane jest użycie klucza z ograniczeniem HTTP referrer (`github.io`) i tylko do odczytu.
3. Moduł `js/services/youtube.js` w trybie LIVE pobiera dane przeglądarkowo; przy jakimkolwiek błędzie wraca do migawki (strona nigdy nie „pęka”).

Miniatury: `https://i.ytimg.com/vi/<id>/hq720.jpg` (Shorts) / `mqdefault.jpg` (siatka) / `hqdefault.jpg` (karuzela, fallback). Odtwarzanie: `https://www.youtube-nocookie.com/embed/<id>`.

## 4. Konfiguracja (`js/data/siteConfig.js`)

| Klucz | Opis |
| --- | --- |
| `meta` | nazwa, tytuł, opis, adres strony (`siteUrl` — używany w canonical/OG/sitemap) |
| `hero` | nagłówek, slogan, lead, CTA, grafika |
| `youtube` | `channelId`, `handle`, linki, `featuredPlaylistId`, `apiKey` (**pusty = migawka**), `shortIds`, avatar/baners |
| `stats` | liczby z migawki + `snapshotDate` (wyświetlana w stopce sekcji statystyk) |
| `about` | akapity, wyróżniki, fakty |
| `sections` | włącz/wyłącz sekcje (`stats`, `about`, `videos`, `shorts`, `gallery`, `projects`, `social`, `contact`) |
| `videos` | `initialCount`, `pageSize`, `featuredIds`, `showViews`, `showSort` |
| `gallery.items` / `projects.items` | pozycje galerii i projektów (ID filmów z `videos.json`) |
| `social` | profile — **tylko `verified: true` są renderowane**; niepotwierdzone pozostają jako szablon |
| `contact` | `email` (**pusty = nie wyświetlany**), `formEndpoint` (**pusty = tryb demo**), tematy, komunikaty |
| `brand.colors` | kolory marki (nadpisywane w `:root` przy starcie) |
| `analytics` | `provider`/`id` — puste = brak analityki |

### Co wymaga uzupełnienia przez twórcę (nie zostało wymyślone)

- **E-mail kontaktowy** — publiczny adres nie jest dostępny na kanale → `contact.email: ""`.
- **Profile społecznościowe** (Instagram, TikTok, Facebook, X, Spotify…) — niepotwierdzone → `verified: false` (ukryte).
- **Backend formularza** — `contact.formEndpoint: ""` → tryb demo. Wystarczy wkleić endpoint (Formspree, Getform, własny serwer); formularz wysyła `POST` JSON i obsługuje błędy.
- **Klucz YouTube Data API v3** (opcjonalnie) — dane na żywo zamiast migawki.

## 5. SEO i dostępność

- `title`, `description`, canonical, Open Graph, Twitter Card, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, favicon SVG + ikony PWA (180/192/512).
- Schema.org `@graph`: `MusicGroup` + `WebSite` + `WebPage` + `ItemList` (najnowsze utwory).
- Semantyka: jeden `h1`, `h2` dla sekcji, `h3` dla kart, `aria-labelledby`, `aria-live` dla licznika filmów i statusu formularza, `skip-link`, fokusa wizualnego ring, kontrast WGAG AA na ciemnym tle.
- Wydajność: lokalne fonty WOFF2 z `font-display: swap` i `preload`, `loading="lazy"` i `decoding="async"` dla grafik, iframe YouTube dopiero po kliknięciu, `preconnect` do `i.ytimg.com`.
- `prefers-reduced-motion`: wyłącza animacje, tickera i płynne przewijanie.

## 6. Testowanie

```bash
npm install          # tylko jsdom (devDependency)
npm run check        # audyt statyczny (0 problemów)
npm test             # 51 sprawdzeń w jsdom — realny js/app.js (bez symulowania modułów)
```

Audyt szerokości (320 · 375 · 390 · 430 · 768 · 1024 · 1440 · 2560) — brak poziomego przewijania, brak elementów poza ekranem, brak błędów konsoli (Puppeteer/Chromium, poza repo).
