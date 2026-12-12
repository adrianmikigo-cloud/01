# Pakiet wariantów zdjęć i ikon

Portal publikuje oryginalne pliki z `assets/images/` i `assets/posters/` w formacie
JPEG/WebP/AVIF. Obok nich dostępne są lekkie warianty generowane przez
`scripts/build-variants.py`. Oryginały pozostają niezmienione — warianty służą
do szybszego ładowania kart, list i widoku szczegółów.

## Poziomy

| Katalog | Zastosowanie | Maks. szerokość | Format |
| --- | --- | --- | --- |
| `assets/thumbs/` | karty wydarzeń, kafla miejscowości, aktualności | 512 px (zachowany proporcje) | JPEG, WebP, AVIF |
| `assets/large/` | szersze karty, widok szczegółów, duże hero | 1024 px (bez powiększania) | JPEG, WebP, AVIF |
| `assets/panorama/` | szerokie kadry do hero / mediów społecznościowych | kadr 16:9 w rozdzielczości źródła | JPEG, WebP, AVIF |

Struktura katalogów odzwierciedla źródła:

```
assets/thumbs/images/jpg/starogard-rynek-ratusz.jpg
assets/thumbs/posters/webp/pelplin-jarmark-bozonarodzeniowy-plakat.webp
assets/large/images/avif/tczew-most-kociewie.avif
assets/panorama/images/jpg/grodzisko-owidz-panorama.jpg
```

## Zasady generowania

- `thumbs` i `large` zachowują proporcje źródła. Wariant `large` używa
  `resize ...>` i nie powiększa pliku, więc dla zdjęć mniejszych niż 1024 px
  powstaje kopia w oryginalnej rozdzielczości.
- `panorama` jest generowany wyłącznie dla `assets/images` (fotografie), nie
  dla plakatów — przycinanie plakatu usuwałoby tytuł i dane wydarzenia. Dla
  kadrów pionowych (poniżej 1.15 proporcji) wariant nie jest tworzony.
- Kadr 16:9 jest przycinany symetrycznie w rozdzielczości źródła; nie ma
  upscalingu. Dlatego wymiary plików panoramicznych mogą sięgać od 640×360
  do 1280×720.
- Pliki są stripowane z metadanych EXIF (po poprawnej orientacji `auto-orient`).

## Integracja z witryną

`js/components/cards.js` (`picture()`) zestawia w `srcset`: miniaturę 512w,
wersję 1024w i oryginał 1280w. Dzięki temu przeglądarka wybiera najlżejszy
kandidat pasujący do szerokości kadru, a `sizes` jest teraz faktycznie
przekazywane do `<img>`. Wariant 512 px ładuje się więc na karcie, a duży
hero może użyć oryginału.

Opcja `panorama: true` wybiera dla fotografii kadr 16:9 z `assets/panorama/`
(zamiast miniatur i wersji dużych). Stosuje ją slider na stronie głównej:
dzięki temu wszystkie slajdy zdjęciowe mają ten sam, szeroki kadr, a plakaty
i zdjęcia bez wariantu panoramicznego (pionowe) zachowują pełny obraz.
`src` w `<img>` pozostaje zwykłym plikiem, więc brak kadru panoramicznego nie
pozostawia pustego pola — przeglądarka przejdzie do oryginału.

## Regeneracja

```bash
cd www32
python3 scripts/build-variants.py            # wszystkie poziomy
python3 scripts/build-variants.py --tier thumbs
python3 scripts/build-variants.py --tier panorama
```

Skrypt wymaga ImageMagick (`convert`). Wymiary i jakość można zmienić w
stałych `WIDTH` i `QUALITY` na początku pliku.

## Pakiet ikon

`assets/icons/` zawiera poza oryginalnym `favicon.svg`:

- `favicon-16.png`, `favicon-32.png`, `favicon-48.png` — rasterowe favikony;
- `favicon.ico` — klasyczny plik ICO z tymi samymi rozmiarami;
- `apple-touch-icon.png` (180×180) — ikona ekranu głównego iOS;
- `icon-192.png`, `icon-512.png` — ikony PWA z manifestu;
- `maskable-512.png` — wariant maskable z pełnym, ciemnym tłem.

Ikony generuje `scripts/build-icons.mjs` (wymaga `sharp`, np.
`npm install --no-save sharp`). Manifest i `index.html` odnoszą się do PNG,
więc instalacja aplikacji jako PWA ma komplet ikon w różnych systemach.
