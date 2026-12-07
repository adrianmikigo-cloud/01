# Planer trasy Google Maps

Samodzielnie skanuje cały projekt, wyciąga adresy, normalizuje je, deduplikuje,
ocenia kompletność, układa najkrótszą kolejność przejazdu i generuje linki
Google Maps (z automatycznym podziałem na sekcje po 9 waypointów).

## Uruchomienie

```bash
node tools/route-planner/cli.mjs                 # cały projekt, zapis do out/
node tools/route-planner/cli.mjs --no-files      # tylko wydruk w konsoli
node tools/route-planner/cli.mjs --region Kociewie --speed 45
node tools/route-planner/cli.mjs --start "53.9672,18.5258" --label "Baza: Starogard"
node tools/route-planner/cli.mjs --demo          # dołącz dane demonstracyjne
node tools/route-planner/test.mjs                # testy (33 asercje)
```

### Parametry

| Parametr | Znaczenie |
| --- | --- |
| `--project www23` | tylko wybrany katalog projektu |
| `--region Kociewie` | tylko jeden region (Kociewie / Trójmiasto / Świecie) |
| `--start "lat,lng"` | ręczna baza startowa (bez tego wybierana automatycznie) |
| `--label "Baza"` | nazwa bazy w raporcie |
| `--speed 50` | prędkość do szacowania czasu jazdy |
| `--radius 40` | promień klastrowania (km) |
| `--demo` | uwzględnij rekordy DEMO (domyślnie odrzucane) |
| `--json`, `--md`, `--csv` | ścieżki plików wynikowych |

## Co powstaje

- `out/route.md` — raport: A) trasa, B) podsumowanie + plan dni, C) tabela adresów, D) nawigacja + lista do weryfikacji
- `out/route.json` — pełne dane (przystanki, sekcje, linki, źródła)
- `out/route.csv` — tabela do arkusza (średnik, BOM)

## Zasady

- **Nie wymyślamy danych** — współrzędne pochodzą wyłącznie z plików projektu; brak GPS = punkt poza trasą i wpis na liście do weryfikacji.
- Adresy niepełne (bez numeru, tylko miejscowość, kilka ulic w jednym polu) nie są pomijane — trafiają na trasę z ostrzeżeniem.
- Kilometraż to szacunek drogowy (linia prosta × 1,26 — funkcja `roadKm` z `www34/js/utils.js`), czas = km / prędkość.
- Kolejność liczy silnik `www34/js/route-plan.js` (najbliższy sąsiad + 2-opt), nie jest przepisywana z listy źródłowej.
- Limit Google Maps: 9 waypointów + start i koniec = 11 punktów; dłuższe trasy dzielone są na ciągłe sekcje.
