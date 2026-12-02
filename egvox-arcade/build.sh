#!/bin/sh
# One command: picture → events → score/foley → mux (−14 LUFS) → poster + storyboard + subtitles.
# Needs the Lemo-Opuscar library (github.com/lemomo-ai/lemo-opuscar). Set LIB if it lives elsewhere.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/root/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY=python3; [ -x "$LIB/.venv/bin/python" ] && PY="$LIB/.venv/bin/python"
cd "$LIB"
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 24 --workers 2 --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/egvox-arcade.mp4" 24 1 || sh "$HERE/tools/mux6.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/egvox-arcade.mp4"
node "$HERE/tools/srt.mjs" > "$HERE/subtitles_id.srt"
node core/render/still.mjs "$HERE" 3.8 9 18.4 30.6 47 51.9 73 75.4 85 114.1 125.6 131 139.4 149 153.6 161.5 168 184 --out "$HERE/storyboard/frames"
"$PY" "$HERE/tools/storyboard.py"
ffmpeg -y -loglevel error -ss 161.5 -i "$HERE/egvox-arcade.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
echo "done: $HERE/egvox-arcade.mp4"
