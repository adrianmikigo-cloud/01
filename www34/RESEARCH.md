# Research domenowy i branżowy — HANDLOWIEC PRO v2.0 (`www34`)

Zestawienie zweryfikowanych faktów domenowych (stan na **grudzień 2026**), na podstawie których zaprojektowano profil **Sieć PLUS · Małe sklepy**, pozostałe 5 profili branżowych, funkcje SFA (*Sales Force Automation*) oraz moduł kilometrówki 2026.

> **Uwaga:** wszystkie przykładowe nazwy sklepów, NIP-y, adresy, nazwiska i obroty w trybie **DEMO** są **fikcyjne** i generowane dynamicznie względem bieżącej daty (`js/domains.js`). Natomiast mechanika ofertowa, nazewnictwo produktów prepaid, zasady rejestracji SIM, wzorce SFA i stawki kilometrówki odzwierciedlają realia rynkowe w Polsce w 2026 roku.

---

## 1. Sieć PLUS — sprzedaż prepaid w małych sklepach (rynek otwarty / open-market)

1. **Plus na Kartę — model `1 zł = 1 dzień i 10 GB` (od lipca 2026):**
   - Nielimitowane rozmowy, SMS-y i MMS-y w kraju oraz kumulacja niewykorzystanych GB przy zachowaniu ciągłości.
   - Przykładowe nominały / cykle: **starter 5 zł = 50 GB na 5 dni** (w tym 1,72 GB w roamingu UE), doładowanie **15 zł = 150 GB / 15 dni**, **30 zł = 300 GB / 30 dni**.
   - Źródła: [plus.pl/telefon-na-karte](https://www.plus.pl/telefon-na-karte), [komorkomat.pl/na-karte](https://komorkomat.pl/na-karte/).

2. **Plush na Kartę — pakiety „Milion Giga”:**
   - **LIGHT 30 zł / 30 dni** (1 mln GB przez 3 mies., potem 30 GB), **HOT 35 zł / 30 dni** (6 mies., potem 50 GB), **TOP 45 zł / 30 dni** (9 mies., potem 100 GB).
   - Aktywacja SMS-em pod numer `2601` (`KUPUJE LIGHT` / `HOT` / `TOP`), kumulacja GB.
   - Źródła: [Biuro Prasowe Plus / Plush](https://www.plus.pl/blog/biuro-prasowe/plush/milion-gb-w-plush-na-karte), [egospodarka.pl](https://www.egospodarka.pl/192905,Nowe-pakiety-w-Plush-Na-Karte,1,38,1.html).

3. **Warianty starterów 5 zł i wyłączanie sieci 3G (grudzień 2026):**
   - Warianty startera 5 zł: *1000 min. do Ukrainy*, *Konto ważne rok*, *Miesiąc za darmo*; pakiety GIGA Plus (CHILL 30 zł, MAX 35 zł, PRO 45 zł, ULTRA 50 zł) ważne do końca 2026 r.
   - **Rozpoczęcie wyłączania sieci 3G w Plusie od grudnia 2026 r.** — realny temat rozmów przedstawiciela z małymi sklepami (pakiety wymiany starych kart SIM na LTE/5G dla klientów końcowych).
   - Źródło: [extravoip.pl — poradnik Plus na Kartę (czerwiec 2026)](https://extravoip.pl/plus-na-karte-jak-wybrac-i-nie-przeplacic-poradnik).

4. **Doładowania elektroniczne i rejestracja kart SIM w punktach open-market:**
   - Standardowe nominały doładowań: 5, 10, 20, 30, 40, 50, 100, 200 zł ([plus.pl/na-karte](https://www.plus.pl/na-karte)).
   - Obowiązkowa rejestracja kart SIM prepaid w punktach sprzedaży (dokument tożsamości / paszport, min. wiek 13 lat) za pomocą aplikacji **Rejestrator** / terminali POS (ePay, eService, BlueMedia, PayTel) oraz program premiowy dla sprzedawców w sklepach.
   - Źródło: [Poradnik Handlowca — wywiad z departamentem sprzedaży prepaid sieci Plus](https://poradnikhandlowca.com.pl/artykuly/katarzyna-sowa-specjalista-ds-rejestracji-w-departamencie-sprzedazy-prepaid-sieci-plus/).

---

## 2. Standardy polskich systemów SFA / FFM (eLeader, Comarch SFA, EMIGO)

Na podstawie dokumentacji i analiz wdrożeniowych systemów **eLeader Mobile Visit** oraz **Sagra EMIGO** (2025–2026) wdrożono zamkniętą pętlę pracy w terenie (*data → priority → visit → audit/order/task → analytics*):

- **Scenariusze wizyt i rekomendacje „Kogo odwiedzić”** — scoring łączący segment A/B/C, liczbę dni bez kontaktu, wynik ostatniego audytu, wykryte braki OOS i otwarte szanse.
- **Checklista Perfect Store (wagi sumujące się do 100%)** — dostosowana osobno do każdej z 6 dziedzin (np. w Plusie: widoczność stojaka przy kasie, naklejka rejestracji SIM, test terminala doładowań, przeszkolenie kasjera z oferty `1 zł = 1 dzień i 10 GB` i migracji 3G→5G).
- **Kontrola listingu / OOS (*Out-of-Stock*) → sugerowane zamówienie** — oznaczenie braku lub niskiego stanu SKU podczas audytu pozwala jednym kliknięciem załadować sugerowane ilości do koszyka ofertowego.
- **Ewidencja bagażnika (POSM / próbki)** — automatyczne odejmowanie wydanych stojaków, naklejek, wobblerów, plakatów i próbek przy zapisie audytu, z progiem alarmowym niskiego stanu.
- **Dokumentacja zdjęciowa offline** — lokalna kompresja zdjęć ekspozycji do JPEG (`Canvas API`) bez wysyłania na zewnętrzne serwery.
- **Monitoring konkurencji** — rejestrowanie promocji, cen i nowych standów konkurencyjnych marek (dla Plusa: Orange, Play, T-Mobile, Lycamobile) z oceną poziomu zagrożenia.
- Źródła: [eleader.biz](https://www.eleader.biz/), [eLeader — efektywność wizyt](https://www.eleader.biz/pl/jak-zwiekszac-efektywnosc-wizyt-handlowych-z-ai/), [Sagra EMIGO — planowanie trasy i rekomendacje](https://sagra.pl/blog/jak-zwiekszyc-skutecznosc-wizyt-handlowych-z-emigo-od-planowania-trasy-do-rekomendacji-kolejnego-dzialania/).

---

## 3. Stawki kilometrówki w Polsce (2026)

Zastosowane w module **Mapa & kilometrówka 2026** (`MILEAGE_RATES_2026` w `js/utils.js`) ustawowe stawki maksymalne za 1 km przebiegu pojazdu prywatnego używanego do celów służbowych (bez zmian względem nowelizacji z 2023 r.; projekt zmian dla EV/hybryd według stanu na listopad 2026 r. nie trafił jeszcze pod głosowanie w Sejmie):

| Rodzaj pojazdu | Stawka 2026 |
| --- | --- |
| Samochód osobowy **≤ 900 cm³** | **0,89 zł / km** |
| Samochód osobowy **> 900 cm³** | **1,15 zł / km** |
| Motocykl | **0,69 zł / km** |
| Motorower | **0,42 zł / km** |

- Źródła: [rcponline.pl — delegacje służbowe i kilometrówka 2026](https://rcponline.pl/blog/delegacje-sluzbowe-2026-nowe-stawki-diet-i-kilometrowki/), [rankomat.pl — kilometrówka](https://rankomat.pl/samochod/kilometrowka).
