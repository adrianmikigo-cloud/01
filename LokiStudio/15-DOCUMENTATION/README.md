# Podręcznik LokiStudio

Centralna dokumentacja przestrzeni roboczej **LokiStudio** (wzorowanej na strukturze `NATAN STUDIO` z repozytorium `03N`).
Wszystkie 15 numerowanych obszarów produkcyjnych posiada własny plik `README.md`.

## Nawigacja

- [Dashboard LokiStudio (index.html)](../index.html)
- [Rejestr projektów](PROJECTS.md)
- [Media i bezpieczeństwo](MEDIA-AND-SECURITY.md)
- [Szablony startowe](../10-TEMPLATES/README.md)
- [Katalog główny LokiStudio](../README.md)

## Publikacja GitHub Pages i podgląd lokalny

Dashboard jest statyczną stroną HTML/CSS/JS bez zewnętrznych zależności i CDN-ów:
- `../index.html` — szkielet nawigacji, widoki hash i okno generatora szablonów,
- `../assets/css/studio.css` — ciemny system stylów RWD,
- `../assets/js/projects.js` — rejestr projektów, 15 kategorii (`01–15`) i 23 Agent Skills z repo `01`,
- `../assets/js/app.js` — routing `#dashboard`…`#docs`, wyszukiwarka, filtry i kopiowanie poleceń,
- `../assets/img/mark.svg` — wektorowa ikona `L`.

Docelowy adres GitHub Pages po scaleniu do gałęzi `main`: <https://adrianmikigo-cloud.github.io/01/LokiStudio/>.

Podgląd lokalny z katalogu głównego repozytorium `01`:

```sh
python3 -m http.server 8080 --bind 0.0.0.0
```

## Przepływ produkcji

Brief → kopia szablonu → praca w `source/` → przegląd → eksport → wpis w rejestrze → publikacja.

Do rejestru wpisuj wyłącznie rzeczywiste projekty. Status **Completed** wymaga faktycznego dostarczenia materiałów.
