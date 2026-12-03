#!/bin/sh
# One command: VO → timing → events → picture (16:9 and 9:16, 30 fps) → score/foley/narration → mux (−14 LUFS) → storyboard, subtitles, poster.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/root/lemo-opuscar}; export LIB
PY=python3
"$PY" "$HERE/tools/vo.py"
node "$HERE/tools/cues.mjs" srt > "$HERE/subtitles_en.srt"
node "$HERE/tools/cues.mjs" > "$HERE/storyboard/times.json"
cd "$LIB"
node core/render/events.mjs "$HERE"
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 2 --out "$HERE/out/video.mp4"
sh "$HERE/tools/mux6.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/muxed.mp4"
ffmpeg -y -loglevel error -i "$HERE/out/muxed.mp4" -c:v libx264 -preset veryfast -crf 21 -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/egvox-from-spec-to-dataset-16x9.mp4"
node core/render/video.mjs "$HERE" --fps 24 --workers 2 --q portrait=1 --size 1080x1920 --out "$HERE/out/video_p.mp4"
sh "$HERE/tools/mux6.sh" "$HERE/out/video_p.mp4" "$HERE/out/mix.wav" "$HERE/out/muxed_p.mp4"
ffmpeg -y -loglevel error -i "$HERE/out/muxed_p.mp4" -c:v libx264 -preset veryfast -crf 21 -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/egvox-from-spec-to-dataset-9x16.mp4"
node core/render/still.mjs "$HERE" $("$PY" -c "import json;print(' '.join(str(x['t']) for x in json.load(open('$HERE/storyboard/times.json'))))") --out "$HERE/storyboard/frames"
"$PY" "$HERE/tools/storyboard.py" 'EGVOX · From Spec to Dataset · Isometric Infographic (B2B) · 16:9' 'Verified vendor · talent catalog · reserved funds · capture · private storage · annotation · QA · package · enterprise'
ffmpeg -y -loglevel error -ss 6 -i "$HERE/egvox-from-spec-to-dataset-16x9.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
echo "done"
