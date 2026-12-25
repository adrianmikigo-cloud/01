# Plan wdrożenia galerii na GitHub Pages — krok po kroku

Cel: opublikować obie galerie (`wuebbe-animacje/`, `tla-i-tekstury/`) na GitHub Pages
i uzyskać działające, publiczne linki. Dokument opisuje wdrożenie wykonane dla tego
wydania oraz ścieżkę docelową na repozytorium `reksio`.

## Architektura publikacji

```
Ten PR (gałąź arena/...) ──merge──► main repo 01 ──► GitHub Pages ──► https://adrianmikigo-cloud.github.io/01/galerie-multimedia/…
                                                                                    │
Muzyka/mediów NIE kopiujemy: pliki MP4/JPG nadal serwuje repo reksio ◄─────────────┘
( URL-e absolutne w data.js — działają spod każdej domeny Pages )
```

- **Teraz:** Pages repozytorium `01` (folder `/galerie-multimedia/`).
- **Docelowo (Faza 1 z `PLAN.md`):** te same 4 pliki per galeria w repo `reksio`
  pod historycznymi ścieżkami `projects/wuebbe-animacje/` i `media/grafika/tla-i-tekstury/`,
  gdzie URL-e mediów staną się lokalne (same-origin; atrybut `download` zacznie wymuszać pobranie).

## Kroki wykonania (to wydanie)

1. **Przygotowanie plików** — `index.html`, `style.css`, `slider.js`, `data.js` per galeria
   + hub `index.html`, `README.md`, `PLAN.md`, `PLAN-WDROZENIA.md`, `tests/smoke.cjs`.
2. **Bramki jakości przed wysyłką** (wszystkie zielone przed commitem):
   - `node --check` każdego JS, parser HTML (3 strony), balans `{}` w CSS;
   - test runtime jsdom: **29 PASS / 0 FAIL** (`tests/smoke.cjs`);
   - kontrola danych: każdy URL z `data.js` istnieje w repo `reksio` (audyt API);
   - brak `transition: all`, brak `ease-in`, kontrast AA ≥4,5:1 dla par tekst/tło.
3. **Commit** — wyłącznie nowy folder `galerie-multimedia/`; zero modyfikacji
   istniejących plików repo (łatwy rollback, czysty diff w PR).
4. **Push gałęzi** `arena/520d4dbc-01` → **PR do `main`**.
5. **Merge** (dyspozycja właściciela: „daj na Pages”) — merge commit, bez squasha,
   żeby dało się wycofać jednym revert-em.
6. **Build Pages** — obserwacja `GET /repos/{owner}/{repo}/pages/builds/latest`
   do statusu `built` (zwykle 1–3 min dla statycznej strony bez Jekyll builda; repo ma `.nojekyll`).
7. **Weryfikacja produkcyjna** — pobranie żywych URL-i i sprawdzenie:
   - hub `/01/galerie-multimedia/` zwraca tytuł „Galerie multimediów”;
   - `/01/galerie-multimedia/wuebbe-animacje/` i `/tla-i-tekstury/` zwracają galerie;
   - `style.css`/`slider.js`/`data.js` serwowane z nowym `?v=` (cache-busting po każdej zmianie silnika).
8. **Przekazanie linków** właścicielowi + wpis w `PLAN.md` (Faza 1 = zrobione dla repo `01`).

## Rollback (gdyby coś poszło nie tak)

| Sytuacja | Akcja | Czas |
|---|---|---|
| Galerie działają źle na produkcji | `git revert <merge-commit>` na `main` → push → Pages przebudowuje się sam | ~3 min |
| Chcesz wrócić do starych stron w repo `reksio` (po późniejszej kopii tam) | przywróć `index.html` z taga/gałęzi backupu utworzonego przed kopią (krok 1 Fazy 1 w `PLAN.md`) | ~5 min |
| Tylko cache przeglądarki serwuje starą wersję | podnieś `?v=N` w `index.html` (CSS/JS) — bez przebudowy czegokolwiek innego | 1 commit |

## Ryzyka i mitygacja

| Ryzyko | Mitygacja |
|---|---|
| Cache CDN/przeglądarek po podmianie plików | `?v=` przy CSS/JS; po merge-linki zawsze z nowym numerem wersji |
| Media cross-origin (`download` ignorowany spoza `reksio`) | odpowiedzialne pobieranie: link otwiera/pobiera plik wg przeglądarki; pełny wymuszony download od dnia kopii do `reksio` |
| Konflikt gałęzi z `main` | przed PR porównanie z `origin/main`; PR pokazuje mergeable = true dopiero po teście GitHuba |
| Build Pages trwa / utknie | polling API builds; przy `errored` — podgląd logu buildu i ponowne wyzwolenie nową pustą zmianą w folderze galerii |
| Duża paczka repo (wiele projektów) | dodawany jest wyłącznie folder `galerie-multimedia/` (~250 KB tekstu; media poza repo) |

## Kryterium „done” tego wdrożenia

- [ ] PR zmergowany do `main`, build Pages = `built`
- [ ] Trzy żywe URL-e zwracają 200 z właściwymi tytułami galerii
- [ ] Test smoke (jsdom) nadal 29/29 na plikach z repo
- [ ] Linki przekazane właścicielowi wraz z informacją o rollbacku

## Ścieżka docelowa: repo `reksio` (po tym wdrożeniu)

1. Tag backupu w `reksio` (np. `pre-galeria-2026` na starych `index.html`).
2. Decyzja D1 w `PLAN.md` (3 ruchome pliki spoza strony) — rozstrzygnąć przed kopią.
3. Kopia 4 plików per galeria do ścieżek historycznych; opcjonalnie URL-e względne
   (usunięcie prefiksu domeny z pól `src/poster/download/thumb` w `data.js`).
4. Weryfikacja na żywych adresach `…/reksio/projects/wuebbe-animacje/` i
   `…/reksio/media/grafika/tla-i-tekstury/` + test pobierania (same-origin `download`).
5. Aktualizacja `?v=` w linkach menu serwisu REKSIO (jeśli istnieją) na nowy wygląd galerii.
