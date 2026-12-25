# Galerie multimediów — WUEBBE + Tła REKSIO

Nowoczesne galerie internetowe do prezentowania multimediów dla dwóch projektów
żyjących w repozytorium `adrianmikigo-cloud/reksio` (GitHub Pages):

| Galeria (ten katalog) | Oryginał | Zawartość |
| --- | --- | --- |
| `wuebbe-animacje/` | `reksio/projects/wuebbe-animacje/` | 62 pionowe rolki MP4 z logo WUEBBE (51–112; 103–112 w lokalnej paczce) |
| `tla-i-tekstury/` | `reksio/media/grafika/tla-i-tekstury/` | 45 ruchomych MP4 + 36 pionowych JPG + 15 kwadratowych JPG |

Obie galerie korzystają z **identycznego silnika** (`style.css` + `slider.js`),
różnią się tylko danymi (`data.js`) i kolorem akcentu (WUEBBE: zieleń marki `#94c11f`,
REKSIO: czerwień `#e8322a`). Starsze media wskazują oryginalne adresy na GitHub Pages.
Nowa paczka WUEBBE **103–112** ma własne pliki w `wuebbe-animacje/103-112/` i względne
adresy w `data.js`; nie nadpisuje istniejących rolek o tych samych numerach w `reksio`.

## Co potrafi slider (oba projekty)

- **Proste strzałki ‹ › po bokach** podglądu — poprzedni / następny materiał (zapętlone),
  licznik `n / N`, nazwa grupy, tytuł, opis i metadane (czas/rozmiar).
- **Przycisk pełnego ekranu ⛶** (prawy górny róg podglądu, klawisz `F`) — pełny ekran
  obejmuje slider z paskiem miniatur; fallback `position:fixed`, gdy przeglądarka
  nie wspiera Fullscreen API dla elementów.
- **Dopasowanie do okna przeglądarki** — podgląd ma wysokość okna (`100dvh`),
  a materiał (`video`/`img`) używa `object-fit: contain`, więc zawsze maksymalnie
  wykorzystuje okno **bez przycinania**. Rolki 9:16 na szerokim ekranie dostają
  rozmyte, ambientowe tło z własnej okładki. Po zmianie rozmiaru okna, obrocie
  telefonu i wejściu/wyjściu z pełnego ekranu przelicza się automatycznie (CSS).
- **Gest przeciągania** — materiał idzie 1:1 za palcem/kursorem, po puszczeniu
  „doskakuje" do następnego/poprzedniego lub wraca (próg odległości lub prędkości).
- **Klawiatura** — `←`/`→` zmiana (bez długiej animacji), `Spacja` gra/pauza,
  `Home`/`End` pierwszy/ostatni, `F` pełny ekran, `Esc` wyjście/wyczyszczenie szukania.
- **Pasek miniatur (filmstrip)** pod podglądem + **siatka wszystkich materiałów**
  poniżej z filtrami grup i wyszukiwarką (z ignorowaniem polskich znaków).
  Kliknięcie miniatury/karty przewija do podglądu.
- **Pobieranie** — pełne MP4/JPG oraz okładka (WUEBBE) / JPG (tła) zawsze pod ręką.
- **Pokaz slajdów** — automatyczne przechodzenie co 6 s (przycisk „Pokaz").
- **Linkowanie** — aktywny materiał w adresie `#id` (np. `#93`), działa odnośnik bezpośredni.
- **Dostępność i mobile** — `prefers-reduced-motion` wyłącza autoplay i animacje,
  cele dotykowe ≥ 44 px, `:focus-visible`, aria-labels, bezpieczne strefy ekranu,
  hover tylko na urządzeniach z prawdziwym kursorem.

## Animacje (wg skilli `emil-design-eng`, `animate`, `gestures`, `mobile-native`)

- Tylko `transform`/`opacity`; mocne `ease-out: cubic-bezier(0.23,1,0.32,1)`;
  elementy UI 140–260 ms, zero `transition: all`.
- Przejścia kierunkowe przy zmianie materiału, kaskada tekstu w panelu informacji,
  błysk ikony gra/pauza po kliknięciu w materiał, pasek postępu wideo.
- Gest: faza TRACK = pozycja 1:1 za palcem (bez easingu), faza RELEASE = szybkie
  dokończenie ruchu lub snap-back. Pionowy scroll strony nie jest blokowany
  (`touch-action: pan-y`).

## Jak uruchomić lokalnie

```bash
cd galerie-multimedia
python3 -m http.server 8000 --bind 0.0.0.0
# http://localhost:8000/            — hub z linkami
# http://localhost:8000/wuebbe-animacje/
# http://localhost:8000/tla-i-tekstury/
```

## Jak opublikować na żywych adresach

W tej lokalnej wersji wdróż cały katalog `galerie-multimedia/`, włącznie z
`wuebbe-animacje/103-112/`. Starsze media nadal korzystają z absolutnych adresów
GitHub Pages; nowa paczka musi być dostępna pod względną ścieżką
`wuebbe-animacje/103-112/` względem galerii.

Jeżeli wdrożenie ma trafić do `reksio/projects/wuebbe-animacje/`, skopiuj również
lokalny katalog `103-112/` obok plików silnika. Nie nadpisuj istniejących w upstream
plików rolek 103–112; same pliki `index.html` i `data.js` bez tej paczki nie wystarczą.
Pliki `tla-i-tekstury/` można wdrożyć analogicznie do `media/grafika/tla-i-tekstury/`.

> Uwaga: oryginalne strony w repo `reksio` miały też przyciski „ZIP" paczek grup —
> w nowej galerii zastąpiono je bezpośrednim pobieraniem pojedynczych plików.
> Grupowe ZIP-y nadal można pobrać z poprzedniej wersji strony w historii repo.

## Nowe materiały

Dodaj wpis do `items` w `data.js` danej galerii (id, tytuł, opis, meta, grupa,
type `video`/`image`, src, poster, download…). Slider, siatka, filtry i miniatury
zaktualizują się same.

## Zestaw skilli użyty do animacji i designu (audyt)

Tak — zestaw jest kompletny i zweryfikowany audytem każdej galerii względem tych skilli:

| Skill | Co wnosi do tej galerii |
| --- | --- |
| `strony-www` | struktura strony, zmienne designu, RWD, checklista interakcji, jakość przed oddaniem |
| `web-quality` | audyt końcowy: HTML/CSS/JS, a11y (aria-label, focus-visible, kontrast), SEO/meta, wydajność |
| `emil-design-eng` | filozofia: animować tylko gdy trzeba, mocne easingi, brak `transition: all`, press feedback, tabela Before/After |
| `animate` | decyzje co/po co/jak animować; WAAPI zamiast biblioteki; easingi `0.23,1,0.32,1` / `0.77,0,0.175,1`; czasy <300 ms |
| `choreograph` | panel info: lead/support/dekoracja, nierówny stagger, suma ≤285 ms; wymiana materiału z nachodzeniem (jeden gest) |
| `gestures` | drag 1:1 za palcem bez easingu, release z prędkością, snap-back, przerwanie animacji gestem |
| `apple-design` | odpowiedź na pointer-down, śledzenie historii pozycji, prędkość z ostatnich ~120 ms, reset animacji z wartości bieżącej |
| `mobile-native` | `100dvh`, `touch-action: pan-y`, hover tylko `(hover:hover) and (pointer:fine)`, tap highlight off, safe-area, input 16px |
| `animation-performance` | tylko `transform`/`opacity`, animacje WAAPI poza wątkiem głównym, progress przez rAF, statyczny blur ambienta |
| `find-animation-opportunities` | świadome przyjęcia (press feedback, wejście siatki, mostki między stanami) i odrzucenia: animacja klawiatury (częstotliwość 100+/dzień), duże ruchy kart przy hover, animowanie całego kontenera info |
| `review-animations` | normy końcowe: brak `ease-in`, brak `scale(0)`, press 0.95–0.98, czasy UI <300 ms, `prefers-reduced-motion` |

Audyt wykrył i naprawił m.in.: zbyt mocne press-scale strzałek, równy „metronomiczny"
stagger panelu, kolejkową (nie nachodzącą) wymianę materiału po przeciągnięciu,
prędkość gestu liczona ze średniej oraz błąd WAAPI (`fill: forwards` animacji wyjścia
mógł zgasić nowy materiał) — wszystkie animacje `mediaWrap` są teraz czyszczone przy
przejęciu gestem lub zmianie materiału.

## Testy i dalszy rozwój

- `tests/smoke.cjs` — test runtime (jsdom, 29 asercji: nawigacja, filtry, szukanie,
  deep-link, fullscreen fallback, aria-live). Uruchomienie w nagłówku pliku.
- `PLAN.md` — plan dalszego rozwoju obu stron: decyzje do podjęcia, fazy wdrożenia,
  backlog z priorytetami i kryteriami akceptacji oraz checklista przed każdym wydaniem.
