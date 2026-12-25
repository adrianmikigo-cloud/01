# Pomysły na kolejne 10 rolek WUEBBE (103–112)

Brief po akceptacji serii 93–102. Zawiera:

- **A. Kartę poprawek** z listy akceptacji — zmiany w istniejących skryptach
  (`src/r94…r102`), z docelowymi parametrami, żeby nie było wątpliwości co do skali.
- **B. Zasady serii 103–112** — docelowe parametry (cząsteczki, tempo, głębia, kontur,
  kondensacja, tęcza, logo).
- **C. 10 koncepcji** w konwencji 93–102: prawdziwe zdjęcie firmy + naturalny efekt
  + logo w finiszu. Każda z rodzicem z 93–102 i wskazaniem, którą poprawkę realizuje.
- **D. Tabelę** i **E. kolejność produkcji**.

Wszystko mieści się w obecnym pipeline: `src/rNN_nazwa.py` + `foto.py` + `silnik.py`,
1080×1920, 30 kl./s, H.264, bez dźwięku. Zdjęcia jak dotąd: kopia z repo `LL`/`reksio`,
powiększenie Lanczos 4×, maski maszyny `u2netp` (ONNX) + ręczne poprawki.

---

## A. Karta poprawek z akceptacji (93–102)

Skala odnosi się do pliku `src/rNN_*.py` w repo `reksio`, katalog
`projects/wuebbe-animacje/`. Wartości „dziś" = stan w obecnym kodzie.

| Rolka | Co akceptacja | Docelowe wartości / zmiany |
|---|---|---|
| **94 Deszcz**<br>`r94_deszcz.py` | deszcz mniejszy, krople mniejsze, naturalniej | `D1`: 420→**240** kropel, dł. 46→**22–30**, grub. 1<br>`D2`: 210→**140**, dł. 86→**40–55**<br>`D3`: 46→**26**, dł. 118→**70–90**<br>`KD` (krople na obiektywie): 22→**~70**, promień 6–17→**2–6**, spływ 46→**30**<br>rozmycie smug 1.1→**0.8**; dodać warstwę **mikro-kropel** 1–2 px (~120 szt.) i 3–4 **strużki** wody; krycie warstw 0.26/0.30/0.15→**0.18/0.20/0.10** |
| **97 Głębia**<br>`r97_paralaksa.py` | głębia nie wyszła — złe wycięcie | Przerobić maskę `galezie` (u2netp + ręczna poprawka, jak `albach`/`sennebogen`), alpha z miękką krawędzią **1 px** (GaussianBlur 1.0) zamiast twardej; **3 plany**: tło (blur 0.8), maszyna (ostra, parallax `1+par*4`), liście (blur 9); dodać **cień kontaktowy** pod maską; rozmycie maski `c` 4→**1.5**; unikać `dilate 61` |
| **98 Kondensacja**<br>`r98_kondensacja.py` | dopracować szczegóły | `KD`: 150→**~380** kropel, promień 4–12→**2–5**; dodać **fazę parowania** (małe krople znikają, duże zostają i ściekają); strużki 14→**~26**, szer. 4–16→**2–6**; przetarty okrąg: szum 0.13→**0.05**, brzeg 90→**40**; dodać **odblask na krawędzi okręgu** i mikro-krople tuż za brzegiem |
| **99 Kontur**<br>`r99_kontur.py` | poprawić jakość wycinania | Canny 28/72→**40/100** na 2× upsampled; `MP` dilate 61→**5**; `KRAW` blur 1.1→**0.8**; `GL` blur 9→**4**; krawędź 1–2 px, glow mnożnik .30→**.12**; maska `crambo`: próg u2netp 0.5→**0.35**, domknięcie 5×5, ręczna poprawka alfa |
| **100 Iskry**<br>`r100_iskry.py` | iskry mniejsze, naturalniej | `n` 760→**~450**; `roz` 1.5–3.4→**0.8–1.8**; życie .65–1.35→**0.4–0.9**; grawitacja 2100→**2600**; dodać **odbicie od podłoża** (1–2 odbicia, moc .3); blur 9→**5**; jasność 1.15→**0.8**; 10–15 **żarzyc** (małe, dłuższe, bez gwiazd) |
| **101 Tęcza**<br>`r101_tecza.py` | tęcza za słaba | `SZ` 78→**46**, `RR` 1330→**1500**, środek (470,2180)→**(540,2400)**; `LB` wykładnik 8→**4** (miękki przejazd), moc 1.15→**1.5**; dodać **drugą tęczę** (`RR*1.35`, `SZ*1.4`, moc .35, odwrócone kolory); **dyspersja RGB** per promień (2–4 px); miska 0.58→**0.42** |
| **102 Prędkość**<br>`r102_predkosc.py` | prędkość średnia | `SMV` 1800–5200→**900–2600**; `SMJ` .10–.34→**0.06–0.16**; `n` 90→**70**; rozmycie `2+17*ped`→**1+8*ped**; `ped` wykładnik 1.4→**1.8**; kamera `dx` 150→**90**; uspokojenie 4.4→**3.2 s** |
| **Wszystkie** | cząsteczki mniejsze i naturalniej | Jedna skala: **1–3 px** przy 1080×1920, **60–250 sztuk** naraz, jitter pozycji/alfy, różne głębie, **dryf zamiast wirowania**, zero idealnych kręgów. Unikać fontann i „śnieżek" z kółek. |

---

## B. Zasady serii 103–112 (z akceptacji)

1. **Cząsteczki małe i naturalne.** 1–3 px, 60–250 sztuk, różna głębia, jitter,
   turbulencja zamiast wiru. Każda cząsteczka ma czas życia i gasnie, nie znika.
2. **Tempo średnie.** Pęd maks. 60–80% obecnego; uspokojenie **≥1,2 s przed logo**.
   Smugi ≤15% szerokości kadru; kamery 0,3–0,8× dryfu, bez gwałtownych zmian.
3. **Głębia porządna.** Minimum **3 plany** (tło / maszyna / pierwszy plan). Maski:
   u2netp + ręczna poprawka, alfa z miękką krawędzią 1 px, blur i ziarno dopasowane
   per plan. Bez twardych „wyciętych" krawędzi i halo.
4. **Kontur ostry, nie zapalony.** Krawędź z maski maszyny, 1–2 px, glow mały
   (mnożnik ≤0,12), kolor marki dopiero w finiszu.
5. **Kondensacja 3 fazy.** Para → krople (2–5 px, ~350) → ślad przetarcia z
   rozmytym brzegiem i odblaskiem. Mikro-krople tuż za brzegiem okręgu.
6. **Tęcza optyczna.** Łuk z dyspersją RGB + druga, słabsza tęcza; miska;
   krople na obiektywie parują. Bez dużego „tęczowego" RGB na cały kadr.
7. **Logo czyste.** Wejście 1,0–1,2 s, statycznie **1,2–1,5 s** na końcu, zero migotania,
   środek kadru wolny od przycisków FB/IG, hook ≤2 s.
8. **Bez błysków.** Migotanie <0,25 (pomiar z OPIS.md); nie animować krótkich
   kontrastowych kółek w rytm 3×/s.

---

## C. 10 koncepcji

### 103. Promienie
- **Zdjęcie:** `forwarder` (jeszcze nieużywane w 93–102) albo nowe: harwester w lesie,
  słońce nisko za koronami.
- **Rodzic:** 93 Złota godzina + 70 Promienie leśne.
- **Hook (0–2 s):** kadr w cieniu, po prawej prześwituje ciepły snop; w powietrzu
  unosi się pył.
- **Rozwój (2–7 s):** **3 warstwy snopów** (pole kątowe + szum fbm, rozmycie radialne),
  snopy rozchodzą się i zbiegają w jednym punkcie; pył **1–2 px, ~120 szt.**, dryf
  turbulencją; pierwszy plan: ciemna, rozmyta gałąź (blur 9).
- **Finał (7–9 s):** w przecięciu snopów rozbłysk i logo; snopy gasną, zostaje czysty znak.
- **Technika:** `szum()` + radial blur + `kamera()`; gałąź jako maska z miękką krawędzią
  (bez wycinania zdjęcia).
- **Poprawka:** głębia przez 3 plany i miękkie maski (nie twarde wycięcie); cząsteczki małe.

### 104. Kałuża
- **Zdjęcie:** `naczepa` (nieużywane) albo nowe: błotnisty plac, maszyna i kałuża w kadrze.
- **Rodzic:** 81 Odbicie + 94 Deszcz.
- **Hook (0–2 s):** maszyna stoi, w kałuży widać jej odbicie; spada pierwsza kropla.
- **Rozwój (2–7 s):** odbicie faluje — **3–4 małe kręgi** (2–4 px amplitudy) w (x,y,t),
  remap sinusoidalny; krople ladują **2–4 px**, ~40 szt., naturalnie, nie równo; wody
  „oddycha" (powolne przesuwanie fali).
- **Finał (7–9 s):** odbicie „zapada", z wody wstaje logo; powierzchnia się uspokaja.
- **Technika:** `cv2.remap` z polem fal + warstwa odbicia z blur per fala.
- **Poprawka:** krople mniejsze i naturalne; tempo średnie; głębia przez odbicie, nie wycięcie.

### 105. Pył
- **Zdjęcie:** `droga` (używane w 93) albo `zniwa` — kolejna kadrowa wersja.
- **Rodzic:** 93 Złota godzina.
- **Hook (0–2 s):** ciepły, złoty kadr; z lewej wjeżdża chmura pyłu.
- **Rozwój (2–7 s):** **100–160 cząstek 1–3 px**, dryf turbulencją (fbm), różne
  prędkości i alfa; pył kondensuje się w wikszą chmurę; słup światła przebija przez nią.
- **Finał (7–9 s):** z pyłu osiada logo; cząsteczki gasną, zostaje czysty znak.
- **Technika:** pole turbulencji `szum()` + `cv2.remap`; cząsteczki rysowane jako
  krótkie smugi, nie kropki.
- **Poprawka:** cząsteczki **mniejsze niż w 93**, naturalny dryf zamiast unoszenia się.

### 106. Śnieg
- **Zdjęcie:** nowe zdjęcie zimowe — maszyna w śniegu (do dodania do `zdjecia/`).
- **Rodzic:** 76 Szron + 62 Las o świcie.
- **Hook (0–2 s):** ciemny, zimny kadr; sypie pierwszy śnieg.
- **Rozwój (2–7 s):** **3 plany śniegu**: blisko (4–8 px, rozmyte), średnio (2–4 px),
  daleko (1–2 px); razem **120–200 płatków**, różne rozmiary i prędkości, podmuch wiatru
  co ~2,5 s; śnieg słabo kołysze się z boku.
- **Finał (7–9 s):** śnieg ustaje, na pierwszym planie logo „osadza" się w śniegu.
- **Technika:** bank sprite'ów płatków (jak wióry w 75) + defocus per plan.
- **Poprawka:** cząsteczki naturalne, bez kółek; tempo średnie; głębia 3 plany.

### 107. Deszcz 2
- **Zdjęcie:** `transport` (użyte w 94) albo nowe: kabina maszyny, mokra szyba.
- **Rodzic:** 94 Deszcz.
- **Hook (0–2 s):** kadr za mokrą szybą; kilka kropek spływa.
- **Rozwój (2–7 s):** **4 warstwy deszczu** (daleko 1–2 px, blisko 3–6 px), krople na
  szybie **2–6 px, ~80 szt.**, strugi **2–6 px**, spryski; wycieraczka przechodzi **raz**
  (0,8–1,4 s) i zostawia czysty pas.
- **Finał (7–9 s):** w czystym miejscu staje logo; reszta szyby nadal mokra.
- **Technika:** warstwy jak w `r94`, ale z parametrami z karty poprawek; wycieraczka jako
  maska z miękką krawędzią.
- **Poprawka:** **deszcz i krople wyraźnie mniejsze**, naturalny rozkład, bez dużych plam.

### 108. Wióry
- **Zdjęcie:** `rebak` albo `albach` (użyte w 89/92).
- **Rodzic:** 89 Zrębki.
- **Hook (0–2 s):** rębak wyrzuca wióry; kadr w ciepłym świetle.
- **Rozwój (2–7 s):** **150–220 wiór 2–4 px**, łukiem, z rotacją, grawitacją i oporem;
  cząsteczki **osadzają się w logo**, drobna chmura pyłu; miska wiór w powietrzu.
- **Finał (7–9 s):** wióry gasną, zostaje czyste logo; pył opada.
- **Technika:** jak `r89`, ale **mniejsze sprite'y** i krótsze życie; sortowanie przód/tył.
- **Poprawka:** **cząsteczki mniejsze niż w 89**, naturalna fizyka, nie fontanna.

### 109. Iskry 2
- **Zdjęcie:** `plac` (użyte w 100) albo nowe: cięcie/szlifowanie po zmroku.
- **Rodzic:** 100 Iskry.
- **Hook (0–2 s):** zmrok, punkt pracy; pierwsze iskry.
- **Rozwój (2–7 s):** **40–80 iskier 1–2 px**, krótki ogon, **odbijają się od podłoża**
  (1–2 odbicia, moc 0,3), gasną; 10–15 żarzyc; ciepła łuna rozświetla plandekę.
- **Finał (7–9 s):** iskry cichną, w ciepłym świetle staje logo.
- **Technika:** jak `r100`, ale z parametrami z karty poprawek; brak gwiazd i długich smug.
- **Poprawka:** **iskry mniejsze i naturalniejsze**, bez fontanny.

### 110. Mgła
- **Zdjęcie:** `lot` (używane w 98/102) albo nowe: poranek w lesie, maszyna w tle.
- **Rodzic:** 62 Las o świcie + 97 Głębia.
- **Hook (0–2 s):** mgła płynie, maszyna ledwo widoczna.
- **Rozwój (2–7 s):** **3–4 warstwy mgły** (szum fbm, przesuw z różną prędkością),
  światło powoli przebija się przez korony; mgła **rozsuwa się** i odsłania maszynę;
  pierwszy plan: rozmyte gałązie.
- **Finał (7–9 s):** w wolnym oknie staje logo; mgła zostaje jako tło.
- **Technika:** warstwy `szum()` z defocusem per plan; bez wycinania — mgła jako
  półprzezroczyste pasma.
- **Poprawka:** **głębia porządna** (warstwy + parallax), bez twardych krawędzi.

### 111. Kompas 2 / Mapa
- **Zdjęcie:** `tory` (użyte w 96) albo `zniwa-dron` — rzędy kłód jak mapa.
- **Rodzic:** 96 Kompas + 80 Izolinie.
- **Hook (0–2 s):** rzędy kłód z lotu; pojawia się róża wiatrów.
- **Rozwój (2–7 s):** **izolinie rysują się** na zdjęciu (pole z rozmytej maski znaku,
  front na progu), igła obraca się i zatrzymuje na północy; linie 1 px, kolor marki
  przyciemiony.
- **Finał (7–9 s):** pinezka z logo siada w punkt; izolinie gasną.
- **Technika:** `r80_izolnie.py` + `r96_kompas.py`; maska znaku z miękką krawędzią.
- **Poprawka:** **kontur wycięty ostro** (maska z alpha, blur ≤1 px), spokojne tempo.

### 112. Tęcza 2
- **Zdjęcia:** `pole` (użyte w 101) albo nowe: pole po deszczu, niskie słońce.
- **Rodzic:** 101 Tęcza.
- **Hook (0–2 s):** mokre powietrze, poświata; pierwsza kropla na obiektywie.
- **Rozwój (2–7 s):** **optyczna tęcza**: łuk z **dyspersją RGB** (przesunięcie kanałów
  2–4 px), **druga tęcza** słabsza i odwrócona, miska; krople na obiektywie **parują**
  od dołu; tęcza zanika nad punktem, gdzie ma stanąć logo.
- **Finał (7–9 s):** w miejscu, gdzie tęcza znika, staje logo; krople niemal zniknęły.
- **Technika:** jak `r101`, ale z parametrami z karty poprawek + dyspersja per promień.
- **Poprawka:** **tęcza jako prawdziwy efekt optyczny**, wyraźnie silniejsza niż w 101.

---

## D. Tabela podsumowująca

| Nr | Tytuł | Zdjęcie | Efekt główny | Rodzic | Kluczowa poprawka z akceptacji |
|---|---|---|---|---|---|
| 103 | Promienie | `forwarder` / nowe | 3 warstwy snopów, pył 1–2 px | 93, 70 | głębia 3 plany, małe cząsteczki |
| 104 | Kałuża | `naczepa` / nowe | odbicie w kałuży, małe kręgi | 81, 94 | krople mniejsze, naturalne |
| 105 | Pył | `droga` / `zniwa` | chmura pyłu, turbulencja | 93 | cząsteczki mniejsze niż w 93 |
| 106 | Śnieg | nowe zimowe | 3 plany śniegu, podmuch | 76, 62 | naturalne płatki, głębia |
| 107 | Deszcz 2 | `transport` / nowe | 4 warstwy deszczu + wycieraczka | 94 | deszcz i krople mniejsze |
| 108 | Wióry | `rebak` / `albach` | wióry 2–4 px, fizyka | 89 | cząsteczki mniejsze niż w 89 |
| 109 | Iskry 2 | `plac` / nowe | iskry 1–2 px, odbicia | 100 | iskry mniejsze i naturalne |
| 110 | Mgła | `lot` / nowe | 3–4 warstwy mgły, światło | 62, 97 | głębia bez twardych wycięć |
| 111 | Kompas 2 / Mapa | `tory` / `zniwa-dron` | izolinie + igła + pinezka | 96, 80 | kontur wycięty ostro |
| 112 | Tęcza 2 | `pole` / nowe | dyspersja RGB + 2. tęcza | 101 | tęcza silniejsza, optyczna |

## E. Kolejność produkcji

1. **Najpierw poprawki A** na 94, 97–102 (jedna rolka dziennie, arkusz próbny → akceptacja
   → render). To od razu podnosi jakość serii, zanim ruszymy z nowymi numerami.
2. **Zdjęcia:** sprawdzić, które z istniejących (`forwarder`, `naczepa`, `rebak`,
   `albach`, `lot`, `plac`, `pole`, `tory`, `zniwa-dron`) dają najlepsze kadry; do zdjęcia
   tylko: **śnieg** (106) i ewentualnie **błotnista kałuża** (104), **cięcie/szlifowanie**
   (109).
3. **103–106** jako pierwsza czwórka nowych (efekty atmosferyczne, najmniej zależne od
   masek), potem **107–109** (poprawki mechanik 94/89/100 na nowym materiale), na końcu
   **110–112** (najbardziej złożone: mgła, izolinie, dyspersja).
4. Każda rolka: `python rNN_nazwa.py 0.5 1.5 2.5 4.0 5.5 6.8` → arkusz w `/tmp/ark/`,
   akceptacja stylu, potem render + okładka + podgląd + ruchome tło + wpis w `OPIS.md`
   i `data.js` galerii.

## F. Notatki techniczne

- **Maski:** każda nowa maska maszyny przechodzi przez u2netp (próg 0,35–0,5) +
  ręczną poprawkę; alfa z miękką krawędzią 1 px; **nigdy** `dilate > 5 px` i nigdy
  twarda krawędź bez rozmycia.
- **Migotanie:** po renderze ten sam pomiar co w OPIS.md (próg 0,25, 54 px); cel: 0,00–0,10.
- **Bezpieczna strefa:** logo i teksty w środku 1080×1920, min. 120 px od krawędzi;
  środek kadru wolny od przycisków FB/IG.
- **Kolory:** zieleń `#94C11F`, szarości `#575656`/`#9D9D9C`; światła po linearyzacji
  `(sRGB/255)^2.2` jak w `konfig.py`.
- **Logo:** `Logo_Wuebbe_weiss.svg` bez zmian kształtu i kolorów.

---

## Realizacja produkcyjna (25.12.2026)

- Gotowe są wszystkie dziesięć filmów oraz okładki, podglądy i ruchome tła w lokalnej
  paczce [`103-112/`](103-112/). Wyniki QA: [`103-112/QA.md`](103-112/QA.md).
- W aktualnym `reksio` numery 103–112 są już zajęte innymi rolkami. Nie nadpisano
  tych plików; nowa paczka ma własne, względne adresy w galerii `01`. Różnice
  względem upstream i odstępstwo 106 od wariantu zdjęcia opisano w
  [`103-112/OPIS.md`](103-112/OPIS.md), sekcja „Mapowanie numerów względem upstream”.
- Wspólny finał dodaje miękkie tło pod logo, nie zmieniając jego kształtu ani kolorów.
  Plik `Logo_Wuebbe_weiss.svg` jest wersją biało-zieloną (kolorową), co odnotowano
  również w `103-112/OPIS.md`.
