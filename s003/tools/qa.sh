#!/usr/bin/env bash
# QA gotowego pliku: metadane + kontaktówka 12 klatek z MP4 (nie z silnika)
set -euo pipefail
cd "$(dirname "$0")/.."
FF=$(python3 -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
FILE="${1:-PRECIZION - W otchłani pustki (teledysk 1080p).mp4}"
mkdir -p build/qa
"$FF" -hide_banner -i "$FILE" 2>&1 | grep -E "Duration|Stream"
TIMES="3 14 22 50 62 88 106 125 145 168 200 215 240 247"
rm -f build/qa/*.png
for t in $TIMES; do "$FF" -y -hide_banner -loglevel error -ss "$t" -i "$FILE" -frames:v 1 "build/qa/f$(printf '%06.1f' $t).png"; done
ls build/qa
