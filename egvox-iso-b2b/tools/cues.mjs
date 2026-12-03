// timeline without a browser: default → storyboard/times.json, `srt` → subtitles, `dur` → length
import fs from 'fs';
const here = new URL('..', import.meta.url).pathname;
globalThis.window = {}; globalThis.window.IMG = {}; new Function('window', fs.readFileSync(here + 'vo.js', 'utf8'))(globalThis.window);
const FM = await import(here + 'film.js'); FM.build(globalThis.window.VO_DUR || {});
const f = x => { const ms = Math.round(x * 1000); return `${String(Math.floor(ms / 3600000)).padStart(2, '0')}:${String(Math.floor(ms / 60000) % 60).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
const m = process.argv[2];
if (m === 'srt') process.stdout.write(FM.srt().map((c, i) => `${i + 1}\n${f(c.t0)} --> ${f(c.t1)}\n${c.text}\n`).join('\n'));
else if (m === 'dur') console.log(FM.DUR.toFixed(2));
else process.stdout.write(JSON.stringify(FM.keyTimes()));
