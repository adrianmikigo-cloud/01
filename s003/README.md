# PRECIZION — „W otchłani pustki" · animowany teledysk 1080p

Kompletny, autorski teledysk animowany wygenerowany proceduralnie na podstawie pliku
[`PRECIZION - W otchłani pustki.mp3`](PRECIZION%20-%20W%20otchłani%20pustki.mp3).

**Plik końcowy:** [`PRECIZION - W otchłani pustki (teledysk 1080p).mp4`](PRECIZION%20-%20W%20otchłani%20pustki%20(teledysk%201080p).mp4)

| Parametr | Wartość |
| --- | --- |
| Czas trwania | 4:07,83 — dokładnie tyle, ile oryginalny MP3 (bez cięcia początku i końca) |
| Obraz | 1920 × 1080, 16:9, 30 fps, H.264 (High@4.1), yuv420p, BT.709, CRF 20 |
| Dźwięk | oryginalny utwór, 48 kHz stereo, bez dodatkowych dźwięków i muzyki |
| Montaż | 15 sekwencji, cięcia na taktach, animacja zsynchronizowana z siatką uderzeń |
| Czas trwania obrazu | 7 435 klatek (247,833 s) zsynchronizowanych z długością utworu |

---

## 1. Skille AI i narzędzia użyte w produkcji

Zanim powstał obraz, do repozytorium zainstalowano sprawdzone skille wideo
(format Agent Skills, `.agents/skills/` + `skills-lock.json`), a narzędzia dobrano pod
środowisko bez GPU i bez płatnych API:

| Skill / narzędzie | Źródło | Rola w produkcji |
| --- | --- | --- |
| `varg-music-video` | [vargHQ/skills](https://github.com/vargHQ/skills) (MIT) | reżyseria teledysku: analiza utworu, cięcia na downbeat, przebieg produkcji |
| `transition-craft` | vargHQ/skills (MIT) | przejścia i cięcia na uderzenie, zoomy w log-space, formuła wstrząsu `A·sin(2πft)/e^(decay·t)` |
| `motion-formats` | vargHQ/skills (MIT) | formaty i parametry eksportu, bezpieczne kadrowanie |
| `video-sound` | vargHQ/skills (MIT) | zasady montażu dźwięku, głośność, brak dodatkowych efektów |
| `short-form-ffmpeg-cookbook` | vargHQ/skills (MIT) | recepty FFmpeg: render, sklejanie, mux, weryfikacja |
| `motion-design` | [howseen-ai/claude-motion-design](https://github.com/howseen-ai/claude-motion-design) | dyscyplina „code-only": jedna funkcja czasu, brak stanu między klatkami, render równoległy, QA klatek |
| `teledysk-music-video` | ten magazyn (`skills/teledysk-music-video`) | autorski skill: pełny pipeline teledysku z MP3 na Canvas2D + FFmpeg |

**Silnik renderujący (własny, darmowy, offline):**

- **Node 22 + [`@napi-rs/canvas`](https://www.npmjs.com/package/@napi-rs/canvas)** — Canvas2D na Skia (natywny, bez przeglądarki): gradienty, ścieżki, maski, kompozycja.
- **Python 3 + librosa / numpy / scipy** — analiza muzyki (BPM, siatka bitów, onset map, sekcje, obwiednie pasm).
- **FFmpeg** (statyczny build `imageio-ffmpeg`) — H.264, filtry (chromatyczna aberracja, ziarno, kontrast), sklejanie segmentów, mux oryginalnego audio.
- Odrzucone alternatywy: generatory wideo przez API (Veo/Kling/Seedance — wymagają kluczy i płatności), Remotion (licencja + brak przeglądarki), blender/After Effects (brak w środowisku). Wybrano deterministyczny render kodu — 0 € i pełna powtarzalność.

---

## 2. Analiza utworu

`tools/analyze.py` dekoduje MP3 i wylicza:

- **Tempo:** 89,64 BPM (siatka bitów 0,669 s, faza dopasowana regresją do 227 uderzeń stopy).
- **Charakter:** mroczny, przestrzenny elektroniczny utwór klubowy o bardzo niskim centrum widmowym w intro (drone, brak wysokich pasm), z narastającą energią i kulminacją na subbasie w finale (RMS 0,219 w ostatniej sekcji).
- **Struktura (15 sekcji):**

| start | koniec | dł. | sekcja | RMS |
| --- | --- | --- | --- | --- |
| 0,00 | 7,85 | 7,8 | intro | 0,042 |
| 7,85 | 11,20 | 3,4 | build 1 | 0,081 |
| 11,20 | 41,99 | 30,8 | verse 1 | 0,118 |
| 41,99 | 54,70 | 12,7 | verse 2 | 0,129 |
| 54,70 | 82,14 | 27,4 | chorus 1 | 0,132 |
| 82,14 | 94,86 | 12,7 | break 1 | 0,130 |
| 94,86 | 116,28 | 21,4 | verse 3 | 0,144 |
| 116,28 | 126,32 | 10,0 | lift 1 | 0,141 |
| 126,32 | 149,08 | 22,8 | chorus 2 | 0,148 |
| 149,08 | 171,83 | 22,8 | build 2 | 0,148 |
| 171,83 | 203,29 | 31,5 | chorus 3 | 0,169 |
| 203,29 | 224,04 | 20,8 | climax | 0,181 |
| 224,04 | 236,09 | 12,1 | breakdown | 0,165 |
| 236,09 | 245,46 | 9,4 | finale | 0,219 |
| 245,46 | 247,83 | 2,4 | outro | 0,009 |

Wynik zapisany jest w `build/analysis.json`: siatka bitów, 227 uderzeń stopy, 875 hatów,
227 werbli oraz krzywe (RMS, pasmo niskie/średnie/wysokie, centroid, flatness) w 30 fps.
Silnik obrazu czyta z niego **każdą klatkę** — nie ma tu „ręcznego" zgadywania czasu.

Numer sekcji: `intro · build · verse · chorus · break · lift · build · climax · breakdown · finale`.

---

## 3. Koncepcja i fabuła

**„W otchłani pustki"** — kinowa opowieść o Wędrowcu (postać w kapturze z jarzącym się
rdzeniem światła), który spada w otchłań, przemierza jej krajobrazy i ostatecznie
rozpada się w światło. Muzyka podpowiada dramaturgię:

1. **Pustka / Upadek** (intro, build 1) — studnia światła w czerni, powolne opadanie, pierwszy błysk na wejściu stopy.
2. **Zwierciadło** (verse 1) — lądowanie na tafli odbijającej gwiazdy; kręgi na wodzie biją dokładnie w uderzenia basu.
3. **Las monolitów** (verse 2) — marsz między czarnymi płytami, księżyc-oko w tle.
4. **Skok przez otchłań** (chorus 1) — drop: kamienny szlak, skok na każdą frazę, wstrząsy kamery na stopie.
5. **Zatopiona katedra** (break 1) — cisza po dropie: nawa, woda, snopy światła, brodzenie.
6. **Schody światła** (verse 3) — wspinaczka po monumentalnych stopniach w kierunku światła.
7. **Pęknięcie** (lift 1) — sufit rozsypuje się w unoszące odłamki, bohater unosi się w górę.
8. **Kanion odłamków** (chorus 2) — szybki lot wśród szkła, korkociąg kamery.
9. **Zejście do Oka** (build 2) — opadanie ku gigantycznej kuli z pierścieniami.
10. **Konfrontacja** (chorus 3) — bohater naprzeciw Oka, fale uderzeniowe dokładnie na basie.
11. **Morze światła** (climax) — Oko pęka, bohater idzie po rozświetlonej tafli w cieple.
12. **Cisza** (breakdown) — pojedyncza sylwetka w niemal czarnej pustce.
13. **Rozpad** (finale) — błysk, eksplozja cząstek, sylwetka rozprasza się w światło.
14. **Tytuł** (outro) — czerń, żarzące się drobiny, sygnatura „PRECIZION — W OTCHŁANI PUSTKI".

**Spójność:** jeden ryg postaci (te same proporcje, peleryna, rdzeń światła) i jedna paleta
(czerń + lód `#B4E8FF`), z jednym ciepłym akcentem w kulminacji. Każda sekcja to 1–3 ujęcia
z własną kamerą, więc montaż ma rytm, a nie jeden ciągły przejazd.

---

## 4. Jak to jest zrobione (architektura kodu)

```
s003/
├── PRECIZION - W otchłani pustki.mp3      # źródło (nietknięte)
├── PRECIZION - W otchłani pustki (teledysk 1080p).mp4   # REZULTAT
├── src/
│   ├── core.js      # matematyka, easings, szum, kamera 3D→2D, lookAt, wstrząsy
│   ├── audio.js     # dostęp do analysis.json: uderzenia, sekcje, obwiednie
│   ├── draw.js      # prymitywy: gradienty, mgła, gwiazdy, kurz, fale, bloom
│   ├── film.js      # światło wolumetryczne, bokeh, bryły 3D, arkady, grading
│   ├── char.js      # Wędrowiec: ryg, pozy, peleryna, kontra (rim light), rdzeń
│   ├── act1.js      # AKT I: sceny 1–6
│   ├── act2.js      # AKT II–III: sceny 7–15 (Oko, finał, tytuł)
│   ├── scenes.js    # rejestr sekwencji + przejścia
│   └── main.js      # pętla klatkowa, postprocessing, render → FFmpeg
├── tools/
│   ├── analyze.py       # analiza MP3 → build/analysis.json
│   ├── install_skills.py# instalacja skilli wideo z GitHuba (lockfile)
│   ├── sheet.mjs        # kontaktówka klatek (QA)
│   ├── charcheck.mjs    # arkusz testowy animacji postaci
│   ├── render.sh        # produkcja: 2 procesy → segmenty → MP4 + audio
│   ├── deliver.sh       # wersja dostawcza (CRF 23, hqdn3d, gamma)
│   └── qa.sh            # kontrola gotowego pliku (metadane + klatki)
└── build/               # artefakty (analysis.json, segmenty, klatki QA) — poza gitem
```

Zasady, które decydują o jakości:

- **Każda klatka jest czystą funkcją czasu** (`draw(ctx, t)`), bez stanu i bez `Math.random()` — dzięki temu render można dzielić na procesy i powtarzać klatka w klatkę.
- **Kamera 3D→2D** z rzutem perspektywicznym i `lookAt`, więc ujęcia są kadrowane jak w filmie (bohater zawsze w kontrolowanym miejscu kadru).
- **Kontra (rim light)** liczona maską: przesunięta sylwetka minus sylwetka + rozmycie → postać czyta się jako czarna sylwetka na tle światła.
- **Światło wolumetryczne** z wielu warstw gradientów, mgły wolumetryczne i bokeh — tanie, a daje głębię.
- **Synchronizacja:** kręgi na wodzie, fale uderzeniowe, wstrząsy kamery i błyski są liczone wprost z listy uderzeń (`analysis.json`), nie z „migań co sekundę".
- **Postprocessing** w FFmpeg: chromatyczna aberracja (`rgbashift`), delikatne ziarno (`noise`), kontrast i saturacja (`eq`) — spójne dla całego filmu.

---

## 5. Powtórzenie produkcji

```bash
cd s003
python3 tools/analyze.py                  # 1. analiza muzyki -> build/analysis.json
cd build && npm install && cd ..          # 2. silnik renderujący (@napi-rs/canvas + fonty)
bash tools/render.sh                      # 3. pełny render 2× ~18 min -> master z audio (~174 MB)
bash tools/deliver.sh                     # 4. wersja dostawcza (~6 min) -> 52 MB, CRF 23 + odszumienie
bash tools/qa.sh                          # 5. QA: metadane + 14 klatek z gotowego MP4
node tools/sheet.mjs 22 100 155           # 4. QA: kontaktówka wybranych klatek
node src/main.js probe 60 90 200          # 5. pojedyncze klatki do oceny
```

Wymagania: Node ≥ 20, Python 3 z `librosa numpy scipy soundfile imageio-ffmpeg`.
Bez GPU, bez kluczy API, bez płatnych usług.

---

## 6. Uczciwe ograniczenia

- Obraz jest **wektorowo-proceduralny** (Canvas2D/Skia), a nie fotorealistycznym renderem 3D ani generatorem wideo z modelu dyfuzyjnego — te wymagają płatnych API (Veo, Kling, Seedance), których w tym środowisku nie ma.
- Postać jest stylizowaną sylwetką (opartą na świetle i konturze, z proceduralnym ryg-iem), a nie modelowaną bryłą z teksturami.
- Ścieżka dźwiękowa to oryginalny utwór w niezmienionym czasie; w kontenerze MP4 zapisana jako AAC (256–320 kb/s) bez zmian w miksie i bez zmiany czasu — dla zgodności z odtwarzaczami i platformami.
- Klipy nie są generowane w kawałkach przez model wideo — cała animacja jest deterministyczna, więc nie ma „sklejania niepasujących” ujęć.

Licencja kodu: MIT (jak reszta repozytorium). Muzyka: PRECIZION — użyta na potrzeby teledysku.
