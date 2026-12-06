# Warsaw Five — system wizualny

Opis kierunku, który obowiązuje każdą nową grafikę. Wartości w hexach, kadry i proporcje wzięte
z plików, które już są w repo — nie z wyobrażenia o nich.

## 1. Jedno zdanie

> Nocne, mokre miasto w błękitno-zielonym cieniu, w którym ktoś zapalił jedną ciepłą żarówkę —
> malowane semi-realistycznie, ziarnisto, z kadrem z anamorficznego obiektywu.

To zdanie rozstrzyga spory. Jeśli grafika nie ma w sobie tej jednej ciepłej żarówki albo tego jednego
błękitnego cienia — nie należy do Warsaw Five.

## 2. Paleta

Rola kolorów jest ważniejsza niż konkretne hexy: te same wartości mogą w nowej grafice wystąpić
jaśniej lub ciemniej, ale **nie mogą zamienić się rolami**.

| Rola | Hex | Gdzie |
|---|---|---|
| Tło / cień | `#0a0c0f` | noc, kontur, najciemniejsze partie kadru |
| Cień chłodny | `#1b2a33` | dachy, beton, asfalt, woda w cieniu |
| Ciepły praktyk | `#e5a340` | żarówki, girlandy, okna, latarnie — **jedyne ciepłe światło** |
| Ciepły akcent | `#c4552f` | rdza, cegła, neon, odblask w kałuży |
| Akcent zimny | `#4e9d95` | mgła, szkło, ekran, jeden detal „techniczny" |
| Papier / skóra | `#f2e3c6` | twarz, papier księgi, mleko w szklance, kurz w świetle |
| Kość / kamień | `#d8cfc0` | tynk, kamienica, beton w świetle księżyca |

Palety postaci leżą w `project.json` → `characters[].palette` — **nie zmieniaj ich**, to tożsamość:

| Postać | Dzielnica | Paleta |
|---|---|---|
| Zosia Wiśniewska — The Artist | Powiśle | `#E9A03C` `#C4552F` `#2E6E6A` `#F2E3C6` |
| Kuba Nowak — The Tinkerer | Praga | `#6E7F4B` `#C9A227` `#2B3A42` `#D8CFC0` |
| Mila Kowalczyk — The Runner | Ochota | `#B3242B` `#EFE7DD` `#1E3B3A` `#7E8C8D` |
| Antek Zieliński — The Cartographer | Śródmieście | `#2C4A63` `#8C9E6E` `#D9B26A` `#EAE2D6` |
| Nina Sokołowska — The Storyteller | Praga | `#C9932F` `#3A2A22` `#7A2E36` `#E6D6BE` |

Zakazane: fiolet, magenta, pastelowa mięta, „teal & orange" w wersji blockbusterowej (przesyt),
sepia, HDR, filtry Instagrama.

## 3. Światło

Jeden model, powtarzany w każdej grafice:

1. **Klucz:** ciepły, mały, punktowy (żarówka 2700 K, świeca, lampa warsztatowa). Pada z boku lub
   z tyłu, nigdy z kamery. Daje wyraźny, ciepły rdzeń i szybki spadek.
2. **Wypełnienie:** zimne, rozproszone, z nieba (księżyc, łuna miasta, ekran). 1–1,5 EV ciemniejsze
   od klucza. To ono robi „błękit".
3. **Mgła:** wolumetryczna, cienka, widoczna tylko tam, gdzie przecina ją światło. Nigdy jako
   szara zasłona na całym kadrze.
4. **Odbicia:** mokre powierzchnie (asfalt, kafel, blacha) — pionowe smugi, nie lustro.
5. **Praktyki w kadrze:** minimum jeden widoczny punkt światła w kadrze (żarówka, okno, neon,
   latarka). On trzyma wzrok i skalę.

Godziny (zgodnie z sufiksem w nazwie pliku):

| Sufiks | Charakter światła |
|---|---|
| `-night` | dominanta `#1b2a33`, ciepłe okna, mgła, mokro |
| `-dusk` | niebo jeszcze różowo-pomarańczowe, ale miasto już w cieniu; ciepło tylko w odbiciach |
| `-dawn` | zimny błękit + pierwsze ciepło na krawędziach; najciszej w całym cyklu |
| `-rain` | deszcz, kałuże, smugi, refleksy, kontrast podbity |
| `-winter` | śnieg jako dyfuzor, biel `#EFE7DD`, twarde cienie, mniej nasycenia |
| `-golden-hour` | jedno ciepłe, niskie światło z boku; wyjątek od nocnej dominanty, zarezerwowany dla Powiśla |

## 4. Kamera i kompozycja

- **Kadr:** 2.39:1 (1600×672) dla lokacji, scen i teł; 1.83:1 (1408×768) dla propów i pojazdów.
- **Obiektyw:** 35 mm dla wnętrz i ulic, 24 mm dla dachów i pejzażu, 85 mm dla portretów.
- **Horyzont:** w dolnej lub górnej tercji, nigdy w połowie.
- **Punkt zbiegu:** przesunięty poza środek, ukośnie.
- **Pierwszy plan:** przycięty element architektury (fragment dachu, barierka, futryna, rura) —
  daje głębię i „jestem w tym miejscu".
- **Trzy plany:** pierwszy ciemny, drugi oświetlony (tam jest akcja), trzeci we mgle.
- **Postacie:** w lokacjach **nie ma ludzi**. Postacie są osobnym assetem, a inscenizacja je dokleja.
- **Skala:** czytelna bryła — ktoś musi rozpoznać miejsce po sylwetce dachu, kopule, latarni.

## 5. Materiały i faktura

Wszystko jest **używane**: patyna, rdza, odrapany tynk, taśma klejąca, kurz, palce na szkle.
Nowe, czyste, „IKEA" przedmioty nie istnieją w tym świecie.

- **Metal:** matowy, z rysą, ciepły odblask tylko na krawędziach.
- **Drewno:** widoczne słoje, ciemne w cieniu, bez lakieru.
- **Szkło:** brudne, zaparowane, rzadko idealnie przezroczyste.
- **Tkanina:** widoczny splot (wełna, dżins, brezent), przetarcia na łokciach i kolanach.
- **Papier:** złożony, pożółkły, z odręcznym rysunkiem — **nigdy z czytelnym tekstem**.
- **Beton:** porowaty, z plamami, zimny.

## 6. Ziarno, ostrość, „look"

- Delikatne ziarno filmowe (ISO ~400), widoczne na płaskich powierzchniach.
- Ostrość na twarzy lub na punkcie zainteresowania; tło w miękkim bokeh, ale **czytelne**
  (nie mleczna plama).
- Winieta lekka, bez agresywnego „vignette look".
- Brak HDR, brak clarity-slider, brak wyostrzania krawędzi.

## 7. Ton narracyjny

Warsaw Five to **mystery dla 10–14 lat z familijnym współoglądaniem**: poważne, ale nie mroczne.
Napięcie bierze się z tego, czego nie widać, nie z krwi i przemocy.

- Ciepło między bohaterami > groza.
- Samotność miasta > horror.
- Tajemnica = dokument, mapa, czyjś podpis (nieczytelny) — nie potwór.
- Humor: suchy, z rekwizytu (Kuba rozmawia z przedmiotami), nie z gagów.

Nigdy: krew, broń palna, cielesność, przemoc wobec dzieci, znaki towarowe, prawdziwe logo,
polityka. Miasto jest prawdziwe, ludzie są wymyśleni.

## 8. Spójność między grafiki

Trzy rzeczy, które najczęściej się rozjeżdżają i które trzeba kontrolować:

| Co | Jak trzymać |
|---|---|
| Paleta | zawsze te same role kolorów; sprawdź, czy cień jest w `#0a0c0f`–`#1b2a33`, a ciepło w `#e5a340`–`#c4552f` |
| Poziom detalu | lokacja = dużo drobnicy architektonicznej; portret = gładkie tło w bokeh |
| Ziarno i kontrast | ta sama „krzywa": ciemne cienie, wąskie światła, brak wypaleń |

Test kciuka: **zmniejsz obie grafiki do 400 px i postaw obok siebie.** Jeśli jedna wygląda jak
rysunek, a druga jak rendering — odrzuć nowszą.
