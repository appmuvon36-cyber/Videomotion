// timeline without a browser: `node tools/cues.mjs` → storyboard/times.json (key frames); `srt` → subtitles; `dur` → total
import fs from 'fs';
const here = new URL('..', import.meta.url).pathname;
globalThis.window = {}; for (const f of ['vo.js', 'cut.js']) new Function('window', fs.readFileSync(here + f, 'utf8'))(globalThis.window);
const film = await import(here + 'film.js');
film.setup(globalThis.window.VO_DUR || {});
const mode = process.argv[2];
const f = x => { const ms = Math.round(x * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
if (mode === 'srt') process.stdout.write(film.srtCues().map((c, i) => `${i + 1}\n${f(c.t0)} --> ${f(c.t1)}\n${c.text}\n`).join('\n'));
else if (mode === 'dur') console.log(film.DUR().toFixed(2));
else process.stdout.write(JSON.stringify(film.shots().map(s => ({ id: s.id, t: +(s.t0 + (s.t1 - s.t0) * .78).toFixed(2) }))));
