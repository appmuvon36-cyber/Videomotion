// EgvoX · "From Spec to Dataset" — one isometric board, eight stations, one tracked clip; a second board for Enterprise.
// Timeline from the narration (vo.js → VO_DUR); every beat hangs on a phrase. Pure module except render().
import { Iso, PAL, tri, pin, inset, ring, cutLine, hatch, haloText as _ht, person, iconGrid, clamp, lerp, seg, ss, eo, eio, back, hash, TAU, C30, S30, mix, hex } from './engine.js';

const haloText = (g, s, x, y, o = {}) => { if (o.a === undefined) return _ht(g, s, x, y, o); if (o.a <= 0) return 0; g.save(); g.globalAlpha *= o.a; const w = _ht(g, s, x, y, o); g.restore(); return w; };
export const BPM = 110, B = 60 / BPM;
export const VO = {
  B01: 'Robotics and AI teams need egocentric video they can trust. Here is how EgvoX takes a dataset from spec to delivery.',
  B02: 'It starts with a verified Dataset Vendor and a project spec: activities, camera mounting, resolution, volume, and acceptance criteria.',
  B03: 'Discover Contributors, Data Annotators and QA Specialists by capability and equipment, not by price. Shortlist them, then recruit.',
  B04: 'Every binding offer is private, and funds are reserved in your Recruitment Balance before work begins. Accepted terms become a versioned Work Order.',
  B05: 'Contributors record to your capture spec, in real kitchens, workshops and warehouses, with head and chest cameras.',
  B06: 'Raw video goes straight into private storage: checksummed, quarantined and validated. It is never public.',
  B07: 'Add annotation when you need it: hands, objects and actions, labeled to your schema.',
  B08: 'Independent QA reviews every unit against the spec, the labels and consent. Only accepted units are paid, and only accepted units ship.',
  B09: 'You receive a complete dataset package: files, metadata, annotations, and a data rights manifest.',
  B10: 'Need it fully managed? Enterprises sign one contract, and EgvoX runs collection, annotation and QA under your SLA.',
  B11: 'EgvoX. From spec to dataset. Start your project at www.egvox.com.',
};
const CAPTXT = { B01: "Robotics and AI teams need egocentric video they can trust. Here's how EgvoX takes a dataset from spec to delivery." };
// colour = meaning
const C = { data: '#027F86', contrib: '#FC840E', annot: '#6F55C7', qa: '#3E9B5F', org: '#2E4A6B', money: '#E3B341', bad: '#C8463A', ground: '#F3EEE4', ink: '#22313A', stone: '#C9C2B4' };
const TR = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, tri(v)]));
const estimate = id => VO[id].split(/\s+/).length / 2.5 + .3;

export let DUR = 90; let SECS = [], EVS = [], SUBS = [];
const sec = id => SECS.find(s => s.id === id);
const wt = (id, ph, off = 0) => { const s = sec(id), i = VO[id].indexOf(ph); if (i < 0) throw new Error(`"${ph}" not in ${id}`); return s.vo + s.d * i / VO[id].length + off; };
const ev = (t, type, o = {}) => EVS.push({ t: +t.toFixed(3), type, ...o });
const pop = (t, t0, d = .35) => back(seg(t, t0, t0 + d), 2);
const T = {};

// ───────── camera keys: {x,y,z,k}
const KEYS = [];
const cam = (t0, d, to, e = eio) => KEYS.push({ t0, d, to, e });
function camAt(t) {
  let c = { x: 35, y: 11, z: 0, k: 18 }, lk = Math.log(c.k);
  for (const m of KEYS) { if (t <= m.t0) break; const p = m.e(seg(t, m.t0, m.t0 + m.d)); c = { x: lerp(c.x, m.to.x, p), y: lerp(c.y, m.to.y, p), z: lerp(c.z, m.to.z, p) }; lk = lerp(lk, Math.log(m.to.k), p); }
  return { ...c, k: Math.exp(lk) };
}
// stations
const ST = { hq: 6, tal: 15, vault: 24, homes: 33, store: 43, annot: 51, qa: 58.5, pkg: 66 };
const ROUTE_Y = 12;

export function build(durs = {}) {
  EVS = []; SUBS = []; KEYS.length = 0; SECS = [];
  let t = 0;
  for (const id of Object.keys(VO)) { const d = durs[id] ?? estimate(id), lead = id === 'B01' ? 2.0 : .55, tail = id === 'B11' ? 4.2 : .5;
    const beats = Math.ceil((lead + d + tail) / B - 1e-6); SECS.push({ id, t0: t, t1: t + beats * B, vo: t + lead, d }); t += beats * B; }
  DUR = t;
  for (const s of SECS) { ev(s.vo, 'vo', { id: s.id, d: +s.d.toFixed(3) }); ev(s.t0, 'section', { id: s.id }); }
  for (const s of SECS) { const txt = CAPTXT[s.id] || VO[s.id], parts = splitCap(txt), tot = parts.reduce((a, p) => a + p.length, 0); let c = s.vo;
    parts.forEach(p => { const d = s.d * p.length / tot; SUBS.push({ t0: c, t1: c + d + .35, text: p }); c += d; }); }
  SUBS.forEach((q, i) => { const nx = SUBS[i + 1]; q.t1 = Math.max(q.t0 + 1.8, q.t1); if (nx) q.t1 = Math.min(q.t1, nx.t0 - .02); });
  const S = id => sec(id);
  // B01 — the board assembles
  T.boardIn = .2; T.stIn = Object.values(ST).map((x, i) => .9 + i * B / 2); T.stIn.forEach((x, i) => ev(x, 'block', { n: i }));
  cam(0, .01, { x: 31.75, y: 7.75, z: 0, k: 16 }); cam(.2, S('B01').t1, { x: 31.75, y: 7.75, z: 0, k: 17.2 }, ss);
  // B02 — HQ + spec
  const b2 = S('B02'); T.verified = wt('B02', 'verified'); T.spec = wt('B02', 'project spec'); T.specRows = ['activities', 'camera mounting', 'resolution', 'volume', 'acceptance criteria'].map(p => wt('B02', p));
  cam(b2.t0 - .3, 1.2, { x: ST.hq + 2, y: 7, z: 3, k: 50 }); ev(T.verified, 'chime'); T.specRows.forEach(x => ev(x, 'tick'));
  // B03 — talent catalog
  const b3 = S('B03'); T.roles = [wt('B03', 'Contributors'), wt('B03', 'Data Annotators'), wt('B03', 'QA Specialists')]; T.filter = wt('B03', 'capability'); T.price = wt('B03', 'not by price'); T.short = wt('B03', 'Shortlist'); T.recruit = wt('B03', 'recruit');
  cam(b3.t0 - .2, 1.0, { x: ST.tal, y: 7.5, z: 2, k: 50 }); T.roles.forEach(x => ev(x, 'pop')); ev(T.filter, 'scan', { d: 1 }); ev(T.price + .3, 'buzz'); ev(T.short, 'pop'); ev(T.recruit, 'stamp');
  // B04 — vault, private offer, Work Order
  const b4 = S('B04'); T.offer = wt('B04', 'binding offer'); T.funds = wt('B04', 'funds are reserved'); T.wo = wt('B04', 'versioned Work Order');
  cam(b4.t0 - .2, 1.0, { x: ST.vault - 3, y: 8, z: 2, k: 40 }); cam(T.funds - .4, .9, { x: ST.vault, y: 7.5, z: 2.5, k: 48 });
  ev(T.offer, 'whoosh', { d: .8 }); for (let i = 0; i < 6; i++) ev(T.funds + i * .14, 'coin', { n: i }); ev(T.funds + 1.0, 'lock'); ev(T.wo, 'stamp');
  // B05 — capture homes
  const b5 = S('B05'); T.rec = wt('B05', 'record'); T.rooms = [wt('B05', 'kitchens'), wt('B05', 'workshops'), wt('B05', 'warehouses')]; T.cams = wt('B05', 'head and chest');
  cam(b5.t0 - .2, 1.0, { x: ST.homes - 3, y: 7, z: 2, k: 42 }); cam(b5.vo + .4, b5.d, { x: ST.homes + 3, y: 7.5, z: 2, k: 42 }, ss);
  T.rooms.forEach(x => ev(x, 'pop')); T.clips = [...Array(12)].map((_, i) => T.rec + .5 + i * B / 2); T.clips.forEach((x, i) => ev(x, 'shutter', { n: i }));
  // B06 — private storage (tracked clip enters, cutaway)
  const b6 = S('B06'); T.enter = b6.vo - .1; T.cut = wt('B06', 'private storage') + .1; T.sha = wt('B06', 'checksummed'); T.quar = wt('B06', 'quarantined'); T.valid = wt('B06', 'validated'); T.never = wt('B06', 'never public');
  cam(b6.t0 - .2, 1.0, { x: ST.store, y: 8, z: 2.5, k: 50 }); ev(T.cut, 'cut'); ev(T.sha, 'tick'); ev(T.quar, 'hiss'); ev(T.valid, 'chime'); ev(T.never, 'lock');
  // B07 — annotation
  const b7 = S('B07'); T.ann = b7.vo; T.annItems = [wt('B07', 'hands'), wt('B07', 'objects'), wt('B07', 'actions')]; T.schema = wt('B07', 'schema');
  cam(b7.t0 - .2, .9, { x: ST.annot, y: 8, z: 2, k: 50 }); T.annItems.forEach(x => ev(x, 'marker'));
  // B08 — QA gate
  const b8 = S('B08'); T.qa = b8.vo; T.checks = [wt('B08', 'the spec'), wt('B08', 'the labels'), wt('B08', 'consent')]; T.reject = wt('B08', 'Only accepted units are paid') - .4; T.paid = wt('B08', 'paid'); T.ship = wt('B08', 'ship');
  cam(b8.t0 - .2, 1.0, { x: ST.qa, y: 8, z: 2, k: 46 }); T.checks.forEach(x => ev(x, 'tick')); ev(T.reject, 'buzz'); for (let i = 0; i < 5; i++) ev(T.paid + i * .15, 'coin', { n: i });
  // B09 — dataset package
  const b9 = S('B09'); T.pkgRows = [wt('B09', 'files'), wt('B09', 'metadata'), wt('B09', 'annotations'), wt('B09', 'data rights manifest')]; T.pkg = b9.vo;
  cam(b9.t0 - .2, 1.0, { x: ST.pkg, y: 8, z: 3, k: 44 }); T.pkgRows.forEach(x => ev(x, 'tick')); ev(T.pkg + .2, 'thud');
  // B10 — enterprise board
  const b10 = S('B10'); T.ent = b10.vo; T.contract = wt('B10', 'one contract'); T.managed = wt('B10', 'EgvoX runs'); T.sla = wt('B10', 'SLA');
  cam(b10.t0 - .3, 1.1, { x: 12, y: 38, z: 2, k: 34 }, eio); ev(b10.t0 - .3, 'whoosh', { d: 1.1 }); ev(T.contract, 'stamp'); ev(T.managed, 'scan', { d: 1.5 }); ev(T.sla, 'chime');
  // B11 — scale reveal
  const b11 = S('B11'); T.final = b11.t0 - .2; T.title = b11.vo; T.cta = wt('B11', 'Start your project');
  cam(T.final, 2.2, { x: 25.25, y: 14.25, z: 0, k: 16 }, eio); Object.keys(ST).forEach((k, i) => ev(T.final + .6 + i * B / 2, 'note', { n: i })); ev(T.title, 'chime');
  T.end = DUR;
  EVS.sort((a, b) => a.t - b.t);
}
function splitCap(s) {
  const out = []; for (const sen of s.split(/(?<=[.!?:])\s+(?=[A-Z0-9])/)) { if (sen.length <= 64) { out.push(sen); continue; }
    let cur = ''; for (const p of sen.split(/(?<=,)\s/)) { if ((cur + ' ' + p).trim().length > 64 && cur) { out.push(cur.trim()); cur = p; } else cur = (cur + ' ' + p).trim(); } if (cur) out.push(cur); }
  for (let i = 0; i < out.length - 1; i++) if ((out[i] + ' ' + out[i + 1]).length <= 58) { out.splice(i, 2, out[i] + ' ' + out[i + 1]); i--; }
  return out;
}
export const events = () => EVS, srt = () => SUBS.map(s => ({ ...s })), keyTimes = () => SECS.map(s => ({ id: s.id, t: +(s.vo + s.d * .8).toFixed(2) }));

// ───────── drawing helpers
const rise = (t, t0) => (1 - back(seg(t, t0, t0 + .45), 1.6)) * -6;          // z offset for blocks arriving from below
const fall = (t, t0, h = 8) => (1 - eo(seg(t, t0, t0 + .4))) * h;
const icam = (g, s) => { g.fillStyle = C.data; g.fillRect(-.12 * s, -.08 * s, .24 * s, .16 * s); g.fillStyle = '#9FE3DF'; g.beginPath(); g.arc(.05 * s, 0, .05 * s, 0, TAU); g.fill(); };
function personCam(g, o) { person(g, o); const h = o.h || 3, f = o.face || 1; g.save(); g.scale(f, 1);
  if (o.cam === 'head' || o.cam === 'both') { g.save(); g.translate(.06 * h, -.88 * h); icam(g, h * .55); g.restore(); }
  if (o.cam === 'chest' || o.cam === 'both') { g.save(); g.translate(.04 * h, -.5 * h); icam(g, h * .55); g.restore(); }
  if (o.rec) { g.fillStyle = C.bad; g.beginPath(); g.arc(.2 * h, -.95 * h, .035 * h, 0, TAU); g.fill(); } g.restore(); }
function card2d(g, x, y, w, rows, o = {}) {   // a pale card with an ink border, rows of text with optional checks (screen space)
  const lh = o.lh || 34, h = 54 + rows.length * lh, a = o.a ?? 1; if (a <= 0) return;
  g.save(); g.globalAlpha = Math.min(1, a * 3); g.translate(x, y); const sc = back(seg(a, 0, .35), 1.6); g.scale(sc, sc);
  g.fillStyle = 'rgba(34,49,58,.14)'; g.fillRect(6, 8, w, h); g.fillStyle = '#FFFDF8'; g.fillRect(0, 0, w, h); g.strokeStyle = C.ink; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
  g.fillStyle = o.head || C.org; g.fillRect(0, 0, w, 40); haloText(g, o.title || '', 16, 28, { font: '600 19px Jost', color: '#fff', halo: false, track: 2.5 });
  rows.forEach((r, i) => { const on = r.on ?? 1; if (on <= 0) return; const yy = 40 + 30 + i * lh; g.globalAlpha = Math.min(1, on * 3);
    if (r.check !== false) { g.fillStyle = r.col || C.qa; g.beginPath(); g.arc(24, yy - 7, 10, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(19, yy - 7); g.lineTo(23, yy - 3); g.lineTo(30, yy - 12); g.stroke(); }
    haloText(g, r.k, 44, yy, { font: '500 18px Jost', color: C.ink, halo: false }); if (r.v) haloText(g, r.v, w - 16, yy, { font: '600 18px Jost', color: C.ink, halo: false, align: 'right' }); g.globalAlpha = Math.min(1, a * 3); });
  g.restore();
}
function envelope(g, s) { g.fillStyle = '#FFFDF8'; g.fillRect(-s, -.65 * s, 2 * s, 1.3 * s); g.strokeStyle = C.ink; g.lineWidth = .08 * s; g.strokeRect(-s, -.65 * s, 2 * s, 1.3 * s); g.beginPath(); g.moveTo(-s, -.65 * s); g.lineTo(0, .1 * s); g.lineTo(s, -.65 * s); g.stroke(); g.fillStyle = C.bad; g.beginPath(); g.arc(0, .1 * s, .22 * s, 0, TAU); g.fill(); }
function coinIcon(g, x, y, s, on) { g.save(); g.translate(x, y); g.fillStyle = on ? '#B88A20' : '#D8CCB6'; g.beginPath(); g.ellipse(0, s * .08, s * .36, s * .2, 0, 0, TAU); g.fill(); g.fillStyle = on ? C.money : '#E6DCC8'; g.beginPath(); g.ellipse(0, 0, s * .36, s * .2, 0, 0, TAU); g.fill(); g.restore(); }
function cubeIcon(g, x, y, s, on, col = C.data) { g.save(); g.translate(x, y); const t3 = tri(on ? col : '#CFC6B5'), q = s * .3;
  const f = (pts, c) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = c; g.fill(); };
  f([[0, -q], [q * C30 * 1.7, -q / 2], [0, 0], [-q * C30 * 1.7, -q / 2]], t3[0]); f([[-q * C30 * 1.7, -q / 2], [0, 0], [0, q], [-q * C30 * 1.7, q / 2]], t3[1]); f([[0, 0], [q * C30 * 1.7, -q / 2], [q * C30 * 1.7, q / 2], [0, q]], t3[2]); g.restore(); }
function crossIcon(g, x, y, r, a) { if (a <= 0) return; g.save(); g.strokeStyle = C.bad; g.lineWidth = 7; g.lineCap = 'round'; const k = r * eo(a); g.beginPath(); g.moveTo(x - k, y - k); g.lineTo(x + k, y + k); g.moveTo(x + k, y - k); g.lineTo(x - k, y + k); g.stroke(); g.restore(); }
function priceTag(g, x, y, s) { g.save(); g.translate(x, y); g.fillStyle = '#FFFDF8'; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-s, -s * .5); g.lineTo(s * .6, -s * .5); g.lineTo(s, 0); g.lineTo(s * .6, s * .5); g.lineTo(-s, s * .5); g.closePath(); g.fill(); g.stroke(); haloText(g, '$', -s * .2, s * .28, { font: `700 ${s * .8}px Jost`, halo: false, align: 'center', color: C.ink }); g.restore(); }

// ───────── the world
function board(iso, t) {
  const z0 = rise(t, T.boardIn);
  iso.box(0, 0, -2.6 + z0, 70, 22, 2.6, tri('#E8DFCF'), { bias: -200, decal: I => {} });
  // strata on the two visible faces (cables / storage layers), drawn as thin boxes inset
  iso.box(0, 21.9, -2.0 + z0, 70, .12, .5, tri('#B9AE9A'), { bias: -150 }); iso.box(69.9, 0, -2.0 + z0, .12, 22, .5, tri('#B9AE9A'), { bias: -150 });
  iso.box(0, 21.9, -1.0 + z0, 70, .12, .25, TR.data, { bias: -150 }); iso.box(69.9, 0, -1.0 + z0, .12, 22, .25, TR.data, { bias: -150 });
  // the route (flat teal band with ink edges), drawn slightly ahead of what travels it
  iso.flat([[2, ROUTE_Y - .45], [69, ROUTE_Y - .45], [69, ROUTE_Y + .45], [2, ROUTE_Y + .45]], 0.01 + z0, '#D7CDBA');
  iso.line3([[2, ROUTE_Y, .03 + z0], [69, ROUTE_Y, .03 + z0]], C.ink, 2, { dash: [10, 8] });
}
function hq(iso, t) {
  const x = 3, y = 3, z = rise(t, T.stIn[0]);
  iso.box(x, y, z, 5, 5, 8.5, TR.org, { decal: I => { for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) { const zz = z + 1.2 + r * 1.2; I.face3([[x + .7 + c * 1.4, y + 5.001, zz], [x + 1.5 + c * 1.4, y + 5.001, zz], [x + 1.5 + c * 1.4, y + 5.001, zz + .7], [x + .7 + c * 1.4, y + 5.001, zz + .7]], tri('#9FC6E0'), { both: true }); } } });
  iso.box(x + 1.5, y + 1.5, z + 8.5, 2, 2, 1, TR.org);
  const vk = pop(t, T.verified);
  if (vk > 0) iso.bill(x + 2.5, y + 2.5, z + 11, (g) => { g.scale(vk, vk); g.fillStyle = C.qa; g.beginPath(); g.arc(0, 0, .9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = .22; g.beginPath(); g.moveTo(-.4, 0); g.lineTo(-.08, .32); g.lineTo(.45, -.3); g.stroke(); }, { cull: false, bias: 50 });
  iso.bill(x + 5.6, y + 6.2, z, g => person(g, { body: C.org, h: 2.6, face: -1, hair: '#2B2420' }));
}
function talent(iso, t) {
  const x0 = 11, y0 = 3, z = rise(t, T.stIn[1]);
  iso.box(x0, y0, z, 8, 7, .4, tri('#E2D7C2'));
  const cols = [C.contrib, C.annot, C.qa];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const px = x0 + 1 + c * 1.9, py = y0 + 1.2 + r * 2.1, role = r, t0 = T.roles ? T.roles[role] : 0, k = pop(t, t0 - .1 + c * .06);
    const sel = T.short && t > T.short + c * .1 && ((r + c) % 3 === 0); const bob = sel ? Math.abs(Math.sin((t - T.short) * 7)) * .3 * (1 - seg(t, T.short + .8, T.short + 1.2)) : 0;
    if (k <= 0) continue;
    iso.bill(px, py, z + .4, g => { g.scale(k, k); personCam(g, { body: cols[role], h: 2.2, cam: role === 0 ? (c % 2 ? 'head' : 'chest') : null, bob, hair: ['#2B2420', '#6B4A2B', '#1E1A1A'][c % 3] });
      if (sel) { g.fillStyle = C.money; g.beginPath(); g.arc(.5, -2.3, .28, 0, TAU); g.fill(); } }, { r: 2 });
  }
}
function vault(iso, t) {
  const x = 21.5, y = 3.5, z = rise(t, T.stIn[2]);
  iso.box(x, y, z, 5, 5, 4.2, tri('#B8B2A6'), { decal: I => { const cx = x + 2.5, zz = z + 2.1; const pts = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; pts.push([cx + Math.cos(a) * 1.5, y + 5.001, zz + Math.sin(a) * 1.5]); } I.face3(pts, tri('#8E887C'), { both: true }); } });
  // coins stacking on top (reserved)
  const n = T.funds ? Math.max(0, Math.min(6, Math.floor((t - T.funds) / .14) + 1)) : 0;
  for (let i = 0; i < n; i++) { const tt = T.funds + i * .14; iso.cyl(x + 2.5, y + 2.5, z + 4.2 + i * .32 + fall(t, tt, 5), .9, .3, TR.money, { n: 20 }); }
  if (T.funds && t > T.funds + 1.0) { const k = pop(t, T.funds + 1.0); iso.bill(x + 2.5, y + 2.5, z + 7.4, g => { g.scale(k, k); g.fillStyle = C.ink; g.fillRect(-.55, -.2, 1.1, .9); g.strokeStyle = C.ink; g.lineWidth = .2; g.beginPath(); g.arc(0, -.2, .38, Math.PI, TAU); g.stroke(); g.fillStyle = C.money; g.beginPath(); g.arc(0, .25, .14, 0, TAU); g.fill(); }, { cull: false, bias: 60 }); }
  // Work Order block stamps down on the route side
  if (T.wo && t > T.wo - .3) { const zz = fall(t, T.wo - .3, 6); iso.box(x - 1, 8.6, zz + z, 6, 2.4, 1.2, TR.data, { bias: 10 }); if (zz < .2) iso.text3('WORK ORDER v1', x - .6, 10.6, z + 1.22, { plane: 'xz', size: 1.0, tri: '#FFFFFF', face: '#FFFFFF', bias: 20 }); }
}
function homes(iso, t) {
  const z = rise(t, T.stIn[3]);
  const rooms = [[28.5, 3, 'kitchen'], [32.5, 3, 'workshop'], [36.5, 3, 'warehouse']];
  rooms.forEach(([x, y, kind], i) => {
    const k = T.rooms ? pop(t, T.rooms[i] - .2) : 1;
    iso.box(x, y, z, 3.6, 4.4, .3, tri('#E6DCC6'));
    iso.box(x, y, z + .3, 3.6, .25, 2.6, tri('#F0E8D8'), { bias: -5 }); iso.box(x, y, z + .3, .25, 4.4, 2.6, tri('#EADFCB'), { bias: -5 });  // back + side wall (open diorama)
    if (kind === 'kitchen') { iso.box(x + .3, y + .3, z + .3, 3.1, 1, 1.1, tri('#C9A27A')); iso.cyl(x + 1.2, y + .8, z + 1.4, .35, .25, tri('#5A5550')); }
    if (kind === 'workshop') { iso.box(x + .3, y + .3, z + .3, 3.1, 1.1, 1.0, tri('#8A6A4A')); iso.box(x + 1.4, y + .5, z + 1.3, .9, .5, .3, tri(C.contrib)); }
    if (kind === 'warehouse') { for (let s = 0; s < 3; s++) iso.box(x + .3, y + .3, z + .3 + s * .8, 3.1, 1, .12, tri('#9AA3A8')); for (let b = 0; b < 3; b++) iso.box(x + .5 + b * 1, y + .45, z + .42, .7, .7, .6, tri('#C9A060')); }
    const rec = T.rec && t > T.rec && Math.floor(t * 2) % 2 === 0;
    iso.bill(x + 1.8, y + 2.6, z + .3, g => { g.scale(Math.max(k, .001), Math.max(k, .001)); personCam(g, { body: C.contrib, h: 2.4, face: -1, cam: i === 1 ? 'chest' : 'head', rec, arm: .9 + Math.sin(t * 6 + i) * .3, hair: ['#2B2420', '#6B4A2B', '#1E1A1A'][i] }); });
  });
  // clips pop out of the rooms and roll onto the route (Isotype accumulation)
  if (T.clips) T.clips.forEach((tc, i) => { if (t < tc) return; const r = rooms[i % 3], p = seg(t, tc, tc + .7);
    const sx = r[0] + 1.8, sy = r[1] + 2.6, ex = r[0] + .6 + (i % 4) * .8, ey = ROUTE_Y - .4 + ((i / 4) | 0) * .0;
    const zz = 2.6 + Math.sin(p * Math.PI) * 1.4 - p * 2.3; iso.box(lerp(sx, ex, eo(p)) - .3, lerp(sy, ey + (((i / 3) | 0) % 2) * .7, eo(p)) - .3, Math.max(0, zz) + z, .6, .6, .6, TR.data, { bias: 30 }); });
}
function storage(iso, t) {
  const x = 40.5, y = 3.5, z = rise(t, T.stIn[4]);
  const cut = T.cut ? seg(t, T.cut + .3, T.cut + .65) : 0;
  iso.box(x, y, z, 5, 5, .3, tri('#B8B2A6'));
  iso.box(x, y, z + .3, 5, .3, 5, tri('#B8B2A6'), { bias: -5 }); iso.box(x, y, z + .3, .3, 5, 5, tri('#AFA99C'), { bias: -5 });
  for (let r = 0; r < 3; r++) { iso.box(x + .7 + r * 1.4, y + .8, z + .3, .9, 2.6, 3.8, tri('#4A5560'), { decal: I => { for (let l = 0; l < 6; l++) I.face3([[x + .7 + r * 1.4 + .9 + .001, y + 1.2, z + .7 + l * .55], [x + .7 + r * 1.4 + .9 + .001, y + 1.6, z + .7 + l * .55], [x + .7 + r * 1.4 + .9 + .001, y + 1.6, z + .85 + l * .55], [x + .7 + r * 1.4 + .9 + .001, y + 1.2, z + .85 + l * .55]], tri(Math.floor(t * 3 + l + r) % 3 ? C.data : '#9FE3DF'), { both: true }); } }); }
  // near skins (front +y and right +x) slide away on the cut, motion only
  if (cut < 1) { const d = eo(cut) * 9; iso.box(x, y + 4.7 + d, z + .3, 5, .3, 5, tri('#C9C2B4'), { bias: 5 }); iso.box(x + 4.7 + d, y, z + .3, .3, 5, 5, tri('#C9C2B4'), { bias: 5 }); iso.box(x, y, z + 5.3, 5, 5, .4, tri('#C9C2B4'), { bias: 5 }); }
  // quarantine bay: hatched pad by the door
  if (T.quar && t > T.quar - .2) { const k = pop(t, T.quar - .2); iso.box(x + 1, y + 6, z, 3 * k, 2.4, .12, tri('#F4C95D'), { bias: 2 }); }
}
function annotation(iso, t) {
  const z = rise(t, T.stIn[5]);
  for (let i = 0; i < 3; i++) { const x = 48 + i * 2.1, y = 4;
    iso.box(x, y, z, 1.7, 1.1, .9, tri('#CDBFA8')); iso.box(x + .2, y + .2, z + .9, 1.3, .15, .9, tri(C.annot), { decal: I => {} });
    iso.bill(x + .85, y + 2.1, z, g => person(g, { body: C.annot, h: 2.2, face: -1, arm: -.6 + Math.sin(t * 5 + i) * .2, hair: ['#2B2420', '#6B4A2B', '#1E1A1A'][i] })); }
}
function qaGate(iso, t) {
  const x = 56, y = 9.6, z = rise(t, T.stIn[6]);
  iso.box(x, y, z, .7, .7, 4, TR.qa); iso.box(x, y + 4.1, z, .7, .7, 4, TR.qa); iso.box(x, y, z + 4, .7, 4.8, .7, TR.qa);
  iso.bill(x + 1.6, y - 2.2, z, g => person(g, { body: C.qa, h: 2.6, face: -1, arm: T.qa && t > T.qa ? -1.2 : .2, hair: '#1E1A1A' }));
  // payout tray beside the gate
  iso.box(x + 1.2, 4, z, 3, 2, .5, tri('#CDBFA8'));
  const n = T.paid ? Math.max(0, Math.min(5, Math.floor((t - T.paid) / .15) + 1)) : 0;
  for (let i = 0; i < n; i++) iso.cyl(x + 2.7, 5, z + .5 + i * .3 + fall(t, T.paid + i * .15, 4), .7, .28, TR.money, { n: 18 });
}
function delivery(iso, t) {
  const z = rise(t, T.stIn[7]);
  iso.box(63, 14.5, z, 3.2, 3.2, .3, tri('#A77850'));             // pallet
  const n = T.pkg ? Math.max(0, Math.min(6, Math.floor((t - T.pkg) / (B / 2)) + 1)) : 0;
  for (let i = 0; i < n; i++) { const c = i % 2, r = ((i / 2) | 0) % 2, l = (i / 4) | 0; iso.box(63.2 + c * 1.5, 14.7 + r * 1.5, z + .3 + l * 1.3 + fall(t, T.pkg + i * B / 2, 4), 1.4, 1.4, 1.25, TR.data, { bias: 4 }); }
  // robot lab
  iso.box(63, 3, z, 5.5, 5, 4.5, TR.org, { decal: I => { I.face3([[64, 8.001, z + 1], [67, 8.001, z + 1], [67, 8.001, z + 3.2], [64, 8.001, z + 3.2]], tri('#9FC6E0'), { both: true }); } });
  const a = Math.sin(t * 2) * .4;
  iso.cyl(66, 10, z, .7, .6, tri('#8E99A3')); iso.box(65.7, 9.7, z + .6, .6, .6, 2.2, tri(C.contrib));
  iso.push(66, 10, z + 2.8, a, 1); iso.box(-.25, -.25, 0, 2.2, .5, .5, tri(C.contrib)); iso.box(1.8, -.35, -.4, .5, .7, .4, tri('#5A5550')); iso.pop();
}
function enterpriseBoard(iso, t) {
  if (!T.ent || t < sec('B10').t0 - .6) return;
  iso.push(0, 0, rise(t, sec('B10').t0 - .5)); const ox = 0, oy = 30;
  iso.box(ox, oy, -2.2, 26, 18, 2.2, tri('#E8DFCF'), { bias: -200 });
  iso.box(ox + 3, oy + 3, 0, 5, 5, 11, TR.org, { decal: I => { for (let r = 0; r < 8; r++) I.face3([[ox + 3.6, oy + 8.001, 1 + r * 1.2], [ox + 7.4, oy + 8.001, 1 + r * 1.2], [ox + 7.4, oy + 8.001, 1.6 + r * 1.2], [ox + 3.6, oy + 8.001, 1.6 + r * 1.2]], tri('#9FC6E0'), { both: true }); } });
  // managed mini-pipeline: three blocks (collection · annotation · QA) on a ring pad
  const mk = T.managed ? pop(t, T.managed) : 0;
  iso.flat([...Array(40)].map((_, i) => { const a = i / 40 * TAU; return [ox + 17 + Math.cos(a) * 6, oy + 9 + Math.sin(a) * 6]; }), .02, '#DCEFEC');
  [[C.contrib, -3], [C.annot, 0], [C.qa, 3]].forEach(([c, d], i) => iso.box(ox + 15.5 + d, oy + 8 - d * .2, 0, 2, 2, 1.4 + i * .5, tri(c)));
  iso.bill(ox + 9.5, oy + 10, 0, g => person(g, { body: C.org, h: 2.6, face: -1, hair: '#6B6560' }));
  iso.pop();
}

// ───────── render
export function render(g, t, Q) {
  const portrait = Q && Q.get('portrait') === '1', W = portrait ? 1080 : 1920, H = portrait ? 1920 : 1080;
  const iso = new Iso(g, W, H); let c = camAt(t); if (portrait) c = { ...c, k: c.k * .62 }; iso.cam = c;
  g.fillStyle = C.ground; g.fillRect(0, 0, W, H);
  // isometric dot lattice on the ground
  g.fillStyle = 'rgba(34,49,58,.08)'; const step = 2 * c.k; if (step > 10) for (let yy = -step; yy < H + step; yy += step * S30 * 1.0) for (let xx = (((yy / (step * S30)) | 0) % 2) * step * C30 / 1; xx < W + step; xx += step * C30 * 2) g.fillRect(xx, yy, 2, 2);
  // soft board shadow
  const shadow = (pts) => { g.save(); g.fillStyle = 'rgba(34,49,58,.12)'; g.filter = `blur(${Math.max(8, c.k)}px)`; g.beginPath(); pts.forEach(([x, y], i) => { const [a, b] = iso.P(x, y, -2.6); i ? g.lineTo(a + c.k * .8, b + c.k * 1.4) : g.moveTo(a + c.k * .8, b + c.k * 1.4); }); g.closePath(); g.fill(); g.restore(); };
  shadow([[0, 0], [70, 0], [70, 22], [0, 22]]); if (T.ent && t > sec('B10').t0 - .2) shadow([[0, 30], [26, 30], [26, 48], [0, 48]]);
  const focus = t > T.cut + .2 && t < T.valid + 1.2;                   // focus + context on the tracked clip in storage
  iso.desat = focus ? .75 * seg(t, T.cut + .2, T.cut + .6) * (1 - seg(t, T.valid + .6, T.valid + 1.2)) : 0;
  board(iso, t); hq(iso, t); talent(iso, t); vault(iso, t); homes(iso, t); storage(iso, t); annotation(iso, t); qaGate(iso, t); delivery(iso, t); enterpriseBoard(iso, t);
  // the tracked clip: homes → storage → annotation → QA → package
  const tr = trackedPos(t); if (tr) { iso.keep = true; iso.box(tr.x - .45, tr.y - .45, tr.z, .9, .9, .9, tr.bad ? tri(C.bad) : TR.data, { bias: 80 }); iso.keep = false; }
  // envelope (private offer) flies vault → talent
  if (T.offer && t > T.offer && t < T.offer + 1.2) { const p = eio(seg(t, T.offer, T.offer + 1.1)); iso.bill(lerp(24, 15, p), lerp(6, 7, p), 5 + Math.sin(p * Math.PI) * 4, gg => { gg.rotate(Math.sin(p * 6) * .2); envelope(gg, .8); }, { cull: false, bias: 100 }); }
  iso.flush();
  overlay(g, iso, t, W, H, tr, portrait);
}
function trackedPos(t) {
  if (!T.enter || t < T.enter - 1.2) return null;
  const pts = [[30.4, ROUTE_Y, 0, T.enter - 1.2], [42, ROUTE_Y, 0, T.enter + .4], [43, 7.5, .3, T.cut + .9], [43, 7.5, .3, T.valid + .3], [51, ROUTE_Y, 0, T.ann + .3], [51, 6.2, .9, T.ann + 1.0],
    [51, 6.2, .9, T.schema + .2], [55, ROUTE_Y, 0, T.qa + .1], [56.4, ROUTE_Y, 0, T.checks[2] + .4], [63.5, ROUTE_Y, 0, T.pkg - .2], [64.6, 15.4, 2.9, T.pkg + .4]];
  if (t >= pts[pts.length - 1][3] + .3) return null;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (t <= b[3]) { const p = eio(seg(t, a[3], b[3])); return { x: lerp(a[0], b[0], p), y: lerp(a[1], b[1], p), z: lerp(a[2], b[2], p) + Math.abs(Math.sin(p * Math.PI)) * .6 }; } }
  return { x: 64.6, y: 15.4, z: 2.9 };
}
// ───────── infographic layer (screen space)
function overlay(g, iso, t, W, H, tr, portrait) {
  const P = (x, y, z) => iso.P(x, y, z), fin = T.final && t > T.final + 1.2;
  const pins = [
    [ST.hq, 3, 9.5, 'VERIFIED VENDOR', T.verified, 1, 120], [ST.tal, 4, 3, 'TALENT CATALOG', T.roles && T.roles[0], 1, 150], [ST.vault, 4, 4.5, 'RECRUITMENT BALANCE', T.funds, 1, 170],
    [ST.homes, 4, 3, 'CAPTURE', T.rec, 1, 190], [ST.store + 1, 5, 5.3, 'PRIVATE STORAGE', T.cut, 1, 160], [ST.annot, 4.5, 2, 'ANNOTATION', T.ann, 1, 170], [ST.qa - 1.5, 10, 4.8, 'INDEPENDENT QA', T.qa, -1, 150], [65, 5, 4.6, 'DATASET PACKAGE', T.pkg, 1, 150]];
  pins.forEach(([x, y, z, title, t0, dir, up], i) => { if (!t0) return; const a = fin ? 1 : seg(t, t0 - .1, t0 + 1.2); if (a <= 0) return;
    pin(iso, x, y, z, { title, a, dir: fin ? 1 : portrait ? (i % 2 ? -1 : 1) : dir, up: fin ? (i % 2 ? 60 : 150) : up, len: fin ? 24 : 40, ts: fin ? 17 : 24 }); });
  // B02 spec card
  if (t > T.spec - .1 && t < sec('B03').t0 + .3) { const [sx, sy] = P(10, 3, 9); const out = 1 - seg(t, sec('B03').t0 - .1, sec('B03').t0 + .3);
    card2d(g, Math.min(sx, W - 420), sy - 60, 380, [['Activities', 'Cooking'], ['Camera mounting', 'Head · chest'], ['Resolution', '1080p · 30 fps'], ['Volume', '2,000 clips'], ['Acceptance criteria', '✓ defined']].map((r, i) => ({ k: r[0], v: r[1], on: seg(t, T.specRows[i], T.specRows[i] + .25) })), { title: 'PROJECT SPEC', a: Math.min(seg(t, T.spec - .1, T.spec + .5), out) }); }
  // B03 filter ring + crossed price tag
  if (t > T.filter - .1 && t < sec('B04').t0) { const [sx, sy] = P(15, 6.5, 1); ring(g, sx, sy, 150, seg(t, T.filter - .1, T.filter + .5), t, 'capability · equipment', { ts: 24 });
    const pk = pop(t, T.price - .1); if (pk > 0) { g.save(); g.translate(sx + 340, sy - 240); g.scale(pk, pk); priceTag(g, 0, 0, 40); g.restore(); crossIcon(g, sx + 340, sy - 240, 46, seg(t, T.price + .25, T.price + .5)); haloText(g, 'no price comparison', sx + 340, sy - 176, { font: '500 20px Jost', align: 'center', a: pk }); } }
  if (t > T.recruit && t < sec('B04').t0 + .2) { const k = pop(t, T.recruit); const [sx, sy] = P(15, 6.5, 6); g.save(); g.translate(sx, sy - 40); g.scale(k, k); g.rotate(-.08); g.strokeStyle = C.data; g.lineWidth = 5; g.strokeRect(-110, -30, 220, 60); haloText(g, 'RECRUIT', 0, 14, { font: '700 36px Jost', color: C.data, align: 'center', track: 4 }); g.restore(); }
  // B04 labels
  if (t > T.offer && t < sec('B05').t0) { const [sx, sy] = P(19, 8, 7); haloText(g, 'PRIVATE OFFER', sx, sy, { font: '600 24px Jost', align: 'center', track: 3, a: seg(t, T.offer + .4, T.offer + .8) }); }
  if (t > T.funds && t < sec('B05').t0) { const [sx, sy] = P(24, 6, 9.5); haloText(g, 'FUNDS RESERVED', sx, sy, { font: '600 26px Jost', align: 'center', track: 3 }); haloText(g, 'before work begins', sx, sy + 30, { font: '400 20px Jost', align: 'center' }); }
  // B05 clip counter (Isotype)
  if (T.clips && t > T.clips[0] && t < sec('B06').t0 + .2) { const sx = portrait ? 240 : 230, sy = portrait ? 420 : 190, m = T.clips.filter(x => t >= x).length + seg(t, T.clips[Math.min(11, T.clips.filter(x => t >= x).length)], T.clips[Math.min(11, T.clips.filter(x => t >= x).length)] + .2) - 1;
    g.fillStyle = 'rgba(255,253,248,.94)'; g.fillRect(sx - 170, sy - 104, 310, 160); g.strokeStyle = C.ink; g.lineWidth = 2; g.strokeRect(sx - 170, sy - 104, 310, 160);
    haloText(g, 'CLIPS RECORDED', sx - 150, sy - 70, { font: '600 22px Jost', track: 3 }); iconGrid(g, sx - 150, sy - 50, 12, Math.max(0, m), 6, 44, (gg, x, y, s, on) => cubeIcon(gg, x, y, s, on)); }
  // B06 tracking ring + labels
  if (tr && t > T.enter - .6 && t < T.valid + 1.5) { const [sx, sy] = P(tr.x, tr.y, tr.z + .5); ring(g, sx, sy, 46, seg(t, T.enter - .6, T.enter), t, t > T.sha ? 'SHA-256 ✓' : 'raw clip', { ts: 22 }); }
  if (T.quar && t > T.quar && t < sec('B07').t0) { const [sx, sy] = P(42.5, 10.6, .2); haloText(g, 'QUARANTINE', sx, sy + 34, { font: '600 20px Jost', align: 'center', track: 3 }); }
  if (T.never && t > T.never && t < sec('B07').t0 + .2) { const k = pop(t, T.never); const [sx, sy] = P(43, 4, 8); g.save(); g.translate(sx, sy); g.scale(k, k); g.fillStyle = C.ink; g.fillRect(-28, -6, 56, 44); g.strokeStyle = C.ink; g.lineWidth = 8; g.beginPath(); g.arc(0, -6, 18, Math.PI, TAU); g.stroke(); g.fillStyle = C.money; g.beginPath(); g.arc(0, 14, 7, 0, TAU); g.fill(); g.restore(); haloText(g, 'NEVER PUBLIC', sx, sy + 70, { font: '600 24px Jost', align: 'center', track: 3, a: k }); }
  // B07 inset: boxes, keypoints, action chips
  if (t > T.ann + .3 && t < sec('B08').t0 + .2) { const [ax, ay] = P(51, 6.2, 1.6), a = Math.min(seg(t, T.ann + .3, T.ann + 1.1), 1 - seg(t, sec('B08').t0 - .3, sec('B08').t0 + .1));
    inset(iso, ax, ay, portrait ? W / 2 : ax + 330, portrait ? ay - 420 : ay - 230, 170, a, (gg, cx, cy, r) => {
      gg.fillStyle = '#EDE3D2'; gg.fillRect(cx - r, cy - r, 2 * r, 2 * r); gg.fillStyle = '#C9A27A'; gg.fillRect(cx - r, cy + 30, 2 * r, r);
      gg.fillStyle = '#E3AE84'; gg.beginPath(); gg.ellipse(cx - 30, cy + 10, 46, 30, -.3, 0, TAU); gg.fill(); for (let f = 0; f < 4; f++) { gg.beginPath(); gg.ellipse(cx + 10 + f * 2, cy - 18 + f * 13, 30, 8, -.15, 0, TAU); gg.fill(); }
      gg.fillStyle = '#9AA3A8'; gg.fillRect(cx + 50, cy - 40, 70, 22);
      const bk = seg(t, T.annItems[0], T.annItems[0] + .4); if (bk > 0) { gg.strokeStyle = C.contrib; gg.lineWidth = 4; gg.strokeRect(cx - 82, cy - 44, 140 * eo(bk), 100); }
      const ok = seg(t, T.annItems[1], T.annItems[1] + .4); if (ok > 0) { gg.strokeStyle = C.data; gg.lineWidth = 4; gg.strokeRect(cx + 44, cy - 48, 82 * eo(ok), 36); }
      for (let p = 0; p < 6; p++) { const kp = pop(t, T.annItems[0] + .4 + p * .08, .2); if (kp > 0) { gg.fillStyle = C.money; gg.beginPath(); gg.arc(cx + 36 + (p % 3) * 6, cy - 22 + p * 9, 5 * kp, 0, TAU); gg.fill(); } }
      ['PICK UP', 'POUR', 'PLACE'].forEach((s, i) => { const ck = pop(t, T.annItems[2] + i * .2); if (ck <= 0) return; gg.fillStyle = [C.contrib, C.annot, C.data][i]; gg.fillRect(cx - 130 + i * 90, cy + 74, 82 * ck, 30); if (ck > .9) haloText(gg, s, cx - 89 + i * 90, cy + 95, { font: '600 15px Jost', color: '#fff', halo: false, align: 'center' }); });
    }, { bg: '#EDE3D2' });
    if (t > T.schema) haloText(g, 'labeled to your schema', portrait ? W / 2 : ax + 330, portrait ? ay - 180 : ay - 20, { font: '500 22px Jost', align: 'center', a: seg(t, T.schema, T.schema + .3) }); }
  // B08 QA checklist + reject loop
  if (t > T.qa && t < sec('B09').t0 + .2) { const [sx, sy] = P(58, 10, 7.5); card2d(g, sx + (portrait ? -180 : 150), sy - 170, 300, ['Spec', 'Labels', 'Consent'].map((k, i) => ({ k, on: seg(t, T.checks[i], T.checks[i] + .25) })), { title: 'QA REVIEW', head: C.qa, a: seg(t, T.qa, T.qa + .5) });
    if (t > T.reject - .3 && t < T.reject + 1.6) { const p = seg(t, T.reject - .3, T.reject + 1.4); const [qx, qy] = P(55, ROUTE_Y + 1.8, .4), [hx, hy] = P(38, ROUTE_Y + 1.8, .4); cutLine(g, [[qx, qy], [lerp(qx, hx, .5), qy + 60], [hx, hy]], p, { color: C.bad }); haloText(g, 're-record', lerp(qx, hx, .5), qy + 100, { font: '600 22px Jost', align: 'center', color: C.bad, a: seg(t, T.reject, T.reject + .3) }); crossIcon(g, qx, qy - 40, 22, seg(t, T.reject - .3, T.reject)); }
    if (t > T.paid) { const [px, py] = P(59, 5, 2.5); haloText(g, 'PAID PER ACCEPTED UNIT', px, py - 30, { font: '600 22px Jost', align: 'center', track: 2.5, a: seg(t, T.paid, T.paid + .3) }); } }
  // B09 manifest card
  if (t > T.pkg && t < sec('B10').t0 + .2) { const [sx, sy] = P(66, 15, 5); card2d(g, Math.min(sx + 40, W - 400), sy - 260, 360, ['Files', 'Metadata', 'Annotations', 'Data rights manifest'].map((k, i) => ({ k, on: seg(t, T.pkgRows[i], T.pkgRows[i] + .25) })), { title: 'DATASET PACKAGE', head: C.data, a: seg(t, T.pkg, T.pkg + .5) }); }
  // B10 enterprise
  if (t > sec('B10').t0 && t < T.final + 1) { const [sx, sy] = P(5.5, 35.5, 12); pin(iso, 5.5, 35.5, 11.2, { title: 'ENTERPRISE', a: seg(t, T.ent - .2, T.ent + 1), dir: 1, up: 70, len: 40 });
    if (t > T.contract) card2d(g, sx + 60, sy + 120, 300, [{ k: 'One contract' }, { k: 'SLA & reporting', on: seg(t, T.sla, T.sla + .3) }], { title: 'MANAGED', head: C.org, a: seg(t, T.contract, T.contract + .5) });
    if (t > T.managed) { const [rx, ry] = P(17, 39, .5); ring(g, rx, ry, 6.5 * iso.cam.k * 1.05, seg(t, T.managed, T.managed + .8), t, 'EGVOX RUNS IT', { ts: 22, ang: -.4 });
      ['COLLECTION', 'ANNOTATION', 'QA'].forEach((s, i) => { const [lx, ly] = P(15.5 + (i - 1) * 3 + 1, 38 - (i - 1) * .6 + 1, 2.4 + i * .5); haloText(g, s, lx, ly - 14, { font: '600 17px Jost', align: 'center', track: 2, a: seg(t, T.managed + .3 + i * .2, T.managed + .6 + i * .2) }); }); } }
  // titles
  if (t < sec('B02').t0) { const a = Math.min(seg(t, 1.2, 1.8), 1 - seg(t, sec('B02').t0 - .5, sec('B02').t0)); title(g, W, H, a, portrait, 'EGVOX', 'FROM SPEC TO DATASET', 'For Dataset Vendors & Enterprises', true); }
  if (fin) { const a = seg(t, T.final + 1.2, T.final + 1.8); title(g, W, H, a, portrait, 'EGVOX', 'FROM SPEC TO DATASET', '', false, portrait ? 200 : 820); cta(g, W, H, seg(t, T.cta - .2, T.cta + .4), portrait); }
  // subtitles (map-label card)
  const q = SUBS.find(x => t >= x.t0 && t < x.t1); if (q && !(window.__NOSUBS)) subtitle(g, q, t, W, H, portrait);
  if (t > DUR - .5) { g.fillStyle = `rgba(243,238,228,${seg(t, DUR - .5, DUR)})`; g.fillRect(0, 0, W, H); }
}
function title(g, W, H, a, portrait, k, t1, sub, right, yy) { if (a <= 0) return; const x = portrait ? W / 2 : right ? W - 70 : 70, al = portrait ? 'center' : right ? 'right' : 'left', y = yy ?? (portrait ? 200 : 110);
  g.save(); g.globalAlpha = a; haloText(g, k, x, y, { font: '600 26px Jost', track: 8, align: al, color: C.data }); haloText(g, t1, x, y + (portrait ? 70 : 62), { font: `700 ${portrait ? 60 : 56}px Jost`, track: 4, align: al });
  if (sub) haloText(g, sub, x, y + (portrait ? 118 : 104), { font: '400 26px Jost', align: al }); g.restore(); }
function cta(g, W, H, a, portrait) { if (a <= 0) return; const im = window.IMG && window.IMG.logo; const x = portrait ? W / 2 : W - 340, y = portrait ? 1420 : 190;
  g.save(); g.globalAlpha = Math.min(1, a * 2); const s = back(a, 1.5); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(34,49,58,.14)'; g.fillRect(-300 + 8, -110 + 10, 600, 220); g.fillStyle = '#FFFDF8'; g.fillRect(-300, -110, 600, 220); g.strokeStyle = C.ink; g.lineWidth = 2.5; g.strokeRect(-300, -110, 600, 220);
  if (im) { const lw = 230, lh = lw * im.height / im.width; g.drawImage(im, -lw / 2, -90, lw, lh); }
  haloText(g, 'Start your project', 0, 30, { font: '500 26px Jost', align: 'center', halo: false });
  g.fillStyle = C.data; g.fillRect(-230, 48, 460, 50); haloText(g, 'www.egvox.com', 0, 83, { font: '700 32px Jost', align: 'center', color: '#fff', halo: false, track: 1 }); g.restore(); }
function subtitle(g, q, t, W, H, portrait) {
  const a = Math.min(seg(t, q.t0, q.t0 + .15), 1 - seg(t, q.t1 - .15, q.t1)); if (a <= 0) return;
  const fs = portrait ? 40 : 38; g.save(); g.font = `500 ${fs}px Jost`; const words = q.text.split(' '); const maxW = portrait ? 920 : 1500; const lines = []; let cur = '';
  for (const w of words) { const tt = (cur + ' ' + w).trim(); if (g.measureText(tt).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tt; } lines.push(cur);
  const lw = Math.max(...lines.map(l => g.measureText(l).width)), bw = lw + 110, bh = 30 + lines.length * fs * 1.25, x = W / 2 - bw / 2, y = (portrait ? 1640 : H - 50) - bh;
  g.globalAlpha = a; const bp = seg(t, q.t0, q.t0 + .25);
  g.fillStyle = 'rgba(255,253,248,.96)'; g.fillRect(x, y, bw * eo(bp), bh); g.strokeStyle = C.ink; g.lineWidth = 2; g.strokeRect(x, y, bw * eo(bp), bh);
  cubeIcon(g, x + 32, y + bh / 2, 40, 1);
  g.save(); g.beginPath(); g.rect(x, y, bw * eo(seg(t, q.t0 + .08, q.t0 + .4)), bh); g.clip();
  lines.forEach((l, i) => haloText(g, l, x + 64, y + 15 + fs * .95 + i * fs * 1.25, { font: `500 ${fs}px Jost`, halo: false })); g.restore(); g.restore();
}
export function texts(t, portrait) { const q = SUBS.find(x => t >= x.t0 && t < x.t1); return q ? [{ id: 'cap', text: q.text, x0: 0, y0: portrait ? 1500 : 900, x1: portrait ? 1080 : 1920, y1: portrait ? 1660 : 1040, pass: true }] : []; }
