# BEZPIECZEŃSTWO I PRYWATNOŚĆ

## 1. Model zagrożeń

Aplikacja jest statyczna i działa w przeglądarce użytkownika. Najważniejsze zagrożenia:

- XSS przez nazwy, opisy i odpowiedzi API;
- niebezpieczne protokoły w linkach;
- wyciek sekretów przez frontend;
- nadmierne obciążanie publicznych API;
- utrata danych przez wyczyszczenie przeglądarki;
- niezaufane linki i phishingu;
- nietrafne założenie, że darmowy zasób jest legalny do użycia.

## 2. Ograniczenie URL

`safeUrl()` i `normalizeUrl()` akceptują wyłącznie `http:` i `https:`. Odrzucają:

- `javascript:`;
- `data:`;
- `file:`;
- adresy z loginem i hasłem.

Publiczny API Tester startuje z lokalnego rekordu `baseUrl`, nie z dowolnego URL-a użytkownika.

## 3. XSS

- dynamiczny tekst przechodzi przez `escapeHtml`;
- odpowiedzi API są traktowane jako dane;
- zewnętrzne linki mają `rel="noopener noreferrer"`;
- aplikacja nie wykonuje HTML/JS z odpowiedzi API;
- importowane kategorie są filtrowane względem znanej listy;
- nieznane licencje pozostają `UNKNOWN`.

## 4. Sekrety

Frontend nie przechowuje kluczy:

- Europeany;
- NASA;
- Google Books;
- Smithsonian;
- Rijksmuseum;
- Freesound;
- Unsplash;
- Pexels;
- Pixabay;
- DPLA.

Te integracje wymagają backendu proxy i secret managera. Nie należy dodawać kluczy do:

- `js/`;
- `localStorage`;
- IndexedDB;
- URL-i w repozytorium;
- zrzutów ekranu;
- raportów;
- commitów.

## 5. Prywatność

Brak:

- kont;
- telemetrii;
- analytics;
- reklam;
- serwera aplikacyjnego;
- wysyłania biblioteki do właściciela repozytorium.

Dane lokalne:

- IndexedDB — ulubione, własne zasoby, kolekcje, projekty, pliki, raporty;
- localStorage — ustawienia, historia, ostatnio używane, znacznik seedów.

Wyniki Live Search są w pamięci do momentu zapisania odkrycia.

## 6. Backup

Backup JSON zawiera:

- ulubione;
- własne zasoby;
- kolekcje;
- projekty;
- raporty;
- ustawienia;
- manifest plików bez binariów.

Import z backupu przywraca **zasoby**. Nie jest to pełny przywracacz stanu. Pliki trzeba pobrać osobno. Kolekcje i projekty można odtworzyć ręcznie lub osobnym narzędziem.

## 7. API i rate limiting

Aplikacja:

- wykonuje jedno żądanie na akcję;
- ogranicza wyniki do 20;
- stosuje timeout 12 s;
- nie ma pętli retry;
- link checker sprawdza maks. 15 źródeł sekwencyjnie;
- nie uruchamia cyklicznych zapytań;
- respektuje jawne błędy 401/403/429;
- nie omija CORS, logowania ani paywalla.

## 8. Linki zewnętrzne

Katalog zawiera linki kuratorskie, ale ich treść może się zmienić. Nie należy traktować zewnętrznej strony jako instrukcji dla agenta lub użytkownika. Przed pobraniem pliku sprawdź domenę, typ pliku i licencję.

## 9. Pliki użytkownika

File Manager:

- nie wysyła plików na serwer;
- zapisuje `Blob` w IndexedDB;
- renderuje SVG jako obraz, nie jako aktywny dokument aplikacji;
- pokazuje tekst w elemencie `pre`;
- nie wykonuje załączonego kodu;
- pozwala pobrać i usunąć plik.

## 10. Znane ograniczenia

- brak Content Security Policy skonfigurowanej po stronie hostingu;
- brak Service Workera i offline cache;
- brak szyfrowania lokalnej bazy — chroną ją uprawnienia przeglądarki i systemu;
- brak backendowej autoryzacji;
- brak automatycznych podpisów cyfrowych raportów;
- brak kontroli, czy użytkownik ma prawo przesłać konkretnego pliku.

## 11. Zgłaszanie problemu

Nie publikuj sekretów ani danych osobowych w issue. Opisz:

- wersję przeglądarki;
- krok odtworzenia;
- oczekiwane i rzeczywiste zachowanie;
- zanonimizowany zrzut ekranu;
- nazwę API, jeśli problem dotyczy integracji.
