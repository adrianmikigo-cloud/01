# Plan działania — dalszy rozwój galerii WUEBBE i Tła REKSIO

Dokument powstał po dokładnym, powtórnym audycie obu galerii (kod, dane, runtime).
Każda faza ma: cel, zadania, priorytet, wysiłek (S ≤ 2 h · M ≤ 1 dzień · L > 1 dzień),
ryzyko i kryterium akceptacji („done”). Kolejność faz = rekomendowana kolejność prac.

---

## 0. Stan zweryfikowany (punkt wyjścia)

Co audyt potwierdził na twardych danych:

| Obszar | Wynik |
|---|---|
| Zgodność danych z oryginalnymi stronami `reksio` | **100%** — kolejność, tytuły, opisy, grupy, pliki (52 WUEBBE + 45 video + 51 JPG) |
| Istnienie plików mediów w repo `reksio` | **wszystkie URL-e istnieją** (52 podglądy + 52 pełne MP4 + 52 okładki; 45 ruchomych + 51 grafik) |
| Test runtime (jsdom) | **29/29 PASS** — nawigacja, klawiatura, filtry, wyszukiwanie, empty-state, deep-link `#id`, fullscreen fallback, aria-live, przywracanie fokusu |
| Statyka | HTML/CSS/JS OK, brak `transition: all`, brak `ease-in`, czasy UI ≤260 ms |
| Kontrast WCAG AA | po poprawkach wszystkie pary ≥4,5:1 (REKSIO: osobny `--accent-deep #d92318` = 5,00:1 pod białe napisy) |
| Animacje/design | audyt 11 skilli (lista w `README.md`) — poprawione: choreografia nachodząca, prędkość gestu z ostatnich 120 ms, bug WAAPI `fill:forwards`, press-scale w normie |

Znane ograniczenia (świadome, adresowane w fazach niżej):

- Media ładowane są z GitHub Pages repo `reksio` (URL-e absolutne w `data.js`) — galerie działają niezależnie, ale zależą od tamtego hostingu.
- W sliderze odtwarzane są lżejsze pliki `podglad/*.mp4`; pełna jakość jest w przycisku pobierania.
- Silnik (`slider.js`, prawie cały `style.css`) istnieje w **dwóch kopiach** (po folderze) — ryzyko rozjazdu przy edycji tylko jednej.
- Brak testów na prawdziwym urządzeniu (iOS Safari fullscreen/gesty, VoiceOver) — test jsdom nie zastąpi hardware’u.

### Decyzje do podjęcia przed Fazą 1

| # | Decyzja | Opcje | Rekomendacja |
|---|---|---|---|
| D1 | W folderze `tla-i-tekstury/ruchome/` są **3 kompletne pliki spoza oryginalnej strony**: `tlo_combo_9x16`, `tlo_countdown_9x16`, `tlo_stamp_9x16` (MP4 + JPG + podgląd istnieją; strona deklaruje 45 ruchomych, folder ma 48) | a) dodać do galerii jako grupę „Ruchome” (45→48), b) zostawić poza galerią, c) usunąć z folderu | **(a) po obejrzeniu plików** — nazwy wyglądają na szablony WUEBBE; najpierw wizualna weryfikacja treści, potem publikacja. Koszt: dopisanie 3 wpisów do `data.js` generatorem (Faza 2) |
| D2 | Przyciski paczek ZIP z oryginalnych stron (pobieranie grup jako ZIP w przeglądarce) | a) przywrócić, b) nie przywracać (są pobierania pojedyncze) | **(a) w Fazie 3** — kod ZIP z oryginalnego `index.html` da się przenieść 1:1; to realna potrzeba przy 10–45 plikach |
| D3 | Jakość odtwarzania w sliderze | a) zostawić `podglad` (szybko), b) przełączać na pełne MP4 w fullscreenie, c) zawsze pełne | **(b) w Fazie 4** — pełne pliki ważą 1–10 MB; na słabszym łączu slider by się kręcił, ale w fullscreenie jakość ma znaczenie |
| D4 | Dwie kopie silnika | a) zostawić kopie + test synchronizacji, b) jeden generator budujący oba foldery, c) wspólny folder `../shared/` | **(a) teraz, (b) docelowo** — ścieżki w repo `reksio` (`projects/…` vs `media/grafika/…`) mają różną głębokość, więc wspólny `../shared` wymagałby różnych ścieżek względnych; generator eliminuje problem |

---

## Faza 1 — Publikacja na żywe adresy  [P0 · S]

**Cel:** galerie zastępują obecne strony pod oryginalnymi URL-ami.

1. Backup: w repo `reksio` utwórz gałąź/tag ze starymi `index.html` (powrót = 1 klik).
2. Skopiuj `index.html`, `style.css`, `slider.js`, `data.js`:
   - `wuebbe-animacje/` → `reksio/projects/wuebbe-animacje/`
   - `tla-i-tekstury/` → `reksio/media/grafika/tla-i-tekstury/`
3. Pozycja D1: jeśli zaakceptowana — dodaj 3 ruchome przed kopią (albo od razu po).
4. Bump cache: do linków CSS/JS dodaj `?v=72` (WUEBBE) / odpowiedni dla teł, żeby GitHub Pages nie serwował starych plików z cache CDN/przeglądarek.
5. Weryfikacja live: obie strony, strzałki, fullscreen (desktop), pobranie 1 MP4 i 1 JPG, siatka 375 px, konsola bez błędów.

**Done gdy:** live URL-e pokazują nowe galerie, stare wersje są odtwarzalne z taga, test z sekcji „Checklista wydania” przechodzi na produkcji.
**Ryzyko:** niskie (media bez zmian, absolutne URL-e działają z każdego adresu). Główne ryzyko: cache — dlatego krok 4 jest obowiązkowy.

## Faza 2 — Utrzymanie bez ręcznego przepisywania  [P0/P1 · M]

**Cel:** dodanie nowych rolek/teł = jedno polecenie, zero ryzyka rozjazdu kopii silnika.

1. **Generator `data.js`** (`scripts/generate-data.py`): czyta listingi plików z repo `reksio` (GitHub API jak w audycie) + mapę tytułów/opisów (osobny, mały plik źródłowy np. `content.json` per galeria), generuje `data.js` obu galerii. Nowe pliki w folderze → automatycznie pojawiają się w galerii (z tytułami-roboczymi do uzupełnienia).
2. **Test synchronizacji silnika**: skrypt/CI, który failuje, gdy `slider.js` w dwóch folderach się różni albo `style.css` różni się poza blokiem zmiennych akcentu.
3. **Test smoke w repo**: `tests/smoke.cjs` jest już dodany — dopiąć do checklisty wydania (i opcjonalnie GitHub Action: serwer statyczny + `node tests/smoke.cjs`, ~30 s).
4. **Wersjonowanie wydań**: przy każdej publikacji podnoś `?v=` w obu folderach jednocześnie; notka w `CHANGELOG.md` (1 linijka).

**Done gdy:** dodanie przykładowego MP4 do folderu w `reksio` + jedno polecenie = materiał w galerii z miniaturą, a ręczna edycja `slider.js` w jednym folderze jest wyłapywana przez test synchronizacji.
**Ryzyko:** średnie-niskie; generator nie zmienia runtime’u, tylko dane.

## Faza 3 — Funkcje użytkowe  [P1 · M]

**Cel:** domknąć luki względem starych stron i najczęstsze potrzeby użytkownika galerii.

1. **Paczki ZIP per grupa** (D2): przenieść sprawdzony, przeglądarkowy writer ZIP z oryginalnych stron; przyciski „Pobierz grupę (ZIP)” przy filtrach grup. *Done:* ZIP z grupą 93–102 wypakowuje się i zawiera 10 plików MP4.
2. **Ulubione**: gwiazdka przy materiale (localStorage), filtr „Ulubione” jako chip. Prywatne, bez konta. *Done:* ulubione przeżywają odświeżenie i są wspólną listą w obu galeriach (osobne klucze per galeria).
3. **Udostępnianie**: przycisk „Kopiuj link” (link z `#id` materiału jest już obsługiwany) + `navigator.share` gdzie dostępny.
4. **Tryb kinowy**: w fullscreenie automatyczne ukrywanie UI po 2,5 s bez ruchu myszy/palcem (pojawia się przy ruchu) — tylko `opacity`, zero animacji przy klawiaturze.
5. **Pomoc klawiatury**: przycisk `?` / ikonka otwierająca mały panel ze skrótami (dziś skróty są tylko w podpowiedzi, która znika po 9 s).

**Done gdy:** funkcje 1–3 działają w obu galeriach, test smoke przechodzi, brak regresji w gestach (przyciski nie łapią przeciągania).
**Ryzyko:** niskie–średnie (ZIP z 45 plików ≈ 100 MB w pamięci przeglądarki potrafi przyciąć słabsze telefony — limitować ZIP do grup ≤15 plików albo ostrzegać).

## Faza 4 — Jakość mediów i wydajność  [P1/P2 · M]

**Cel:** lepsza jakość tam, gdzie użytkownik patrzy długo (fullscreen), mniejsze transfery wszędzie indziej.

1. **Jakość w fullscreenie** (D3): po wejściu w fullscreen podmiana źródła wideo na pełny MP4 (z zachowaniem pozycji odtwarzania); wyjście = powrót do podglądu. *Done:* w fullscreenie resource to plik pełny, poza nim podgląd; brak przeskoku klatki >1 s na łączu domowym.
2. **Miniatury WebP/AVIF**: wygenerować obok JPG-ów w repo `reksio` (siatka + filmstrip to ~150 obrazów na stronę; JPG→WebP zwykle −30–50%). `data.js` dostaje pole `thumb` wskazujące WebP, poster zostaje JPG.
3. **Ambient crossfade**: dwie warstwy tła zamieniane w `opacity` zamiast twardego cięcia przy zmianie materiału (rzadki moment — budżet na delikatny ruch jest dozwolony).
4. **Oszczędzanie danych**: gdy `navigator.connection.saveData` lub wolne łącze (3G) — nie odtwarzaj wideo automatycznie, pokaż poster + duży przycisk play (komplementarnie do `prefers-reduced-motion`, które już to robi).

**Done gdy:** Lighthouse (FB/Performance) na siatce nie spada, fullscreen gra pełną jakością, przy `saveData` żaden MP4 nie startuje sam.
**Ryzyko:** średnie (podmiana źródła w trakcie odtwarzania — testować na prawdziwym telefonie, nie tylko w jsdom).

## Faza 5 — Dostępność i dopracowanie  [P2 · S/M]

1. **Test czytników ekranu**: VoiceOver (iOS/macOS) i NVDA (Windows) — przejść slider tylko klawiaturą/SR; zweryfikować ogłoszenia `aria-live` i etykiety filmstripa. Ewentualne korekty kolejności tabów (topbar → slider → filmstrip → filtry → siatka).
2. **Fokus w pseudo-fullscreenie**: pułapka fokusu (Tab nie ucieka za slider) dla trybu zastępczego na iPhone’ach.
3. **Test na prawdziwym urządzeniu** (checklista niżej) — jedyny element, którego nie da się zastąpić automatyzacją: gesty, fullscreen Safari, Safe-Area, obrót.

**Done gdy:** SR przechodzi całą ścieżkę „siatka → slider → pobranie” bez ślepych zaułków; iOS Safari odtwarza i przełącza materiały gestem.

## Faza 6 — Integracja i wzrost  [P2 · wg potrzeb]

1. **Linkowanie z serwisu REKSIO**: wpisy w menu/stronie głównej repo `reksio` prowadzące do obu galerii (dziś galerie linkują się tylko wzajemnie).
2. **OG/SEO**: statyczne strony GitHub Pages nie wygenerują meta per materiał — opcja: osobne, generowane strony HTML dla najpopularniejszych rolek (tylko jeśli pojawi się potrzeba udostępniania linków z podglądem w social mediach).
3. **Analityka**: wyłącznie prywatnościowa (np. self-hostowany Umami/Plausible) — które rolki/grupa pobierają się najczęściej. Decyzja właściciela danych; bez niej faza pomijana.

---

## Backlog (skrót)

| ID | Zadanie | Faza | Priorytet | Wysiłek |
|---|---|---|---|---|
| D1 | Decyzja: 3 ruchome spoza strony (combo/countdown/stamp) | 0/1 | P0 | S |
| 1.1 | Publikacja na `reksio` + tag backup + `?v=` | 1 | P0 | S |
| 2.1 | Generator `data.js` z listingu repo | 2 | P0 | M |
| 2.2 | Test synchronizacji kopii silnika + smoke w CI | 2 | P1 | S |
| 3.1 | ZIP paczek per grupa (przywrócenie) | 3 | P1 | M |
| 3.2 | Ulubione (localStorage) | 3 | P1 | S |
| 3.3 | Kopiuj link / Web Share | 3 | P2 | S |
| 3.4 | UI auto-hide w fullscreenie | 3 | P2 | S |
| 3.5 | Panel pomocy skrótów klawiatury | 3 | P2 | S |
| 4.1 | Pełne MP4 w fullscreenie (D3) | 4 | P1 | M |
| 4.2 | Miniatury WebP/AVIF | 4 | P2 | M |
| 4.3 | Ambient crossfade | 4 | P2 | S |
| 4.4 | Tryb oszczędzania danych | 4 | P2 | S |
| 5.1 | Testy SR (VoiceOver/NVDA) + fokus-trap pseudo-FS | 5 | P1 | M |
| 5.2 | Testy na prawdziwym urządzeniu | 5 | P0 | S |
| 6.1 | Linki z serwisu REKSIO do galerii | 6 | P2 | S |

## Checklista przed każdym wydaniem

**Automatycznie (musi być zielono):**
- [ ] `node --check` wszystkich plików JS
- [ ] Parser HTML (3 strony) + balans nawiasów CSS + brak `transition: all`
- [ ] Test runtime: `node tests/smoke.cjs` → 29 PASS, 0 FAIL
- [ ] Test synchronizacji `slider.js` (obie kopie identyczne)
- [ ] Kontrola danych: każdy URL z `data.js` istnieje w repo `reksio`

**Ręcznie na urządzeniu (przynajmniej przy zmianach w slidere/geście):**
- [ ] Telefon (prawdziwy): gest w lewo/prawo, flick, tap = play/pauza, pionowy scroll do siatki działa
- [ ] Fullscreen: wejście/wyjście, obrót, materiał dopasowany bez przycięcia (9:16 i 1:1)
- [ ] Klawiatura: `←/→/Spacja/F/Esc/Home/End`, widoczny fokus, fokus po filtrach nie znika
- [ ] 375 px i 1440 px: brak poziomego scrolla, tap-targety ≥44 px

## Czego świadomie NIE robić (anty-lista z audytu skilli)

- Animacji dla skrótów klawiatury i szybkiej nawigacji — częstotliwość 100+/dzień (gate `find-animation-opportunities`).
- Ciężkich bibliotek animacji „na zapas” — WAAPI/CSS wystarczą (skill `strony-www`: brak frameworków bez potrzeby).
- Autoplay z dźwiękiem, scroll-jackingu ani parallaxa na danych, które użytkownik czyta/pobiera.
- Kolejnych kopii silnika ręcznie — po Fazie 2 każda poprawka idzie przez generator/test synchronizacji.

## Rekomendowana kolejność startu

**D1 → Faza 1 (publikacja) → test na prawdziwym telefonie (5.2) → Faza 2 (generator) → Faza 3.1 (ZIP) → reszta wg backlogu.**
