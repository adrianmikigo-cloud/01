# 01 — Projekty WWW + Wspólne Skille

Repozytorium przechowuje kolejne projekty stron internetowych w osobnych podkatalogach (`www01/`, `www02/`, `www03/`, …) oraz wspólne skille AI zainstalowane w katalogu głównym dla wszystkich projektów.

## Struktura repozytorium

```
.
├── www01/              # Projekt 01 — Strona Reksio Team (wersja bazowa)
├── www02/              # Projekt 02 — Reksio Team (Emil Kowalski Design Engineering)
├── www03/              # Projekt 03 — REKSIO Fight Team Skarszewy (autentyczne zdjęcia i media FB/IG)
├── www04/              # Projekt 04 — Anna Mikulewicz Personal Portfolio · Digital Business Card · CV
├── www05/              # Projekt 05 — Anna Mikulewicz Przestrzeń Uważności (styl organiczny)
├── www06/              # Projekt 06 — Anna Mikulewicz Architektura Siatki 0px (nowoczesny układ bez zaokrągleń, koncepcja na dole)
├── www07/              # Projekt 07 — Anna Mikulewicz Ekspozycja Wizualna (pełnoekranowa fotografia 100svh na stronie głównej)
├── www08/              # Projekt 08 — Biblioteka Łagodnej Jogi i Ćwiczeń Regulacji (joga.html, 24 ilustrowane pozycje w jednym tonie)
├── www09/              # Projekt 09 — Atlas 30 Wymagających Asan, Miniatury (AI + Foto 1-Ton), Kompendium i Encyklopedia Jogi A–Ż
├── www11/              # Projekt 11 — EVENTO: Nowoczesny Portal i Interaktywny Kalendarz Wydarzeń w Polsce (3 warianty stylów, 16 województw, 40 wydarzeń DEMO)
├── www13/              # Projekt 13 — KINETIC / 13: Atelier Motion Design, Światła i Interakcji (Emil Kowalski Motion, fizyka sprężyn, 3 światy: Dark Future / Creative Studio / Premium Motion)
├── www14/              # Projekt 14 — EVENTO (Rozszerzona Edycja): 5 wariantów stylów + 29 zescrapowanych wydarzeń ze Starogardu Gdańskiego (starogard.pl + naszemiasto.pl) + 40 wydarzeń DEMO
├── www15/              # Projekt 15 — OKAZJA LOKALNIE: Portal lokalnych promocji i okazji (3 warianty: Modern Market / Local Deals / Premium Local, 18 sklepów, 48 promocji DEMO, panel sprzedawcy)
├── www16/              # Projekt 16 — AETHER / 16: Flagship Motion Design & Interactive Engineering Studio (GSAP 3.15 + Motion 14.14 + Lenis 1.3 + React Bits & Magic UI, 3 warianty: Dark Future / Creative Studio / Premium Editorial)
├── www17/              # Projekt 17 — PRICERADAR.PL: Polska porównywarka cen full-stack (Next.js 16 + TypeScript + PostgreSQL 17 + Recharts, 21 tabel SQL, silnik dopasowań EAN/MPN, XML/CSV/JSON importer, /go/{offerId}, Panel Admin)
├── www18/              # Projekt 18 — KOCIEWIETERAZ.PL: Regionalny portal wydarzeń wyłącznie dla Starogardu Gdańskiego, Powiatu i Kociewia (slider najbliższych wydarzeń, 43 realne wydarzenia, 41 pobranych plakatów i zdjęć, mapa 14 gmin, multimedia)
├── www19/              # Projekt 19 — KOCIEWIE TERAZ · LIVE: Nowoczesna edycja 5 Styli × 5 Palet Kolorów (Emil Kowalski Design Engineering, Slider 3D z zegarem na żywo, wielka drukowana typografia, herby 11 instytucji, Trasa .ICS, Paleta Ctrl+K)
├── www20/              # Projekt 20 — KOCIEWIETERAZ.PL (Nowoczesna edycja www18): wysoka czytelność Plus Jakarta Sans + Geist, nowoczesny Slider 3D, wyeksponowany interaktywny Kalendarz z Agendą Dnia i przejścia Emil Kowalski Skills
├── www21/              # Projekt 21 — KOCIEWIE ARENA & EVENTS: Całkowity redesign w stylu Modern Sports Magazine & Visual-First Portal (Oswald + Montserrat + Manrope, duże plakaty AVIF/WebP, 43 strony wydarzeń z Open Graph, Social Share FB/WA/Messenger/Telegram/WebShare)
├── www22/              # Projekt 22 — KOCIEWIE PULSE (Emil Kowalski Mobile-Native & Design Engineering Audit): magazyn sportowo-eventowy 100svh, Bebas Neue + Oswald + Montserrat + Inter + Manrope, szuflady Vaul z gestem 1:1, zakładki clip-path, 43 strony Open Graph, zero inline CSS
├── www28/              # Projekt 28 — PRECIZION2026: strona twórcy YouTube (@PRECIZION2026) — HTML5 + CSS3 + Vanilla JS ES modules, dane z YouTube Data API v3 lub migawki RSS, odtwarzanie na stronie, Shorts, galeria, projekty, kontakt, 404, polityka prywatności
├── www32/              # Projekt 32 — KOCIEWIE LIVE: portal wydarzeń Kociewia (76 wydarzeń, 8 układów × 7 motywów, kalendarz, mapa Leaflet, 76 statycznych podstron SEO)
├── www34/              # HANDLOWIEC PRO v2.1 — multi-branżowy system SFA/CRM dla przedstawiciela w terenie (6 dziedzin w tym Sieć PLUS · małe sklepy, 11 widoków, ROZWINIĘTY MODUŁ TRASY: plan dnia z godzinami przyjazdu, diagnostyka kolizji i godzin otwarcia, tryb prowadzenia, kopiowanie dnia, wydruk A4 + CSV, NN + 2-opt, audyt POSM Perfect Store, katalog SKU + oferty PDF, mapa offline, kilometrówka 2026, 3 motywy × 6 akcentów × 3 gęstości, PWA offline)
├── IMAGE-STUDIO/       # Image Studio — jedno zdjęcie, 4 style, 10 ujęć kamery (React + TypeScript + Vite, publikowane z app/)
├── LLGames/            # Projekt 34 — LLGames: prosta gra sandbox dla dzieci w stylu Toca Boca (16 pomieszczeń, 4 postacie × 4 emocje, 20 przedmiotów, plecak, autozapis)
├── skills/             # Własny pakiet skilli (strony-www, web-deploy, web-quality)
├── .agents/skills/     # Zainstalowane skille aktywne dla wszystkich projektów (w tym warsaw-five-art)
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

### `www04/` — Anna Mikulewicz — Personal Portfolio · Digital Business Card · Online CV

Strona osobista w estetyce **Dark Editorial + Minimal Premium**, zbudowana zgodnie z metodyką **`emilkowalski/skills`** (`emil-design-eng`, `animate`, `choreograph`, `animation-performance`, `mobile-native`, `apple-design`) oraz `web-quality`:

- [`www04/index.html`](www04/index.html) — semantyczna struktura HTML5 (Hero `100svh`, About Me, Skills, Experience & Education, Portfolio & Editorial Lookbook, Social Links, Contact z walidacją)
- [`www04/css/themes.css`](www04/css/themes.css) + [`www04/css/style.css`](www04/css/style.css) — 5 przełączanych motywów kolorystycznych (`Dark`, `Light`, `Midnight Blue`, `Warm Minimal`, `Electric`) opartych na CSS Variables i `localStorage`, typografia `Syne` + `Manrope`, pełny RWD (desktop `1320px` + mobile drawer)
- [`www04/js/data.js`](www04/js/data.js), [`www04/js/theme-switcher.js`](www04/js/theme-switcher.js), [`www04/js/animations.js`](www04/js/animations.js), [`www04/js/main.js`](www04/js/main.js) — centralny plik danych (z wyraźnym oznaczeniem przykładowych wpisów `DEMO`), zakładki `clip-path`, podgląd projektów, Lightbox `0 ms` klawiatura + `drag-to-dismiss` oraz uczciwy formularz kontaktowy bez udawania backendu
- [`www04/assets/`](www04/assets/) — 11 zoptymalizowanych fotografii portretowych i lifestyle Anny Mikulewicz, `favicon.svg` oraz szablon CV do pobrania [`Anna-Mikulewicz-CV-DEMO.pdf`](www04/assets/Anna-Mikulewicz-CV-DEMO.pdf)

### `www05/` — Anna Mikulewicz — Przestrzeń Psychologii, Spotkań, Natury, Jogi i Uważności

Autorska strona holistyczna z przełącznikiem układów, palet kolorystycznych, stylów przejść oraz wariantów narracji, w której **każdy wpis, praktyka, spotkanie, artykuł i pytanie FAQ posiada autentyczne zdjęcie z przesłanych fotografii**:

- [`www05/index.html`](www05/index.html) — typografia `Cormorant Garamond` + `Plus Jakarta Sans`, pasek wyboru koncepcji i układu, interaktywny przewodnik oddechu, czytnik artykułów, modal spotkań i Lightbox
- [`www05/css/themes.css`](www05/css/themes.css) + [`www05/css/style.css`](www05/css/style.css) — 5 palet organicznych (`Szałwia i Piasek`, `Leśny Zmierzch`, `Kwiat Magnolii`, `Wydmy i Bałtyk`, `Złota Godzina`), 3 układy kompozycyjne (`Magazynowy`, `Mozaika Bento`, `Harmonia i Łuki`) oraz 3 style przejść kadrów (`Kurtyna Świetlna`, `Organiczny Oddech`, `Botaniczne Łuki`)
- [`www05/js/data.js`](www05/js/data.js), [`www05/js/studio-switcher.js`](www05/js/studio-switcher.js), [`www05/js/animations.js`](www05/js/animations.js), [`www05/js/main.js`](www05/js/main.js) — 3 warianty treści głównej, 4 filary, 6 form spotkań i plenerów, 8 ćwiczeń jogi/oddechu/somatyki, interaktywny zegar oddechu `4–2–6`, 8 pełnych artykułów w Dzienniku Uważności, FAQ i 12-zdjęciowa galeria
- [`www05/assets/`](www05/assets/) — 20 zoptymalizowanych fotografii i dedykowanych kadrów z przesłanych zdjęć Anny Mikulewicz (0 grafik generowanych AI) oraz [`Anna-Mikulewicz-Przewodnik-Uwaznosci-DEMO.pdf`](www05/assets/Anna-Mikulewicz-Przewodnik-Uwaznosci-DEMO.pdf)

### `www06/` — Anna Mikulewicz — Nowoczesna Architektura Siatki 0px (Psychologia · Natura · Joga)

Modernistyczna wersja bez zaokrągleń (`border-radius: 0` w całym systemie), oparta na szwajcarskiej siatce konstrukcyjnej `1px`, z wyborem koncepcji treści i układu na dole strony:

- [`www06/index.html`](www06/index.html) — typografia `Space Grotesk` + `Newsreader` + `IBM Plex Mono`, szwajcarski tryptyk fotograficzny w Hero, geometryczny kwadratowy moduł oddechu oraz sekcja **Studio Koncepcji (`#koncepcja`)** i zwijany dolny pasek **`#bottomDock`**
- [`www06/css/themes.css`](www06/css/themes.css) + [`www06/css/style.css`](www06/css/style.css) — 5 palet architektonicznych (`Surowy Kamień`, `Czarny Monolit`, `Chłodny Beton`, `Wapienny Tynk`, `Leśny Atrament`), 3 ostre układy (`Siatka Szwajcarska`, `Magazyn Asymetryczny`, `Galeria Szeroka`) i 3 geometryczne przejścia zdjęć (`Przysłona Pozioma`, `Kurtyna Pionowa`, `Cichy Kadr`)
- [`www06/js/`](www06/js/) + [`www06/assets/`](www06/assets/) — pełna biblioteka spotkań, 8 praktyk jogi/oddechu/somatyki, 8 esejów w Czytelni, FAQ i galeria — każdy wpis z autentyczną przesłaną fotografią

### `www07/` — Anna Mikulewicz — Ekspozycja Wizualna i Fotograficzna (Fotografia w roli głównej)

Wersja wystawowo-fotograficzna zaprojektowana pod maksymalne wyeksponowanie przesłanych fotografii na stronie głównej:

- [`www07/index.html`](www07/index.html) — pełnoekranowa scena Hero `100svh` z interaktywnym filmstripem **5 panoram 3-kadrowych** (15 kadrów w pełnej wysokości bez ucinania portretów na szerokich monitorach), rozwijana wstęga **7 wielkoformatowych fotografii (`#visualShowcase`)**, plakatowe karty obszarów `3:4`, panoramiczny dyptyk plenerowy, fotograficzny przewodnik oddechu i **16-zdjęciowa ściana galeryjna**
- [`www07/css/themes.css`](www07/css/themes.css) + [`www07/css/style.css`](www07/css/style.css) — 5 palet galeryjnych (`Ciemnia Galeryjna` jako domyślna, `Muzealne Passe-Partout`, `Analogowy Bursztyn`, `Bałtyckie Światło`, `Naturalny Len`), 3 tryby ekspozycji (`Panorama Pełnoekranowa`, `Okładka Magazynu`, `Ściana Galeryjna`) i panel koncepcji na dole strony
- [`www07/assets/photos/`](www07/assets/photos/) — 22 zoptymalizowane fotografie i kadry wyłącznie z przesłanych zdjęć Anny Mikulewicz (0 grafik generowanych AI)

### `www08/` — Biblioteka Łagodnej Jogi i Ćwiczeń Regulacji (`www08/joga.html`)

Rozbudowany, oddzielny system praktyki domowej i plenerowej w pliku głównym [`www08/joga.html`](www08/joga.html) (z przekierowaniem z [`www08/index.html`](www08/index.html)):

- [`www08/joga.html`](www08/joga.html) — samodzielny system zawierający **24 pozycje jogi powięziowej (Yin), oddechu i regulacji somatycznej**, **5 gotowych sekwencji**, filtr samopoczucia układu nerwowego, kreator własnej praktyki oraz prowadzony odtwarzacz sesji z zegarem i dźwiękiem misy (`432 Hz`)
- [`www08/js/pose-illustrations.js`](www08/js/pose-illustrations.js) + [`www08/css/themes.css`](www08/css/themes.css) — **24 ręcznie rysowane, wektorowe ilustracje pozycji w jednym spójnym tonie**, dynamicznie reagujące na wybór jednej z 5 palet tonalnych (`Szałwia i Glinka`, `Ciepły Piasek`, `Leśny Mech Nocą`, `Kwarc Różany`, `Bałtycki Kamień` — 0 grafik generowanych AI)
- [`www08/js/joga-data.js`](www08/js/joga-data.js) + [`www08/js/joga-app.js`](www08/js/joga-app.js) — pełne instrukcje krok po kroku, mechanizmy regulacji układu nerwowego, łagodne modyfikacje, zapis osobistej sekwencji w `localStorage` oraz 5-trybowe Studio Oddechu (`4–2–6`, `Westchnienie fizjologiczne`, `4–4–4–4`, `Koherencja 5–5`, `Wieczorny 4–6–8`)

### `www09/` — Atlas 30 Wymagających Pozycji Jogi, Kompendium Wiedzy i Encyklopedia Pojęć A–Ż (`www09/joga.html`)

Rozbudowana, kolekcjonerska edycja encyklopedyczno-treningowa w pliku głównym [`www09/joga.html`](www09/joga.html) (z przekierowaniem z [`www09/index.html`](www09/index.html)):

- **2 spójne zestawy wizualne do wyboru + tryb Duet (`AI & Art` / `Foto 1-Ton` / `Duet`)**: 30 studyjnych fotografii pozycji pobranych z sieci i zharmonizowanych w jednym ciepłym tonie (`www09/assets/web-poses/` i `thumbs/`) oraz zestaw grafik artystycznych i wygenerowanych AI Studio w identycznym tonie (`www09/assets/ai-poses/`)
- **Ściana 30 Miniatur (`#atlas-miniatur`) + Katalog 30 Asan I–IV stopnia (`#katalog-pozycji`)**: wymagające balanse na rękach (*Bakasana*, *Astavakrasana*, *Vasisthasana*, *Chaturanga*, *Navasana*), pozycje odwrócone (*Salamba Sirsasana*, *Pincha Mayurasana*, *Sarvangasana*, *Halasana*), wygięcia (*Urdhva Dhanurasana*, *Natarajasana*, *Eka Pada Rajakapotasana*, *Dhanurasana*, *Ustrasana*) oraz szpagat *Hanumanasana* i *Padmasana*
- **Kompendium Wiedzy o Jodze (`#kompendium`) + Encyklopedia Pojęć A–Ż z wyszukiwarką (`#encyklopedia`)**: 8 członów Patańdżalego, porównanie 8 stylów jogi, biomechanika Bandh i Drishti, mapa 7 Czakr oraz **64 hasła encyklopedyczne** z natychmiastowym wyszukiwaniem, podświetlaniem fraz i klikalnymi miniaturami powiązanych asan

### `www11/` — EVENTO: Nowoczesny Portal i Interaktywny Kalendarz Wydarzeń w Polsce (`www11/index.html`)

Nowoczesny, modularny portal wydarzeń kulturalnych, muzycznych, teatralnych, sportowych i rodzinnych inspirowany najlepszymi wzorcami (Eventbrite, Going, Fever), zaprojektowany zgodnie ze skillami **`emilkowalski/skills`**:

- [`www11/index.html`](www11/index.html) + [`www11/event.html`](www11/event.html) — strona główna portalu z wyszukiwarką Hero, 8 graficznymi kafelkami kategorii, sekcją *Polecane wydarzenia*, interaktywnym kalendarzem miesięcznym, eksploratorem miast i województw, szufladą *Ulubione* oraz dedykowaną podstroną szczegółów wydarzenia (`event.html?id=...`)
- [`www11/css/themes.css`](www11/css/themes.css) + [`www11/css/style.css`](www11/css/style.css) — **3 przełączane warianty stylistyczne** (`1. Dark Premium`, `2. Modern Light`, `3. Colorful Event` z zapisem w `localStorage` i podglądem URL `?theme=...`), krzywe `--ease-out` / `--ease-drawer`, zero `transition: all` i pełny RWD (`mobile-native`)
- [`www11/js/`](www11/js/) — czysta architektura modularna ES (`events-data.js` z 40 przykładowymi wydarzeniami DEMO i adapterem pod REST API, `locations-data.js` dla 4 poziomów lokalizacji `Polska -> 16 województw -> Miasto -> Dzielnica`, `filters.js`, `calendar.js`, `favorites.js`, `ui-components.js`, `navigation.js`, `app.js`, `event-page.js`)
- [`www11/assets/images/`](www11/assets/images/) — 32 zweryfikowane, zoptymalizowane fotografie wydarzeń i kategorii bez znaków wodnych

### `www13/` — KINETIC / 13: Atelier Motion Design, Światła i Interakcji (`www13/index.html`)

Ekspozycja kreatywnego Motion Designu (70% doświadczenia wizualnego i ruchu / 30% minimalistycznej treści) oparta o pełny pakiet skilli **`emilkowalski/skills`** (`emil-design-eng`, `animate`, `choreograph`, `animation-performance`, `gestures`, `apple-design`, `mobile-native`, `prototype`):

- [`www13/index.html`](www13/index.html) + [`www13/work.html`](www13/work.html) — 6 sekcji One-Page (*Hero*, *Manifest + Trzy Światy*, *Dzieła + Taśma Pozioma*, *4-rozdziałowe Sticky Scroll Storytelling*, *Liczby + Pulse Lab*, *Finał / Kontakt*) oraz podstrona studium przypadku połączona płynnymi przejściami `clip-path` (*Page Transitions*)
- [`www13/css/themes.css`](www13/css/themes.css) + [`www13/css/picker.css`](www13/css/picker.css) + [`www13/css/style.css`](www13/css/style.css) — **3 kompletne warianty stylistyczne**: `1. DARK FUTURE` (domyślny), `2. CREATIVE STUDIO`, `3. PREMIUM MOTION` przełączane z pływającego paska `.proto-picker` (klawisze `1–3`, `←`/`→`, `R` dla powtórzenia wejścia) lub kart podglądu
- [`www13/js/`](www13/js/) — własny silnik sprężyn zachowujących pęd przy przerwaniu (`spring-engine.js`), dwuwarstwowy Custom Cursor, przyciski magnetyczne i karty `3D Tilt` ze światłem spekularnym (`cursor-magnetic.js`), nieblokujące Intro, odsłanianie słów z niejednorodnym staggerem, WAAPI `clip-path` image reveals, płynny poziomy tor i Sticky Storytelling (`scroll-choreography.js`), zduplikowane zakładki `clip-path`, Lightbox z gestem `drag-to-dismiss` i asymetryczny przycisk `Hold-to-Confirm` (`interactions.js`)

### `www14/` — EVENTO: Portal i Interaktywny Kalendarz Wydarzeń w Polsce — 5 wariantów stylów + Starogard Gdański (`www14/index.html`)

Rozbudowana edycja projektu `www11/` zapisana w katalogu `www14/`:

- **5 kompletnych wariantów stylistycznych** (`www14/css/themes.css`, przełączanych z górnego paska, parametrów URL `?theme=...` / `?v=1..5` oraz klawiszami `1–5`): `1. Dark Premium`, `2. Modern Light`, `3. Colorful Event`, `4. Editorial Ivory` (szeryf `Instrument Serif` na kości słoniowej) oraz `5. Cyber Baltic` (pomorski nokturn ze szmaragdem i błękitem)
- **29 zescrapowanych wydarzeń ze Starogardu Gdańskiego** (`www14/js/starogard-scraped-data.js`) pobranych z serwisów [`starogard.pl/kalendarz-wydarzen/`](https://starogard.pl/kalendarz-wydarzen/) (`18` wydarzeń UM i SCK) oraz [`starogardgdanski.naszemiasto.pl/kalendarz-imprez`](https://starogardgdanski.naszemiasto.pl/kalendarz-imprez) (`11` wydarzeń), połączonych z 40 ogólnopolskimi wydarzeniami DEMO (`69` wydarzeń łącznie)
- Dedykowany panel szybkiego filtrowania źródeł ze Starogardu Gdańskiego, pełna obsługa dzielnic/okolic miasta (`Śródmieście / SCK`, `Rynek / Stare Miasto`, `Stadion / Centrum Deyny`, `Osiedle 60-lecia ONP / ODK`, `Park Miejski / Wierzyca`) oraz bezpośrednie odnośniki do ogłoszeń źródłowych

### `www15/` — OKAZJA LOKALNIE: Portal lokalnych promocji i okazji (`www15/index.html`)

Platforma informacyjno-promocyjna łącząca małe lokalne sklepy z klientami szukającymi przecen, krótkich terminów, nadwyżek i ofert dnia w swojej okolicy (bez koszyka zakupowego i płatności online):

- [`www15/index.html`](www15/index.html), [`www15/deal.html`](www15/deal.html), [`www15/shop.html`](www15/shop.html) — strona główna, samodzielna karta szczegółów oferty oraz wizytówka i panel lokalnego sklepu
- [`www15/css/themes.css`](www15/css/themes.css) + [`www15/css/style.css`](www15/css/style.css) — **3 warianty graficzne** oparte o jeden spójny system komponentów: `A — MODERN MARKET`, `B — LOCAL DEALS`, `C — PREMIUM LOCAL` (klawisze `1–3`, URL `?theme=...`, `LocalStorage`) i zasady `emilkowalski/skills`
- [`www15/js/`](www15/js/) — 11 kategorii branżowych, 7 typów okazji, 18 lokalnych sklepów DEMO i 48 promocji DEMO, lokalizacja `Polska -> 16 województw -> Miasto -> Okolica` z promieniem `5/10/20/50 km`, interaktywna mapa okazji, kalendarz promocji (`Dzisiaj`, `Jutro`, `Weekend`, `Ten tydzień`, `Ten miesiąc`), sekcja *Ostatnia szansa*, ulubione z architekturą powiadomień oraz błyskawiczny formularz dodawania/edycji/duplikowania promocji z obsługą aparatu smartfona i automatycznym wygasaniem po terminie

### `www16/` — AETHER / 16: Spatial Motion Design & Interactive Engineering Studio (`www16/index.html`)

Flagowa realizacja **Motion Design (70% doświadczenie wizualne i ruch / 30% minimalistyczna treść)** zbudowana w modularnej architekturze **React 19 + GSAP 3.15 + Motion 14.14 + Lenis 1.3** z wykorzystaniem wzorców **React Bits**, **Magic UI**, **Motion Primitives** oraz pełnego zestawu skilli **`emilkowalski/skills`** (`animate`, `choreograph`, `review-animations`, `improve-animations`, `find-animation-opportunities`, `animation-performance`, `gestures`):

- [`www16/index.html`](www16/index.html) + [`www16/static/`](www16/static/) + [`www16/media/`](www16/media/) — gotowy statyczny build produkcyjny działający od razu na GitHub Pages oraz lokalnym serwerze HTTP
- [`www16/src/`](www16/src/) — czysty podział modularny na `animations/`, `components/`, `sections/`, `styles/`, `hooks/`, `utilities/`
- **Zaawansowane silniki animacji:** GSAP (`ScrollTrigger` z przypinaną galerią poziomą, `SplitText` z maskowaniem linii i falowym staggerem, `MorphSVGPlugin`, `Flip` do reorganizacji archiwum, `MotionPathPlugin` prowadzący satelitę po orbicie Béziera), Motion (`useSpring`, `useMotionValue` 1:1 dla talii gestów, `AnimatePresence`, współdzielony `layoutId` dla modalnego Case Study), Lenis zsynchronizowany z `gsap.ticker`, a także `AuroraCanvas`, `BlurText`, `ShinyText`, `GradientText`, `Magnetic`, `ShimmerButton`, `SpotlightBentoCard`, `BorderBeam`, `AnimatedBeamMatrix`, `PixelTransitionCard` (siatka CAD ⇄ ciekły chrom) i asymetryczny przycisk `Hold-to-Launch`
- **3 warianty stylistyczne** (`0 ms` na klawiszach `1–3` lub parametr `?theme=`): `1. DARK FUTURE`, `2. CREATIVE STUDIO`, `3. PREMIUM EDITORIAL`

### `www17/` — PRICERADAR.PL: Polska porównywarka cen produktów, świeżości ofert i historii cen (Full-Stack Next.js 16 + PostgreSQL 17)

Kompletna aplikacja full-stack e-commerce / price-intelligence zbudowana w oparciu o **Next.js 16 (App Router, SSR)**, **React 19**, **TypeScript**, **Tailwind CSS 4**, **Recharts 3** oraz relacyjną bazę **PostgreSQL 17** (`@electric-sql/pglite` lokalnie / `pg` dla zewnętrznego klastra PostgreSQL / Supabase):

- [`www17/prisma/schema.prisma`](www17/prisma/schema.prisma) + [`www17/prisma/migrations/0001_init/migration.sql`](www17/prisma/migrations/0001_init/migration.sql) — 21 tabel relacyjnych PostgreSQL (`PRODUCTS`, `PRODUCT_IDENTIFIERS`, `CATEGORIES`, `BRANDS`, `STORES`, `AFFILIATE_NETWORKS`, `AFFILIATE_PROGRAMS`, `FEED_SOURCES`, `OFFERS`, `PRICE_HISTORY`, `FEED_IMPORTS`, `CLICK_EVENTS`, `CONVERSIONS`, `PRICE_ALERTS`, `FAVORITES`, `USERS`, `ADMIN_AUDIT_LOGS`, `PRODUCT_MATCH_QUEUE` i powiązane)
- [`www17/backend/`](www17/backend/) — moduły domenowe (`catalog`, `pricing/freshness` wykluczający oferty `STALE >24h` z bieżącego rankingu, 5-poziomowy silnik dopasowań `EAN -> MPN -> Marka+Model -> Warianty -> Kolejka`, wyszukiwarka z tolerancją literówek, bezpieczny redirect `/go/{offerId}` odporny na Open Redirect), parsery feedów `XML/CSV/JSON`, adaptery sieci afiliacyjnych (`awin`, `webepartners`, `ceneo` w uczciwym statusie `PENDING_AUTHORIZATION` bez kluczy API) oraz 12-etapowy worker importu z wyzwalaniem `PRICE_ALERTS`
- [`www17/src/`](www17/src/) — strony SSR (`/`, `/szukaj`, `/produkt/[slug]`, `/kategoria/[slug]`, `/marka/[slug]`, `/porownaj`, `/ulubione`, `/logowanie`, `/admin`, `/info/[slug]`, `sitemap.xml`, `robots.txt`), wykres historii cen **Recharts** (`7d`–`12m`) oraz zabezpieczony rolą RBAC `ADMIN` 9-zakładkowy Panel Administratora
- [`www17/tests/`](www17/tests/) — zestaw testów jednostkowych, integracyjnych PostgreSQL 17 oraz HTTP E2E (`vitest`)

### `www18/` — KOCIEWIETERAZ.PL: Regionalny Portal Wydarzeń — Starogard Gdański, Okolice i Kociewie (`www18/index.html`)

Przebudowany od podstaw portal wydarzeń oparty na koncepcji `www14`, poświęcony **wyłącznie wydarzeniom ze Starogardu Gdańskiego, Powiatu Starogardzkiego i Kociewia**:

- [`www18/index.html`](www18/index.html) + [`www18/event.html`](www18/event.html) — interaktywny **Slider Najbliższych Wydarzeń** na stronie głównej (chronologicznie od bieżącej daty, z odliczaniem dni, taśmą filmstrip, gestami dotykowymi i klawiaturą), szybki pasek 14 gmin Kociewia, widok kafelków / listy / kalendarza miesięcznego, interaktywna mapa wektorowa Kociewia (Wierzyca, Wda, Wisła), centrum wideo i plakatów, eksport `.ics` / Google Calendar oraz podstrona szczegółów wydarzenia
- [`www18/js/kociewie-data.js`](www18/js/kociewie-data.js) + [`www18/assets/scraped/`](www18/assets/scraped/) — **43 zweryfikowane wydarzenia regionalne** oraz **41 prawdziwych plakatów i fotografii obiektów** pobranych z oficjalnych portali (`sck.starogard.pl`, `kociewie24.eu`, `owidz.pl`, `starogard.pl`, `osir.com.pl`, `kociewskiediably.pl`, `kck-pelplin.pl`, `czarna-woda.pl`)
- [`www18/css/style.css`](www18/css/style.css) + [`www18/css/fonts.css`](www18/css/fonts.css) — redakcyjny system wizualny *Warm Kociewie Editorial* (jasny i ciemny motyw, lokalne fonty `.woff2` `Fraunces` + `Plus Jakarta Sans` + `JetBrains Mono`, nieprzycięta ekspozycja plakatów z rozmytym tłem ambientowym oraz pełna zgodność z `emilkowalski/skills` i `prefers-reduced-motion`)

### `www19/` — KOCIEWIE TERAZ · LIVE: Nowoczesny Portal Wydarzeń — 5 Styli × 5 Palet Kolorów (`www19/index.html`)

Rozbudowana, dynamiczna edycja regionalnego portalu wydarzeń dla **Starogardu Gdańskiego, Powiatu Starogardzkiego i Kociewia**, zrealizowana w oparciu o pełny pakiet **`emilkowalski/skills`** (`emil-design-eng`, `animate`, `choreograph`, `gestures`, `prototype`):

- [`www19/index.html`](www19/index.html) + [`www19/event.html`](www19/event.html) — **5 przełączanych styli strukturalnych** (`01. Spatial Glass`, `02. Swiss Grid 0px`, `03. Bento Pulse`, `04. Fever Stage`, `05. Kociewie Modern`) × **5 palet kolorów** (*Noc nad Wierzycią*, *Królewski Starogard*, *Światło Kociewia*, *O!WIDZ Light Fest*, *Chabry i Maki*), pływający pasek `.proto-picker`, wielka **DRUKOWANA** typografia dla daty, miejsca i nazwy wydarzenia oraz żywy pasek **Pulsu Kociewia**
- [`www19/js/slider.js`](www19/js/slider.js) + [`www19/js/institutions.js`](www19/js/institutions.js) — **Slider 3D Najbliższych Wydarzeń** (talia 3D plakatów, zegar odliczania `DNI:GODZ:MIN:SEK` na żywo, przejścia WAAPI z maskowaniem `blur`, gesty `1:1` i `0ms` na klawiaturze), wektorowa panorama zabytków Starogardu i Kociewia oraz **11 lokalnych instytucji z własnymi wektorowymi herbami** (`SCK`, `Kino Sokół`, `Miasto Starogard`, `Grodzisko Owidz`, `OSiR`, `SKS Kociewskie Diabły`, `MBP/ODK`, `Pelplin`, `CKiS Tczew`, `Zamek Gniew`, `Gminy Kociewia`)
- [`www19/js/app.js`](www19/js/app.js) — duplikowane zakładki kategorii `clip-path`, licznik społecznościowy **„🔥 Wybieram się!”**, losowanie wydarzeń **„🎲 Zaskocz mnie”**, błyskawiczna paleta poleceń **`Ctrl+K`** (`0ms`), szuflada **„Moja Trasa po Kociewiu”** (kalkulator budżetu, zbiorczy eksport `.ICS`, *drag-to-dismiss*) i powiadomienia *Sonner Toast*

### `www20/` — KOCIEWIETERAZ.PL: Nowoczesny Wygląd, Maksymalna Czytelność i Wyeksponowany Kalendarz (`www20/index.html`)

Nowoczesna przebudowa wizualna powstała bezpośrednio na bazie **`www18`** (100% zachowanych funkcjonalności i prawdziwych zescrapowanych danych, plakatów oraz treści z regionu), wykonana zgodnie z zasadami **`emilkowalski/skills`**:

- [`www20/index.html`](www20/index.html) + [`www20/event.html`](www20/event.html) — **wyeksponowany interaktywny Kalendarz Miesięczny z Agendą Wybranego Dnia** bezpośrednio na stronie głównej (`#kalendarz`), nowoczesny **Slider 3D Najbliższych Wydarzeń** (talia plakatów z podglądem kolejnego w głębi, połyskiem kursora i gestami `1:1`), pełny eksplorator 43 wydarzeń, mapa 14 gmin Kociewia oraz centrum wideo i plakatów
- [`www20/css/fonts.css`](www20/css/fonts.css) + [`www20/css/style.css`](www20/css/style.css) — krystalicznie czytelna typografia bezszeryfowa (`Plus Jakarta Sans` + `Geist` + `Geist Mono` `tabular-nums`), wysokokontrastowe motywy *Light* i *Dark* (WCAG AAA/AA), wyraźne boksy daty i miejsca na kartach wydarzeń oraz zero `transition: all`
- [`www20/js/slider.js`](www20/js/slider.js) + [`www20/js/app.js`](www20/js/app.js) — kierunkowe przejścia WAAPI z maskowaniem `blur`, duplikowane zakładki kategorii `clip-path`, płynne animacje filtrowania i zmiany dnia w kalendarzu, szuflada *Vaul* z gestem *drag-to-dismiss* oraz powiadomienia *Sonner Toast*

### `www21/` — KOCIEWIE ARENA & EVENTS: Całkowity Redesign — Modern Sports Magazine & Visual-First Event Portal (`www21/index.html`)

Całkowita metamorfoza wizualna i architektoniczna istniejącego portalu wydarzeń w estetyce **Modern Sports Magazine / Premium Event Portal / Visual-First Design** (*Mobile-First*, `360px`–`1440px+`):

- [`www21/index.html`](www21/index.html) + [`www21/wydarzenia/`](www21/wydarzenia/) (43 dedykowane podstrony landing page z pełnym **Open Graph** i JSON-LD `Event`) — wielkoformatowa sekcja Hero z paralaksą, sekcje *NAJBLIŻSZE WYDARZENIA*, *NAJWAŻNIEJSZE WYDARZENIA* (asymetryczne Bento), pełny kalendarz z paskiem graficznych dat, osadzony odtwarzacz wideo YouTube, ściana plakatów oraz sekcja promocyjna **SOCIAL MEDIA** (*Instagram, Facebook, YouTube, TikTok*)
- [`www21/css/fonts.css`](www21/css/fonts.css) + [`www21/css/style.css`](www21/css/style.css) — wyrazista typografia **DRUKOWANYMI LITERAMI** (`Oswald` + `Montserrat`) dla nagłówków, tytułów wydarzeń i graficznych dat oraz czytelny `Manrope` w treściach opisowych; zero inline CSS (`style="..."`), zero `transition: all`, pełna obsługa `prefers-reduced-motion`
- [`www21/js/share.js`](www21/js/share.js) + [`www21/assets/avif/`](www21/assets/avif/) + [`www21/assets/webp/`](www21/assets/webp/) — system udostępniania wydarzeń zastępujący pliki `.ICS` (**Facebook, WhatsApp, Messenger, Telegram, Skopiuj link, Web Share API**) oraz optymalizacja wszystkich 41 plakatów do formatów **AVIF** i **WebP**

### `www22/` — KOCIEWIE PULSE · SPORT & EVENT MAGAZINE: Emil Kowalski Mobile-Native & Design Engineering Redesign (`www22/index.html`)

Kompleksowy redesign portalu wydarzeń wykonany po pełnym audycie wg skilli **Emila Kowalskiego** (`emil-design-eng`, `mobile-native`, `apple-design`, `gestures`, `animate`, `choreograph`, `animation-performance`, `break-ui`, `web-quality`):

- [`www22/index.html`](www22/index.html) + [`www22/wydarzenia/`](www22/wydarzenia/) (43 statyczne strony landing page z pełnym **Open Graph** i `JSON-LD Event`) — pełnoekranowa scena Hero `100svh` z karuzelą `scroll-snap` i gestem swipe, sekcje *NAJBLIŻSZE WYDARZENIA*, *NAJWAŻNIEJSZE WYDARZENIA* (asymetryczne Bento), interaktywny repertuar z paskiem 14 miejscowości i duplikowanymi zakładkami `clip-path`, strefa wideo YouTube HD oraz sekcja **SOCIAL MEDIA** (*Instagram, Facebook, YouTube, TikTok*)
- [`www22/css/fonts.css`](www22/css/fonts.css) + [`www22/css/style.css`](www22/css/style.css) — 5 lokalnych krojów `.woff2` (`Bebas Neue`, `Oswald`, `Montserrat`, `Inter`, `Manrope`), rygorystyczne poprawki mobilne (`font-size: 16px` na polach formularzy przeciw auto-zoomowi w iOS Safari, `viewport-fit=cover` + `env(safe-area-inset-*)`, 100% reguł `:hover` wewnątrz `@media (hover: hover) and (pointer: fine)`, `overscroll-behavior: contain`, zero inline CSS i zero `transition: all`)
- [`www22/js/utils.js`](www22/js/utils.js) + [`www22/js/share.js`](www22/js/share.js) + [`www22/js/home.js`](www22/js/home.js) + [`www22/js/event-page.js`](www22/js/event-page.js) — izolowane arkusze `adoptedStyleSheets` (brak przeliczania zmiennych `:root` podczas scrolla), mobilne szuflady **Vaul** z przeciąganiem `1:1` (*Pointer Capture*, tłumienie gumowe i próg prędkości `> 0.11`), dolny dok akcji w strefie kciuka na stronach wydarzeń oraz 6-kanałowe udostępnianie bez `.ICS` (**Facebook, WhatsApp, Messenger, Telegram, Skopiuj link z Sonner Toast, Web Share API**)

### `www28/` — PRECIZION2026: strona twórcy YouTube (@PRECIZION2026) (`www28/index.html`)

Statyczna strona polskiego projektu muzycznego **PRECIZION music** (@PRECIZION2026) przygotowana po analizie kanału (30 publikacji: 29 utworów + 1 Short, playlista „Te Pierwsze”, start 31.05.2026) i 10+ serwisów twórców (mkbhd.com, aliabdaal.com, petermckinnon.com, loop.fans i in. — bez kopiowania). Zero frameworka, zero build-stepu, jedyna zależność dev to `jsdom`:

- [`www28/index.html`](www28/index.html) + [`www28/404.html`](www28/404.html) + [`www28/polityka-prywatnosci.html`](www28/polityka-prywatnosci.html) — Hero 100svh z kartą „Najnowsza premiera”, pasek tytułów, statystyki (liczniki tylko z realnych danych), *O twórcy*, *Najnowsze utwory* (sortowanie, „Załaduj więcej”, modal `youtube-nocookie.com` z iframe dopiero po kliknięciu), *Shorts* (karty 9:16, `scroll-snap`), *Galeria* (mozaika okładek + lightbox), *Projekty i współpraca*, *Social media* (tylko zweryfikowane profile), *Kontakt* (walidacja, tryb demo bez endpointu), stopka; SEO: canonical, Open Graph, Twitter Card, `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, Schema.org `MusicGroup`/`WebSite`/`WebPage`/`ItemList`
- [`www28/css/`](www28/css/) — 6 arkuszy (`variables`, `fonts`, `base`, `components`, `sections`, `responsive`), lokalne WOFF2 Oswald + Inter, breakpointy 380/520/768/1024/1280/1800, animacje tylko `transform`/`opacity`, zero inline CSS, zero `transition: all`, pełne `prefers-reduced-motion`
- [`www28/js/`](www28/js/) — moduły ES: `data/siteConfig.js` (jedyny plik konfiguracji treści), `services/youtube.js` (Data API v3 z kluczem albo migawka `videosSnapshot.js` — nigdy nie rzuca), 13 komponentów, narzędzia; `scripts/sync-youtube.mjs` odświeża dane z RSS (bez klucza) lub API, `scripts/check.mjs` + `scripts/smoke.test.mjs` to audyt i 51 testów dymnych (`npm run check`, `npm test`)
- Dane kanału pochodzą wyłącznie z publicznych stron YouTube (lista filmów, Shorts, playlisty, RSS); niepotwierdzone pozycje (e-mail, Instagram/TikTok/Facebook) są ukryte (`verified: false`) i czekają w konfiguracji — bez fikcyjnych materiałów

### `www31/` — REKSIO FIGHT TEAM: Kompleksowy Redesign — 8 Układów × 7 Motywów Kolorystycznych (`www31/index.html`)

Kompleksowa przebudowa oficjalnej strony **Stowarzyszenia REKSIO Fight Team Skarszewy** (licencjonowany klub PZKb, oddziały w Skarszewach i Starogardzie Gdańskim), oparta na zweryfikowanych danych klubowych, sylwetkach trenerów i 15 oryginalnych fotografiach z `www03/`:

- [`www31/index.html`](www31/index.html) + [`www31/js/data/club-data.js`](www31/js/data/club-data.js) — wspólna architektura treści (zero duplikacji danych i brak inline CSS) obsługująca **8 kompletnych układów funkcjonalnych** przełączanych bez przeładowania strony: `FIGHTER PREMIUM` (domyślny), `DARK COMBAT`, `MODERN SPORT`, `EDITORIAL MAGAZINE`, `IMMERSIVE CINEMATIC`, `URBAN STREET FIGHT`, `MINIMAL PRO` oraz `DYNAMIC ARENA`
- [`www31/css/themes.css`](www31/css/themes.css) + [`www31/css/layouts.css`](www31/css/layouts.css) — **7 kompletnych motywów kolorystycznych** (`BLACK & RED` domyślny, `BLACK & GOLD`, `DARK BLUE`, `GRAPHITE`, `WHITE & RED`, `MILITARY`, `PURPLE NEON` — łącznie **56 kombinacji układ × motyw**), dyskretny panel *Studio Wyglądu (8×7)* z miniaturami układów, próbkami barw, przyciskiem *Domyślny wygląd* oraz automatycznym zapisem w `localStorage`
- [`www31/js/modules/`](www31/js/modules/) + [`www31/assets/`](www31/assets/) — 10 sekcji (Hero, O klubie, Dyscypliny, Dlaczego my, Trenerzy Przemysław „Reksio” Rekowski i Marina Marzena Soczek, interaktywny Grafik Skarszewy + Starogard Gdański, Galeria z Lightboxem, Turnieje i Media, Kontakt z przełączalną mapą obu sal i formularzem zapisów, Stopka), płynne animacje GSAP + ScrollTrigger + Lenis z pełnym wsparciem `prefers-reduced-motion` oraz zoptymalizowane zasoby `.webp` + `.jpg/.png`

### `www32/` — KOCIEWIE LIVE: portal wydarzeń Kociewia — 8 układów × 7 motywów, kalendarz, mapa i dane (`www32/index.html`)

Nowa, samodzielna odsłona portalu wydarzeń dla Kociewia zbudowana na rzeczywistych danych z repozytorium (`www21`, `www23`, `www30`, `www31`) — bez backendu, bez frameworka i bez fikcyjnych wydarzeń:

- [`www32/index.html`](www32/index.html) + [`www32/404.html`](www32/404.html) — strona główna, wydarzenia z wyszukiwarką i wielokryterialnymi filtrami (kategoria, miasto, data, odbiorca, cena, tylko bezpłatne), kalendarz miesięczny, mapa, kategorie, miasta, źródła, aktualności, o portalu, kontakt i panel redakcyjny; routing hash (`#/wydarzenia`, `#/kalendarz`, `#/mapa`, `#/wydarzenie/<slug>`, `#/admin` itd.)
- [`www32/data/events.json`](www32/data/events.json) — **76 wydarzeń** (60 nadchodzących, 16 archiwalnych) z 16 kategorii i 15 miejscowości, każde z `sourceUrl`, współrzędnymi i statusem weryfikacji; brakujące godziny (13) i ceny (55) są oznaczone w interfejsie jako niepotwierdzone, a nie uzupełniane zgadywaniem; źródła zablokowane przez WAF/TLS opisano w [`www32/docs/DATA_SOURCES.md`](www32/docs/DATA_SOURCES.md)
- [`www32/css/`](www32/css/) + [`www32/js/`](www32/js/) — 8 kompletnych układów (`event-premium`, `modern-city`, `dark-nightlife`, `editorial-magazine`, `immersive-cinematic`, `local-community`, `minimal-pro`, `dynamic-discovery`) × 7 motywów (`midnight`, `sunset`, `forest`, `royal`, `light-premium`, `neon`, `warm-editorial`), przełączanych panelem „Wygląd” lub skrótami `Alt+1…8` / `Alt+T` i zapisywanych w `localStorage`; moduły ES bez build-stepu, vendored Leaflet 1.9.4, `prefers-reduced-motion`, skip link i pełna obsługa klawiatury
- [`www32/wydarzenia/`](www32/wydarzenia/) + [`www32/sitemap.xml`](www32/sitemap.xml) + [`www32/robots.txt`](www32/robots.txt) + [`www32/manifest.webmanifest`](www32/manifest.webmanifest) — **76 statycznych podstron** wydarzeń z canonical, Open Graph i JSON-LD `Event` (działających bez JS), sitemap bez adresów hash, robots i manifest PWA
- [`www32/scripts/`](www32/scripts/) — `check-data.mjs` (walidacja danych: 0 błędów), `build-pages.mjs` (regeneracja 76 podstron, sitemap, robots i manifestu) oraz `migrate-legacy.mjs` (migracja danych ze starszych wersji); pełna instrukcja utrzymania i rozwoju w [`www32/README.md`](www32/README.md)

### `LLGames/` — LLGames: prosta gra sandbox dla dzieci w stylu Toca Boca (`LLGames/index.html`)

Mała gra do zabawy w przeglądarce, bez przegrywania, bez czasu i bez reklam. Świat **Słoneczne Wzgórze** ma 4 obszary (Dom, Ogród, Miasteczko, Plaża) i **16 pomieszczeń**; w każdym jest 3–6 hotspotów, które wydają dźwięk, pokazują zdanie albo chowają przedmiot:

- [`LLGames/index.html`](LLGames/index.html) + [`LLGames/404.html`](LLGames/404.html) — hero z mapą świata, wybór jednej z 4 postaci, karty obszarów, instrukcja „Jak się bawić”, galeria 16 pomieszczeń oraz pełnoekranowy widok pomieszczenia (postać, dymek dialogowy, plecak na 5 przedmiotów, przyciski wyjść)
- [`LLGames/js/main.js`](LLGames/js/main.js) + [`LLGames/js/chr.js`](LLGames/js/chr.js) + [`LLGames/js/itm.js`](LLGames/js/itm.js) + [`LLGames/js/rms.js`](LLGames/js/rms.js) + [`LLGames/js/wld.js`](LLGames/js/wld.js) — warstwy danych i logika: wybór postaci, użycie przedmiotu z plecaka na hotspocie, graf przejść między pokojami, autozapis stanu w `localStorage`, dźwięki (pliki `.wav` + krótki syntezator Web Audio), `prefers-reduced-motion`, obsługa klawiatury i `Escape`
- [`LLGames/css/main.css`](LLGames/css/main.css) — płaski styl inspirowany Toca Boca: grube obrysy, paleta róż/turkus/żółty/fiolet, duże przyciski (min. 48 px), pełne RWD i tryb pełnoekranowy
- [`LLGames/chr/`](LLGames/chr/) + [`LLGames/rms/`](LLGames/rms/) + [`LLGames/itm/`](LLGames/itm/) + [`LLGames/ui/`](LLGames/ui/) + [`LLGames/snd/`](LLGames/snd/) — **64 grafiki SVG** (4 postacie × 4 emocje, 16 teł pomieszczeń 1600×1000, 20 ikon przedmiotów, ikony UI, mapa, favicon) i 8 dźwięków, generowane skryptem [`LLGames/tools/gen.py`](LLGames/tools/gen.py)
- [`LLGames/tools/smoke.mjs`](LLGames/tools/smoke.mjs) — test dymny w jsdom (**380 asercji**: kompletność plików, spójność danych, render list, kliknięcia w postać, „Zaczynamy”, hotspot, wyjście i „Wróć”); uruchomienie: `cd LLGames && npm install && npm test`, szczegóły w [`LLGames/README.md`](LLGames/README.md)
- Brief, z którego powstał projekt, leży w [`LLGames/PROMPT.md`](LLGames/PROMPT.md) — zawiera układ folderów (krótkie nazwy), opis świata, postaci, pomieszczeń i przedmiotów

### `www34/` — HANDLOWIEC PRO v2.1: multi-branżowy system SFA/CRM w terenie (`www34/index.html`)

Rozbudowany, mobilno-desktopowy pulpit pracy przedstawiciela handlowego w trasie, zbudowany bez build-stepu (HTML5 + CSS Variables + Vanilla JS ES modules, inline SVG, Service Worker PWA offline, niezależny zapis w `localStorage` dla każdej dziedziny):

- [`www34/js/domains.js`](www34/js/domains.js) — **6 gotowych profili branżowych** z szybkim przełącznikiem (`D`): **Sieć PLUS · Małe sklepy** *(domyślna: startery `1 zł = 1 dzień i 10 GB`, Plush `Milion Giga`, wymiana `3G→LTE/5G`, doładowania, Rejestrator SIM, POSM)*, **NORD-PAK B2B**, **FRESHLINE FMCG**, **SOLAR-POMORZE OZE**, **PORTO ROASTERY HoReCa**, **NORDMEDICA Pharma OTC** (auto-migracja v1 → `b2b-pack`)
- [`www34/index.html`](www34/index.html) + [`www34/sw.js`](www34/sw.js) — **11 widoków** (`#/pulpit`, `#/trasa`, `#/audyt`, `#/mapa`, `#/zadania`, `#/klienci`, `#/katalog`, `#/lejek`, `#/zamowienia`, `#/raporty`, `#/ustawienia`), lokalny sprite 65 ikon SVG, paleta **`Ctrl+K`**, skróty **`N`** / **`D`**, live timer check-in, wskaźnik online/offline i Service Worker PWA
- [`www34/js/route-plan.js`](www34/js/route-plan.js) + [`www34/js/views/route.js`](www34/js/views/route.js) — **rozwinięty moduł trasy v2.1**: silnik planu dnia (godziny przyjazdu, dojazdy, oczekiwanie, powrót do bazy, kilometrówka), diagnostyka planu (kolizje, godziny otwarcia, spóźnienia, długie odcinki, duplikaty), **tryb prowadzenia** (następny przystanek + nawigacja/check-in/raport), przeliczanie godzin, `±15 min`, kopiowanie i odwoływanie dnia, filtry przystanków, wydruk A4 dla kierowcy i eksport CSV, optymalizacja **NN + 2-opt**; planowanie dnia konfigurowalne w Ustawieniach
- [`www34/js/views/audit.js`](www34/js/views/audit.js) + [`www34/js/views/catalog.js`](www34/js/views/catalog.js) + [`www34/js/views/map.js`](www34/js/views/map.js) — **Audyt POSM / Perfect Store** (ważona checklista 100%, kontrola braków **OOS → sugerowane zamówienie**, bagażnik POSM, kompresowane zdjęcia JPEG offline, monitoring konkurencji), **Katalog SKU & koszyk z rabatami, VAT, prowizją i wydrukiem oferty A4/PDF**, **interaktywna mapa wektorowa SVG offline** (+ OpenStreetMap), optymalizator trasy GPS (*Nearest-Neighbor*) oraz **kilometrówka RP 2026** (`1,15` / `0,89` / `0,69` / `0,42 zł/km`)
- [`www34/css/`](www34/css/) — **3 motywy** (jasny, ciemny, **w słońcu AA+**) × **6 akcentów** (Plus Zielony `#007a3b`, Kobalt, Szmaragd, Miedź, Fiolet, Karmazyn) × **3 gęstości** (nowoczesny, kompaktowy, **terenowy ≥48 px**), kontrast WCAG AA ≥ 4.5:1, zero `transition: all`, `prefers-reduced-motion`, szablon wydruku `@media print` A4
- [`www34/tests/smoke.mjs`](www34/tests/smoke.mjs) + [`www34/RESEARCH.md`](www34/RESEARCH.md) — rozbudowany test integracyjny w `jsdom` + kontrole statyczne oraz udokumentowany research rynkowy (stan na grudzień 2026); uruchomienie: `cd www34 && npm install && npm test`. Pełna dokumentacja: [`www34/README.md`](www34/README.md)

**Podgląd lokalny:**

```bash
python3 -m http.server 8080
# http://localhost:8080/www01/
# http://localhost:8080/www02/
# http://localhost:8080/www03/
# http://localhost:8080/www04/
# http://localhost:8080/www05/
# http://localhost:8080/www06/
# http://localhost:8080/www07/
# http://localhost:8080/www08/joga.html
# http://localhost:8080/www09/joga.html
# http://localhost:8080/www11/
# http://localhost:8080/www13/
# http://localhost:8080/www14/
# http://localhost:8080/www15/
# http://localhost:8080/www16/
# http://localhost:8080/www17/  (lub pełny serwer Next.js + PostgreSQL 17: cd www17 && npm run start)
# http://localhost:8080/www18/
# http://localhost:8080/www19/
# http://localhost:8080/www20/
# http://localhost:8080/www21/
# http://localhost:8080/www22/
# http://localhost:8080/www28/   (audyt: cd www28 && npm run check && npm test)
# http://localhost:8080/www31/
# http://localhost:8080/www32/   (dane: cd www32 && node scripts/check-data.mjs)
# http://localhost:8080/www34/   (testy: cd www34 && npm install && npm test)
# http://localhost:8080/LLGames/  (testy: cd LLGames && npm install && npm test)
```

**Wdrożenie:** GitHub Pages (`main` + `/(root)`) — portfolio zbiorcze pod `/` oraz projekty dostępne pod ścieżkami `/www01/`–`/www07/`, `/www08/joga.html`, `/www09/joga.html`, `/www11/`, `/www13/`–`/www22/`, `/www28/`–`/www32/`, `/www34/` oraz gra `/LLGames/`.

## 1a. Skille growе (nowość)

Do katalogu `.agents/skills/` dołożone zostały skille do tworzenia gier z repozytorium
[`gamedev-skills/awesome-gamedev-agent-skills`](https://github.com/gamedev-skills/awesome-gamedev-agent-skills)
(commit `523eb36`, Apache-2.0), wpisane do `skills-lock.json` z sumami SHA-256:

| Skill | Zakres |
| --- | --- |
| `game-feel` | „juice”: screen shake, hit-stop, squash & stretch, knockback |
| `game-ui-ux` | HUD, menu, safe-area, fokus, czytelność w grze |
| `input-systems` | warstwa akcji i przypisań (klawiatura, dotyk, gamepad, rebinding) |
| `level-design` | blockout poziomu, metryki gracza, pacing |
| `save-systems` | zapis/odczyt stanu gry (wersjonowanie, migracje) |
| `create-game-assets` | budżety i pipeline assetów (webp/avif, nazewnictwo) |
| `platformer`, `puzzle` | szablony gatunkowe |
| `prototype-fast`, `game-jam` | szybki prototyp i domknięcie zakresu |

Linki w `.claude/skills/` działają jak dotychczas (symlinki do `.agents/skills/`).

### 1b. `warsaw-five-art` — kolejne grafiki w stałym stylu (własny)

Pierwszy **projektowy** skill w repo: pilnuje, żeby nowe grafiki do Warsaw Five wyglądały jak reszta
z `WARSAW-FIVE/assets/img/**` (98 plików), a nie jak osobna sesja.

| Plik | Zawartość |
| --- | --- |
| [`SKILL.md`](.agents/skills/warsaw-five-art/SKILL.md) | formaty klatek + rozmiary, konwencja nazw, czerwone linie, pipeline wpięcia, publikacja, pułapki |
| [`STYL.md`](.agents/skills/warsaw-five-art/STYL.md) | system wizualny: paleta w hexach, model światła, kamera, materiały, ton narracyjny |
| [`PROMPTY.md`](.agents/skills/warsaw-five-art/PROMPTY.md) | cztery bloki promptów do kopiowania (lokacja / scena / prop / portret) + **następne 10 grafik** z opisami |

Skrót: 1600×672 dla lokacji, scen i teł, 1408×768 dla propów, 768×1376 dla portretów głównej obsady;
noc w `#0a0c0f`–`#1b2a33` z jednym ciepłym światłem `#e5a340`; w grafice **nigdy** tekstu ani logo.

Skill jest podlinkowany w `.claude/skills/warsaw-five-art` i nie wymaga instalacji.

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

---

## 🎬 Portfolio wideo — „W Otchłani Pustki” (30 ujęć)

Kinomowa galeria 30 filmowych ujęć stworzonych wyłącznie z materiału źródłowego `w01`.

- **Podgląd online:** https://adrianmikigo-cloud.github.io/01/ujecia/
- **Wersja z katalogu głównego:** https://adrianmikigo-cloud.github.io/01/ujecia.html
- **Zawartość:** 30 plików `SHOT_01.mp4`–`SHOT_30.mp4`, `CONTACT_SHEET.jpg`, `SHOT_LIST.txt`, `SOURCE_TIMECODES.txt`.
- **Oryginały W01:** osobna sekcja z 8 niezmienionymi filmami z katalogu `w01/` oraz archiwum `W01_ORIGINALY.zip`. Bez BEST_SHOTS i bez montażu muzycznego.
- **Pobieranie:** pojedyncze ujęcia, oryginalne pliki W01 oraz pakiety ZIP w katalogu `ujecia/downloads/`.
- **Technologia:** statyczny HTML/CSS/JS, responsywna galeria, filtrowanie, wyszukiwarka, lightbox z odtwarzaniem i deep-linkami.

Katalog wynikowy: `WYNIKI_30_UJEC/` · Strona portfolio: `ujecia/`

---

## 🥊 Character reference — Łukasz „Lukas” Bielon (PRIME MMA)

Kompletny pakiet researchu i materiałów wizualnych: arkusz postaci A–G, animowane wersje arkuszy,
oryginalne zdjęcia źródłowe z provenance oraz 30 promptów i storyboardów do Google Flow.

- **Podgląd online:** https://adrianmikigo-cloud.github.io/01/PRIME_MMA_LUKASZ_BIELON/
- **Zawartość:** `CHARACTER_REFERENCE_SHEET.png` (4096 × 4096), panel A–G, animacje MP4/WebP 2.5D, plansza oryginałów R01–R04, `ORIGINAL_SOURCE_FILES.zip`, research, style guide, 30 promptów, 30 kart storyboardu, raport końcowy.
- **Oryginały:** cztery niezmienione miniatury researchowe z SHA-256 w `03_CHARACTER_SHEET/original_references/origin_manifest.json`; bez retuszu i bez generatywnej modyfikacji.
- **Pobieranie:** pojedyncze pliki oraz `PRIME_MMA_LUKASZ_BIELON_COMPLETE.zip` (pełny pakiet).
- **Status:** AI-assisted. Tożsamość, autorstwo, licencje i zgody **nie są potwierdzone**; sceny walki są inscenizacją, nie dokumentem.

Katalog: `PRIME_MMA_LUKASZ_BIELON/` · Wpis w katalogu portfolio i galerii multimediów jest generowany automatycznie.

---

## 🎞️ Image Studio — jedno zdjęcie, wiele stylów, 10 ujęć kamery

Lokalne studio obrazu: ze zdjęcia (miasto, ulica, budynek) powstają cztery interpretacje stylistyczne
oraz — w module **Cinema studio** — dziesięć filmowych ujęć kamery wyliczonych z jednego pliku.

- **Podgląd online:** https://adrianmikigo-cloud.github.io/01/IMAGE-STUDIO/ (wejście przekierowuje na build w `app/`)
- **Cinema studio:** https://adrianmikigo-cloud.github.io/01/IMAGE-STUDIO/app/#/cinema
- **Style:** fotorealizm, anime, rysunek (ink + akwarela), stylizowane 3D — osobne pliki, zachowane proporcje i perspektywa budynków.
- **10 ujęć kamery:** slow zoom in, extreme detail zoom, cinematic crop in, dolly in, pan to building, tilt up, window focus, parallax 2.5D, cinematic reveal, final hero shot — każde z własnym ruchem kamery, czasem trwania i easowaniem.
- **Edytor kadru:** zaznaczenie budynku, punkt ostrości, formaty 16:9 / 9:16 / 4:3 / 1:1, siatka i podgląd ruchu (24 fps).
- **15 efektów:** m.in. film grain, day-to-night, cinematic light, haze, depth of field, deszcz i motion blur — warstwa rysowana na canvasie.
- **Prompt pack:** każde ujęcie ma gotowy prompt do Google Flow (parametry kamery, skala, czas, easowanie) z kopiowaniem jednym kliknięciem.
- **Eksport:** 10 klatek PNG (prawdziwe kadry wycięte ze zdjęcia), prompty `.txt` i projekt `.json` w jednym ZIP.
- **Prywatność:** zdjęcia, projekty i prompty zostają w przeglądarce (IndexedDB); brak serwera i brak wysyłania plików.
- **Uczciwie:** studio **nie renderuje wideo** — animuje kamerę na zdjęciu, eksportuje kadry i pisze prompty do animacji w Google Flow.
- **Technologia:** React 19 + TypeScript (strict) + Vite 7, testy `npm test` (93 logiki + 70 DOM), build publikowany do `app/`.
- **Przykładowy projekt:** Pałac Kultury i Nauki w Warszawie — jedno zdjęcie źródłowe (`warsaw-city-centre`) i 10 ujęć wokół niego.

Katalog: `IMAGE-STUDIO/` · Build: `IMAGE-STUDIO/app/` · Wpis w katalogu portfolio generowany automatycznie.

---

## 🗺️ Planer trasy Google Maps — `tools/route-planner/`

Narzędzie Node (zero zależności), które samo przeszukuje **cały projekt** w poszukiwaniu adresów
(JSON, JS, HTML z JSON-LD), normalizuje je i łączy duplikaty, oznacza adresy niepełne
(bez numeru, tylko miejscowość, kilka ulic w jednym polu) i układa najkrótszą kolejność przejazdu
(NN + 2-opt z silnika `www34/js/route-plan.js`). Wynikiem jest raport z trasą, podsumowaniem,
tabelą adresów i gotowymi linkami Google Maps — z automatycznym podziałem na sekcje po 9 waypointów.

- **Start:** `node tools/route-planner/cli.mjs`
- **Raport:** `tools/route-planner/out/route.md` (+ `.json`, `.csv`)
- **Testy:** `node tools/route-planner/test.mjs` — 33 asercje
- **Dane:** wyłącznie adresy i współrzędne znalezione w projektach; dane DEMO odrzucane (`--demo` je włącza)
- **Uczciwie:** środowisko budujące raport nie ma dostępu do internetu, więc Google Geocoding/Directions
  nie były używane — km to szacunek drogowy (linia prosta × 1,26), a czas = km / prędkość.
  Linki `google.com/maps/dir/?api=1` działają w przeglądarce i tam Google przelicza realną trasę.

Katalog: `tools/route-planner/` · Szczegóły: `tools/route-planner/README.md`
