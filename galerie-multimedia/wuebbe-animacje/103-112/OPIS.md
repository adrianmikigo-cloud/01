# WÜBBE — lokalna paczka rolek 103–112

Ta paczka zawiera dziesięć nowych, pionowych animacji powstałych według
`../POMYSLY-103-112.md`. Nie nadpisuje istniejących rolek 103–112 w repo
`adrianmikigo-cloud/reksio`: w jego aktualnej wersji numery te są już zajęte
innymi efektami. Dlatego galeria `01` używa tutaj względnych adresów `103-112/`.

## Mapowanie numerów względem upstream

To jest lokalny zestaw według briefu `../POMYSLY-103-112.md`, **nie odtworzenie
rolek z `reksio`**. W upstream `projects/wuebbe-animacje/OPIS.md` te same numery
opisują inne koncepcje. Tabela rozdziela oba źródła (efekt / zdjęcie):

| Nr | Upstream `reksio` | Lokalna paczka `103-112` |
|---|---|---|
| 103 | świt / `plac` | promienie / `forwarder` |
| 104 | ostrość / `galezie` | kałuża / `naczepa` |
| 105 | malowanie światłem / `tory` | pył / `droga` |
| 106 | cień chmury / `pole` | śnieg / `drzewo` |
| 107 | woda / `transport` | deszcz 2 / `transport` |
| 108 | pyłek / `zniwa-dron` | wióry / `rebak` |
| 109 | dolly zoom / `rebak` | iskry 2 / `plac` |
| 110 | pseudo-3D / `deere` | mgła / `lot` |
| 111 | anamorficzny / `ciezarowka` | mapa / `tory` |
| 112 | ołówek / `crambo` | tęcza 2 / `pole` |

W briefie 106 przewidywano nowe zimowe zdjęcie; lokalna realizacja używa
istniejącego `drzewo`, więc jest to udokumentowana różnica między brief a paczką,
nie upstream 106. Pozostałe lokalne koncepcje są zgodne z wariantami z briefu.

## Filmy

| Nr | Plik bazowy | Zdjęcie | Efekt |
|---|---|---|---|
| 103 | `wuebbe_rolka-103-promienie_v1.mp4` | `forwarder` | trzy miękkie snopy światła, drobny pył |
| 104 | `wuebbe_rolka-104-kaluza_v1.mp4` | `naczepa` | odbicie w kałuży, małe fale i krople |
| 105 | `wuebbe_rolka-105-pyl_v1.mp4` | `droga` | złoty pył i turbulencyjny dryf |
| 106 | `wuebbe_rolka-106-snieg_v1.mp4` | `drzewo` | trzy plany drobnego śniegu |
| 107 | `wuebbe_rolka-107-deszcz2_v1.mp4` | `transport` | drobny deszcz, mokra szyba, wycieraczka |
| 108 | `wuebbe_rolka-108-wiory_v1.mp4` | `rebak` | małe wióry z rotacją i oporem |
| 109 | `wuebbe_rolka-109-iskry2_v1.mp4` | `plac` | małe iskry, krótki ogon, ciepła łuna |
| 110 | `wuebbe_rolka-110-mgla_v1.mp4` | `lot` | trzy warstwy porannej mgły |
| 111 | `wuebbe_rolka-111-mapa_v1.mp4` | `tory` | warstwice, róża wiatrów, pinezka |
| 112 | `wuebbe_rolka-112-tecza2_v1.mp4` | `pole` | dwa łuki tęczy z dyspersją RGB |

Każdy master ma **1080×1920 px, 30 kl./s, 9,0 s, H.264/yuv420p, bez dźwięku**.
Okładka jest zapisana w `okladki/`, podgląd 540×960 w `podglad/`. Ruchome tło
bez logo (6 s, pętla) i jego JPG są w `tla/ruchome/`.

## Źródła i prawa

- Zdjęcia pochodzą z materiałów firmy WÜBBE (`wuebbe-forst.de`) i są kopią plików
  z katalogu `reksio/projects/wuebbe-animacje/zdjecia/`.
- Użytkownik potwierdził zgodę na ich użycie 24.12.2026. Przed publikacją na
  Facebooku nadal obowiązuje pisemna zgoda właściciela marki, zgodnie z notatką
  w głównym `OPIS.md` projektu.
- Nie dodano nowych danych firmy ani nowych lokalizacji. Teksty ograniczają się
  do elementów logo: `FORST / UND / LANDSCHAFTSPFLEGE`, `WÜBBE`, `WINSEN (LUHE)`.
- `logo/Logo_Wuebbe_weiss.svg` jest w rzeczywistości wersją **kolorową**: białe
  elementy i zieleń `#94C11F`. Kształt i kolory logo nie są zmieniane. Moduł
  `src/efekty.py` dodaje jedynie miękkie, ciemne tło i delikatną obwódkę pod
  znakiem, żeby drobny zielony podpis był czytelny na jasnym zdjęciu.

## Produkcja i render

Kod źródłowy jest w `src/`: `silnik.py`, `foto.py`, `efekty.py`, `krople.py` i
dziesięć skryptów `r103…r112`. Zależności: Pillow, numpy, OpenCV, numba,
resvg-py, imageio-ffmpeg. Z katalogu `src/`:

```bash
python3 r103_promienie.py                 # master + okładka + podgląd + tło
python3 r103_promienie.py 0.5 4.4 6.8 7.8 # arkusz próbny w /tmp/ark/
python3 r103_promienie.py tlo             # tylko ruchome tło
```

Wspólny finał używa `Logo(700, 540, 900)`: cały znak ma marginesy boczne 190 px,
a dolna krawędź podpisu kończy się około y=1169, czyli poza strefą przycisków.
Efekty cząsteczek gasną przed wejściem logo; ostatnie 1,5 s jest statyczne.

## Kontrola jakości

- `qa.py` mierzy klatkę finałową: geometrię logo, medianę i 5. percentyl jasności
  białych/zielonych części oraz tło obok nich.
- Arkusze próbne i końcowy arkusz kontaktowy: `arkusz-wuebbe-103-112.jpg`.
- Wyniki: [`QA.md`](QA.md), surowe pomiary w `qa-klatki.jsonl` i `qa-media.jsonl`.
  Wszystkie mastery przechodzą format, dekodowanie i brak dźwięku; wykryte
  migotanie dla wszystkich dziesięciu wynosi 0,0000 w opisanym pomiarze.
  Najwyższa mediana tła przy zielonym podpisie to 0,230 (104), a białe części
  mają p5=0,988. Arkusz kontaktowy jest gotowy.
