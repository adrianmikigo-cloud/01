# PriceRadar.pl (`www17`) — Polska porównywarka cen, świeżości ofert i historii cen

Nowoczesna, skalowalna aplikacja full-stack e-commerce / price-intelligence zbudowana w oparciu o **Next.js 16 (App Router, SSR)**, **React 19**, **TypeScript**, **Tailwind CSS 4**, **Recharts 3** oraz relacyjną bazę **PostgreSQL 17** (`@electric-sql/pglite` lokalnie / `pg` dla zewnętrznego klastra PostgreSQL / Supabase).

---

## 1. Architektura katalogów

```text
www17/
├── prisma/
│   ├── schema.prisma                      # Kanoniczny schemat 20 tabel relacyjnych PostgreSQL
│   └── migrations/0001_init/migration.sql # Kompletna migracja SQL (klucze obce, indeksy, constrainty)
├── backend/
│   ├── config/env.ts                      # Bezpieczna konfiguracja serwerowa (zero sekretów na froncie)
│   ├── common/                            # Połączenie PostgreSQL (pg / PGlite), auth scrypt+HMAC, rate-limit, seed [DEMO]
│   ├── modules/
│   │   ├── catalog/catalogService.ts      # Katalog produktów, dynamiczne drzewo kategorii, marki, opinie
│   │   ├── pricing/freshness.ts           # Reguły aktualności (FRESH <=6h, NEEDS_REFRESH <=24h, STALE >24h) i koszt całkowity
│   │   ├── matching/productMatcher.ts     # 5-poziomowy silnik dopasowań (EAN -> MPN -> Marka+Model -> Warianty -> Kolejka)
│   │   ├── search/searchService.ts        # Wyszukiwanie pełnotekstowe, EAN/MPN, tolerancja literówek, autouzupełnianie, fasety
│   │   ├── affiliate/affiliateService.ts  # Bezpieczny redirect /go/{offerId} (ochrona przed Open Redirect) + CLICK_EVENTS
│   │   ├── users/userService.ts           # Konta użytkowników, ulubione, alerty cenowe PRICE_ALERTS, zgłoszenia błędnych ofert
│   │   └── admin/adminService.ts          # KPI, łączenie duplikatów produktów, kolejka dopasowań, mapowanie kategorii, audyt
│   ├── integrations/
│   │   ├── common/                        # Normalizacja walut/cen, walidator HTTPS i schematów
│   │   ├── feeds/                         # Parsery XML (Ceneo/Awin/Google Merchant RSS), CSV oraz JSON
│   │   └── affiliate/                     # Adaptery Awin, webePartners, Ceneo Partner API (PENDING_AUTH bez kluczy)
│   ├── queues/importQueue.ts              # Kolejka zadań importowych z retry i exponential backoff
│   └── workers/feedImportWorker.ts        # 12-etapowy worker importu (SHA-256 delta skip, PRICE_HISTORY, wyzwalanie alertów)
├── src/
│   ├── app/                               # Strony SSR Next.js + endpointy REST (/api/*) + /go/[offerId] + sitemap.xml + robots.txt
│   ├── components/                        # Komponenty UI, Recharts PriceHistoryChart, OfferComparisonTable, AdminConsole
│   ├── hooks/                             # Hooki porównywarki produktów obok siebie i historii przeglądania
│   ├── lib/                               # Formatowanie walut PLN i dat
│   └── types/                             # Współdzielone kontrakty domenowe TypeScript
└── tests/
    ├── unit/                              # Testy jednostkowe silnika świeżości, dopasowań EAN/MPN oraz parserów XML/CSV/JSON
    └── integration/                       # Testy integracyjne PostgreSQL 17, wyszukiwarki, workera importu i /go/{offerId}
```

---

## 2. Uruchomienie lokalne i testy

```bash
cd www17
cp .env.example .env
npm install

# Testy jednostkowe i integracyjne (Vitest + PostgreSQL 17)
npm test

# Sprawdzenie typów TypeScript i budowa produkcyjna
npm run typecheck
npm run build

# Serwer deweloperski lub produkcyjny (np. port 8094)
npx next start -H 0.0.0.0 -p 8094
```

Przy pierwszym uruchomieniu (gdy brak zewnętrznego `DATABASE_URL`) moduł `backend/common/db.ts` automatycznie inicjalizuje lokalny silnik **PostgreSQL 17** w `www17/data/pgdata`, wykonuje migrację `0001_init/migration.sql` oraz zasila bazę jawnymi danymi demonstracyjnymi **`[DEMO]`**.

---

## 3. Konta testowe `[DEMO]`

- **Administrator (`ADMIN`)**: `admin@priceradar.pl` / `PriceRadarAdmin!2026`
- **Użytkownik (`USER`)**: `jan.kowalski@demo.pl` / `DemoKlient!2026`

---

## 4. Podłączenie produkcyjnych kluczy API sieci afiliacyjnych

Bez skonfigurowanych kluczy zewnętrzne sieci afiliacyjne utrzymują uczciwy status `PENDING_AUTH` (oczekuje na autoryzację). Aby przełączyć wybrany adapter w tryb produkcyjny `LIVE_API`, uzupełnij w pliku `.env`:

- `AWIN_API_TOKEN` oraz `AWIN_PUBLISHER_ID` — dla `backend/integrations/affiliate/awinAdapter.ts`
- `WEBEPARTNERS_API_KEY` — dla `backend/integrations/affiliate/webepartnersAdapter.ts`
- `CENEO_PARTNER_API_KEY` oraz `CENEO_PARTNER_ID` — dla `backend/integrations/affiliate/ceneoAdapter.ts`
- `DATABASE_URL` — zewnętrzny klaster PostgreSQL 16+ / Supabase
