---
name: teledysk-music-video
description: Produkcja kompletnego, animowanego teledysku z pliku MP3 bez GPU i bez płatnych API — analiza muzyki (BPM, siatka bitów, sekcje), scenariusz, proceduralny silnik obrazu (Node/Canvas2D lub Python), render równoległy i montaż w FFmpeg z oryginalną ścieżką. Użyj, gdy ktoś prosi o teledysk, klip do utworu, animację zsynchronizowaną z muzyką, wizualizację z fabułą, „zrób teledysk z tego MP3", a także gdy trzeba podzielić utwór na sceny według energii i cięć na takt.
license: MIT
---

# Teledysk z MP3 — pipeline end-to-end

Cel: **gotowy plik MP4** o długości dokładnie równej utworowi, 1080p+, ≥24 fps, z oryginalnym audio,
zbudowany deterministycznie z kodu (bez przeglądarki, GPU i kluczy API).
Wzorcowa realizacja: [`s003/`](../../s003) — „PRECIZION — W otchłani pustki" (4:07, 7435 klatek).

## Kiedy to działa najlepiej
- Utwór instrumentalny lub z wokalem (bez konieczności lip-sync).
- Mroczna/kinowa elektronika, ambient, synthwave, techno, muzyka filmowa — duże kontrasty światła.
- Ograniczenia: brak generatywnych modeli wideo → obraz jest stylizowany (sylwetki, światło, geometria), nie fotorealistyczny.

## 1. Analiza (zawsze pierwsza, zawsze na plikach)
```bash
python3 tools/analyze.py        # dekoduje MP3 -> WAV -> analysis.json
```
Co musi wyjść z analizy (librosa):
- `beats` (siatka bitów), `bpm`, `beatPeriod`, `gridPhase` — faza dopasowana **regresją do uderzeń stopy**, nie do metadanych.
- `kicks`, `snares`, `hats` — listy czasów (osobne pasma: 30–110 Hz, 1,5–3,5 kHz, 6–11 kHz).
- `sections` — granice energii/widma dosnapowane do taktu: intro, build, verse, chorus, break, lift, climax, breakdown, finale, outro.
- `curves` w fps obrazu: RMS, pasmo niskie/średnie/wysokie, centroid, flatness.

Zasada: **żadnych cięć „na oko"** — każda zmiana sceny ląduje na takcie (2,67 s przy 90 BPM), a mocne uderzenia basu dostają osobne zdarzenia (fala, błysk, wstrząs).

## 2. Scenariusz z energii
- intro/buildup → mniej światła, jedna postać, długie ujęcia.
- chorus/drop → więcej ruchu: biegi, skoki, przyspieszona kamera, cięcie co 2–4 takty.
- break/breakdown → statyka, cisza, jeden punkt światła.
- finale → błysk, rozpad, tytuł.
Trzymaj **jednego bohatera** i **jedną paletę**; zmieniaj lokacje, nie projekt postaci.

## 3. Silnik obrazu (deterministyczny)
- Node + `@napi-rs/canvas` (Skia, bez przeglądarki) albo Python + `skia-python`.
- `draw(ctx, t)` — czysta funkcja czasu; zero stanu, zero `Date.now()`, zero `Math.random()` (tylko `mulberry32(seed)`).
- Kamera: macierz 3D→2D + `lookAt`; kadrowanie solverem:
  `dist = focal·h_world / (k·H)`, gdzie `k` = pożądana wysokość postaci w kadrze.
- Sylwetka + kontra: maska „przesunięta sylwetka **minus** sylwetka", rozmyta → postać czyta się jak w filmie.
- Światło: 3–5 warstw gradientów na snop, mgły wolumetryczne, bokeh, kurz; bloom w małym buforze (1/6–1/8) + rozmycie + `lighter`.
- Ważne pułapki: Canvas ma **y w dół** (odwróć lokalny układ postaci), `Path2D` + `nonzero` do unii kształtów, gradienty tworzone raz na klatkę są tanie.

## 4. Synchronizacja
- Puls basu: `exp(-decay·(t - t_kick))` z listy uderzeń → skaluj nim światło, wstrząs kamery, pierścienie, glow.
- Wstrząs: `A·sin(2πft)/e^(decay·t)` (transition-craft: 8–14 Hz, decay 4–8).
- Cięcia i przejścia: peak efektu na downbeat, twarde cięcie w środku ruchu (nigdy na czytelnej klatce).
- Fade in/out liczony z długości utworu, nie z „5 sekund".

## 5. Render i montaż
```bash
# 2+ procesy: każdy renderuje zakres klatek i koduje własny segment
node src/main.js render 0 3718 build/seg/seg0.mp4 "$FFMPEG" &
node src/main.js render 3718 7435 build/seg/seg1.mp4 "$FFMPEG" &
wait
ffmpeg -f concat -safe 0 -i list.txt -c copy -movflags +faststart video_silent.mp4
ffmpeg -i video_silent.mp4 -i song.mp3 -map 0:v:0 -map 1:a:0 \
  -c:v copy -c:a aac -b:a 320k -ar 48000 -ac 2 -t <długość> \
  -movflags +faststart "teledysk 1080p.mp4"
```
- x264: `-preset medium -crf 20 -profile:v high -pix_fmt yuv420p` + `-colorspace bt709`.
- Filtry końcowe: `rgbashift=rh=-1.4:bh=1.4` (aberracja), `eq=contrast=1.045:saturation=1.07`, `noise=alls=4:allf=t` (ziarno).
- Seria `-f rawvideo -pix_fmt rgba` do `stdin` FFmpeg — bez plików pośrednich (oszczędza dziesiątki GB).
- Budżet: ~4 fps na proces przy 1080p (2 rdzenie) → 4-minutowy teledysk ≈ 15 min.

## 6. QA przed oddaniem
1. `ffprobe`: długość = długość MP3 (± 1 klatka), 1920×1080, 30/1, obecna ścieżka audio.
2. Kontaktówka z **gotowego MP4** (`ffmpeg -ss T -frames:v 1`), nie z silnika — sprawdź 12–20 punktów.
3. Sprawdź cztery granice: intro→build (błysk), drop, breakdown→finale, sam koniec (fade, cisza).
4. Sprawdź, że nie ma klatki „zamrożonej" poza świadomym holdem i że każda scena ma ruch (dryf kamery, oddech postaci).
5. Nie deklaruj sukcesu bez pliku: `ls -lh` + `ffprobe` jako dowód.

## Checklist braków (co powiedzieć użytkownikowi)
- Brak kluczy API do modeli wideo → obraz proceduralny, nie generatywny.
- Brak GPU → tylko CPU render; licz czas ~15 min / 4 min materiału na 2 rdzeniach.
- MP3 w MP4 (kopiowanie strumienia) bywa nieobsługiwany przez QuickTime → użyj AAC 320 kb/s i poinformuj o tym.
