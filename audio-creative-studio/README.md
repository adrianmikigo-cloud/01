# Ślad dźwięku — Creative Studio

Niezależny statyczny projekt bez zależności i backendu. Uruchom `python3 -m http.server 4200` w tym katalogu.

- Wbudowana próbka lub lokalny plik audio do 40 MB (dekodowany przez przeglądarkę).
- 10 efektów Canvas 2D z natychmiastowym podglądem.
- Plakat PNG 1080 × 1350 z obwiednią sygnału, tytułem i jedną z trzech palet.
- Klipy poziome 1280 × 720 lub pionowe 720 × 1280. Eksport z audio albo bez niego, do 30 s od początku nagrania. Format WebM albo MP4 zależnie od implementacji MediaRecorder; nagrywanie w czasie rzeczywistym.

Pliki audio i wyniki eksportu nie są wysyłane na serwer. Do wideo potrzebne są `MediaRecorder`, `canvas.captureStream()` i Web Audio. Pozostaw kartę aktywną podczas eksportu.

`js/audio-visualizer.js` obsługuje źródła i podgląd, `js/audio-effects.js` rysuje efekty, a `js/generators.js` obsługuje eksport. Oryginalne projekty `slad-dzwieku` i `signal-form` pozostają niezależne.
