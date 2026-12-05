# RAPORT TESTÓW — OPEN KNOWLEDGE HUB

**Data:** 2026-12-05  
**Zakres:** katalog, logika, interfejs, trwałość danych, import/eksport, upload, responsywność i obrona przed fikcyjnymi wynikami API.

## 1. Wynik końcowy

| Test | Wynik | Szczegóły |
|---|---|---|
| Walidacja katalogu | **PASS** | 98 źródeł, 13 kategorii, 31 API, 13 adapterów, 14 testerów |
| Testy jednostkowe | **17/17 PASS** | Node test runner |
| Składnia JS | **PASS** | `node --check` dla wszystkich modułów |
| Test przeglądarkowy | **39/39 PASS** | Chromium headless, Puppeteer |
| Błędy strony | **0** | Brak wyjątków JS |
| Błędy aplikacji w konsoli | **0** | Po odseparowaniu zablokowanych żądań sieciowych |
| RWD 375 px | **PASS** | `overflow=0px`, menu mobilne otwiera się |
| Zrzuty ekranu | **PASS** | Desktop i mobile wygenerowane z działającej aplikacji |

**Ostrzeżenia katalogu:** 44, głównie licencje mieszane. Są oczekiwane i widoczne w raporcie walidatora.

## 2. Polecenia

```bash
cd open-knowledge-hub
npm run check
npm test
find js -name '*.js' -print0 | xargs -0 -n1 node --check
python3 -m http.server 8080 --bind 0.0.0.0
# w drugim terminalu:
AWS_EXECUTION_ENV=AWS_Lambda_nodejs22.x node scripts/browser-test.mjs
```

Raport maszynowy: [`browser-test-report.json`](./browser-test-report.json).

## 3. Walidacja katalogu

Walidator sprawdza:

- unikalne ID źródeł i API;
- poprawne protokoły HTTP/HTTPS;
- znane kategorie i identyfikatory licencji;
- zgodność adapterów Live Search;
- poprawność publicznych testerów;
- istnienie źródeł używanych przez seedy;
- minimalną kompletność katalogu.

Wynik:

```text
Katalog przeszedł walidację.
Źródła: 98
Kategorie: 13
API: 31
Publiczne testery: 14
Adaptery live search: 13
Ostrzeżenia: 44
```

Ostrzeżenia nie są traktowane jako błędy krytyczne, ponieważ wiele bibliotek rzeczywiście ma różne licencje dla metadanych, kodu, obrazów i modeli. Wymagają one decyzji przy konkretnym obiekcie.

## 4. Testy jednostkowe

| # | Test | Wynik |
|---|---|---|
| 1 | Normalizacja URL: hash, slash, wielkość ścieżki, odrzucenie `javascript:` i credentials | PASS |
| 2 | Escapowanie HTML | PASS |
| 3 | Tokenizacja polskich znaków i `ł` | PASS |
| 4 | CSV round-trip: przecinki, cudzysłowy, nowe linie | PASS |
| 5 | Fraza w cudzysłowie jako całość | PASS |
| 6 | Polskie synonimy angielskich danych | PASS |
| 7 | Filtry kategorii, licencji i API | PASS |
| 8 | Stabilne sortowanie alfabetyczne | PASS |
| 9 | Atrybucja CC BY | PASS |
| 10 | Nieznana licencja bez badge `verified` | PASS |
| 11 | Asystent rozpoznaje grę i Three.js | PASS |
| 12 | Asystent rozpoznaje historię i archiwa | PASS |
| 13 | Seedy odwołują się do istniejących źródeł | PASS |
| 14 | Tester API konstruuje tylko dozwolony URL | PASS |
| 15 | Obecność wymaganych źródeł referencyjnych | PASS |
| 16 | Slugify z polskimi znakami | PASS |
| 17 | Cache wyników Live Search bez dodawania do katalogu | PASS |

## 5. Testy przeglądarkowe

Scenariusz uruchamia prawdziwą aplikację na statycznym serwerze i wykonuje:

1. Render dashboardu.
2. Sprawdzenie, że licznik katalogu wynosi 98.
3. Otwarcie overview i wszystkich 13 kategorii.
4. Otwarcie API Explorer, Discover, License Checker, Collections, Projects, Assets, Assistant, Settings, Search.
5. Otwarcie karty Wikipedii.
6. Wyszukiwanie lokalne `historia`.
7. Próba rzeczywistego zapytania Wikipedia.
8. Dodanie Wikipedii do ulubionych i sprawdzenie UI.
9. Sprawdzenie ulubionego w menedżerze kolekcji.
10. Utworzenie kolekcji testowej.
11. Dodanie własnego zasobu.
12. Import JSON z fixture.
13. Eksport JSON i potwierdzenie pobrania pliku.
14. Upload pliku tekstowego.
15. Podgląd uploadniętego pliku.
16. Uruchomienie publicznego API Testera.
17. Rekomendacja Three.js przez asystenta.
18. Render dashboardu na 1440 px i zrzut pełnej strony.
19. Render na 375 px, brak overflow, otwarcie menu i zrzut.
20. Kontrola błędów strony i konsoli.

### Wynik

```text
39 passed
0 failed
```

## 6. Rzeczywiste API w sandboxie

Żądania do:

```text
https://en.wikipedia.org/w/api.php
```

zostały przerwane z `net::ERR_CONNECTION_CLOSED`. To ograniczenie sieci sandboxa, nie potwierdzenie awarii Wikipedii.

Test akceptuje wyłącznie jeden z dwóch uczciwych stanów:

- API zwróciło rzeczywiste karty wyników; albo
- API było niedostępne i interfejs wyświetlił jawny błąd.

**Nie akceptuje pustego wyniku bez wyjaśnienia.** W ostatnim przebiegu aplikacja wyświetliła:

> API niedostępne z tej przeglądarki. Brak odpowiedzi. Możliwy jest limit API, blokada CORS lub problem sieci. Wyniki lokalne pozostają widoczne.

Dlatego raport **nie twierdzi**, że wszystkie 13 adapterów zostało przetestowane przeciwko żywym API. Potwierdzono konstrukcję zapytań, obsługę sukcesu/błędu i brak fikcyjnych danych.

## 7. Responsywność i dostępność

Sprawdzone:

- brak poziomego przewijania przy 375 × 812;
- menu mobilne otwiera się i ma `aria-expanded`;
- widoczny skip link;
- semantyczne `nav`, `main`, `header`, `footer`;
- etykiety pól formularzy;
- stany focus w CSS;
- `prefers-reduced-motion`;
- dark/light przez `data-theme`;
- escapowanie dynamicznego HTML.

Nie wykonano:

- pełnego audytu axe;
- testów czytnika ekranu;
- testów Safari, Firefox i WebKit;
- pomiaru kontrastu automatycznym narzędziem.

Nie deklarujemy tych rzeczy jako zaliczonych.

## 8. Trwałość danych

Scenariusz E2E potwierdził w bieżącej sesji:

- zapis ulubionego w IndexedDB;
- utworzenie kolekcji;
- dodanie własnego zasobu;
- import zasobu;
- upload pliku i podgląd.

Dodatkowe testy/logika:

- usunięcie własnego zasobu usuwa też ulubiony i przypisania;
- seedy nie wracają po świadomym usunięciu wszystkich kolekcji/projektów;
- cache Live Search jest ograniczony do 60 pozycji i nie jest katalogiem;
- backup zawiera manifest plików, ale nie pliki binarne.

## 9. Znalezione i naprawione błędy

1. **Błędny import `escapeHtml`** — aplikacja nie startowała w przeglądarce mimo poprawnej składni modułów. Naprawiono import z `utils.js`.
2. **Brak synonimów PL/EN** — `historia` nie znajdowała angielskich opisów. Dodano kontrolowane synonimy.
3. **Normalizacja `ł` i frazy „grę”** — poprawiono tokenizację i reguły asystenta.
4. **Nieaktualne oczekiwanie slugify** — zaktualizowano test.
5. **Błąd selektora E2E** — test oczekiwał `.resource-hero`, aplikacja używa `.page-header`.
6. **Niedozwolony timeout API Testera** — dodano jawny komunikat o błędzie zamiast zawieszenia widoku.
7. **Brak `cachePreview`** — dodano cache i test; Live Search może otwierać karty wyników.
8. **Reset seedów** — dodano znacznik jednorazowego seedowania.
9. **Niekompletne usuwanie ulubionych** — dodano usunięcie rekordu z IndexedDB.
10. **Normalizacja URL** — zachowano wielkość ścieżki i odrzucono URL z credentials.

## 10. Ograniczenia raportu

- Testy E2E używają Chromium dostarczonego przez `@sparticuz/chromium`.
- Zależności testowe nie są częścią runtime.
- Żaden zewnętrzny dostawca nie został obciążony serią masowych żądań.
- Link checker nie był uruchamiany masowo; respektuje CORS i nie uznaje `unverified` za niedziałający link.
- PDF jest realizowany przez wydruk przeglądarki.
- Backup nie przywraca kolekcji, projektów ani plików binarnych z JSON; import dotyczy zasobów.

## 11. Artefakty

- [`browser-test-report.json`](./browser-test-report.json)
- [`screenshots/dashboard-desktop.png`](./screenshots/dashboard-desktop.png)
- [`screenshots/dashboard-mobile.png`](./screenshots/dashboard-mobile.png)
- [`tests/fixtures/import.json`](./tests/fixtures/import.json)
- [`tests/fixtures/asset.txt`](./tests/fixtures/asset.txt)
