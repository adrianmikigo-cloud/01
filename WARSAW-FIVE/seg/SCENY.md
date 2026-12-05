# Sceny i akty — segregacja zdjęć

Indeks wygenerowany przez `tools/segreguj.mjs`. Struktura: `seg/<akt>/<dzielnica>/<kategoria>/`.

Kategorie: **sceny** (kadry z odcinka), **lokacje** (plany miejsc), **postaci** (portrety).

| Scena | Tytuł | Akt | Opis |
| --- | --- | --- | --- |
| tram-chase | The Night Tram | Akt I | A number 4 tram that should not be running at 1 a.m. leads them across the river. |
| workshop-discovery | The Ledger | Akt I | Kuba opens his grandfather's workbench drawer and finds seventy years of maps in one notebook. |
| rooftop-argument | Five Against the Skyline | Akt II | The first real fight, on a roof, with the whole city pretending not to listen. |
| courtyard-reveal | Under the Courtyard | Akt II | The tree comes up. What is beneath it has been waiting longer than any of them. |
| boulevard-night | The River Keeps It | Akt III | They give the map back to the water, and the water gives something back. |
| map-room | The Map Room | Akt II | Under the courtyard: every version of Warsaw anyone ever drew, pinned over each other. |
| rooftop-goodbye | The Rooftop, at Dawn | Akt III | The last frame of the season. Nobody says anything. Nobody has to. |
| scene-08 | The Archive | Akt III | Halina pulls a drawer that should not be unlocked and finds Kuba’s family address on a street that no longer exists. |
| scene-09 | The First Drawing | Akt III | Zosia draws a street that is not on the map, and it stays drawn. The moment the series turns. |
| scene-10 | Under the Stadium | Akt IV | Five at the parapet, looking down at an empty pitch, deciding whether to go out onto the roof. |
| scene-11 | The Empty Seats | Akt IV | Nina and Antek sit alone in a whole tier of empty red seats while the others are still arguing somewhere above. |
| scene-12 | The Second Map | Akt IV | On a concourse floor, the map draws a street that is not printed on it — and this time Zosia is not the one drawing. |

## Jak to działa

1. Oryginały leżą w `assets/img/**` i nigdy nie są modyfikowane.
2. `tools/gra-assets.mjs` robi z nich WebP w `chars/`, `loc/`, `scene/`, `gal/`.
3. `tools/segreguj.mjs` kopiuje je do `seg/<akt>/<dzielnica>/<kategoria>/` i buduje `seg/index.json`.
4. Gra i strona czytają wyłącznie `seg/index.json` — jedno źródło prawdy o segregacji.

Akt sceny wynika z pola `act` (albo numeru sceny): scena 01–03 → Akt I, 04–06 → Akt II, 07–09 → Akt III, 10–12 → Akt IV.
Lokalizacje i postacie są powtarzane w każdym akcie, bo mogą wystąpić w dowolnej scenie.
