# OPEN KNOWLEDGE & DIGITAL ASSET HUB

**Centralny, lokalny hub otwartej wiedzy, API i zasobów cyfrowych dla stron, aplikacji, gier, animacji, filmów, AI, edukacji, historii, CRM i portfolio.**

Aplikacja jest w pełni statyczna: HTML + CSS + natywny JavaScript ES Modules, bez frameworka i bez backendu. Działa na GitHub Pages, a dane użytkownika pozostają w jego przeglądarce.

- **Produkcja:** https://adrianmikigo-cloud.github.io/01/open-knowledge-hub/
- **Repozytorium:** https://github.com/adrianmikigo-cloud/01/tree/main/open-knowledge-hub
- **Stan na:** 2026-12-05
- **Katalog:** 98 źródeł · 13 kategorii · 31 API · 13 adapterów Live Search · 14 publicznych testerów

> **Granica zaufania:** katalog lokalny jest kuratorowanym zestawieniem, nie żywym indeksem internetu. Wyniki Live Search pochodzą wyłącznie z rzeczywistej odpowiedzi wybranego publicznego API. Przy błędzie sieci, CORS albo limicie aplikacja pokazuje komunikat i nie podstawia fikcyjnych danych.

---

## Szybki start

Nie ma zależności runtime ani procesu budowania.

```bash
cd open-knowledge-hub
python3 -m http.server 8080 --bind 0.0.0.0
# http://localhost:8080/open-knowledge-hub/
```

Można też otworzyć aplikację przez dowolny statyczny serwer. Nie zaleca się otwierania `file://`, ponieważ przeglądarka może blokować moduły ES i IndexedDB.

### Weryfikacja

```bash
npm run check   # integralność katalogu, ID, URL, licencji, adapterów i testerów
npm test        # testy jednostkowe Node
```

Test przeglądarkowy wymaga tymczasowego Puppeteer i Chromium oraz działającego serwera pod adresem `http://127.0.0.1:8080/open-knowledge-hub/`:

```bash
AWS_EXECUTION_ENV=AWS_Lambda_nodejs22.x node scripts/browser-test.mjs
```

Szczegóły i ograniczenia: [TEST-REPORT.md](./TEST-REPORT.md).

---

## 20+ obszarów platformy

| # | Obszar | Co rzeczywiście działa |
|---|---|---|
| 1 | Dashboard | Statystyki z rzeczywistego stanu, kategorie, ostatnie źródła, ulubione, historia |
| 2 | Encyklopedie | Wikipedia, Wikidata, Wikisource, Stanford Encyclopedia, Internet Encyclopedia of Philosophy |
| 3 | Baza wiedzy | Wikibooks, dokumentacje, kursy i materiały referencyjne |
| 4 | Fotografie | Openverse, Wikimedia Commons, Unsplash, Pexels, Pixabay, muzea i archiwa |
| 5 | Wideo | Pexels, Pixabay, Wikimedia, Internet Archive, NASA, archiwa filmowe |
| 6 | Audio | Freesound, Pixabay, Incompetech, Wikimedia, Internet Archive |
| 7 | Książki | Project Gutenberg, Standard Ebooks, Open Library, Google Books, HathiTrust |
| 8 | Archiwa | Internet Archive, Library of Congress, DPLA, Europeana, Smithsonian, Rijksmuseum |
| 9 | Nauka | OpenAlex, Crossref, arXiv, Europe PMC, PubMed, Zenodo, CERN Open Data, DOAJ |
| 10 | Dane publiczne | data.europa.eu, Eurostat, Bank Światowy, OECD, Our World in Data, ONZ, dane.gov.pl |
| 11 | Geodane | OpenStreetMap, Natural Earth, GeoNames, Eurostat GISCO, Geoportal.gov.pl |
| 12 | Biblioteki | Three.js, PixiJS, Phaser, Matter.js, GSAP, Motion, D3, Chart.js, Tone.js |
| 13 | Ikony i fonty | Lucide, Iconify, Heroicons, Bootstrap Icons, Material Symbols, Google Fonts |
| 14 | Modele AI | Hugging Face, Ollama, ONNX Model Zoo, TensorFlow Hub, PyTorch Hub, ModelScope |
| 15 | Central Search | Filtry, frazy w cudzysłowie, synonimy PL/EN, sugestie, historia, sortowanie |
| 16 | Live Search | 13 rzeczywistych adapterów API, timeout, limit wyników i uczciwe błędy |
| 17 | API Explorer | 31 kart API, przykłady, integracje, limity i 14 publicznych testerów GET |
| 18 | Discover Sources | Ręczne wyszukiwanie nowych źródeł, zapis odkryć, audyt duplikatów i linków |
| 19 | License Checker | 18 modeli licencji, ograniczenia, użytek komercyjny, atrybucja |
| 20 | Resource Manager | Własne zasoby, tagi, notatki, import/eksport JSON i CSV, wykrywanie duplikatów |
| 21 | Kolekcje | Tematyczne zestawy, edycja, eksport i trwałe przypisania |
| 22 | Project Workspace | Rejestr źródeł, notatki, eksport JSON/CSV/Markdown i PDF przez druk |
| 23 | File Manager | Lokalny upload, podgląd tekstu/obrazu/audio/wideo/PDF, pobieranie i usuwanie |
| 24 | Asystent | Lokalny, regułowy dobór zasobów; raport Markdown; bez zewnętrznego LLM |
| 25 | Ustawienia | Motyw, gęstość, prywatność, reset, backup i inventory narzędzi |

---

## Katalog i źródła

Katalog jest zapisany w `js/data/sources.js`. Każda pozycja zawiera m.in.:

- stabilne ID, nazwę, opis, autora/wydawcę i oryginalny URL;
- kategorię, format, język, rok i tagi;
- licencję wraz ze statusem weryfikacji i linkiem do oryginalnego tekstu;
- informację o API, kluczu, limitach i dokumentacji;
- informację, czy pobieranie jest dozwolone;
- datę katalogową i zakres, którego dotyczy licencja.

Walidator `scripts/check-catalog.mjs` odrzuca niepoprawne ID, URL, kategorie, licencje, adaptery i seedy. Ostrzeżenia dotyczą przede wszystkim źródeł o licencjach mieszanych — są celowe, nie są ukrywanym sukcesem walidacji.

Metodologia i oficjalne dokumentacje: [docs/SOURCES.md](./docs/SOURCES.md).

---

## Wyszukiwarka

### Katalog lokalny

- frazy w cudzysłowie są wymagane jako całość;
- polskie znaki i `ł` są normalizowane;
- proste synonimy PL/EN łączą np. `historia` z `history`, `zdjęcia` z `photo/image`;
- dostępne filtry: kategoria, licencja, API, język, źródło, tag, typ, format, autor, tytuł i rok;
- historia i ostatnio używane są zapisywane lokalnie.

### Wyniki zewnętrzne

Po wybraniu dostawcy aplikacja wysyła **jedno** żądanie `GET` do jego publicznego endpointu. Wynik jest oznaczony jako live i nie jest automatycznie dodawany do katalogu. Dopiero użytkownik może zapisać wybrane odkrycie.

Sandbox testowy blokuje połączenie do `en.wikipedia.org`, dlatego test E2E potwierdza komunikat o niedostępności. Nie jest to dowód działania wszystkich zewnętrznych API w środowisku użytkownika — trzeba je sprawdzić w przeglądarce docelowej.

Pełna lista: [docs/API.md](./docs/API.md).

---

## Licencje

**Darmowy dostęp ≠ open license ≠ zgoda na użycie komercyjne.**

`MIXED`, `CUSTOM_FREE`, `OPEN_DATA` i `UNKNOWN` są traktowane konserwatywnie. Licencja źródła nie zawsze jest licencją konkretnego pliku, zdjęcia, wydania książki, modelu czy datasetu. Przed publikacją trzeba sprawdzić oryginalną stronę obiektu.

Generator atrybucji uwzględnia autora, tytuł, źródło, licencję, link i opcjonalne zmiany. Nie zastępuje jednak analizy prawnej.

Zasady: [docs/LICENSES.md](./docs/LICENSES.md).

---

## Prywatność i dane

| Dane | Magazyn | Eksport |
|---|---|---|
| Ulubione | IndexedDB | JSON backup |
| Własne zasoby | IndexedDB | JSON/CSV |
| Kolekcje i projekty | IndexedDB | JSON backup + eksport zestawu/rejestru |
| Pliki użytkownika | IndexedDB jako `Blob` | Pobieranie pojedynczego pliku; manifest w backupie |
| Historia i ustawienia | localStorage | Historia nie jest serializowana; ustawienia tak |
| Raporty audytu | IndexedDB | JSON backup |
| Wyniki API | tylko pamięć strony | tylko po świadomym zapisaniu odkrycia |

Nie ma konta, telemetrii, analytics, serwera aplikacyjnego ani wysyłania danych do właściciela repozytorium. Pliki binarne nie są serializowane do JSON, ponieważ backup ma pozostać tekstowy i przewidywalny.

Bezpieczeństwo: [docs/SECURITY.md](./docs/SECURITY.md).

---

## Import i eksport

Import przyjmuje:

- tablicę JSON zasobów;
- obiekt backupu z polem `resources`;
- CSV z nagłówkami `name,url,description,author,license,categories,tags,notes`.

Przykłady: [examples/](./examples/).

Import:

- odrzuca URL inne niż HTTP/HTTPS i URL z loginem/hasłem;
- odrzuca duplikaty znormalizowanego URL;
- mapuje znane nazwy licencji, np. `CC0`, na model licencji;
- pozostawia nieznaną licencję jako `UNKNOWN`;
- zgłasza liczbę dodanych i pominiętych pozycji.

Eksport projektów:

- **JSON** — projekt wraz z pełnymi kartami zasobów;
- **CSV** — rejestr autorów, licencji i źródeł;
- **Markdown** — raport źródłowy z atrybucjami;
- **PDF / druk** — otwiera wydruk do „Zapisz jako PDF”; to nie jest biblioteka generowania PDF po stronie klienta.

---

## Asystent

Asystent jest **regułowy i lokalny**. Rozpoznaje obszary takie jak gry, animacja, historia, fotografia, wideo, audio, geodane, AI, fonty, strony, nauka, dane i edukacja. Następnie punktuje wyłącznie zasoby z lokalnego katalogu.

- nie wywołuje zewnętrznego LLM;
- nie wymyśla URL-ów, licencji ani wyników API;
- pokazuje liczbę rekomendacji wymagających weryfikacji;
- może zapisać kolekcję, projekt i raport Markdown.

Aktualne wyniki multimedialne, książkowe, publikacyjne lub modeli należy pobrać przez Central Search / Discover.

---

## Architektura

```text
index.html
├── css/styles.css
├── js/
│   ├── app.js            # router, zdarzenia, formularze, akcje
│   ├── state.js          # stan, historia, import/eksport, cache live
│   ├── db.js             # IndexedDB
│   ├── utils.js          # URL, CSV, HTML, timeout, pobieranie
│   ├── search.js         # filtry, synonimy, sortowanie
│   ├── adapters.js       # 13 publicznych API
│   ├── ui.js             # komponenty i modale
│   ├── data/             # katalog, API, licencje, seedy
│   └── views/            # 12 widoków routera
├── scripts/              # walidator i test E2E
├── tests/                # testy jednostkowe i fixtures
├── docs/                 # dokumentacja techniczna
└── screenshots/          # rzeczywiste zrzuty aplikacji
```

Szczegóły: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

---

## Testy i jakość

Ostatni potwierdzony przebieg:

- `npm run check` — **OK**: 98 źródeł, 13 kategorii, 31 API, 13 adapterów, 14 testerów; 44 świadome ostrzeżenia;
- `npm test` — **17/17**;
- kontrola składni wszystkich modułów JS — **OK**;
- test przeglądarkowy — **39/39**, bez błędów strony i aplikacji;
- widok 375 px — brak poziomego przewijania, menu mobilne działa;
- zrzuty: [desktop](./screenshots/dashboard-desktop.png), [mobile](./screenshots/dashboard-mobile.png).

Nie deklarujemy testów wszystkich zewnętrznych API, Safari/Firefox, pełnego audytu axe ani serwerowego monitorowania. Raport: [TEST-REPORT.md](./TEST-REPORT.md).

---

## Automatyzacja

`.github/workflows/open-knowledge-hub-audit.yml` w katalogu głównym repozytorium można uruchomić ręcznie w zakładce Actions. Workflow wykonuje walidację katalogu i testy jednostkowe. **Nie ma harmonogramu**, cyklicznego sprawdzania linków ani automatycznej aktualizacji licencji.

---

## Ograniczenia i roadmapa

Obecna wersja celowo nie udaje integracji, których nie ma:

- brak kont, synchronizacji i współdzielenia bibliotek;
- brak backendu dla sekretów Google Books, Europeany, NASA, Smithsonian, Rijksmuseum, Freesound, Unsplash, Pexels, Pixabay i DPLA;
- brak automatycznego license crawlera;
- brak faktycznego generatora PDF — dostępny jest wydruk;
- brak gwarancji CORS dla wszystkich publicznych API;
- wyniki Live Search nie są trwałe do czasu świadomego zapisania.

Możliwy dalszy rozwój: opcjonalny backend proxy z sekretami, harmonogram audytów, wersjonowanie katalogu, eksport manifestu plików i testy wieloprzeglądarkowe.

---

## Zrzuty ekranu

### Desktop 1440 px

![Dashboard desktop](./screenshots/dashboard-desktop.png)

### Mobile 375 px

![Dashboard mobile](./screenshots/dashboard-mobile.png)

---

## Dokumentacja

- [Audyt środowiska, skills, konektorów i kosztów](./AUDYT-SRODOWISKA.md)
- [Raport testów](./TEST-REPORT.md)
- [Architektura](./docs/ARCHITECTURE.md)
- [API i integracje](./docs/API.md)
- [Licencje](./docs/LICENSES.md)
- [Bezpieczeństwo i prywatność](./docs/SECURITY.md)
- [Metodologia źródeł](./docs/SOURCES.md)
- [Przykładowe dane](./examples/README.md)
