# www34 — HANDLOWIEC W TERENIE · Pulpit Przedstawiciela Handlowego B2B

Kompletny, responsywny pulpit pracy dla **przedstawiciela handlowego w terenie (B2B, trasa wizyt)** — zaprojektowany z myślą o pracy na telefonie między spotkaniami oraz na komputerze w biurze. Bez build-stepu, bez ciężkich frameworków i bez zewnętrznych bibliotek wykresów: czysty **HTML5 + CSS Variables + Vanilla JS (ES Modules)**.

## Uruchomienie

Aplikacja korzysta z modułów ES, więc wymaga dowolnego serwera HTTP (nie otwieraj przez `file://`):

```bash
cd /home/user/01
python3 -m http.server 8080
# http://localhost:8080/www34/
```

Na GitHub Pages działa bez zmian pod ścieżką `/01/www34/`.

## Moduły (8 widoków, routing hash)

| Widok | Hash | Co robi |
| --- | --- | --- |
| **Pulpit** | `#/pulpit` | Poranny brief, karta **następnej / bieżącej wizyty** ze wskazówką z notatek klienta i akcjami *Rozpocznij / Nawiguj / Zadzwoń*, 4 karty KPI, dzisiejsza trasa, realizacja celu + **prognoza z ważonym lejkiem**, pilne follow-upy i dziennik aktywności. |
| **Trasa i wizyty** | `#/trasa` | Pasek 7 dni + wybór daty, podsumowanie dnia (wizyty, czas u klientów, km, sprzedaż dnia), **check-in / check-out**, zmiana kolejności przystanków (`↑` / `↓`), odwoływanie i przywracanie wizyt, **nawigacja całą trasą w Google Maps** (z miastem startowym i punktami pośrednimi), **eksport `.ics`** z alarmem 30 min przed wizytą oraz wydruk planu dnia. |
| **Klienci B2B** | `#/klienci` | Wyszukiwarka (firma, miasto, NIP, osoba, branża), filtry segmentów **A/B/C**, statusów i miast, alert **„Wymaga kontaktu”** wg limitu segmentu (A: 14 dni, B: 21 dni, C: 35 dni) przy braku zaplanowanej wizyty, widok **Karty / Tabela**, eksport CSV. |
| **Karta klienta 360°** | szuflada | Dane kontaktowe, NIP, wskazówki handlowe, sprzedaż w miesiącu, otwarte oferty, zakładki **Historia / Oferty / Zamówienia**, szybkie notatki (notatka / telefon / e-mail z aktualizacją daty kontaktu) oraz skróty do planowania wizyty, zadania, oferty i zamówienia. |
| **Lejek i oferty** | `#/lejek` | Tablica **Kanban** (Nowy kontakt → Wizyta/Rozmowy → Oferta wysłana → Negocjacje → Wygrana) z **drag & drop** i strzałkami `←` / `→` na kartach (telefon + klawiatura), lista ofert ze zmianą etapu inline, rejestr przegranych z powodem, wykrywanie ofert po terminie, wygrana szansa proponuje od razu **zaksięgowanie zamówienia**. |
| **Zamówienia** | `#/zamowienia` | Przegląd miesięczny z nawigacją miesiącami, numeracja automatyczna `ZAM/RRRR/MM/NNN`, zmiana statusu inline (anulowane nie liczą się do celu), wyliczenie **prowizji** i średniego koszyka, wykres 6 miesięcy względem celu, eksport CSV. |
| **Zadania i follow-upy** | `#/zadania` | Pasek błyskawicznego dodawania follow-upu, pełny formularz z priorytetem i klientem, grupy **Po terminie / Na dziś / Nadchodzące / Wykonane**, odhaczanie z zachowaniem fokusu klawiatury, szybkie wybieranie numeru przy zadaniach typu *Telefon*. |
| **Raporty i cele** | `#/raporty` | Okresy: ten miesiąc, poprzedni miesiąc, ostatnie 3 mies., ten rok; wykresy SVG: słupkowy z linią celu, **lejek konwersji**, **donut wyników wizyt**, **kanały zamówień** i ranking **Top 5 klientów**, eksport CSV. |
| **Ustawienia** | `#/ustawienia` | Profil przedstawiciela, region i miasto startowe, **miesięczny cel netto** i **stawka prowizji %**, Studio Wyglądu (**jasny / ciemny × 4 akcenty**: Kobalt, Szmaragd, Miedź, Fiolet), kopia zapasowa **JSON** (eksport/import z walidacją), reset DEMO i start od pustej bazy. |

## Przepływ pracy w terenie (kluczowy scenariusz)

1. Na **Pulpicie** lub w **Trasie** klikasz **Rozpocznij wizytę** → zapisuje się godzina wejścia, tylko jedna wizyta jest „w toku”.
2. Po spotkaniu klikasz **Zakończ i dodaj raport** (jeden formularz < 30 s):
   - wynik: *Zamówienie / Oferta / Kolejny kontakt / Informacyjna / Brak zainteresowania*,
   - krótkie podsumowanie ustaleń,
   - opcjonalnie kwota zamówienia → od razu trafia do rejestru i celu miesiąca,
   - opcjonalnie wartość oferty → od razu ląduje w lejku na etapie *Oferta wysłana*,
   - następny krok i termin → automatycznie tworzy zadanie follow-up,
   - przejechane km.
3. Data ostatniego kontaktu klienta aktualizuje się automatycznie, a wpis trafia do historii klienta i dziennika aktywności.

## Skróty i wygoda

- **`Ctrl+K` / `Cmd+K` / `/`** — paleta wyszukiwania: klienci, oferty, zamówienia, otwarte zadania i akcje (strzałki `↑`/`↓`, `Enter`, `Esc`).
- **`N`** — szybkie dodanie (wizyta, zamówienie, zadanie, klient, oferta, notatka).
- **`Esc`** — zamyka modal, szufladę lub menu mobilne.
- **Mobile-native**: dolny pasek nawigacji z centralnym przyciskiem `+`, modale jako dolne szuflady z **gestem przeciągnij-w-dół aby zamknąć** (z *rubber-bandingiem*), cele dotyku ≥ 40–50 px, `100svh` i `env(safe-area-inset-bottom)`.

## Dane DEMO i prywatność

- Pierwsze uruchomienie generuje **fikcyjne dane DEMO względem bieżącej daty** (12 firm z Pomorza i Kujaw, trasy wczoraj/dziś/jutro, 6 miesięcy zamówień, 10 szans w lejku, follow-upy po terminie i na dziś) — pulpit nigdy nie wygląda na „przeterminowany”.
- Wszystkie zmiany zapisywane są wyłącznie w **`localStorage`** pod kluczem `www34.salesrep.v1` i synchronizują się między kartami przeglądarki (`storage` event). Żadne dane nie opuszczają urządzenia.
- W **Ustawieniach** możesz pobrać kopię `.json`, wczytać ją na innym urządzeniu, przywrócić DEMO albo **wyczyścić bazę i pracować na własnych klientach**.
- To aplikacja lokalna (bez backendu i uwierzytelniania) — nie jest systemem księgowym ani magazynowym.

## Architektura plików

```
www34/
├── index.html              # Szkielet, lokalny sprite 45 ikon SVG, sidebar, topbar, mobile nav
├── favicon.svg             # Znak aplikacji
├── manifest.webmanifest    # Manifest PWA (instalacja na ekranie telefonu)
├── package.json            # Skrypty testowe (jsdom tylko jako devDependency)
├── css/
│   ├── tokens.css          # Tokeny jasny/ciemny × 4 akcenty, kontrast WCAG ≥ 4.5:1
│   ├── base.css            # Reset, przyciski, plakietki, karty, formularze, tabele, a11y
│   └── app.css             # Szkielet, widoki, Kanban, oś wizyt, wykresy, modale, RWD, @media print
├── js/
│   ├── early.js            # Motyw i akcent przed pierwszym malowaniem (bez FOUC)
│   ├── utils.js            # Formatowanie pl-PL, daty lokalne (bez przesunięć UTC), CSV/ICS, focus trap
│   ├── seed.js             # Generator danych DEMO względem „dziś” oraz pustego stanu
│   ├── store.js            # Stan, localStorage, pub/sub, selektory KPI i wszystkie akcje CRUD
│   ├── charts.js           # Wykresy SVG: słupkowy z celem, donut, lejek
│   ├── modals.js           # Stos modali/szuflad, pułapka fokusu, swipe-to-dismiss, toasty, walidacja
│   ├── forms.js            # Formularze CRUD, raport z wizyty, szuflada klienta 360°, szybkie dodanie
│   ├── app.js              # Router hash, paleta Ctrl+K, skróty, zachowanie fokusu, liczniki nawigacji
│   └── views/              # dashboard, route, clients, pipeline, orders, tasks, reports, settings
└── tests/
    └── smoke.mjs           # Test integracyjny w jsdom (natywne importy ESM + interakcje DOM)
```

## Jakość i testy

- **Dostępność:** `lang="pl"`, skip-link, `role="dialog"` + `aria-modal`, pułapka fokusu i zwrot fokusu po zamknięciu, walidacja z `aria-invalid` i komunikatami `aria-live`, zachowanie fokusu przy rerenderze po akcji, `prefers-reduced-motion`, kontrast par tekst/tło i białego tekstu na gradientach **≥ 4.5:1**.
- **Bezpieczeństwo:** wszystkie dane wpisywane przez użytkownika są escapowane (`escapeHtml`) przed wstawieniem do DOM — test obejmuje próbę XSS w nazwie klienta.
- **Wydajność:** 0 zewnętrznych zależności runtime (tylko Google Fonts z fallbackiem systemowym), animacje wyłącznie na `transform`/`opacity`, brak `transition: all`.

Uruchomienie testów:

```bash
cd www34
npm install
npm test
```

Zakres testu `tests/smoke.mjs`: kontrole statyczne CSS i kompletności ikon SVG, start i KPI, nawigacja po 8 modułach, check-in + pełny raport z wizyty (zamówienie + oferta + follow-up), walidacja formularzy i NIP, ochrona XSS, notatki w szufladzie klienta, wygrana szansa → zamówienie, szybkie zadania i odhaczanie, zmiana statusu zamówienia, generowanie `.ics`/CSV, motyw i akcent z `aria-pressed`, import/eksport JSON, paleta `Ctrl+K` z wyborem `Enter`, przesuwanie wizyt o tej samej godzinie oraz puste stany po wyczyszczeniu bazy.
