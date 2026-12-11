# Ślad dźwięku

Niezależny, statyczny projekt Web Audio + Canvas 2D. Ma 10 efektów oraz generowaną lokalnie próbkę z możliwością pauzy i wznowienia. Nie wymaga instalowania zależności ani pliku audio.

Uruchom `python3 -m http.server 4190` w tym katalogu i otwórz adres serwera HTTP.

- `index.html` — interfejs i lista efektów
- `style.css` — wygląd i responsywność
- `js/audio-visualizer.js` — synteza próbki, odtwarzanie i analiza sygnału
- `js/audio-effects.js` — rysowanie dodatkowych efektów

Możliwe dalsze kroki: lokalny wybór pliku audio, ustawienia kolorów i czułości, tryb pełnoekranowy.
