// subtitles_id.srt: command words (the subtitle of each game) + host cards (burned in, so listed under subtitles_<lang>.srt)
import { SEGS } from '../timeline.js';
const cues = [];
for (const s of SEGS) {
  if (s.k === 'game') cues.push({ t0: s.t0, t1: Math.min(s.t1, s.t0 + 1.6), text: s.cmd });
  if (s.k === 'stage') for (const c of s.cards) cues.push({ t0: s.t0 + c.a + .1, t1: s.t0 + c.b, text: c.txt });
  if (s.k === 'end') { cues.push({ t0: s.t0 + .5, t1: s.t0 + (s.t1 - s.t0) * .58 - .25, text: 'Pilih peranmu, lalu daftar di www.egvox.com.' }); cues.push({ t0: s.t0 + (s.t1 - s.t0) * .58 + 2.6, t1: s.t1, text: 'www.egvox.com · Download di Google Play & App Store' }); }
}
const f = x => { const ms = Math.round(x * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
process.stdout.write(cues.map((c, i) => `${i + 1}\n${f(c.t0)} --> ${f(c.t1)}\n${c.text}\n`).join('\n'));
