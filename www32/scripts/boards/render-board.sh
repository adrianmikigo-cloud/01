#!/usr/bin/env bash
# Render planszy informacyjnej 4:3 w rozdzielczości 4K (3840x2880).
#
# Użycie:
#   render-board.sh \
#     --photo  <jpg> \
#     --title  "Cysterski|Jarmark|Bożonarodzeniowy" \
#     --eyebrow "KOCIEWIE LIVE  ·  PELPLIN" \
#     --date    "13 GRUDNIA 2026  ·  NIEDZIELA" \
#     --hours   "9:00 – 15:00" \
#     --venue   "zespół pocysterski · centrum miasta" \
#     --badge   "WSTĘP WOLNY" \
#     --out     <jpg> [--variant left|panel]
#
# Skrypt jest deterministyczny: zdjęcia nie są generowane, typografia jest nakładana
# na siatce (marginesy, skala i kroje opisane w docs/BOARDS.md).
# Wymaga ImageMagick (convert) i czcionek DejaVu (Serif/Sans).

set -euo pipefail

W="${W:-3840}"
H="${H:-2880}"
# Skala współczynników projektowych (32 = 3,2x względem projektu 1200x900).
S="${S:-32}"
# Rozmiar linii tytułu w skali projektu (74 = domyślny).
title_size="${TITLE_SIZE:-74}"

variant="left"
photo=""
title=""
eyebrow="KOCIEWIE LIVE"
date_line=""
hours=""
venue=""
badge=""
out=""

px() { echo $(( $1 * S / 10 )); }

while [[ $# -gt 0 ]]; do
  case "$1" in
    --photo) photo="$2"; shift 2 ;;
    --title) title="$2"; shift 2 ;;
    --eyebrow) eyebrow="$2"; shift 2 ;;
    --date) date_line="$2"; shift 2 ;;
    --hours) hours="$2"; shift 2 ;;
    --venue) venue="$2"; shift 2 ;;
    --badge) badge="$2"; shift 2 ;;
    --out) out="$2"; shift 2 ;;
    --variant) variant="$2"; shift 2 ;;
    --title-size) title_size="$2"; shift 2 ;;
    *) echo "Nieznany argument: $1" >&2; exit 2 ;;
  esac
done

[[ -n "$photo" && -n "$title" && -n "$out" ]] || {
  echo "Wymagane: --photo, --title, --out (pozostałe opcjonalne)." >&2
  exit 2
}
command -v convert >/dev/null 2>&1 || { echo "Brak ImageMagick (convert)." >&2; exit 2; }
[[ -f "$photo" ]] || { echo "Nie ma zdjęcia: $photo" >&2; exit 2; }
mkdir -p "$(dirname "$out")"

IFS=' ' read -r SW SH < <(identify -format '%w %h\n' "$photo")
# Kadr 4:3: przycinamy boki symetrycznie, wysokość źródła zostaje zachowana.
CW=$(( SH * 4 / 3 ))
CW=$(( CW < SW ? CW : SW ))
COX=$(( (SW - CW) / 2 ))
base_tmp="${out}.base.jpg"
convert "$photo" -crop "${CW}x${SH}+${COX}+0" +repage -resize "${W}x${H}!" "$base_tmp"

lines=()
IFS='|' read -r -a title_lines <<< "$title"
for line in "${title_lines[@]}"; do
  [[ -n "$line" ]] && lines+=("$line")
done

if [[ "$variant" == "panel" ]]; then
  panel_y=$(px 540)
  l1="${lines[0]:-}"
  l2="${lines[1]:-}"
  convert "$base_tmp" \
    -fill '#f6f1e6' -draw "rectangle 0,${panel_y} ${W},${H}" \
    -stroke '#e0bd7c' -strokewidth $(px 4) -fill none \
    -draw "line 0,${panel_y} ${W},${panel_y}" \
    -gravity NorthWest \
    -font DejaVu-Sans-Bold -pointsize $(px 20) -fill '#8a6a2f' \
    -annotate +$(px 72)+$(px 582) "$eyebrow" \
    -font DejaVu-Serif-Bold -pointsize $(px 52) -fill '#14201b' \
    -annotate +$(px 72)+$(px 624) "$l1" \
    -annotate +$(px 72)+$(px 678) "$l2" \
    -stroke '#b99a5c' -strokewidth $(px 2) -fill none \
    -draw "line $(px 72),$(px 724) $(px 252),$(px 724)" \
    -stroke none \
    -font DejaVu-Sans-Bold -pointsize $(px 24) -fill '#14201b' \
    -annotate +$(px 72)+$(px 756) "$date_line" \
    -font DejaVu-Serif-Bold -pointsize $(px 30) -fill '#14201b' \
    -annotate +$(px 72)+$(px 792) "${hours:+$hours  ·  }$venue" \
    "${out}.tmp.jpg"
  if [[ -n "$badge" ]]; then
    convert "${out}.tmp.jpg" -fill '#14201b' -stroke none \
      -draw "roundrectangle $(px 850),$(px 578) $(px 1128),$(px 634) $(px 28),$(px 28)" \
      -stroke none -fill '#f6f1e6' -font DejaVu-Sans-Bold \
      -annotate +$(px 898)+$(px 596) "$badge" "$out"
  else
    mv "${out}.tmp.jpg" "$out"
  fi
else
  mask_tmp="${out}.mask.jpg"
  convert -size 1200x900 gradient:'#2a3831-#ffffff' -rotate -90 -resize "${W}x${H}!" "$mask_tmp"
  convert "$base_tmp" "$mask_tmp" -compose multiply -composite "${out}.sub.jpg"
  rm -f "$mask_tmp"

  args=(-gravity NorthWest -stroke '#0a1310' -strokewidth $(px 1))
  i=0
  for line in "${lines[@]}"; do
    y=$(( (186 + i * 82) * S / 10 ))
    args+=(-font DejaVu-Serif-Bold -pointsize $(px "$title_size") -fill '#f8f3e7' \
      -annotate +$(px 72)+${y} "$line")
    i=$((i + 1))
  done
  args+=(
    -stroke '#e0bd7c' -strokewidth $(px 3) -fill none
    -draw "line $(px 72),$(px 432) $(px 252),$(px 432)"
    -stroke none
    -stroke '#0a1310' -strokewidth $(px 1)
    -font DejaVu-Sans-Bold -pointsize $(px 26) -fill '#f2e6cd'
    -annotate +$(px 72)+$(px 478) "$date_line"
  )
  if [[ -n "$hours" ]]; then
    args+=(-font DejaVu-Serif-Bold -pointsize $(px 34) -fill '#e0bd7c'
      -annotate +$(px 72)+$(px 526) "$hours")
  fi
  args+=(-font DejaVu-Sans -pointsize $(px 24) -fill '#dfe6dd'
    -annotate +$(px 72)+$(px 574) "$venue")
  convert "${args[@]}" "${out}.sub.jpg" "${out}.tmp.jpg"
  if [[ -n "$badge" ]]; then
    convert "${out}.tmp.jpg" -fill '#e0bd7c' -stroke none \
      -draw "roundrectangle $(px 72),$(px 636) $(px 301),$(px 692) $(px 28),$(px 28)" \
      -stroke none -fill '#0a1310' -font DejaVu-Sans-Bold \
      -annotate +$(px 96)+$(px 652) "$badge" "$out"
  else
    mv "${out}.tmp.jpg" "$out"
  fi
fi

rm -f "$base_tmp" "${out}.sub.jpg" "${out}.tmp.jpg"
identify -format "%f %wx%h %b\n" "$out"
