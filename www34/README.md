# HANDLOWIEC PRO v2.1 (`www34`) — Multi-branżowy system SFA / CRM dla przedstawiciela w terenie

Nowoczesny, mobilno-desktopowy pulpit pracy przedstawiciela handlowego w trasie — zbudowany bez build-stepu (**HTML5 + CSS Variables + Vanilla JS ES Modules + inline SVG + Service Worker PWA**). Wszystkie dane zapisywane są **wyłącznie lokalnie** w `localStorage`, z osobną, niezależną przestrzenią roboczą dla każdej z **6 dziedzin sprzedaży**.

> **Szybki start:** `python3 -m http.server 8080` w katalogu `www34/` i otwórz `http://localhost:8080/`.  
> **Publikacja GitHub Pages:** `/01/www34/` (wszystkie ścieżki względne).

---

## 1. Sześć gotowych dziedzin (przełącznik 1 kliknięciem, skrót `D`)

Każda dziedzina ma własny klucz `localStorage` (`www34.salesrep.v2.<id>`), katalog SKU, ważoną checklistę audytu (suma wag = **100%**), nazewnictwo, pola dodatkowe na karcie punktu, aktywne kampanie, marki konkurencji i dane wzorcowe **DEMO** generowane względem bieżącej daty. Legacy zapis z v1 (`www34.salesrep.v1`) jest automatycznie migrowany do profilu `b2b-pack`.

| ID | Dziedzina | Akcent | Przykładowa specyfika w bazie DEMO |
| --- | --- | --- | --- |
| `plus-retail` *(domyślna)* | **Sieć PLUS · Małe sklepy** | Plus Zielony `#007a3b` | 14 SKU (startery 5 zł `1 zł = 1 dzień i 10 GB`, UA 1000 min, Konto Ważne Rok, Plush `Milion Giga`, wymiana `3G→LTE/5G`, e-doładowania, akcesoria GSM, POSM), 12 sklepów open-market, terminal doładowań & Rejestrator SIM |
| `b2b-pack` | **NORD-PAK B2B** | Kobalt `#1d4ed8` | Opakowania, folie stretch, taśmy i etykiety dla magazynów i zakładów (10 SKU, 10 firm) |
| `fmcg-retail` | **FRESHLINE FMCG** | Miedź `#c2410c` | Napoje, przekąski i półka impulsowa w sklepach tradycyjnych (6 SKU, 6 sklepów) |
| `oze-solar` | **SOLAR-POMORZE OZE** | Szmaragd `#047857` | Fotowoltaika, magazyny energii i pompy ciepła — wizje lokalne (5 SKU, 4 inwestorów) |
| `horeca-coffee` | **PORTO ROASTERY HoReCa** | Karmazyn `#be123c` | Kawa speciality, ekspresy i szkolenia baristów w kawiarniach/hotelach (6 SKU, 4 lokale) |
| `pharma-otc` | **NORDMEDICA Pharma OTC** | Fiolet `#6d28d9` | Wizyty apteczne, suplementy OTC, ekspozycja przy okienku (5 SKU, 3 apteki) |

Szczegółowy opis źródeł domenowych (stan na grudzień 2026) znajdziesz w [`RESEARCH.md`](RESEARCH.md).

---

## 2. Jedenaście widoków (`#/...`)

1. **`#/pulpit`** — **Pulpit dnia**: hero z szybkim przełącznikiem dziedziny, alerty operacyjne (zaległe zadania, braki OOS, niski stan POSM), karty KPI ze **sparkline SVG** (obrót, metryka sztukowa branży, prowizja + bonusy, wynik Perfect Store), karta najbliższej wizyty z **timerem na żywo po check-in**, rekomendacje priorytetów wizyt (scoring EMIGO-style), wykres 6 mies. oraz **aktywne kampanie i konkursy** z przyciskiem `+1`.
2. **`#/trasa`** — **Trasa i wizyty v2.1 (rozwinięty moduł planu dnia)**:
   - **Harmonogram dnia** — dla każdego przystanku liczona jest **godzina przyjazdu** (umówiona godzina vs. realny dojazd), czas jazdy z prędkości z Ustawień, oczekiwanie, koniec spotkania i **powrót do bazy**; KPI dnia: przystanki, `x/5` wykonanych, km łącznie z powrotem, koszt kilometrówki, godziny za kółkiem, koniec dnia.
   - **Diagnostyka planu** — kolizje godzin, spóźnienia ponad tolerancję, wizyty **poza godzinami otwarcia** punktu, braki adresu/GPS, zbyt długie odcinki, duplikaty punktów w dniu, przekroczenie godziny końca pracy — każda pozycja z przyciskiem „Popraw”.
   - **Tryb prowadzenia** („Prowadzenie”) — wielka karta następnego przystanku: godzina, adres, dojazd, telefon, godziny otwarcia, przyciski *Nawiguj → Check-in → Zakończ i raportuj* oraz **Pomiń → następny**.
   - **Zarządzanie dniem** — *Przelicz godziny* (usuwa kolizje przez przesunięcie wizyt), `+15 / −15 min` dla całego dnia, **Kopiuj dzień** na jutro, *Odwołaj dzień*, kosz odwołanych, filtry (wszystkie / do zrobienia / zrobione / do poprawy), skok do poprzedniego i następnego dnia z wizytami.
   - **Optymalizacja GPS klasy wyższej** — **Nearest-Neighbor + 2-opt** z powrotem do bazy; zakończone wizyty zachowują rzeczywiste godziny i przebieg.
   - **Wydruk trasy dla kierowcy** (`@media print`, arkusz A4 z tabelą przystanków i podpisem) oraz **eksport CSV** (data, start/koniec, adres, dojazd, oczekiwanie, opóźnienie), link do pełnej trasy Google Maps i eksport **`.ics`**.
   - **Auto-trasa** — dobór priorytetowych punktów i rozłożenie godzin od początku dnia (przyciski `+2 / +3 / +4 / +6 pkt`).
3. **Pulpit** — dodatkowa karta **„Plan dnia w trasie”**: pierwsze 5 przystanków z godzinami i dojazdem, licznik kilometrów oraz ostrzeżenie o liczbie pozycji do poprawy (klik → widok trasy).
4. **`#/audyt`** — **Audyt & POSM (Perfect Store)**: 4 zakładki:
   - *Nowy audyt* — ważona checklista 8 pkt (półkolisty miernik SVG na żywo), kontrola dostępności **SKU / OOS (`OK / Niski / Brak`) → 1 klik „Zapisz + zamów braki”**, wydania z bagażnika POSM, kompresowane lokalnie **zdjęcie ekspozycji (JPEG)**, szybki wpis konkurencji.
   - *Historia* — archiwum audytów z możliwością ponownego wygenerowania zamówienia z braków.
   - *Bagażnik POSM / próbki* — stany w aucie, progi alarmowe, uzupełnianie `+10 z magazynu`.
   - *Konkurencja* — rejestr aktywności konkurentów z wykresem pierścieniowym SVG.
5. **`#/mapa`** — **Mapa & kilometrówka 2026**: **interaktywna mapa wektorowa SVG działająca 100% offline** (kolorowanie wg segmentów A/B/C, wyniku audytu lub przeterminowania kontaktu, numerowane przystanki trasy, obsługa klawiatury), opcjonalny podgląd **OpenStreetMap**, optymalizator GPS oraz **ewidencja przebiegu i kosztów RP 2026** (`1,15` / `0,89` / `0,69` / `0,42 zł/km`) z eksportem CSV.
6. **`#/zadania`** — **Zadania i follow-upy**: grupy terminów (po terminie, dziś, nadchodzące, wykonane), priorytety, szybki telefon `tel:`.
7. **`#/klienci`** — **Baza punktów / klientów 360°**: dynamiczne nazewnictwo branżowe, filtry (segment, status, wymagają kontaktu, audyt `<85%`), szuflada 360° z polami branżowymi, wynikiem audytu, osią czasu i skrótami do audytu/oferty, eksport CSV (BOM dla Excela).
8. **`#/katalog`** — **Katalog SKU & kreator ofert PDF**: wyszukiwarka, kategorie, filtry (`TOP SKU`, `PROMO`, `POSM`), pełny CRUD SKU, **koszyk z rabatami, VAT, kalkulatorem prowizji i bonusów PH**, zamiana na zamówienie, szansę w lejku lub **wydruk oferty A4 / PDF**.
9. **`#/lejek`** — **Lejek i oferty (Kanban)**: drag & drop + przyciski ← / → (dotyk i klawiatura), prognoza ważona, wygrana szansa → zamówienie.
10. **`#/zamowienia`** — **Zamówienia**: okresy, zmiana statusu inline, metryka sztukowa, **podgląd i druk potwierdzenia zamówienia A4 / PDF**, CSV.
11. **`#/raporty`** — **Raporty i cele**: sprzedaż 6 mies. vs cel, wyniki wizyt (donut), **trend jakości audytów Perfect Store**, lejek konwersji, TOP punkty, podział A/B/C, kalkulator wynagrodzenia zmiennego + zwrotów kilometrówki, druk/CSV.
12. **`#/ustawienia`** — **Ustawienia**: wybór dziedziny, **3 motywy** (Jasny / Ciemny / **W słońcu AA+**), **6 akcentów** (Plus Zielony, Kobalt, Szmaragd, Miedź, Fiolet, Karmazyn), **3 gęstości** (Nowoczesny / Kompaktowy / **Terenowy ≥48 px**), cele i stawki 2026, **planowanie dnia w trasie** (początek/koniec dnia, średnia prędkość, bufor między spotkaniami, maks. odcinek, tolerancja spóźnienia, doliczanie powrotu do bazy), eksport/import **JSON**, reset DEMO i wyczyszczenie bazy per dziedzina.

---

## 2a. Moduł trasy v2.1 — co dokładnie robi (`js/route-plan.js` + `js/views/route.js`)

**Silnik planu dnia (`buildDayPlan`)** liczy dla każdego przystanku: odcinek (km z GPS × 1,26 lub wpisany ręcznie), czas jazdy przy średniej prędkości z Ustawień, **godzinę przyjazdu**, faktyczny start (umówiona godzina albo przyjazd), oczekiwanie, koniec spotkania i **powrót do bazy**. Sumy dnia: km trasy, km powrotu, koszt kilometrówki, godziny za kółkiem, czas u klientów, oczekiwanie, koniec dnia i przekroczenie planu.

**Diagnostyka (`detectPlanIssues`)** zwraca listę problemów z wagą: kolizje umówionych godzin, spóźnienia ponad tolerancję, wizyty **poza godzinami otwarcia** (parsuje np. `06:30–21:00`, pomija „całodobowy”), brak adresu/GPS, odcinki powyżej limitu, duplikaty punktu w dniu, start przed początkiem dnia, koniec dnia po godzinie końcowej oraz powrót po godzinach.

**Zarządzanie dniem** — przeliczanie godzin (`syncDaySchedule`), przesuwanie całości `±15 min`, kopiowanie planu na kolejny dzień (`copyDayRoute`, bez duplikatów i bez dziedziczenia statusów), odwołanie dnia (`cancelDayVisits`), czyszczenie odwołanych (`pruneCancelledVisits`), filtry przystanków i skok do najbliższego dnia z wizytami.

**Optymalizacja** — `planOptimizedOrder`: Nearest-Neighbor + **2-opt**, z powrotem do bazy; zakończone i trwające wizyty zachowują godziny oraz rzeczywisty przebieg kilometrówki.

**Ustawienia planu dnia** (Ustawienia → *Planowanie dnia w trasie*): początek i koniec dnia, średnia prędkość (miasto vs. trasa), bufor między spotkaniami, maksymalny odcinek, tolerancja spóźnienia, doliczanie powrotu do bazy. Domyślnie: `08:30–17:00`, `42 km/h`, powrót włączony.

**Wydruk i eksport** — arkusz A4 „TRASA DNIA” dla kierowcy (`Drukuj`), CSV z pełnym harmonogramem, `.ics` do kalendarza i link do trasy Google Maps.

---

## 3. Skróty klawiszowe i PWA offline

- **`Ctrl + K` / `⌘ + K`** — globalna paleta wyszukiwania (punkty, SKU, oferty, zamówienia, zadania, komendy i szybkie przełączanie dziedzin)
- **`N`** — szybkie dodanie (wizyta, audyt, oferta, zamówienie, zadanie, kilometrówka, konkurencja)
- **`D`** — szybki wybór dziedziny sprzedaży
- **`Esc`** — zamknij modal, paletę lub menu boczne
- **Service Worker (`sw.js`)** — strategia *network-first* z cache fallback dla całej powłoki aplikacji (praca bez zasięgu w trasie)

---

## 4. Testy automatyczne

```bash
cd www34
npm install
npm test
```

Test `tests/smoke.mjs` uruchamia w `jsdom` pełną aplikację ES Modules i sprawdza:
- kompletność i spójność wszystkich **6 dziedzin** (wagi checklist = 100%, GPS, katalogi, brak `NaN`),
- niezależną persystencję `localStorage` między dziedzinami + migrację `v1 → v2`,
- render wszystkich **11 widoków** bez błędów konsoli,
- katalog SKU, koszyk z rabatem, kalkulację VAT/prowizji, checkout zamówienia i szablon PDF A4,
- audyt Perfect Store, odejmowanie POSM z bagażnika, braki OOS → sugerowane zamówienie i monitoring konkurencji,
- optymalizator trasy GPS (`optimizeRouteOrder`, NN + 2-opt w `route-plan.js`), harmonogram dnia (przyjazdy, oczekiwanie, powrót do bazy), diagnostykę planu (kolizje, godziny otwarcia), kopiowanie/przesuwanie dni i kilometrówkę 2026 (`1,15` / `0,89 zł/km`),
- poprawny eksport **`.ics`** z nazwą klienta z `Map` (regresja błędu z v1),
- przełączanie 3 motywów, 6 akcentów i 3 gęstości, walidację NIP, ochronę przed XSS,
- audyt statyczny: wszystkie ikony SVG (`icon('...')` / `#i-...`), bilans nawiasów CSS, zero `transition: all`, brak `localhost`.
