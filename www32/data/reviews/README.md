# Zbiory zatwierdzone edytorsko

Pliki w formacie `kociewie-event-editorial-review-v1` trafiają tutaj po ręcznej
weryfikacji treści (tytuł, daty, miejsce, organizator, źródło). Plik jest
artefaktem roboczym — **nie jest źródłem danych portalu** i nie zmienia
`data/events.json` sam z siebie.

Obecne zbiory:

- `kociewie-event-editorial-review-2026-12-13.json` — 5 wydarzeń
  (`filmowe-soboty-w-bibliotece-grudzien-2026`,
  `drogi-do-wolnosci-przeglad-piosenki-tczew-2026`,
  `cysterski-jarmark-bozonarodzeniowy-pelplin-2026`,
  `star-wars-x-wing-gra-figurkowo-planszowa-swiecie-2026`,
  `wigilijne-spotkanie-tczewian-tczew-2026`); `autoPublish: false`.

Raporty z osobnej strony `zatwierdzanie.html` używają formatu
`kociewie-content-approval-v1`. Zawierają decyzje dla treści, danych i
multimediów oraz statusy `pending`, `approved`, `changes`, `rejected` i
`outdated`. Status `outdated` oznacza, że katalog zmienił się po decyzji —
takiego wpisu nie wolno publikować bez ponownej akceptacji. Eksport również
ma `autoPublish: false` i wymaga ręcznego zastosowania.

## Jak zastosować
1. Sprawdzić każdą zmianę względem `data/events.json` (3 pozycje z tego zbioru już
   są na liście i mają identyczne pola — jedyną różnicą są decyzje zdjęć).
2. Dla nowych zdjęć pobrać pliki do `assets/images/` i wygenerować warianty
   (jpg/webp/avif), zaktualizować `image` oraz wpis w `gallery`.
3. Dopisać nowe wydarzenia do `data/events.json` (lista posortowana rosnąco po
   `startDate`) i uruchomić `node scripts/build-pages.mjs`.
4. Dopiero potem usunąć plik zbioru lub oznaczyć go jako zastosowany.

Decyzje zdjęć w `editorial.photoDecisions` są **zmianą głównego zdjęcia**, nie
pełnym zamiennikiem galerii — pozostałe warianty pozostają bez zmian.
