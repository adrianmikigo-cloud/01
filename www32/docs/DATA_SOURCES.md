# KOCIEWIE LIVE — dane i źródła

Portal jest statyczny. Wszystkie treści pochodzą z plików w `data/` i są wczytywane
przez `js/core/data.js`. Nie ma backendu, bazy danych ani panelu logowania.

## Pliki danych

| Plik | Zawartość | Uwagi |
| --- | --- | --- |
| `data/events.json` | 76 wydarzeń (migracja z `www23`) | model: id, slug, daty, źródło, współrzędne, status |
| `data/categories.json` | 16 kategorii + grupy, kolory, ikony | `label` do wyświetlania, `group` do katalogu |
| `data/locations.json` | 15 miejscowości Kociewia | współrzędne, zabytki, opis |
| `data/sources.json` | 11 źródeł + jedno źródło ograniczone | zasięg, typy, wiarygodność, kontrola |
| `data/news.json` | 9 materiałów redakcyjnych | własne zapowiedzi + link do źródła |
| `data/config.json` | konfiguracja portalu | nawigacja, URL, domyślny wygląd |

## Zasady

1. **Każde wydarzenie ma źródło** (`sourceUrl`, `sourceName`) i datę kontroli (`verifiedAt`).
2. **Nie wymyślamy danych.** Brak godziny, ceny lub współrzędnych zostaje brakiem;
   interfejs pokazuje „Sprawdź szczegóły u organizatora”.
3. **Nie kopiujemy opisów w całości.** `shortDescription` i `description` to własne
   podsumowania; link do oryginału jest zawsze widoczny.
4. **Statusy:** `scheduled` (zaplanowane), `cancelled` (odwołane). Faza
   (`upcoming` / `ongoing` / `past`) liczona jest z daty i strefy Europe/Warsaw.
5. **Archiwum** nie znika z bazy — jest filtrowane w widokach.

## Źródła bezpośrednie

- Starogardzkie Centrum Kultury — https://sck.starogard.pl/wydarzenia/
- Kociewie24.eu (LOT Kociewie) — https://kociewie24.eu/kalendarz-wydarzen/
- GOKiS Grodzisko Owidz — https://owidz.pl/wydarzenia/ (+ iCal)
- Urząd Miasta Starogard Gdański — https://starogard.pl/
- OSiR Starogard Gdański — https://osir.starogard.pl/
- Miejski Ośrodek Kultury w Pelplinie — https://mok.pelplin.pl/ (+ RSS)
- Gmina Czarna Woda — https://czarnawoda.pl/
- SKS Kociewskie Diabły — https://kociewskiediable.pl/
- Gmina Skarszewy — https://skarszewy.pl/
- Gmina Gniew — https://gniew.pl/

## Źródła ograniczone

`ckis.tczew.pl`, `fabrykasztuk.tczew.pl`, `cksit-swiecie.pl`, `skorcz.pl` blokowały
automatyczny dostęp (WAF/TLS). Ich wydarzenia trafiają do bazy przez kociewie24.eu
i są oznaczone jako źródło pośrednie (`ograniczone-zrodla-zewnetrzne`).

## Dodawanie wydarzenia

1. Otwórz `index.html#/admin` i wypełnij formularz szkicu (dane tylko ze źródła).
2. Skopiuj JSON, dodaj do `data/events.json` z unikalnym `id` i `slug`.
3. Uruchom `node www32/scripts/check-data.mjs`.
4. Uruchom `node www32/scripts/build-pages.mjs` (statyczne karty + sitemap).
5. Commit/push na `main`; GitHub Pages publikuje katalog `www32/`.

## Ograniczenia

- Dane główne są migawką; scraper zbiera wyłącznie kanały jawnie skonfigurowane w `sources.json` (obecnie iCal Owidz i RSS MOK Pelplin).
- Możesz uruchomić scraper w przeglądarce GitHub: repozytorium → Actions → Scrape event feeds → Run workflow. Po zakończeniu pobierz artefakt `scrape-inbox-latest` i rozpakuj `latest.json`. Alternatywnie lokalnie: `node www32/scripts/scrape-feeds.mjs`; dla jednego źródła dodaj `--source owidz` lub `--source mok-pelplin`.
- Kandydaci zapisują się do `www32/data/scrape-inbox/latest.json`, katalog jest ignorowany przez Git i nie trafia do Pages. W panelu Admin zaimportuj plik, oznacz kandydatów jako zaakceptowanych do dalszej redakcji lub odrzuconych i wyeksportuj zaakceptowaną listę. Decyzje są lokalne dla przeglądarki; zaakceptowanie nie publikuje wpisu. Każdy kandydat wymaga kontroli daty, miejsca, źródła i deduplikacji przed przygotowaniem pełnego rekordu `events.json`.
- Scraper sprawdza `robots.txt`, ogranicza zapytania do HTTPS i hosta danego źródła, ma timeout oraz limit odpowiedzi 4 MiB. Nie omija WAF, nie pobiera stron blokujących automatyczny dostęp i nie publikuje danych automatycznie.
- Parsery można testować offline: `node www32/scripts/test-scrape-feeds.mjs`.
- Panel redakcyjny zapisuje szkice w `localStorage` — nie publikuje ich.
- Publikacja wymaga uprawnień do repozytorium GitHub; w kodzie nie ma żadnych sekretów.
