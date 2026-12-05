# ARCHITEKTURA

## 1. Model aplikacji

Open Knowledge Hub jest **statyczną aplikacją klienta**. Nie ma serwera aplikacyjnego, kont użytkowników ani zdalnej bazy danych.

```text
Przeglądarka
├── moduły ES z repozytorium
├── dane katalogu z js/data/
├── stan w pamięci
├── IndexedDB: dane użytkownika
├── localStorage: ustawienia/historia
└── fetch → wybrane publiczne API
```

Taki model pozwala hostować aplikację na GitHub Pages, ale nie może bezpiecznie przechowywać sekretów API.

## 2. Router

Router oparty jest na `location.hash`:

| Trasa | Widok |
|---|---|
| `#/overview` | Dashboard |
| `#/catalog` | Cały katalog |
| `#/catalog/:category` | Kategoria |
| `#/resource/:id` | Karta zasobu |
| `#/search` | Central Search |
| `#/apis` | API Explorer |
| `#/discover` | Discovery i audyt |
| `#/licenses` | License Checker |
| `#/collections` | Kolekcje i własne zasoby |
| `#/collections/:id` | Szczegół kolekcji |
| `#/projects` | Lista projektów |
| `#/projects/:id` | Rejestr źródeł projektu |
| `#/assets` | File Manager |
| `#/assistant` | Asystent regułowy |
| `#/settings` | Ustawienia i inventory |

Hash router nie wymaga reguł rewrite na statycznym hostingu. Nieznana trasa renderuje dashboard.

## 3. Moduły

### `app.js`

- inicjalizacja stanu;
- nawigacja i tytuły;
- delegacja akcji `data-action`;
- obsługa formularzy `data-form`;
- skróty klawiszowe;
- globalna obsługa błędów renderowania;
- import plików, kopiowanie i pobieranie.

### `state.js`

Źródło prawdy o stanie sesji:

- `favorites`, `resources`, `collections`, `projects`, `assets`, `reports`;
- `previewResources` — tymczasowy cache wyników Live Search;
- `settings`, `history`, `recent`;
- operacje CRUD i seedowanie;
- import/eksport.

`allResources()` zwraca katalog bazowy plus własne zasoby. Wyniki Live Search nie są automatycznie katalogiem.

### `db.js`

IndexedDB `open-knowledge-hub`, wersja 1. Magazyny:

- `favorites`
- `resources`
- `collections`
- `projects`
- `assets`
- `reports`

Pliki są zapisywane jako `Blob` wraz z metadanymi.

### `utils.js`

- `escapeHtml`
- `safeUrl`, `normalizeUrl`
- `slugify`, `uid`
- `normalizeText`, `tokenize`
- CSV parse/stringify
- `downloadFile`
- `fetchWithTimeout`

`normalizeUrl` zachowuje wielkość ścieżki, usuwa hash i końcowy slash oraz odrzuca URL z credentials.

### `search.js`

- parsowanie fraz w cudzysłowie;
- synonimy PL/EN;
- dopasowanie wszystkich terminów;
- filtry i sortowanie.

### `adapters.js`

Każdy adapter przyjmuje `(query, limit)` i zwraca obiekty zasobów. Żaden adapter nie tworzy danych przykładowych przy błędzie.

Wspólne zachowanie:

- `GET`;
- `Accept: application/json`;
- timeout 12 s;
- maks. 20 wyników na wywołanie;
- komunikat o CORS/limicie/sieci zamiast symulacji.

### `ui.js`

Komponenty szablonowe: nagłówki, karty, badge, modale, komunikaty, ikony i atrybucje.

## 4. Dane

```text
js/data/
├── categories.js
├── licenses.js
├── sources.js
├── apis.js
├── discovery-seeds.js
├── skills.js
├── seeds.js
└── index.js
```

Dane katalogu są jawnie zapisane w kodzie, co ułatwia review przez Git. Nie są pobierane z nieznanego zdalnego feedu.

## 5. Przepływ Live Search

```text
formularz
→ performSearch()
→ katalog lokalny (zawsze)
→ searchExternal(provider, query, 8)
→ fetch z timeout
→ mapowanie odpowiedzi
→ cachePreview (pamięć)
→ render wyników live
```

Błąd:

```text
fetch error / HTTP error / zły JSON
→ searchView.error
→ lokalne wyniki pozostają
→ jawny notice
→ zero fikcyjnych kart
```

Zapis odkrycia jest osobną akcją użytkownika.

## 6. Asystent

Asystent nie jest LLM. Przepływ:

1. Normalizacja opisu.
2. Dopasowanie reguł tematycznych.
3. Punktowanie ID źródeł z lokalnego katalogu.
4. Dodatkowe punkty za kategorię i słowa z opisu.
5. Maks. 16 rekomendacji.
6. Zapis kolekcji/projektu/raportu.

Reguły nie tworzą nowych URL-ów. Każda rekomendacja jest istniejącym rekordem katalogu.

## 7. Bezpieczeństwo danych

- dynamiczny tekst jest escapowany;
- linki zewnętrzne mają `target="_blank"` i `rel="noopener noreferrer"`;
- dozwolone są tylko HTTP/HTTPS;
- publiczny tester konstruuje URL wyłącznie z rekordów `APIS`;
- brak `innerHTML` z surowej odpowiedzi API bez escapowania;
- brak sekretów w kodzie;
- brak wysyłania danych użytkownika do właściciela aplikacji.

## 8. Wydajność

- brak frameworka i bundlera;
- brak zewnętrznych fontów CDN;
- obrazy Live są ładowane leniwie;
- cache Live ograniczony do 60 pozycji;
- link checker sprawdza maks. 15 URL-i sekwencyjnie;
- CSS używa głównie transform/opacity;
- `prefers-reduced-motion` ogranicza animacje.

## 9. Publikacja

Wymagane:

- statyczny hosting;
- poprawne MIME dla `.js` (`text/javascript` lub `application/javascript`);
- `.nojekyll`;
- względne ścieżki `./`.

Aplikacja nie wymaga rewrite, environment variables ani backendu.

## 10. Ewolucja schematu

Przed zmianą `DB_VERSION` należy zaplanować migrację. Obecny schemat jest wersją 1. Nowe magazyny można dodać w `onupgradeneeded`, ale usunięcie lub zmiana typu danych wymaga migracji, nie samej zmiany wersji.
