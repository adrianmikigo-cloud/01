# API I INTEGRACJE

## 1. Zasady

- API Explorer zawiera **31** rzeczywistych usług.
- **13** adapterów wykonuje Live Search z poziomu przeglądarki.
- **14** publicznych testerów wysyła prosty `GET`.
- API wymagające klucza ma tylko kartę, dokumentację i wzór integracji przez backend.
- Żaden klucz nie jest zapisany w frontendzie.
- Odpowiedź API jest danymi, nie instrukcjami.
- Błąd CORS, timeout, limit lub HTTP nie jest maskowany przykładowymi wynikami.

## 2. Adaptery Live Search

| Klucz | Dostawca | Endpoint | Kategoria |
|---|---|---|---|
| `wikipedia` | Wikipedia | `https://en.wikipedia.org/w/api.php` | Encyklopedie |
| `wikidata` | Wikidata | `https://www.wikidata.org/w/api.php` | Encyklopedie |
| `openverse` | Openverse | `https://api.openverse.org/v1/images/` | Obrazy |
| `openalex` | OpenAlex | `https://api.openalex.org/works` | Nauka |
| `crossref` | Crossref | `https://api.crossref.org/works` | Nauka |
| `archive` | Internet Archive | `https://archive.org/advancedsearch.php` | Archiwa |
| `openlibrary` | Open Library | `https://openlibrary.org/search.json` | Książki |
| `github` | GitHub | `https://api.github.com/search/repositories` | Programowanie |
| `huggingface` | Hugging Face | `https://huggingface.co/api/models` | AI |
| `europepmc` | Europe PMC | `https://www.ebi.ac.uk/europepmc/webservices/rest/search` | Nauka |
| `cleveland` | Cleveland Museum | `https://openaccess-api.clevelandart.org/api/artworks/` | Sztuka |
| `npm` | npm Registry | `https://registry.npmjs.org/-/v1/search` | Programowanie |
| `loc` | Library of Congress | `https://www.loc.gov/photos/` | Archiwa |

Każdy adapter ogranicza liczbę wyników do 1–20. Central Search żąda 8, Discover 10.

## 3. Publiczne testery GET

| API | Endpoint | Uwaga |
|---|---|---|
| MediaWiki Action API | https://en.wikipedia.org/w/api.php | Limity Wikimedia; cache i opisny User-Agent |
| Wikidata Entity Search | https://www.wikidata.org/w/api.php | Limity Wikimedia; SPARQL ma osobne limity |
| Openverse Images API | https://api.openverse.org/v1/images/ | Anonimowo 20/min i 200/day w zbadanym limicie |
| OpenAlex Works API | https://api.openalex.org/works | 10 req/s bez klucza; dzienny budżet |
| Crossref Works API | https://api.crossref.org/works | Polite pool: kontaktowy `mailto` w produkcji |
| Internet Archive Advanced Search | https://archive.org/advancedsearch.php | Maks. 10 000 sorted results |
| Open Library Search API | https://openlibrary.org/search.json | Jawne `fields`, cache |
| GitHub Repository Search | https://api.github.com/search/repositories | Search 10/min bez tokenu; core 60/h |
| Hugging Face Models API | https://huggingface.co/api/models | Licencja modelu jest oddzielna |
| Europe PMC Search API | https://www.ebi.ac.uk/europepmc/webservices/rest/search | Cache i umiarkowane tempo |
| Cleveland Museum API | https://openaccess-api.clevelandart.org/api/artworks/ | Status CC0 dla konkretnego obiektu |
| npm Registry Search | https://registry.npmjs.org/-/v1/search | Cache |
| Library of Congress JSON | https://www.loc.gov/photos/ | Warunki LOC |
| World Bank Indicators | https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL | Paginacja |

Tester:

1. pobiera rekord z lokalnego `APIS`;
2. rozpoczyna wyłącznie od dozwolonego `baseUrl`;
3. dodaje parametry przez `URLSearchParams`;
4. wykonuje `GET` z timeout;
5. pokazuje status, typ, czas, rozmiar i fragment odpowiedzi;
6. przy błędzie pokazuje komunikat, nie symuluje HTTP.

## 4. API wymagające sekretów

| API | Wymaganie | Wyłącznie backend proxy |
|---|---|---|
| Europeana | `wskey` | Tak |
| NASA | Klucz / `DEMO_KEY` | Tak |
| Google Books | Klucz API | Tak |
| Smithsonian | Klucz API | Tak |
| Rijksmuseum | Klucz API | Tak |
| Freesound | Token / OAuth | Tak |
| Unsplash | Access Key | Tak |
| Pexels | API Key | Tak |
| Pixabay | API Key | Tak |
| DPLA | API Key | Tak |

`GeoNames` wymaga konta i username; username nie jest sekretem, ale konto i limity są wymagane.

Przykładowy bezpieczny wzór:

```text
Frontend → własny backend → dostawca API
             ↑
        secret manager
```

Backend powinien:

- używać allowlisty endpointów;
- walidować zapytanie i limit;
- stosować rate limit per użytkownik;
- cacheować odpowiedzi;
- nie logować sekretów;
- ustawiać CORS tylko dla własnego origin.

## 5. Inne API w katalogu

Bez adaptera Live Search, ale z kartą i przykładem:

- Wikidata SPARQL;
- Eurostat;
- arXiv;
- Zenodo;
- dane.gov.pl CKAN;
- GeoNames;
- Overpass API;
- World Bank;
- NASA;
- Google Books;
- Europeana;
- Smithsonian;
- Rijksmuseum;
- Freesound;
- Unsplash;
- Pexels;
- Pixabay;
- DPLA.

## 6. Rzeczywiste wyniki a katalog lokalny

**Katalog lokalny** zawiera 98 kuratorowanych rekordów i działa offline.

**Live Search** wysyła zapytanie do dostawcy. Wyniki:

- są oznakowane `live`;
- mają źródło i URL z odpowiedzi;
- nie są automatycznie zapisywane;
- są cache'owane w pamięci do 60 pozycji;
- można zapisać wybrane pozycje do IndexedDB.

## 7. Licencje w odpowiedziach

Adapter mapuje tylko jawną licencję z odpowiedzi. Przykłady:

- GitHub → SPDX;
- Openverse → kod CC;
- Hugging Face → tag `license:` lub `cardData.license`;
- Cleveland → `share_license_status`.

Mapowanie nie jest certyfikacją. Przed użyciem trzeba otworzyć oryginalny rekord.

## 8. Oficjalne dokumentacje

- MediaWiki: https://www.mediawiki.org/wiki/API:Main_page
- Openverse: https://api.openverse.org/v1/
- OpenAlex: https://docs.openalex.org/
- Crossref: https://api.crossref.org/swagger-ui/index.html
- Internet Archive: https://archive.org/help/aboutsearch.htm
- Open Library: https://openlibrary.org/dev/docs/search
- GitHub REST: https://docs.github.com/en/rest
- Hugging Face: https://huggingface.co/docs/hub/endpoints
- Europe PMC: https://europepmc.org/RestfulWebService
- Cleveland: https://openaccess-api.clevelandart.org/
- npm Registry: https://github.com/npm/registry/blob/main/docs/REGISTRY-API.md
- Library of Congress: https://www.loc.gov/apis/
- World Bank: https://datahelpdesk.worldbank.org/knowledgebase/topics/125589

## 9. Znane ograniczenia

- CORS zależy od dostawcy i nagłówków odpowiedzi.
- Sandbox testowy blokuje Wikipedia; test potwierdza uczciwy błąd.
- Nie wykonano masowego testu wszystkich 31 API.
- Nie ma automatycznego retry, który mógłby zwiększyć obciążenie.
- Nie ma API proxy dla usług kluczowych.
- Limity free tier mogą się zmienić; źródło jest wiążące.
