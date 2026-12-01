#!/usr/bin/env bash
# Produkcja teledysku: 2 równoległe procesy -> segmenty -> sklejenie -> audio -> MP4
set -euo pipefail
cd "$(dirname "$0")/.."
FF=$(python3 -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
export NODE_OPTIONS=--max-old-space-size=1600
mkdir -p build/seg
TOTAL=$(python3 -c "import json;print(json.load(open('build/analysis.json'))['frames'])")
HALF=$(( (TOTAL + 1) / 2 ))
echo "klatki: $TOTAL  (segmenty: 0-$HALF, $HALF-$TOTAL)  ffmpeg: $FF"
node src/main.js render 0 "$HALF" build/seg/seg0.mp4 "$FF" &
P0=$!
node src/main.js render "$HALF" "$TOTAL" build/seg/seg1.mp4 "$FF" &
P1=$!
wait $P0 $P1
printf "file '%s'\n" "$PWD/build/seg/seg0.mp4" "$PWD/build/seg/seg1.mp4" > build/seg/list.txt
echo "== sklejenie =="
"$FF" -y -hide_banner -loglevel error -f concat -safe 0 -i build/seg/list.txt -c copy -movflags +faststart build/video_silent.mp4
DUR=$(python3 -c "import json;print(json.load(open('build/analysis.json'))['duration'])")
echo "== mux audio (długość utworu: ${DUR}s) =="
"$FF" -y -hide_banner -loglevel error -i build/video_silent.mp4 -i "PRECIZION - W otchłani pustki.mp3" \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -ar 48000 -ac 2 -t "$DUR" \
  -movflags +faststart "PRECIZION - W otchłani pustki (teledysk 1080p).mp4"
ls -lh "PRECIZION - W otchłani pustki (teledysk 1080p).mp4"
