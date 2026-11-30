# www18 — KociewieTeraz.pl: Regionalny Portal Wydarzeń (Starogard Gdański · Powiat Starogardzki · Kociewie)

Kompletny, przebudowany od podstaw portal wydarzeń oparty na założeniach `www14`, poświęcony **wyłącznie wydarzeniom ze Starogardu Gdańskiego, Powiatu Starogardzkiego oraz Kociewia**.

## Najważniejsze elementy

- **100% zasięg regionalny (0 ogólnopolskich wypełniaczy DEMO)** — **43 zweryfikowane wydarzenia** (40 trwających i nadchodzących na przełomie `2026/2027` + 3 flagowe wydarzenia cykliczne regionu) w **14 miejscowościach i gminach Kociewia**: *Starogard Gdański*, *Grodzisko Owidz*, *Skarszewy*, *Zblewo / Borzechowo / Wirty*, *Pelplin / Bielawki*, *Kaliska*, *Lubichowo / Osowo Leśne*, *Bobowo / Smoląg*, *Osiek*, *Czarna Woda*, *Stara Kiszewa*, *Tczew*, *Gniew* oraz *Świecie*.
- **Prawdziwe pobrane plakaty, zdjęcia obiektów, multimedia i opisy** — **41 zoptymalizowanych fotografii i plakatów (`assets/scraped/*.jpg`)** połączonych z oficjalnymi adresami URL plakatów i multimediów z lokalnych portali:
  - [`sck.starogard.pl`](https://sck.starogard.pl/wydarzenia/) (Starogardzkie Centrum Kultury)
  - [`kociewie24.eu`](https://kociewie24.eu/kalendarz-wydarzen/) (Regionalny Portal i Kalendarz Kociewia)
  - [`owidz.pl`](https://owidz.pl/) (Grodzisko Owidz)
  - [`starogard.pl`](https://starogard.pl/) (Urząd Miasta Starogard Gdański)
  - [`osir.com.pl`](https://osir.com.pl/) (OSiR Starogard Gdański)
  - [`kociewskiediably.pl`](https://kociewskiediably.pl/) (SKS Kociewskie Diabły)
  - [`kck-pelplin.pl`](https://kck-pelplin.pl/) & [`czarna-woda.pl`](https://czarna-woda.pl/)
- **Slider Najbliższych Wydarzeń na stronie głównej (`js/slider.js`)** — interaktywna scena Hero prezentująca chronologicznie 16 najbliższych wydarzeń (z odliczaniem `TRWA DZIŚ`, `DZISIAJ`, `ZA X DNI`, dwuwarstwową ekspozycją nieprzyciętego plakatu, paskiem postępu, obsługą gestów dotykowych, klawiatury `←`/`→` oraz dolną taśmą filmstrip).
- **Nowa szata graficzna i typografia (self-hosted `.woff2`)** — redakcyjny styl *Warm Kociewie Editorial* (`Fraunces` + `Plus Jakarta Sans` + `JetBrains Mono` z pełnymi polskimi znakami `latin-ext`), tryb jasny i nocny (`[data-theme="dark"]`), kafelki / lista / kalendarz miesięczny, interaktywna mapa wektorowa Kociewia z inspektorem gmin, szuflada zapisanych wydarzeń (`localStorage`), eksport `.ics` i Kalendarza Google, pełnoekranowy Lightbox plakatów oraz osobna karta wydarzenia [`event.html`](event.html).
