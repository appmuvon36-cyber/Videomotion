#!/bin/sh
# One command: VO timing → events → picture (1920×1080) → score/foley/narration → mux (−14 LUFS) → storyboard, subtitles, poster.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/root/lemo-opuscar}; export LIB
PY=python3; [ -x "$LIB/.venv/bin/python" ] && PY="$LIB/.venv/bin/python"
"$PY" "$HERE/tools/vo.py"                                   # assets/vo/V01…V17 → vo.js (no files = estimates)
node "$HERE/tools/cues.mjs" srt > "$HERE/subtitles_en.srt"
node "$HERE/tools/cues.mjs" > "$HERE/storyboard/times.json"
cd "$LIB"
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 24 --workers 2 --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/muxed.mp4" 24 2 || sh "$HERE/tools/mux6.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/muxed.mp4"
ffmpeg -y -loglevel error -i "$HERE/out/muxed.mp4" -c:v libx264 -preset veryfast -crf 21 -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/egvox-your-day-their-data.mp4"
node core/render/still.mjs "$HERE" $("$PY" -c "import json;print(' '.join(str(x['t']) for x in json.load(open('$HERE/storyboard/times.json'))))") --out "$HERE/storyboard/frames"
"$PY" "$HERE/tools/storyboard.py"
P=$("$PY" -c "import json;print([x['t'] for x in json.load(open('$HERE/storyboard/times.json')) if x['id']=='V01'][0])")
ffmpeg -y -loglevel error -ss "$P" -i "$HERE/egvox-your-day-their-data.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
echo "done: $HERE/egvox-your-day-their-data.mp4"
