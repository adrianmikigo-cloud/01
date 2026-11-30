# KociewieTeraz.pl (`www20`) — Nowoczesny Kalendarz i Portal Wydarzeń (Baza `www18` + Emil Kowalski Skills)

Wersja **`www20`** powstała bezpośrednio na czystej bazie funkcjonalnej i danych **`www18`** — zachowując **100% funkcjonalności, struktury i autentycznie zescrapowanych danych, grafik oraz treści** (43 wydarzenia wyłącznie ze Starogardu Gdańskiego, Powiatu Starogardzkiego i Kociewia, 14 gmin, 41 lokalnych plakatów/zdjęć), przy jednoczesnym odświeżeniu warstwy wizualnej, czytelności czcionek, slidera, wyeksponowanego kalendarza oraz płynnych przejść wg pakietu **`emilkowalski/skills`**.

## Co ulepszono względem `www18`

1. **Maksymalna czytelność i widoczność tekstu (WCAG AAA / AA)**:
   - Zastąpienie ozdobnego szeryfu `Fraunces` krystalicznie czytelnym systemem bezszeryfowym **`Plus Jakarta Sans` + `Geist` + `Geist Mono` (`tabular-nums`)** z pełnym wsparciem polskich znaków (`latin-ext`).
   - Wysokokontrastowe powierzchnie i kolory tekstu zarówno w motywie Jasnym (`#09101D` na `#FFFFFF`), jak i Nocnym (`#F8FAFC` na `#131D2E`), wyraźne ramki daty/miejsca na kartach wydarzeń.
2. **Nowoczesny Slider 3D Najbliższych Wydarzeń (`js/slider.js`)**:
   - Talia plakatów 3D z subtelnym pochyleniem i połyskiem świetlnym pod kursorem (`pointer: fine`) oraz klikalnym podglądem kolejnego afiszu w głębi.
   - Kierunkowe przejścia WAAPI z maskowaniem szwu rozmyciem `blur(2.5px -> 0)` (`260ms cubic-bezier(0.23, 1, 0.32, 1)`), przeciąganie `1:1` z oporem *rubber-band* i progiem prędkości `> 0.11`, oraz natychmiastowe `0ms` na strzałkach klawiatury.
3. **Wyeksponowany Interaktywny Kalendarz Miesięczny z Agendą Dnia (`#kalendarz`)**:
   - Bezpośrednio widoczna na stronie głównej sekcja kalendarza łącząca 7-kolumnową siatkę miesiąca (z szybkimi skrótami `Listopad 2026`, `Grudzień 2026`, `Styczeń 2027`, `Luty 2027` i licznikami wydarzeń w każdym dniu) z interaktywnym panelem **Agendy Wybranego Dnia** po prawej stronie.
4. **Efektowne przejścia i detale wg `emilkowalski/skills`**:
   - Duplikowana warstwa `clip-path: inset(...)` na zakładkach kategorii (idealnie zsynchronizowana zmiana koloru tekstu z suwakiem),
   - Płynne przejścia WAAPI przy filtrowaniu kart, zmianie widoku i wyborze dnia w kalendarzu,
   - Asymetryczne krzywe na modalu i szufladzie *Vaul* (`cubic-bezier(0.32, 0.72, 0, 1)` + gest *drag-to-dismiss* `1:1`), powiadomienia *Sonner Toast*, pełna obsługa `prefers-reduced-motion` i brak `transition: all`.
