#!/bin/sh
# Trim silence off each user voice-over (assets/vo/voNN.mp3) → assets/vo/trim/voNN.wav (48 kHz mono) and print its length.
# The lengths go into VO in timeline.js (each VO block lasts at least that long).
set -e
D=$(cd "$(dirname "$0")/../assets/vo" && pwd); mkdir -p "$D/trim"
for f in "$D"/vo*.mp3; do n=$(basename "$f" .mp3)
  ffmpeg -y -loglevel error -i "$f" -af "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.05,areverse,aresample=48000" -ac 1 "$D/trim/$n.wav"
  printf "%s %.2f\n" "$n" "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$D/trim/$n.wav")"
done
