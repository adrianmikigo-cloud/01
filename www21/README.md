# KOCIEWIE ARENA & EVENTS (`www21`) — Całkowity Redesign Wizualny (Modern Sports Magazine & Event Portal)

Kompletna metamorfoza wizualna i architektoniczna portalu wydarzeń dla Starogardu Gdańskiego, Powiatu Starogardzkiego i Kociewia — z zachowaniem **100% istniejących, zweryfikowanych wydarzeń (43), lokalizacji (14 gmin), plakatów, materiałów wideo i źródeł**.

## Kluczowe wyróżniki projektu `www21`

1. **Estetyka *Modern Sports Magazine & Visual-First Portal***:
   - Mniej długiego tekstu na stronie głównej, dominacja wielkoformatowych plakatów i zdjęć wydarzeń (`aspect-ratio: 4/4.5` oraz karty dwukolumnowe `16/9.4`).
   - Wyrazista typografia **DRUKOWANYMI LITERAMI** (`Oswald` + `Montserrat`) dla nagłówków, nazw wydarzeń i graficznych dat (`13 GRUDNIA 2026`), zestawiona z wygodnym do czytania fontem opisowym `Manrope` (pełne wsparcie polskich znaków `latin-ext`, lokalne zmienne pliki `.woff2`).
   - Asymetryczne układy kart (*Magazine Bento* w sekcji `NAJWAŻNIEJSZE WYDARZENIA` oraz dynamiczna siatka w pełnym katalogu).
2. **Dedykowane strony szczegółowe wydarzeń (`wydarzenia/<slug>.html` + `event.html`)**:
   - Każde z **43 wydarzeń** posiada własną, wygenerowaną statycznie stronę typu *Event Landing Page* z pełnymi znacznikami **Open Graph** (`og:title`, `og:description`, `og:image`, `og:url`, `og:type`), `twitter:card` oraz ustrukturyzowanymi danymi **Schema.org `Event` (JSON-LD)**.
   - Kompletny układ 10 sekcji: pełnoekranowe Hero z plakatem, wielki tytuł DRUKOWANYMI LITERAMI, graficzna data, lokalizacja, pełny opis i program, galeria zdjęć/wideo, karta najważniejszych informacji, odnośniki do zapisów/biletów/organizatora/mapy Google, panel udostępniania w social media oraz podobne wydarzenia.
3. **Rozbudowany system Social Media i Udostępniania (bez plików `.ICS`)**:
   - Całkowite usunięcie przycisku pobierania `.ICS` na rzecz natychmiastowego systemu udostępniania wydarzeń: **FACEBOOK**, **WHATSAPP**, **MESSENGER**, **TELEGRAM**, **SKOPIUJ LINK** (z potwierdzeniem Toast) oraz systemowego **Web Share API** na smartfonach.
   - Sekcja promocyjna **SOCIAL MEDIA** na stronie głównej (**INSTAGRAM**, **FACEBOOK**, **YOUTUBE**, **TIKTOK**) oraz osadzony odtwarzacz wideo YouTube (*click-to-play*).
4. **Mobile-First, WebP/AVIF i Czysty Kod**:
   - Projektowanie *Mobile-First* sprawdzone dla szerokości `360px`, `390px`, `430px`, `768px`, `1024px` i `1440px+` (wygodne menu mobilne typu hamburger, cele dotykowe `>= 44–50px`, brak poziomego przewijania).
   - Wszystkie 41 plakatów i zdjęć zoptymalizowane w formatach **AVIF** (`assets/avif/*.avif`) i **WebP** (`assets/webp/*.webp`) z fallbackiem `.jpg` w znacznikach `<picture>` oraz `loading="lazy"`.
   - Zero inline CSS (`style="..."`), zero `transition: all`, pełna obsługa `prefers-reduced-motion` i WCAG.
