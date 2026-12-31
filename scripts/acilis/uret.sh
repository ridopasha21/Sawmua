#!/usr/bin/env bash
# Kullanım: bash scripts/acilis/uret.sh /boş/çalışma/dizini
set -euo pipefail
dir=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$dir/../.." && pwd)
if [[ $# -ne 1 ]]; then echo "Boş bir çalışma dizini belirtin." >&2; exit 1; fi
mkdir -p "$1"
cd "$1"
if [[ -n $(find . -mindepth 1 -print -quit) ]]; then echo "Çalışma dizini boş olmalı." >&2; exit 1; fi
export OMP_NUM_THREADS=2
node "$dir/modeller.mjs"
convert "$root/ay.webp" -resize 1000x1000! -depth 8 gray:ay.gray
XDG_CONFIG_HOME="$PWD" inkscape "$root/assets/marka/logo-koyu.svg" -w 1432 -h 256 -o logo.png
convert logo.png -alpha extract -depth 8 gray:logo.gray
flags=(-O3 -ffast-math -march=native -std=c++17 -fopenmp)
g++ "${flags[@]}" "$dir/gok.cpp" -o gok
./gok > sky0
g++ "${flags[@]}" "$dir/film.cpp" -o film
film() {
  local w=$1 h=$2 ad=$3
  ./film "$w" "$h" 0 284 | ffmpeg -nostdin -y -loglevel warning -stats_period 5 -progress "$ad.log" \
    -f rawvideo -pixel_format rgb24 -video_size "${w}x${h}" -framerate 30 -i - \
    -vf "scale=$((w*4/5)):$((h*4/5)):flags=lanczos:out_color_matrix=bt709,format=yuv420p" \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -an -c:v libvpx-vp9 \
    -b:v 0 -crf 34 -threads 2 -row-mt 1 -cpu-used 4 -g 45 "$ad.webm"
  cp "$ad.webm" "$root/assets/acilis/$ad.webm"
}
film 1600 900 yatay
film 800 1600 dikey

# Aynı 285 kare; mobil/düşük donanım için H.264 hızlı başlangıç.
ffmpeg -nostdin -y -loglevel error -i "$root/assets/acilis/dikey.webm" \
  -vf scale=400:800 -c:v libx264 -preset fast -crf 25 -pix_fmt yuv420p \
  -movflags +faststart -an "$root/assets/acilis/dikey-hafif.mp4"
ffmpeg -nostdin -y -loglevel error -i "$root/assets/acilis/yatay.webm" \
  -vf scale=720:404 -c:v libx264 -preset fast -crf 25 -pix_fmt yuv420p \
  -movflags +faststart -an "$root/assets/acilis/yatay-hafif.mp4"
