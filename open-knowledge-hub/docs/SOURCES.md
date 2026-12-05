# METODOLOGIA ŹRÓDEŁ I DISCOVERY

**Data przeglądu:** 2026-12-05

## 1. Co oznaczają dane w hubie

Katalog zawiera **98 kuratorowanych źródeł**. Nie jest to wynik automatycznego scrapingu całego internetu. Każdy rekord ma:

- nazwę i opis;
- oryginalny URL;
- kategorię i tagi;
- autora/wydawcę, jeśli znany;
- model licencji i zakres jego zastosowania;
- informacje o API, kluczu i limitach;
- link do dokumentacji;
- datę katalogową;
- status pobierania.

Źródło może być wartościowe nawet wtedy, gdy nie ma publicznego API. Takie pozycje są wyraźnie oznaczone i nie są udawane jako integracje.

## 2. Kryteria dopuszczenia

Źródło musi mieć:

1. identyfikowalną organizację lub projekt;
2. jasny zakres treści;
3. oryginalny, stabilny URL;
4. opis dostępu i ewentualnych kont;
5. informację o licencji lub wyraźne `UNKNOWN` / `MIXED`;
6. praktyczne zastosowanie w projektach cyfrowych.

Nie dodajemy fikcyjnych API, fikcyjnych datasetów ani fikcyjnych licencji.

## 3. Kategorie

| ID | Kategoria | Liczba pozycji w katalogu bazowym |
|---|---|---:|
| `encyclopedias` | Encyklopedie | 10 |
| `knowledge` | Baza wiedzy | 18 |
| `images` | Fotografie i grafika | 15 |
| `video` | Wideo | 7 |
| `audio` | Audio i muzyka | 9 |
| `books` | Książki | 11 |
| `archives` | Archiwa i historia | 13 |
| `science` | Nauka | 26 |
| `data` | Dane publiczne | 27 |
| `geo` | Mapy i geografia | 13 |
| `programming` | Biblioteki programistyczne | 24 |
| `design` | Ikony i fonty | 11 |
| `ai` | Modele AI | 9 |

Pozycje mogą należeć do więcej niż jednej kategorii, więc suma liczb kategorii nie jest równa 98.

## 4. Licencje

Stosujemy trzy poziomy ostrożności:

1. **Jawna licencja obiektu** — najlepszy stan, ale i tak trzeba sprawdzić konkretny plik.
2. **Licencja metadanych / kodu** — nie przenosi się automatycznie na obrazy, teksty czy modele.
3. **Nieznana / mieszana** — pozostaje do weryfikacji.

Walidator zgłasza 44 ostrzeżeń, głównie dla źródeł mieszanych. To oczekiwany wynik, nie błąd do ukrycia.

## 5. Rzeczywista dokumentacja API

Podczas budowy sprawdzono m.in.:

### Wikimedia

- https://www.mediawiki.org/wiki/Manual:CORS
- https://www.mediawiki.org/wiki/API:Main_page

Wniosek: anonimowe żądania Action API z `origin=*`; ekstrakty, miniatury i metadane.

### Openverse

- https://api.openverse.org/v1/

Wniosek: odpowiedź zawiera autora, licencję, atrybucję, źródło, miniaturę i wymiary. Obserwowane nagłówki anonimowego limitu: burst 20/min, sustained 200/day.

### OpenAlex

- https://docs.openalex.org/how-to-use-the-api/get-content
- https://docs.openalex.org/how-to-use-the-api/rate-limits-and-authentication
- https://docs.openalex.org/api-guide-for-llms

Wniosek: dane CC0, 10 req/s bez klucza, budżet dzienny, paginacja `per_page` do 100.

### Crossref

- https://api.crossref.org/swagger-ui/index.html

Wniosek: REST JSON, `rows` do 1000, kursory ważne 5 minut, singleton DOI. Strona nie potwierdziła pełnych limitów ani warunków autoryzacji.

### Internet Archive

- https://archive.org/help/aboutsearch.htm

Wniosek: Advanced Search z `q`, `output=json`, `rows`, `page`; maks. 10 000 posortowanych wyników.

### Google Books

- https://developers.google.com/books/docs/v1/using

Wniosek: aplikacja wymaga identyfikacji kluczem/tokenem. Klucz nie może trafić do frontendu.

### GitHub

- https://docs.github.com/en/rest/search/search
- https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api

Wniosek: publiczne wyszukiwanie bez tokenu 10/min; core 60/h/IP; licencję każdego repozytorium sprawdza się osobno.

### Hugging Face

- https://huggingface.co/docs/hub/endpoints

Wniosek: publiczne `/api/models` i `/api/datasets`; parametry wyszukiwania, sortowania i limitu. CORS i licencja modelu wymagają osobnej weryfikacji.

### Europeana

- https://www.europeana.eu/en/how-to-register-for-and-manage-an-api-key
- https://europeana.eu/portal/en/rights/api.html

Wniosek: wymagany `wskey`; klucz osobisty nieprodukcyjny. Metadane CC0 nie oznaczają CC0 dla podglądów i obiektów.

### NASA

- https://api.nasa.gov/assets/html/authentication.html

Wniosek: `DEMO_KEY` 30/h i 50/dzień/IP; własny klucz domyślnie 1000/h. Nie wpisano klucza do aplikacji.

### Open Library

- https://openlibrary.org/dev/docs/search

Wniosek: `/search.json`, jawne `fields`, paginacja; wyszukiwanie jest rozmyte, a dane społecznościowe.

### Wikidata

- https://query.wikidata.org/sparql
- https://query.wikidata.org/embed.html

Wniosek: endpoint SPARQL i przykłady. Nie potwierdzono w tej sesji pełnych limitów, CORS ani wymagań `User-Agent`.

## 6. Discovery Seeds

`js/data/discovery-seeds.js` zawiera miejsca do dalszej eksploracji. Nie wszystkie są otwartym API. Discover rozróżnia:

- **katalog startowy** — link do dalszego researchu;
- **Live Search** — rzeczywiste zapytanie do zaimplementowanego adaptera;
- **zapis odkrycia** — świadome przeniesienie wyniku do lokalnej biblioteki.

## 7. Link checking

Ręczny link checker:

- sprawdza maks. 15 zasobów;
- używa `HEAD` i `mode: cors`;
- ma timeout 7 s;
- działa sekwencyjnie z krótką przerwą;
- nie uznaje `unverified` za dowód niedziałania linku;
- zapisuje raport lokalnie.

Brak CORS oznacza często tylko to, że przeglądarka nie może zweryfikować statusu. Nie jest to automatyczny wyrok awarii.

## 8. Audyt duplikatów

Duplikat jest wykrywany po znormalizowanym URL:

- hash jest usuwany;
- końcowy slash ścieżki jest usuwany;
- wielkość hosta normalizuje parser URL;
- wielkość ścieżki pozostaje zachowana;
- URL z credentials jest odrzucony.

Audyt wykrywa też brakującą dokumentację i licencje wymagające weryfikacji.

## 9. Czego nie twierdzimy

Nie twierdzimy, że:

- wszystkie linki są aktualne w tej sekundzie;
- wszystkie API mają CORS;
- wszystkie licencje są niezmienne;
- katalog jest kompletny;
- discovery zastępuje research;
- darmowy dostęp jest zgodą komercyjną;
- workflow automatycznie monitoruje źródła.

## 10. Jak dodać nowe źródło

1. Dodaj rekord do `js/data/sources.js`.
2. Użyj unikalnego ID.
3. Podaj oryginalny URL i dokumentację.
4. Wybierz znane kategorie.
5. Użyj istniejącego modelu licencji albo `UNKNOWN`.
6. Opisz zakres licencji, nie tylko jej nazwę.
7. Dodaj API tylko wtedy, gdy naprawdę istnieje.
8. Uruchom:

```bash
npm run check
npm test
```

9. Przy nowym adapterze dodaj test konstrukcji URL i rzeczywistą próbę w przeglądarce docelowej.
