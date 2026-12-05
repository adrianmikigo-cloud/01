# 10 losowych efektów — sam prompt (bez aplikacji)

Trzy rzeczy w jednym pliku:

1. **Prompt-rozrzutnik** — wklejasz go do modelu (LLM albo generatora obrazu) i on sam losuje 10 efektów.
2. **10 gotowych efektów z dzisiejszego losowania** — do skopiowania od razu.
3. **Krótka instrukcja kadrów** — co przygotować, żeby efekty działały.

Zasada wspólna dla wszystkich promptów: **jedno zdjęcie / jeden kadr wchodzi, dziesięć wersji wychodzi**, a geometria, proporcje i perspektywa budynków zostają nietknięte. Efekt zmienia światło, kolor, pogodę i atmosferę — nigdy architekturę.

---

## 1. Prompt-rozrzutnik (losuje 10 efektów)

Wklej całość. Zamień `{{ZDJĘCIE}}` na nazwę pliku, który wrzucasz.

```text
Masz jedno zdjęcie architektury: {{ZDJĘCIE}}.

ZADANIE
Wygeneruj 10 niezależnych wersji tego samego kadru, każdą w innym losowym efekcie
wizualnym. Efekty wylosuj naprawdę — nie wybieraj najprostszych ani najbardziej
podobnych do siebie. Każdy efekt ma pochodzić z innej rodziny: inna pogoda, inna
pora dnia, inne światło, inna tekstura obrazu, inny materiał/medium.

ZASADY NIENARUSZALNE (dla każdej z 10 wersji)
- Ten sam kadr, ten sam obiekt, ta sama odległość i ogniskowa.
- Zero deformacji: proporcje budynku, pionowe krawędzie, liczba pięter, układ okien,
  rytm elewacji i sąsiednia zabudowa pozostają identyczne jak na źródle.
- Zero dopowiadania nowych budynków, wież, anten, billboardów czy ludzi, których
  nie ma na zdjęciu.
- Efekt nakładany jest na zdjęcie, nie zamiast niego — źródło musi być rozpoznawalne
  po pierwszym spojrzeniu.
- Bez tekstu, bez znaków wodnych, bez ramek i bez podpisów.
- Format i kadr identyczne ze źródłem (nie kadruj ponownie).

DLA KAŻDEJ WERSJI PODAJ
1. Numer 01–10 i nazwę efektu (2–4 słowa).
2. Pełny prompt do modelu obrazu — po angielsku, 35–60 słów, opis światła, koloru,
   pogody i tekstury; bez listy tagów.
3. Negatyw: czego model nie może zrobić (deformacja, nowe obiekty, tekst, HDR-zgroza).
4. Czy efekt jest statyczny czy animowany; jeśli animowany — jaki ruch kamery
   (max. jeden: powolny push, dryf w bok, tilt) i ile sekund (4–10 s).
5. Jedno zdanie po polsku: co ten efekt robi z nastrojem kadru.

FORMAT ODPOWIEDZI
Tabela: numer | nazwa | ruch/statyczny | czas | jedno zdanie PL.
Pod tabelą 10 bloków z promptem EN i negatywem.
Na końcu jedno zdanie: „SEED: <liczba>” — żeby dało się wylosować inny zestaw.
```

### Wariant do generatora obrazu (bez gadania)

Jeśli nie chcesz tabelki, tylko od razu obraz:

```text
Ten sam kadr co źródło, ta sama geometria i perspektywa, bez deformacji budynku.
Efekt: {{EFEKT}}.
Zachowaj: proporcje, układ okien, liczbę pięter, sąsiednią zabudowę, kadr i format.
Nie dodawaj: nowych obiektów, tekstu, ludzi, znaków wodnych.
Fotorealistyczne światło, spójna perspektywa, ziarno jak z aparatu, bez HDR.
```

### Jak losować ponownie bez modelu

Rzuć dwiema kośćmi K10 (albo `shuf`): pierwsza = numer efektu, druga = pora dnia
(1–3 dzień, 4–6 złota godzina, 7–8 błękitna godzina, 9–10 noc). Wystarczy 20 sekund
i masz inny zestaw niż wczoraj.

---

## 2. Dziesięć gotowych efektów (to losowanie)

Każdy blok jest samodzielny — wklej prompt, dodaj swoje zdjęcie, gotowe.
`{FRAME}` = Twój kadr, `{ASPECT}` = format (16:9, 9:16, 4:3…).

### 01 — Frost / szron
**Statyczny.** Nastrojowo: mróz robi z kamienia coś kruchego i cichego.

```text
Use {FRAME} as the exact base image, same crop, same aspect {ASPECT}.
Add a hard freeze: white rime on railings, sills, cornices and roof edges,
thin ice crystals on the stone, pale cyan winter light, cold blue shadows,
clean dry air. Every facade line, window and floor count stays identical.
Photorealistic, no new structures, no text.
```
Negatyw: `deformed building, changed perspective, extra floors, snow covering whole facade, warm light, text, watermark`

### 02 — Archival 1950s
**Statyczny.** Nastrojowo: kadr wygląda jak odbitka z archiwum miejskiego.

```text
Use {FRAME} as the exact base image, same crop and aspect {ASPECT}.
Render it as a 1950s archival press photograph: warm sepia and silver tones,
soft contrast, gentle paper texture, slightly soft corners, fine film grain,
small dust specks. Architecture, geometry and framing stay exactly as the source.
No vignette-heavy look, no added people, no text.
```
Negatyw: `modern color, HDR, oversharpened, distorted verticals, added objects, text, border`

### 03 — Holi powder
**Animowany, 6 s, brak ruchu kamery (dryf pyłu).** Nastrojowo: budynek dostaje energię ulicy.

```text
Use {FRAME} as the exact base image, same crop and aspect {ASPECT}.
Add clouds of coloured powder drifting through the air around the building:
magenta, saffron and turquoise haze, backlit particles, soft light scatter.
The stone stays the same colour where it is not covered; geometry unchanged.
Cinematic photography, 35 mm, no text, no people added.
```
Negatyw: `painted-over building, changed window grid, added crowd, text, watermark, heavy blur on facade`

### 04 — Cyanotype
**Statyczny.** Nastrojowo: z fotografii robi się rysunek techniczny.

```text
Use {FRAME} as the exact base image, same crop and aspect {ASPECT}.
Cyanotype / blueprint treatment: Prussian blue monochrome, visible paper fibre,
soft edge bleed, fine grain, deep blue shadows and pale highlights.
All architectural detail must stay readable like a technical drawing.
No added lines, no labels, no text, no grid overlay.
```
Negatyw: `extra annotations, arrows, labels, text, warped geometry, glossy modern look`

### 05 — God rays
**Animowany, 8 s, bardzo powolny push.** Nastrojowo: światło robi z fasady scenę.

```text
Use {FRAME} as the exact base image, same crop and aspect {ASPECT}.
Volumetric sun rays breaking between clouds behind the building, visible dust
in the light beams, gentle warm spill on the facade, cooler shadows.
The building silhouette, floors and windows stay identical to the source.
Photoreal, 50 mm, no lens dirt, no text.
```
Negatyw: `silhouette-only building, blown highlights, painted clouds covering architecture, text`

### 06 — Blue hour
**Animowany, 10 s, dryf w prawo.** Nastrojowo: spokój, miasto już świeci, ale jeszcze nie noc.

```text
Use {FRAME} as the exact base image, same crop and aspect {ASPECT}.
Same scene at blue hour: deep blue sky, windows lit warm from inside,
street lamps just switching on, first reflections on the pavement,
even soft light, no direct sun. Geometry and framing unchanged.
Photorealistic, 35 mm, natural contrast, no text.
```
Negatyw: `full night, black sky, neon overload, changed layout, text, watermark`

### 07 — Wet night
**Animowany, 8 s, powolny push.** Nastrojowo: najbardziej filmowy z dziesiątki.

```text
Use {FRAME} as the exact base image, same crop and aspect {ASPECT}.
Night after rain: black wet asphalt mirroring warm street lamps and window light,
sodium and cool white sources, damp stone, wet reflections under the facade.
The building outline, floors and window rhythm remain identical.
Cinematic, 35 mm, shallow highlights, deep blacks, no text.
```
Negatyw: `cyan-heavy grade, extra signage, changed building shape, text, watermark, heavy bloom`

### 08 — Low fog
**Animowany, 9 s, tilt up.** Nastrojowo: budynek wyrasta z mgły, jakby był wyższy niż jest.

```text
Use {FRAME} as the exact base image, same crop and aspect {ASPECT}.
Low ground fog only at street level, dense white layer up to the first floors,
clear clean air above it, soft morning light coming through.
Upper floors and roofline fully sharp; geometry and framing unchanged.
Photorealistic, 85 mm compression, no text.
```
Negatyw: `fog covering whole building, milky frame, loss of detail, changed floors, text`

### 09 — Paparazzi flashes
**Animowany, 5 s, statyczna kamera.** Nastrojowo: reporterski kadr, budynek jak gwiazda.

```text
Use {FRAME} as the exact base image, same crop and aspect {ASPECT}.
Night scene with bursts of cold white camera flashes coming from street level,
small bright pops and light spill on the lower facade, deep blue ambience above,
slight movement in the light, tripod-stable frame. Architecture unchanged.
Photorealistic reportage, high ISO grain, no text.
```
Negatyw: `added crowd, blurry building, strobe flattening detail, text, watermark, fake bokeh`

### 10 — Sunrise haze
**Animowany, 10 s, dryf w lewo.** Nastrojowo: najspokojniejszy kadr z zestawu, dobry na zakończenie.

```text
Use {FRAME} as the exact base image, same crop and aspect {ASPECT}.
Sunrise haze: pale peach and rose sky, soft low sun grazing the facade,
long gentle shadows across the plaza, thin mist in the streets below,
quiet low-contrast light. Geometry, floors and framing stay identical.
Photorealistic, 35 mm, natural film response, no text.
```
Negatyw: `orange oversaturation, silhouetted facade, added people, distorted lines, text, watermark`

---

## 3. Kadry — co przygotować, zanim wkleisz prompty

- **Jeden kadr na jeden efekt.** Z jednego zdjęcia zrób 3–4 różne kadry (szeroki, średni, detal, detal okna) i każdy przepuść przez 10 efektów — dostajesz 30–40 wariantów bez nowych zdjęć.
- **Format zgodny z modelem docelowym.** 16:9 do wideo, 9:16 do Shorts/Reels, 4:3 i 1:1 tylko jeśli model nie kadruje sam.
- **Bez perspektywicznych korekt.** Nie prostuj pionów i nie kadruj „na styk” przed eksportem — model dokłada efekt do istniejącej geometrii i każde wcześniejsze zniekształcenie tylko pogorszy.
- **Nazwy plików:** `kadr-03_detal__07-wet-night.png` — od razu wiadomo, który efekt gdzie wylądował.
- **Wideo:** efekty 03, 05, 06, 07, 08, 09, 10 animuj po 5–10 s, reszta (01, 02, 04) działa lepiej jako statyczne klatki do galerii.
- **Spójność serii:** trzymaj jeden kadr bazowy i jedną porę dnia na serię; mieszaj tylko teksturę i pogodę, nie geometrię.

## 4. Czego te prompty nie robią

Nie generują wideo z wideo, nie zmieniają architektury i nie „poprawiają” zdjęcia. To warstwy nastroju na Twoim kadrze — jeśli model zaczyna zmieniać budynek, wracasz do negatywu i skracasz prompt.
