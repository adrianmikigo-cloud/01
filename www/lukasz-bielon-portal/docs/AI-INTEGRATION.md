# Integracje AI i wideo — co jest gotowe, co wymaga kluczy

## Gotowe bez kluczy (0 zł)

### Lokalny silnik generatorów
`server/services/ai.js` → `localGenerate()` zwraca deterministyczne wyniki dla:
`tiktok-title`, `description`, `facebook-post`, `quote`, `poll`, `quiz`, `news`, `script`, `live-ideas`.

Endpoint: `POST /api/ai/generate`
```json
{ "tool": "script", "topic": "3 błędy w shortach", "tone": "dynamiczny", "language": "pl" }
```

### Generator memów
Canvas 2D w `client/src/pages/tools/MemeGenerator.jsx` — w pełni kliencki, bez wysyłania plików na serwer.

### Generator Shorts
- podgląd: `CanvasRenderingContext2D.drawImage()` z kadrowaniem 9:16,
- eksport: `canvas.captureStream(30)` + `MediaRecorder` → WebM (720×1280),
- miniatura: `canvas.toDataURL('image/jpeg')`.

## OpenAI (opcjonalnie)

1. Ustaw `OPENAI_API_KEY` i `OPENAI_MODEL` w `.env`.
2. `aiStatus()` zgłosi `provider: openai`, a panel generatorów pokaże aktywny model.
3. `generateAI()` wysyła `response_format: json_object`; błąd API zwraca HTTP 502 z komunikatem.
4. **Koszty**: zależne od cennika OpenAI i liczby tokenów. Lokalny tryb = 0 zł.

## Automatyczne napisy (Whisper) — plan integracji

1. Dodaj endpoint `POST /api/ai/transcribe` (multer: audio/wideo).
2. Wyślij plik do `https://api.openai.com/v1/audio/transcriptions` (model `whisper-1`) albo uruchom lokalnie `whisper.cpp`.
3. Zmapuj segmenty `start/end/text` na format `captions` w generatorze Shorts.
4. W UI: przycisk „Auto-napisy” → podgląd i ręczna korekta (już zaimplementowana).

**Koszt**: Whisper API płatne za minutę; lokalnie 0 zł + CPU/GPU.

## MP4/H.264 + audio — FFmpeg

Obecny eksport WebM jest bez audio. Docelowo:

```bash
npm i ffmpeg-static fluent-ffmpeg
```

Pipeline serwerowy:
1. `POST /api/render` przyjmuje: plik, start/end, listę napisów ASS/SRT, logo, szablon.
2. FFmpeg: `trim`, `crop=ih*9/16:ih`, `scale=1080:1920`, `subtitles`, `overlay` logo, `libx264 + aac`.
3. Zwróć `jobId`, status przez `GET /api/render/:id`, plik z `storage/renders`.

Przykładowa komenda:
```bash
ffmpeg -ss 00:00:03 -to 00:00:18 -i input.mp4 \
  -vf "crop=ih*9/16:ih,scale=1080:1920,subtitles=captions.srt" \
  -c:v libx264 -preset fast -crf 20 -c:a aac -movflags +faststart output.mp4
```

## Wykrywanie highlightów — opcje

- **Heurystyki lokalne**: ffmpeg `silencedetect`, `blackdetect`, analiza głośności (`astats`) → propozycje cięć.
- **AI**: transkrypcja + scoring hooków przez LLM (np. „oceń 0–10 potencjał viralowy fragmentu”).
- **Ważne**: wynik to propozycja, nie gwarancja zasięgu. W UI oznacz jako DEMO/DO WERYFIKACJI.

## Publikacja social media

- TikTok: Content Posting API (wymaga aplikacji developerskiej i audytu),
- Instagram: Graph API (Reels, konto profesjonalne),
- Facebook: Graph API (strony),
- YouTube: Data API v3 (upload + Shorts).

Nie implementujemy automatycznej publikacji bez tokenów użytkownika; przyciski w portalu prowadzą do legalnych stron platform.
