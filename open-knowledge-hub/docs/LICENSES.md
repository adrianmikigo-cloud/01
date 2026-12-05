# LICENCJE I ATRYBUCJA

## 1. Zasada nadrzędna

**Darmowy dostęp nie oznacza open license, a open license nie zawsze oznacza brak warunków.**

Przed wykorzystaniem zasobu trzeba ustalić:

1. kto jest autorem/prawodawcą;
2. jaki dokładnie obiekt będziemy używać;
3. jaka licencja została przypisana do tego obiektu;
4. czy użycie jest prywatne czy komercyjne;
5. czy zachowujemy atrybucję i notice;
6. czy liczne prawa osoby, znak towarowy lub prywatność nie nakładają dodatkowych obowiązków.

Hub nie udziela porady prawnej.

## 2. Modele w aplikacji

`js/data/licenses.js` definiuje 18 wpisów, w tym:

- CC0;
- Public Domain;
- CC BY;
- CC BY-SA;
- CC BY-NC;
- CC BY-ND;
- MIT;
- Apache 2.0;
- BSD 2-Clause;
- BSD 3-Clause;
- ISC;
- OFL 1.1;
- GPL 3.0;
- All Rights Reserved;
- Open Data;
- Mixed;
- Custom Free;
- Unknown.

Dla każdego modelu aplikacja przechowuje odpowiedzi dotyczące:

- użytku prywatnego;
- użytku komercyjnego;
- modyfikacji;
- atrybucji;
- notice licencji;
- redystrybucji.

## 3. Statusy konserwatywne

| Status | Znaczenie |
|---|---|
| `verified` | Licencja została jawnie opisana w katalogu; nadal trzeba sprawdzić obiekt |
| `MIXED` | Różne obiekty mają różne licencje |
| `OPEN_DATA` | Dotyczy metadanych/datasetu, nie automatycznie treści |
| `CUSTOM_FREE` | Darmowe warunki niestandardowe |
| `UNKNOWN` | Brak potwierdzenia |

`verified` nie jest ważnością prawną ani wieczną gwarancją. Może oznaczać, że strona źródłowa jawnie publikuje daną licencję dla danej kategorii.

## 4. Przykłady pułapek

- **Open Library** — katalog książek; prawa zależą od wydania i skanu.
- **Internet Archive** — dostępny rekord może mieć różne prawa do plików.
- **Wikimedia Commons** — każdy plik ma własną stronę licencji.
- **Openverse** — wyszukiwarka zwraca licencję, ale trzeba sprawdzić rekord źródłowy.
- **Hugging Face** — model, kod i dataset mogą mieć różne licencje.
- **GitHub** — repozytorium bez licencji nie jest automatycznie open source.
- **NASA** — zasady ogólne nie zastępują sprawdzenia materiału i znaków towarowych.
- **Muzea** — CC0 dla obiektu nie zawsze obejmuje zdjęcie wykonane przez zewnętrznego fotografa.

## 5. Generator atrybucji

Generator uwzględnia:

```text
"Tytuł" — Autor
Źródło: URL
Licencja: nazwa + URL
Zmiany: opis, jeśli podano
```

Przykład:

```text
"Przykładowe dzieło" — Jan Kowalski
Źródło: https://example.com/dzielo
Licencja: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Zmiany: przycięcie, korekta koloru.
```

Dla CC0 atrybucja nie jest prawnym wymogiem w wielu jurysdykcjach, ale dobra praktyka źródłowa pozostaje.

## 6. License Checker w hubie

1. Wybierz zasób.
2. Sprawdź sześć odpowiedzi.
3. Przeczytaj ograniczenia.
4. Otwórz oryginalny tekst licencji.
5. Skopiuj wygenerowaną atrybucję.
6. Przed publikacją zweryfikuj konkretny plik/model/wydanie.

Checker nie pobiera automatycznie treści licencji z internetu. Nie twierdzi inaczej.

## 7. Eksport projektu

Rejestr projektu zawiera:

- nazwę;
- autora;
- licencję;
- użytek komercyjny;
- atrybucję;
- źródło;
- notatki.

To materiał do dokumentacji projektu, nie certyfikat zgodności.

## 8. Procedura przed użyciem komercyjnym

1. Otwórz oryginalny URL obiektu.
2. Zapisz datę weryfikacji.
3. Sprawdź, czy licencja dotyczy dokładnie tego pliku.
4. Sprawdź wymagania atrybucji i share-alike.
5. Sprawdź ograniczenia NC/ND.
6. Sprawdź prawa osób, znaki towarowe i dane osobowe.
7. Zachowaj kopię atrybucji w rejestrze projektu.
8. W razie wątpliwości skonsultuj się z prawnikiem.

## 9. Oficjalne teksty

- CC0: https://creativecommons.org/publicdomain/zero/1.0/
- CC BY 4.0: https://creativecommons.org/licenses/by/4.0/
- CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/
- MIT: https://opensource.org/license/mit
- Apache 2.0: https://www.apache.org/licenses/LICENSE-2.0
- GPL 3.0: https://www.gnu.org/licenses/gpl-3.0.html

Oryginalne źródło i tekst licencji są wiążące.
