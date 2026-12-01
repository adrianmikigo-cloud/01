# Rekomendacje instalacji — audyt skilli AI (grudzień 2026)

Dokument towarzyszący raportowi `GITHUB_AI_SKILLS_AUDIT_REPORT_2026.pdf`.
Wszystkie oceny i linki pochodzą z audytu z 1 grudnia 2026; nic nie zostało zainstalowane.

## 1. Co już masz

| Kategoria | Liczba skilli | Najlepszy skill | Ocena |
|---|---|---|---|
| Frontend | 8 | `animate` | 9.2 |
| UI/UX Design | 8 | `emil-design-eng` | 8.2 |
| Web Development | 3 | `strony-www` | 8.5 |
| AI Agents | 3 | `improve-animations` | 7.8 |
| Other | 1 | `write-swift` | 4.8 |

## 2. TOP 10 wg oceny ogólnej

| # | Skill | Ocena | Kategoria | Najlepsze zastosowanie |
|---|---|---|---|---|
| 1 | `animate` | 9.2 | Frontend | Buduje pojedynczą animację webową od decyzji „czy w ogóle animować” do gotowego kodu. |
| 2 | `strony-www` | 8.5 | Web Development | Kompletny workflow budowy nowoczesnej strony: stack, sekcje, design system, interakcje, RWD, jakość, wdrożenie. |
| 3 | `emil-design-eng` | 8.2 | UI/UX Design | Filozofia i warsztat design engineeringu: dopracowanie komponentów, sprężyny, clip-path, detale. |
| 4 | `web-quality` | 8.1 | Web Development | Checklista i audyt przed publikacją: kod, a11y, wydajność, SEO, RWD, interaktywność, treść. |
| 5 | `apple-design` | 7.9 | UI/UX Design | Tłumaczy zasady płynnych interfejsów Apple (WWDC) na web: sprężyny, momentum, materiały, typografia. |
| 6 | `web-deploy` | 7.9 | Web Development | Wdraża statyczną stronę na GitHub Pages lub Vercel i diagnozuje 404/403, cache oraz domeny. |
| 7 | `choreograph` | 7.8 | Frontend | Ustala, co się rusza, w jakiej kolejności i co ma zostać nieruchome, gdy animuje się kilka elementów. |
| 8 | `improve-animations` | 7.8 | AI Agents | Audytuje ruch w całym repozytorium i pisze priorytetyzowane plany wdrożenia dla innych (także tańszych) modeli. |
| 9 | `review-animations` | 7.6 | UI/UX Design | Recenzuje kod animacji według 10 nienegocjowalnych standardów; domyślnie flaguje, akceptacja musi być zarobiona. |
| 10 | `gestures` | 7.5 | Frontend | Buduje drag, swipe i sheets, które śledzą palec 1:1 i dają się przechwycić w locie. |

## 3. Kandydaci do instalacji (16 rekomendacji)

Kolejność według priorytetu: KRYTYCZNY → WYSOKI → ŚREDNI → NISKI.

### Wysoki — `obra/superpowers` (https://github.com/obra/superpowers)

- **Co daje:** 15 skilli metodyki: brainstorming, TDD, systematic-debugging, writing-plans, executing-plans, code review, worktrees, subagenty.
- **Zastosowanie u Ciebie:** Każde zadanie programistyczne: od pomysłu, przez plan i testy, do merge’a.
- **Dlaczego teraz:** Twoje skille świetnie budują, ale nie mają dyscypliny procesu — tu jest największy skok jakościowy.
- **Licencja / popularność:** MIT
- **Wymagania:** Brak (czysty Markdown)
- **Koszt:** Tak
- **Ryzyko:** Wymusza dłuższy proces (może irytować przy małych zmianach); część skilli zakłada Claude Code.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `npx skills add obra/superpowers  (lub /plugin install superpowers@claude-plugins-official)`

### Obowiązkowy — `firecrawl` (https://github.com/firecrawl/firecrawl/tree/main/skills)

- **Co daje:** Scrape, search, crawl, interakcja ze stronami; 5 skilli budowy integracji.
- **Zastosowanie u Ciebie:** Research rynku, monitoring cen, zbieranie danych do raportów i porównywarek.
- **Dlaczego teraz:** Bez pobierania stron agent nie zrobi żadnego realnego researchu — to największa luka.
- **Licencja / popularność:** AGPL-3.0 (repo), skille w repo
- **Wymagania:** Klucz API lub tryb keyless; Node/Python
- **Koszt:** Częściowo: 1 000 kredytów/mies. bez klucza (Firecrawl Keyless); wyżej płatne
- **Ryzyko:** Licencja AGPL dla self-hostingu; limity kredytów; regulaminy stron.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `npx skills add firecrawl/firecrawl`

### Obowiązkowy — `pdf` (https://github.com/anthropics/skills/tree/main/skills/pdf)

- **Co daje:** Odczyt, scalanie, dzielenie, obracanie, znaki wodne, tworzenie PDF, formularze, szyfrowanie, OCR.
- **Zastosowanie u Ciebie:** Każdy raport, faktura, eksport dokumentu; weryfikacja mojego własnego PDF-a.
- **Dlaczego teraz:** Zestaw nie ma żadnego skilla dokumentowego, a raporty to Twój główny produkt.
- **Licencja / popularność:** jak repo (LICENSE.txt)
- **Wymagania:** Python (pypdf, reportlab) — instalowane przez agenta
- **Koszt:** Tak
- **Ryzyko:** OCR wymaga tesseract; zależności Pythona mogą być niedostępne w niektórych sandboxach.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `npx skills add anthropics/skills --skill pdf`

### Obowiązkowy — `docx + xlsx + pptx` (https://github.com/anthropics/skills)

- **Co daje:** Tworzenie i edycja dokumentów Word, arkuszy Excel z formułami, prezentacji PowerPoint.
- **Zastosowanie u Ciebie:** Oferty, kosztorysy, decki dla klientów, tabele ofert.
- **Dlaczego teraz:** Uzupełnia brakującą warstwę biurową; `xlsx` daje realne formuły, nie statyczne tabele.
- **Licencja / popularność:** jak repo
- **Wymagania:** Python (python-docx, openpyxl, python-pptx)
- **Koszt:** Tak
- **Ryzyko:** Złożone formatowanie PPTX bywa łamane; brak wiernego renderu bez LibreOffice.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `npx skills add anthropics/skills --skill docx --skill xlsx --skill pptx`

### Eksperymentalny — `nextlevelbuilder/ui-ux-pro-max-skill` (https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)

- **Co daje:** 7 pod-skilli: brand, design-system, design, ui-styling, banner-design, slides, ui-ux-pro-max.
- **Zastosowanie u Ciebie:** Spójny design system i materiały brandowe dla klientów.
- **Dlaczego teraz:** Uzupełnia brakującą warstwę tokenów i brandu ponad pojedyncze strony.
- **Licencja / popularność:** MIT
- **Wymagania:** Python 3.x (skrypt wyszukiwania, tylko stdlib)
- **Koszt:** Tak
- **Ryzyko:** Duplikuje częściowo `emil-design-eng`; ryzyko sprzecznych zaleceń — wybrać jedno źródło prawdy.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `/plugin install ui-ux-pro-max@ui-ux-pro-max-skill`

### Wysoki — `addyosmani/agent-skills` (https://github.com/addyosmani/agent-skills)

- **Co daje:** 26 skilli produkcyjnych: a11y, wydajność, CI/CD, observability, review, migracje, ADR, spec-driven.
- **Zastosowanie u Ciebie:** Profesjonalizacja kodu: dostępność, wydajność, dokumentacja decyzji.
- **Dlaczego teraz:** Uzupełnia `web-quality` o realne standardy inżynierskie (a11y, observability, CI).
- **Licencja / popularność:** MIT
- **Wymagania:** Brak
- **Koszt:** Tak
- **Ryzyko:** 26 skilli zajmuje sporo kontekstu przy szerokim opisie — instalować wybiórczo.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `npx skills add addyosmani/agent-skills`

### Eksperymentalny — `tt-a1i/archify` (https://github.com/tt-a1i/archify)

- **Co daje:** 10 typów diagramów, diagnoza architektury repo, story video, PR walkthrough.
- **Zastosowanie u Ciebie:** Diagramy architektury do raportów i dokumentacji technicznej.
- **Dlaczego teraz:** Analiza architektury Twoich projektów (www17 full-stack) bez ręcznego rysowania.
- **Licencja / popularność:** Apache-2.0
- **Wymagania:** Node.js
- **Koszt:** Tak
- **Ryzyko:** Duże pliki HTML; jakość diagnozy zależna od języka projektu.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `npx skills add tt-a1i/archify`

### Specjalistyczny — `opendatalab/MinerU` (https://github.com/opendatalab/MinerU)

- **Co daje:** Konwersja PDF/DOCX/PPTX do markdown/JSON gotowego dla LLM (w tym skany i wzory).
- **Zastosowanie u Ciebie:** Zamiana dokumentacji klienta w bazę wiedzy, ekstrakcja tabel z PDF.
- **Dlaczego teraz:** Bez tego czytanie skanów i złożonych PDF-ów jest zawodne.
- **Licencja / popularność:** AGPL-3.0 / licencja własna (sprawdzić)
- **Wymagania:** Python 3.11–3.14, venv, modele (~kilka GB), GPU opcjonalnie
- **Koszt:** Tak (self-host)
- **Ryzyko:** Ciężka instalacja; licencja wymaga weryfikacji przy użyciu komercyjnym.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `npx skills add opendatalab/MinerU --skill mineru --global`

### Średni — `cloudflare/security-audit-skill` (https://github.com/cloudflare/security-audit-skill)

- **Co daje:** Wielofazowy audyt bezpieczeństwa z niezależnie weryfikowanymi, maszynowymi ustaleniami.
- **Zastosowanie u Ciebie:** Bramka przed publikacją stron z formularzami i logowaniem (www17, SecureChat).
- **Dlaczego teraz:** Zero pokrycia bezpieczeństwa w obecnym zestawie.
- **Licencja / popularność:** MIT
- **Wymagania:** Node.js
- **Koszt:** Tak
- **Ryzyko:** Fałszywe pozytywy; nie zastępuje pentestu.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `npx skills add https://github.com/cloudflare/security-audit-skill`

### Eksperymentalny — `mvanhorn/last30days-skill` (https://github.com/mvanhorn/last30days-skill)

- **Co daje:** Research tematu z Reddita, X, YouTube, HN i sieci w ostatnich 30 dniach + synteza.
- **Zastosowanie u Ciebie:** Trendy, opinie użytkowników, research przed kampanią lub produktem.
- **Dlaczego teraz:** Daje „świeży” research, którego nie zastąpi wyszukiwarka modelu.
- **Licencja / popularność:** MIT
- **Wymagania:** Brak kluczy dla podstaw; opcjonalne konta
- **Koszt:** Tak (Reddit bez klucza; część źródeł opcjonalnie z kontem)
- **Ryzyko:** Jakość zależna od dostępności platform; ryzyko naruszenia ToS przy logowaniu na konto.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `npx skills add mvanhorn/last30days-skill -g`

### Średni — `cathrynlavery/diagram-design` (https://github.com/cathrynlavery/diagram-design)

- **Co daje:** 52 typy diagramów redakcyjnych, self-contained HTML + SVG, import z draw.io/Mermaid.
- **Zastosowanie u Ciebie:** Diagramy do raportów PDF, schematy architektury, infografiki bez „Mermaid-slopu”.
- **Dlaczego teraz:** Twoje raporty wymagają infografik; ten skill daje jakość redakcyjną, nie generyczny schemat.
- **Licencja / popularność:** MIT
- **Wymagania:** Brak (HTML/SVG)
- **Koszt:** Tak
- **Ryzyko:** Duży plik instrukcji; wymaga estetycznej decyzji człowieka.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `npx skills add cathrynlavery/diagram-design`

### Eksperymentalny — `blader/humanizer` (https://github.com/blader/humanizer)

- **Co daje:** Usuwa znamiona tekstu generowanego przez AI (rytm, powtórzenia, frazy).
- **Zastosowanie u Ciebie:** Copy na strony, opisy ofert, posty — żeby nie brzmiały jak „AI”.
- **Dlaczego teraz:** Wszystkie Twoje treści powstają z agentem; to najtańsza poprawa jakości tekstu.
- **Licencja / popularność:** MIT
- **Wymagania:** Brak
- **Koszt:** Tak
- **Ryzyko:** Może nadmiernie „zluzować” tekst formalny; wymaga korekty człowieka.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `npx skills add blader/humanizer`

### Średni — `coreyhaines31/marketingskills` (https://github.com/coreyhaines31/marketingskills)

- **Co daje:** Skille marketingowe: CRO, copywriting, SEO, analityka, growth engineering.
- **Zastosowanie u Ciebie:** Treści na strony, oferty, landingi, e-maile, testy A/B.
- **Dlaczego teraz:** Brakuje Ci warstwy „co napisać”, gdy strona jest już gotowa.
- **Licencja / popularność:** MIT
- **Wymagania:** Brak
- **Koszt:** Tak
- **Ryzyko:** Część treści sponsorowana przez partnerów — trzeba zachować czujność.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `npx skills add coreyhaines31/marketingskills`

### Średni — `AgriciDaniel/claude-seo` (https://github.com/AgriciDaniel/claude-seo)

- **Co daje:** 29 pod-skilli SEO: techniczne, E-E-A-T, schema, GEO/AEO, agent readiness; 20 subagentów.
- **Zastosowanie u Ciebie:** Audyt i poprawa widoczności stron klientów (www17, www18, www28).
- **Dlaczego teraz:** SEO to Twoja powtarzalna potrzeba, a `web-quality` pokrywa tylko podstawy.
- **Licencja / popularność:** MIT
- **Wymagania:** Python venv + Chromium (`/seo setup`)
- **Koszt:** Tak (skille); część funkcji wymaga płatnych API (Ahrefs, DataForSEO)
- **Ryzyko:** Duży narzut instalacyjny; wyniki zależne od płatnych danych.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `/plugin install claude-seo@agricidaniel-claude-seo`

### Wysoki — `remotion-dev/skills` (https://github.com/remotion-dev/skills)

- **Co daje:** 14 skilli: best-practices, captions, render, elements, maps, multimedia, studio, saas, upgrade.
- **Zastosowanie u Ciebie:** Reklamy wideo, animowane infografiki, napisy, automatyczne wersje językowe.
- **Dlaczego teraz:** Wideo to jedyna duża kategoria, w której nie masz nic; Remotion pozwala generować wideo z kodu — zgodnie z Twoim stylem pracy.
- **Licencja / popularność:** brak pliku licencji w repo (Remotion: licencja własna)
- **Wymagania:** Node 18+, Chrome Headless Shell, ~2 GB miejsca
- **Koszt:** Tak dla osób i firm ≤ 3 osoby (licencja Remotion); większe firmy płatne
- **Ryzyko:** Render CPU-ochłonny (minuty na film); licencja komercyjna powyżej 3 osób.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `npx skills add remotion-dev/skills`

### Specjalistyczny — `nexscope-ai/eCommerce-Skills` (https://github.com/nexscope-ai/eCommerce-Skills)

- **Co daje:** Research produktów, automatyzacja marketingu, łańcuch dostaw, analityka e-commerce.
- **Zastosowanie u Ciebie:** Rozwój www15 (promocje) i www17 (porównywarka cen).
- **Dlaczego teraz:** Masz projekty e-commerce, ale żadnego skilla domenowego.
- **Licencja / popularność:** MIT
- **Wymagania:** Brak
- **Koszt:** Tak
- **Ryzyko:** Niska popularność (1,6 tys. gwiazdek) — przejrzeć treść przed instalacją; jakość nieznana.
- **Instalacja (do wykonania ręcznie, po akceptacji):** `npx skills add nexscope-ai/eCommerce-Skills`

## 4. Plan w czterech falach

| Fala | Co instalujesz | Efekt |
|---|---|---|
| 1 | `pdf`, `docx`, `xlsx`, `pptx`, `firecrawl` | domyka raportowanie i research — dwie największe luki |
| 2 | `playwright-skill`, `remotion-*`, `subagent-skills` | testy, wideo, orkiestracja zespołu agentów |
| 3 | `skills` (obrazy), `marketing-skills`, `eCommerce-Skills` | kanały treści i sprzedaży |
| 4 | eksperymentalne (`agı`, `calendar`, `devtool`) | po ocenie w praktyce, nie wcześniej |

## 5. Czego nie instalować

- Zduplikowane pakiety animacji — masz 20 skilli Emila Kowalskiego; inne wersje wprowadzą sprzeczne reguły.
- Skille wymagające kluczy bez jasnego kosztu (np. komercyjne API do wideo) — najpierw policz limit.
- Repozytoria bez licencji — ryzyko prawne przy publikacji klientom.

## 6. Po instalacji — sześć kontroli

1. `SKILL.md` ma poprawny frontmatter (name, description).
2. Skill jest widoczny w `.agents/skills/` i w `.claude/skills/`.
3. Nie nadpisał żadnego istniejącego skilla (sprawdź `skills-lock.json`).
4. Test na jednym zadaniu z realnego projektu.
5. Zapis commita źródła, z którego pochodzi.
6. Wpis w `AUDIT.md` z datą i wynikiem testu.
