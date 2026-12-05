# Foto — sortowanie zdjęć lokali (Praga / Śródmieście)

Ten katalog przygotowuje **zdjęcia do sortowania po pomieszczeniach i cenach** dla nowej gry i strony
„Lofty Praga · Śródmieście”. Na razie trzymamy tu **mapę i plan**, nie przenosimy plików: biblioteka zdjęć
LOKI STUDIO jest już używana przez działającą stronę, więc przenoszenie plików wprost mogłoby ją zepsuć.

## Zasada: jedno zdjęcie = jedno pomieszczenie + jedna cena

Katalog docelowy:

```
foto/
├── mix/                 # zdjęcia nieprzypisane (na start skopiowane/wskazane tutaj)
├── praga/
│   ├── salon/  kuchnia/  sypialnia/  lazienka/  przedpokoj/
│   └── cennik.json
├── srodmiescie/
│   ├── salon/  kuchnia/  sypialnia/  lazienka/  przedpokoj/
│   └── cennik.json
└── mapowanie.json       # stan: plik → lokalizacja / pomieszczenie / cena
```

`cennik.json` (przykład):

```json
{
  "lokalizacja": "praga",
  "waluta": "PLN",
  "pomieszczenia": [
    { "id": "salon", "nazwa": "Salon", "cena": 0, "zdjec": 0 },
    { "id": "kuchnia", "nazwa": "Kuchnia", "cena": 0, "zdjec": 0 }
  ]
}
```

## Biblioteka źródłowa (co mamy w repo)

| Zasób | Ścieżka | Ile | Uwaga |
|---|---|---|---|
| Portfolio wnętrz LOKI STUDIO | `LokiStudio/01-WEBSITES/LOKI-STUDIO/assets/images/portfolio/` | 18 zdjęć | **najlepsze do przypisania po pomieszczeniach** — nazwy już mówią, co jest w środku |
| Hero | `…/assets/images/hero/` | 5 zdjęć | kadry 1920×1080, do nagłówków |
| Usługi | `…/assets/images/services/` | 6 zdjęć | 1600×1066 |
| Detale | `…/assets/images/details/` | 16 zdjęć | pionowe/poziome, do „detali” i kart |
| Materiały | `…/assets/images/materials/` | 8 tekstur | do próbników, nie do pomieszczeń |
| Inspiracje | `…/assets/images/inspiration/` | 7 zdjęć | okładki artykułów |
| Surowa biblioteka wnętrz | `LokiStudio/07-GRAPHIC-DESIGN/Wnetrze/` | 10 plików | źródło, część skopiowana do portfolio |

## Gotowe przypisania (18 zdjęć portfolio → pomieszczenie)

| Plik | Pomieszczenie | Sugerowana lokalizacja |
|---|---|---|
| `living-ivory-oak.jpg` | salon + kuchnia (open space) | Praga (loft, cegła) |
| `living-charcoal-stone.jpg` | salon | Praga |
| `living-walnut-olive.jpg` | salon | Śródmieście |
| `living-warm-sand.jpg` | salon | Śródmieście |
| `living-terracotta-pebble.jpg` | salon | Praga |
| `living-slate-ochre.jpg` | salon | Śródmieście |
| `living-petal-gallery.jpg` | salon | Śródmieście |
| `kitchen-walnut.jpg` | kuchnia | Śródmieście |
| `kitchen-travertine.jpg` | kuchnia | Praga |
| `apartment-dining.jpg` | kuchnia / jadalnia | Praga |
| `bedroom-ivory.jpg` | sypialnia | Śródmieście |
| `bedroom-suite.jpg` | sypialnia | Praga |
| `bathroom-spa.jpg` | łazienka | Praga |
| `bathroom-vanity.jpg` | łazienka | Śródmieście |
| `attic-lounge.jpg` | salon (poddasze) | Praga |
| `attic-study-builtin.jpg` | gabinet / sypialnia | Praga |
| `attic-study-minimal.jpg` | gabinet | Śródmieście |
| `house-terrace.jpg` | taras / przedpokój | Praga |

## Jak to uruchomić (skrypt + podgląd)

```bash
node tools/foto.mjs --scan      # pokazuje, co jest w bibliotece i czego brakuje
node tools/foto.mjs --init      # tworzy katalogi foto/ i puste cenniki
node tools/foto.mjs --map       # zapisuje powyższe przypisania do foto/mapowanie.json
node tools/foto.mjs --check     # waliduje: każde zdjęcie ma pomieszczenie i cenę
```

Zdjęcia wchodzą do gry przez `foto/mapowanie.json` — jeden plik prawdy dla strony i gry.

## Uwaga o prywatności i prawach

- Zdjęcia lokali **bez ludzi** i bez danych osobowych; jeśli pojawi się osoba — zgoda na wizerunek albo odrzucenie kadru.
- Nie przenosimy zdjęć z `LokiStudio/…` fizycznie — najpierw `mapowanie.json`, potem decyzja o kopiowaniu (`--copy`).
- Nazwy plików: małe litery, kebab-case, bez polskich znaków (`salon-praga-01.jpg`).
