// key frames for the storyboard: one per chosen shot, 65% into the shot
import { SHOTS } from '../tl.js';
const pick = ['s01a', 's01d', 's02', 's03b', 's03e', 's04a', 's04c', 's05a', 's05c', 's06a', 's06c', 's07a', 's07c', 's08b', 's08c', 's08d', 's08f', 's08h', 's09c', 's09d', 's10b', 's10e', 's11'];
const out = pick.map(id => { const s = SHOTS.find(x => x.id === id); const tt = s.t0 + (s.t1 - s.t0) * (id === 's04c' ? .5 : id === 's11' ? .8 : .65); return { id, t: +tt.toFixed(2), kind: s.kind, world: s.world, line: s.lines[0] ? `${s.lines[0].id} ${s.lines[0].sp}: ${s.lines[0].text}` : '' }; });
console.log(JSON.stringify(out));
