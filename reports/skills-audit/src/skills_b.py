# -*- coding: utf-8 -*-
"""Katalog: 23 skille — dane merytoryczne (część B: pakiet własny Kowalski Skills)."""
from skills_a import SKILLS_A, EMIL, OWN, OWN_URL

OWN = "adrianmikigo-cloud/01"
OWN_URL = "https://github.com/adrianmikigo-cloud/01"
OWN_COMMIT = "8f6845b"

SKILLS_B = [
dict(
 key="strony-www", name="strony-www", category="Web Development", sub="Pełny workflow budowy strony",
 tags=["HTML5", "CSS3", "Vanilla JS", "one-page", "design system", "RWD", "formularze"],
 repo=OWN, repo_url=OWN_URL, path="skills/strony-www/SKILL.md", ver=OWN_COMMIT, license="MIT",
 role="Główny skill produkcyjny pod Twoje repozytorium",
 short="Kompletny workflow budowy nowoczesnej strony: stack, sekcje, design system, interakcje, RWD, jakość, wdrożenie.",
 purpose=("Jeden skill, który prowadzi od decyzji o stacku do wdrożonej strony. Domyślnie zakłada czysty HTML5 + CSS3 + "
          "Vanilla JS, definiuje standardowy szkielet plików, kolejność sekcji one-page, system tokenów CSS i checklistę interakcji."),
 funcs=[
  "Tabela decyzji o stacku: wizytówka/landing/portfolio → czysty HTML/CSS/JS; blog → Astro/11ty; sklep/dashboard → framework z uzasadnieniem.",
  "Standardowy szkielet projektu (`index.html`, `style.css`, `script.js`, `assets/`) i wymagany head dokumentu (lang, viewport, SEO, preconnect).",
  "Blueprint 7 sekcji one-page (navbar → hero 100svh → oferta → sekcje branżowe → statystyki → kontakt → footer) z gotowymi wymaganiami a11y.",
  "Design system: tokeny CSS (kolor akcentu, neutralne, radius, fonty), zasady typografii (`clamp`), kontrast ≥ 4.5:1, hover kart.",
  "Checklista 8 interakcji w Vanilla JS (sticky navbar, hamburger z ARIA, smooth scroll, reveal przez IntersectionObserver, liczniki, filtry, lightbox, walidacja formularza) z wzorem kodu.",
  "Responsywność mobile-first, 3 breakpointy, `100svh`, `prefers-reduced-motion`.",
  "Brama jakości przed oddaniem i odesłanie do `web-quality` oraz `web-deploy`.",
 ],
 caps=[
  "Najwyższa trafność dla Twojego stylu pracy: 23 projekty www w repo zbudowane dokładnie w tym schemacie.",
  "Wymusza spójność między projektami (te same tokeny, ten sam szkielet, ta sama kolejność sekcji).",
  "Zawiera realny, działający wzór IntersectionObserver i wymagania dostępności wplecione w instrukcje.",
  "Wyraźnie mówi, kiedy NIE używać frameworka — oszczędza czas ładowania.",
 ],
 lims=[
  "Brak wersji angielskiej treści (opis jest dwujęzyczny tylko w słowach kluczowych).",
  "Brak plików `references/` mimo zalecenia < 500 linii — na razie mieści się w 131 liniach.",
  "Nie obejmuje backendu, baz danych ani płatności (świadomie).",
  "Nie definiuje systemu komponentów dla wielu podstron (tylko wzorce one-page).",
  "Nie zawiera skryptów testowych — te są w `web-quality`.",
 ],
 tools=["Edytor kodu", "Przeglądarka", "Serwer HTTP do podglądu (`python3 -m http.server`)", "Git"],
 apis=["Brak kluczy. Opcjonalnie: Google Fonts, Unsplash, OpenStreetMap (iframe bez klucza)"],
 deps=["Brak zależności npm", "Opcjonalnie Node.js do `node --check`"],
 run=("/strony-www <brief> — np. „strona dla klubu sportowego, ciemny motyw, akcent czerwony”. "
      "Skill przechodzi 8 sekcji i zwraca szkielet + design system + interakcje; na końcu wskazuje `web-quality` i `web-deploy`."),
 examples=[
  "„Zrób stronę dla siłowni” — 8-krokowy workflow z gotowym hero 100svh i formularzem zapisów.",
  "„Dodaj sekcję z opiniami” — nowa sekcja + reveal + tokeny istniejącego projektu.",
  "„Tylko odśwież design” — zachowanie struktury HTML, wymiana tokenów i stylów komponentów.",
  "Zastosowanie realne: cała seria `www01`–`www30` w Twoim repo korzysta z tego schematu (m.in. `www03`, `www05`, `www21`).",
 ],
 prompt=("„Użyj skilla strony-www do zbudowania strony wizytówki dla lokalnej pracowni ceramiki. "
         "Czysty HTML/CSS/JS, ciemny motyw z akcentem terakoty, sekcje: hero, o pracowni, warsztaty, galeria, cennik, kontakt. "
         "Uwzględnij reveal przy scrollu i pełną dostępność formularza.”"),
 with_=[("web-quality", "audyt przed publikacją"), ("web-deploy", "publikacja"),
        ("animate", "ruch sekcji"), ("emil-design-eng", "podniesienie jakości detali"),
        ("mobile-native", "warstwa mobilna"), ("break-ui", "testy skrajnych treści")],
 docs="Dobra: konkretna, tabelaryczna, z wzorami kodu; brak plików referencyjnych i wersji EN.",
 metrics=dict(files=1, lines=131, words=833, code=3, tables=5, extras=[]),
 scores=dict(przydatnosc=10, mozliwosci=8, dokumentacja=7, wszechstronnosc=7, latwosc=9, automatyzacja=8, codzienna=10),
 why=dict(
  przydatnosc="Dokładnie odpowiada temu, co robisz w 23 katalogach `www` — najwyższa trafność w całym zestawie.",
  mozliwosci="Pełny cykl budowy strony, ale bez backendu i wielopodstronowych systemów.",
  dokumentacja="Zwięzła i praktyczna; mogłaby mieć `references/` z gotowymi blokami sekcji i wersję EN.",
  wszechstronnosc="Każdy statyczny projekt, niezależnie od branży.",
  latwosc="Wystarczy brief w jednym zdaniu.",
  automatyzacja="Powtarzalny szkielet = dobry kandydat na generator.",
  codzienna="Skill pierwszego wyboru przy nowym projekcie.",
 ),
),
dict(
 key="web-deploy", name="web-deploy", category="Web Development", sub="Publikacja: GitHub Pages i Vercel",
 tags=["GitHub Pages", "Vercel", "DNS", "404", "403", "CI/CD"],
 repo=OWN, repo_url=OWN_URL, path="skills/web-deploy/SKILL.md", ver=OWN_COMMIT, license="MIT",
 role="Skill publikacji i diagnozy hostingu",
 short="Wdraża statyczną stronę na GitHub Pages lub Vercel i diagnozuje 404/403, cache oraz domeny.",
 purpose=("Zamyka lukę między „kod gotowy” a „strona działa pod adresem”. Zawiera najczęstszą przyczynę awarii "
          "(Pages niez włączone), diagnostykę przez API, tabelę objawów i procedurę weryfikacji po publikacji."),
 funcs=[
  "Podgląd lokalny przez HTTP (ostrzeżenie przed `file://`).",
  "GitHub Pages krok po kroku: Settings → Pages → branch + folder, z czasem propagacji.",
  "Diagnoza przez API: `gh api repos/<owner>/<repo>/pages` i `--jq .has_pages`; rozpoznanie 403 przy braku `pages:write`.",
  "Struktura plików i ścieżki względne (przyczyna braku stylów na podstronach).",
  "Tabela 5 typowych błędów: objaw → przyczyna → poprawka.",
  "Vercel: import z GitHuba lub `npx vercel --prod`, darmowy TLS.",
  "Checklista weryfikacji po publikacji (incognito, twardy cache, konsola, 375 px, CTA, formularz).",
  "Domeny własne dla obu platform (CNAME/A, DNS).",
 ],
 caps=[
  "Najbardziej „ratunkowy” skill w zestawie — rozwiązuje realne 404/403 w minutach.",
  "Podaje weryfikację przez API zamiast klikania w UI.",
  "Uwzględnia Twoją rzeczywistą konfigurację: repo ma `has_pages: true` i publikuje katalogi `www*`.",
 ],
 lims=[
  "Brak sekcji o GitHub Actions, deploy preview i cache-busting na poziomie CI.",
  "Brak informacji o limitach (rozmiar repo 1 GB, limit Pages 1 GB, przepustowość 100 GB/mies.).",
  "Nie obejmuje innych hostów (Netlify, Cloudflare Pages, S3).",
  "Wymaga uprawnień zapisu do repo — w sesji agenta token może ich nie mieć (403).",
 ],
 tools=["git", "gh CLI", "Vercel CLI (opcjonalnie)", "Dostęp do ustawień repozytorium"],
 apis=["GitHub API (Pages, repo metadata)", "Vercel (konto + CLI/UI)"],
 deps=["`gh` lub przeglądarka", "Uprawnienia `pages:write` / admin repo do włączenia Pages"],
 run=("/web-deploy <cel> — np. „opublikuj www30 na Vercel”. Skill wybierze platformę, poda komendy i checklistę weryfikacji."),
 examples=[
  "„Strona zwraca 404 na github.io” — weryfikacja `has_pages` i włączenie Pages.",
  "„Podstrona nie ma stylów” — zamiana `/style.css` na `style.css`.",
  "„Chcę domenę własną dla www28” — rekordy DNS i konfiguracja w Pages.",
  "Zastosowanie realne: publikacja `/www01/`–`/www30/` z korzenia `main` w Twoim repo.",
 ],
 prompt=("„Użyj skilla web-deploy, aby opublikować katalog www30 na GitHub Pages pod adresem /www30/ "
         "i sprawdzić przez API, czy Pages jest włączone oraz czy index.html jest widoczny.”"),
 with_=[("strony-www", "budowa przed wdrożeniem"), ("web-quality", "audyt przed publikacją"),
        ("vercel (aplikacja)", "deploy z poziomu Arena"), ("web-quality", "weryfikacja po publikacji")],
 docs="Dobra: tabela błędów, komendy API, checklista; brak limitów i CI.",
 metrics=dict(files=1, lines=87, words=461, code=4, tables=7, extras=[]),
 scores=dict(przydatnosc=9, mozliwosci=7, dokumentacja=7, wszechstronnosc=6, latwosc=9, automatyzacja=9, codzienna=9),
 why=dict(
  przydatnosc="Każdy projekt kończy się publikacją — bez tego skillu agent utyka na 404.",
  mozliwosci="Dwie platformy, pełna diagnostyka podstawowa.",
  dokumentacja="Krótka, konkretna; brakuje limitów i CI.",
  wszechstronnosc="Tylko hosting statyczny.",
  latwosc="Jedno polecenie + komendy do wklejenia.",
  automatyzacja="Najwyższa — cały proces jest komendowy i weryfikowalny.",
  codzienna="Używany przy każdym wdrożeniu.",
 ),
),
dict(
 key="web-quality", name="web-quality", category="Web Development", sub="Audyt jakości przed publikacją",
 tags=["a11y", "SEO", "wydajność", "RWD", "walidacja", "checklist"],
 repo=OWN, repo_url=OWN_URL, path="skills/web-quality/SKILL.md", ver=OWN_COMMIT, license="MIT",
 role="Bramka jakości projektu",
 short="Checklista i audyt przed publikacją: kod, a11y, wydajność, SEO, RWD, interaktywność, treść.",
 purpose=("Uruchamiana na końcu każdego projektu: 7 obszarów kontroli z gotowymi skryptami (składnia JS, parser HTML, "
          "balans nawiasów CSS), checklistami a11y/SEO/wydajności oraz wymuszonym formatem raportu z priorytetami."),
 funcs=[
  "Trzy gotowe skrypty weryfikacyjne (bash + Python) do wklejenia: `node --check`, parser HTML, balans CSS.",
  "Checklista a11y: kontrast 4.5:1, `alt`, etykiety i `aria-live`, `aria-label` na ikonach, `:focus-visible`, kolejność tabulacji, `lang`, reduced motion.",
  "Wydajność: preconnect, ≤ 2 rodziny fontów, `loading=\"lazy\"`, brak zbędnych bibliotek, animacje tylko na `transform`/`opacity`.",
  "SEO: unikalny title/description, hierarchia nagłówków, Open Graph, robots/sitemap.",
  "RWD: brak poziomego scrolla przy 375 px, tap targets ≥ 44 px, tabele na mobile.",
  "Interaktywność i treść: linki do istniejących `id`, ESC/aria-expanded, walidacja formularzy, rok w stopce, brak lorem ipsum.",
  "Wymuszony format raportu: 🔴 blokuje / 🟡 warto / 🟢 kosmetyka — z naprawą blokerów od razu.",
 ],
 caps=[
  "Jedyny skill w zestawie, który realnie egzekwuje dostępność i SEO.",
  "Skrypty działają bez instalacji zależności — można je uruchomić w sandboxie Arena.",
  "Format raportu z priorytetami jest gotowy do wklejenia w zgłoszenie.",
 ],
 lims=[
  "Nie uruchamia Lighthouse ani axe — checklisty są manualne lub skryptowe w podstawowym zakresie.",
  "Brak automatycznego pomiaru Core Web Vitals i rozmiaru bundle’a.",
  "Brak kontroli bezpieczeństwa (CSP, nagłówki, formularze pod kątem spamu).",
  "Nie obejmuje testów na prawdziwym urządzeniu — częściowo pokrywa to `mobile-native`.",
 ],
 tools=["Node.js", "Python 3", "Przeglądarka", "Opcjonalnie Lighthouse"],
 apis=[], deps=["`node`, `python3` (skrypty w treści) — bez pakietów zewnętrznych"],
 run=("/web-quality <zakres> — np. „audyt www21”. Skill uruchamia skrypty, przechodzi 7 obszarów i zwraca tabelę priorytetów."),
 examples=[
  "„Sprawdź stronę przed publikacją” — raport z blokerami i gotowymi poprawkami.",
  "„Czy moje formularze są dostępne?” — kontrola etykiet, błędów i `aria-live`.",
  "„Dlaczego mam poziomy scroll na telefonie?” — sekcja RWD + poprawki.",
  "Zastosowanie realne: audyt każdego z 23 projektów `www*` przed deployem.",
 ],
 prompt=("„Użyj skilla web-quality do audytu www28/index.html: uruchom skrypty walidacyjne, sprawdź a11y, SEO, "
         "wydajność i RWD, a wynik podaj w tabeli 🔴/🟡/🟢 z konkretnymi poprawkami w plikach.”"),
 with_=[("strony-www", "projekt do audytu"), ("web-deploy", "po naprawie"),
        ("mobile-native", "problemy mobilne"), ("break-ui", "skrajne dane"),
        ("review-animations", "warstwa ruchu")],
 docs="Dobra: skrypty wielokrotnego użytku, checklisty, format raportu; brak automatyzacji Lighthouse.",
 metrics=dict(files=1, lines=102, words=613, code=1, tables=5, extras=[]),
 scores=dict(przydatnosc=9, mozliwosci=7, dokumentacja=8, wszechstronnosc=7, latwosc=9, automatyzacja=8, codzienna=9),
 why=dict(
  przydatnosc="Zamyka pętlę jakości — bez niego projekty idą na produkcję z błędami a11y.",
  mozliwosci="7 obszarów kontroli, ale bez pomiarów automatycznych.",
  dokumentacja="Skrypty i checklisty są konkretne i wykonalne.",
  wszechstronnosc="Każda strona statyczna.",
  latwosc="Jedno polecenie z zakresem.",
  automatyzacja="Skrypty walidacyjne można wpiąć do CI.",
  codzienna="Stały element końca projektu.",
 ),
),
]

SKILLS = SKILLS_A + SKILLS_B

WEIGHTS = dict(przydatnosc=0.25, mozliwosci=0.20, dokumentacja=0.15, wszechstronnosc=0.12,
               latwosc=0.10, automatyzacja=0.08, codzienna=0.10)

CRIT_LABELS = {
 "przydatnosc": "Przydatność",
 "mozliwosci": "Możliwości praktyczne",
 "dokumentacja": "Jakość dokumentacji",
 "wszechstronnosc": "Wszechstronność",
 "latwosc": "Łatwość użycia",
 "automatyzacja": "Potencjał automatyzacji",
 "codzienna": "Przydatność w codziennej pracy",
}

def overall(sk):
    return round(sum(sk["scores"][k] * w for k, w in WEIGHTS.items()), 1)

def simple_avg(sk):
    return round(sum(sk["scores"].values()) / len(sk["scores"]), 2)

for _s in SKILLS:
    _s["overall"] = overall(_s)
    _s["avg"] = simple_avg(_s)
    _s.setdefault("status", "aktywny")
