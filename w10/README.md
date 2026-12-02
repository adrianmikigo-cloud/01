# w10 — pipeline rolek 9:16 z napisami

Katalog roboczy do zadania **„profesjonalna rolka video z napisami SRT”**.
Cały render jest zautomatyzowany: jedno polecenie → gotowy plik MP4 + SRT + ASS + miniatura.

```
w10/
├── scripts/
│   ├── caption_core.py   # SRT → grupy słów → ASS (kolory, animacje, pozycja)
│   └── make_roll.py      # kadr 9:16, detekcja twarzy, cięcie ciszy, render, miniatura
├── fonts/
│   ├── Oswald-Bold.ttf   # typografia napisów (kondensowany, „viralowy” krój)
│   └── Inter-Bold.ttf
├── output/               # TU trafiają pliki finalne
└── demo/                 # render testowy (materiał zastępczy, nie docelowy)
```

## Użycie

```bash
# ffmpeg z libass + fontconfig
export FFMPEG_BIN=/tmp/venv/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2

python3 w10/scripts/make_roll.py \
  --video BielonS001/<plik>.mp4 \
  --srt   BielonS001/<plik>.srt \
  --out   w10/output
```

Opcje: `--max-words 3`, `--fps 60`, `--crf 19`, `--zoom` (delikatny push-in),
`--no-trim` (bez cięcia ciszy), `--no-smart-crop` (kadr centralny).

## Co robi pipeline

| Etap | Realizacja |
|---|---|
| Format | 1080×1920, H.264 High, `yuv420p`, `+faststart`, 30 lub 60 fps wg źródła |
| Kadr | wycięcie okna 9:16; okno centrowane na **medianie pozycji twarzy** (Haar cascade, 2 Hz) — bez obcinania głowy |
| Napisy | 2–4 słowa na grupę, Oswald Bold 132 px, biały tekst + czarny obrys 7 px i cień |
| Kolory | żółty/czerwony **tylko** na słowach mocnych (walka, nigdy, mistrz, poddawaj, zwycięstwo…), maks. 1–2 na grupę |
| Animacje | fade 90/70 ms, pop 107%→100% w 120 ms na całą grupę, 118%→100% na słowie kluczowym |
| Pozycja | docelowo 70–82% wysokości (Y≈1440–1574 px); jeśli twarz schodzi nisko, algorytm wybiera najbliższą wolną strefę i **nie zasłania twarzy** |
| Cięcie | usuwane tylko puste fragmenty (cisza > 0,70 s), z 0,18 s oddechu wokół wypowiedzi; kolejność i treść zdań bez zmian, SRT przeliczane na nową os czasu |
| Dźwięk | oryginalny głos, `loudnorm I=-16 TP=-1.5`, bez podkładu muzycznego |
| Kontrola | `raport_renderu.json`: liczba twarzy, pozycja napisów, kolizje z twarzą, długość po cięciu |

## Wynik testu (materiał zastępczy)

`w10/demo/out/` — 720×1280 → 1080×1920, 5 grup napisów, Y = 1510 px (79% kadru),
**0 kolizji z twarzą**, cisza 7,16 s z 7,93 s zachowana.
`w10/demo/out/qa_*.jpg` — klatki kontrolne.

## Status zadania docelowego

Materiał `BielonS001/` (wideo + SRT) **nie znajduje się w repozytorium** — brak plików
`.mp4`/`.srt` w drzewie i w całej historii git. Pipeline jest gotowy; po wgraniu plików
render idzie jednym poleceniem i trwa tyle, ile materiał.

Materiały zastępcze dostępne w repo (do potwierdzenia przez użytkownika):
`s010/FDownloader…_720p_(HD).mp4` (720×1280, 30 fps, 82 s — pion, najlepszy kandydat),
`m001/PRECIZION_MUSIC_OFFICIAL_VIDEO.mp4` (1920×1080, 25 fps, 4:07),
`w01/*.mp4` (8 klipów stockowych, 7,93 s).
