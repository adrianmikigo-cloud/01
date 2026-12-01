# Zestawy współpracy skilli — 15 przepływów

Dokument towarzyszący raportowi `GITHUB_AI_SKILLS_AUDIT_REPORT_2026.pdf` (rozdział 10).
Kolejność skilli jest częścią przepisu — zmiana kolejności zmienia wynik.

Legenda: **gotowy dziś** = działa na obecnych 23 skillach; **po instalacji** = wymaga skilli z `SKILLS_RECOMMENDATIONS.md`.

## S1 · Research → analiza → raport PDF — Raport rynkowy lub techniczny z twardymi źródłami i infografikami.

- **Status:** po instalacji
- **Kolejność:** `superpowers/brainstorming` → `firecrawl` → `pdf` → `diagram-design` → `learn-taste`
- **Kroki:**
  1. `brainstorming` — doprecyzowanie pytania badawczego i zakresu
  2. `firecrawl` — pobranie i oczyszczenie 20–50 źródeł
  3. `pdf / xlsx` — tabelaryzacja danych i wyliczenia
  4. `diagram-design` — schematy i infografiki
  5. `pdf` — złożenie raportu z zakładkami i spisem treści
- **Automatyzacja:** Pobranie źródeł, ekstrakcja tabel, wyliczenia, złożenie PDF-a, wygenerowanie diagramów.
- **Narzędzia zewnętrzne:** Firecrawl (klucz lub 1 000 darmowych kredytów/mies.); Python (reportlab/weasyprint) do PDF
- **Ograniczenia:** Prawa autorskie do treści źródeł; brak weryfikacji faktów po stronie skilla; jakość OCR przy skanach.
- **Wartość:** 9

## S2 · Web design → frontend → SEO → GitHub — Kompletna strona od briefu do publicznego adresu URL.

- **Status:** gotowy dziś
- **Kolejność:** `strony-www` → `animate` → `mobile-native` → `web-quality` → `web-deploy` → `vercel`
- **Kroki:**
  1. `strony-www` — stack, sekcje, design system
  2. `animate + choreograph` — ruch i wejścia sekcji
  3. `mobile-native` — warstwa platformy mobilnej
  4. `web-quality` — audyt a11y/SEO/wydajności
  5. `web-deploy` — GitHub Pages lub Vercel
- **Automatyzacja:** Szkielet, tokeny, animacje, audyt checklistowy, publikacja, weryfikacja 200/404.
- **Narzędzia zewnętrzne:** git + gh CLI; Konto Vercel (aplikacja podłączona); Node.js
- **Ograniczenia:** Brak płatnego audytu SEO; formularze wymagają zewnętrznego backendu; limity GitHub Pages.
- **Wartość:** 10

## S3 · Grafika → wideo → napisy — Krótki film promocyjny 15–45 s z napisami, generowany z kodu.

- **Status:** po instalacji
- **Kolejność:** `generate_image` → `remotion-captions` → `remotion-render` → `remotion-elements`
- **Kroki:**
  1. `generate_image` — keyframe’y i tła do scen
  2. `remotion-best-practices` — struktura kompozycji
  3. `remotion-captions` — automatyczne napisy
  4. `remotion-render` — render MP4 (headless Chrome)
- **Automatyzacja:** Render klatek, napisy, eksport MP4; powtarzalność (ten sam film po zmianie tekstu).
- **Narzędzia zewnętrzne:** Node.js 18+; Pakiet Remotion + Chrome Headless Shell; Model obrazów w Arena
- **Ograniczenia:** Render CPU-ochłonny; brak natywnego montażu długich materiałów; licencja Remotion dla firm > 3 osoby.
- **Wartość:** 8

## S4 · Analiza produktów → porównywarka → e-commerce — Porównywarka cen lub raport asortymentowy z wykresami.

- **Status:** po instalacji
- **Kolejność:** `firecrawl` → `lieflat-charts` → `eCommerce-Skills` → `pdf`
- **Kroki:**
  1. `firecrawl` — pobranie ofert i cen ze sklepów
  2. `eCommerce-Skills` — normalizacja EAN/MPN, kategorie, marże
  3. `lieflat-charts` — wykresy historii cen
  4. `pdf` — raport cenowy dla klienta
- **Automatyzacja:** Scraping, dopasowanie produktów, wykresy, PDF; harmonogram odświeżania.
- **Narzędzia zewnętrzne:** Firecrawl; baza (PostgreSQL/SQLite); opcjonalnie API sklepów
- **Ograniczenia:** Regulaminy sklepów i prawo (scraping), zmienność HTML, brak gwarancji poprawności dopasowań EAN.
- **Wartość:** 7

## S5 · Analiza repo → programowanie → testowanie — Naprawa błędu lub refaktor z testami i review przed mergem.

- **Status:** po instalacji
- **Kolejność:** `superpowers/systematic-debugging` → `agent-skills/code-review-and-quality` → `superpowers/test-driven-development` → `improve-animations` → `vercel`
- **Kroki:**
  1. `systematic-debugging` — reprodukcja i izolacja przyczyny
  2. `test-driven-development` — test opisujący poprawkę
  3. `code-review-and-quality` — review pięcioosiowy
  4. `improve-animations / web-quality` — audyt warstwy UI
  5. `gh` — commit, PR, deploy
- **Automatyzacja:** Reprodukcja, test, poprawka, review, PR; pełna pętla bez człowieka poza akceptacją.
- **Narzędzia zewnętrzne:** Node.js/Python zależnie od repo; gh CLI; przeglądarka headless
- **Ograniczenia:** Brak środowiska uruchomieniowego dla części stacków (Swift, Android); testy mogą wymagać sekretów.
- **Wartość:** 9

## S6 · Treść → grafika → publikacja w social media — Seria 7 postów na tydzień z grafikami, w tonie marki.

- **Status:** po instalacji
- **Kolejność:** `humanizer` → `generate_image` → `social-media-research-skills` → `marketing-skills`
- **Kroki:**
  1. `social-media-research-skills` — analiza konkurencji i trendów
  2. `marketing-skills` — haczyki, struktura posta, CTA
  3. `humanizer` — usunięcie „AI-owego” tonu
  4. `generate_image` — grafika do posta
- **Automatyzacja:** Research, copy, grafiki, harmonogram; publikacja wymaga API platformy.
- **Narzędzia zewnętrzne:** ScrapeCreators API (klucz); dostęp do API platformy social (lub ręczna publikacja)
- **Ograniczenia:** Klucze API i limity; ryzyko banów przy automatyzacji; treści wymagają akceptacji człowieka.
- **Wartość:** 7

## S7 · Audyt UI → poprawki → reguły na przyszłość — Podniesienie jakości istniejącej strony i utrwalenie standardów.

- **Status:** gotowy dziś
- **Kolejność:** `break-ui` → `review-animations` → `improve-animations` → `learn-taste` → `web-quality`
- **Kroki:**
  1. `break-ui` — testy skrajnych danych
  2. `review-animations` — ocena ruchu
  3. `improve-animations` — plany naprawcze
  4. `web-quality` — audyt a11y/SEO
  5. `learn-taste` — zapis reguł, by błąd nie wrócił
- **Automatyzacja:** Wykrycie błędów, plany, poprawki, wygenerowanie reguł lint.
- **Narzędzia zewnętrzne:** Przeglądarka; opcjonalnie Playwright
- **Ograniczenia:** Część wad wykrywalna tylko na urządzeniu; ryzyko „przeaudytowania” i paraliżu decyzji.
- **Wartość:** 8

## S8 · Prototypowanie wariantów → wybór → produkcja — Rozstrzygnięcie spornego elementu designu i wdrożenie wybranego kierunku.

- **Status:** gotowy dziś
- **Kolejność:** `prototype` → `pick-ui-library` → `animate` → `apple-design` → `strony-www`
- **Kroki:**
  1. `prototype` — 3–4 różne kierunki za pickerem
  2. `pick-ui-library` — dobór zależności do wybranego kierunku
  3. `apple-design + animate` — fizyka i dopracowanie ruchu
  4. `strony-www` — wpięcie w strukturę strony
- **Automatyzacja:** Generowanie wariantów i pickera, promocja wybranego wariantu do kodu.
- **Narzędzia zewnętrzne:** Przeglądarka; npm (jeśli wybrano biblioteki)
- **Ograniczenia:** Koszt czasu przy błahych elementach; ryzyko „projektowania przez menu” bez decyzji.
- **Wartość:** 7

## S9 · Dokumentacja techniczna → prezentacja → PDF — Pakiet dokumentacji powdrożeniowej: PDF + deck + diagram.

- **Status:** po instalacji
- **Kolejność:** `agent-skills/documentation-and-adrs` → `pptx` → `docx` → `pdf` → `archify`
- **Kroki:**
  1. `documentation-and-adrs` — spis decyzji i architektury
  2. `archify` — diagram architektury z kodu
  3. `docx / pptx` — dokument i deck dla interesariuszy
  4. `pdf` — eksport i scalenie pakietu
- **Automatyzacja:** Wyciągnięcie decyzji z repo, diagram, eksport, scalanie.
- **Narzędzia zewnętrzne:** Python (python-docx/python-pptx); Node (archify)
- **Ograniczenia:** Jakość zależy od komentarzy w repo; brak weryfikacji merytorycznej przez człowieka.
- **Wartość:** 8

## S10 · SEO → audyt treści → wdrożenie → monitoring — Podniesienie widoczności istniejącej strony bez przepisywania jej od zera.

- **Status:** po instalacji
- **Kolejność:** `claude-seo` → `web-quality` → `strony-www` → `firecrawl`
- **Kroki:**
  1. `claude-seo` — audyt techniczny + E-E-A-T + schema
  2. `firecrawl` — analiza konkurencji w SERP
  3. `strony-www` — wdrożenie poprawek w kodzie
  4. `web-quality` — kontrola meta, nagłówków, wydajności
- **Automatyzacja:** Crawling, audyt, lista poprawek, wdrożenie meta i schema, ponowny audyt.
- **Narzędzia zewnętrzne:** Python venv + Chromium (claude-seo); opcjonalnie Ahrefs/DataForSEO (klucze)
- **Ograniczenia:** Część funkcji claude-seo wymaga płatnych API; audyt nie gwarantuje wzrostu pozycji.
- **Wartość:** 8

## S11 · Analiza danych → wykresy → decyzje — Cykliczny raport KPI z jednego arkusza i wykresów.

- **Status:** po instalacji
- **Kolejność:** `xlsx` → `lieflat-charts` → `pdf` → `learn-taste`
- **Kroki:**
  1. `xlsx` — walidacja i przekształcenie danych
  2. `lieflat-charts` — interaktywne wykresy HTML
  3. `pdf` — raport z wnioskami
  4. `learn-taste` — reguły raportowania dla kolejnych edycji
- **Automatyzacja:** Czyszczenie danych, agregacje, wykresy, PDF, publikacja.
- **Narzędzia zewnętrzne:** Python (pandas/openpyxl); licencja lieflat-charts (komercyjna niedarmowa)
- **Ograniczenia:** Brak walidacji źródła danych; licencja wykresów ogranicza użycie komercyjne.
- **Wartość:** 6

## S12 · Bezpieczeństwo przed publikacją — Bramka bezpieczeństwa dla strony z formularzem lub logowaniem.

- **Status:** po instalacji
- **Kolejność:** `security-audit-skill` → `web-quality` → `web-deploy`
- **Kroki:**
  1. `security-audit-skill` — audyt wielofazowy z weryfikacją ustaleń
  2. `web-quality` — nagłówki, formularze, dostępność
  3. `web-deploy` — publikacja po zamknięciu ustaleń
- **Automatyzacja:** Skanowanie, klasyfikacja, raport maszynowy, blokada wdrożenia.
- **Narzędzia zewnętrzne:** Node.js; opcjonalnie Snyk/Trivy
- **Ograniczenia:** Fałszywe pozytywy; nie zastępuje pentestu; brak testów dynamicznych bez środowiska.
- **Wartość:** 7

## S13 · Kurs / przewodnik → strona → publikacja — Publikacja kursu lub przewodnika jako statyczna strona z progresją.

- **Status:** po instalacji
- **Kolejność:** `superpowers/writing-plans` → `agent-skills/frontend-ui-engineering` → `strony-www` → `web-quality` → `vercel`
- **Kroki:**
  1. `writing-plans` — struktura treści i cele nauczania
  2. `frontend-ui-engineering` — komponenty i dostępność
  3. `strony-www` — design system i sekcje
  4. `web-quality` — audyt
  5. `vercel` — deploy z podglądem
- **Automatyzacja:** Struktura, komponenty, audyt, deploy; treść merytoryczna od Ciebie.
- **Narzędzia zewnętrzne:** Node.js; Vercel
- **Ograniczenia:** Merytoryka wymaga eksperta; brak systemu płatności i kont użytkowników.
- **Wartość:** 7

## S14 · Refaktor animacji w dużej stronie — Uporządkowanie ruchu w projekcie z 20+ animacjami (np. www22, www16).

- **Status:** gotowy dziś
- **Kolejność:** `find-animation-opportunities` → `remove-animations` → `improve-animations` → `animation-performance` → `review-animations`
- **Kroki:**
  1. `find-animation-opportunities` — co dodać (i czego nie)
  2. `remove-animations` — co usunąć
  3. `improve-animations` — plan naprawczy
  4. `animation-performance` — pomiar klatek
  5. `review-animations` — werdykt końcowy
- **Automatyzacja:** Inwentaryzacja, plany, usunięcia, pomiar, raport.
- **Narzędzia zewnętrzne:** Chrome DevTools; urządzenie mobilne do weryfikacji
- **Ograniczenia:** Zmiany ruchu są subiektywne; pomiar FPS wymaga realnego sprzętu.
- **Wartość:** 8

## S15 · Konwersja dokumentów → wiedza → asystent — Baza wiedzy z 200 dokumentów przeszukiwalna przez agenta.

- **Status:** po instalacji
- **Kolejność:** `mineru` → `graphify` → `marketing-skills` → `pdf`
- **Kroki:**
  1. `mineru` — PDF/DOCX → ustrukturyzowany markdown
  2. `graphify` — graf wiedzy z dokumentów i kodu
  3. `marketing-skills` — wykorzystanie w treściach
  4. `pdf` — wygenerowanie materiałów
- **Automatyzacja:** Parsowanie, indeksowanie, odpowiedzi z cytowaniem źródeł.
- **Narzędzia zewnętrzne:** Python 3.11–3.14 (MinerU); Node (graphify)
- **Ograniczenia:** MinerU wymaga venv i modeli; jakość OCR; duże zużycie czasu i miejsca.
- **Wartość:** 7

## Tabela zbiorcza

| # | Zestaw | Skille (skrót) | Rezultat | Gotowy |
|---|---|---|---|---|
| S1 | Research → analiza → raport PDF | brainstorming → firecrawl → pdf → … | Raport rynkowy lub techniczny z twardymi źródłami i infografikami. | nie |
| S2 | Web design → frontend → SEO → GitHub | strony-www → animate → mobile-native → … | Kompletna strona od briefu do publicznego adresu URL. | tak |
| S3 | Grafika → wideo → napisy | generate_image → remotion-captions → remotion-render → … | Krótki film promocyjny 15–45 s z napisami, generowany z kodu. | nie |
| S4 | Analiza produktów → porównywarka → e-commerce | firecrawl → lieflat-charts → eCommerce-Skills → … | Porównywarka cen lub raport asortymentowy z wykresami. | nie |
| S5 | Analiza repo → programowanie → testowanie | systematic-debugging → code-review-and-quality → test-driven-development → … | Naprawa błędu lub refaktor z testami i review przed mergem. | nie |
| S6 | Treść → grafika → publikacja w social media | humanizer → generate_image → social-media-research-skills → … | Seria 7 postów na tydzień z grafikami, w tonie marki. | nie |
| S7 | Audyt UI → poprawki → reguły na przyszłość | break-ui → review-animations → improve-animations → … | Podniesienie jakości istniejącej strony i utrwalenie standardów. | tak |
| S8 | Prototypowanie wariantów → wybór → produkcja | prototype → pick-ui-library → animate → … | Rozstrzygnięcie spornego elementu designu i wdrożenie wybranego kierunku. | tak |
| S9 | Dokumentacja techniczna → prezentacja → PDF | documentation-and-adrs → pptx → docx → … | Pakiet dokumentacji powdrożeniowej: PDF + deck + diagram. | nie |
| S10 | SEO → audyt treści → wdrożenie → monitoring | claude-seo → web-quality → strony-www → … | Podniesienie widoczności istniejącej strony bez przepisywania jej od zera. | nie |
| S11 | Analiza danych → wykresy → decyzje | xlsx → lieflat-charts → pdf → … | Cykliczny raport KPI z jednego arkusza i wykresów. | nie |
| S12 | Bezpieczeństwo przed publikacją | security-audit-skill → web-quality → web-deploy | Bramka bezpieczeństwa dla strony z formularzem lub logowaniem. | nie |
| S13 | Kurs / przewodnik → strona → publikacja | writing-plans → frontend-ui-engineering → strony-www → … | Publikacja kursu lub przewodnika jako statyczna strona z progresją. | nie |
| S14 | Refaktor animacji w dużej stronie | find-animation-opportunities → remove-animations → improve-animations → … | Uporządkowanie ruchu w projekcie z 20+ animacjami (np. www22, www16). | tak |
| S15 | Konwersja dokumentów → wiedza → asystent | mineru → graphify → marketing-skills → … | Baza wiedzy z 200 dokumentów przeszukiwalna przez agenta. | nie |