# ŁUKASZ BIELON — Creator Media Portal

Kompletny, responsywny portal medialny twórcy internetowego: oficjalna strona, newsy, strefa TikToka, centrum MMA/PRIME, transmisje LIVE, galeria, społeczność, **12 narzędzi kreatywnych**, w tym działający **generator memów** i **generator Shorts/Reels/TikTok**, oraz zabezpieczony **panel administracyjny**.

> **Ważne:** Wszystkie treści przykładowe są oznaczone jako **DEMO**. Fikcyjni zawodnicy, wyniki, wydarzenia i materiały nie są prawdziwymi faktami ani wypowiedziami Łukasza Bielona. Portal nie publikuje niepotwierdzonych informacji jako faktów.

---

## 1. Szybki start

### Wymagania
- **Node.js 22+** (wykorzystywany jest wbudowany `node:sqlite` — bez natywnych zależności)
- npm 10+
- przeglądarka: Chrome / Edge / Firefox / Safari (generator Shorts: Chromium lub Firefox z `MediaRecorder`)

### Instalacja
```bash
cd www/lukasz-bielon-portal
cp .env.example .env        # opcjonalnie — zmień sekret i hasło admina
npm install
npm run seed                # tworzy bazę + dane DEMO + konto admina
npm run dev                 # API :8095 + frontend :5173
```

Otwórz **http://localhost:5173**.

### Konto administratora (DEMO)
| Pole | Wartość |
|---|---|
| Adres | http://localhost:5173/admin |
| E-mail | `admin@lukaszbielon.pl` |
| Hasło | `ZmienMnie123!` |

**Zmień hasło** po pierwszym logowaniu: Panel → Użytkownicy → „Zmień swoje hasło”.

### Produkcja
```bash
npm run build               # buduje frontend do dist/
NODE_ENV=production node server/index.js
```
Serwer Express serwuje `dist/`, API, uploady, `sitemap.xml` i `robots.txt` na porcie `PORT` (domyślnie 8095).

### Testy
```bash
npm test          # 14 testów integracyjnych API (auth, CRUD, ankiety, AI, SEO)
```

---

## 2. Najważniejsze funkcje

### Portal publiczny
- **Strona główna** z 8 przełączanymi układami i 7 motywami kolorystycznymi
- **Aktualności**: kategorie, tagi, wyszukiwarka, paginacja, polecane artykuły, komentarze z moderacją, udostępnianie, szkice i publikacje zaplanowane
- **TikTok**: profil, najnowsze/najlepsze/popularne materiały, linki do platformy
- **MMA / PRIME**: wydarzenia, karty walk, zawodnicy, wyniki (DEMO), archiwum, galerie
- **LIVE**: status na antenie, harmonogram, archiwum, legalne embedowanie
- **Galeria**: zdjęcia/wideo, lightbox, filtrowanie
- **Społeczność**: ankiety (głos zapisany w DB), quiz MMA z wynikiem, ranking DEMO, propozycje tematów, moderacja i antyspam
- **SEO**: meta per podstrona (React), Open Graph, Twitter Cards, canonical, `sitemap.xml`, `robots.txt`, przyjazne URLe

### Generatory
| # | Narzędzie | Działanie |
|---|---|---|
| 1 | **Generator memów** | Upload zdjęcia, 6 szablonów MMA/PRIME/LIVE, 5 formatów (1:1, 9:16, 4:5, 16:9, miniatura), góra/dół napisy, font/kolor/rozmiar/obrót, przeciąganie i skalowanie tekstu, logo, 12 naklejek/emoji, podgląd canvas, **eksport PNG/JPG** |
| 2 | **Generator Shorts** | Upload MP4/WebM, przycinanie start/koniec, pion 9:16, safe zone, 4 szablony, edycja napisów z timecode, animowane style tekstu, logo, **miniatura JPG**, **eksport WebM** (MediaRecorder), zapis projektu |
| 3 | Tytuły TikTok | 5 hooków + hashtagi |
| 4 | Opisy i hashtagi | Opis, CTA, hashtagi |
| 5 | Posty Facebook | Post + sugestia pory publikacji |
| 6 | Miniatury | Presets miniatury 16:9 w generatorze memów |
| 7 | Cytaty i grafiki | Autorskie cytaty (nie są wypowiedziami realnych osób) |
| 8 | Ankiety | Pytanie + odpowiedzi + follow-up |
| 9 | Quizy MMA | Pytania z odpowiedziami i wyjaśnieniami |
| 10 | Newsy | **Szkic** z polami DO WERYFIKACJI, nie publikuje automatycznie |
| 11 | Scenariusze | Timecode, ujęcia, voiceover, CTA |
| 12 | Pomysły na LIVE | 4 formaty + checklista |

Wszystkie wyniki można zapisać w **bibliotece** (publiczna zakładka „Narzędzia” + panel admina).

### Panel administracyjny
- Dashboard ze statystykami odwiedzin (14-dniowy wykres, top ścieżki, kategorie)
- CRUD newsów z TinyMCE-like workflow: szkic / zaplanowany / opublikowany, wyróżnienia, kategorie, tagi, data publikacji
- Zarządzanie TikTokiem, wydarzeniami MMA/PRIME, LIVE, mediami/galerią
- Moderacja komentarzy (akceptuj / odrzuć / usuń)
- Biblioteka wygenerowanych materiałów
- Użytkownicy: role `admin` / `editor`, zmiana hasła
- Ustawienia: domyślny układ i motyw, social media, SEO/OG
- Upload plików (jpg, png, webp, gif, svg, mp4, webm, mp3; do 80 MB)

---

## 3. Technologia

| Warstwa | Rozwiązanie |
|---|---|
| Frontend | React 19, React Router 7, Vite 6, JSX (modułowe komponenty) |
| Style | CSS3 z custom properties: 7 motywów × 8 layoutów, mobile-first RWD |
| Backend | Node.js 22, Express 4, REST API |
| Baza | SQLite (`node:sqlite`, WAL, FK, indeksy) |
| Auth | JWT (12h) + httpOnly cookie + bcrypt, role admin/editor |
| Walidacja | Zod — każdy endpoint z danymi wejściowymi |
| Bezpieczeństwo | helmet, CORS, rate limiting (API + login), honeypot komentarzy, hash IP, bezpieczne uploady (allowlist rozszerzeń, limit rozmiaru), escapowanie treści |
| AI | Lokalny silnik DEMO (zero kosztów) albo OpenAI API po dodaniu klucza |
| Wideo | Canvas 2D + `captureStream` + MediaRecorder (WebM) |
| Jakość | Node test runner — testy integracyjne API |

---

## 4. Struktura katalogów

```text
www/lukasz-bielon-portal/
├── README.md                  # ten plik
├── package.json
├── vite.config.js             # root client/, proxy /api → :8095
├── tsconfig.json
├── .env.example               # konfiguracja (sekrety, AI, URL)
├── .gitignore
├── client/
│   ├── index.html             # SEO/OG placeholdery, fonty
│   ├── public/
│   │   ├── favicon.svg
│   │   ├── manifest.webmanifest
│   │   └── media/             # 53 wygenerowane grafiki DEMO (SVG)
│   └── src/
│       ├── main.jsx
│       ├── App.jsx            # routing
│       ├── components/
│       │   ├── layout/        # Header, Footer, Layout
│       │   ├── ui/            # Icon, karty, PageHero, AppearanceSwitcher…
│       │   ├── home/          # Hero, sekcje strony głównej
│       │   ├── community/     # PollWidget
│       │   └── admin/         # AdminKit
│       ├── context/           # PortalContext, AuthContext
│       ├── hooks/             # useApi, useReveal
│       ├── lib/               # api, seo, constants, formatowanie
│       ├── pages/             # Home, News, Article, TikTok, MmaPrime…
│       │   ├── tools/         # MemeGenerator, ShortsGenerator, Generators
│       │   └── admin/         # login, dashboard, CRUD, settings
│       └── styles/            # variables, base, components, layouts, responsive
├── server/
│   ├── index.js               # Express, helmet, limity, statyczne pliki
│   ├── config.js
│   ├── db/                    # database.js (schemat), seed.js (dane DEMO)
│   ├── middleware/            # auth JWT, walidacja Zod
│   ├── routes/                # auth, public, admin, uploads, seo, schemas
│   ├── services/ai.js         # lokalny generator + integracja OpenAI
│   └── utils/helpers.js
├── scripts/generate-media.mjs # generator assetów SVG
├── tests/api.test.js          # testy integracyjne
├── docs/                      # ARCHITECTURE.md, AI-INTEGRATION.md, LAYOUTS.md
├── data/                      # portal.sqlite (runtime, gitignored)
└── storage/uploads/           # pliki użytkowników (runtime, gitignored)
```

---

## 5. Konfiguracja API / AI

Skopiuj `.env.example` do `.env`:

```env
PORT=8095
JWT_SECRET=losowy-ciag-min-32-znaki
ADMIN_EMAIL=admin@lukaszbielon.pl
ADMIN_PASSWORD=ZmienMnie123!
PUBLIC_URL=https://twoja-domena.pl

# Opcjonalne — bez klucza generatory działają lokalnie (DEMO, 0 zł)
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

### Co działa bez klucza AI (0 zł)
- Wszystkie 9 generatorów tekstowych (lokalny silnik regułowy)
- Generator memów (Canvas)
- Generator Shorts: cięcie, podgląd, napisy, WebM, miniatura

### Co wymaga integracji / kluczy (wyraźnie oznaczone w UI)
| Funkcja | Wymaganie | Orientacyjny koszt |
|---|---|---|
| Inteligentne generowanie tekstów | `OPENAI_API_KEY` | wg cennika OpenAI (model domyślny `gpt-4o-mini`) |
| Automatyczne napisy (transkrypcja) | Whisper API lub lokalny `whisper.cpp` | API: płatne za minutę; lokalnie: 0 zł + sprzęt |
| Wykrywanie highlightów | model wideo/audio lub heurystyki FFmpeg | zależnie od dostawcy |
| Eksport MP4/H.264 + audio | FFmpeg (`ffmpeg-static` / serwer) | 0 zł (open source) + CPU |
| Publikacja na TikTok/IG/FB | oficjalne API platform + tokeny | zależnie od platformy, wymagana weryfikacja aplikacji |

Szczegóły: [`docs/AI-INTEGRATION.md`](docs/AI-INTEGRATION.md).

---

## 6. Obsługa panelu administratora

1. **Logowanie**: `/admin` → e-mail i hasło. Sesja JWT trwa 12 h.
2. **Dashboard**: kafelki (opublikowane, szkice, zaplanowane, komentarze), wykres 14 dni, top strony.
3. **Newsy**:
   - „Dodaj artykuł” → tytuł, lead, treść (akapity = pusta linia), kategoria, tagi, zdjęcie, autor,
   - status **Szkic** → zapis roboczy niewidoczny publicznie,
   - **Zaplanowany** + data → publikacja automatycznie po dacie,
   - **Opublikowany** → widoczny od razu,
   - zaznacz **Wyróżniony**, by trafił na stronę główną.
4. **Media**: wgraj pliki, kliknij „URL”, wklej adres w formularzu newsa/wydarzenia/LIVE.
5. **Komentarze**: domyślnie `pending`; zatwierdzaj lub odrzucaj. Honeypot i rate limiting blokują proste boty.
6. **Wygląd i SEO**:
   - zakładka „Wygląd i SEO” → wybierz jeden z 8 układów i 7 motywów → „Zapisz jako domyślny”,
   - uzupełnij linki TikTok/IG/YT/FB oraz tytuł/opis/OG image.
7. **Użytkownicy**: dodawaj redaktorów (`editor`) lub adminów. Editor nie może zarządzać użytkownikami/kategoriami globalnymi; admin ma pełny dostęp.

Przycisk **„Wygląd”** na portalu pozwala każdemu użytkownikowi przetestować wszystkie układy i motywy lokalnie (localStorage).

---

## 7. 8 układów i 7 motywów

### Układy (przełączane w panelu „Wygląd”)
1. **Impact** — dynamiczny hero z portretem, mocne CTA
2. **Editorial** — magazynowa typografia i okładka
3. **Fight Night** — pełnoekranowa arena, wielka typografia
4. **Neon Grid** — futurystyczna siatka i neonowe karty
5. **Magazine** — asymetryczna siatka editorial
6. **Minimal** — czysta forma, dużo oddechu
7. **Arena** — kolisty kadr i pulsujące akcenty
8. **Creator Hub** — social-first, ramka kreatora

### Motywy
Black & Red, Black & Gold, Black & Orange, Dark Blue & White, Black & Neon Green, Purple & Black, Graphite & Silver.

Opis: [`docs/LAYOUTS.md`](docs/LAYOUTS.md).

---

## 8. Bezpieczeństwo i zgodność

- Nie publikuj niezweryfikowanych plotek, wyników ani cytatów — oznaczaj je „DO WERYFIKACJI” lub pozostaw w szkicach.
- Osadzaj tylko legalnie udostępnione transmisje i materiały. Nie omijaj zabezpieczeń platform.
- Używaj własnych lub licencjonowanych zdjęć, muzyki i wizerunku.
- W produkcji: zmień `JWT_SECRET` i hasło admina, ustaw HTTPS i właściwy `PUBLIC_URL`, zrób kopię `data/portal.sqlite`.
- Komentarze i treści użytkowników są moderowane; stosuj RODO/GDPR przy zbieraniu danych.

---

## 9. Znane ograniczenia wersji 1.0 (świadomie oznaczone w UI)

- Eksport Shorts to **WebM bez audio**; MP4/H.264 + audio wymaga FFmpeg (instrukcja w `docs/AI-INTEGRATION.md`).
- Automatyczne napisy, highlighty i publikacja social to **integracje opcjonalne**, nie atrapy — mają opisane endpointy i wymagania.
- Linki TikTok w danych DEMO prowadzą do strony głównej platformy; podmień je w panelu.
- Grafiki DEMO są generowanymi SVG, nie prawdziwymi zdjęciami Łukasza Bielona.

---

## 10. Licencja

Projekt demonstracyjny przygotowany na zlecenie. Przed wdrożeniem komercyjnym zweryfikuj prawa do znaków, wizerunku, fontów i materiałów.
