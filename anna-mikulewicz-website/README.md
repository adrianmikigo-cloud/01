# LAZZA — Website (8 Designs × 7 Farbwelten)

Komplette, responsive Website für **LAZZA**, das irakische Grill-/Kebab-Restaurant in
**Haakestraße 3A, 21075 Hamburg (Heimfeld)** — erstellt auf Basis echter, öffentlich
recherchierter Daten (siehe [`RESEARCH.md`](./RESEARCH.md) und [`SOURCES.md`](./SOURCES.md)).

**Live:** <https://adrianmikigo-cloud.github.io/01/anna-mikulewicz-website/>

---

## Was drin ist

| Feature | Umsetzung |
| --- | --- |
| **8 Layouts** | Premium Corporate · Modern Business · Image & Story · Creative Studio · Luxury · Modern Minimal · Bold & Dynamic · Local Business — jeweils eigene Sektionen-Reihenfolge, Hero-Variante, Typografie und Komponenten-Optik |
| **7 Farbwelten** | Black & Gold · White & Graphite · Navy & Silver · Forest Green · Modern Blue · Warm Beige · Dark Premium — komplett über CSS-Variablen |
| **56 Kombinationen** | jedes Layout × jede Farbwelt, jederzeit live umschaltbar |
| **Design Studio** | schwebender Button unten rechts: 8 Layout-Kacheln mit eigenen Mini-Wireframes, 7 Farb-Swatches, **Design auswählen**, **Full Preview** (neuer Tab), **Reset** |
| **Sektionen** | Hero · Vorteile · Über uns · Geschichte · Speisen · Galerie (Lightbox) · Bewertungen · FAQ · Kontakt + Formular · Karte/Anfahrt · Footer |
| **Funktionen** | mobiles Menü, Scroll-Reveal, Smooth-Scroll mit Header-Offset, Lightbox mit Tastatursteuerung, Formular-Validierung (Demo-Modus), Click-to-Call, Google-Maps-Embed, Öffnungsstatus („jetzt geöffnet“) |
| **SEO** | Meta/OG/Twitter-Tags, Canonical, `Restaurant`-JSON-LD mit Adresse, Telefon, Öffnungszeiten, Geo |
| **A11y** | Skip-Link, Fokus-Stile, ARIA für Menü/Studio/Lightbox/Formular, `prefers-reduced-motion` |
| **Performance** | keine externen Fonts, keine Frameworks, ~35 KB CSS + ~40 KB JS, Bilder mit `loading="lazy"` |

---

## Struktur

```
anna-mikulewicz-website/
├── index.html              ← Seiten-Shell, Meta-Tags, JSON-LD
├── assets/img/             ← 8 Illustrationsfotos (Platzhalter, austauschbar)
├── config/
│   ├── layouts.js          ← die 8 Layouts (Sektionen-Reihenfolge, Hero-Variante, …)
│   └── themes.js           ← die 7 Farbwelten (für die Swatches)
├── css/
│   ├── base.css            ← Reset, Tokens, Typografie, Utilities
│   ├── themes.css          ← 7 Paletten als CSS-Variablen
│   ├── components.css      ← Komponenten (Header, Hero, Karten, Studio, Lightbox …)
│   └── layouts.css         ← 8 Design-Sprachen (Typo, Radien, Rhythmus, Extras)
├── data/
│   ├── company.json        ← Stammdaten, Zeiten, Story, Bewertungen, Links
│   ├── menu.json           ← Speisen (nach Kategorien)
│   ├── reviews.json        ← echte Google-Zitate + Drittbewertungen
│   ├── faq.json            ← 8 Fragen
│   └── gallery.json        ← Galerie mit Alt-Texten
├── js/
│   ├── main.js             ← Bootstrapping, Rendern, Re-Render bei Layoutwechsel
│   ├── store.js            ← Layout-/Theme-Zustand, URL-Parameter, localStorage
│   ├── data.js             ← lädt die JSON-Dateien
│   ├── sections.js         ← alle Sektionen + 7 Hero-Varianten
│   ├── studio.js           ← Design-Studio-Panel
│   ├── gallery.js          ← Lightbox
│   ├── form.js             ← Validierung + Demo-Versand
│   ├── animations.js       ← Reveal, Nav, Smooth-Scroll
│   └── icons.js            ← Inline-SVG-Icons
├── RESEARCH.md             ← Research-Bericht (verifiziert vs. unverifiziert)
├── SOURCES.md              ← Quellenliste
└── README.md
```

Kein Build-Schritt, kein Framework, keine Installation — reines HTML/CSS/JS (ES-Module).

---

## Lokal starten

Wegen der JSON-Dateien braucht es einen kleinen Webserver (nicht `file://`):

```bash
cd anna-mikulewicz-website
python3 -m http.server 8080
# → http://localhost:8080
```

Alternativ: `npx serve .` oder in VS Code „Live Server“.

---

## Direktlinks zu bestimmten Designs

Jede Kombination ist per URL teilbar:

```
?layout=luxury&theme=black-gold
?layout=local-business&theme=modern-blue
?layout=creative-studio&theme=dark-premium
```

Layout-IDs: `premium-corporate`, `modern-business`, `image-story`, `creative-studio`,
`luxury`, `modern-minimal`, `bold-dynamic`, `local-business`

Theme-IDs: `black-gold`, `white-graphite`, `navy-silver`, `forest-green`, `modern-blue`,
`warm-beige`, `dark-premium`

Die Auswahl wird zusätzlich in `localStorage` gespeichert (`lazza.design.v1`).

---

## Inhalte ändern (ohne Code)

Alles Inhaltliche liegt in `data/*.json`:

- **Telefon, Adresse, Zeiten, Links** → `company.json`
- **Speisen und Beschreibungen** → `menu.json`
- **Bewertungen** → `reviews.json`
- **FAQ** → `faq.json`
- **Galerie** → `gallery.json`

Nach dem Speichern einfach neu laden – kein Build nötig.

---

## Fotos austauschen

1. Eigenes Foto in `assets/img/` legen – **gleicher Dateiname** wie das alte
   (z. B. `hero-kebab.jpg`), Format 16:9, ideal 1600 px breit, < 250 KB.
2. Fertig – Galerie, Speisenkarten und Hero greifen automatisch darauf zu.

Die aktuellen Bilder sind **eigene Illustrationsfotos** (keine fremden Stock-Bilder) und als
Platzhalter gedacht, bis echte Aufnahmen aus dem Laden vorliegen.

---

## Formular

Das Kontaktformular läuft im **klar gekennzeichneten Demo-Modus**: Es validiert alle Felder
(Pflichtfelder, E-Mail-Format, Mindestlängen, Einverständnis) und zeigt eine Erfolgsmeldung,
**versendet aber nichts und speichert nichts**.

Für echten Versand gibt es zwei einfache Wege:

1. **Formspree / Getform** – `action="https://formspree.io/f/DEIN-ID"` am `<form>` ergänzen,
   Demo-Badge entfernen, `js/form.js` überspringen (Submit nicht mehr abfangen).
2. **Eigener Endpoint** – in `js/form.js` im Submit-Handler `fetch('/api/contact', …)` einbauen.

Solange keine geschäftliche E-Mail-Adresse bestätigt ist, verweist die Seite bewusst auf Telefon.

---

## Qualitätskontrolle (durchgeführt)

- 8 Layouts × 7 Themes = **56 Kombinationen** automatisiert gerendert (jsdom) → keine Fehler,
  alle Sektionen vorhanden, ein `<h1>` pro Seite, keine toten Anker.
- Layoutwechsel über das Studio, Reset, Theme-Wechsel, Formular (Erfolg + Fehlerfall),
  Galerie-Lightbox automatisiert getestet → **0 Konsolenfehler**.
- Alle Bildpfade geprüft, Telefon-Link einheitlich `tel:+491774443587`, Karte als Google-Embed.
- Responsive Breakpoints: 1024 px (Tablet) und 760 px (Mobil), inkl. mobiler Navigation und
  Sticky-Anrufleiste im Layout „Local Business“.

---

## Rechtlicher Hinweis

Bewertungen sind Originalzitate aus Google Maps (sinngemäß übersetzt) mit Quellenangabe.
Preise sind, wenn nicht anders markiert, **nicht offiziell bestätigt**. Angaben zu Öffnungszeiten
weichen zwischen Google und TikTok ab – die Seite nutzt Google Maps und weist darauf hin.
Impressum/Datenschutz sind nicht Teil dieser Demo und müssen vor dem Livegang ergänzt werden.
