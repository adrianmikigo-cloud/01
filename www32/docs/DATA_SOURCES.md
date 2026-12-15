# KOCIEWIE LIVE — dane i źródła

Portal jest statyczny. Wszystkie treści pochodzą z plików w `data/` i są wczytywane
przez `js/core/data.js`. Nie ma backendu, bazy danych ani panelu logowania.

## Pliki danych

| Plik | Zawartość | Uwagi |
| --- | --- | --- |
| `data/events.json` | 51 aktualnych wydarzeń (migracja z `www23` + odświeżanie źródeł) | model: id, slug, daty, źródło, współrzędne, status |
| `data/categories.json` | 16 kategorii + grupy, kolory, ikony | `label` do wyświetlania, `group` do katalogu |
| `data/locations.json` | 15 miejscowości Kociewia | współrzędne, zabytki, opis |
| `data/sources.json` | 18 źródeł bezpośrednich + jedno źródło pośrednie | zasięg, typy, wiarygodność, kontrola |
| `data/news.json` | 5 aktualnych materiałów redakcyjnych | własne zapowiedzi + link do źródła |
| `data/config.json` | konfiguracja portalu | nawigacja, URL, domyślny wygląd |
| `data/reviews/` | zbiory zatwierdzone edytorsko (`*-editorial-review-*.json`) | artefakty robocze; nie zmieniają `events.json` |

## Zasady

1. **Każde wydarzenie ma źródło** (`sourceUrl`, `sourceName`) i datę kontroli (`verifiedAt`).
2. **Nie wymyślamy danych.** Brak godziny, ceny lub współrzędnych zostaje brakiem;
   interfejs pokazuje „Sprawdź szczegóły u organizatora”.
3. **Treść pochodzi z oryginalnej strony wydarzenia.** Scraping przechodzi przez
   link `STRONA WYDARZENIA` / `sourceUrl`, a nie przez nawigację, paski boczne ani
   polecane wydarzenia. Pełny tekst trafia najpierw do kolejki ręcznej akceptacji;
   `shortDescription` i `description` pozostają polami katalogu, a link do oryginału
   jest zawsze widoczny.
4. **Statusy:** `scheduled` (zaplanowane), `cancelled` (odwołane). Faza
   (`upcoming` / `ongoing` / `past`) liczona jest z daty i strefy Europe/Warsaw.
5. **Archiwum jest usuwane przy odświeżaniu.** Wydarzenia, których `endDate`
   (lub `startDate` przy braku końca) jest wcześniejsza niż bieżąca data w strefie
   Europe/Warsaw, są usuwane z aktywnego katalogu wraz z osieroconymi stronami
   i powiązanymi danymi pochodnymi. Wydarzenia trwające pozostają w katalogu.

## Źródła bezpośrednie

- Starogardzkie Centrum Kultury — https://sck.starogard.pl/wydarzenia/
- Kociewie24.eu (LOT Kociewie) — https://kociewie24.eu/kalendarz-wydarzen/
- GOKiS Grodzisko Owidz — https://owidz.pl/wydarzenia/ (+ iCal)
- Urząd Miasta Starogard Gdański — https://starogard.pl/kalendarz-wydarzen/?view=list
- OSiR Starogard Gdański — https://osir.starogard.pl/
- Miejski Ośrodek Kultury w Pelplinie — https://mok.pelplin.pl/ (+ RSS)
- Gmina Czarna Woda — https://czarna-woda.pl/wydarzenia/lista
- SKS Kociewskie Diabły — https://kociewskiediable.pl/
- Gmina Skarszewy — https://skarszewy.pl/
- Urząd Gminy Tczew — https://gmina-tczew.pl/kalendarz-wydarzen/
- Gmina Pelplin — https://pelplin.pl/wydarzenia
- Gmina Gniew — https://gniew.pl/
- Gmina Kaliska — https://kaliska.pl/wydarzenia/lista
- Centrum Kultury w Świeciu — https://ckswiecie.eu/wydarzenia/kalendarz
- Centrum Sportu i Rekreacji w Świeciu — https://csirswiecie.pl/wydarzenia/
- Galeria Neptun (prywatne centrum handlowo-rozrywkowe) — https://www.galeria-neptun.eu/kategoria/aktualnosci/
- Biletyna (publiczne wydarzenia biletowane) — https://biletyna.pl/Starogard-Gdanski i https://biletyna.pl/Tczew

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

## Szczegóły wydarzeń i grafiki

W panelu `#/moderacja` można edytować kandydatów i ich linki, a także uruchomić scraper bezpośrednio, gdy panel działa przez lokalny serwer redakcyjny. W GitHub Actions → **Scrape event feeds** → **Run workflow** wybierz źródło lub wklej link z portalu w pole `event`. Link ma pierwszeństwo przed wyborem kanału. GitHub Pages jest statyczny i nie wykonuje zadań scrapera; w tym trybie użyj GitHub Actions i wczytaj pobrany `latest.json`. Scraper wyszukuje wpis w `events.json` i odwiedza jego `sourceUrl`, a nie kopię na GitHub Pages. Obsługiwane są tylko aktywne adaptery. Lokalnie (Node 22, z katalogu repozytorium):

```sh
python3 -m venv .venv
.venv/bin/pip install -r www32/scripts/scrapling-requirements.txt
SCRAPLING_PYTHON="$PWD/.venv/bin/python" npm run moderation --prefix www32/scripts
# otwórz http://localhost:4173/#/moderacja
# wybierz źródło albo wpisz slug/link i naciśnij Uruchom scraper
```

- Scrapling nie uruchamia JavaScriptu w tej konfiguracji i nie korzysta z funkcji stealth ani omijania zabezpieczeń. Kalendarz: do 5 stron po linkach „następna”; wzorce adresów listy, wydarzeń i paginacji są określone per źródło. Wszystkie adaptery: do 50 różnych stron szczegółowych na źródło. Głębokość to lista → bezpośrednia strona wydarzenia (1 klik dalej); parser sprawdza na niej HTML, JSON-LD, metadane, obraz główny i galerię. Nie uruchamia JavaScriptu ani nie wchodzi w profile społecznościowe, formularze zakupu czy kolejne zewnętrzne odnośniki. Braki w trybie pojedynczego wydarzenia uzupełnia z istniejącego wpisu.
- `images`: do 12 linków HTTPS na wydarzenie. Podczas scrapowania całego źródła, pojedynczego wydarzenia lub odświeżania katalogu pobierane są maksymalnie 3 najlepsze obrazy z tej samej domeny źródłowej (najpierw obraz z JSON-LD/OG, potem grafiki strony), z kontrolą `robots.txt`; pliki trafiają do `images/` obok JSON. `downloads` wskazuje zapisany plik albo powód pominięcia, `detailError` — problem z odczytem strony. Grafiki z CDN/innych domen pozostają linkami i nie są pobierane.
- Kaliska: kalendarz obejmuje również prace samorządu, a grafiki na zewnętrznym CDN pozostają linkami. CK Świecie: redakcja weryfikuje dostępność publiczną. CSiR Świecie: z powodu obserwowanych rozbieżności dat kalendarza i opisu scraper pozostawia daty źródłowe puste — redakcja musi je potwierdzić; lista może zawierać wydarzenia archiwalne.
- Lista aktualności Galerii Neptun obejmuje również promocje sklepów; scraper stosuje filtr tytułów zdarzeń, a redakcja nadal weryfikuje każdy kandydat (zwłaszcza datę i dostępność publiczną). Biletyna dostarcza dodatkowe listy komercyjnych wydarzeń ze Starogardu i Tczewa; strony zdarzeń bywają powielone w kanałach organizatorów, dlatego deduplikacja pozostaje ręczna. Nie dodano prywatnych restauracji, których aktualne wpisy dotyczyły wyłącznie rezerwacji imprez zamkniętych albo wydarzeń przeszłych; wydarzenia lokali publikowane publicznie są już syndykowane w Kociewie24.
- W `#/moderacja` rozwiń **Grafiki ze źródła**. Sprawdź treść i prawa do wykorzystania plików przed ręcznym dodaniem ich do galerii. Ręcznie zmienione pola są oznaczane i zachowywane przy ponownym imporcie tej samej kolejki w tej przeglądarce.

## Ograniczenia

- Dane główne są migawką; scraper zbiera wyłącznie kanały jawnie włączone w `sources.json` (obecnie 14 adapterów: Kociewie24, SCK Starogard, UM Starogard, GOKiS Owidz, MOK Pelplin, Gmina Pelplin, Gmina Tczew, Czarna Woda, Galeria Neptun, Biletyna dla Starogardu i Tczewa, Gmina Kaliska, Centrum Kultury w Świeciu oraz CSiR Świecie).
- Scraper można uruchomić przyciskiem w panelu działającym przez lokalny serwer albo w przeglądarce GitHub: repozytorium → Actions → Scrape event feeds → Run workflow. Po zakończeniu pobierz artefakt `scrape-inbox-latest` i rozpakuj `latest.json`. Alternatywnie lokalnie: `.venv/bin/python www32/scripts/scrapling_scraper.py`; dla jednego źródła dodaj `--source owidz` lub `--source mok-pelplin`.
- Aby ponownie pobrać treść i grafiki z bezpośrednich stron wydarzeń podanych w istniejącym `events.json`, uruchom workflow z zaznaczonym `catalog_details` albo lokalnie `.venv/bin/python www32/scripts/scrapling_scraper.py --catalog-details`. Tryb pomija adresy kalendarzy, plików PDF/XML oraz strony spoza aktywnych źródeł i ich wzorców URL. Wynik trafia wyłącznie do kolejki `pending`, `autoPublish: false`; dane wydarzeń nadal wymagają ręcznego sprawdzenia.
- `data/source-event-media-review.json` zawiera niezatwierdzone propozycje obrazów ze stron źródłowych — także grafiki z paneli bocznych i polecanych wpisów. Uruchom ręczny workflow z `catalog_details` oraz `publish_media_review` na gałęzi roboczej, a następnie scal PR, aby opublikować kolejkę w podglądzie `source-media-review.html`. Podgląd pozwala zaznaczyć obrazy i wyeksportować JSON; zaznaczenia są lokalne dla przeglądarki i same niczego nie publikują.
- `data/source-event-text-review.json` zawiera pełny tekst artykułu pobrany ze strony wydarzenia, bez limitu 6 000/12 000 znaków. Wygeneruj go opcją `publish_text_review`, a następnie sprawdź i przeredaguj go na wspólnej stronie `event-review.html` (wydarzenie + obrazy + tekst). Zaznaczenia i edycje zostają lokalnie w przeglądarce; nic nie jest publikowane automatycznie.
- `data/source-event-media.json` i `data/source-event-text.json` są zatwierdzonymi listami. Dołączaj tam wyłącznie pozycje zaakceptowane redakcyjnie. Identyczny `sourceUrl` jest wymagany; obrazy muszą dodatkowo być HTTPS i z tej samej domeny.
- Kandydaci zapisują się do `www32/data/scrape-inbox/latest.json`, katalog jest ignorowany przez Git i nie trafia do Pages. W panelu Admin zaimportuj plik, oznacz kandydatów jako zaakceptowanych do dalszej redakcji lub odrzuconych i wyeksportuj zaakceptowaną listę. Decyzje są lokalne dla przeglądarki; zaakceptowanie nie publikuje wpisu. Każdy kandydat wymaga kontroli daty, miejsca, źródła i deduplikacji przed przygotowaniem pełnego rekordu `events.json`.
- Aktywne źródła HTML dodane po weryfikacji kalendarzy i reguł `robots.txt`: SCK i UM Starogard, Urząd Gminy Tczew, Gmina Pelplin oraz Czarna Woda. KCK Pelplin, CKIBP Gniew i CKiS Tczew pozostają na razie nieaktywne: strony nie udostępniają listy linków w statycznym HTML lub automatyczny dostęp był niedostępny; nie uruchamiamy obchodzenia blokad.
- Scrapling (Python, standardowy Fetcher HTTP) sprawdza `robots.txt`, ogranicza zapytania i przekierowania do HTTPS oraz hosta danego źródła, ma timeout i odrzuca odpowiedzi powyżej 4 MiB po ich pobraniu. Nie omija WAF, nie pobiera stron blokujących automatyczny dostęp i nie publikuje danych automatycznie.
- Scrapling można testować offline: `.venv/bin/python www32/scripts/test_scrapling_scraper.py`. Starszy skrypt Node pozostaje w repozytorium wyłącznie jako kod historyczny — workflow i panel uruchamiają Scrapling.
- Panel redakcyjny zapisuje szkice w `localStorage` — nie publikuje ich.
- Publikacja wymaga uprawnień do repozytorium GitHub; w kodzie nie ma żadnych sekretów.
