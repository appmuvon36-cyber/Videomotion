// prints the caption cues and the storyboard key-frame times from the running page logic (no browser): re-evaluates film timing
import fs from 'fs'; import vm from 'vm';
const here = new URL('..', import.meta.url).pathname;
const win = {}; const ctx = { window: win, document: { getElementById: () => ({ getContext: () => ({}) }), createElement: () => ({ getContext: () => ({}) }) }, location: { search: '' }, URLSearchParams, Math, console };
ctx.window.document = ctx.document; vm.createContext(ctx);
for (const f of ['vo.js', 'cut.js', 'engine.js', 'pictos.js', 'film.js']) vm.runInContext(fs.readFileSync(here + f, 'utf8'), ctx);
const W = ctx.window, mode = process.argv[2];
const f = x => { const ms = Math.round(x * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
if (mode === 'srt') process.stdout.write(W.CUES.map((c, i) => `${i + 1}\n${f(c.t0)} --> ${f(c.t1)}\n${c.text}\n`).join('\n'));
else process.stdout.write(JSON.stringify(W.SHOTS.map(s => ({ kind: s.kind, vo: s.vo, t: +(s.t0 + (s.t1 - s.t0) * .7).toFixed(2) }))));
