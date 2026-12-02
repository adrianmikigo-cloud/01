# BielonS001 — analiza materiału i status rolki

## 1. Materiał źródłowy

| Parametr | Wartość |
|---|---|
| Plik | `BielonS001/FDownloader.Net_…_720p_(HD).mp4` (15,3 MB) |
| Obraz | 720×1280 (9:16, pion), H.264 High, 30 fps, 1441 kb/s |
| Dźwięk | AAC HE, 44,1 kHz, stereo, 48 kb/s |
| Długość | 81,76 s |
| Treść | talking head: mężczyzna (Bielon) w fotelu na tle neonów + naklejka u góry „Bomba wydygął na robocie 😂” |

Struktura wizualna (klatki kontrolne w `w10/demo/`):

- **0–23 s** — twarz, kadr statyczny, górna naklejka i neon „Bielon”.
- **23–33 s** — pełnoekranowy zrzut czatu Messenger („Bezi Prezes Tomasz”), potem drugi, mniejszy zrzut.
- **33–81,8 s** — powrót do twarzy, opowieść ciągnięta dalej.

## 2. Plik SRT — diagnoza (problem krytyczny)

Wszystkie trzy kopie są **identyczne bajtowo** (md5 `774687466cc6a0723c35cff9e672f96c`):

- `BielonS001/…720p_(HD).srt`
- `s010/…720p_(HD).srt`
- `FDownloader…720p_(HD).srt` (katalog główny)

Zawartość to **jedna** napisówka:

```
1
00:00:00,000 --> 00:00:02,000
No nie. W. Wyd WTTTTTTTT… (≈300 × „T”)
```

To nie jest transkrypcja — to awaria automatycznych napisów (TikTok/YouTube) na 2 sekundach.
Z tego pliku **nie da się** odtworzyć treści wypowiedzi, więc napisanie napisów „zgodnych z mową”
wymaga tekstu wypowiedzi. Bez niego każde napisy byłyby zmyślone — a to jest wprost zabronione
w wymaganiach („napisy muszą dokładnie odpowiadać mowie”, „nie zmieniać sensu”).

Automatyczna transkrypcja w tym środowisku nie jest możliwa:
repozytorium nie ma modelu ASR, a jedyne dostępne wyjścia sieciowe to GitHub API i PyPI —
pobranie wag (Whisper/sherpa-onnx/Vosk) z HuggingFace, GitHub Releases czy alphacephei.com jest zablokowane.
Na PyPI nie ma modelu ASR dla języka polskiego.

## 3. Mapa mowy (detekcja ciszy, −32 dB / 0,45 s)

21 pauz. Najważniejsza: **22,94–32,59 s (9,65 s)** — cisza w momencie pokazywania zrzutów czatu
(więc w tym fragmencie napisów nie ma czego przypisać). Pozostałe pauzy: 0,45–1,06 s.

Początek materiału: 0,78 s ciszy. Koniec: 1,36 s ciszy.

## 4. Co jest już zrobione (render, nie skrypt)

`w10/output/rolka_master.mp4` — 80,0 s, **1080×1920**, 30 fps, H.264 High, ~3,9 Mb/s, 38 MB:

- wycięte 0,6 s z początku i 1,2 s z końca (czysta cisza),
- upscale 720×1280 → 1080×1920 (lanczos + delikatny unsharp), bez obcinania głowy,
- odszumianie `hqdn3d` (materiał był przepakowywany, miał dużo ziarna),
- audio: `highpass 90 Hz` + `afftdn` (delikatnie) + `loudnorm I=-16 LUFS, TP=-1.5`, LRA 3,8 LU,
- bez muzyki, bez zmian w głosie; cała wypowiedź i kolejność zdań nietknięte.

To wersja **bez napisów** — z premedytacją, bo nie mam tekstu wypowiedzi.

## 5. Plan napisów (gotowy do wpięcia)

- Strefa napisów: **Y ≈ 1500 px (78% wysokości)** — na czarnej koszulce, poniżej brody;
  twarz zajmuje 15–55% kadru, więc napisy nie zasłonią oczu, ust ani mimiki.
- W fragmencie 23–33 s (zrzuty czatu) napisy w ogóle nie występują (brak mowy) — dolna krawędź
  zrzutów zostaje czysta.
- Styl: Oswald Bold 132 px, biały + czarny obrys 7 px, żółty/czerwony tylko na mocnych słowach,
  fade 90/70 ms, pop 107%→100%.
- Grupy 2–3 słowa, cięcia tylko w pauzach ≥ 0,45 s.

## 6. SRT — wersja poprawna (dostarczona przez użytkownika)

`BielonS001/BielonS001.srt` — 24 cue, 148 słów, pełna transkrypcja 0,50–80,56 s.
Użyta jako podstawa napisów. Weryfikacja programowa: **148 słów w ASS = 148 słów w SRT,
ta sama kolejność i to samo brzmienie** (porównanie po normalizacji interpunkcji).

### Naprawa synchronizacji

Granice cue dociągnięte do mowy na podstawie `silencedetect` (−32 dB, 0,45 s):
**24 korekty**, pokrycie ciszą spadło z **11,0% do 2,9%** czasu napisów.

## 7. Render finalny

`w10/output/rolka_final.mp4`: 1080×1920, 30 fps, H.264 4,3 Mb/s, AAC 192 kb/s 48 kHz,
80,67 s, 44 MB, `+faststart`. Napisy: 72 grupy, Y=1440 px (75%), 0 kolizji z twarzą.
Audio: −16,1 LUFS, LRA 3,7.

## 8. Czego brakuje

**Tekst wypowiedzi** (najlepiej poprawny SRT z czasami). Po jego otrzymaniu:

1. dzielę tekst na grupy 2–3 słów,
2. synchronizuję z 21 wykrytymi pauzami (przy SRT bez czasów — rozkład proporcjonalny
   do długości fraz, do zatwierdzenia przez Ciebie),
3. renderuję `w10/output/rolka_final.mp4`, `napisy_final.srt`, `napisy_stylowane.ass`, `miniatura.jpg`.
