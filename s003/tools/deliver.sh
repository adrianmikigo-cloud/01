#!/usr/bin/env bash
# Wersja dostawcza: lekkie odszumienie + korekta gamma + rozsądny bitrate.
set -euo pipefail
cd "$(dirname "$0")/.."
FF=$(python3 -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
OUT="PRECIZION - W otchłani pustki (teledysk 1080p).mp4"
DUR=$(python3 -c "import json;print(json.load(open('build/analysis.json'))['duration'])")
"$FF" -y -hide_banner -loglevel error -i build/video_silent.mp4 -i "PRECIZION - W otchłani pustki.mp3" \
  -map 0:v:0 -map 1:a:0 \
  -vf "hqdn3d=1.4:1.2:3:3,eq=gamma=1.07:contrast=1.03:saturation=1.05,format=yuv420p" \
  -c:v libx264 -preset slow -crf 23 -profile:v high -level 4.1 -tune film \
  -x264-params "keyint=60:min-keyint=30:ref=4:bframes=3:aq-mode=2" \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 256k -ar 48000 -ac 2 -t "$DUR" -movflags +faststart "$OUT"
ls -lh "$OUT"
