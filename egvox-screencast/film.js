// "How EgvoX Works in 60 Seconds": timeline (VO lines → every beat hung on a spoken phrase), camera, Pix, cursor, UI state, sound events.
// Pure module (no DOM), so tools/cues.mjs can import it in node.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a)), ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; }, eo = x => 1 - (1 - clamp(x)) ** 3;
const back = (x, s = 1.7) => { x = clamp(x) - 1; return x * x * ((s + 1) * x + s) + 1; };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const whip = x => { x = clamp(x); return x < .5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2; };
export const BPM = 100, B = 60 / BPM;

export const VO = {
  S01: "Here's how EgvoX works, in sixty seconds.",
  S02: 'Sign up and choose your role: Video Contributor, Data Annotator, or QA Specialist.',
  S03: "Build your capability profile: what you can record, your camera, head or chest mounted, and when you're available. No public prices, ever.",
  S04: 'Vendors find you and send a private offer, with scope, deadline and acceptance criteria. The funds are reserved before you start.',
  S05: 'Accept the offer, confirm the agreement, and your Work Order is live.',
  S06: 'Record to the capture spec, and upload privately. Every file is checksummed and checked by QA.',
  S07: 'Accepted units turn into earnings on your dashboard, paid out in US dollars or rupiah.',
  S08: 'Your day, recorded. Your skills, rewarded. Join at www.egvox.com, and follow us at @egvox.robotics.',
};
const CAP = { S08: 'Your day, recorded. Your skills, rewarded. Join at www.egvox.com · follow @egvox.robotics' };
const CHAP = { S02: ['01', 'Sign up'], S03: ['02', 'Your profile'], S04: ['03', 'Private offer'], S06: ['04', 'Record & upload'], S07: ['05', 'Get paid'] };
const WIPE = new Set(['S03', 'S04', 'S06', 'S07']);
const estimate = id => VO[id].split(/\s+/).length / 2.6 + .3;

export let DUR = 60, SECS = [], EV = [], SUBS = [];
const T = {};
const sec = id => SECS.find(s => s.id === id);
export const wt = (id, ph, off = 0) => { const s = sec(id); const i = VO[id].indexOf(ph); if (i < 0) throw new Error(`"${ph}" not in ${id}`); return s.vo + s.d * i / VO[id].length + off; };
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });
function typing(t0, text, cps = 12, seed = 1) { const out = []; let t = t0; for (let i = 0; i < text.length; i++) { const r = hash(seed * 31 + i * 7.3); t += (1 / cps) * (.55 + r * .9); out.push(t); ev(t, 'key', { v: .6 + r * .4 }); } return out; }
const typed = (TT, s, t) => { let n = 0; while (n < TT.length && TT[n] <= t) n++; return s.slice(0, n); };

// ───────── camera: [cx, cy, z] keys; `to` may be a function of the anchor lookup A → [x, y, z]
const MOVES = []; const CAM0 = [960, 549, 1.0];
const EASE = { eio, ss, eo, whip };
const cam = (t0, d, to, e = 'eio') => MOVES.push({ t0, d, to, e });
const cut = (t, to) => MOVES.push({ t0: t, d: 1e-3, to, e: 'eio' });
export function camAt(t, A) {
  let v = CAM0.slice(); v[2] = Math.log(v[2]);
  for (const m of MOVES) { if (t <= m.t0) break; const to = typeof m.to === 'function' ? m.to(A) : m.to; if (!to) continue;
    const p = EASE[m.e]((t - m.t0) / m.d); v = [lerp(v[0], to[0], p), lerp(v[1], to[1], p), lerp(v[2], Math.log(to[2]), p)]; }
  return [v[0] + Math.sin(t * .7) * 1.2, v[1] + Math.sin(t * .53 + 1) * .9, Math.exp(v[2])];
}
let PORT = false; export const setPortrait = b => { PORT = b; };
const on = (key, z, dx = 0, dy = 0, fy = .5) => A => { const p = A(key, .5, fy); const k = PORT ? .3 : 1; return p ? [p.x + dx * k, p.y + dy * k, z] : null; };

// ───────── Pix (segments over anchors) and the cursor
const at = (key, fx = .5, dx = 0, dy = 0) => A => { const p = A(key, fx, 0); return p ? { x: p.x + dx, y: p.y + dy } : null; };
class Actor {
  constructor() { this.segs = []; this.jumps = []; }
  stand(t0, t1, pos, o = {}) { this.segs.push({ k: 'stand', t0, t1, pos, ...o }); return this; }
  walk(t0, t1, a, b, o = {}) { for (let t = t0 + .06; t < t1; t += .12) ev(t, 'step'); this.segs.push({ k: 'walk', t0, t1, a, b, ...o }); return this; }
  jump(t0, t1, a, b, h = 90, o = {}) { this.jumps.push({ t0, t1 }); ev(t0 - .02, 'jump'); ev(t1, 'land', { v: o.big ? 1 : .6 }); this.segs.push({ k: 'jump', t0, t1, a, b, h, ...o }); return this; }
  hide(t0, t1) { this.segs.push({ k: 'hide', t0, t1 }); return this; }
  seg(t) { let s = null; for (const x of this.segs) { if (x.t0 <= t && t < x.t1) return x; if (x.t0 <= t) s = x; } return s; }
  eval(t, A) {
    const s = this.seg(t); if (!s || s.k === 'hide') return null;
    const P = f => typeof f === 'function' ? f(A) : f;
    let pos, legs = 'stand', flip = s.flip || false, sq = 0, arms = s.arms || 'down', eyes = 'n';
    if (s.k === 'stand') pos = P(s.pos);
    if (s.k === 'walk') { const a = P(s.a), b = P(s.b); if (!a || !b) return null; const p = ss(seg(t, s.t0, s.t1)); pos = { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p) }; legs = Math.floor(t * 9) % 2 ? 'walkA' : 'walkB'; flip = b.x < a.x; }
    if (s.k === 'jump') { const a = P(s.a), b = P(s.b); if (!a || !b) return null; const p = seg(t, s.t0, s.t1), ap = Math.min(a.y, b.y) - s.h, cy = 2 * ap - (a.y + b.y) / 2;
      pos = { x: lerp(a.x, b.x, p), y: (1 - p) ** 2 * a.y + 2 * (1 - p) * p * cy + p * p * b.y }; legs = 'tuck'; flip = b.x < a.x - 2; arms = 'up'; sq = p < .5 ? -.2 * (1 - p * 2) : -.1 * (p * 2 - 1); }
    if (!pos) return null;
    for (const j of this.jumps) { if (t >= j.t0 - .12 && t < j.t0) sq = Math.max(sq, .26 * ss(seg(t, j.t0 - .12, j.t0))); if (t >= j.t1 && t < j.t1 + .22) { const k = seg(t, j.t1, j.t1 + .22); sq = .32 * (1 - k) * Math.cos(k * 7); } }
    if (s.k === 'stand' && !s.still) { const bp = ((t % B) + B) % B; if (bp < .12) sq += .06 * Math.sin(bp / .12 * Math.PI); }
    const bl = Math.floor(t / 2.7), bt = t - bl * 2.7 - hash(bl * 3.7) * 2; if (bt > 0 && bt < .1) eyes = 'blink';
    if (s.eyes) { const e = typeof s.eyes === 'function' ? s.eyes(t) : s.eyes; if (e && !(eyes === 'blink' && ['n', 'l', 'r'].includes(e))) eyes = e; }
    if (typeof arms === 'function') arms = arms(t);
    const cam = typeof s.cam === 'function' ? s.cam(t) : (s.cam || 'head');
    return { x: Math.round(pos.x / 3.5) * 3.5, y: pos.y, px: s.px || 7, flip, sq, legs, arms, eyes, cam, op: s.op ? s.op(t) : 1, shadow: s.k === 'jump' ? 0 : 1 };
  }
}
class Cursor {
  constructor() { this.moves = []; this.clicks = []; this.vis = []; }
  show(t0, t1) { this.vis.push([t0, t1]); return this; }
  move(t0, t1, to, arc = 40) { this.moves.push({ t0, t1, to, arc }); return this; }
  click(t) { this.clicks.push(t); ev(t, 'click'); return this; }
  eval(t, A) {
    let op = 0; for (const [a, b] of this.vis) op = Math.max(op, Math.min(seg(t, a, a + .15), 1 - seg(t, b - .2, b))); if (op <= 0) return null;
    let p = null, prev = null;
    for (const m of this.moves) { const to = typeof m.to === 'function' ? m.to(A) : m.to; if (!to) continue; if (t < m.t0) break;
      if (!prev) { p = to; prev = to; continue; }
      const k = seg(t, m.t0, m.t1), e = eio(k), from = prev, dx = to.x - from.x, dy = to.y - from.y, L = Math.hypot(dx, dy) || 1;
      p = { x: lerp(from.x, to.x, e) - dy / L * m.arc * Math.sin(Math.PI * e), y: lerp(from.y, to.y, e) + dx / L * m.arc * Math.sin(Math.PI * e) };
      prev = k >= 1 ? to : from; if (k < 1) break; }
    if (!p) return null;
    let sc = 1, ring = 0; for (const c of this.clicks) { if (t >= c && t < c + .1) sc = .82; if (t >= c && t < c + .45) ring = seg(t, c, c + .45); }
    return { ...p, op, sc, ring };
  }
}
const pt = (x, y) => () => ({ x, y });
const ctr = (key, fx = .5, fy = .5) => A => { const p = A(key, fx, fy); return p ? { x: p.x, y: p.y } : null; };

let PIX, CUR, TY = {};
export function build(durs = {}) {
  EV = []; SUBS = []; MOVES.length = 0; SECS = [];
  // sections on the beat grid
  let t = 0;
  for (const id of Object.keys(VO)) {
    const d = durs[id] ?? estimate(id), lead = id === 'S01' ? 1.4 : WIPE.has(id) ? .8 : .35, tail = id === 'S08' ? 3.4 : .45;
    const beats = Math.ceil((lead + d + tail) / B - 1e-6); SECS.push({ id, t0: t, t1: t + beats * B, vo: t + lead, d }); t += beats * B;
  }
  DUR = t;
  for (const s of SECS) { ev(s.vo, 'vo', { id: s.id, d: +s.d.toFixed(3) }); ev(s.t0, 'section', { id: s.id }); if (WIPE.has(s.id)) ev(s.t0, 'wipe'); }
  // captions: sentences, max ~70 chars per pill
  for (const s of SECS) { const text = CAP[s.id] || VO[s.id]; const parts = splitCap(text), tot = parts.reduce((a, p) => a + p.length, 0); let c = s.vo;
    parts.forEach(p => { const d = s.d * p.length / tot; SUBS.push({ t0: c - .05, t1: c + d + .3, text: p }); c += d; }); }
  SUBS.forEach((q, i) => { const nx = SUBS[i + 1]; if (nx) q.t1 = Math.min(q.t1, nx.t0); q.t1 = Math.max(q.t1, Math.min(q.t0 + 1.8, nx ? nx.t0 : DUR)); });

  PIX = new Actor(); CUR = new Cursor();
  const S1 = sec('S01'), S2 = sec('S02'), S3 = sec('S03'), S4 = sec('S04'), S5 = sec('S05'), S6 = sec('S06'), S7 = sec('S07'), S8 = sec('S08');

  // ═══ S01 — window floats in, Pix drops onto the onboarding title
  T.winIn = .25; ev(.25, 'winopen');
  T.drop = S1.vo + S1.d * .55; T.land = T.drop + .45; ev(T.land, 'hit');
  cam(0, 1.2, [960, 549, 1.0], 'ss'); cam(S1.vo - .2, 1.6, on('title', 1.45, 0, 40), 'eio');
  PIX.hide(0, T.drop).jump(T.drop, T.land, at('title', .82, 0, -300), at('title', .82), 10, { big: true })
    .stand(T.land, S2.vo + .2, at('title', .82), { eyes: t => t < T.land + .5 ? 'wide' : 'd' });
  // ═══ S02 — personas picked word by word
  const P = [['Video Contributor', 'p0'], ['Data Annotator', 'p1'], ['QA Specialist', 'p2']];
  T.pick = P.map(([ph]) => wt('S02', ph) + .05);
  cam(S2.vo - .1, 1.1, on('p1', 1.3, 0, 30), 'eio');
  CUR.show(S2.vo, S2.t1 - .1).move(S2.vo, S2.vo, pt(1500, 980));
  let prev = at('title', .82);
  P.forEach(([, k], i) => { CUR.move(T.pick[i] - .45, T.pick[i] - .05, ctr(k, .15, .5)).click(T.pick[i]); ev(T.pick[i] + .02, 'chip');
    PIX.jump(T.pick[i] + .02, T.pick[i] + .38, prev, at(k, .86), 70).stand(T.pick[i] + .38, i < 2 ? T.pick[i + 1] + .02 : S3.t0, at(k, .86), { eyes: 'd' }); prev = at(k, .86); });
  T.submit = S2.t1 - .45; CUR.move(T.submit - .45, T.submit - .05, ctr('submit')).click(T.submit);
  // ═══ S03 — capability profile
  cut(S3.t0 + .4, on('act0', 1.25, 330, 160));
  const c = { act: wt('S03', 'what you can record'), dev: wt('S03', 'your camera'), head: wt('S03', 'head'), chest: wt('S03', 'chest mounted'), av: wt('S03', "when you're available"), np: wt('S03', 'No public prices') };
  T.cap = c;
  CUR.show(S3.vo - .3, S3.t1 - .2).move(S3.vo - .3, S3.vo - .3, pt(1300, 900))
    .move(c.act - .4, c.act - .05, ctr('act0')).click(c.act).move(c.act + .15, c.act + .45, ctr('env1')).click(c.act + .5)
    .move(c.dev - .4, c.dev - .05, ctr('dev1')).click(c.dev).move(c.head - .4, c.head - .05, ctr('mnt0')).click(c.head)
    .move(c.chest - .35, c.chest - .05, ctr('mnt1')).click(c.chest).move(c.av - .4, c.av - .05, ctr('hours', .3)).click(c.av);
  TY.hours = typing(c.av + .15, '20', 7, 4);
  T.save = c.np + .9; CUR.move(T.save - .45, T.save - .05, ctr('save')).click(T.save); ev(T.save + .1, 'chime');
  cam(c.head - .5, .8, on('mnt0', 1.55, 140, 0), 'eio'); cam(c.av - .4, .8, on('hours', 1.4, 160, -20), 'eio');
  cam(c.np - .25, .7, on('save', 1.25, -360, -120), 'eio');
  PIX.hide(S3.t0, c.dev).jump(c.dev, c.dev + .4, at('mnt0', .5, 0, -260), at('mnt0', .5), 10).stand(c.dev + .4, c.chest, at('mnt0', .5), { eyes: 'd', cam: 'head' })
    .jump(c.chest, c.chest + .35, at('mnt0', .5), at('mnt1', .5), 50, { cam: 'chest' }).stand(c.chest + .35, c.np, at('mnt1', .5), { eyes: 'u', cam: 'chest' })
    .jump(c.np, c.np + .45, at('mnt1', .5), at('save', .5), 120, { cam: 'chest' }).stand(c.np + .45, S4.t0, at('save', .5), { cam: 'chest', eyes: t => t > T.save ? 'happy' : 'd', arms: t => t > T.save + .1 ? 'up' : 'down' });
  // ═══ S04 — private offer
  T.toast = S4.vo - .25; ev(T.toast, 'notify');
  T.navOff = wt('S04', 'send a private offer') - .1; ev(T.navOff + .05, 'whoosh');
  cut(S4.t0 + .4, on('bell', 1.5, -220, 70)); cam(T.navOff, .45, on('offer', 1.18, 0, -20), 'whip');
  CUR.show(S4.vo, S5.t0 + .2).move(S4.vo, S4.vo, pt(1450, 520)).move(T.navOff - .45, T.navOff - .05, ctr('toast', .5, .5)).click(T.navOff);
  const o = { scope: wt('S04', 'scope'), dead: wt('S04', 'deadline'), acc: wt('S04', 'acceptance criteria'), res: wt('S04', 'funds are reserved') };
  T.off = o; T.spot = o.res - .15; T.spotEnd = Math.min(S4.t1 - .1, o.res + 2.2); ev(o.res - .55, 'silence', { d: .5 }); ev(T.spot, 'freeze');
  cam(o.res - .3, .9, on('reserved', 1.9, -60, 30), 'eio'); cam(T.spotEnd, .6, on('offer', 1.18, 0, -20), 'eio');
  PIX.hide(S4.t0, T.toast).stand(T.toast, T.navOff + .1, at('toast', .2, 0, 0), { px: 5, eyes: 'happy', still: true })
    .jump(T.navOff + .25, T.navOff + .7, at('o-scope', .2, 0, -200), at('o-scope', .2), 10)
    .stand(T.navOff + .7, o.dead, at('o-scope', .2), { eyes: 'd' }).jump(o.dead, o.dead + .35, at('o-scope', .2), at('o-dead', .3), 60).stand(o.dead + .35, o.acc, at('o-dead', .3), { eyes: 'd' })
    .jump(o.acc, o.acc + .35, at('o-dead', .3), at('o-acc', .3), 60).stand(o.acc + .35, o.res, at('o-acc', .3), { eyes: 'd' })
    .jump(o.res, o.res + .5, at('o-acc', .3), at('reserved', .5), 110).stand(o.res + .5, S5.t0 + .4, at('reserved', .5), { eyes: 'happy', arms: 'up' });
  // ═══ S05 — accept → agreement → Work Order
  const a = { acc: wt('S05', 'Accept the offer') + .15, conf: wt('S05', 'confirm the agreement') + .2, wo: wt('S05', 'Work Order is live') - .1 };
  T.acc = a; ev(a.acc + .05, 'pop'); ev(a.conf - .3, 'pop'); ev(a.wo + .1, 'success');
  CUR.show(S5.t0, S5.t1).move(a.acc - .5, a.acc - .05, ctr('accept')).click(a.acc).move(a.conf - .1, a.conf + .3, ctr('confirm', .1)).click(a.conf + .35)
    .move(a.wo - .45, a.wo - .05, ctr('openwo')).click(a.wo);
  cam(a.acc - .6, .6, on('accept', 1.45, 160, -80), 'eio'); cam(a.conf - .35, .5, on('agree', 1.3, 0, 0), 'eio'); cam(a.wo + .2, .6, on('wo', 1.35, 0, 0), 'eio');
  PIX.stand(S5.t0 + .4, a.wo + .35, at('reserved', .5), { eyes: t => t < a.conf ? 'd' : 'u' })
    .jump(a.wo + .35, a.wo + .8, at('reserved', .5), at('wo', .7), 90, { big: true }).stand(a.wo + .8, S6.t0, at('wo', .7), { eyes: 'happy', arms: t => Math.floor(t * 3) % 2 ? 'up' : 'wave' });
  // ═══ S06 — capture spec, private upload
  const u = { ack: wt('S06', 'capture spec') + .1, up: wt('S06', 'upload privately'), sha: wt('S06', 'checksummed'), qa: wt('S06', 'checked by QA') };
  u.p0 = u.up + .25; u.p1 = Math.min(u.sha - .1, u.p0 + 2.6); T.up = u;
  cut(S6.t0 + .4, on('spec', 1.3, 60, 40));
  CUR.show(S6.vo - .3, S6.t1).move(S6.vo - .3, S6.vo - .3, pt(900, 900)).move(u.ack - .45, u.ack - .05, ctr('ack', .08)).click(u.ack)
    .move(u.up - .7, u.up - .35, pt(1700, 980)).move(u.up - .3, u.p0 - .05, ctr('drop'), 20).click(u.p0);
  ev(u.p0, 'drop'); ev(u.sha + .05, 'tick'); ev(u.qa + .1, 'pop');
  cam(u.up - .4, .5, on('drop', 1.3, 0, 60), 'whip');
  PIX.hide(S6.t0, u.ack).jump(u.ack, u.ack + .4, at('spec', .8, 0, -240), at('spec', .8), 10).stand(u.ack + .4, u.p0 + .2, at('spec', .8), { eyes: 'r' })
    .jump(u.p0 + .2, u.p0 + .6, at('spec', .8), at('bar', 1, 0, 0), 120).stand(u.p0 + .6, u.qa + .3, at('bar', 1, 0, 0), { eyes: 'r', legs: 'walkA', still: true })
    .jump(u.qa + .3, u.qa + .7, at('bar', 1), at('qa', .5), 70).stand(u.qa + .7, S7.t0, at('qa', .5), { eyes: 'd' });
  // ═══ S07 — QA accepted, dashboard, USD / IDR
  const g = { stamp: S7.vo - .35, nav: wt('S07', 'earnings') - .2, usd: wt('S07', 'US dollars'), idr: wt('S07', 'rupiah') };
  T.g = g; ev(g.stamp, 'stamp'); ev(g.nav + .05, 'whoosh');
  cut(S7.t0 + .4, on('frow', 1.45, 0, -40)); cam(g.nav, .45, on('chart', 1.15, -260, -40), 'whip'); cam(g.usd - .5, .6, on('usd', 1.5, -120, 60), 'eio');
  CUR.show(g.nav - .7, S7.t1).move(g.nav - .7, g.nav - .7, pt(700, 600)).move(g.nav - .5, g.nav - .05, ctr('nav-overview')).click(g.nav)
    .move(g.usd - .4, g.usd - .05, ctr('usd')).click(g.usd).move(g.idr - .35, g.idr - .05, ctr('idr')).click(g.idr);
  for (let k = 0; k < 7; k++) ev(g.nav + .5 + k * .12, 'coin', { n: k });
  PIX.stand(S7.t0, g.stamp - .4, at('qa', .5), { eyes: 'd' }).jump(g.stamp - .4, g.stamp, at('qa', .5), at('qa', .5), 60, { big: true }).stand(g.stamp, g.nav + .2, at('qa', .5), { eyes: 'happy' })
    .jump(g.nav + .3, g.nav + .75, at('units', .2, 0, -220), at('units', .5), 10).stand(g.nav + .75, S8.t0, at('units', .5), { eyes: t => t < g.usd ? 'u' : 'r' });
  // ═══ S08 — address bar → egvox.com, CTA
  const e = { url: S8.t0 + .15, join: wt('S08', 'Join at'), ig: wt('S08', 'follow us') };
  TY.url = typing(e.url + .35, 'www.egvox.com', 13, 9); e.go = TY.url[TY.url.length - 1] + .2; T.e = e; ev(e.go, 'enter');
  cam(S8.t0 + .05, .5, on('url', 1.7, 120, 120), 'eio'); cam(e.go + .1, 1.2, on('llogo', 1.15, 0, 170), 'eio');
  CUR.show(S8.t0, e.go + .3).move(S8.t0, S8.t0, pt(900, 400)).move(S8.t0 + .05, e.url, ctr('url', .3)).click(e.url);
  T.sleep = S8.vo + S8.d + .6;
  PIX.hide(S8.t0, e.go + .4).jump(e.go + .4, e.go + .9, at('llogo', .9, 0, -300), at('llogo', .9), 10, { big: true })
    .stand(e.go + .9, DUR + 1, at('llogo', .9), { eyes: t => t > T.sleep ? 'shut' : 'happy', arms: t => t > e.join && t < T.sleep ? 'wave' : 'down' });
  T.fade = DUR - .6;
  EV.sort((x, y) => x.t - y.t);
}
function splitCap(s) {
  const out = [];
  for (const sen of s.split(/(?<=[.!?:])\s+(?=[A-Z0-9])/)) { if (sen.length <= 70) { out.push(sen); continue; }
    let cur = ''; for (const p of sen.split(/(?<=,)\s/)) { if ((cur + ' ' + p).trim().length > 70 && cur) { out.push(cur.trim()); cur = p; } else cur = (cur + ' ' + p).trim(); } if (cur) out.push(cur); }
  for (let i = 0; i < out.length - 1; i++) if ((out[i] + ' ' + out[i + 1]).length <= 62) { out.splice(i, 2, out[i] + ' ' + out[i + 1]); i--; }
  return out;
}

// ───────── per-frame state
export function frame(t) {
  const s = SECS.find(x => t >= x.t0 && t < x.t1) || SECS[SECS.length - 1];
  const id = s.id, F = { id, actors: [PIX], cursor: CUR, hud: {}, ui: { url: 'egvox.com/register', page: 'onboard', tab: 'overview' }, toast: null, winOp: 1, winScale: 1 };
  const U = F.ui;
  if (t < 1) { F.winOp = eo(seg(t, T.winIn, T.winIn + .5)); F.winScale = .94 + .06 * back(seg(t, T.winIn, T.winIn + .55)); }
  if (id === 'S01' || id === 'S02') {
    U.sel = T.pick.map(x => t >= x); U.btnHot = t > T.submit - .1 && t < T.submit + .3;
    if (t < T.land) U.titleSt = { op: 1 }; else if (t < T.land + .25) U.titleSt = { tf: `translateY(${Math.sin(seg(t, T.land, T.land + .25) * Math.PI) * 5}px)` };
  } else {
    U.page = 'workspace'; U.url = 'egvox.com/workspace';
  }
  if (id === 'S03') { const c = T.cap; U.tab = 'services';
    U.cap = { act: t >= c.act ? [0] : [], env: t >= c.act + .5 ? [1] : [], dev: t >= c.dev ? [1] : [], mnt: [t >= c.head ? 0 : -1, t >= c.chest ? 1 : -1].filter(x => x >= 0), res: t >= c.dev,
      hours: typed(TY.hours, '20', t), hoursCaret: t > c.av && t < T.save && Math.floor(t * 2.4) % 2 === 0, saveHot: t > T.save - .1 && t < T.save + .3, saved: seg(t, T.save + .1, T.save + .35) };
    if (t > c.np - .1 && t < c.np + 1.6) F.hud.spot = { key: 'nprice', op: Math.min(seg(t, c.np - .1, c.np + .2), 1 - seg(t, c.np + 1.3, c.np + 1.6)) };
  }
  if (id === 'S04' || id === 'S05') { const o = T.off;
    U.tab = t >= T.navOff ? 'offers' : 'overview'; U.navHot = t > T.navOff - .1 && t < T.navOff + .3 ? 'offers' : null; U.unread = t >= T.toast && t < T.navOff ? 1 : 0;
    if (U.tab === 'overview') { U.dash = { units: 0, grow: 0 }; }
    if (t >= T.toast && t < T.navOff + .3) F.toast = { op: Math.min(eo(seg(t, T.toast, T.toast + .3)), 1 - seg(t, T.navOff + .05, T.navOff + .3)), y: (1 - back(seg(t, T.toast, T.toast + .35))) * -30 };
    U.offer = { st: { op: eo(seg(t, T.navOff + .1, T.navOff + .4)), tf: `translateY(${(1 - eo(seg(t, T.navOff + .1, T.navOff + .45))) * 24}px)` } };
    if (id === 'S04' && t > T.spot - .1 && t < T.spotEnd + .3) F.hud.spot = { key: 'reserved', op: Math.min(seg(t, T.spot - .1, T.spot + .2), 1 - seg(t, T.spotEnd, T.spotEnd + .3)) };
    if (id === 'S05') { const a = T.acc; U.offer.accHot = t > a.acc - .1 && t < a.acc + .3; U.offer.accepted = t >= a.acc;
      if (t >= a.conf - .3 && t < a.wo + .25) U.offer.agree = { op: Math.min(eo(seg(t, a.conf - .3, a.conf)), 1 - seg(t, a.wo, a.wo + .25)), tf: `scale(${.96 + .04 * back(seg(t, a.conf - .3, a.conf))})` };
      U.offer.confirm = t >= a.conf + .35; U.offer.woHot = t > a.wo - .1 && t < a.wo + .25;
      if (t >= a.wo + .1) U.offer.wo = { op: eo(seg(t, a.wo + .1, a.wo + .35)), tf: `scale(${.9 + .1 * back(seg(t, a.wo + .1, a.wo + .45))})` }; }
  }
  if (id === 'S06' || (id === 'S07' && t < T.g.nav)) { const u = T.up; U.tab = 'uploads';
    U.up = { ack: t >= u.ack, drag: t > u.up - .3 && t < u.p0 + .1, file: t >= u.p0, p: seg(t, u.p0, u.p1) + (t >= u.p1 ? .0001 : 0), quar: t >= u.qa, sha: t >= u.sha, accepted: id === 'S07' && t >= T.g.stamp };
    if (t > u.up - .35 && t < u.p0) F.drag = { from: u.up - .35, to: u.p0 };
  }
  if (id === 'S07' && t >= T.g.nav) { const g = T.g; U.tab = 'overview'; U.navHot = t < g.nav + .3 ? 'overview' : null;
    U.dash = { units: Math.min(7, Math.max(0, Math.floor((t - g.nav - .5) / .12) + 1)), grow: eo(seg(t, g.nav + .4, g.nav + 1.4)), cur: t >= g.idr ? 'IDR' : 'USD', paid: t > g.nav + 1.2 }; }
  if (id === 'S08') { const e = T.e;
    if (t < e.go) { U.page = 'workspace'; U.tab = 'overview'; U.dash = { units: 7, cur: 'IDR', paid: true }; U.url = t < e.url ? 'egvox.com/workspace' : typed(TY.url, 'www.egvox.com', t); U.urlCaret = t > e.url && Math.floor(t * 2.4) % 2 === 0; }
    else { U.page = 'landing'; U.url = 'www.egvox.com'; const S8 = sec('S08');
      U.l1 = { op: eo(seg(t, e.go, e.go + .4)) }; U.l2 = { op: eo(seg(t, S8.vo, S8.vo + .5)), tf: `translateY(${(1 - eo(seg(t, S8.vo, S8.vo + .5))) * 20}px)` }; U.l3 = { op: eo(seg(t, e.join - .1, e.join + .3)) }; }
  }
  F.cam = null;
  // HUD: chapter pill, captions, wipes, fade
  for (const [cid, [no, nm]] of Object.entries(CHAP)) { const c = sec(cid), next = cid === 'S04' ? sec('S05').t1 : c.t1;
    if (t >= c.t0 + .55 && t < next) F.hud.chap = { no, nm, op: Math.min(seg(t, c.t0 + .55, c.t0 + .85), 1 - seg(t, next - .25, next)) };
    if (WIPE.has(cid) && t >= c.t0 - .35 && t < c.t0 + .55) F.hud.wipe = { p: (t - c.t0 + .35) / .9, no, nm }; }
  const q = SUBS.find(x => t >= x.t0 && t < x.t1); if (q) F.hud.cap = { text: q.text, op: Math.min(seg(t, q.t0, q.t0 + .12), 1 - seg(t, q.t1 - .15, q.t1)), y: (1 - eo(seg(t, q.t0, q.t0 + .2))) * 10 };
  if (t > T.fade) F.hud.fade = seg(t, T.fade, DUR);
  if (t > T.sleep && t < DUR) F.zzz = seg(t, T.sleep, T.sleep + 1.2);
  return F;
}
export function srt() { return SUBS.map(s => ({ t0: s.t0, t1: s.t1, text: s.text })); }
export function keyTimes() { return SECS.map(s => ({ id: s.id, t: +(s.vo + s.d * .8).toFixed(2) })); }
