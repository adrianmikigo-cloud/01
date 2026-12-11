# Okładki kategorii — „keyframe panorama”

Obrazy zastępujące samą ikę w kafelach kategorii. Dla każdej z 16 kategorii
w `data/categories.json` istnieją dwa zestawy wariantów:

- `*-cover` i `*-cover-label` — kompozycje nałożone na **wygenerowane
  ilustracje** (grafika tematyczna dla danej nazwy kategorii),
- `*-keyframe-label` — nadal kompozycja z **rzeczywistych zdjęć** wydarzeń
  (3 kadry w rzędzie + pas z nazwą); warianty te nie są już używane przez
  kafle, pozostają jako alternatywa dla banerów.

## Warianty

| Prefiks pliku | Zawartość | Zastosowanie |
| --- | --- | --- |
| `*-keyframe-label.webp/.avif` | 2–3 panoramiczne kadry (klatki) obok siebie + ciemny pas z nazwą kategorii i liczniką | gotowy obraz, np. jako podkład kafla lub baner kategorii |
| `*-cover-label.webp/.avif` | kadr 1600×600 z ciemnym gradientem i napisem kategorii (16:9) | karta „slajdowa” na stronie głównej (`categorySlide()`) |
| `*-cover.webp/.avif` | pojedynczy kadr pełnoekranowy bez tekstu | podkład pod etykietę nakładaną przez HTML/CSS (elastyczny motyw, dostępny tekst alternatywny) |

Przykład: `assets/covers/kultura/kultura-keyframe-label.webp` (90 KB),
`assets/covers/kultura/kultura-cover.webp` (73 KB).

## Zasady kompozycji

- **Wybór zdjęć** — z `data/events.json`: wszystkie różne `image.jpg` i zdjęcia
  z `gallery` wydarzeń w danej kategorii. Sortowanie preferuje zdjęcia bez słowa
  „plakat” (plakaty są pełne tekstu) i obrazy zbliżone do proporcji 16:9.
- **Kadry** — każde zdjęcie jest przycinane do kwadratu kadru (środek kadru,
  bez powiększania) i skalowane do panelu; kadry nie powielają się.
- **Typografia** — napisy renderowane fontem **Oswald**, którym jest
  `--font-display` w witrynie; rozmiar 56 px na 1600 px szerokości.
- **Kategoria z jednym zdjęciem** — `turystyka` ma tylko jedno zdjęcie
  (`bory-tucholskie-kociewie-las.jpg`), więc dostaje warianty `*-cover-label`
  i `*-cover` zamiast zestawu klatek.

## Ilustracje

`*-cover` i `*-cover-label` komponuje `scripts/build-category-art.py`. W
katalogu źródłowym (`<katalog>/`) leży jeden plik PNG na kategorię, nazwany
identyfikatorem (`kultura.png`, `teatr.png`, …). Skrypt:

1. przycina ilustrację do kadru 1600×600 (środek, bez powiększania),
2. zapisuje wariant bez tekstu (`*-cover`),
3. nakłada gradient ciemniejący od góry do dołu i dodaje napis
   (`KATEGORIA`, nazwa kategorii, `KOCIEWIE LIVE`) → `*-cover-label`.

Napis jest renderowany w Oswald, 56 px przy szerokości 1600 px — na karcie
16:9 o szerokości ok. 416 px daje to ok. 15 px, czyli czytelny rozmiar.

## Formaty i wagi

- WebP, quality 78 — 65–150 KB na obraz.
- AVIF, quality 62 — ok. 40–80 KB na obraz.
- 1600 × 600 px (proporcja 8:3), JPEG/WebP/AVIF są lokalne, bez CDN.

## Regeneracja

```bash
cd www32
# warianty z ilustracji (*-cover, *-cover-label)
python3 scripts/build-category-art.py /sciezka/do/plikow/png
# warianty keyframe ze zdjęć (*-keyframe-label)
python3 scripts/build-category-covers.py
```

`build-category-art.py` czyta tylko PNG-y i `data/categories.json`; nie
dotyka zdjęć wydarzeń. `build-category-covers.py` nadal czyta
`data/events.json` i dotyczy wyłącznie wariantów keyframe.

## Integracja

Okładki są już podpięte do kafla kategorii:

- `data/categories.json` ma pole `cover` wskazujące
  `assets/covers/<id>/<id>-cover.webp` (wariant bez tekstu),
- `categoryTile()` w `js/components/cards.js` renderuje je jako
  `<span class="cat-tile__media" aria-hidden="true">` z `<picture>`
  (AVIF + WebP),
- `css/views.css` ustawia je jako warstwę tła (`object-fit: cover`, lekka
  przezroczystość) i dodaje gradient pod nazwę kategorii, żeby etykieta
  pozostała czytelna w jasnym i ciemnym motywie,
- `.github/scripts/build-pages-artifact.py` kopiuje cały katalog `covers/`.

Warianty z tekstem (`*-keyframe-label`, `*-cover-label`) są gotowe jako
samodzielne obrazy — np. do materiałów zewnętrznych lub banera kategorii.
'''
