# LOKI STUDIO – ARANŻACJA WNĘTRZ

Kompletna, wielostronicowa, statyczna strona internetowa pracowni aranżacji wnętrz **LOKI STUDIO** w stylistyce europejskiego magazynu architektonicznego online (*Modern Luxury / Warm Minimalism / Editorial Design*).

- **Podgląd online (GitHub Pages):** `https://adrianmikigo-cloud.github.io/01/LokiStudio/01-WEBSITES/LOKI-STUDIO/`
- **Motto marki:** *„Piękno tkwi w szczegółach. Komfort zaczyna się od dobrego projektu.”*
- **Hasło przewodnie:** *„Projektujemy przestrzenie, które mają charakter.”*
- **Technologie:** czysty HTML5, CSS3 (self-hosted `.woff2` *Fraunces* + *Plus Jakarta Sans*), modularny JavaScript bez zewnętrznych zależności, rozdzielone pliki danych `data/*.json`.

---

## Struktura katalogu

```text
LOKI-STUDIO/
├── index.html                  # 01 HOME — pełnoekranowy slider hero (5 slajdów), skróty sekcji, Material Board, FAQ
├── pages/
│   ├── studio.html             # 02 O STUDIO — filozofia, 4 filary, kolaż detali, manifest
│   ├── oferta.html             # 03 OFERTA — 6 rozwijanych usług z galeriami + tabela porównawcza
│   ├── projekty.html           # 04 PORTFOLIO — asymetryczna siatka, 8 filtrów, wyszukiwarka, galeria detali
│   ├── inspiracje.html         # 06 INSPIRACJE — magazyn online, 7 kategorii, 7 pełnych artykułów w czytniku modalnym
│   ├── proces.html             # 07 PROCES (4 etapy) + 08 MATERIAŁY I MATERIAL BOARD + 09 FAQ
│   └── kontakt.html            # 10 KONTAKT — walidowany formularz, integracja z Material Board, edytowalne dane firmy
├── projects/
│   ├── projekt-01-natural-elegance.html
│   ├── projekt-02-walnut-sanctuary.html
│   ├── projekt-03-terracotta-warmth.html
│   ├── projekt-04-charcoal-harmony.html
│   ├── projekt-05-slate-ochre-gallery.html
│   ├── projekt-06-timber-attic-retreat.html
│   ├── projekt-07-travertine-kitchen.html
│   ├── projekt-08-serene-stone-spa.html
│   └── projekt-09-ivory-linen-suite.html
├── assets/
│   ├── images/
│   │   ├── hero/               # 5 slajdów 1920×1080 (progresywne JPG)
│   │   ├── portfolio/          # 18 scen wnętrz (10 kopii roboczych z Wnetrze/ + 8 wygenerowanych)
│   │   ├── services/           # 6 kadrów usług 1600×1066
│   │   ├── materials/          # 8 tekstur materiałów (drewno, kamień, marmur, beton, tkaniny, metale, ceramika, kolory)
│   │   ├── inspiration/        # 7 zdjęć okładkowych artykułów 1600×1000
│   │   └── details/            # 16 kadrów detali (pionowe 960×1280 i poziome 1200×900)
│   ├── icons/
│   │   └── favicon.svg         # Monogram L
│   └── fonts/                  # Samodzielnie hostowane fonty .woff2 (latin + latin-ext — pełne polskie znaki)
├── css/
│   ├── style.css               # System wizualny, palety, układy redakcyjne i komponenty
│   ├── animations.css          # Ken Burns, pasek postępu slajdu, scroll-reveal, prefers-reduced-motion
│   └── responsive.css          # Breakpointy: 1180px, 1024px, 768px, 520px
├── js/
│   ├── navigation.js           # Sticky header, menu rozwijane, mobilny drawer, przejścia stron, back-to-top
│   ├── slider.js               # 5-slajdowy hero slider (autoplay, pauza, strzałki, 01–05, swipe, klawiatura)
│   ├── gallery.js              # Fullscreen lightbox, filtrowanie i wyszukiwarka portfolio, akordeony oferty, czytnik artykułów
│   └── main.js                 # Loader JSON, scroll-reveal, parallax, interaktywny Material Board, FAQ, formularz
├── data/
│   ├── content.json            # Dane marki, edytowalne dane kontaktowe, slajdy hero, studio, proces, materiały, FAQ
│   ├── services.json           # 6 usług z opisami, listami zakresu i galeriami po 4 zdjęcia
│   ├── projects.json           # 8 kategorii, 9 projektów koncepcyjnych (po 8–9 zdjęć) i galeria 8 detali
│   └── articles.json           # 7 kategorii i 7 pełnych artykułów redakcyjnych z cytatami, wskazówkami i galeriami
└── README.md
```

---

## Paleta kolorów

| Rola | Nazwa | HEX |
|---|---|---|
| Główne tło | Ivory | `#F5F2EC` |
| Ciepły beż / pasy | Sand | `#D6C7B4` |
| Akcent / detale | Taupe | `#A99B8B` |
| Kontrastowy tekst / ciemne sekcje | Charcoal | `#292824` |
| Karty / czyste sekcje | Warm White | `#FFFFFF` |
| Elegancki akcent głęboki | Dark Brown | `#51473F` |

---

## Łatwa edycja treści i danych kontaktowych

Wszystkie główne teksty, opisy projektów, artykuły oraz dane firmy znajdują się w folderze **`data/`**:

1. **Dane kontaktowe (`data/content.json` → sekcja `"contact"`):**
   - Domyślnie nie wpisano żadnego fikcyjnego numeru telefonu ani adresu ulicy — są tam wyraźne pola zastępcze (`isPlaceholder: true`).
   - Po wpisaniu prawdziwego adresu w `"email"` oraz numeru w `"phone"` wszystkie stopki, menu mobilne i strona `pages/kontakt.html` zaktualizują się automatycznie, a formularz uaktywni przycisk bezpośredniego otwarcia szkicu w programie pocztowym (`mailto:`).
2. **Projekty (`data/projects.json`):**
   - Wszystkie 9 projektów oznaczono transparentnie jako **`"Koncepcja / Inspiracja"`**, bez wymyślonych nazw klientów ani lokalizacji.
   - Aby dodać nowy projekt, dopisz obiekt do `projects` w `data/projects.json` oraz skopiuj dowolny plik z `projects/projekt-*.html`.
3. **Artykuły (`data/articles.json`) i Usługi (`data/services.json`):**
   - Edycja tekstów w tych plikach natychmiast odświeża dynamicznie renderowane sekcje na `pages/inspiracje.html` i `pages/oferta.html`.

---

## Pochodzenie fotografii i ochrona oryginałów

- Oryginalne 10 plików PNG użytkownika w **`LokiStudio/07-GRAPHIC-DESIGN/Wnetrze/`** pozostało **całkowicie nienaruszonych**.
- Na potrzeby strony wykonano zoptymalizowane, progresywne kopie robocze JPEG w `assets/images/` (łącznie 60 plików, ok. 14,3 MB).
- Brakujące ujęcia (kuchnie, łazienki, sypialnie, jadalnia, taras, próbki drewna i kamienia) uzupełniono 10 spójnymi stylistycznie, fotorealistycznymi obrazami wygenerowanymi na potrzeby serwisu oraz kadrami makro detali.

---

## Uruchomienie lokalne

Ponieważ pliki `data/*.json` są wczytywane przez `fetch()`, stronę najlepiej otworzyć przez lekki serwer lokalny (np. Python lub Node):

```bash
cd LokiStudio/01-WEBSITES/LOKI-STUDIO
python3 -m http.server 8080
```

Następnie otwórz `http://localhost:8080` w przeglądarce. Wszystkie strony zawierają również pełną statyczną treść HTML (działają poprawnie i są indeksowalne także przed załadowaniem skryptów JS).
