# KOCIEWIE LIVE — portal wydarzeń Kociewia

Statyczny portal wydarzeń dla Kociewia (Starogard Gdański, Tczew, Pelplin, Gniew,
Skarszewy, Zblewo, Skórcz i inne miejscowości). Działa na GitHub Pages bez backendu.

- **Adres docelowy:** https://adrianmikigo-cloud.github.io/01/www32/
- **Domyślny wygląd:** Event Premium + Midnight
- **Dane:** 51 wydarzeń (nadchodzące i trwające; archiwum jest usuwane przy odświeżaniu),
  16 kategorii, 15 miejscowości, 18 źródeł bezpośrednich + 1 źródło ograniczone
  (14 włączonych adapterów scrapera), 5 aktualności.

## Uruchomienie lokalne

```bash
cd www32
python3 -m http.server 8000
# http://localhost:8000/
```

Nie otwieraj `index.html` bezpośrednio z dysku (`file://`) — przeglądarka zablokuje
`fetch` plików JSON.

## Prosty widok i FullCalendar

`prosty.html` jest uproszczonym katalogiem wydarzeń. Adres
`prosty.html?section=kalendarz` otwiera interaktywny kalendarz imprez oparty na
lokalnie dołączonym **FullCalendar 6.1.22** (miesiąc / tydzień / lista, polska
lokalizacja, filtry kategorii, miejscowości i wyszukiwarka). Kliknięcie wpisu
prowadzi do `prosty.html?event=<slug>`. Biblioteka i polski plik locale znajdują się
w `assets/vendor/fullcalendar/`, więc kalendarz nie zależy od zewnętrznego CDN i
jest buforowany przez service workera.

## Osobna akceptacja treści i multimediów

`zatwierdzanie.html` jest samodzielną, nieindeksowaną kolejką akceptacji opartą na
`data/events.json`. Dla każdego z 51 aktualnych wydarzeń pozwala osobno ocenić:

- **treść** — tytuł, krótki opis i pełny opis,
- **multimedia** — grafikę główną oraz każdy plik galerii (także odrzucić pojedynczy plik),
- **dane i linki** — termin, miejsce, kategorie, organizatora, źródło i bilety.

Kolejka ma wyszukiwarkę, filtry statusów, sortowanie, liczniki postępu, uwagi
redakcyjne oraz eksport JSON. Decyzje są przypisane do wersji sprawdzanych pól:
po zmianie opisu, danych albo pliku w `events.json` poprzednia decyzja staje się
**nieaktualna** i wymaga ponownego sprawdzenia. Zmiany i uwagi zapisują się w
`localStorage` pod kluczem `kociewie.content-approval.v1`.

Eksport `kociewie-content-approval-v1` ma zawsze `autoPublish: false`. Jest
raportem do ręcznej weryfikacji, a nie mechanizmem publikacji — nie nadpisuje
`data/events.json`. Strona nie ma logowania, więc nie należy traktować jej jako
zabezpieczonego panelu administracyjnego. Edycja robocza pozostaje w
`prosty-admin.html`, a przegląd kandydatów ze źródeł w `event-review.html`.

## Struktura

```
www32/
├── index.html                 # powłoka aplikacji (hash routing)
├── wydarzenia/<slug>.html     # 51 statycznych kart wydarzeń (SEO + JSON-LD)
├── 404.html
├── sitemap.xml, robots.txt, manifest.webmanifest
├── css/                       # fonts, tokens, base, components, calendar, map,
│                              # views, layouts, pages, responsive
├── js/
│   ├── app.js                 # bootstrap, router, handlery globalne
│   ├── core/                  # dane, router, formaty, store, motion, ikony, i18n
│   ├── components/            # karty, nagłówek, stopka, filtry, kalendarz, mapa,
│   │                          # wyszukiwarka, galeria, udostępnianie, panel wyglądu
│   └── views/                 # home, events, detail, calendar, map, categories,
│                              # locations, news, about, contact, sources, admin, 404
├── data/                      # events, categories, locations, sources, news, config
├── assets/                    # zdjęcia (jpg/webp/avif), plakaty, fonty, Leaflet, ikony
│   ├── thumbs/                # miniatury 512 px (JPEG/WebP/AVIF)
│   ├── large/                 # wersje 1024 px bez powiększania
│   └── panorama/              # kadry 16:9 tylko dla fotografii
├── docs/DATA_SOURCES.md       # zasady danych i źródeł
└── scripts/
    ├── migrate-legacy.mjs     # jednorazowa migracja z www23 (zachowana dla historii)
    ├── check-data.mjs         # walidacja danych (duplikaty, źródła, daty)
    ├── build-variants.py      # miniatury 512 px, wersje 1024 px, kadry 16:9
    ├── build-icons.mjs        # PNG/ICO z favicon.svg (wymaga sharp)
    ├── check-variants.mjs     # sprawdza kompletność wariantów obrazów
    └── build-pages.mjs        # statyczne karty, sitemap, robots, manifest
```

## 10 układów × 7 motywów

Przełączanie: przycisk **Wygląd** w prawym dolnym rogu, skróty `Alt+1…9` (układ)
i `Alt+T` (następny motyw), reset w panelu. Ustawienia zapisują się w `localStorage`
(`kl_layout_v1`, `kl_theme_v1`) i są aplikowane przed pierwszym malowaniem.

Domyślna strona główna **Slider Showcase** pozwala przełączać dziesięć kompozycji slidera:
Panorama, Plakat, Karty, Centralny i Split oraz — dodane później — Pasek (zdjęcie u góry,
typografia poniżej), Karta (jasny panel opisu pod kadrem), Rama (pełnoekranowy kadr z
wewnętrznym konturem i podpisem), Narożnik (zwarty panel w prawym dolnym rogu) i Kolumna
(zdjęcie po lewej, opis po prawej). Wydarzenia wyróżnione redakcyjnie dostają odznakę
„Polecane”. Drugi układ **Slider Center Stage** ustawia slider centralnie na stronie.

Karuzela pokazuje 13 slajdów: najpierw aktualne wydarzenia wyróżnione przez redakcję, a
potem najbliższe terminy. Zdjęcia fotografii korzystają z kadrów panoramicznych 16:9 z
`assets/panorama/`; plakaty i zdjęcia bez wariantu panoramicznego zachowują pełny kadr.
Można filtrować karuzelę: Polecane, Weekend, Bezpłatne i Rodzinne, a także wybrać
miejscowość. Slider pokazuje pełne liczniki i świeżość danych; z poziomu slajdu można
dodać wydarzenie do ulubionych lub planu, udostępnić je albo pobrać plik ICS. Filtry,
styl, tempo i stan autoplay zapisują się lokalnie. Karuzela ma reset, strzałki, kropki,
pauzę/wznowienie, obsługuje gesty dotykowe i klawiaturę oraz respektuje ustawienie
ograniczenia ruchu.

Lista wydarzeń ma trzy widoki: siatkę kart, kompaktową listę i chronologiczną oś czasu z grupowaniem po dniach. Może też sortować wydarzenia według odległości od bieżącej lokalizacji (tylko w tej karcie; współrzędne nie są zapisywane ani wysyłane). Są tu również szybkie filtry „Dziś”, „Weekend”, „Bezpłatne”, „Rodzinne” i „Ulubione”, licznik aktywnych filtrów, kopiowanie aktualnego linku oraz eksport pasujących wyników do ICS.
Licznik pokazuje zakres wyników, a fokus pozostaje przy przycisku po załadowaniu kolejnych kart. Szybkie filtry obejmują też jutro, 7 dni, bieżący miesiąc i wpisy zweryfikowane w ostatnich 30 dniach; sortowanie może pokazać ostatnio sprawdzone pozycje. Filtry można zapisać jako maksymalnie 8 nazwanych zestawów w localStorage i później wczytać lub usunąć. Wyszukiwanie podpowiada tytuły, organizatorów, miejsca i miejscowości, a filtry pozostają w udostępnialnym adresie. Mapa korzysta z tego samego indeksu wyszukiwania (w tym organizatorów, źródeł i kategorii) oraz ma równoległą listę wyników, więc informacje są dostępne także bez obsługi znaczników. Mobilny panel filtrów zatrzymuje fokus i przywraca go po zamknięciu.

Każda karta wydarzenia pozwala pobrać ICS lub otworzyć Google Calendar. Link „Zgłoś poprawkę do tego wydarzenia” otwiera formularz z kontekstem wpisu; wysłanie nadal wymaga świadomego działania użytkownika i ręcznej moderacji. W kolejce scrapera pojawia się podpowiedź możliwego duplikatu na podstawie źródła albo zgodnego tytułu i daty. To tylko wskazówka redakcyjna — rekordy nie są automatycznie scalane, zatwierdzane ani publikowane.

Układy: Slider Showcase, Slider Center Stage, Event Premium, Modern City, Dark Nightlife, Editorial Magazine,
Immersive Cinematic, Local Community, Minimal Pro, Dynamic Discovery.
Motywy: Midnight, Sunset, Forest, Royal, Light Premium, Neon, Warm Editorial.

## Routing (hash)

| Ścieżka | Widok |
| --- | --- |
| `#/` | strona główna |
| `#/wydarzenia?q=&kategoria=&miejscowosc=&data=&od=&do=&cena=&rodzinne=&ulubione=&aktualne=&sort=&widok=` | lista |
| `#/wydarzenie/<slug>` | karta wydarzenia |
| `#/kalendarz?widok=month|week|list` | kalendarz |
| `#/mapa` | mapa |
| `#/kategorie`, `#/kategoria/<id>` | katalog i kategoria |
| `#/miejscowosci`, `#/miejscowosc/<id>` | miejscowości |
| `#/aktualnosci`, `#/aktualnosci/<id>` | aktualności |
| `#/o-portalu`, `#/kontakt`, `#/zrodla`, `#/admin` | strony informacyjne i panel redakcyjny |
| `#/moderacja` | osobny widok kolejki kandydatów scrapera (localStorage) |

## Dodawanie wydarzeń

1. `#/admin` → szkic lokalny (localStorage) + kopiowanie JSON.
2. Wklej rekord do `data/events.json` (unikalne `id`/`slug`).
3. `node scripts/check-data.mjs` — walidacja.
4. `node scripts/build-pages.mjs` — statyczne karty + sitemap.
5. `node scripts/check-variants.mjs` — potwierdzenie, że każdy obraz z danych ma warianty `thumbs` i `large`, a każdy plik w `assets/panorama/` ma źródło w `assets/images/` i nie pochodzi z plakatów.
6. Commit/push. GitHub Pages publikuje katalog bez buildu.

Szczegóły i zasady źródeł: [`docs/DATA_SOURCES.md`](docs/DATA_SOURCES.md).

## Pakiet wariantów zdjęć

Obok oryginalnych plików w `assets/images/` i `assets/posters/` dostępne są
lekkie warianty responsywne:

- `assets/thumbs/` — miniatury 512 px (JPEG/WebP/AVIF) do kart i list,
- `assets/large/` — wersje 1024 px bez powiększania,
- `assets/panorama/` — kadry 16:9 tylko dla fotografii (nie dla plakatów).

`picture()` w `js/components/cards.js` zestawia je w `srcset` (512w / 1024w /
1280w), więc przeglądarka wybiera najlżejszy kandydat. Opcją `panorama: true`
dla fotografii zamiast wariantów kart wybierany jest kadr 16:9 z
`assets/panorama/`; plakaty i zdjęcia bez kadru panoramicznego wracają do
pełnego wariantu. Oryginały pozostają nietknięte. Regeneracja:
`python3 scripts/build-variants.py`. Szczegóły:
[`assets/IMAGE_VARIANTS.md`](assets/IMAGE_VARIANTS.md).

Pakiet ikon PNG/ICO (`assets/icons/`) uzupełnia `favicon.svg`; generuje go
`scripts/build-icons.mjs` (wymaga `sharp`).

Kafle kategorii mają własne okładki `keyframe panorama` w `assets/covers/`
(2–3 kadry zdjęć wydarzeń + nazwa kategorii). Generuje je
`scripts/build-category-covers.py`; kafel podbiera wariant bez tekstu
(`*-cover.webp`) i nakłada etykietę HTML.

## Ograniczenia (świadome)

- Brak backendu: brak logowania, publikacji z panelu, wysyłki maili.
- Dane to migawka z 2026-12-01; odświeżanie jest ręczne.
- Formularz kontaktowy przygotowuje zgłoszenie do GitHub Issues (wymaga konta),
  nie wysyła wiadomości sam.
- Newsletter zapisuje adres wyłącznie w `localStorage`.
- Cztery lokalne serwisy (CKIS Tczew, Fabryka Sztuk, CKS Świecie, Skórcz) blokowały
  automatyczny dostęp; ich wydarzenia pochodzą z kociewie24.eu i są oznaczone jako
  źródło pośrednie.

## Testy wykonane

- 56 kombinacji układ × motyw (DOM/jsdom): hero, nagłówek, karty, stopka.
- 300 renderów tras układów + wszystkie 51 kart, 16 kategorii, 15 miejscowości,
  5 aktualności.
- Interakcje: filtry, sortowanie, widok lista/siatka, „pokaż więcej”, kalendarz
  (miesiąc/tydzień/lista), mapa z Leaflet 1.9.4 (29 znaczników, filtry, tryby),
  ulubione, panel wyglądu, newsletter, kontakt, panel redakcyjny.
- Statyczne karty: canonical, Open Graph, JSON-LD `Event`, preload ID.
- `scripts/test-slider.mjs` — 13 slajdów, kolejność, 10 układów slidera (w tym 5 nowych) i ich reguły CSS.
- `scripts/test-image-variants.mjs` — wariant `panorama: true` wybiera kadr 16:9 dla fotografii, a plakat zachowuje pełny obraz.
- HTML: html-validate (index, 404, wszystkie 51 kart) — bez błędów.
- CSS: css-tree — bez błędów składni; wszystkie `url()` istnieją.
- Dostępność: alt, etykiety pól, nazwy przycisków/linków, unikalne ID, jeden `h1`.
- Linki wewnętrzne: 122 sprawdzone, bez martwych tras.
- Warianty obrazów: 123 miniatury, 123 wersje większe, 78 kadrów panoramicznych; `srcset` i `sizes` w `picture()`.
