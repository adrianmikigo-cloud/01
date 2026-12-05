# Plan nowej gry — Lofty Praga · Śródmieście

Status: **przygotowanie** (brief + layout + dane zdjęć; gra jeszcze nie napisana).
Poprzednia gra (`LLGames/`, Słoneczne Wzgórze) działa bez zmian: <https://adrianmikigo-cloud.github.io/01/LLGames/>.

---

## 1. Co już przygotowane

| Element | Gdzie | Stan |
|---|---|---|
| Postacie **Zosia** i **Kuba** (4 emocje każda) | `chr/zosia-*.svg`, `chr/kuba-*.svg` | gotowe grafiki |
| Dwa wnętrza-lokalizacje: **Loft Praga** (cegła, fabryczne okno, loft) i **Loft Śródmieście** (ściana okien, jasny minimalizm) | `rms/loft-praga.svg`, `rms/loft-srodmiescie.svg` | gotowe grafiki |
| Zdjęcia przypisane do lokali i pomieszczeń | `foto/mapowanie.json` (25 zdjęć) | gotowe, `--check` przechodzi |
| Cenniki pomieszczeń do uzupełnienia | `foto/praga/cennik.json`, `foto/srodmiescie/cennik.json` | ceny = 0 (czekają na Twoje kwoty) |
| Layout i biblioteka | LOKI STUDIO (`LokiStudio/01-WEBSITES/LOKI-STUDIO/`) — hero slider, grid portfolio, filtry, lightbox, material board, `data/*.json` | wzorzec do skopiowania |
| Skille growе do pracy | `.agents/skills/` + wpisy w `skills-lock.json` | 10 skilli z `gamedev-skills/awesome-gamedev-agent-skills` |

## 2. Pomysł (do zatwierdzenia)

Gra przeglądarkowa o **urządzaniu dwóch warszawskich mieszkań**: loftu na Pradze i mieszkania w Śródmieściu.
Zosia i Kuba dostają zlecenie, wybierają lokal, urządzają pokoje i pilnują budżetu — bez przegrywania,
z licznikiem „co już pasuje”, tak jak Toca Boca, ale z realnymi wnętrzami ze zdjęć.

**Pętla gry (60–90 s):**
1. Wybierz lokal → wybierz postać (Zosia / Kuba).
2. Wejdź do pomieszczenia (salon, kuchnia, sypialnia, łazienka, przedpokój).
3. Wybierz zdjęcie/kafel z biblioteki → upuść w pokój.
4. Gra pokazuje koszt (z `cennik.json`), dopasowanie stylu i reakcję postaci (game-feel: dźwięk + podskok + iskry).
5. Zapisz projekt (autozapis), wróć do drugiego lokalu.

**Ekrany:** start → wybór lokalu → wybór postaci → mapa mieszkań → widok pokoju → podsumowanie projektu.

## 3. Technologia

Czysty HTML/CSS/JS + SVG (bez build-stepu, jak LLGames), aby publikacja na GitHub Pages była natychmiastowa:
- `index.html`, `css/main.css`, `js/main.js` + `js/chr.js`, `js/rms.js`, `js/foto.js`, `js/cennik.js`;
- dane w `data/*.json` (wzór: LOKI STUDIO `data/projects.json`);
- zdjęcia przez `foto/mapowanie.json` (jedno źródło prawdy), kopiowane dopiero po Twojej akceptacji (`--copy`).

## 4. Etapy

| Etap | Efekt | Kryterium gotowości |
|---|---|---|
| 0. Brief | ten plik + decyzje o cenach | znasz typ gry, budżet i nazwy pomieszczeń |
| 1. Szkielet | katalog gry, routing ekranów, wybór lokalu i postaci | da się przejść start → lokal → pokój → powrót |
| 2. Pokój | Zosia/Kuba chodzą (przeciąganie, podłoga, strzałki) | sterowanie jak w LLGames, zapis pozycji |
| 3. Foto | kafle zdjęć z `mapowanie.json` + filtry po pomieszczeniu | zdjęcie trafia do właściwego pokoju i cennika |
| 4. Ceny | `cennik.json` z realnymi kwotami, suma projektu | suma liczona poprawnie, widoczna na podsumowaniu |
| 5. Game feel | dźwięki, iskry, podskok, „co już pasuje” | każda akcja ma 3–5 reakcji w ~100 ms |
| 6. Publikacja | GitHub Pages + wpis w README i portfolio | gra dostępna pod `/LLGames/<nazwa>/` |

## 5. Czego brakuje od Ciebie (3 rzeczy)

1. **Ceny pomieszczeń** dla Pragi i Śródmieścia (`foto/*/cennik.json` — pola `cena`).
2. **Zgoda na kopiowanie zdjęć** z biblioteki LOKI STUDIO do nowej gry (`--copy`); dziś zdjęcia są tylko wskazywane ścieżką.
3. **Nazwa gry i typ rozgrywki** — czy zostajemy przy sandboxie (urządzanie bez celu), czy dodajemy wyzwanie
   (np. „urządź mieszkanie w budżecie 30 000 zł, zdobądź 3 gwiazdki”).

## 6. Skille, z których będziemy korzystać

| Skill | Do czego |
|---|---|
| `game-feel` | dźwięk + iskry + podskok przy każdej akcji (5–8 reakcji w ~100 ms) |
| `game-ui-ux` | HUD, safe-area, fokus klawiatury, czytelne kafle |
| `input-systems` | wspólna warstwa akcji: `wybierz`, `przenieś`, `użyj` (klawiatura + dotyk + gamepad) |
| `level-design` | układ pokoi i ścieżka gracza (blockout przed grafiką) |
| `save-systems` | zapis projektu (localStorage → opcjonalnie IndexedDB) |
| `create-game-assets` | budżety zdjęć, konwersja do webp/avif, nazewnictwo |
| `platformer`, `puzzle` | gdyby etap 2 lub 3 wymagał innego typu rozgrywki |
| `prototype-fast`, `game-jam` | szybki prototyp i zamknięcie zakresu |

Skille są w repo (`.agents/skills/`, linki w `.claude/skills/`) i wpisane w `skills-lock.json`
z commitem `523eb36` i sumami SHA-256 plików — instalacja jest odtwarzalna i weryfikowalna.

## 7. Ryzyka

- **Zdjęcia 25 vs. 5 pomieszczeń:** kuchnia w Śródmieściu ma tylko 1 zdjęcie — przed etapem 3 trzeba dorzucić kadry
  albo dopuścić wielokrotne użycie tego samego zdjęcia w różnych konfiguracjach.
- **Biblioteka współdzielona:** przenoszenie plików z `LokiStudio/…` może zepsuć działającą stronę LOKI STUDIO,
  dlatego najpierw mapa, kopiowanie dopiero po akceptacji.
- **Wielkość repo:** 896 MB; nowe zdjęcia dodajemy zoptymalizowane (webp ~150–250 kB), bez duplikatów.
