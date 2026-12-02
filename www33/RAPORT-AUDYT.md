# RAPORT AUDYTU — REKSIO FIGHT TEAM (`www33/`)

**Data:** 2 grudnia 2026 r.
**Zakres:** audyt istniejącej strony (katalog `www31/`), research źródeł, korekty merytoryczne, uporządkowanie hierarchii, testy.
**Zasada naczelna:** zachowanie istniejącej strony — bez przebudowy, bez zmiany układu, kolorystyki, typografii, animacji i funkcji.

---

## 0. Zabezpieczenie i sposób pracy

| Element | Stan |
|---|---|
| Kopia zapasowa przed zmianami | `.backups/www31-przed-audytem-2026-12-02.tar.gz` (4,99 MB) + `.backups/www31-przed-audytem-2026-12-02.sha256` |
| Katalog roboczy | `www33/` — kopia 1:1 `www31/` (weryfikacja `diff -rq`: brak różnic przed edycją) |
| Zmienione pliki | `js/data/club-data.js`, `js/modules/sections-renderer.js`, `js/modules/hero-renderer.js`, `js/config/design-config.js`, `css/components.css` (dopisane 1 komponent), `index.html` (meta), `README.md` |
| Pliki nietknięte | `css/base.css`, `css/layouts.css`, `css/themes.css`, `js/app.js`, `js/modules/interactions.js`, `js/modules/animations.js`, `js/modules/customizer.js`, `js/theme-init.js`, `js/vendor/*` |
| Zdjęcia | 0 nowych plików, 0 usuniętych plików — patrz §5 |

**Uwaga o „panelu administracyjnym”:** ta strona jest statyczna (moduły ES, bez backendu i bez CMS). Nie ma panelu administracyjnego ani bazy treści poza `js/data/club-data.js`. Jedyny panel „administracyjny” to nakładka **Studio Wyglądu (8 układów × 7 motywów)** — pozostała bez zmian.

**Uwaga o nazwie z zadania:** nazwa **„REKSIO TEAM FIGHT KLUB”** nie występuje w żadnym zweryfikowanym źródle. Oficjalna nazwa (rejestr klubów PZKb oraz rejestr stowarzyszeń powiatu starogardzkiego) to **Stowarzyszenie REKSIO Fight Team Skarszewy**, ul. Druha Grzybka 2, 83-207 Kokoszkowy. W serwisie pozostawiono nazwę oficjalną; wariant z zadania opisano w bloku źródeł jako niepotwierdzony.

---

## 1. Błędy znalezione w istniejącej wersji

| # | Błąd | Waga | Dowód |
|---|---|---|---|
| 1 | „zwycięzca turniejów **GROMDA 9, GROMDA 12**” — GROMDA 12 nie była turniejem Rekowskiego. Wygrał on tam **superwalkę** z Randaynem; turniej GROMDA 12 wygrał Dustin Rabiega | krytyczny (fałszywe osiągnięcie) | MMARocks (wyniki GROMDA 12), Super Sport, Tapology |
| 2 | Hero, opis klubu i ticker eksponowały GROMDA na równi z klubem („RING GROMDA”, „GROMDA 9 & 12 · FIGHT MODE 2”, trofeum GROMDA w sekcji „O klubie”) | wysoki (hierarchia) | przegląd kodu `club-data.js`, `hero-renderer.js` |
| 3 | Zdjęcie `galeria-mistrzostwa.jpg` opisane jako „**Młodzieżowe Mistrzostwa Polski Low Kick**”. W kadrze widać baner „Gmina Bartoszyce” i dyplom DFN z datą **02.12.2023** — to dekoracja Pucharu DFN w Bartoszycach | krytyczny (błędne przypisanie wydarzenia) | odczyt pliku + PZKb (Puchar DFN Bartoszyce 02.12.2023) |
| 4 | „sędzia **Giriewoj Sport**” oraz „**Giriewnoj** Sport” — ta forma nie istnieje; chodzi o **girevoy sport** (kettlebell sport). Samo sędziowanie nie ma potwierdzenia publicznego | średni | brak wyników w wyszukiwaniu; bio IG klubu nie wymienia sędziowania |
| 5 | „**18× Mistrz Polski**” prezentowane jako fakt, bez źródła i bez rozbicia na formuły/lata | wysoki (niepotwierdzone) | jedyne źródło: profil klubu i zrzutka.pl (2024) |
| 6 | „**Wyróżniony w plebiscycie Trener Roku 2025**” — potwierdzone jest wyłącznie **nominacja i głosowanie** (post klubu 20.02.2026), nie wynik | średni | Instagram klubu; wyniki plebiscytów Polska Press / Dziennik Bałtycki nie zawierają tego nazwiska |
| 7 | „**600+ obserwujących**” na Instagramie — stan faktyczny: **622** (2.12.2026) | niski | instagram.com/reksio_fight_team |
| 8 | Liczby odtworzeń rolek nieaktualne („25,4 tys.”, „17,7 tys.”) — faktycznie **25 621** i **17 874** | niski | Instagram (posty `DeJE0mpMOS1`, `DfXuM3sthBq`) |
| 9 | „wygrana **D. Trzebiatowskiego** w formule Full Contact” — brak jakiegokolwiek źródła zewnętrznego | wysoki (niepotwierdzone) | brak trafień w źródłach |
| 10 | Alt/tytuł zdjęcia `hero-ring.jpg` przypisywał kadr imiennie Rekowskiemu; w rzeczywistości nie da się potwierdzić tożsamości zawodników na kadrze z transmisji | średni (misattribution) | analiza obrazu + brak identyfikatorów |
| 11 | Tytuł rolki cytatem „Każdy trening przybliża Cię do wersji siebie…” nie odpowiada treści posta (post dotyczy przygotowań i podziękowań dla sponsorów) | średni | Instagram `DfXuM3sthBq` |
| 12 | „ponad **600 osób** w społeczności klubu” i kafelek „600+ OSÓB W SPOŁECZNOŚCI” — liczba bez źródła | średni | brak danych |
| 13 | Wyniki turniejowe bez dat i miejsc: Puchar DFN Susz (faktycznie **8–9.05.2026**), MP Kick Light Konin (**25–27.04.2025**) | niski | PZKb, Instagram klubu |
| 14 | `og:url` i `og:image` wskazywały katalog `www31/` mimo nowej lokalizacji | niski | `index.html` |
| 15 | Nazwa „MP PZKB” przy zdjęciu z DFN Bartoszyce oraz „RING GROMDA” przy zdjęciu, którego nie da się przypisać do konkretnej gali | średni | jak #3, #10 |

---

## 2. Informacje poprawione

| Miejsce | Przed | Po |
|---|---|---|
| Hero (opis) | „18× Mistrza Polski, medalisty MŚ, zwycięzcy GROMDA 9, GROMDA 12 i Fight Mode 2” | „brązowego medalisty MŚ WAKO 2005, zwycięzcy turnieju GROMDA 9 i walki na gali Fight Mode 2” |
| Hero slajd 02 | „RING GROMDA · Przemysław Rekowski w walce ringowej” | „RING · walka na gołe pięści w małym ringu — archiwalny kadr z gali GROMDA” |
| Sekcja „O klubie” (zdjęcie 2) | podpis „GROMDA 9 · GROMDA 12 · FIGHT MODE 2” | „GROMDA 9 — turniej · GROMDA 12 — superwalka” |
| Filary „Dlaczego my” | „18-krotny Mistrz Polski, medalista MŚ i triumfator GROMDA… sędzia Giriewoj Sport” | „brązowy medalista MŚ WAKO 2005, zwycięzca turnieju GROMDA 9 i walki na Fight Mode 2… licencjonowana instruktorka kettlebell i fitness” |
| Bio trenera | „zwycięzca turniejów GROMDA 9, GROMDA 12 oraz gali Fight Mode 2… Trener Roku 2025” | pełny, źródłowy opis kariery + jawne oznaczenie, że liczba 18 tytułów MP wymaga potwierdzenia dokumentacją PZKb |
| Marina Soczek | „sędzia Giriewoj/Giriewnoj Sport” (2 warianty pisowni) | „girevoy sport (kettlebell sport)”, informacja o sędziowaniu oznaczona jako dana klubu |
| Statystyki | 18× MP · 284 · 7 medali · 600+ osób | rekord GROMDA 5-2 · 284 (Puchar DFN Skarszewy 2023) · 7 medali (Susz 9.05.2026) · 622 obserwujących IG (2.12.2026) |
| Galeria — zdjęcie 3 | „Młodzieżowe Mistrzostwa Polski Low Kick” | „Dekoracja medalowa — Puchar DFN, Bartoszyce 2.12.2023” + nowy ALT |
| Galeria — zdjęcie 2 | imienne przypisanie kadru Rekowskiemu | neutralny opis kadru z transmisji |
| Galeria — zdjęcie dzieci | „z Przemysławem Rekowskim i Mariną Soczek” | „pod okiem trenerów klubu” (bez imiennego przypisania osób w tle) |
| Aktualności — Susz | „Puchar DFN Susz — 3 złote, 3 srebrne i brąz” | pełna data (8–9.05.2026), imiona i nazwiska medalistów, formuły, źródło |
| Aktualności — MP | „wicemistrzostwo i powołanie do Kadry” | „2. miejsce MP Kick Light, Konin 25–27.04.2025”; powołanie oznaczone jako wymagające komunikatu PZKb |
| Aktualności — gale | „Triumf na Fight Mode 2 i zwycięstwo w Full Contact (Trzebiatowski, Kozicki)” | precyzyjny wynik: Rekowski – Eryk Woś, TKO, runda 2, 1:08, 110 kg, Arena Legionowo 3.10.2026, plus walka wieczoru gali |
| Rolki | cytat nieodpowiadający postowi; miniaturki z GROMDA przy treści o Fight Mode | rzeczywisty temat rolki; miniaturki klubowe (`druzyna-worki`, `hero-team`) |
| Nawigacja | label „Turnieje i Media” | „Media” (zwolnione miejsce na nową pozycję „Kariera” bez przeładowania nagłówka) |
| Meta | `og:url`/`og:image` → `www31` | `www33` + opis uwzględniający karierę zawodową |

---

## 3. Informacje zweryfikowane (potwierdzone źródłami)

1. **Brązowy medal MŚ WAKO 2005 (Szeged), light contact, kat. 57 kg** — Wikipedia (W.A.K.O. World Championships 2005 – Szeged, tabela medalowa -57 kg), Kronika Sportu Polskiego 2005, relacja węgierska (półfinał z Debreczenim, dyskwalifikacja Rekowskiego).
2. **GROMDA 9 (10.06.2022) — zwycięstwo w turnieju 8 zawodników**: Morgan (TKO, kontuzja ręki, r2), Łapuć (TKO, r1), finał z Amirjanem (poddanie narożnika, r4).
3. **GROMDA 6 (17.09.2021)** — ćwierćfinał: wygrana z T. Kalinowskim (TKO, r2); półfinał: porażka z M. Wijasem (TKO, kontuzja kolana, r2).
4. **GROMDA 12 (03.03.2023)** — wygrana z R. Randaynem przez KO w 3. rundzie (0:20), **superwalka**; turniej wygrał D. Rabiega.
5. **GROMDA 14 (08.09.2023)** — porażka z Vasylem Halychem (TKO, kontuzja, r1). Rekord GROMDA: **5-2**.
6. **Fight Mode 2 (03.10.2026, Arena Legionowo)** — Rekowski pokonał Eryka Wosia przez TKO w 2. rundzie (1:08), karta wstępna, kat. 110 kg; 12 pojedynków w karcie; walka wieczoru Szadziński – Lombard.
7. **Fight Mode — formuła i organizacja**: walki na gołe pięści w heksagonie, PPV, bezpłatne studio + 3 walki na YouTube; gala FM1 — 23.05.2026, Poznań; operator F Mode Sp. z o.o.
8. **Rejestr PZKb**: „Stowarzyszenie REKSIO Fight Team Skarszewy”, reprezentant Przemysław Rekowski, ul. Druha Grzybka 2, 83-207 Kokoszkowy, tel. 507 730 970.
9. **Puchar DFN Skarszewy 15–16.09.2023**: organizatorzy (Federacja DFN, UM Skarszewy, Reksio Fight Team, GKK Duet, Pomorska Federacja Sportu), miejsce — Skarszewskie Centrum Sportu, ul. Kościerska 11D; patronat PZKb.
10. **Puchar DFN Susz 8–9.05.2026** + medaliści klubu (3 złote, 3 srebrne, 1 brąz) — zgodnie z postem klubu z 11.05.2026.
11. **Zajęcia w Starogardzie Gdańskim** — sala Centrum Psychologiczno-Pastoralnego „Więź”, ul. Wodna 4; boks/kickboxing dla dzieci i młodzieży oraz fitness kobiet (wtorki/czwartki) — komunikat „Więzi” (2024).
12. **Piotr Zakrocki — 2. miejsce MP Kick Light, Konin 25–27.04.2025** — podsumowanie roku klubu na Instagramie.

---

## 4. Nowe informacje dodane

- **Sekcja `#kariera` „Od maty PZKb do heksagonu Fight Mode”** (po galerii, przed „Media”):
  - **Fight Mode** — opis federacji, 4 karty faktów (formuła, organizator, gale, transmisje), karta wyniku FM2 z rywalem, metodą, rundą i czasem, dwa banery z linkami (oficjalna strona + YouTube), nota o prawach do zdjęć.
  - **GROMDA** (celowo niżej) — opis organizacji, **pełny rekord 5-2** z datami i metodami rozstrzygnięć, link do `gromda.tv`, nota o prawach do kadrów z transmisji.
  - **Blok źródeł** (`<details>`): 15 linków źródłowych + 7 pozycji ze statusem „wymaga potwierdzenia”.
- **Status prawny w kontakcie** — dodana siedziba stowarzyszenia (Kokoszkowy) obok nazwy i licencji PZKb.
- **Data i miejsce** przy wynikach turniejowych, liczba obserwujących z datą odczytu.
- **Doprecyzowanie formuły** „Fight Mode” (heksagon, bare knuckle, PPV, 12 walk na FM2) — czego wcześniej nie było w ogóle.

---

## 5. Zdjęcia — audyt i zmiany

**Nie dodano ani nie usunięto żadnego pliku graficznego.** Nie pobierano zdjęć z profili klubowych, Instagrama, Facebooka ani serwisów organizatorów — zgodnie z zasadą, że publiczny podgląd nie jest zgodą na ponowną publikację. Konsekwencja: **sekcja Fight Mode nie ma własnych zdjęć** (materiał organizatora), a miejsce na nie jest przygotowane i opisane w nocie.

| Działanie | Szczegóły |
|---|---|
| Poprawione opisy (ALT + podpisy) | 6 pozycji: kadr ringowy (2×), dekoracja DFN Bartoszyce, sekcja dziecięca, trofeum GROMDA, zdjęcie w „O klubie” |
| Usunięte błędne przypisania | „Młodzieżowe MP Low Kick” → Puchar DFN Bartoszyce; imienne wskazanie zawodnika na kadrze z transmisji → opis neutralny |
| Zmienione miniaturki | rolka 1 → `druzyna-worki` (temat: przygotowania), rolka 2 → `hero-team` (temat: podziękowania dla drużyny) — zamiast kadrów GROMDA przy treści o Fight Mode |
| Powtórzenia | brak duplikatów w galerii (8 kafli = 8 różnych plików); `hero-team` świadomie powtórzone w hero, panelu mobilnym, banerze FB i galerii jako zdjęcie wizytówkowe klubu; zredukowano powtórzenia `ring-widok-gora` i `reksio-puchar-gromda` w rolkach |
| Format i waga | każdy obraz w `.webp` + fallback `.jpg/.png`, `loading="lazy"`, `decoding="async"`, 25 bloków `<picture>`; największe pliki: `galeria-puchary-dfn` 2048×1536 (400 kB / 326 kB webp), `trenerzy-reksio-marina` 1290×1636 (450 kB / 361 kB webp) — proporcje zachowane, brak zniekształceń |
| ⚠️ Prawa do zdjęć | Kadry z GROMDA (`hero-ring`, `reksio-akcja-ring`, `ring-widok-gora`, `galeria-gromda-win`, `reksio-puchar-gromda`) to **stopklatki z transmisji GROMDA** (widoczne logo GROMDA TV / „Extreme Hobby”). Są materiałem organizatora — przed publikacją produkcyjną wymagana jest zgoda GROMDA. Oznaczono to w sekcji kariery. Rekomendacja: zastąpić oryginałami od klubu lub licencjonowanymi kadrami. |
| ⚠️ Zdjęcia z sali i turniejów | `hero-team`, `druzyna-worki`, `galeria-druzyna`, `galeria-dzieci`, `galeria-puchary-dfn`, `galeria-mistrzostwa`, `hero-gala`, `trenerzy-reksio-marina`, `reksio-profil` — pochodzą z materiałów klubu; wymagane pisemne potwierdzenie zgody osób na nich widocznych (wizerunek, w tym dzieci) przed publikacją produkcyjną. |

---

## 6. Źródła wykorzystane

**Oficjalne / rejestry**
- PZKb — rejestr klubów: https://pzkickboxing.pl/kluby/11
- PZKb — Puchar DFN Skarszewy 15–16.09.2023: https://pzkickboxing.pl/soi/377,puchar,dfn,k,fc,junior,ml,st,senior,oraz,lc,pf,kl,sc,kadet,ml,st,junior,senior,skarszewy.html
- PZKb — Puchar DFN Susz 8–9.05.2026: https://pzkickboxing.pl/soi/615,puchar,dfnlc,pf,sc,grappling,turniej,ogolnopolski,r,susz.html
- PZKb — kalendarium / wyniki: https://pzkickboxing.pl/wyniki
- Powiat Starogardzki — rejestr stowarzyszeń sportowych: https://powiatstarogard.pl/sport/stowarzyszenia-sportowe-powiatu-starogardzkiego-2/
- Centrum „Więź” — zajęcia w Starogardzie Gdańskim: https://centrumwiez.pl/nowe-zajecia-rekreacyjno-sportowe-w-starogardzie-gdanskim/
- Instagram klubu: https://www.instagram.com/reksio_fight_team/ · posty: `/p/DYMHSChjTB0/`, `/p/DeJE0mpMOS1/`, `/p/DfXuM3sthBq/`, `/p/DTYaAW0jSks/`

**Fight Mode**
- https://fightmode.tv/ · https://fightmode.tv/karta-walk · https://fightmode.tv/nabor · https://ppv.fightmode.tv/
- YouTube (studio + 3 walki FM2): https://www.youtube.com/watch?v=FpPnmDUjmvs

**GROMDA / wyniki**
- https://gromda.tv
- MMARocks: GROMDA 6, GROMDA 9, GROMDA 12 (wyniki i relacje)
- bokser.org (GROMDA 9, GROMDA 6), SportoweFakty (GROMDA 6), Super Sport (GROMDA 12), Tapology (profil zawodnika), strefamma.pl (rekord 5-2)

**MŚ 2005**
- Wikipedia — W.A.K.O. World Championships 2005 (Szeged): https://en.wikipedia.org/wiki/W.A.K.O._World_Championships_2005_(Szeged)
- Kronika Sportu Polskiego 2005 (medale MŚ): https://www.sportowahistoria.pl/index.php?subsite=&serwis=89
- Relacja węgierska (Szaku) — półfinał light contact -57 kg

**Plebiscyty (weryfikacja negatywna „Trener Roku 2025”)**
- Polska Press — laureaci 2025, Dziennik Bałtycki — 73. Plebiscyt Sportowy (Mariusz Baran)

---

## 7. Zmiany w kolejności sekcji

**Przed (układ domyślny `FIGHTER PREMIUM`):** O klubie → Dyscypliny → Dlaczego my → Trenerzy → Grafik → Galeria → Turnieje i Media → Kontakt

**Po (wszystkie 8 układów):** O klubie → Dyscypliny → Dlaczego my → Trenerzy → Grafik → Galeria → **Kariera (Fight Mode → GROMDA)** → Media → Kontakt

- Sekcja `kariera` jest dodana do `sectionOrder` **każdego** z 8 układów, więc nawigacja i stopka generują się spójnie (9 pozycji).
- W obrębie nowej sekcji **Fight Mode jest pierwszy**, **GROMDA dopiero pod nim** — dodatkowo oddzielona linią i nagłówkiem „GROMDA · archiwum”.
- GROMDA przestała być elementem pierwszego ekranu: usunięto etykietę „RING GROMDA” ze slajdu hero, usunięto z opisu klubu sformułowanie o „zwycięzcy GROMDA 12”, a trofeum GROMDA nie jest już głównym zdjęciem sekcji „O klubie” (pozostało jako zdjęcie drugorzędne z poprawnym podpisem). Sekcji nie usunięto — wszystkie materiały i odnośniki pozostały.
- Kolejność pozostałych sekcji w układach nietknięta (poza wstawieniem `kariera`).

---

## 8. Testy wykonane

| Test | Wynik |
|---|---|
| Składnia JS (`node --check`) — 11 plików źródłowych | ✅ bez błędów |
| Renderowanie sekcji w harnessie Node (podstawiony kontener DOM) | ✅ 9 sekcji: `o-klubie, dlaczego-my, treningi, trenerzy, grafik, galeria, kariera, aktualnosci, zapisy` |
| Spójność 8 układów: każdy `sectionOrder` → istniejąca sekcja + etykieta, brak duplikatów, 9 pozycji | ✅ 8/8 |
| Wyszukiwanie artefaktów `undefined` / `NaN` w wygenerowanym HTML | ✅ brak |
| Odwołania do plików w `assets/` (25 unikalnych, `src` + `srcset`) | ✅ 0 brakujących |
| Kompletność `<picture>`: `<source webp>` + `<img>` dla każdego obrazu | ✅ 25/25 |
| ALT dla wszystkich `<img>` w renderze | ✅ 100% |
| Linki wewnętrzne (`href="#…"`) → istniejące `id` | ✅ brak martwych zakotwień |
| HTTP 200 dla dokumentu, 4 arkuszy CSS, modułów JS i zasobów (`python -m http.server`) | ✅ 11/11 (404 dla nieistniejącej ścieżki — kontrola negatywna) |
| Responsywność | ✅ bez zmian w `layouts.css`/`base.css`; nowe klasy mają własny breakpoint 720 px (rekord walk przechodzi w układ jednokolumnowy); nawigacja mobilna generowana z tej samej tablicy |
| Wydajność | ✅ brak nowych zależności i plików; brak dodatkowych requestów; `loading="lazy"` zachowane |
| Formularz zapisów, Lightbox, filtr grafiku, przełącznik mapy, Studio Wyglądu (8×7), `localStorage` | ⚠️ **niezmienione w kodzie** i niekolidujące z nową sekcją; weryfikacja klikalna wymaga przeglądarki — lista do sprawdzenia w §10 |

**Ograniczenie środowiska:** w sandboxie nie ma przeglądarki (brak Chromium/Playwright), więc nie wykonano testów E2E ani pomiaru Lighthouse. Testy objęły statyczną analizę, renderowanie modułów i serwowanie HTTP. Podgląd na żywo: `http://localhost:8000/www33/`.

---

## 9. Informacje nadal wymagające potwierdzenia

1. **18 tytułów mistrza Polski** — potrzebny wykaz PZKb (lata, formuły, kategorie) albo kopia dokumentacji klubu.
2. **Wynik plebiscytu „Trener Roku 2025”** — potwierdzona tylko nominacja/głosowanie; brak wyniku w źródłach ogólnopolskich i pomorskich.
3. **Powołanie Piotra Zakrockiego do kadry narodowej PZKb** — wymaga komunikatu PZKb.
4. **Sędziowanie girevoy sport przez Marinę Soczek** — wymaga certyfikatu/rejestru.
5. **Godziny i dni treningów w grafiku** (17 jednostek, m.in. 09:00–15:00 treningi personalne, sobota 10:00–11:30) — grafik oznaczony jako orientacyjny; wymaga potwierdzenia przez trenera.
6. **Wygrana zawodowa D. Trzebiatowskiego (DFN, Full Contact)** — usunięta z prezentacji; brak źródła.
7. **Liczba 284 zawodników Pucharu DFN w Skarszewach** — dane klubu (zrzutka.pl, 2024); brak oficjalnego zestawienia PZKb.
8. **Prawa do zdjęć** — patrz §5 (GROMDA, wizerunki osób, w tym dzieci).
9. **Wiek/historia klubu (rok założenia)** — brak wiarygodnego źródła; nie dopisano.
10. **Nazwa „REKSIO TEAM FIGHT KLUB”** — brak potwierdzenia; używana jest nazwa oficjalna.

---

## 10. Ręczna lista kontrolna przed publikacją (5 minut)

1. Otwórz `www33/index.html` i przełącz **wszystkie 8 układów** oraz **7 motywów** — sprawdź, czy nowa sekcja „Kariera” wygląda poprawnie w każdym z nich.
2. Sprawdź nawigację desktopową przy szerokości ~1200 px (9 pozycji — czy nic się nie zawija).
3. Kliknij kafelek w grafiku → czy termin trafia do formularza; wyślij formularz (walidacja + toast).
4. Otwórz galerię (klawiatura ←/→, Esc, gesty) i Lightbox.
5. Przełącz mapę Skarszewy / Starogard Gdański.
6. Rozwiń blok „Źródła i informacje wymagające potwierdzenia”.
7. Sprawdź w konsoli brak błędów sieciowych (wszystkie zasoby lokalne + 2 CDN: Google Fonts).
