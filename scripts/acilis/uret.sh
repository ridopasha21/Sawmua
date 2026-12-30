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
inkscape "$root/assets/marka/logo-koyu.svg" -w 1432 -h 256 -o logo.png
convert logo.png -alpha extract -depth 8 gray:logo.gray
g++ -O3 -ffast-math -fopenmp -std=c++17 "$dir/gok.cpp" -o gok
for i in 0 1 2 3; do ./gok "$i" > "sky$i"; done
g++ -O3 -ffast-math -march=native -fopenmp -std=c++17 "$dir/film.cpp" -o film
film() {
  local w=$1 h=$2 ad=$3
  {
    for i in 0 1 2 3; do ./film "$w" "$h" "$i" 0 31; done
    ./film "$w" "$h" 4 0 37
  } | ffmpeg -y -loglevel warning -f rawvideo -pixel_format rgb24 -video_size "${w}x${h}" -framerate 24 -i - \
    -vf "scale=$((w*2/3)):$((h*2/3)):flags=lanczos:out_color_matrix=bt709,format=yuv420p" \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -an -c:v libvpx-vp9 \
    -b:v 0 -crf 35 -threads 2 -row-mt 1 -cpu-used 4 -g 32 "$root/assets/acilis/$ad.webm"
}
film 1920 1080 yatay
film 960 1920 dikey
