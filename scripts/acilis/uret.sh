#!/usr/bin/env bash
# Kullanım: bash scripts/acilis/uret.sh /boş/çalışma/dizini
set -euo pipefail
dir=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$dir/../.." && pwd)
if [[ $# -ne 1 ]]; then echo "Boş bir çalışma dizini belirtin." >&2; exit 1; fi
mkdir -p "$1"
cd "$1"
if [[ -n $(find . -mindepth 1 -print -quit) ]]; then echo "Çalışma dizini boş olmalı." >&2; exit 1; fi
export OMP_NUM_THREADS="${OMP_NUM_THREADS:-6}"
node "$dir/modeller.mjs"
convert "$root/ay.webp" -resize 1000x1000! -depth 8 gray:ay.gray
inkscape "$root/assets/marka/logo-koyu.svg" -w 1432 -h 256 -o logo.png
convert logo.png -alpha extract -depth 8 gray:logo.gray
g++ -O3 -ffast-math -fopenmp -std=c++17 "$dir/gok.cpp" -o gok
./gok 0 > sky0
g++ -O3 -ffast-math -march=native -fopenmp -std=c++17 "$dir/aktarma.cpp" -o aktarma
film() {
  local w=$1 h=$2 ad=$3 bitrate=$4 maxrate=$5 bufsize=$6
  ./aktarma "$w" "$h" 0 221 2>"$ad-kadraj.csv" | ffmpeg -y -loglevel warning -f rawvideo -pixel_format rgb24 -video_size "${w}x${h}" -framerate 30 -i - \
    -vf "scale=iw:ih:out_color_matrix=bt709,format=yuv420p" \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -an -c:v libvpx-vp9 \
    -b:v 0 -crf 33 -threads 2 -row-mt 1 -cpu-used 5 -g 45 "$ad-master.webm"
  node "$dir/kadraj-kontrol.mjs" "$ad-kadraj.csv"
  # Önce üretim masterı, ardından hafif zamansal filtre ve ağ boyutu sınırı.
  ffmpeg -y -loglevel warning -i "$ad-master.webm" \
    -vf "hqdn3d=1.1:1.0:2.2:2.0,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -an -c:v libvpx-vp9 -b:v "$bitrate" -maxrate "$maxrate" -bufsize "$bufsize" -crf 36 -threads 4 -row-mt 1 -cpu-used 5 -g 45 "$root/assets/acilis/$ad.webm"
  cp "$ad-kadraj.csv" "$root/docs/acilis-kadraj-$ad.csv"
}
film 1280 720 yatay 2700k 3300k 5400k
film 640 1280 dikey 1500k 1900k 3000k
