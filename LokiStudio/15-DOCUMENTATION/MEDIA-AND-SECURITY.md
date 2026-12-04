# Media i bezpieczeństwo

- Nigdy nie umieszczaj w Git tokenów API, haseł, kluczy prywatnych, danych osobowych klientów ani prywatnych nagrań.
- Surowe nagrania wideo, ścieżki audio (stemy), wagi modeli i ciężkie rendery przechowuj w magazynie zewnętrznym.
  W repozytorium trzymaj manifest (nazwa pliku, lokalizacja zewnętrzna, suma kontrolna, licencja, właściciel).
- Dla materiałów generowanych przez AI zapisuj pochodzenie, wersję modelu, seed i prompt oraz weryfikuj prawa użycia.
- Jeśli repozytorium jest publiczne, nie przechowuj w `12-CLIENT-PROJECTS/` żadnych danych poufnych.
- Publiczne paczki binarne i instalatory dystrybuuj przez GitHub Releases zamiast bezpośrednich commitów.
