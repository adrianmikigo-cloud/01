# w10 — rolka 9:16 z napisami (BielonS001)

Gotowa rolka: **`w10/output/rolka_final.mp4`** + `napisy_final.srt`, `napisy_stylowane.ass`, `miniatura.jpg`.

## Wynik

| Parametr | Wartość |
|---|---|
| Plik | `w10/output/rolka_final.mp4` — 44 MB |
| Obraz | 1080×1920 (9:16), H.264 High, 30 fps, ~4,3 Mb/s, `+faststart` |
| Dźwięk | AAC 192 kb/s, 48 kHz, stereo, **−16,1 LUFS**, LRA 3,7 LU |
| Długość | 80,67 s (z 81,76 s — wycięte tylko cisze na krańcach, cała wypowiedź zachowana) |
| Napisy | 72 grupy, pozycja **Y=1440 px (75% kadru)**, 0 kolizji z twarzą |
| Synchronizacja | pokrycie ciszą 11,0% → **2,9%** (24 granice dociągnięte do mowy) |
| Wierność treści | 148 słów, kolejność i brzmienie **identyczne z SRT** (weryfikacja programowa) |

## Użycie

```bash
export FFMPEG_BIN=/tmp/venv/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2

python3 w10/scripts/make_roll.py \
  --video "BielonS001/FDownloader.Net_…_720p_(HD).mp4" \
  --srt   BielonS001/BielonS001.srt \
  --out   w10/output \
  --keep-gaps --enhance --denoise-audio --crf 22
```

Opcje: `--max-words 3`, `--fps 60`, `--zoom` (push-in), `--no-trim`, `--keep-gaps`
(tylko cisza na krańcach), `--enhance` (hqdn3d + unsharp), `--denoise-audio`, `--no-smart-crop`.

## Co robi pipeline

1. **SRT → grupy 2–3 słów.** Najpierw podział na człony zdania (przecinki), potem zbalansowane
   grupy bez „wiszących” spójników („NIGDY SIĘ NIE” | „PODDAWAJ” to błąd — nie występuje).
2. **Naprawa synchronizacji.** Granice cue dociągane do wykrytych początków/końców mowy
   (`silencedetect`), maks. 0,45 s korekty; napis nie może wisieć w ciszy.
3. **Kadr 9:16.** Okno centrowane na twarzy (Haar cascade 2 Hz, filtrowanie fałszywych detekcji
   po rozmiarze i pozycji), bez obcinania głowy; `hqdn3d` + `unsharp` + lanczos do 1080×1920.
4. **Pozycja napisów.** Jedna stabilna wysokość dla całej rolki wybierana numerycznie:
   preferencja 70–82% kadru, kara za wejście w strefę UI (poniżej 1700 px), **twardy zakaz
   nakładania na twarz** (kolizje liczone per grupa).
5. **Typografia.** Oswald Bold 132 px, wersaliki, biały + czarny obrys 7 px i cień,
   `fade 90/70 ms`, pop 107%→100%, ciasny dwuliniowy układ (osobne `\pos` na linię).
6. **Kolory bez „choinki”.** Maks. 1 czerwone i 2 żółte słowa w grupie; czerwony = emocje
   (BOISZ SIĘ, WYDYGAŃCEM, OBSRAŁEŚ, JAJ), żółty = temat (MMA, DOGADANE, KILOGRAMAMI,
   DZIEWIĘĆDZIESIĄT). W tym materiale: 9 czerwonych, 12 żółtych na 72 grupy.
7. **Dźwięk.** Oryginalny głos, `highpass 90 Hz` + `afftdn` + `loudnorm I=−16, TP=−1.5`,
   bez muzyki i bez zmiany barwy.
8. **Kontrola.** `raport_renderu.json`: kadr, liczba twarzy, Y napisów, kolizje, długość, poprawki sync.

## Pliki

```
w10/output/rolka_final.mp4        gotowa rolka
w10/output/napisy_final.srt       napisy dopasowane do finalnej osi czasu
w10/output/napisy_stylowane.ass   styl ASS (kolory, animacje, pozycje)
w10/output/miniatura.jpg          1080×1920, klatka z „BOISZ SIĘ”
w10/output/raport_renderu.json    metryki renderu
w10/scripts/{make_roll,caption_core}.py
w10/fonts/Oswald-Bold.ttf, Inter-Bold.ttf
w10/demo/                         render testowy na materiale stockowym (720p → styl)
```

## Uwagi

- Materiał ma już wypalone naklejki (neon „Bielon”, „Bomba wydygął na robocie 😂”) — zostawione,
  bo są częścią oryginału; napisy idą niżej, więc nic się nie nakłada.
- W 23–33 s jest zrzut czatu i cisza w audio — tam napisów nie ma (nie ma czego synchronizować).
- Wulgaryzmy w napisach występują, bo są w oryginalnej wypowiedzi; na życzenie mogę je zamaskować
  (np. „k***a”) — wtedy treść przestaje być dosłowna.
- Pliki MP4 z `w10/output/` są poza gitem (44 MB); leżą w workspace.
