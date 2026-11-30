# KOCIEWIE PULSE · SPORT & EVENT MAGAZINE (`www22/`)

Całkowity redesign portalu wydarzeń regionu Kociewia w stylistyce **Modern Sports Magazine / Premium Event Portal / Visual-First Design**, zaprojektowany z obowiązkowym zastosowaniem pełnego pakietu skilli **Emila Kowalskiego** (`emil-design-eng`, `mobile-native`, `apple-design`, `gestures`, `animate`, `choreograph`, `animation-performance`, `break-ui`, `web-quality`).

## Kluczowe wyróżniki wdrożenia `www22/`

1. **Audyt i naprawa Mobile-Native wg Emila Kowalskiego**:
   - `viewport-fit=cover, interactive-widget=resizes-content` + dynamiczna synchronizacja `<meta name="theme-color">` z aktywnym motywem (`#06080d` / `#f4f6f9`) oraz obsługa stref bezpiecznych `env(safe-area-inset-*)`.
   - `font-size: 16px` na wszystkich polach `input`, `select` i `textarea` (całkowita eliminacja automatycznego przybliżania ekranu w iOS Safari).
   - `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation` na przyciskach/linkach oraz `user-select: none` wyłącznie na kontrolkach UI (tekst artykułów pozostaje w 100% zaznaczalny).
   - **100% reguł `:hover` zamkniętych w `@media (hover: hover) and (pointer: fine)`** — brak efektu „przyklejonego hovera” na ekranach dotykowych.
   - Dolne szuflady w stylu **Vaul** (`translate3d(0, 100%, 0)`, `cubic-bezier(0.32, 0.72, 0, 1)`) z prawdziwym śledzeniem palca `1:1` (*Pointer Capture*), tłumieniem gumowym przy przeciąganiu w górę oraz zamykaniem gestem o prędkości `velocity > 0.11`.
   - Przyklejony dolny dok akcji mobilnych (`.mobile-event-dock`) w strefie kciuka na podstronach wydarzeń.

2. **Wydajność kompozytora i animacje Emila Kowalskiego**:
   - **Zero inline CSS (`style="..."`)** w całym projekcie (zarówno statycznie w HTML, jak i dynamicznie w JS).
   - Zamiast kosztownej aktualizacji zmiennych CSS na `:root` podczas przewijania, paralaksa i wskaźniki używają izolowanych arkuszy `CSSStyleSheet` (`adoptedStyleSheets`) celujących bezpośrednio w `#heroParallaxBg` oraz `#categoryClipCopy`.
   - Duplikowane zakładki kategorii z płynnym odsłanianiem `clip-path: inset(...)` (`animate/RECIPES.md`).
   - Powiadomienia w stylu **Sonner** (`400ms ease`, `data-mounted="true"`).
   - Pełne wsparcie dostępności: `prefers-reduced-motion`, `prefers-reduced-transparency` oraz `prefers-contrast: more`.

3. **Typografia sportowo-magazynowa i daty DRUKOWANYMI LITERAMI**:
   - Lokalnie hostowane zmienne fonty `.woff2` (`latin` + `latin-ext`): **`Bebas Neue`**, **`Oswald`**, **`Montserrat`**, **`Inter`**, **`Manrope`**.
   - Nazwy wydarzeń, główne nagłówki oraz wielkoformatowe daty (`tabular-nums`) zawsze pisane **WIELKIMI LITERAMI**.

4. **43 dedykowane strony promocyjne wydarzeń + Social Media (bez `.ICS`)**:
   - Każde z 43 zweryfikowanych wydarzeń posiada statyczną stronę `wydarzenia/<id>.html` z kompletnymi tagami **Open Graph** (`og:title`, `og:description`, `og:image`, `og:url`, `og:type`) oraz `JSON-LD Event`.
   - Całkowicie usunięty eksport `.ICS`; wdrożone przyciski **FACEBOOK**, **WHATSAPP**, **MESSENGER**, **TELEGRAM**, **SKOPIUJ LINK** oraz **UDOSTĘPNIJ (WEB SHARE API)**.
