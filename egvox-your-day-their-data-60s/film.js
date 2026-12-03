// EgvoX · "Your Day, Their Data" — a 1950s classroom film in seven lessons (Mid-century Cartoon).
// Timeline is built from the narration (vo.js → window.VO_DUR, estimates until the files arrive), on a 120 BPM grid.
import { PAL, setClock, shape, plane, ink, rays, ellipse, rect, rrect, spline, move, xform, star, sparkle, text, fit, measure, arrow, dashed,
  paperFinish, kidney, boomerang, subpath, clamp, lerp, seg, ss, eo, eio, back, twos, TAU, hash } from './engine/toon.js';
import { drawPerson, drawRobot, drawTV, drawHand, camBox, camPoint, reach, toScreen, EG } from './engine/chars.js';
import { icon } from './engine/icons.js';

const W = 1920, H = 1080;
export const BPM = 120, BEAT = 60 / BPM, BAR = BEAT * 4;
const IMG = () => window.IMG || {};

export const VO = {
  V01: "Hello, and welcome to today's lesson: how your everyday life can teach a robot, and pay you for it.",
  V02: 'This is egocentric video. Egocentric means seen from your own point of view. The camera goes where your eyes go, so it sees exactly what you see.',
  V03: 'Method one: the head camera. Strapped to a headband or a cap, it follows your gaze and catches both hands at work.',
  V04: 'Method two: the chest camera. Clipped to a harness, it stays steady and keeps your hands and tools in the center of the frame.',
  V05: 'Now, a little history. In the 1980s, wearable computing pioneers were already strapping cameras to their heads. In 2004, a research camera worn around the neck snapped a photo every 30 seconds, to help people remember their day.',
  V06: 'In 2018, 32 people filmed their own kitchens with head cameras: 55 hours of cooking. In 2021, a global project gathered over 3,600 hours, from 931 camera wearers in 9 countries.',
  V07: 'And today, robot makers want far more. Humanoid robots are being built for homes, warehouses and factories, and they may need billions of hours of human examples.',
  V08: 'Why first person? Because a robot learns the way an apprentice does: by watching hands. How you grip a pan, fold a towel, or turn a screw. That is real human data, and it is in high demand.',
  V09: 'But raw video is only half the job. Next comes the Data Annotator. They draw boxes around hands and objects, mark keypoints on the fingers, and tag every action on the timeline: pick up, pour, place.',
  V10: 'Then a QA Specialist checks the work. Does each clip match the project spec? Are the labels correct? Did everyone on camera give consent? Only accepted work moves on.',
  V11: 'This is where EgvoX comes in. EgvoX is a marketplace for egocentric video data. It connects Dataset Vendors and Enterprises with Contributors, Data Annotators and QA Specialists.',
  V12: 'A vendor creates a project with a clear spec, browses the talent, presses Recruit, and sends a private offer. Funds are reserved before any work begins, so everyone knows the job is real.',
  V13: 'Contributors record and upload privately. Raw video stays private, and only consented previews are shared. QA reviews each unit, and payment is made for every accepted unit. No chat, and no public price wars.',
  V14: 'Your workspace dashboard keeps track of it all: work orders, accepted units, earnings and payouts, in US dollars or rupiah.',
  V15: "So, what's in it for you? Flexible work, from home, on your own schedule. Your daily routine becomes a valuable skill. And you earn in US dollars for every accepted hour of footage.",
  V16: 'Ready? Step one: create your EgvoX account and choose your role. Step two: build your capability profile and get verified. Step three: accept an offer, record to the spec, and get paid.',
  V17: 'Join the EgvoX marketplace today. Visit www.egvox.com, and follow us on Instagram at @egvox.robotics.',
};
const CUT = (typeof window !== 'undefined' && window.CUT) || null;
if (CUT) Object.assign(VO, CUT.VO || {});
const LESSON = CUT ? {} : { V02: [1, 'What is egocentric video?'], V05: [2, 'A short history'], V08: [3, 'Why first person?'], V09: [4, 'The Data Annotator'], V10: [5, 'The QA Specialist'], V11: [6, 'Meet EgvoX'], V15: [7, 'What you get'] };
const N_LESSONS = 7;
const COL = { paper: PAL.paper, ink: PAL.ink, accent: EG.orange, blue: PAL.blue, pink: PAL.pink, avocado: PAL.avocado, mustard: PAL.mustard, powder: '#A9C9D6', plum: PAL.plum };
const GROUND = { V01: COL.blue, V02: COL.pink, V03: COL.pink, V04: COL.pink, V05: COL.mustard, V06: COL.mustard, V07: COL.mustard, V08: COL.avocado, V09: COL.powder,
  V10: COL.mustard, V11: COL.paper, V12: COL.blue, V13: COL.powder, V14: COL.blue, V15: COL.pink, V16: COL.powder, V17: COL.paper, END: COL.paper };

const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const tint = (c, k) => mix(c, '#FFFFFF', k), shade = (c, k) => mix(c, '#2B2420', k);

// ------------------------------------------------------------------ timeline
let T = null, EVS = [], D = {};
const LEAD = 0.45, TAIL = 0.75;
const estimate = id => VO[id].split(/\s+/).length / 2.55 + 0.3;
export function setup(durs) {
  D = durs || {};
  const S = []; let t = 0;
  const ids = CUT ? CUT.ids : Object.keys(VO);
  for (const id of ids) {
    const vd = D[id] ?? estimate(id), lead = CUT ? CUT.lead : LESSON[id] ? LEAD + 0.25 : LEAD;
    const beats = Math.max(CUT ? 6 : 8, Math.ceil((lead + vd + (id === 'V17' ? (CUT ? 0.6 : 1.2) : CUT ? CUT.tail : TAIL)) / BEAT - 1e-6));
    S.push({ id, t0: t, t1: t + beats * BEAT, beats, vo: { t: t + lead, d: vd } }); t += beats * BEAT;
  }
  const eb = CUT ? CUT.endBeats : 12; S.push({ id: 'END', t0: t, t1: t + eb * BEAT, beats: eb }); t += eb * BEAT;
  T = { S, dur: t };
  buildEvents();
}
export const DUR = () => T.dur;
const sec = id => T.S.find(s => s.id === id);
export function section(t) { return T.S.find(s => t >= s.t0 && t < s.t1) || T.S[T.S.length - 1]; }
// when a phrase is spoken (proportional to its position in the line; good to ~0.3 s once real durations are in)
const wt = (id, phrase, off = 0) => { const s = sec(id); if (!s) return -1000; const i = VO[id].indexOf(phrase); return i < 0 ? s.vo.t + s.vo.d * 0.5 + off : s.vo.t + s.vo.d * i / VO[id].length + off; };
const B = (s, b) => s.t0 + b * BEAT;
const pop = (t, t0, d = 0.28) => back(seg(t, t0, t0 + d), 1.9);
const blinkAt = (u, ts) => ts.some(b => u > b && u < b + 0.13) ? 1 : 0;
const talk = (t, s) => s.vo && t > s.vo.t && t < s.vo.t + s.vo.d && Math.floor(t * 6) % 2 ? 'talk' : 'happy';

// captions: sentences, long ones split at a comma, short ones merged
function phrases(str) {
  const out = [];
  for (const sen of str.split(/(?<=[.!?:])\s+(?=[A-Z0-9])/)) {
    if (sen.length <= 66) { out.push(sen); continue; }
    const parts = sen.split(/(?<=,)\s/); let cur = '';
    for (const p of parts) { if ((cur + ' ' + p).trim().length > 66 && cur) { out.push(cur.trim()); cur = p; } else cur = (cur + ' ' + p).trim(); }
    if (cur) out.push(cur);
  }
  for (let i = 0; i < out.length - 1; i++) if ((out[i] + ' ' + out[i + 1]).length <= 60) { out.splice(i, 2, out[i] + ' ' + out[i + 1]); i--; }
  return out;
}
let CUES = null;
function subs() {
  if (CUES) return CUES;
  CUES = [];
  for (const s of T.S) {
    if (!s.vo) continue;
    const ps = phrases(VO[s.id]), tot = ps.reduce((a, p) => a + p.length, 0); let c = s.vo.t;
    ps.forEach(p => { const d = s.vo.d * p.length / tot; CUES.push({ t0: c, t1: c + d, text: p }); c += d; });
  }
  CUES.forEach((q, i) => { const nx = CUES[i + 1]; q.t1 = Math.min(Math.max(q.t1 + 0.35, q.t0 + 1.8), nx ? nx.t0 : T.dur); });
  return CUES;
}
export function srtCues() { return subs().map(s => ({ t0: s.t0, t1: s.t1, text: s.text })); }
export function events() { return EVS; }
export function shots() { return T.S.map(s => ({ id: s.id, t0: s.t0, t1: s.t1 })); }

// ------------------------------------------------------------------ shared pieces
function cam(ctx, cx, cy, z = 1) { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); }
function room(ctx, col, fy = 860) {
  ctx.fillStyle = tint(col, 0.32); ctx.fillRect(-3000, -3000, 9000, 9000);
  plane(ctx, rect(-3000, fy, 9000, 3000), shade(col, 0.14));
  ink(ctx, [[-200, fy], [W * 0.38, fy]], 4, { seed: 31, breaks: 0.25 }); ink(ctx, [[W * 0.44, fy], [W + 3000, fy]], 4, { seed: 32, breaks: 0.25 });
}
function subtitle(ctx, t) {
  const cue = subs().find(s => t >= s.t0 && t < s.t1); if (!cue) return;
  const a = Math.min(ss(seg(t, cue.t0, cue.t0 + 0.16)), 1 - ss(seg(t, cue.t1 - 0.16, cue.t1)));
  const f = fit(ctx, cue.text, '500 {px}px Jost', 40, 1360, 1, 28);
  const w = measure(ctx, f.lines[0], f.font) + 120, h = 74, x = W / 2 - w / 2, y = H - 52 - h;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 10);
  shape(ctx, rrect(x, y, w, h, 12), { fill: COL.paper, line: 3.2, seed: 901, grain: 0.15, breaks: 0.08, off: [5, 5] });
  star(ctx, x + 30, y + h / 2, 13, { n: 8, inner: 0.4, fill: COL.accent, off: [0, 0], rot: t * 0.8 });
  star(ctx, x + w - 30, y + h / 2, 13, { n: 8, inner: 0.4, fill: COL.accent, off: [0, 0], rot: -t * 0.8 });
  text(ctx, f.lines[0], W / 2, y + h / 2 + f.px * 0.34, { font: f.font, fill: COL.ink, align: 'center' });
  ctx.restore();
}
function lessonHeader(ctx, t, s) {
  const L = LESSON[s.id]; if (!L) return;
  const k = eo(seg(twos(t), s.t0 + 0.1, s.t0 + 0.45)); if (k <= 0) return;
  ctx.save(); ctx.translate(-(1 - k) * 640, 0);
  shape(ctx, ellipse(118, 120, 52, 52, 40), { fill: COL.ink, line: 0, seed: 700, grain: 0.1, off: [0, 0] });
  text(ctx, String(L[0]), 118, 142, { font: '60px Slab', fill: COL.paper, align: 'center' });
  text(ctx, `LESSON ${L[0]} OF ${N_LESSONS}`, 194, 94, { font: '600 22px Jost', fill: COL.ink, track: 6 });
  const f = fit(ctx, L[1], '{px}px Slab', 60, 1000, 1, 40);
  text(ctx, f.lines[0], 192, 156, { font: f.font, fill: COL.ink, plate: PAL.white, off: [4, 4] });
  ctx.restore();
}
function tag(ctx, t, t0, str, x, y, o = {}) {
  const k = pop(t, t0); if (k <= 0) return null;
  const f = fit(ctx, str, '500 {px}px Jost', o.px || 34, o.maxW || 600, 2, 22);
  const w = Math.max(...f.lines.map(l => measure(ctx, l, f.font))) + 96, h = 30 + f.lines.length * f.px * 1.2;
  const X = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  ctx.save(); ctx.translate(X + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(X + w / 2), -(y + h / 2));
  shape(ctx, rrect(X, y, w, h, 14), { fill: o.fill || COL.paper, line: 3.6, seed: 710, grain: 0.15, off: [6, 5] });
  star(ctx, X + 38, y + h / 2, 16, { n: 8, inner: 0.42, fill: o.star || COL.accent, off: [0, 0], rot: t * 0.6 });
  f.lines.forEach((l, i) => text(ctx, l, X + 66, y + 15 + f.px * 0.92 + i * f.px * 1.2, { font: f.font, fill: COL.ink }));
  ctx.restore(); return { x: X, y, w, h };
}
function label(ctx, t, t0, str, x, y, o = {}) {   // small caps label, pops
  const k = pop(t, t0, 0.22); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  text(ctx, str, 0, 0, { font: `${o.weight || 600} ${o.px || 26}px Jost`, fill: o.fill || COL.ink, align: o.align || 'center', track: o.track ?? 4 });
  ctx.restore();
}
function callout(ctx, t, t0, cx, cy, r, inner, bgc, leader) {
  const k = back(seg(t, t0, t0 + 0.32), 1.5); if (k <= 0) return;
  const R = r * k;
  if (leader) { const a = Math.atan2(leader[1] - cy, leader[0] - cx); dashed(ctx, [[cx + Math.cos(a) * (R + 14), cy + Math.sin(a) * (R + 14)], leader], 4, 14, 10, -t * 40, COL.ink, clamp(k)); shape(ctx, ellipse(leader[0], leader[1], 9, 9, 12), { fill: COL.ink, line: 0, off: [0, 0], grain: 0 }); }
  shape(ctx, ellipse(cx, cy, R + 16, R + 16, 72), { fill: COL.paper, line: 4.5, seed: 720, grain: 0.15, breaks: 0.05 });
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
  ctx.fillStyle = bgc; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  ctx.translate(cx, cy); ctx.scale(k, k); inner(ctx); ctx.restore();
  ink(ctx, ellipse(cx, cy, R, R, 72), 4, { closed: true, seed: 721, breaks: 0.1 });
}
function medallionAt(ctx, t, tStamp, x, y, n, col, r = 100) {
  const k = pop(t, tStamp, 0.24); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate((1 - k) * 0.4);
  star(ctx, 0, 0, r * 1.2, { n: 16, inner: 0.84, fill: PAL.white, off: [0, 0], rot: n * 0.2 });
  shape(ctx, ellipse(0, 0, r, r, 64), { fill: col, line: 5, seed: 730 + n, grain: 0.3 });
  text(ctx, String(n), 0, r * 0.38, { font: `${Math.round(r * 1.1)}px Slab`, fill: COL.ink, plate: PAL.white, off: [5, 5], align: 'center' });
  ctx.restore();
}
function check(ctx, x, y, s, k = 1, col = EG.teal) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  shape(ctx, ellipse(0, 0, 30, 30, 30), { fill: col, line: 3.4, seed: 740, grain: 0.2 });
  ink(ctx, [[-14, 0], [-4, 11], [15, -12]], 6, { color: PAL.white, seed: 741, taper: false });
  ctx.restore();
}
function cross(ctx, x, y, r, k, col = '#C8463A') {
  if (k <= 0) return; const a = r * k;
  ink(ctx, [[x - a, y - a], [x + a, y + a]], 12, { color: col, seed: 750, taper: false }); ink(ctx, [[x + a, y - a], [x - a, y + a]], 12, { color: col, seed: 751, taper: false });
}
function img(ctx, key, x, y, w, h, o = {}) {
  const im = IMG()[key]; if (!im) { ctx.fillStyle = '#ddd'; ctx.fillRect(x, y, w, h); return; }
  const sc = o.fit === 'width' ? w / im.width : o.contain ? Math.min(w / im.width, h / im.height) : Math.max(w / im.width, h / im.height);
  const dw = im.width * sc, dh = im.height * sc;
  const oy = o.scroll != null ? -(dh - h) * o.scroll : (h - dh) / 2;
  ctx.drawImage(im, x + (w - dw) / 2, y + oy, dw, dh);
  return { sc, ox: x + (w - dw) / 2, oy: y + oy };
}
function ring(ctx, t, t0, x, y, w, h) {   // hand-drawn highlight loop around a UI element
  const u = seg(t, t0, t0 + 0.4); if (u <= 0) return;
  const pts = ellipse(x + w / 2, y + h / 2, w / 2 + 18, h / 2 + 14, 60, -1.9, -1.9 + TAU * 1.06);
  ink(ctx, pts, 6, { color: EG.orange, seed: 760 + Math.round(x), upto: eo(u) });
}
function logoCard(ctx, x, y, w, k = 1) {
  const im = IMG().logo; if (!im || k <= 0) return; const h = w * im.height / im.width;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rrect(-w / 2 - 40, -h / 2 - 34, w + 80, h + 68, 26), { fill: PAL.white, line: 4.6, seed: 770, grain: 0.1, off: [8, 7] });
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
}
// a first-person picture: counter, board, two hands reaching in from the bottom edge
function pov(ctx, w, h, o = {}) {
  const tilt = o.tilt || 0, hy = o.handsY ?? 0.66, sc = o.s ?? 1;
  ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(tilt); ctx.translate(-w / 2, -h / 2 + (o.dy || 0) * h);
  ctx.fillStyle = tint(PAL.blue, 0.5); ctx.fillRect(-w, -h, 3 * w, 3 * h);
  plane(ctx, rect(-w, h * 0.42, 3 * w, 3 * h), PAL.kraftL);
  ink(ctx, [[-w, h * 0.42], [2 * w, h * 0.42]], 3, { seed: 801 });
  const bx = w / 2, by = h * 0.62;
  shape(ctx, rrect(bx - w * 0.26, by - h * 0.12, w * 0.52, h * 0.24, 14 * sc), { fill: PAL.kraft, line: 3.6 * sc, seed: 802, grain: 0.3 });
  if (o.item !== 'none') {
    // carrot and slices
    shape(ctx, [[bx - w * 0.14, by - h * 0.03], [bx + w * 0.06, by - h * 0.05], [bx + w * 0.07, by + h * 0.01], [bx - w * 0.14, by + h * 0.02]], { fill: EG.orange, line: 3 * sc, seed: 803 });
    ink(ctx, [[bx - w * 0.15, by - h * 0.01], [bx - w * 0.2, by - h * 0.05]], 5 * sc, { color: PAL.avocadoD, seed: 804 });
    [0, 1, 2].forEach(i => shape(ctx, ellipse(bx + w * (0.11 + i * 0.05), by + h * 0.02, 12 * sc, 8 * sc, 14), { fill: EG.orange, line: 2.4 * sc, seed: 805 + i }));
  }
  const arm = (x0, y0, x1, y1, side, sd, kind) => {
    ink(ctx, [[x0, y0], [x1, y1]], 46 * sc, { seed: sd, taper: false, wob: 0.05 });
    ink(ctx, [[x0 + 4, y0 + 2], [x1 + 4, y1 + 2]], 34 * sc, { seed: sd + 1, taper: false, wob: 0.04, color: o.sleeve || PAL.mustard });
    drawHand(ctx, x1, y1, Math.atan2(y1 - y0, x1 - x0), kind, side, 1.6 * sc, '#E9B98F');
  };
  const L = o.left || [w * 0.36, h * hy], R = o.right || [w * 0.62, h * hy];
  arm(w * 0.18, h * 1.2, L[0], L[1], 1, 810, o.lk || 'grip');
  arm(w * 0.84, h * 1.2, R[0], R[1], -1, 812, o.rk || 'open');
  if (o.knife) { shape(ctx, [[L[0] + 26 * sc, L[1] - 30 * sc], [L[0] + 120 * sc, L[1] - 70 * sc], [L[0] + 128 * sc, L[1] - 58 * sc], [L[0] + 34 * sc, L[1] - 18 * sc]], { fill: PAL.chrome, line: 2.6 * sc, seed: 815 }); }
  ctx.restore();
  return { L, R, board: [bx, by] };
}

// ------------------------------------------------------------------ scenes (each returns {focus:[x,y]} for the medallion iris)
const SC = {};
SC.V01 = (ctx, t, s) => {
  const col = GROUND.V01; room(ctx, col, 880);
  const u = t - s.t0;
  rays(ctx, 1180, 330, 30, 1500, tint(col, 0.55), { rot: u * 0.05, alpha: 0.55 });
  [[300, 220, 70], [1700, 180, 50], [1530, 620, 40]].forEach(([x, y, r], i) => sparkle(ctx, x, y, r * (0.8 + 0.2 * Math.sin(twos(t) * 3 + i)), { fill: PAL.white, rot: 0.2 * i }));
  const kk = pop(t, B(s, 1)); if (kk > 0) text(ctx, "Today's Lesson", 1180, 230, { font: '700 86px Oleo', fill: COL.ink, plate: PAL.mustard, off: [5, 4], align: 'center' });
  const k2 = eo(seg(twos(t), B(s, 2), B(s, 2.8)));
  if (k2 > 0) { ctx.save(); ctx.globalAlpha = k2; ctx.translate(0, (1 - k2) * 30);
    text(ctx, 'Your Day,', 1180, 380, { font: '128px Slab', fill: COL.ink, plate: PAL.white, off: [6, 6], align: 'center' });
    text(ctx, 'Their Data', 1180, 510, { font: '128px Slab', fill: COL.ink, plate: EG.orange, off: [6, 6], align: 'center' }); ctx.restore(); }
  label(ctx, t, B(s, 4), 'EGOCENTRIC VIDEO  ·  DATA ANNOTATION  ·  THE EGVOX MARKETPLACE', 1180, 600, { px: 26, track: 5 });
  logoCard(ctx, 1180, 712, 250, pop(t, B(s, 5)));
  const ax = lerp(-300, 400, eo(seg(twos(t), s.t0, s.t0 + 0.9)));
  const wave = Math.sin(twos(t) * 7) * 0.25;
  drawPerson(ctx, { who: 'ada', x: ax, y: 880, s: 1.02, view: 'front', face: talk(t, s), armF: { a1: -0.9, a2: -1.5 + wave }, handF: 'open', blink: blinkAt(u, [2.1, 5.3]) }, t);
  const rp = eo(seg(twos(t), B(s, 6), B(s, 7.2)));
  if (rp > 0) drawRobot(ctx, lerp(2100, 1760, rp), 880, { s: 0.92, dir: -1, face: 'happy', armF: { a1: -1.1, a2: -1.6 + Math.sin(twos(t) * 8) * 0.3 }, look: [-6, 0] });
  return { focus: [ax, 330] };
};
SC.V02 = (ctx, t, s) => {
  const col = GROUND.V02; room(ctx, col);
  const u = t - s.t0;
  // the counter
  shape(ctx, rect(780, 640, 560, 220), { fill: PAL.brownL, line: 4, seed: 40, grain: 0.3, shade: [{ pts: rect(780, 640, 560, 30), color: PAL.brown, alpha: 0.6 }] });
  shape(ctx, rrect(860, 606, 260, 40, 10), { fill: PAL.kraft, line: 3.6, seed: 41 });
  shape(ctx, [[900, 612], [1000, 604], [1004, 622], [900, 626]], { fill: EG.orange, line: 3, seed: 42 });
  const pose = { who: 'ada', x: 520, y: 860, s: 1, view: 'q', face: talk(t, s), look: [6, 6], blink: blinkAt(u, [1.8, 4.6]),
    armF: reach({ view: 'q' }, 'F', 260, -260, 1), handF: 'grip', armB: reach({ view: 'q' }, 'B', 250, -250, 1), handB: 'open' };
  drawPerson(ctx, pose, t);
  const eye = toScreen(pose, [38, -492]);
  const cu = seg(t, wt('V02', 'own point'), wt('V02', 'own point') + 0.6);
  if (cu > 0) { // view cone from the eye
    ctx.save(); ctx.globalAlpha = 0.28 * cu; ctx.fillStyle = PAL.white; ctx.beginPath(); ctx.moveTo(eye[0], eye[1]); ctx.lineTo(1180, 560); ctx.lineTo(1000, 760); ctx.closePath(); ctx.fill(); ctx.restore();
    dashed(ctx, [eye, [1180, 560]], 4, 14, 10, -t * 40, COL.ink, cu); dashed(ctx, [eye, [1000, 760]], 4, 14, 10, -t * 40, COL.ink, cu);
  }
  callout(ctx, t, wt('V02', 'The camera goes'), 1460, 380, 230, g => { g.translate(-260, -260); pov(g, 520, 520, { s: 0.8, knife: true, left: [190 + Math.sin(twos(t) * 6) * 8, 330], right: [330, 340] }); }, tint(col, 0.5), [1040, 600]);
  tag(ctx, t, wt('V02', 'Egocentric means'), 'Egocentric = your own point of view', 860, 300, { maxW: 520 });
  return { focus: [eye[0], eye[1]] };
};
SC.V03 = (ctx, t, s) => {
  const col = GROUND.V03; room(ctx, col); const u = t - s.t0;
  const tc = wt('V03', 'Strapped'), up = seg(t, tc - 0.8, tc - 0.2), dn = seg(t, tc, tc + 0.5);
  const hc = t > tc ? 1 : seg(t, tc - 0.3, tc);
  const lift = Math.min(up, 1 - dn);
  const pose = { who: 'ada', x: 560, y: 860, s: 1.05, view: 'q', face: hc >= 1 ? 'happy' : 'focus', headcam: hc, rec: t > tc + 0.6 && Math.floor(t * 2) % 2, blink: blinkAt(u, [3.3]),
    armF: lift > 0 ? reach({ view: 'q' }, 'F', lerp(70, 50, lift), lerp(-300, -560, lift), -1) : { a1: 1.3, a2: 1.52 }, handF: lift > 0.5 ? 'flat' : 'open' };
  drawPerson(ctx, pose, t);
  const cp = camPoint(pose, 'head');
  if (t > tc + 0.4) { const cu = seg(t, tc + 0.4, tc + 1.0);
    ctx.save(); ctx.globalAlpha = 0.3 * cu; ctx.fillStyle = EG.tealL; ctx.beginPath(); ctx.moveTo(cp[0] + 20, cp[1]); ctx.lineTo(1150, 520); ctx.lineTo(980, 840); ctx.closePath(); ctx.fill(); ctx.restore();
    dashed(ctx, [[cp[0] + 20, cp[1]], [1150, 520]], 4, 14, 10, -t * 40, EG.tealD, cu); dashed(ctx, [[cp[0] + 20, cp[1]], [980, 840]], 4, 14, 10, -t * 40, EG.tealD, cu); }
  callout(ctx, t, tc + 0.3, 1440, 400, 250, g => {
    drawPerson(g, { who: 'ada', x: -30, y: 1150, s: 2.3, view: 'q', face: 'happy', headcam: 1, rec: Math.floor(t * 2) % 2, shadow: false }, t);
  }, tint(col, 0.5), [cp[0] + 30, cp[1] - 10]);
  tag(ctx, t, wt('V03', 'follows your gaze'), 'Head cam · follows your gaze', 1440, 690, { align: 'center', maxW: 560 });
  return { focus: cp };
};
SC.V04 = (ctx, t, s) => {
  const col = GROUND.V04; room(ctx, col); const u = t - s.t0;
  const tc = wt('V04', 'Clipped'), cc = clamp(seg(t, tc - 0.4, tc + 0.1));
  const pose = { who: 'ada', x: 420, y: 860, s: 1.05, view: 'front', face: talk(t, s), headcam: 1, chestcam: cc, rec: Math.floor(t * 2) % 2, blink: blinkAt(u, [2.6, 5.8]),
    armF: t < tc + 0.3 ? reach({ view: 'front' }, 'F', 20, lerp(-260, -340, seg(t, tc - 0.6, tc)), -1) : { a1: 1.36, a2: 1.5 }, handF: 'flat' };
  drawPerson(ctx, pose, t);
  // split comparison: two screens
  const k = pop(t, wt('V04', 'stays steady'));
  if (k > 0) {
    ctx.save(); ctx.translate(1240, 420); ctx.scale(k, k); ctx.translate(-1240, -420);
    drawTV(ctx, 1000, 400, 380, 300, (g, w, h) => pov(g, w, h, { s: 0.5, tilt: Math.sin(twos(t) * 2.6) * 0.06, dy: 0.12 + Math.sin(twos(t) * 2) * 0.03, handsY: 0.8 }), { legs: false, chin: 18, pad: 22 });
    drawTV(ctx, 1500, 400, 380, 300, (g, w, h) => pov(g, w, h, { s: 0.5, handsY: 0.6 }), { legs: false, chin: 18, pad: 22, cab: EG.tealL });
    label(ctx, t, wt('V04', 'stays steady'), 'HEAD CAM', 1000, 640, { px: 26 }); label(ctx, t, wt('V04', 'stays steady'), 'CHEST CAM', 1500, 640, { px: 26 });
    ctx.restore();
  }
  callout(ctx, t, tc + 0.2, 760, 250, 125, g => { camBox(g, 0, 0, 2.6, { rec: true, recOn: Math.floor(t * 2) % 2 }); ink(g, [[-180, -120], [-40, -30]], 16, { seed: 33, taper: false }); ink(g, [[180, -120], [40, -30]], 16, { seed: 34, taper: false }); }, tint(col, 0.5), camPoint(pose, 'chest'));
  tag(ctx, t, wt('V04', 'keeps your hands'), 'Chest cam · steady, hands centred', 1250, 720, { align: 'center', maxW: 600 });
  return { focus: camPoint(pose, 'chest') };
};

// ---- history: one long timeline, the camera trucks along it through V05–V07
const HIST = [
  { x: 520, year: '1980s', label: 'Wearable computing pioneers', id: 'V05', ph: 'In the 1980s' },
  { x: 1240, year: '2004', label: 'A camera worn around the neck · one photo every 30 s', id: 'V05', ph: 'In 2004' },
  { x: 1960, year: '2018', label: '32 kitchens · head cameras · 55 hours', id: 'V06', ph: 'In 2018' },
  { x: 2680, year: '2021', label: 'Global dataset · 3,670 hrs · 931 wearers · 9 countries', id: 'V06', ph: 'In 2021' },
  { x: 3400, year: '2026', label: 'Humanoid robots · homes, warehouses, factories', id: 'V07', ph: 'Humanoid' },
];
function histCam(t) {
  const keys = HIST.map(h => [wt(h.id, h.ph) - 0.6, h.x]);
  keys.unshift([sec('V05').t0, 520]);
  let cx = keys[0][1];
  for (let i = 1; i < keys.length; i++) cx = lerp(cx, keys[i][1], eio(seg(t, keys[i][0], keys[i][0] + 1.1)));
  return cx;
}
function yearCard(ctx, t, h, i) {
  const t0 = wt(h.id, h.ph), k = pop(t, t0 - 0.15); if (k <= 0) return;
  const x = h.x, y = 470, w = 600, hh = 470;
  ctx.save(); ctx.translate(x, y + 60); ctx.scale(k, k); ctx.rotate((1 - k) * 0.2 + (i % 2 ? 0.012 : -0.012)); ctx.translate(-x, -y - 60);
  shape(ctx, rrect(x - w / 2, y - hh / 2, w, hh, 18), { fill: COL.paper, line: 4.4, seed: 820 + i, grain: 0.2, off: [10, 9] });
  // year tag pasted on top
  shape(ctx, rrect(x - 130, y - hh / 2 - 46, 260, 92, 14), { fill: COL.ink, line: 0, seed: 830 + i, off: [0, 0] });
  text(ctx, h.year, x, y - hh / 2 + 26, { font: '64px Slab', fill: COL.paper, align: 'center' });
  ctx.save(); ctx.beginPath(); ctx.roundRect(x - w / 2 + 20, y - hh / 2 + 66, w - 40, hh - 170, 12); ctx.clip();
  const g = ctx, cx = x, cy = y - 10, u = t - t0;
  g.fillStyle = tint([PAL.blue, PAL.pink, PAL.avocado, COL.powder, PAL.plum][i], 0.35); g.fillRect(x - w / 2, y - hh / 2, w, hh);
  if (i === 0) {        // a pioneer with a boxy head rig
    drawPerson(g, { who: 'vendor', c: { top: PAL.avocadoD, topD: PAL.avocadoD, tie: null, hair: '#3A2A20' }, x: cx - 40, y: cy + 470, s: 0.92, view: 'q', face: 'happy', shadow: false }, t);
    shape(g, rrect(cx - 60, cy - 108, 120, 60, 10), { fill: PAL.chromeD, line: 3.6, seed: 840 }); shape(g, ellipse(cx + 66, cy - 78, 26, 26, 20), { fill: PAL.ink, line: 3, seed: 841 });
    ink(g, [[cx - 40, cy - 108], [cx - 60, cy - 170]], 4, { seed: 842 }); shape(g, ellipse(cx - 60, cy - 174, 9, 9, 10), { fill: EG.orange, line: 2.6, seed: 843 });
  } else if (i === 1) { // neck-worn camera and falling photo cards
    drawPerson(g, { who: 'qa', x: cx - 90, y: cy + 470, s: 0.92, view: 'front', face: 'happy', shadow: false }, t);
    ink(g, [[cx - 130, cy - 70], [cx - 90, cy + 30], [cx - 50, cy - 70]], 4, { seed: 844 });
    shape(g, rrect(cx - 116, cy + 18, 52, 36, 8), { fill: PAL.white, line: 3, seed: 845 }); shape(g, ellipse(cx - 90, cy + 36, 10, 10, 12), { fill: PAL.ink, line: 0, seed: 846 });
    for (let k2 = 0; k2 < 4; k2++) { const ph = (u / (BEAT * 2) - k2 * 0.5); if (ph < 0) continue; const f = ph % 2 / 2;
      const px = cx + 80 + k2 * 40, py = cy - 120 + f * 260; shape(g, xform(rect(-30, -24, 60, 48), px, py, Math.sin(ph * 3) * 0.3), { fill: PAL.white, line: 3, seed: 850 + k2 }); }
  } else if (i === 2) { // kitchen + head cam
    shape(g, rect(cx - 260, cy + 40, 520, 160), { fill: PAL.brownL, line: 4, seed: 860 });
    shape(g, [[cx - 80, cy - 40], [cx + 80, cy - 40], [cx + 70, cy + 40], [cx - 70, cy + 40]], { fill: '#5A524C', line: 4, seed: 861 });
    [0, 1, 2].forEach(k2 => ink(g, spline([[cx - 40 + k2 * 40, cy - 50], [cx - 30 + k2 * 40, cy - 90], [cx - 46 + k2 * 40, cy - 130]], false, 6), 4, { seed: 862 + k2, color: PAL.white, alpha: 0.8 }));
    camBox(g, cx + 170, cy - 80, 1.4, { rec: true, recOn: Math.floor(t * 2) % 2 });
    text(g, '55 HRS', cx - 120, cy - 110, { font: '54px Slab', fill: COL.ink, plate: PAL.white, align: 'center', off: [4, 4] });
  } else if (i === 3) { // globe with pins
    shape(g, ellipse(cx, cy, 120, 120, 60), { fill: EG.tealL, line: 4.4, seed: 870 });
    [[-60, -30, 50, 40], [30, 20, 60, 30], [-10, 60, 40, 22]].forEach(([dx, dy, rx, ry], k2) => shape(g, kidney(cx + dx, cy + dy, rx / 1.1, k2), { fill: PAL.avocado, line: 2.6, seed: 871 + k2 }));
    ink(g, ellipse(cx, cy, 120, 40, 40), 2.4, { closed: true, seed: 875, color: EG.tealD }); ink(g, ellipse(cx, cy, 50, 120, 40), 2.4, { closed: true, seed: 876, color: EG.tealD });
    for (let k2 = 0; k2 < 9; k2++) { const kp = pop(t, t0 + 0.3 + k2 * 0.18, 0.2); if (kp <= 0) continue; const a = k2 * 2.4, r = 40 + 60 * hash(k2, 3);
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.8; ink(g, [[px, py], [px, py - 30 * kp]], 3, { seed: 880 + k2 }); shape(g, ellipse(px, py - 34 * kp, 9 * kp, 9 * kp, 10), { fill: EG.orange, line: 2.4, seed: 890 + k2 }); }
    const n = Math.round(3670 * eo(seg(t, t0 + 0.2, t0 + 2.2)));
    text(g, n.toLocaleString('en-US') + ' hrs', cx + 170, cy - 120, { font: '40px Slab', fill: COL.ink, align: 'center' });
  } else {              // the robots are coming: three apprentices
    [[-180, 0.46, 'box'], [0, 0.56, null], [180, 0.46, 'gear']].forEach(([dx, sc, p], k2) => drawRobot(g, cx + dx, cy + 190, { s: sc, face: k2 === 1 ? 'wow' : 'happy', armF: { a1: -0.6 + Math.sin(twos(t) * 4 + k2) * 0.2, a2: -0.3 } }));
  }
  ctx.restore();
  const f = fit(ctx, h.label, '600 {px}px Jost', 28, w - 60, 2, 20);
  f.lines.forEach((l, j) => text(ctx, l, x, y + hh / 2 - 74 + j * f.px * 1.25, { font: f.font, fill: COL.ink, align: 'center' }));
  ctx.restore();
}
function history(ctx, t, s) {
  const col = GROUND.V05;
  ctx.fillStyle = tint(col, 0.32); ctx.fillRect(0, 0, W, H);
  const cx = histCam(t);
  ctx.save(); cam(ctx, cx, 540, 1);
  rays(ctx, cx + 300, 300, 30, 2000, tint(col, 0.55), { rot: t * 0.03, alpha: 0.4 });
  // the timeline ribbon
  plane(ctx, rect(-400, 790, 4600, 46), shade(col, 0.12));
  ink(ctx, [[-400, 790], [4200, 790]], 5, { seed: 900, breaks: 0.15 }); ink(ctx, [[-400, 836], [4200, 836]], 5, { seed: 901, breaks: 0.15 });
  for (let x = -300; x < 4200; x += 120) ink(ctx, [[x, 800], [x, 826]], 3, { seed: 902 + x, taper: false });
  HIST.forEach((h, i) => { if (Math.abs(h.x - cx) < 1500) yearCard(ctx, t, h, i); });
  // 2026: "billions of hours" starburst
  const bk = pop(t, wt('V07', 'billions'));
  if (bk > 0) { ctx.save(); ctx.translate(3400 + 380, 260); ctx.scale(bk, bk); ctx.rotate(-0.12);
    star(ctx, 0, 0, 170, { n: 14, inner: 0.72, fill: EG.orange, line: 4, rot: twos(t) * 0.3 });
    text(ctx, 'BILLIONS', 0, -6, { font: '52px Slab', fill: PAL.white, align: 'center' }); text(ctx, 'of hours', 0, 44, { font: '600 34px Jost', fill: PAL.white, align: 'center' }); ctx.restore(); }
  ctx.restore();
  return { focus: [W / 2 + 380, 260] };
}
SC.V05 = history; SC.V06 = history; SC.V07 = history;

SC.V08 = (ctx, t, s) => {
  const col = GROUND.V08; room(ctx, col); const u = t - s.t0;
  const acts = [['pan', 'grip a pan', 'GRIP'], ['towel', 'fold a towel', 'FOLD'], ['screwdriver', 'turn a screw', 'TURN']];
  let cur = -1; acts.forEach((a, i) => { if (t >= wt('V08', a[1]) - 0.3) cur = i; });
  const base = { who: 'ada', x: 520, y: 860, s: 1.0, view: 'q', face: talk(t, s), headcam: 1, chestcam: 1, rec: Math.floor(t * 2) % 2, blink: blinkAt(u, [1.2, 4.4, 7.3]) };
  const wig = Math.sin(twos(t) * 8) * 0.12;
  const pose = cur < 0 ? { ...base, armF: { a1: 0.5, a2: -0.4 }, handF: 'point' } : { ...base, armF: { a1: 0.9 + wig, a2: 0.1 + wig }, handF: 'grip',
    prop: { kind: acts[cur][0], hand: 'F', dx: 4, dy: -4, rot: cur === 1 ? 0.2 : cur === 2 ? -0.3 + wig * 3 : 0, egg: true } };
  drawPerson(ctx, pose, t);
  // the robot copies half a beat later
  const rc = acts.findIndex((a, i) => i === cur && t >= wt('V08', a[1]) + 0.3);
  const rw = Math.sin(twos(t - 0.25) * 8) * 0.12;
  drawRobot(ctx, 1400, 860, { s: 1.0, dir: -1, face: rc >= 0 ? 'happy' : 'wow', look: [-8, 6], grip: rc >= 0 ? 0.9 : 0.2,
    armF: rc >= 0 ? { a1: 0.6 + rw, a2: 0.1 + rw } : { a1: 1.2, a2: 1.4 }, prop: rc >= 0 ? { kind: acts[rc][0], hand: 'F', rot: rc === 2 ? -0.3 + rw * 3 : 0, egg: true } : null });
  // watching line: robot eye → Ada's hand
  const wk = seg(t, wt('V08', 'watching hands') - 0.2, wt('V08', 'watching hands') + 0.4);
  if (wk > 0) { const hand = toScreen(pose, [140, -330]); dashed(ctx, [[1370, 450], [1100, 380], hand], 4, 14, 10, -t * 40, COL.ink, wk); }
  acts.forEach((a, i) => label(ctx, t, wt('V08', a[1]), a[2], 760 + i * 200, 300, { px: 44, weight: 700, track: 8, fill: i === cur ? EG.orangeD : COL.ink }));
  const dk = wt('V08', 'real human data');
  if (t > dk) { const k = pop(t, dk); ctx.save(); ctx.translate(1560, 240); ctx.scale(k, k); star(ctx, 0, 0, 120, { n: 12, inner: 0.7, fill: PAL.white, line: 3.6 }); text(ctx, 'HIGH', 0, -6, { font: '40px Slab', fill: COL.ink, align: 'center' }); text(ctx, 'DEMAND', 0, 34, { font: '30px Slab', fill: EG.orangeD, align: 'center' }); ctx.restore();
    tag(ctx, t, dk + 0.2, 'Real human data', 960, 640, { align: 'center' }); }
  return { focus: [960, 520] };
};
SC.V09 = (ctx, t, s) => {
  const col = GROUND.V09; room(ctx, col); const u = t - s.t0;
  // desk + chair
  shape(ctx, rrect(230, 636, 170, 26, 8), { fill: EG.orange, line: 3.6, seed: 63 }); [[250, -1], [380, 1]].forEach(([x, d], i) => ink(ctx, [[x, 660], [x + d * 16, 860]], 8, { seed: 61 + i, taper: false }));
  drawPerson(ctx, { who: 'annot', x: 290, y: 860, s: 0.92, view: 'q', seated: true, face: t > wt('V09', 'draw boxes') ? 'focus' : talk(t, s), blink: blinkAt(u, [2.2, 6.1]),
    armF: reach({ view: 'q' }, 'F', 230, -370 + Math.sin(twos(t) * 5) * 10, 1), handF: 'point', prop: null }, t);
  // the monitor
  const tA = wt('V09', 'draw boxes'), tK = wt('V09', 'mark keypoints'), tL = wt('V09', 'tag every'), tP = wt('V09', 'pick up'), tR = tP + 1.8;
  const real = t > Math.min(s.t1 - 2.2, tR);
  drawTV(ctx, 1240, 420, 820, 470, (g, w, h) => {
    if (real) { img(g, 'mk_ops_annot', 0, 0, w, h, { contain: false }); return; }
    const P = pov(g, w, h * 0.82, { s: 0.75, knife: true, left: [w * 0.38 + Math.sin(twos(t) * 6) * 6, h * 0.55], right: [w * 0.62, h * 0.56] });
    const box = (x, y, bw, bh, c, lab, t0, below = true) => { const k = seg(t, t0, t0 + 0.5); if (k <= 0) return; ink(g, subpath([[x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh], [x, y]], eo(k)), 5, { color: c, taper: false, seed: 980 + x });
      if (k >= 1) { const ly = below ? y + bh : y - 30; shape(g, rect(x, ly, measure(g, lab, '600 20px Jost') + 20, 30), { fill: c, line: 0, off: [0, 0], grain: 0 }); text(g, lab, x + 10, ly + 21, { font: '600 20px Jost', fill: PAL.white }); } };
    box(P.L[0] - 60, P.L[1] - 60, 120, 110, EG.orange, 'HAND', tA); box(P.R[0] - 60, P.R[1] - 60, 120, 110, EG.orange, 'HAND', tA + 0.3); box(w * 0.36, h * 0.40, w * 0.28, h * 0.10, EG.teal, 'CARROT', tA + 0.7, false);
    for (let k = 0; k < 8; k++) { const kp = pop(g ? t : 0, tK + k * 0.12, 0.2); if (kp <= 0) continue; const hnd = k < 4 ? P.L : P.R, a = -1.6 + (k % 4) * 0.45;
      shape(g, ellipse(hnd[0] + Math.cos(a) * 42, hnd[1] + Math.sin(a) * 42, 8 * kp, 8 * kp, 10), { fill: PAL.mustard, line: 2.4, seed: 990 + k, grain: 0 }); }
    // the action timeline strip
    const ty = h * 0.84; g.fillStyle = PAL.ink; g.fillRect(0, ty, w, h - ty);
    if (t > tL) { ['PICK UP', 'POUR', 'PLACE'].forEach((c, i) => { const k = pop(t, tP + i * 0.45); if (k <= 0) return; const x = 40 + i * 250, ww = 220;
      shape(g, rrect(x, ty + 16, ww * k, 44, 8), { fill: [EG.orange, EG.teal, PAL.mustard][i], line: 0, off: [0, 0], grain: 0 }); if (k > 0.9) text(g, c, x + ww / 2, ty + 47, { font: '700 22px Jost', fill: PAL.white, align: 'center' }); }); }
    const ph = (u / 6) % 1; g.fillStyle = PAL.white; g.fillRect(w * ph, ty, 4, h - ty);
  }, { cab: PAL.brownL });
  if (real) label(ctx, t, Math.min(s.t1 - 2.2, tR), 'THE EGVOX ANNOTATION WORKSPACE', 1240, 780, { px: 24 });
  tag(ctx, t, tA, 'Boxes · keypoints · action timeline', 470, 300, { align: 'center', maxW: 560 });
  return { focus: [1240, 420] };
};
SC.V10 = (ctx, t, s) => {
  const col = GROUND.V10; room(ctx, col); const u = t - s.t0;
  const qs = [['match the project spec', 'SPEC'], ['labels correct', 'LABELS'], ['give consent', 'CONSENT']];
  const tS = wt('V10', 'Only accepted') - 0.2;
  const sw = seg(t, tS - 0.35, tS), hit = t >= tS;
  drawPerson(ctx, { who: 'qa', x: 380, y: 860, s: 1.02, view: 'q', face: hit ? 'happy' : talk(t, s), blink: blinkAt(u, [1.9, 5.2]),
    armB: { a1: 0.9, a2: -0.6 }, handB: 'grip', prop: { kind: 'clipboard', hand: 'B', dx: 0, dy: -30 },
    armF: hit ? { a1: 0.1, a2: 0.9 } : { a1: lerp(1.3, -0.4, sw), a2: lerp(1.5, -1.0, sw) }, handF: 'grip' }, t);
  // the checklist card
  shape(ctx, rrect(720, 260, 520, 470, 18), { fill: COL.paper, line: 4.4, seed: 70, grain: 0.15, off: [9, 8] });
  text(ctx, 'QA CHECKLIST', 980, 330, { font: '40px Slab', fill: COL.ink, align: 'center' });
  qs.forEach((q, i) => { const t0 = wt('V10', q[0]) + 0.4, y = 430 + i * 110;
    shape(ctx, rrect(780, y - 40, 60, 60, 8), { fill: PAL.white, line: 3.6, seed: 71 + i });
    check(ctx, 810, y - 10, 1, pop(t, t0), EG.teal); text(ctx, q[1], 870, y + 4, { font: '600 40px Jost', fill: COL.ink, track: 4 }); });
  // a clip card that gets the stamp
  ctx.save(); ctx.translate(1500, 480); ctx.rotate(0.04);
  shape(ctx, rrect(-200, -150, 400, 300, 16), { fill: PAL.ink, line: 0, seed: 75, off: [8, 8] });
  for (let i = 0; i < 6; i++) { shape(ctx, rect(-186 + i * 66, -140, 30, 18), { fill: COL.paper, line: 0, seed: 76, off: [0, 0], grain: 0 }); shape(ctx, rect(-186 + i * 66, 122, 30, 18), { fill: COL.paper, line: 0, seed: 77, off: [0, 0], grain: 0 }); }
  ctx.save(); ctx.beginPath(); ctx.rect(-180, -110, 360, 220); ctx.clip(); ctx.translate(-180, -110); pov(ctx, 360, 220, { s: 0.42 }); ctx.restore();
  if (hit) { const k = pop(t, tS, 0.2); ctx.save(); ctx.rotate(-0.18); ctx.scale(k * 1, k * 1); shape(ctx, rrect(-170, -48, 340, 96, 12), { fill: 'rgba(0,0,0,0)', line: 0 }); ink(ctx, rrect(-170, -48, 340, 96, 12), 8, { closed: true, color: EG.teal, seed: 78 });
    text(ctx, 'ACCEPTED', 0, 22, { font: '64px Slab', fill: EG.teal, align: 'center' }); ctx.restore(); }
  ctx.restore();
  return { focus: [1500, 480] };
};
const ROLES = [['Dataset Vendors', 'VENDOR', 'folder'], ['Enterprises', 'ENTERPRISE', 'building'], ['Contributors', 'CONTRIBUTOR', 'cam'], ['Data Annotators', 'ANNOTATOR', 'box'], ['QA Specialists', 'QA', 'check']];
function roleIcon(ctx, kind, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (kind === 'folder') { shape(ctx, [[-50, -36], [-14, -36], [-4, -26], [50, -26], [50, 40], [-50, 40]], { fill: PAL.mustard, line: 4, seed: 1100 }); }
  else if (kind === 'building') { shape(ctx, rect(-40, -54, 80, 104), { fill: PAL.blueL, line: 4, seed: 1101 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) shape(ctx, rect(-26 + j * 32, -40 + i * 28, 20, 16), { fill: PAL.blueD, line: 0, seed: 1102, off: [0, 0] }); }
  else if (kind === 'cam') camBox(ctx, 0, 0, 1.3, { rec: true, recOn: true });
  else if (kind === 'box') { ink(ctx, rrect(-46, -40, 92, 80, 4), 6, { closed: true, color: EG.orange, seed: 1103 }); shape(ctx, ellipse(0, 0, 14, 14, 14), { fill: PAL.mustard, line: 3, seed: 1104 }); }
  else check(ctx, 0, 0, 1.5, 1);
  ctx.restore();
}
SC.V11 = (ctx, t, s) => {
  const col = GROUND.V11; ctx.fillStyle = tint(EG.tealL, 0.55); ctx.fillRect(0, 0, W, H);
  rays(ctx, W / 2, 470, 32, 1600, PAL.white, { rot: t * 0.04, alpha: 0.6 });
  const lk = pop(t, wt('V11', 'EgvoX comes'));
  if (lk > 0) { ctx.save(); ctx.translate(W / 2, 400); ctx.scale(lk, lk); star(ctx, 0, 0, 380, { n: 18, inner: 0.82, fill: PAL.mustardL, line: 4, rot: twos(t) * 0.05 }); ctx.restore(); logoCard(ctx, W / 2, 400, 520, lk); }
  label(ctx, t, wt('V11', 'a marketplace'), 'THE MARKETPLACE FOR EGOCENTRIC VIDEO DATA', W / 2, 640, { px: 30, track: 5 });
  ROLES.forEach((r, i) => { const t0 = CUT ? s.vo.t + s.vo.d * 0.6 + i * 0.22 : wt('V11', r[0]), k = pop(t, t0); if (k <= 0) return; const x = 300 + i * 330, y = 790;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    shape(ctx, ellipse(0, 0, 92, 92, 50), { fill: COL.paper, line: 4.4, seed: 1110 + i, grain: 0.15 }); roleIcon(ctx, r[2], 0, -6, 0.95);
    ctx.restore(); label(ctx, t, t0 + 0.1, r[1], x, y + 124, { px: 24, weight: 700, track: 4 }); });
  return { focus: [W / 2, 400] };
};
SC.V12 = (ctx, t, s) => {
  const col = GROUND.V12; room(ctx, col); const u = t - s.t0;
  const st = [['creates a project', 'SPEC'], ['browses the talent', 'BROWSE'], ['presses Recruit', 'RECRUIT'], ['private offer', 'PRIVATE OFFER'], ['Funds are reserved', 'FUNDS RESERVED']].map(a => [wt('V12', a[0]) - 0.1, a[1]]);
  let cur = -1; st.forEach((a, i) => { if (t >= a[0]) cur = i; });
  const press = st[2][0] + 0.4;
  drawPerson(ctx, { who: 'vendor', x: 300, y: 860, s: 1.0, view: 'q', face: talk(t, s), blink: blinkAt(u, [2.4, 6.6]),
    armF: cur >= 0 ? { a1: -0.2, a2: -0.5 } : { a1: 1.3, a2: 1.52 }, handF: 'point', armB: { a1: 1.0, a2: -0.2 }, handB: 'grip', prop: cur < 1 ? { kind: 'folder', hand: 'B', dx: -10, dy: -40 } : null }, t);
  drawTV(ctx, 1150, 420, 860, 480, (g, w, h) => {
    g.fillStyle = PAL.white; g.fillRect(0, 0, w, h);
    if (cur <= 0) { // the spec sheet
      shape(g, rrect(w / 2 - 220, 40, 440, h - 80, 10), { fill: COL.paper, line: 3.6, seed: 1200 }); text(g, 'PROJECT SPEC', w / 2, 100, { font: '40px Slab', fill: COL.ink, align: 'center' });
      ['Task: cooking, hands in frame', 'Camera: head or chest', 'Length: 10-min clips', 'Consent: required'].forEach((l, i) => { check(g, w / 2 - 170, 160 + i * 66, 0.7, pop(t, st[0][0] + 0.3 + i * 0.25)); text(g, l, w / 2 - 130, 170 + i * 66, { font: '500 28px Jost', fill: COL.ink }); });
    } else if (cur === 1) img(g, 'mk_catalog_desk', 0, 0, w, h, { scroll: ss(seg(t, st[1][0], st[2][0])) * 0.5, fit: 'width' });
    else if (cur === 2) { const pk = seg(t, press - 0.1, press + 0.15), up = seg(t, press + 0.25, press + 0.5), d = Math.min(pk, 1 - up) * 12;
      shape(g, rrect(w / 2 - 230, h / 2 - 70 + d, 460, 140, 70), { fill: EG.teal, line: 5, seed: 1210, off: [0, 10 - d] }); text(g, 'RECRUIT', w / 2, h / 2 + 24 + d, { font: '72px Slab', fill: PAL.white, align: 'center' });
      const fk = seg(t, st[2][0], press); drawHand(g, w / 2 + 250, lerp(h + 60, h / 2 + 50 + d, eo(fk)), -Math.PI / 2 - 0.5, 'point', 1, 2.2, '#F0C29A');
      if (t > press) for (let i = 0; i < 6; i++) sparkle(g, w / 2 + Math.cos(i) * 300, h / 2 + Math.sin(i) * 120, 30 * pop(t, press + i * 0.04), { fill: PAL.mustard });
    } else if (cur === 3) { const fk = eo(seg(t, st[3][0], st[3][0] + 0.8));
      ctx.save(); g.save(); g.translate(lerp(-100, w / 2, fk), h / 2 - Math.sin(fk * Math.PI) * 60); g.rotate((1 - fk) * -0.4);
      shape(g, rect(-170, -110, 340, 220), { fill: COL.paper, line: 4.4, seed: 1220 }); ink(g, [[-170, -110], [0, 20], [170, -110]], 4.4, { seed: 1221 });
      shape(g, ellipse(0, 20, 34, 34, 24), { fill: '#C8463A', line: 3, seed: 1222 }); g.restore(); ctx.restore();
      text(g, 'PRIVATE OFFER', w / 2, h - 50, { font: '44px Slab', fill: COL.ink, align: 'center' });
    } else { img(g, 'dash_vendor', 0, 0, w, h, { fit: 'width', scroll: 0.1 });
      const im = IMG().dash_vendor; if (im) { const sc = w / im.width, oy = -(im.height * sc - h) * 0.1; ring(g, t, st[4][0] + 0.4, 20 * sc, 307 * sc + oy, 227 * sc, 82 * sc); ring(g, t, st[4][0] + 0.9, 736 * sc, 212 * sc + oy, 220 * sc, 82 * sc); } }
  }, { cab: PAL.brownL });
  // progress strip under the TV
  st.forEach((a, i) => { const x = 790 + i * 180, y = 790, on = i <= cur;
    shape(ctx, ellipse(x, y, 26, 26, 24), { fill: on ? EG.orange : COL.paper, line: 3.6, seed: 1230 + i, grain: 0.1 });
    if (i < 4) ink(ctx, [[x + 30, y], [x + 150, y]], 4, { seed: 1240 + i, breaks: on && i < cur ? 0 : 0.5 });
    text(ctx, a[1], x, y + 58, { font: `600 ${a[1].length > 10 ? 17 : 19}px Jost`, fill: COL.ink, align: 'center', track: 2 }); });
  if (cur === 4) tag(ctx, t, st[4][0] + 0.2, 'Funds reserved before any work', 330, 190, { align: 'center', maxW: 420, px: 30 });
  return { focus: [1150, 420] };
};
SC.V13 = (ctx, t, s) => {
  const col = GROUND.V13; room(ctx, col); const u = t - s.t0;
  drawPerson(ctx, { who: 'ada', x: 260, y: 860, s: 0.92, view: 'q', face: talk(t, s), headcam: 1, chestcam: 1, rec: Math.floor(t * 2) % 2, blink: blinkAt(u, [3.1, 7.7]),
    armF: { a1: 0.6, a2: -0.2 }, handF: 'grip', prop: { kind: 'phone', hand: 'F', dx: 10, dy: -30 } }, t);
  const tU = wt('V13', 'upload privately'), tR = wt('V13', 'Raw video'), tP = wt('V13', 'consented previews'), tQ = wt('V13', 'QA reviews'), tPay = wt('V13', 'payment'), tC = wt('V13', 'No chat'), tW = wt('V13', 'no public price');
  // row A: upload → locked box → preview
  const ua = pop(t, tU);
  if (ua > 0) { ctx.save(); ctx.translate(700, 330); ctx.scale(ua, ua);
    shape(ctx, kidney(0, 0, 120, 0), { fill: PAL.white, line: 4.4, seed: 1300 }); ink(ctx, [[0, 40], [0, -30]], 8, { seed: 1301, taper: false }); shape(ctx, [[-26, -20], [0, -50], [26, -20]], { fill: EG.orange, line: 3, seed: 1302 });
    ctx.restore(); label(ctx, t, tU, 'PRIVATE UPLOAD', 700, 460, { px: 22 });
    const up = (u * 0.8) % 1; shape(ctx, rect(560, 530 - up * 120, 40, 30), { fill: EG.teal, line: 2.6, seed: 1303, alpha: 1 - up }); }
  const rb = pop(t, tR);
  if (rb > 0) { ctx.save(); ctx.translate(1060, 330); ctx.scale(rb, rb);
    shape(ctx, rrect(-110, -70, 220, 150, 14), { fill: PAL.ink, line: 0, seed: 1310, off: [8, 8] }); text(ctx, 'RAW', 0, 10, { font: '44px Slab', fill: COL.paper, align: 'center' });
    ink(ctx, ellipse(0, -96, 34, 40, 30, Math.PI, TAU), 9, { seed: 1311 }); shape(ctx, rrect(-46, -100, 92, 66, 10), { fill: PAL.mustard, line: 4, seed: 1312 }); shape(ctx, ellipse(0, -70, 9, 9, 10), { fill: PAL.ink, line: 0, seed: 1313 });
    ctx.restore(); label(ctx, t, tR, 'STAYS PRIVATE', 1060, 460, { px: 22 }); }
  const pv = pop(t, tP);
  if (pv > 0) { ctx.save(); ctx.translate(1420, 330); ctx.scale(pv, pv);
    drawTV(ctx, 0, 0, 240, 160, (g, w, h) => pov(g, w, h, { s: 0.3 }), { legs: false, chin: 0, pad: 16, cab: EG.tealL });
    ctx.restore(); label(ctx, t, tP, 'CONSENTED PREVIEW', 1420, 460, { px: 22 }); }
  // row B: units, stamped, paid
  for (let i = 0; i < 3; i++) { const x = 760 + i * 230, y = 640, k = pop(t, tQ + i * 0.25); if (k <= 0) continue;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); shape(ctx, rrect(-80, -60, 160, 120, 12), { fill: COL.paper, line: 4, seed: 1320 + i }); text(ctx, 'UNIT ' + (i + 1), 0, -14, { font: '600 24px Jost', fill: COL.ink, align: 'center' }); ctx.restore();
    check(ctx, x, y + 26, 0.9, pop(t, tQ + 0.6 + i * 0.25));
    const ck = seg(t, tPay + i * 0.3, tPay + i * 0.3 + 0.45); if (ck > 0) { const cy = lerp(y - 160, y - 92, back(ck, 1.6)); shape(ctx, ellipse(x + 90, cy, 30, 30, 24), { fill: PAL.mustard, line: 3.6, seed: 1330 + i }); text(ctx, '$', x + 90, cy + 12, { font: '34px Slab', fill: PAL.mustardD, align: 'center' }); } }
  label(ctx, t, tPay, 'PAID PER ACCEPTED UNIT', 990, 760, { px: 24 });
  // NO badges
  const nb = (x, t0, draw, lab) => { const k = pop(t, t0); if (k <= 0) return; ctx.save(); ctx.translate(x, 640); ctx.scale(k, k); shape(ctx, ellipse(0, 0, 92, 92, 40), { fill: PAL.white, line: 4.4, seed: 1340 + x }); draw(); cross(ctx, 0, 0, 70, seg(t, t0 + 0.25, t0 + 0.45)); ctx.restore(); label(ctx, t, t0 + 0.2, lab, x, 770, { px: 22 }); };
  nb(1520, tC, () => { shape(ctx, [[-50, -40], [50, -40], [50, 24], [-6, 24], [-30, 48], [-24, 24], [-50, 24]], { fill: PAL.blueL, line: 4, seed: 1350 }); }, 'NO CHAT');
  nb(1760, tW, () => { shape(ctx, [[-50, -20], [-10, -54], [50, -54], [50, 14], [10, 50]], { fill: PAL.mustardL, line: 4, seed: 1351 }); text(ctx, '$', 14, 4, { font: '44px Slab', fill: COL.ink, align: 'center' }); }, 'NO PRICE WARS');
  return { focus: [990, 640] };
};
SC.V14 = (ctx, t, s) => {
  const col = GROUND.V14; room(ctx, col); const u = t - s.t0;
  drawPerson(ctx, { who: 'ada', x: 300, y: 860, s: 1.0, view: 'q', face: talk(t, s), headcam: 1, blink: blinkAt(u, [2.0, 5.4]), armF: { a1: -0.3, a2: -0.55 }, handF: 'point' }, t);
  const w = 900, h = 560, sc = w / 858, scr = ss(seg(t, s.t0 + 0.6, s.t1 - 0.8)) * 0.15;
  drawTV(ctx, 1170, 450, w, h, (g, ww, hh) => {
    img(g, 'dash_freelancer', 0, 0, ww, hh, { fit: 'width', scroll: scr });
    const oy = -(750 * sc - hh) * scr, R = (x0, y0, x1, y1, ph) => ring(g, t, wt('V14', ph), x0 * sc, y0 * sc + oy, (x1 - x0) * sc, (y1 - y0) * sc);
    R(691, 131, 848, 205, 'work orders'); R(18, 413, 216, 485, 'accepted units'); R(18, 312, 216, 397, 'earnings'); R(439, 312, 638, 397, 'payouts'); R(541, 243, 644, 278, 'US dollars');
  }, { cab: PAL.brownL });
  // "sample workspace" chip
  shape(ctx, rrect(1510, 150, 230, 44, 22), { fill: PAL.mustard, line: 3, seed: 1400 }); text(ctx, 'SAMPLE WORKSPACE', 1625, 180, { font: '600 18px Jost', fill: COL.ink, align: 'center', track: 2 });
  tag(ctx, t, wt('V14', 'US dollars'), 'USD or IDR', 300, 220, { align: 'center', px: 32 });
  return { focus: [1170, 450] };
};
SC.V15 = (ctx, t, s) => {
  const col = GROUND.V15; room(ctx, col);
  const items = [['Flexible work', 'Flexible · from home', 'home'], ['daily routine', 'Your routine = a skill', 'star'], ['US dollars', 'USD per accepted hour', 'coin']];
  items.forEach((it, i) => { const t0 = wt('V15', it[0]) - 0.1, k = pop(t, t0); if (k <= 0) return; const x = 480 + i * 480, y = 450;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    star(ctx, 0, 0, 200, { n: 16, inner: 0.84, fill: PAL.white, off: [0, 0], rot: i * 0.2 + twos(t) * 0.05 });
    shape(ctx, ellipse(0, 0, 165, 165, 64), { fill: [PAL.blue, PAL.mustard, EG.tealL][i], line: 5, seed: 1500 + i, grain: 0.3 });
    if (it[2] === 'home') { shape(ctx, [[-80, 0], [0, -76], [80, 0], [60, 0], [60, 80], [-60, 80], [-60, 0]], { fill: COL.paper, line: 4.4, seed: 1510 }); shape(ctx, rect(-18, 30, 36, 50), { fill: EG.orange, line: 3, seed: 1511 });
      shape(ctx, ellipse(70, -70, 44, 44, 30), { fill: PAL.white, line: 4, seed: 1512 }); ink(ctx, [[70, -70], [70, -100]], 4, { seed: 1513 }); ink(ctx, [[70, -70], [70 + Math.cos(twos(t) * 2) * 26, -70 + Math.sin(twos(t) * 2) * 26]], 4, { seed: 1514 }); }
    else if (it[2] === 'star') { star(ctx, 0, -6, 110, { n: 5, inner: 0.45, fill: EG.orange, line: 4.4, rot: 0 }); }
    else { shape(ctx, ellipse(-20, 10, 90, 90, 40), { fill: PAL.mustard, line: 4.4, seed: 1520 }); text(ctx, '$', -20, 46, { font: '110px Slab', fill: PAL.mustardD, align: 'center' });
      shape(ctx, ellipse(70, -70, 44, 44, 30), { fill: PAL.white, line: 4, seed: 1521 }); ink(ctx, [[70, -70], [70, -100]], 4, { seed: 1522 }); ink(ctx, [[70, -70], [96, -70]], 4, { seed: 1523 }); }
    ctx.restore();
    label(ctx, t, t0 + 0.15, it[1].toUpperCase(), x, 720, { px: 28, weight: 700, track: 3 }); });
  return { focus: [W / 2, 450] };
};
SC.V16 = (ctx, t, s) => {
  const col = GROUND.V16; room(ctx, col);
  text(ctx, 'How to join', W / 2, 150, { font: '700 76px Oleo', fill: COL.ink, plate: PAL.white, off: [5, 4], align: 'center', alpha: eo(seg(t, s.t0, s.t0 + 0.4)) });
  const st = [['Step one', 'Create your account & choose your role', 'mk_register'], ['Step two', 'Build your capability profile & get verified', 'mk_freelancer'], ['Step three', 'Accept an offer, record to spec, get paid', 'mk_upload']];
  st.forEach((a, i) => { const t0 = wt('V16', a[0]), x = 400 + i * 560;
    medallionAt(ctx, t, t0, x, 320, i + 1, [PAL.blue, PAL.mustard, EG.tealL][i], 86);
    const k = pop(t, t0 + 0.35); if (k > 0) { ctx.save(); ctx.translate(x, 560); ctx.scale(k, k);
      drawTV(ctx, 0, 0, 180, 200, (g, w, h) => img(g, a[2], 0, 0, w, h, { fit: 'width', scroll: 0 }), { legs: false, chin: 0, pad: 14, cab: PAL.brownL }); ctx.restore(); }
    const f = fit(ctx, a[1], '600 {px}px Jost', 28, 460, 2, 20); if (t > t0 + 0.5) f.lines.forEach((l, j) => text(ctx, l, x, 740 + j * f.px * 1.25, { font: f.font, fill: COL.ink, align: 'center', alpha: eo(seg(t, t0 + 0.5, t0 + 0.8)) }));
  });
  return { focus: [W / 2, 400] };
};
function cta(ctx, t, s, still = false) {
  ctx.fillStyle = COL.paper; ctx.fillRect(0, 0, W, H);
  rays(ctx, W / 2, 330, 32, 1500, PAL.mustardL, { rot: still ? 0 : t * 0.04, alpha: 0.6 });
  const k0 = still ? 1 : pop(t, s.t0 + 0.2);
  logoCard(ctx, W / 2, 300, 600, k0);
  const kU = still ? 1 : pop(t, wt('V17', 'Visit')), kI = still ? 1 : pop(t, wt('V17', 'follow us'));
  if (kU > 0) { ctx.save(); ctx.translate(W / 2, 560); ctx.scale(kU, kU); shape(ctx, rrect(-380, -58, 760, 116, 58), { fill: EG.orange, line: 4.6, seed: 1600 }); text(ctx, 'www.egvox.com', 0, 24, { font: '68px Slab', fill: PAL.white, align: 'center' }); ctx.restore(); }
  if (kI > 0) { ctx.save(); ctx.translate(W / 2, 710); ctx.scale(kI, kI); shape(ctx, rrect(-380, -54, 760, 108, 54), { fill: PAL.white, line: 4.6, seed: 1601 });
    ink(ctx, rrect(-320, -30, 60, 60, 18), 6, { closed: true, seed: 1602 }); ink(ctx, ellipse(-290, 0, 15, 15, 20), 5, { closed: true, seed: 1603 }); shape(ctx, ellipse(-272, -18, 4, 4, 8), { fill: PAL.ink, line: 0, seed: 1604 });
    text(ctx, '@egvox.robotics', 40, 20, { font: '56px Slab', fill: COL.ink, align: 'center' }); ctx.restore(); }
  const wv = still ? 0 : Math.sin(twos(t) * 7) * 0.25;
  drawPerson(ctx, { who: 'ada', x: 300, y: 900, s: 0.95, view: 'front', face: 'happy', headcam: 1, chestcam: 1, armF: { a1: -0.9, a2: -1.5 + wv }, handF: 'open' }, t);
  drawRobot(ctx, 1640, 900, { s: 0.9, dir: -1, face: 'happy', armF: { a1: -1.1, a2: -1.6 - wv } });
  return { focus: [W / 2, 300] };
}
SC.V17 = (ctx, t, s) => cta(ctx, t, s);
SC.END = (ctx, t, s) => {
  const v = sec('V17'); const r = cta(ctx, Math.min(t, v.t1 - 1e-3), v, true);
  const close = eio(seg(t, s.t1 - 2.2, s.t1 - 0.8));
  if (close > 0) { const R = lerp(2300, 0, close);
    ctx.save(); ctx.fillStyle = COL.ink; ctx.beginPath(); ctx.rect(-10, -10, W + 20, H + 20); ctx.arc(W / 2, 300, Math.max(0.1, R), 0, TAU, true); ctx.fill(); ctx.restore();
    if (R > 1) ink(ctx, ellipse(W / 2, 300, R, R, 80), 5, { closed: true, color: COL.paper, seed: 950 }); }
  return r;
};

// ------------------------------------------------------------------ renderer + transitions
let NOHEAD = false;
function drawSection(ctx, t, s) { ctx.save(); const r = SC[s.id](ctx, t, s) || {}; if (!NOHEAD) lessonHeader(ctx, t, s); ctx.restore(); return r; }
const HISTORY = new Set(['V06', 'V07']);
export function renderFilm(ctx, t, Q) {
  setClock(t);
  const S = T.S, idx = S.indexOf(section(t)), s = S[idx], nx = S[idx + 1], pv = S[idx - 1];
  ctx.save();
  const irisOut = nx && LESSON[nx.id] && t >= nx.t0 - BEAT * 0.6 ? nx : null;
  const irisIn = LESSON[s.id] && pv && t < s.t0 + BEAT * 0.5 ? s : null;
  const wipe = pv && !LESSON[s.id] && !HISTORY.has(s.id) && s.id !== 'END' && t < s.t0 + 0.35;
  if (irisOut || irisIn) {
    const inc = irisOut || irisIn, prev = S[S.indexOf(inc) - 1], n = LESSON[inc.id][0];
    const k = eio(seg(t, inc.t0 - BEAT * 0.6, inc.t0 + BEAT * 0.5));
    const tp = Math.min(t, inc.t0 - 1e-3);
    const f = drawSection(ctx, tp, prev).focus || [W / 2, H / 2];
    const ms = inc.t0 - BEAT * 1.6;
    if (k <= 0) medallionAt(ctx, t, ms, f[0], f[1], n, [PAL.blue, PAL.mustard, PAL.avocado, COL.powder, PAL.pink, EG.tealL, PAL.blueL][n - 1]);
    else {
      const cx = lerp(f[0], W / 2, k), cy = lerp(f[1], H / 2, k), r = lerp(100, 1250, k * k);
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip(); drawSection(ctx, Math.max(t, inc.t0 + 1e-3), inc); ctx.restore();
      ink(ctx, ellipse(cx, cy, r, r, 90), 7, { closed: true, seed: 960 });
      if (k < 0.5) { ctx.save(); ctx.globalAlpha = 1 - k * 2; ctx.translate(cx, cy); ctx.scale(1 + k * 3, 1 + k * 3);
        text(ctx, String(n), 0, 38, { font: '110px Slab', fill: COL.ink, plate: PAL.white, off: [5, 5], align: 'center' }); ctx.restore(); }
    }
  } else if (wipe) {
    const k = eio(seg(t, s.t0, s.t0 + 0.35)), up = s.id === 'V16' || s.id === 'V17';
    drawSection(ctx, pv.t1 - 1e-3, pv);
    ctx.save(); ctx.beginPath(); if (up) ctx.rect(0, H * (1 - k), W, H); else ctx.rect(W * (1 - k), 0, W, H); ctx.clip(); drawSection(ctx, t, s); ctx.restore();
    if (up) ink(ctx, [[-10, H * (1 - k)], [W + 10, H * (1 - k)]], 6, { seed: 963 }); else ink(ctx, [[W * (1 - k), -10], [W * (1 - k), H + 10]], 6, { seed: 962 });
  } else drawSection(ctx, t, s);
  ctx.restore();
  paperFinish(ctx, W, H, 1);
  if (!(Q && Q.has('nosubs'))) subtitle(ctx, t);
}
// ------------------------------------------------------------------ 9:16: the landscape stage framed in a portrait page
let STAGE = null;
const PW = 1080, PH = 1920, PS = 0.7, PY = 600;
function currentLesson(t) { let L = null; for (const s of T.S) { if (s.t0 > t + 1e-6) break; if (LESSON[s.id]) L = [s, LESSON[s.id]]; else if (s.id === 'V01') L = null; else if (s.id === 'V16') L = [s, [0, 'How to join']]; else if (s.id === 'V17') L = [s, [0, 'Join EgvoX today']]; } return L; }
function subtitleP(ctx, t) {
  const cue = subs().find(s => t >= s.t0 && t < s.t1); if (!cue) return;
  const a = Math.min(ss(seg(t, cue.t0, cue.t0 + 0.16)), 1 - ss(seg(t, cue.t1 - 0.16, cue.t1)));
  const f = fit(ctx, cue.text, '600 {px}px Jost', 54, 900, 2, 40);
  const lw = Math.max(...f.lines.map(l => measure(ctx, l, f.font))), w = lw + 100, h = 50 + f.lines.length * f.px * 1.25, x = PW / 2 - w / 2, y = 1480 - h / 2;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 12);
  shape(ctx, rrect(x, y, w, h, 16), { fill: COL.paper, line: 3.6, seed: 905, grain: 0.15, breaks: 0.08, off: [6, 6] });
  f.lines.forEach((l, i) => text(ctx, l, PW / 2, y + 25 + f.px * 0.95 + i * f.px * 1.25, { font: f.font, fill: COL.ink, align: 'center' }));
  ctx.restore();
}
function renderPortrait(ctx, t, Q) {
  if (!STAGE) STAGE = new OffscreenCanvas(W, H);
  const g = STAGE.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0);
  NOHEAD = true; renderFilm(g, t, new URLSearchParams('nosubs=1')); NOHEAD = false;
  setClock(t);
  const s = section(t), col = GROUND[s.id] || COL.paper;
  ctx.fillStyle = shade(col, 0.06); ctx.fillRect(0, 0, PW, PH);
  rays(ctx, PW / 2, 330, 28, 1300, tint(col, 0.25), { rot: twos(t) * 0.02, alpha: 0.5 });
  const fw = W * PS, fh = H * PS, fx = (PW - fw) / 2, fy = PY;
  shape(ctx, rect(-20, fy - 14, PW + 40, fh + 28), { fill: COL.ink, line: 0, off: [0, 0], grain: 0 });
  ctx.drawImage(STAGE, fx, fy, fw, fh);
  ink(ctx, [[-10, fy], [PW + 10, fy]], 6, { seed: 970 }); ink(ctx, [[-10, fy + fh], [PW + 10, fy + fh]], 6, { seed: 971 });
  // top band: logo + the lesson in progress
  const im = IMG().logo; if (im) { const lw = 300, lh = lw * im.height / im.width; shape(ctx, rrect(PW / 2 - lw / 2 - 26, 92 - lh / 2 - 18, lw + 52, lh + 36, 18), { fill: PAL.white, line: 3.6, seed: 972, off: [6, 5] }); ctx.drawImage(im, PW / 2 - lw / 2, 92 - lh / 2, lw, lh); }
  const L = currentLesson(t);
  if (L) { const [ls, [n, title]] = L, k = eo(seg(twos(t), ls.t0 + 0.1, ls.t0 + 0.5));
    ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 20);
    if (n) { shape(ctx, ellipse(PW / 2, 300, 62, 62, 40), { fill: COL.ink, line: 0, seed: 973, off: [0, 0] }); text(ctx, String(n), PW / 2, 326, { font: '72px Slab', fill: COL.paper, align: 'center' });
      text(ctx, `LESSON ${n} OF ${N_LESSONS}`, PW / 2, 412, { font: '600 28px Jost', fill: COL.ink, align: 'center', track: 8 }); }
    const f = fit(ctx, title, '{px}px Slab', 84, 990, 1, 44);
    f.lines.forEach((l, i) => text(ctx, l, PW / 2, (n ? 505 : 380) + i * f.px * 1.05, { font: f.font, fill: COL.ink, plate: PAL.white, off: [5, 5], align: 'center' }));
    ctx.restore();
  } else if (s.id === 'V01') { text(ctx, 'Learn & Earn', PW / 2, 330, { font: '700 92px Oleo', fill: COL.ink, plate: PAL.mustard, off: [5, 4], align: 'center' });
    text(ctx, 'Egocentric video · Data annotation', PW / 2, 440, { font: '600 34px Jost', fill: COL.ink, align: 'center' }); text(ctx, 'The EgvoX marketplace', PW / 2, 492, { font: '600 34px Jost', fill: COL.ink, align: 'center' }); }
  // footer
  text(ctx, 'www.egvox.com  ·  @egvox.robotics', PW / 2, 1830, { font: '600 34px Jost', fill: COL.ink, align: 'center', track: 2 });
  paperFinish(ctx, PW, PH, 1);
  if (!(Q && Q.has('nosubs'))) subtitleP(ctx, t);
  if (s.id === 'END') { const close = eio(seg(t, s.t1 - 2.2, s.t1 - 0.8)); if (close > 0) { ctx.save(); ctx.globalAlpha = close; ctx.fillStyle = COL.ink; ctx.fillRect(0, 0, PW, PH); ctx.restore(); } }
}
export function render(ctx, t, Q) { if (Q && Q.get('portrait') === '1') renderPortrait(ctx, t, Q); else renderFilm(ctx, t, Q); }
export function texts(t, portrait) {
  if (portrait) { const cue = subs().find(s => t >= s.t0 && t < s.t1); return cue ? [{ id: 'cap', text: cue.text, x0: 60, y0: 1380, x1: 1020, y1: 1580, pass: true }] : []; }
  const cue = subs().find(s => t >= s.t0 && t < s.t1);
  return cue ? [{ id: 'cap', text: cue.text, x0: 280, y0: 950, x1: 1640, y1: 1030, pass: true }] : [];
}

// ------------------------------------------------------------------ sound events (same times as the pictures)
const ev = (t, type, o = {}) => EVS.push({ t: +t.toFixed(4), type, ...o });
function buildEvents() {
  EVS = []; CUES = null;
  const S = T.S;
  S.forEach(s => { ev(s.t0, 'section', { id: s.id, t1: +s.t1.toFixed(4), lesson: LESSON[s.id] ? LESSON[s.id][0] : 0 }); if (s.vo) ev(s.vo.t, 'vo', { id: s.id, d: +s.vo.d.toFixed(3) }); });
  S.forEach((s, i) => {
    if (LESSON[s.id] && i > 0) { ev(s.t0 - BEAT * 1.6, 'stamp'); ev(s.t0 - BEAT * 0.6, 'iris', { dur: BEAT * 1.1 }); ev(s.t0 + 0.1, 'slide'); }
    else if (i > 0 && !HISTORY.has(s.id) && s.id !== 'END') ev(s.t0, 'swish');
  });
  const v1 = sec('V01'); ev(B(v1, 1), 'pop'); ev(B(v1, 2), 'pen', { dur: 0.6 }); ev(B(v1, 5), 'pop'); ev(B(v1, 6), 'whistle');
  ev(wt('V02', 'The camera goes'), 'pop'); ev(wt('V02', 'Egocentric means'), 'pop');
  ev(wt('V03', 'Strapped'), 'click'); ev(wt('V03', 'Strapped') + 0.3, 'pop'); ev(wt('V03', 'Strapped') + 0.6, 'pip');
  ev(wt('V04', 'Clipped'), 'buckle'); ev(wt('V04', 'Clipped') + 0.2, 'click'); ev(wt('V04', 'stays steady'), 'pop');
  HIST.forEach((h, i) => { ev(wt(h.id, h.ph) - 0.6, 'truck', { dur: 1.1 }); ev(wt(h.id, h.ph) - 0.15, 'stamp', { gain: 0.7 }); if (i === 1) for (let k = 0; k < 6; k++) ev(wt(h.id, h.ph) + k * BEAT * 2, 'flutter'); if (i === 3) for (let k = 0; k < 9; k++) ev(wt(h.id, h.ph) + 0.3 + k * 0.18, 'pip', { n: k % 5 }); });
  ev(wt('V07', 'billions'), 'burst');
  ['grip a pan', 'fold a towel', 'turn a screw'].forEach(p => { ev(wt('V08', p), 'pop'); ev(wt('V08', p) + 0.3, 'wood'); }); ev(wt('V08', 'real human data'), 'burst');
  ev(wt('V09', 'draw boxes'), 'marker', { dur: 1.2 }); for (let k = 0; k < 8; k++) ev(wt('V09', 'mark keypoints') + k * 0.12, 'pip', { n: k % 5 }); [0, 1, 2].forEach(k => ev(wt('V09', 'pick up') + k * 0.45, 'pop'));
  ['match the project spec', 'labels correct', 'give consent'].forEach(p => ev(wt('V10', p) + 0.4, 'tick')); ev(wt('V10', 'Only accepted') - 0.2, 'qastamp');
  ev(wt('V11', 'EgvoX comes'), 'burst'); ROLES.forEach(r => ev(wt('V11', r[0]), 'pop'));
  const r12 = wt('V12', 'presses Recruit') - 0.1; ev(wt('V12', 'creates a project'), 'paper'); ev(wt('V12', 'browses'), 'swish'); ev(r12 + 0.4, 'button'); ev(wt('V12', 'private offer'), 'whoosh', { dur: 0.6 }); ev(wt('V12', 'Funds are reserved'), 'lock');
  ev(wt('V12', 'presses Recruit') - 0.1 - BEAT, 'silence', { dur: BEAT });
  ev(wt('V13', 'upload privately'), 'pop'); ev(wt('V13', 'Raw video'), 'lock'); ev(wt('V13', 'consented previews'), 'pop'); [0, 1, 2].forEach(i => { ev(wt('V13', 'QA reviews') + 0.6 + i * 0.25, 'tick'); ev(wt('V13', 'payment') + i * 0.3 + 0.3, 'coin'); }); ev(wt('V13', 'No chat') + 0.3, 'buzz'); ev(wt('V13', 'no public price') + 0.3, 'buzz');
  ['work orders', 'accepted units', 'earnings', 'payouts', 'US dollars'].forEach(p => ev(wt('V14', p), 'pen', { dur: 0.35 }));
  ['Flexible work', 'daily routine', 'US dollars'].forEach((p, i) => ev(wt('V15', p) - 0.1, 'chime', { n: i }));
  ['Step one', 'Step two', 'Step three'].forEach((p, i) => { ev(wt('V16', p), 'stamp'); ev(wt('V16', p) + 0.35, 'pop'); });
  const v17 = sec('V17'); ev(v17.t0 - BEAT, 'silence', { dur: BEAT }); ev(v17.t0 + 0.2, 'burst'); ev(wt('V17', 'Visit'), 'pop'); ev(wt('V17', 'follow us'), 'pop');
  const e = sec('END'); ev(e.t1 - 2.2, 'iris', { dur: 1.4 }); ev(e.t1 - 0.8, 'final');
  if (CUT) ROLES.forEach((r, i) => ev(sec('V11').vo.t + sec('V11').vo.d * 0.6 + i * 0.22, 'pop'));
  EVS = EVS.filter(e => e.t >= 0 && !(CUT && e.type === 'pop' && Math.abs(e.t - sec('V11').vo.t - sec('V11').vo.d * 0.5) < 1e-3));
  EVS.sort((a, b) => a.t - b.t);
}
