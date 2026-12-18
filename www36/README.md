# www36 — REKSIO FIGHT TEAM · najnowsza wersja (2026-12-18)

Nowy, nowoczesny projekt strony zbudowany na zweryfikowanej treści z `www33/js/data/club-data.js`.
Dwie osobne wersje: **komputerowa** (animacje GSAP) i **telefoniczna** (lekkie animacje CSS/JS).

## Pliki

| Plik | Opis |
|---|---|
| `index.html` | **Wersja komputerowa** — animacje GSAP + ScrollTrigger |
| `tel.html` | **Wersja telefoniczna** — menu burger, animacje CSS + IntersectionObserver (bez GSAP) |
| `css/desktop.css` | Styl desktop (ciemny motyw, wersaliki, prostokątne przyciski) |
| `css/mobile.css` | Styl mobilny (dotykowy, jedna kolumna) |
| `js/data.js` | Źródło treści (skopiowane z www33 — zero wymyślonych faktów) |
| `js/render.js` | Wspólny renderer sekcji + filtry grafiku + lightbox + formularz |
| `js/desktop.js` | Animacje GSAP: hero timeline, slider, parallax, reveal, liczniki, clip-path galerii, aktywne menu |
| `js/mobile.js` | Lekkie animacje: IO reveal, slider CSS, burger, liczniki (z fallback bez IO) |
| `vendor/gsap.min.js`, `vendor/ScrollTrigger.min.js` | GSAP 3.12.5 z npm (lokalnie, bez CDN) |
| `assets/` | 15 autentycznych zdjęć klubu (jpg + webp) + favicon + logo PZKb |

## Wymagania projektowe (spełnione)

- ✅ **Menu zawsze na wierzchu** — `position: fixed; z-index: 9999`
- ✅ **Zawsze przezroczyste** — `background: transparent` na stałe (bez podmiany tła przy scrollu)
- ✅ **Logo zawsze na przezroczystym** — logo klubu bez tła, bezpośrednio na pasku
- ✅ **Drukowane litery** — wersaliki + tracking we wszystkich nagłówkach, przyciskach, menu
- ✅ **Przyciski prostokątne** — `border-radius: 0` wszędzie
- ✅ **2 wersje: tel + komputer** — `tel.html` / `index.html`, przełącznik w headerze i stopce
- ✅ **Desktop: animacje GSAP** — timeline hero, parallax, ScrollTrigger reveals, liczniki, clip-path galerii, nieskończony ticker

## Uruchomienie

```bash
python3 -m http.server 8000    # w katalogu nadrzędnym repo
# desktop: http://localhost:8000/www36/index.html
# tel:     http://localhost:8000/www36/tel.html
```

## Testy

- `node --check` — składnia wszystkich plików JS ✓
- Test jsdom (obie strony): 4 slajdy, 17 sesji grafiku, 8 zdjęć galerii, 7 walk GROMDA, formularz — **0 błędów runtime** ✓

## Uwagi

- Treść kanoniczna: bez zmian wobec `www33` (raport `www33/RAPORT-AUDYT.md` obowiązuje — pozycje niepotwierdzone nie są publikowane bez weryfikacji).
- Formularz zapisów jest front-endowy (bez backendu) — po weryfikacji podłączyć backend lub usługę typu Formspree.
- Mapy: OpenStreetMap embed (2 sale) — wymagają internetu w przeglądarce.
