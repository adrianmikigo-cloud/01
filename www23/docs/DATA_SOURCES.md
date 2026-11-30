# Dokumentacja Źródeł Danych – WYDARZENIA KOCIEWIE (`/www23/`)

## 1. Zasada bezwzględnej uczciwości danych

Portal **WYDARZENIA KOCIEWIE** prezentuje **wyłącznie prawdziwe, zweryfikowane wydarzenia** pochodzące z oficjalnych instytucji kultury, sportu, samorządów i regionalnych redakcji Kociewia:
- **Zero zmyślonych wydarzeń, cen lub godzin**: Jeżeli organizator nie podał godziny rozpoczęcia lub ceny biletu (np. w rocznym kalendarzu PDF OSiR), w pliku `/data/events.json` pole przyjmuje wartość `null`, a interfejs wyświetla czytelny komunikat *„Sprawdź szczegóły na stronie organizatora”*.
- **Uczciwe rozróżnienie plakatu od fotografii miejsca**: Oryginalny plakat jest oznaczany jako **`PLAKAT`** wyłącznie wtedy, gdy źródło faktycznie go opublikowało (`posterLocal` lub `posterRemote`). Dla wydarzeń bez plakatu prezentowana jest prawdziwa fotografia danej miejscowości/obiektu z wyraźnym oznaczeniem **`FOT. REGIONU`**.
- **Jawny link źródłowy**: Każda karta wydarzenia i każda strona szczegółowa posiada bezpośredni link do oryginalnej publikacji (`sourceName` + `sourceUrl`) oraz listę źródeł potwierdzających (`additionalSources`) w przypadku złączenia duplikatów.

---

## 2. Wykaz przebadanych źródeł regionalnych

### A. Źródła obowiązkowe (aktywne i zintegrowane)

| Źródło | URL | Format danych | Polityka `robots.txt` | Zakres danych i uwagi techniczne |
|---|---|---|---|---|
| **Starogardzkie Centrum Kultury (SCK)** | `https://sck.starogard.pl/wydarzenia/` | WordPress HTML + podstrony szczegółowe | Dozwolone (`Disallow: /wp-admin/` tylko) | Wysokiej jakości plakaty (`wp-content/uploads`), dokładne daty, godziny, lokalizacje (Sala „Sokół”, Galeria A, Park Miejski) oraz linki biletowe (`sck.starogard.pl/kup-bilet/`). Ceny publikowane na wybranych podstronach. |
| **Kociewie24.eu – Kalendarz Wydarzeń** | `https://kociewie24.eu/kalendarz-wydarzen/` | Stronicowany katalog HTML (`page/1..5/`) + karty wydarzeń | Dozwolone (`Allow: /`) | Najszerszy agregator regionalny obejmujący Starogard Gdański, Tczew, Swarożyn, Pelplin, Gniew, Skarszewy, Skórcz, Świecie, Owidz, Zblewo, Kaliska, Osowo Leśne, Osiek, Starą Kiszewę i Smoląg. Podaje daty, godziny startu/końca i miniatury plakatów. |
| **Grodzisko Owidz (GOKiS)** | `https://owidz.pl/wydarzenia/` oraz `?ical=1` | WordPress *The Events Calendar* + kanał iCal | Dozwolone | Pełne opisy wydarzeń kulturalnych, jarmarków, festiwali i obrzędów słowiańskich wraz z plakatami i dokładnymi godzinami trwania. |
| **Miasto Starogard Gdański** | `https://starogard.pl/kalendarz-wydarzen/?view=list` | Miejski kalendarz HTML (widok listy `?view=list`) | Dozwolone | Parametr `?view=list` udostępnia pełne zestawienie wydarzeń miejskich SCK, Miejskiej Biblioteki Publicznej, ODK SM „Kociewie”, Muzeum Ziemi Kociewskiej i OSiR wraz z cenami wstępu tam, gdzie zostały podane. |
| **OSiR Starogard Gdański** | `https://osir.com.pl/wydarzenia/` + oficjalny harmonogram PDF | Strona HTML + roczny kalendarz imprez sportowych PDF | Dozwolone | Zawiera oficjalne daty dziennych i wielodniowych imprez biegowych, turniejów piłkarskich, sztuk walki i wydarzeń rekreacyjnych (często bez szczegółowych godzin startu – zachowane jako `null`). |

### B. Dodatkowe źródła z miast i gmin Kociewia (zintegrowane)

| Źródło | URL | Format danych | Zakres danych i uwagi techniczne |
|---|---|---|---|
| **Miejski Ośrodek Kultury w Pelplinie** | `https://mok.pelplin.pl/aktualnosci.xml` | Kanał RSS 2.0 XML + aktualności HTML | Wydarzenia kulturalne, Mikołajki, Orszak Trzech Króli, Finał WOŚP, koncerty i jarmarki w gminie Pelplin. |
| **Urząd Miejski w Czarnej Wodzie** | `https://czarna-woda.pl/` | Miejski moduł kalendarza HTML | Nadchodzące wydarzenia gminne, mikołajkowe, świąteczne i rekreacyjne z dokładnymi datami i godzinami. |
| **SKS Kociewskie Diabły Starogard Gdański** | `https://kociewskiediably.pl/` | Terminarz i zapowiedzi meczów HTML | Domowe mecze koszykarskie Pekao S.A. 1. Ligi Mężczyzn w Miejskiej Hali Sportowej im. Andrzeja Grubby wraz z linkami do `empikbilety.pl`. |
| **Gmina Skarszewy / Gmina Gniew / Gmina Zblewo** | `https://skarszewy.pl/`, `https://gniew.pl/`, `https://zblewo.pl/` | Aktualności samorządowe HTML + weryfikacja krzyżowa z `kociewie24.eu` | Portale publikują zapowiedzi głównie jako artykuły aktualności bez osobnego API kalendarzowego; wydarzenia z tych gmin są łączone i weryfikowane krzyżowo z regionalnym kalendarzem `kociewie24.eu`. |

---

## 3. Udokumentowane ograniczenia zewnętrznych serwerów

Podczas audytu technicznego stwierdzono, że cztery lokalne domeny:
- `https://ckis.tczew.pl/wydarzenia/` (Centrum Kultury i Sztuki w Tczewie),
- `https://fabrykasztuk.tczew.pl/` (Fabryka Sztuk w Tczewie),
- `https://cksit-swiecie.pl/` (Centrum Kultury, Sportu i Turystyki w Świeciu),
- `https://skorcz.pl/` (Urząd Miejski w Skórczu)

odrzucają automatyczne zapytania spoza zwykłej przeglądarki (zapora WAF / specyficzna konfiguracja TLS po stronie hostingu). Zgodnie z dobrymi praktykami web scrapingu **nie obchodzimy zabezpieczeń serwerów siłowo** — status tych źródeł zapisano jawnie w `/data/sources.json`, natomiast prawdziwe wydarzenia z Tczewa (w tym spektakle i koncerty w CKiS oraz wystawy w Fabryce Sztuk), Świecia i Skórcza pozyskano z otwartego agregatora regionalnego `kociewie24.eu`.

---

## 4. Proces aktualizacji, cache i deduplikacji

1. **Poszanowanie serwerów**: Skrypt `/scraper/scraper.js` sprawdza `robots.txt` przed odpytaniem domeny, stosuje opóźnienie `1200 ms` pomiędzy zapytaniami i zapisuje odpowiedzi w lokalnym katalogu `scraper/.cache/` (ważność cache: 6 godzin).
2. **Odporność na awarie**: Jeżeli którekolwiek źródło jest chwilowo niedostępne, skrypt **nigdy nie nadpisuje bazy pustą tablicą** — zachowuje wcześniej zweryfikowane rekordy w `/data/events.json`.
3. **Deduplikacja**: Moduł `/scraper/deduplicate.js` wykrywa to samo wydarzenie opublikowane jednocześnie na kilku portalach (porównując znormalizowany tytuł, datę rozpoczęcia i miejscowość lub specyficzny URL wydarzenia), scala uzupełniające się pola (np. cenę ze `sck.starogard.pl` i opis z `kociewie24.eu`) oraz dopisuje drugie źródło do tablicy `additionalSources`.
4. **Automatyzacja dla GitHub Pages**: Ponieważ GitHub Pages serwuje statyczne pliki, przeglądarka użytkownika pobiera wyłącznie gotowy plik `/data/events.json`. Cykliczną aktualizację danych można uruchamiać lokalnie (`npm run scrape`) lub automatycznie co 12 godzin poprzez załączony workflow GitHub Actions (`scraper/github-workflow-scrape-events.yml`).
