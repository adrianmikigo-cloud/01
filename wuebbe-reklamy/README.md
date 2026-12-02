# WUEBBE — 3 animowane reklamy

Trzy odrębne wersje motion-design 2.5D przygotowane **wyłącznie** z:

- `assets/Wuebbe-GmbH-1500x630.jpg`
- `assets/Logo_Wuebbe_weiss-1.png`

Nie użyto żadnych dodatkowych zdjęć, logotypów, napisów, sloganów ani zewnętrznych elementów graficznych. Światło, cząsteczki, refleksy i smugi są proceduralnymi efektami animacji. Logo nie było przerysowywane ani generowane — końcowe plansze wykorzystują oryginalny plik PNG, proporcjonalnie przeskalowany.

## Pliki wynikowe

1. `output/WUEBBE_01_CINEMATIC_PREMIUM_1920x1080.mp4`
2. `output/WUEBBE_02_DYNAMIC_ENERGY_1920x1080.mp4`
3. `output/WUEBBE_03_EPIC_LOGO_REVEAL_1920x1080.mp4`

## Parametry

- 1920 × 1080 px, 16:9
- 9 sekund
- 30 fps, progressive
- H.264 High, yuv420p, BT.709
- CRF 16, `+faststart`
- bez ścieżki dźwiękowej

## Przebieg

- **CINEMATIC PREMIUM:** ciemny start, stopniowe odsłonięcie zdjęcia, powolny cinematic zoom, delikatne cząsteczki i refleks; eleganckie przejście do czystej planszy logo.
- **DYNAMIC ENERGY:** szybki ingress zdjęcia, dynamiczny parallax, smugi, błyski i uderzenie światła; logo wjeżdża z prawej, a finał pozostaje na przygaszonej fotografii.
- **EPIC LOGO REVEAL:** spokojny początek, narastająca energia i zbieżne cząsteczki, centralna eksplozja światła, przestrzenny reveal oraz refleks logo.

## Reprodukcja

```bash
python -m pip install pillow numpy imageio-ffmpeg
python render_ads.py cinematic
python render_ads.py dynamic
python render_ads.py epic
```

Kontrola jakości: wszystkie trzy pliki przeszły pełne dekodowanie bez błędów. Końcowe logo pozostaje nieruchome; porównanie pikseli z oryginalnym PNG przed stratną kompresją H.264 potwierdza zachowanie grafiki i proporcji.