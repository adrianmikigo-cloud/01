# AUDYT ŚRODOWISKA, SKILLS, KONEKTORÓW I KOSZTÓW

**Data audytu:** 2026-12-05  
**Zakres:** repo `adrianmikigo-cloud/01`, katalog `open-knowledge-hub/`, środowisko wykonawcze oraz decyzje architektoniczne.

## 1. Podsumowanie

| Obszar | Stan | Dowód / konsekwencja |
|---|---|---|
| GitHub CLI | Zalogowany jako `adrianmikigo-cloud` | `gh auth status` OK |
| GitHub Pages | Aktywne, źródło `main`, status `built` | `gh api repos/adrianmikigo-cloud/01/pages` |
| Node.js | v22.22.3 | Zgodny z `engines.node >=20` |
| npm | 10.9.8 | Tylko narzędzia testowe; brak zależności runtime |
| Python | 3.11.2 | Statyczny serwer podglądu |
| Chromium w sandboxie | Brak systemowego `libnss3.so` | Test używa dołączonego `@sparticuz/chromium` z bibliotekami AL2023 |
| Puppeteer | Tymczasowe `puppeteer-core@24` | Nie jest zależnością aplikacji |
| Konektory Arena | Brak podłączonych aplikacji | Notion, Slack itp. nie były używane |
| Backend / sekrety | Nie wdrożony | Frontend nie przechowuje kluczy |
| Monitoring / scheduler | Nie skonfigurowany | Workflow jest wyłącznie ręczny |

## 2. Skills użyte w projekcie

| Skill | Zastosowanie | Status | Licencja / koszt | Ograniczenie |
|---|---|---|---|---|
| `strony-www` | Statyczny HTML/CSS/JS, design system, interakcje | Zainstalowany i użyty | MIT / 0 zł | Brak backendu |
| `web-deploy` | GitHub Pages, względne ścieżki, `.nojekyll`, weryfikacja | Zainstalowany i użyty | MIT / 0 zł | Wymaga uprawnień Pages |
| `web-quality` | Składnia, RWD, focus, dostępność, SEO, testy | Zainstalowany i użyty | MIT / 0 zł | Checklista nie zastępuje E2E |
| `academic-research` | Weryfikowalne źródła, rozróżnienie preprint/recenzja | Zainstalowany i użyty | Brak deklaracji w pliku / 0 zł | Wymaga kontroli źródła |
| `animate`, `animation-performance`, `review-animations` | Animacje transform/opacity, `prefers-reduced-motion` | Dostępne, zasady uwzględnione | Licencja zależna od repozytorium / 0 zł | Nie uruchamiano jako osobny test |
| `prototype`, `emil-design-eng`, `apple-design` | Referencje wizualne | Dostępne, nie wymagane | Licencja zależna od repozytorium / 0 zł | Hub ma własny design system |
| MCP / konektory | Notion, Slack, GitHub itp. | Brak połączeń w tej sesji | Zależne od usługi | Bez autoryzacji |
| Backend / baza serwerowa | Synchronizacja, proxy sekretów | Poza zakresem wersji statycznej | Free tier możliwy, limity obowiązują | Wymaga konta i konfiguracji |

Pełne inventory jest też dostępne w aplikacji: **Settings → Skills & Integrations Inventory**.

## 3. Narzędzia i decyzje techniczne

### Wybrane

- **Vanilla JavaScript ES Modules** — brak narzutu frameworka, łatwe hostowanie na Pages, czytelny podział modułów.
- **IndexedDB** — trwałe dane strukturalne i pliki `Blob` w przeglądarce.
- **localStorage** — niewielkie ustawienia, historia i ostatnio używane.
- **Hash router** — działa bez konfiguracji rewrite na GitHub Pages.
- **CSS Variables** — dark/light, gęstość, responsywność i spójne tokeny.
- **Python HTTP Server** — lokalny podgląd bez instalacji zależności.
- **Node test runner** — testy bez dodatkowego frameworka.

### Odrzucone w tej wersji

- React/Next/Vite — niepotrzebny build i większa złożoność dla statycznego huba.
- Backend w repozytorium — wykracza poza GitHub Pages i wymagałby zarządzania sekretami.
- Zewnętrzny LLM w asystencie — wymagałby klucza, kosztów i przesyłania opisu projektu.
- Automatyczny scheduler — użytkownik nie zatwierdził infrastruktury cyklicznych zapytań.

## 4. Audyt API i kosztów

Katalog zawiera **31 API**. **14** ma publiczny tester GET. **10** jawnie wymaga klucza/tokenu. GeoNames wymaga konta/username, a Crossref rekomenduje kontaktowy `mailto` w integracji produkcyjnej.

### 4.1 Bezpłatne publiczne endpointy używane w adapterach

| API | Zastosowanie | Znany limit / uwaga | Koszt |
|---|---|---|---|
| Wikipedia MediaWiki | Artykuły, ekstrakty, miniatury | Anonimowe CORS z `origin=*`; limity Wikimedia | 0 zł |
| Wikidata EntitySearch | Encje, opisy, identyfikatory | Limity Wikimedia; SPARQL ma osobne zasady | 0 zł |
| Openverse | Obrazy i licencje | Obserwowany limit anonimowy: 20/min burst, 200/day sustained | 0 zł |
| OpenAlex | Publikacje, autorzy, OA | 10 req/s bez klucza; dzienny budżet $0,10; darmowy klucz zwiększa budżet | 0 zł w limicie |
| Crossref | Metadane DOI | `rows` do 1000; kursory 5 min; kontakt w produkcji | 0 zł |
| Internet Archive | Książki, audio, wideo, archiwa | Maks. 10 000 posortowanych wyników; kolejkowanie | 0 zł |
| Open Library | Książki, okładki, wydania | Jawne `fields`, cache, rozsądna paginacja | 0 zł |
| GitHub Search | Repozytoria i licencje | Search 10/min bez tokenu; core 60/h/IP | 0 zł |
| Hugging Face | Modele i datasety | Licencja i warunki inference zależą od modelu | 0 zł w limicie |
| Europe PMC | Publikacje biomedyczne | Cache i umiarkowane tempo | 0 zł |
| Cleveland Museum | Obiekty i status CC0 | Publiczne API; cache | 0 zł |
| npm Registry | Paczki JavaScript | Publiczny endpoint; cache | 0 zł |
| Library of Congress | Zdjęcia, mapy, dokumenty | Warunki LOC; ograniczone wyniki | 0 zł |
| World Bank | Wskaźniki gospodarcze | Publiczne API; paginacja | 0 zł |
| Eurostat | Statystyki UE | Warunki ponownego wykorzystania; cache | 0 zł |
| arXiv | Preprinty | Umiarkowane tempo; opisny User-Agent | 0 zł |
| Zenodo | Rekordy badawcze | Odczyt publiczny; zapis wymaga konta | 0 zł |
| dane.gov.pl CKAN | Polskie datasety | Licencja zależy od dostawcy | 0 zł |

### 4.2 API wymagające klucza, tokena lub konta

Nie są wywoływane z frontendu bez zewnętrznego proxy. Sekretów nie ma w repozytorium.

| API | Wymaganie | Koszt / limit | Status integracji |
|---|---|---|---|
| Europeana | `wskey` projektowy do produkcji | Zależne od planu; klucz osobisty nieprodukcyjny | Tylko karta i instrukcja proxy |
| NASA | Klucz API; `DEMO_KEY` do testów | DEMO_KEY 30/h i 50/dzień/IP; własny domyślnie 1000/h | Brak klucza w frontendzie |
| Google Books | Klucz API | Quota zależne od projektu | Tylko karta |
| Smithsonian | Klucz API | Limity dostawcy | Tylko karta |
| Rijksmuseum | Klucz API | Limity dostawcy | Tylko karta |
| Freesound | Token / OAuth | Limity dostawcy | Tylko karta |
| Unsplash | Access Key | Free tier z limitami | Tylko karta |
| Pexels | API Key | Free tier z limitami | Tylko karta |
| Pixabay | API Key | Free tier z limitami | Tylko karta |
| DPLA | API Key | Limity dostawcy | Tylko karta |
| GeoNames | Konto i username | Darmowe konto z limitami i wymaganym credits | Tylko karta |

### 4.3 Koszty utrzymania huba

| Pozycja | Koszt | Uwaga |
|---|---:|---|
| GitHub Pages | 0 zł | Statyczne repozytorium |
| Domena `github.io` | 0 zł | Własna domena nie została zakupiona |
| Runtime JS/CSS | 0 zł | Brak zależności npm |
| IndexedDB / localStorage | 0 zł | Pamięć przeglądarki użytkownika |
| Backend | 0 zł | Nie istnieje |
| LLM | 0 zł | Asystent jest regułowy |
| Publiczne API | 0 zł w granicach free tier | Limity i CORS obowiązują |
| Testy lokalne | 0 zł | Tymczasowe pakiety testowe |
| Monitoring cykliczny | 0 zł | Nie skonfigurowano |

**Wniosek kosztowy:** aplikacja nie generuje stałych opłat. Ryzykiem są limity zewnętrznych API, ewentualne przyszłe plany premium oraz koszt backendu, jeśli zostanie dodany.

## 5. Konektory i sekrety

- Brak podłączonych aplikacji Arena w tej sesji.
- `gh` ma skonfigurowane uwierzytelnienie środowiskowe; token nie jest zapisywany w plikach projektu.
- Frontend nie odczytuje zmiennych środowiskowych.
- Klucze Google, Europeany, NASA, Smithsonian, Rijksmuseum, Freesound, Unsplash, Pexels, Pixabay i DPLA nie są przechowywane w kodzie.
- `DEMO_KEY` NASA nie został wpisany do repozytorium.

## 6. Ryzyka i ograniczenia

1. **CORS i sieć** — publiczne API może działać w curl, ale nie w przeglądarce. Aplikacja pokazuje błąd zamiast symulować wynik.
2. **Licencje mieszane** — 44 ostrzeżenia walidatora są świadomym sygnałem do sprawdzenia konkretnego obiektu.
3. **Niedziałające linki** — nie ma automatycznego monitoringu; dostępny jest ręczny test maks. 15 URL-i.
4. **Prywatność** — dane są lokalne, więc czyszczenie danych przeglądarki je usuwa. Backup jest ręczny.
5. **Pliki binarne** — nie wchodzą do JSON; trzeba pobrać je osobno.
6. **Testy zewnętrzne** — sandbox blokuje Wikipedia; pozostałe API nie były masowo testowane.
7. **Zależności testowe** — tymczasowy Puppeteer zgłosił ostrzeżenia audit. Nie są częścią runtime ani publikowanej aplikacji; nie wykonano `audit fix --force`.

## 7. Rekomendacje przed wdrożeniem produkcyjnym

- Dodać opcjonalny backend proxy tylko dla API wymagających sekretów.
- Przechowywać klucze w zmiennych środowiskowych / secret managerze, nigdy w JS.
- Uruchomić testy CORS dla docelowych dostawców w przeglądarce użytkownika.
- Wprowadzić harmonogram audytów tylko po uzgodnieniu częstotliwości i zasad `robots.txt`.
- Rozbudować testy o Firefox/WebKit i audyt axe.
- Zachować dystynkcję między licencją metadanych a licencją obiektu.
