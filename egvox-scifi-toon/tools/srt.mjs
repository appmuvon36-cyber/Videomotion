// subtitles_en.srt from the caption timing in tl.js (speaker in brackets)
import { ALL_LINES, CAPTION } from '../tl.js';
const f = x => { const ms = Math.round(x * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
process.stdout.write(ALL_LINES.map((l, i) => `${i + 1}\n${f(l.t0)} --> ${f(l.t1 + .3)}\n[${l.sp}] ${CAPTION[l.id] || l.text}\n`).join('\n'));
