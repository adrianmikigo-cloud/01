# BETBOARD — Bukmacherka, Analiza Sportowa i Zarządzanie Kapitałem

Platforma analityczna dla świadomych bettorów. Statystyki, tipsterzy, bankroll management i kalkulatory — wszystko w jednym miejscu.

## Architektura projektu

```
www30/
├── index.html              # Główna strona
├── 404.html                # Strona błędu
├── favicon.svg             # Favicon
├── manifest.webmanifest    # PWA manifest
├── robots.txt              # Dla robotsów
├── sitemap.xml             # Mapa strony
├── package.json            # Konfiguracja projektu
├── README.md               # Dokumentacja
├── .gitignore              # Ignorowane pliki
├── css/
│   ├── variables.css       # Design tokeny (kolory, typografia, spacing)
│   ├── base.css            # Reset, base styles, utility classes
│   ├── components.css      # Komponenty: header, karty, tablice, etc.
│   └── responsive.css      # Responsywność: mobile, tablet, desktop
├── js/
│   ├── early.js            # Wczesne JS — usuwa no-js klasę
│   ├── app.js              # Główna aplikacja — koordynator komponentów
│   ├── data/
│   │   ├── siteConfig.js   # Konfiguracja platformy
│   │   └── demoData.js     # Przykładowe dane DEMO
│   └── components/
│       ├── header.js       # Sticky header, mobile menu, nawigacja
│       ├── animations.js   # Scroll reveal, animowane liczniki
│       ├── tips.js         # Historia typów, filtrowanie, widok
│       ├── tipsters.js     # Rankingi, profile tipsterów
│       ├── events.js       # Wydazenia sportowe, filtrowanie
│       ├── charts.js       # Wykresy (Chart.js)
│       ├── bankroll.js     # Kalkulator stawek, historia bankrolla
│       ├── odds.js         # Porównywarka kursów
│       ├── calculators.js  # Kalkulatory (7 sztuk)
│       └── lsrm.js         # LSRM Shop, koszyk
└── assets/
    ├── images/             # Grafiki
    └── fonts/              # Fonty (jeśli lokalne)
```

## Funkcjonalności

### Sekcje strony

1. **Dashboard** — Przegląd całej platformy: zysk, ROI, yield, win rate, liczba typów, wykres bankrolla, ostatnie typy, najlepsi tipsterzy.

2. **Live Events** — Wydazenia sportowe z filtrowaniem po dyscyplinach, wyglądem live, kursami i wynikami.

3. **Typy** — Historia typów z widokiem kafelkowym i tabelarycznym, filtrowanie po sportach i wyszukiwaniem.

4. **Tipsterzy** — Rankingi i profile tipsterów z pełną statystyką: ROI, yield, win rate, zysk, liczba typów.

5. **Statystyki** — Profesjonalne wykresy: wzrost kapitału, wydajność sportów, porównanie tipsterów.

6. **Bankroll** — Zarządzanie kapitałem: podsumowanie bankrolla, kalkulator stawek, historia zmian.

7. **Kursy** — Porównywarka kursów z różnych bukmacherów (dane DEMO).

8. **Kalkulatory** — 7 praktycznych kalkulatorów:
   - Kalkulator stawki
   - Potencjalna wygrana
   - ROI
   - Yield
   - Kelly Criterion
   - Implied Probability
   - Konwersja kursów

9. **Raporty** — Raporty miesięczne i roczne, eksport CSV (symulowany).

10. **LSRM Shop** — Mały sklep z odzieżą sportową marki LSRM (Love Sport, Respect Money):
    - 4 produkty demonstracyjne
    - Koszyk w przeglądarce
    - Wybór rozmiaru

## Technologie

- **HTML5** — semantyczny HTML
- **CSS3** — custom properties, Grid, Flexbox, animacje
- **JavaScript (ES6+)** — Vanilla JS, bez frameworków
- **Chart.js** — wykresy (CDN)
- **Google Fonts** — Oswald (nagłówki), Inter (treść)

## Responsywność

- Mobile First
- Telefony: 320–430px
- Tablety: 640–900px
- Laptopy: 900–1200px
- Desktop: 1200–1500px
- Large Desktop: 1500px+

## Kolorystyka

- **Tło:** Czarne/grafitowe (#0a0a0f)
- **Zielony:** Pozytywne wyniki, zyski (#22c55e)
- **Czerwony:** Straty, ryzyko (#ef4444)
- **Niebieski:** Informacje (#3b82f6)
- **Żółty:** Ostrzeżenia (#f59e0b)

## Dane

⚠️ **UWAGA:** Wszystkie dane na tej stronie mają charakter **DEMO** (przykładowy). Nie są to rzeczywiste wyniki ani rekomendacje zakładów.

### Źródła danych

- **demoTips** — 30 przykładowych typów z różnych sportów
- **demoTipsters** — 5 profili tipsterów z pełną statystyką
- **demoEvents** — 14 wydarzeń sportowych
- **demoBankrollHistory** — Historia bankrolla (24 wpisy)
- **demoOddsComparison** — 3 porównania kursów
- **demoProducts** — 4 produkty LSRM

### Integracje API

- **Chart.js CDN** — wykresy (jsDelivr)
- **Google Fonts** — fonty (fonts.googleapis.com)

### Płatności

- Sklep LSRM jest **wyłącznie demonstracyjny** — brak realnych płatności.

## Zarządzanie

### GitHub Pages

Strona jest gotowa do wdrożenia na GitHub Pages.

### Wdrożenie

1. Upewnij się, że plik `.nojekyll` istnieje
2. Wrzuć na GitHub Pages
3. Sprawdź działanie na różnych urządzeniach

## Licencja

Własna licencja — wszystkie prawa zastrzeżone.

## Disclaimer

Hazard wiąże się z ryzykiem utraty kapitału. Ta strona ma charakter wyłącznie informacyjny i analityczny. Nie obiecujemy zysków. Nie tworzymy fikcyjnych statystyk przedstawianych jako rzeczywiste. Rozróżniamy dane rzeczywiste od demonstracyjnych.
