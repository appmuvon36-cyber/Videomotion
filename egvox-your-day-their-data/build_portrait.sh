#!/bin/sh
# 9:16 version of the full film (same timeline and mix as build.sh; run build.sh first).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/root/lemo-opuscar}; cd "$LIB"
node core/render/video.mjs "$HERE" --fps 24 --workers 2 --q portrait=1 --size 1080x1920 --out "$HERE/out/video_p.mp4"
sh "$HERE/tools/mux6.sh" "$HERE/out/video_p.mp4" "$HERE/out/mix.wav" "$HERE/out/muxed_p.mp4"
ffmpeg -y -loglevel error -i "$HERE/out/muxed_p.mp4" -c:v libx264 -preset veryfast -crf 21 -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/egvox-your-day-their-data-9x16.mp4"
echo "done portrait"
