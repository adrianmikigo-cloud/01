# 8 układów × 7 wariantów kolorystycznych

Wszystkie warianty są dostępne na żywo: przycisk **„Wygląd”** w lewym dolnym rogu (mobile: nad dolną krawędzią) albo Panel → Wygląd i SEO.

## Układy

| ID | Nazwa | Charakter |
|---|---|---|
| `impact` | 01 Impact | Dynamiczny hero z portretem, mocne CTA, klasyczny portal influencera |
| `editorial` | 02 Editorial | Magazynowa typografia Barlow, prostokątna okładka, więcej „oddechu” |
| `fight-night` | 03 Fight Night | Pełnoekranowa arena, wielka typografia, centralny komunikat |
| `neon-grid` | 04 Neon Grid | Futurystyczna siatka i neonowe karty, mocne poświaty |
| `magazine` | 05 Magazine | Asymetryczna siatka editorial z szerokim kadrem |
| `minimal` | 06 Minimal | Czysta forma, mniej ozdobników, czytelny content-first |
| `arena` | 07 Arena | Kolisty kadr z pulsującą ramą, klimat wielkiego wydarzenia |
| `creator-hub` | 08 Creator Hub | Social-first, ramka kreatora, zaokrąglone karty community |

## Motywy

| ID | Nazwa | Akcent |
|---|---|---|
| `black-red` | Black & Red | `#e10600` |
| `black-gold` | Black & Gold | `#d4af37` |
| `black-orange` | Black & Orange | `#ff6b00` |
| `dark-blue-white` | Dark Blue & White | `#e8f4ff` + `#38bdf8` |
| `black-neon-green` | Black & Neon Green | `#39ff14` |
| `purple-black` | Purple & Black | `#a855f7` |
| `graphite-silver` | Graphite & Silver | `#c7d0dc` |

## Technicznie

- Motyw: atrybut `data-theme` na `<html>` → zmienne CSS w `client/src/styles/variables.css`.
- Układ: atrybut `data-layout` → reguły w `client/src/styles/layouts.css`.
- Preferencja użytkownika: `localStorage.lb_appearance` (nadpisuje domyślne ustawienie redakcji).
- Domyślne ustawienie dla wszystkich: Panel → Wygląd i SEO → „Zapisz jako domyślny” (tabela `settings`).
- Zmiany nie wymagają przebudowy aplikacji.
