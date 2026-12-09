# Klasse 4 · Lernstudio — Deutsch & Mathe (DE ↔ PL)

Interaktywna aplikacja i gra webowa do nauki **języka niemieckiego i matematyki dla 4. klasy Grundschule**, stworzona z myślą o polskojęzycznych uczniach i rodzicach w Niemczech. Zakres materiału jest dopasowany do 4 zeszytów tematycznych serii **Flex und Flora 4 Deutsch** oraz programu **Flex und Flo 4 Mathematik**, na 3 poziomach trudności (*Niveaustufen I–III*).

> **Nota prawna:** wszystkie zadania, zdania, rysunki SVG, teksty do czytania, ilustracje (*Fiete & Lotta*) i przykłady w aplikacji są w 100% autorskie. Projekt jest niezależnym narzędziem pomocniczym i nie zawiera skanów ani treści chronionych prawem autorskim wydawnictwa Westermann / Diesterweg.

## Zawartość

| Moduł | Opis |
| --- | --- |
| **Heft 1: Sprache untersuchen 4** | 6 działów (36 zadań): *Wortarten & Pronomen*, *Zeitformen*, *Satzglieder & Umstellprobe* (klocki do przestawiania!), *Wortfelder & Komposita*, *Satzarten & wörtliche Rede*, *Komma & Bindewörter*. |
| **Heft 2: Richtig schreiben 4** | 6 działów (36 zadań): *ck/tz & podwójne spółgłoski*, *ie & nieme h*, *ä/äu ableiten & b/p, d/t, g/k*, *Großschreibung & -ung/-heit/-keit/-nis/-schaft/-tum*, *ß/ss, v/f, Th, Chs*, *ABC & dzielenie sylab* + **18 dyktand TTS (Hör-Diktat)**. |
| **Heft 3: Lesen 4** | 5 autorskich tekstów z numeracją wierszy (*Zeilenzähler*), klikalnym słowniczkiem DE→PL i lektorem TTS: *Sachtext (Elbe)*, *Fabel*, *Leserätsel*, *Tabelle/Fahrplan*, *Klassenchat & Redewendungen*. |
| **Heft 4: Texte schreiben 4** | Warsztat **Haiku (5–7–5)** z licznikiem sylab na żywo, *Fantasiegeschichte* z kołem sprawdzającym (*Überarbeitungskreis*), układanka kolejności *Anleitung*, *Bericht (6 W-Fragen)* i *E-Mail*. |
| **Mathematik 4 (Flex & Flo)** | **7 działów (43 zadania z rysunkami SVG)**: *Zahlenraum bis 1 000 000*, *Addieren & Subtrahieren*, *Multiplizieren & Dividieren (Punkt vor Strich)*, *Geometrie & Körper*, *Sachrechnen & Größen*, *Brüche, Daten & Knobeln* + **Mathearbeit (Prüfung)** — 7 tematów z listu do rodziców (Elternbrief) jako powtórka do testu + **3 interaktywne trenery**: *Kopfrechnen-Blitz* (nieskończony generator + klawiatura dotykowa + combo), *Stellenwerttafel* (`M–E` z lektorem DE i trybem wyzwania) oraz *Einheiten-Rechner*. |
| **Mini gry** | **5 gier edukacyjnych**: Memory DE↔PL, Szybka główka, **Misja do miliona** (losowe zadania z 7 tematów sprawdzianu), **Rajd po osi liczbowej** (interaktywne ustawianie liczb do 1 000 000) i **Lisek biletowy** (oblicz koszt tam i z powrotem, a potem wybierz pełne zdanie odpowiedzi po niemiecku). Gry zapisują punkty i działają bez limitu czasu poza Szybką główką. |
| **Fiszki, Wörterliste & Fächer** | **82** dwujęzyczne fiszki 3D DE↔PL (w tym **polecenia z podręcznika** i **16 pojęć matematycznych DE↔PL**) + wyszukiwalna *Wörterliste* + cyfrowy *Rechtschreib-Fächer*. |
| **Diagnose & „Das kann ich jetzt!“** | Test *Stoppschild* (zakresy: Deutsch + Mathe, Deutsch, Mathematik 4, Sprache, Schreiben) z rekomendacjami działów do powtórki, lista samooceny (16 punktów), 11 odznak, dyplom do wydruku (`@media print`) oraz kopia zapasowa JSON. |

## Udogodnienia
- **Interfejs w 3 językach: PL / DE / EN** (przełącznik `PL|DE|EN` w nagłówku) — menu, przyciski, komunikaty, portfolio, manifest PWA i `<title>` tłumaczą się natychmiast; wybór zapamiętywany w `localStorage`. Treści dydaktyczne zadań (`promptDe/promptPl`, reguły, teksty) pozostają dwujęzyczne DE↔PL.
- Przełącznik trybu **DE + PL** / **Nur DE** (z dyskretnym przyciskiem `PL?` przy każdym zadaniu).
- Wbudowana klawiatura znaków **ä ö ü ß Ä Ö Ü** pod każdym polem tekstowym (wygodna na polskiej klawiaturze).
- Czytanie na głos po niemiecku (`Web Speech API`, `de-DE`) w tempie normalnym i wolnym (*Langsam*).
- Tryb **Aa+** (większa czcionka i szersze odstępy wspierające czytanie).
- Zapisywanie postępów lokalnie w `localStorage` (zero backendu, działa w pełni statycznie na GitHub Pages).

## Faza 1: PWA, CI i dostępność

- **PWA:** trzy manifesty (`manifest.pl/de/en.webmanifest`, przełączane zgodnie z językiem interfejsu), ikony PNG 192/512 + *maskable* (generowane skryptem `tools/make-icons.py`) oraz `sw.js` (precache powłoki aplikacji; nawigacje **network-first** z fallbackiem offline; skrypty/style **network-first** z cache-offline; obrazy i manifesty cache-first).
- **CI:** workflow `.github/workflows/flex-und-flora-test.yml` uruchamia przy push/PR pięć bramek: integralność danych, przebieg gry Fahrkarten-Fuchs, słownik i18n, PWA i audyt dostępności.
- **Dostępność (WCAG 2.1 AA):** skip-link, landmarki, `aria-current` w nawigacji, `aria-pressed` na przełącznikach, etykiety `aria-label` dla kontrolek ikonowych, widoczny focus (`:focus-visible`), `prefers-reduced-motion`, kontrast tekstu ≥ 4.5:1 i elementów UI ≥ 3:1 (tokeny w `css/tokens.css`).

## Uruchomienie i testy

```bash
# test integralności danych i algorytmów (Node 22+)
node tests/data-check.mjs

# przebieg gry Fahrkarten-Fuchs: odpowiedzi, punkty, feedback i podsumowanie
node tests/travel-game-check.mjs

# słownik interfejsu: kompletność PL/DE/EN + brak brakujących kluczy
node tests/i18n-check.mjs

# PWA: manifesty, lista precache service workera, podpięcie w HTML
node tests/pwa-check.mjs

# audyt dostępności: landmarki, focus, motion, kontrast, alt w <img>
node tests/a11y-check.mjs

# lokalny podgląd statyczny
python3 -m http.server 8080 --bind 0.0.0.0

# (opcjonalnie) regeneracja ikon PWA z geometrii favicon.svg
pip install pillow && python3 tools/make-icons.py
```
