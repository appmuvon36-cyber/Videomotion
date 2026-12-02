#!/bin/sh
# One command: voice timing → picture → events → score/foley/dialogue → mux (−14 LUFS) → poster, storyboard, subtitles.
# Needs the Lemo-Opuscar library (github.com/lemomo-ai/lemo-opuscar), Chrome, ffmpeg, Python (numpy, scipy, Pillow).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/root/lemo-opuscar}; export LIB
PY=python3; [ -x "$LIB/.venv/bin/python" ] && PY="$LIB/.venv/bin/python"
"$PY" "$HERE/tools/vo.py"                       # assets/vo/Lxx_*.mp3 → vo.js (timing + lip-sync); no files = estimates
cd "$LIB"
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 24 --workers 2 --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/bolt-learns-a-towel.mp4" 24 1 || sh "$HERE/tools/mux6.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/bolt-learns-a-towel.mp4"
node "$HERE/tools/srt.mjs" > "$HERE/subtitles_en.srt"
node "$HERE/tools/sb_times.mjs" > "$HERE/storyboard/times.json"
node core/render/still.mjs "$HERE" $("$PY" -c "import json;print(' '.join(str(x['t']) for x in json.load(open('$HERE/storyboard/times.json'))))") --out "$HERE/storyboard/frames"
"$PY" "$HERE/tools/storyboard.py"
P=$("$PY" -c "import json;print([x['t'] for x in json.load(open('$HERE/storyboard/times.json')) if x['id']=='s08b'][0])")
ffmpeg -y -loglevel error -ss "$P" -i "$HERE/bolt-learns-a-towel.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
echo "done: $HERE/bolt-learns-a-towel.mp4"
