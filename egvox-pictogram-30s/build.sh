#!/bin/sh
# 30 s ad cutdown. One command: VO timing → picture (1080×1920) → events → score/foley/narration → mux (−14 LUFS) → storyboard, subtitles, poster.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/root/lemo-opuscar}; export LIB
PY=python3; [ -x "$LIB/.venv/bin/python" ] && PY="$LIB/.venv/bin/python"
"$PY" "$HERE/tools/make_c.py" "$HERE/../egvox-picto/assets/vo/trim" "$HERE/assets/vo/trim"   # 5 ad clips cut from the full narration
"$PY" -c "import json;d=json.load(open('$HERE/assets/vo/trim/dur.json'));open('$HERE/vo.js','w').write('window.VO_DUR = '+json.dumps(d)+';\n')"
node "$HERE/tools/cues.mjs" srt > "$HERE/subtitles_en.srt"
node "$HERE/tools/cues.mjs" > "$HERE/storyboard/times.json"
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 24 --workers 2 --size 1080x1920 --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/egvox-pictogram-30s.mp4" 24 1 || sh "$HERE/tools/mux6.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/egvox-pictogram-30s.mp4"
node core/render/still.mjs "$HERE" $("$PY" -c "import json;print(' '.join(str(x['t']) for x in json.load(open('$HERE/storyboard/times.json'))))") --size 1080x1920 --out "$HERE/storyboard/frames"
"$PY" "$HERE/tools/storyboard.py"
P=$("$PY" -c "import json;print([x['t'] for x in json.load(open('$HERE/storyboard/times.json')) if x['kind']=='join'][0])")
ffmpeg -y -loglevel error -ss "$P" -i "$HERE/egvox-pictogram-30s.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
echo "done: $HERE/egvox-pictogram-30s.mp4"
