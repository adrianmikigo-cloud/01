# Architektura

## Przepływ

```
Przeglądarka (React/Vite)
   │  /api/* (JWT w Authorization: Bearer + httpOnly cookie)
   ▼
Express (helmet, CORS, rate limit, Zod)
   ├── routes/public.js    — treści publiczne + ankiety + AI + biblioteka
   ├── routes/admin.js     — CRUD (requireAuth; users/categories: requireAdmin)
   ├── routes/auth.js      — login/logout/me/change-password
   ├── routes/uploads.js   — multer (allowlist, 80 MB)
   └── routes/seo.js       — sitemap.xml, robots.txt
   ▼
node:sqlite (data/portal.sqlite, WAL, FK)
```

## Zasady

- **Modułowość**: każdy obszar ma osobne komponenty, style i logikę. Brak „jednego App.js”.
- **Walidacja**: Zod na wejściu; treści HTML z edytora są escapowane przed zapisem.
- **Publikacja**: `published` widoczny od razu; `scheduled` staje się widoczny, gdy `publish_at <= now()`.
- **SEO**: hook `useSEO` aktualizuje title/description/OG/Twitter/canonical per trasa; serwer produkcyjny podmienia placeholdery w `index.html` i generuje sitemapę.
- **Dane DEMO**: kolumna `is_demo` w tabelach; UI renderuje badge DEMO. Wyniki walk są fikcyjne.
- **AI**: `server/services/ai.js` wybiera `local-demo` (reguły) lub OpenAI (`OPENAI_API_KEY`). Odpowiedzi AI dla newsów mają status `draft` i pola DO WERYFIKACJI.
- **Rozszerzalność**: nowe narzędzia = nowy wpis w `TOOLS` + trasa + komponent + (opcjonalnie) endpoint w `services/ai.js`.

## Bezpieczeństwo

- `helmet` (CSP w produkcji, dozwolone embedy: TikTok, YouTube, Vimeo, Facebook),
- rate limit: 240 req/min API, 20 req/min login,
- `bcryptjs` (10 rund), JWT 12 h,
- komentarze: honeypot `website`, min. długość, status `pending`,
- uploady: allowlista rozszerzeń, losowe nazwy, limit 80 MB/10 plików,
- `robots.txt` blokuje `/admin` i `/api/`.

## Skalowanie (kierunek)

- Zamiana `node:sqlite` na PostgreSQL: warstwa `server/db/database.js` jest jedynym miejscem zapytań.
- Kolejka publikacji: cron wywołujący `UPDATE articles SET status='published' WHERE status='scheduled' AND publish_at<=now()` (obecnie scheduled jest rozwiązywany w locie przez `publishedWhere()`).
- CDN dla `storage/uploads` i `client/public/media`.
- Prawdziwy SSR/SSG: Next.js albo prerender tras newsów dla crawlerów.
