// main.js — BOLT LEARNS A TOWEL: shots, camera, portal wipes, captions, events.
import { clamp, lerp, seg, eo, ei, eio, back, hash, TAU } from '/core/lib.js';
import * as T from './toon.js';
import { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, quad, dot, text, screenRect } from './toon.js';
import { PAL, dara, bolt, vacuumBot, labelSlug, qaCat, towel, camBox, hand, sweat } from './cast.js';
import { WORLD, BG, GATE, gate, screen, worldTag, robotRow } from './worlds.js';
import { SHOTS, DUR, ALL_LINES, shotAt, lineAt, speaking, CAPTION } from './tl.js';
import { VO_ENV } from './vo.js';

const W = 1920, H = 1080;
const cv = document.getElementById('c'); const g = T.init(cv);

// ———— images: official logo + UI mockups ————
const IMG = {};
const KEYS = ['mk_landing', 'mk_annot_contoh', 'mk_freelancer', 'mk_market_desk', 'mk_catalog_desk', 'mk_detail_proj', 'mk_vendor_ws', 'mk_workspace', 'mk_upload', 'mk_annot_ws', 'mk_ent_dash', 'mk_ops_annot', 'mk_ops_qa', 'mk_ops_delivery', 'mk_ops_dash'];
const load = (k, src) => new Promise(r => { const im = new Image(); im.onload = () => { IMG[k] = im; r(); }; im.onerror = () => r(); im.src = src; });
const READY_IMG = Promise.all([load('logo', 'assets/logo_egvox.png'), load('logoA', 'assets/logo_egvox_alpha.png'), ...KEYS.map(k => load(k, `assets/ui/${k}.jpg`))]);

// ———— helpers ————
const step12 = t => Math.floor(t * 12) / 12;
function cam(cx, cy, z) { translate(W / 2, H / 2); scale(z); translate(-cx, -cy); }
// mouth opening for a speaker at time t: real VO envelope when available, else a stepped stand-in
function mouthO(sp, t) {
  const l = speaking(sp, t); if (!l) return 0;
  const tt = step12(t) - l.t0, env = VO_ENV[l.id];
  if (env) return clamp((env[Math.floor(tt * 24)] || 0) * 1.6);
  const v = .5 + .5 * Math.sin(tt * 19 + hash(l.id.charCodeAt(2)) * 6) * Math.sin(tt * 7.3);
  return tt > l.t1 - l.t0 - .15 ? 0 : clamp(.12 + v * .7);
}
const blink = (t, seed) => { const f = Math.floor(t * 12); return hash(Math.floor(f / 30) * 7.1 + seed) > .55 && f % 30 === Math.floor(hash(seed + Math.floor(f / 30)) * 28); };
const breathe = (t, seed = 0) => Math.sin(step12(t) * 2.2 + seed) * 3;
const shake = (lt, amp) => [(hash(Math.floor(lt * 24) * 3.1) - .5) * amp, (hash(Math.floor(lt * 24) * 7.7) - .5) * amp];
function D(x, y, s, P, t) { dara(x, y, s, { o: mouthO('DARA', t), bob: breathe(t), ...P, lid: blink(t, 1) ? .95 : (P.lid ?? .42), ...(P.o != null ? { o: P.o } : {}) }); }
function B(x, y, s, P, t) { bolt(x, y, s, { o: mouthO('BOLT', t), bob: Math.abs(Math.sin(step12(t) * 5)) * 4, blink: blink(t, 2) && !P.shock, ...P }, t); }
const bg = (w, t) => BG[w](t);
function chip(str, x, y, o = {}) {        // a sign / label in world space with a boiled frame
  const f = o.font || '600 40px Fredoka'; g.save(); g.font = f; const w = g.measureText(str).width + 50; g.restore();
  shape(rr(x - w / 2, y - 34, w, 68, 16), { fill: o.fill || '#ffffff', lw: o.lw ?? 6 });
  text(str, x, y + 2, { font: f, fill: o.col || INK });
}
function check(x, y, s = 1, col = '#16835D') { stroke([[x - 18 * s, y], [x - 4 * s, y + 16 * s], [x + 24 * s, y - 18 * s]], 12 * s, { line: col }); }

// ———— the shots ————
const K = {};
K.kitchenWide = (lt, s, t) => {
  cam(960, 540, 1); bg('home', t);
  const fl = Math.sin(step12(t) * 9);
  B(1080, 830, .95, { towelFace: true, armL: [-200, -330 - fl * 40], armR: [210, -340 + fl * 40], jitter: 3, face: -1 }, t);
  if (lt > 2) sweat(1210, 300, 1.2);
  worldTag(WORLD.home.tag, lt, WORLD.home.tagCol);
};
K.daraDoor = (lt, s, t) => {
  cam(700, 560, 1.25); bg('home', t);
  shape(rect(170, 180, 300, 640), { fill: '#6f8f6a', lw: 6 });       // doorway
  D(330, 840, .78, { cereal: true, armR: [150, -300], look: [.6, 0] }, t);
  B(1150, 840, .9, { towelFace: true, face: -1, armL: [-180, -300], armR: [200, -330] }, t);
};
const BCU = {   // Bolt close-up poses per shot
  s01c: { shock: 1, armL: [-220, -380], armR: [230, -390], look: [-.4, 0], jitter: 2 },
  s03c: { look: [-.5, -.2], sm: .1, tilt: -.08 },
  s05d: { shock: 1, look: [0, -.3], jitter: 4, armL: [-230, -420], armR: [230, -420] },
  s06d: { look: [-.3, -.5], sm: .5, tilt: .06 },
  s08e: { look: [-.5, 0], sm: .4 }, s08g: { look: [-.5, .1], sm: 0, tilt: -.06 },
};
K.boltCU = (lt, s, t) => {
  cam(960, 540, 1); push(); cam(960, 620, 1.9); bg(s.world, t); pop();
  const P = BCU[s.id] || {}, [sx, sy] = P.jitter ? shake(lt, P.jitter) : [0, 0];
  B(960 + sx, 1330 + sy, 1.75, { face: -1, ...P }, t);
};
K.boltGlitch = (lt, s, t) => {
  cam(960, 540, 1); push(); cam(960, 620, 1.9); bg('home', t); pop();
  const [sx, sy] = shake(lt, lt < .6 ? 26 : 6);
  B(960 + sx, 1330 + sy, 1.75, { face: -1, shock: 1, glitch: 1, jitter: 5 }, t);
};
const DCU = { s01d: { look: [.5, .1], lid: .55 }, s06e: { sm: .35, lid: .5, look: [.6, 0] }, s09f: { lid: .6, look: [.5, 0], skew: .3 }, s10c: { lid: .2, brow: 1, look: [.5, .2] }, s04b: { lid: .55, look: [.6, 0] } };
K.daraCU = (lt, s, t) => {
  cam(960, 540, 1); push(); cam(700, 500, 1.7); bg(s.world, t); pop();
  const P = DCU[s.id] || {};
  const chew = s.id === 's01d' && lt > s.lines[0].t1 - s.t0 ? Math.abs(Math.sin(step12(t) * 8)) * .25 : null;
  D(900, 1700, 1.75, { face: 1, ...P, ...(chew != null ? { o: chew } : {}) }, t);
};
K.daraCUglow = (lt, s, t) => {
  K.daraCU(lt, s, t);
  T.g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .18 + .04 * Math.sin(t * 6); g.fillStyle = GATE.glow; g.beginPath(); g.moveTo(1150, 0); g.lineTo(1920, 0); g.lineTo(1920, 1080); g.lineTo(1300, 1080); g.fill(); g.globalAlpha = 1;
  push(); gate(2050, 420, 420, t, 1); pop();
};
K.daraMed = (lt, s, t) => {
  cam(960, 540, 1); push(); cam(960, 560, 1.35); bg(s.world, t); pop();
  D(800, 1260, 1.12, { face: 1, look: [.6, 0], armR: s.id === 's07b' ? [150, -560] : [110, -160], handRa: s.id === 's07b' ? -1.4 : .4 }, t);
  if (s.world !== 'home') B(1600, 1150, .9, { face: -1, look: [-.5, 0] }, t);
  else B(1600, 1150, .9, { face: -1, look: [-.5, 0], sm: .5 }, t);
};
K.rigTwo = (lt, s, t) => {
  cam(960, 560, 1.15); bg('home', t);
  const d = s.t1 - s.t0, k1 = seg(lt, .4, d * .45), k2 = seg(lt, d * .45, d * .9);
  D(640, 860, .82, { rig: eo(k1), chest: eo(k2), armL: [-60, -560 + k2 * 300], armR: [80, -700 + k1 * 160 + k2 * 300], handRa: -1.2, look: [.4, -.2] }, t);
  B(1300, 860, .85, { face: -1, look: [-.6, -.2], sm: .2 }, t);
};
K.rigInsert = (lt, s, t) => {
  const d = s.t1 - s.t0;
  cam(960, 540, 1); push(); cam(600, 520, 1.25); bg('home', t); pop();
  // left: Dara medium with both cameras called out
  D(470, 1150, 1.05, { face: 1, look: [.7, .1] }, t);
  const k1 = seg(lt, .4, 1.0), k2 = seg(lt, 1.6, 2.2);
  if (k1 > 0) { stroke([[530, 420], [lerp(530, 760, k1), lerp(420, 300, k1)]], 6); if (k1 >= 1) chip('HEAD CAM', 880, 300, { fill: '#ffd23a' }); }
  if (k2 > 0) { stroke([[530, 770], [lerp(530, 760, k2), lerp(770, 700, k2)]], 6); if (k2 >= 1) chip('CHEST CAM', 900, 700, { fill: '#5fd0cf' }); }
  // right: what the camera sees (POV)
  const k3 = seg(lt, 2.6, 3.0);
  if (k3 > 0) {
    push(); translate(1440, 470); scale(lerp(.6, 1, eo(k3)));
    shape(rr(-400, -260, 800, 520, 24), { fill: '#2b2b38', lw: 7 });
    shape(rect(-370, -230, 740, 460), { fill: '#f3e6c8', lw: 5, shade: () => {
      fillOnly(rect(-370, 60, 740, 200), '#d9c39a', { boil: .3 });
      // folding: towel and two hands from the bottom (first person)
      const f = Math.min(2, Math.floor(seg(lt, 3.4, d - .6) * 3)), th = 180 / (1 + f);
      towel([[-220, 120 - th], [220, 120 - th], [220, 120], [-220, 120]], '#e95f76');
      const hb = Math.sin(step12(t) * 6) * 10;
      hand(-250, 140 + hb, -.4, 60, PAL.skin); hand(250, 140 - hb, Math.PI + .4, 60, PAL.skin);
      dot(-330, -195, 12, '#ff4a3a');
    } });
    text('REC  ·  POV', -230, -194, { font: '600 30px Fredoka', fill: INK, align: 'left' });
    pop();
    if (lt > 3.4) chip('EGOCENTRIC = FIRST PERSON', 1440, 830, { fill: '#ffffff', font: '600 38px Fredoka' });
  }
};
K.gateOpen = (lt, s, t) => {
  cam(960, 540, 1); bg('home', t);
  const L = s.lines[0], open = seg(t, L.t1 - .3, L.t1 + .25);
  gate(1480, 440, 230, t, open);
  D(380, 860, .8, { face: 1, look: [.7, 0], cereal: true, armR: [150, -300] }, t);
  const press = t > L.t1 - .45 ? 1 : 0;
  B(980, 850, .9, { face: 1, look: [.6, -.2], sm: .8, armR: [200, -420 + press * 30], spatA: -.4 }, t);
  push(); translate(980 + 200 * .9, 850 - 470 * .9); rotate(.3); shape(rr(-20, -40, 40, 80, 8), { fill: '#8d96a3' }); shape(ell(0, -16, 12, 10, 16), { fill: press ? '#ff7b6b' : '#e8392b', lw: 5 }); pop();
};
K.gateJump = (lt, s, t) => {
  const d = s.t1 - s.t0, j = seg(lt, .5, 1.3), suck = seg(lt, 1.1, 1.9);
  const rush = seg(lt, d - .7, d);
  cam(lerp(960, 1480, eio(rush)), lerp(540, 440, eio(rush)), lerp(1, 3.2, ei(rush)));
  bg('home', t); gate(1480, 440, 230, t, 1);
  const bx = lerp(980, 1480, eo(j)), by = lerp(850, 560, eo(j)) - Math.sin(j * Math.PI) * 200, sk = 1 - suck;
  if (sk > .02) B(bx, by, .9 * sk, { face: 1, shock: 1, sm: .9, armL: [-260, -300], armR: [260, -460], squash: -.2 * j }, t);
  const dx = lerp(380, 1480, ei(seg(lt, 1.0, 1.9))), dk = 1 - seg(lt, 1.4, 1.9);
  if (dk > .02) D(dx, lerp(860, 560, ei(seg(lt, 1.0, 1.9))), .8 * dk, { face: 1, lid: .3, look: [.8, 0], lean: .25, o: 0 }, t);
};
function arrival(lt, t, x = 1500, y = 430) { const k = 1 - seg(lt, .1, .7); if (k > 0) gate(x, y, 200 * k, t, 1); }
K.factoryWide = (lt, s, t) => {
  cam(960, 540, 1); bg('factory', t);
  robotRow(t, 560, .5, 9, 160, 200, 1); robotRow(t, 660, .62, 7, 260, 240, 4);
  arrival(lt, t);
  vacuumBot(1500, 900, 1.1, t, 1);
  D(470, 950, .7, { face: 1, look: [.6, -.1] }, t);
  B(840, 950, .78, { face: 1, shock: 1, look: [.5, -.3], armL: [-200, -380], armR: [200, -380] }, t);
  worldTag(WORLD.factory.tag, lt, WORLD.factory.tagCol);
};
K.factoryScreen = (lt, s, t) => {
  cam(960, 540, 1); push(); cam(960, 520, 1.2); bg('factory', t); pop();
  shape(rr(560, 120, 1240, 640, 26), { fill: '#120a24', lw: 8 });
  text('ROBOT PROGRAM STATUS', 1180, 200, { font: '40px VT', fill: '#f2b33d' });
  const icons = [['HOMES', 760], ['WAREHOUSES', 1180], ['FACTORIES', 1600]];
  icons.forEach(([n, x], i) => { const k = seg(lt, .6 + i * .5, 1.0 + i * .5); if (k <= 0) return; shape(rr(x - 170, 260, 340, 220, 18), { fill: '#2b1b4d', lw: 6 }); text(n, x, 440, { font: '600 34px Fredoka', fill: '#f2b33d' }); if (i === 0) { shape([[x - 60, 360], [x, 300], [x + 60, 360], [x + 40, 360], [x + 40, 410], [x - 40, 410], [x - 40, 360]], { fill: '#f2b33d', lw: 5 }); } if (i === 1) shape(rect(x - 70, 320, 140, 90), { fill: '#f2b33d', lw: 5 }); if (i === 2) shape([[x - 80, 410], [x - 80, 330], [x - 30, 360], [x - 30, 330], [x + 20, 360], [x + 20, 300], [x + 80, 300], [x + 80, 410]], { fill: '#f2b33d', lw: 5 }); });
  const k = seg(lt, s.lines[0].t1 - s.t0 - 3.2, s.lines[0].t1 - s.t0 - 2.6);
  if (k > 0) { const sc = back(k, 2); push(); translate(1180, 620); scale(sc); shape(rr(-460, -70, 920, 140, 20), { fill: '#e8392b', lw: 7 }); text('ERROR: NOT ENOUGH REAL HUMAN DATA', 0, 4, { font: '38px VT', fill: '#ffffff' }); pop(); }
  // Dara over the shoulder (back view): just her silhouette at left
  push(); translate(300, 1220); scale(1.2);
  shape(spline([[-150, 0], [-140, -330], [-80, -460], [80, -460], [140, -330], [150, 0]]), { fill: PAL.hood, shade: () => fillOnly(rect(40, -470, 140, 470), PAL.hoodS, { boil: .3 }) });
  shape(ell(0, -560, 90, 100, 34), { fill: PAL.hair }); shape(ell(-6, -680, 52, 46, 26), { fill: PAL.hair }); camBox(14, -660, 1);
  stroke([[-100, -440], [100, -280]], 18, { line: PAL.strap }); stroke([[100, -440], [-100, -280]], 18, { line: PAL.strap });
  pop();
};
K.billboard = (lt, s, t) => {
  cam(960, 540, 1); bg('factory', t);
  shape(rr(180, 90, 1560, 760, 30), { fill: '#f2b33d', lw: 8 });
  const d = s.t1 - s.t0, k = seg(lt, .3, d * .45);
  const n = Math.floor(eo(k) * 999); text('ROBOTS MAY NEED', 960, 190, { font: '600 52px Fredoka', fill: INK });
  text(k < 1 ? (n + ',000,000') : 'BILLIONS', 960, 300, { font: '110px Titan', fill: '#2b1b4d' });
  text('OF HOURS OF REAL HUMAN DATA', 960, 400, { font: '600 52px Fredoka', fill: INK });
  // growth bars
  const k2 = seg(lt, d * .45, d * .9);
  for (let i = 0; i < 6; i++) { const h = 40 * Math.pow(1.3, i) * eo(clamp(k2 * 6 - i)); if (h <= 0) continue; shape(rect(560 + i * 140, 790 - h, 100, h), { fill: '#2b1b4d', lw: 6 }); text(String(2025 + i), 610 + i * 140, 820, { font: '600 26px Fredoka', fill: INK }); }
  if (k2 > .5) chip('~30% / YEAR', 1460, 640, { fill: '#ffffff', font: '600 48px Fredoka' });
  text('Sources: AP (2026); market research estimates for data collection & labeling', 960, 455, { font: '500 24px Fredoka', fill: '#5a4300' });
  B(1700, 1130, .7, { face: -1, shock: 1, look: [-.4, -.4], jitter: 2 }, t); sweat(1700, 600);
};
K.swampWide = (lt, s, t) => {
  cam(960, 540, 1); bg('swamp', t); arrival(lt, t, 300, 420);
  labelSlug(1450, 760, 1.0, t);
  D(510, 950, .7, { face: 1, look: [.6, -.2] }, t);
  B(880, 950, .78, { face: 1, look: [.4, -.6], sm: -.2 }, t);
  worldTag(WORLD.swamp.tag, lt, WORLD.swamp.tagCol);
};
K.annotInsert = (lt, s, t) => {
  const d = s.t1 - s.t0, red = '#e8392b';
  cam(960, 540, 1); push(); cam(960, 520, 1.3); bg('swamp', t); pop();
  // a POV frame from Dara's head camera
  shape(rr(120, 90, 1120, 680, 26), { fill: '#2b2b38', lw: 8 });
  shape(rect(150, 120, 1060, 620), { fill: '#f3e6c8', lw: 5, shade: () => {
    fillOnly(rect(150, 470, 1060, 280), '#d9c39a', { boil: .3 });
    shape(ell(700, 540, 230, 44, 30), { fill: '#f08a24', lw: 6 });                 // carrot
    shape(rr(820, 420, 300, 40, 12), { fill: '#c9ccd6', lw: 6 });                   // knife
    hand(500, 600, -.3, 80, PAL.skin); hand(960, 470, 2.6, 80, PAL.skin);
  } });
  dot(190, 150, 12, '#ff4a3a'); text('POV', 220, 152, { font: '600 28px Fredoka', fill: INK, align: 'left' });
  const box = (x, y, w, h, lab, a, cx, cy) => { const k = seg(lt, a, a + .25); if (k <= 0) return; push(); translate(x + w / 2, y + h / 2); scale(lerp(1.3, 1, eo(k))); shape(rect(-w / 2, -h / 2, w, h), { fill: null, lw: 7, line: red }); pop(); if (k >= 1) chip(lab, cx, cy, { fill: red, col: '#fff', font: '600 28px Fredoka', lw: 5 }); };
  box(380, 470, 240, 230, 'HAND', d * .12, 300, 430); box(820, 380, 330, 160, 'KNIFE', d * .2, 1000, 340); box(450, 480, 520, 120, 'CARROT', d * .28, 720, 650);
  // timeline segments
  const segs = [['PICK UP', '#5fd0cf'], ['CUT', '#ffd23a'], ['PLACE', '#ff8fb1']];
  segs.forEach(([n, c], i) => { const k = seg(lt, d * (.4 + i * .1), d * (.4 + i * .1) + .3); if (k <= 0) return; shape(rect(200 + i * 340, 790, 330 * eo(k), 64), { fill: c, lw: 6 }); if (k >= 1) text(n, 365 + i * 340, 823, { font: '600 34px Fredoka', fill: INK }); });
  text('TIMELINE', 1260, 823, { font: '600 26px Fredoka', fill: '#ffb3a3', align: 'left' });
  // finger keypoints
  const k4 = seg(lt, d * .72, d * .82);
  if (k4 > 0) { const pts = [[960, 470], [905, 430], [870, 400], [930, 400], [990, 390], [1030, 420]]; for (let i = 1; i < pts.length; i++) stroke([pts[0], pts[i]], 5, { line: '#7a3fd1', alpha: k4 }); pts.forEach(p => dot(p[0], p[1], 9, '#7a3fd1')); }
  // the real tool, small, on the right
  screen(IMG.mk_ops_annot, 1330, 150, 520, 260); text('EgvoX annotation workspace', 1590, 450, { font: '600 26px Fredoka', fill: '#ffb3a3' });
  labelSlug(1560, 760, .9, t);
};
K.qaStamp = (lt, s, t) => {
  const L = s.lines[0], slam = t > L.t1 - .55, alarm = t > L.t1;
  cam(960, 540, 1); bg('qa', t);
  // red light + sign
  shape(ell(960, 120, 60, 40, 24), { fill: alarm && Math.floor(t * 6) % 2 ? '#ff3b3b' : '#6b2a2a', lw: 6 });
  if (alarm) { const k = back(seg(t, L.t1, L.t1 + .3), 2); push(); translate(960, 250); scale(k); shape(rr(-430, -60, 860, 120, 18), { fill: '#e8392b', lw: 7 }); text('CONFLICT OF INTEREST', 0, 4, { font: '600 56px Fredoka', fill: '#fff' }); pop();
    T.g.setTransform(1, 0, 0, 1, 0, 0); if (Math.floor(t * 6) % 2) { g.globalAlpha = .16; g.fillStyle = '#ff3b3b'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } }
  // desk with Bolt's own label sheet
  shape(rr(700, 560, 520, 90, 10), { fill: '#d6fff0', lw: 6 }); text('LABELS BY: BOLT', 960, 606, { font: '600 30px Fredoka', fill: INK });
  if (slam) { push(); translate(1090, 590); rotate(-.15); shape(rr(-120, -30, 240, 60, 8), { fill: null, lw: 7, line: '#16835D' }); text('APPROVED', 0, 2, { font: '600 36px Fredoka', fill: '#16835D' }); pop(); }
  B(960, 900, .8, { face: -1, look: [0, .4], sm: .9, armR: slam ? [120, -260] : [140, -480], shock: alarm ? 1 : 0, jitter: alarm ? 3 : 0 }, t);
  qaCat(1550, 900, 1.1, t, {});
  D(330, 920, .64, { face: 1, look: [.7, 0], lid: .55 }, t);
  worldTag(WORLD.qa.tag, lt, WORLD.qa.tagCol); if (lt < .7) arrival(lt, t, 300, 380);
};
K.checklist = (lt, s, t) => {
  const d = s.t1 - s.t0;
  cam(960, 540, 1); push(); cam(960, 540, 1.2); bg('qa', t); pop();
  shape(rr(140, 110, 980, 700, 26), { fill: '#d6fff0', lw: 8 });
  text('QUALITY CHECK', 630, 190, { font: '600 56px Fredoka', fill: INK });
  [['FOOTAGE vs SPEC', .15], ['LABELS vs SCHEMA', .4], ['CONSENT FROM EVERYONE ON CAMERA', .7]].forEach(([n, a], i) => {
    const y = 330 + i * 160; shape(rr(200, y - 50, 90, 90, 14), { fill: '#ffffff', lw: 6 }); text(n, 320, y, { font: '600 36px Fredoka', fill: INK, align: 'left' });
    if (lt > d * a) check(245, y - 4, 1.3);
  });
  screen(IMG.mk_ops_qa, 1260, 160, 520, 420, { contain: true }); text('EgvoX ops · QA', 1520, 640, { font: '600 28px Fredoka', fill: '#8fe3c2' });
  D(1560, 1240, .9, { face: -1, look: [-.7, -.1], armR: [130, -560], handRa: -1.5 }, t);
};
K.boltWhisper = (lt, s, t) => {
  cam(960, 540, 1); push(); cam(960, 620, 1.9); bg(s.world, t); pop();
  B(960, 1330, 1.75, { face: -1, look: [.8, 0], sm: .1, armL: [-90, -500], whiskA: -2.2, lid: s.id === 's09e' ? .2 : 0, shock: s.id === 's09e' ? 1 : 0 }, t);
};
K.catStamp = (lt, s, t) => {
  const d = s.t1 - s.t0, st = lt < d * .45 ? seg(lt, .2, d * .45) : 1 - seg(lt, d * .45, d * .45 + .12);
  cam(960, 540, 1); bg('qa', t);
  shape(rr(1080, 540, 420, 110, 10), { fill: '#d6fff0', lw: 6 }); text('CONSENT FORM: CAT', 1290, 596, { font: '600 30px Fredoka', fill: INK });
  if (lt > d * .45 + .1) { push(); translate(1400, 598); rotate(-.1); text('✓ CONSENT', 0, 0, { font: '600 34px Fredoka', fill: '#c43d3d' }); pop(); }
  qaCat(1300, 900, 1.1, t, { stamp: st });
  D(420, 920, .64, { face: 1, look: [.7, 0], lid: .6 }, t);
  B(760, 920, .55, { face: 1, look: [.6, 0], sm: .6 }, t);
};
K.marketWide = (lt, s, t) => {
  cam(960, 540, 1); bg('market', t);
  screen(IMG.mk_market_desk, 620, 90, 760, 420);
  arrival(lt, t, 300, 380);
  D(500, 950, .6, { face: 1, look: [.5, -.3] }, t);
  B(1460, 950, .66, { face: -1, look: [-.4, -.5], sm: .7 }, t);
  worldTag(WORLD.market.tag, lt, WORLD.market.tagCol);
};
K.logoScreen = (lt, s, t) => {
  cam(960, 540, 1); push(); cam(960, 500, 1.15); bg('market', t); pop();
  const k = back(seg(lt, .2, .6), 1.6);
  push(); translate(960, 420); scale(k); screen(IMG.logo, -560, -250, 1120, 420, { contain: true }); pop();
  if (lt > 1.0) chip('THE MARKETPLACE FOR EGOCENTRIC VIDEO DATA', 960, 790, { fill: '#FDBA27', font: '600 40px Fredoka' });
  D(240, 1230, .8, { face: 1, look: [.7, -.2] }, t);
};
K.catalogs = (lt, s, t) => {
  const d = s.t1 - s.t0;
  cam(960, 540, 1); push(); cam(960, 520, 1.15); bg('market', t); pop();
  const k1 = seg(lt, .2, .6), k2 = seg(lt, d * .45, d * .45 + .4);
  if (k1 > 0) { push(); translate(520, 430); scale(back(k1, 1.6)); screen(IMG.mk_catalog_desk, -380, -230, 760, 430); pop(); if (k1 >= 1) chip('PROJECT CATALOG · Dataset Vendors', 520, 780, { fill: '#039998', col: '#fff', font: '600 34px Fredoka' }); }
  if (k2 > 0) { push(); translate(1420, 430); scale(back(k2, 1.6)); screen(IMG.mk_freelancer, -190, -300, 380, 560, { top: true, scroll: clamp((lt - d * .5) / (d * .5)) * .6 }); pop(); if (k2 >= 1) chip('FREELANCER CATALOG · Contributors · Annotators · QA', 1300, 900, { fill: '#FC840E', col: '#fff', font: '600 30px Fredoka' }); }
};
K.recruit = (lt, s, t) => {
  const d = s.t1 - s.t0;
  cam(960, 540, 1); push(); cam(960, 520, 1.15); bg('market', t); pop();
  // freelancer card (no price)
  shape(rr(220, 140, 600, 560, 26), { fill: '#ffffff', lw: 7 });
  push(); dara(520, 520, .42, { face: 1, look: [.4, 0], lid: .45 }); pop();
  text('DARA · VIDEO CONTRIBUTOR', 520, 560, { font: '600 32px Fredoka', fill: INK });
  text('Head + chest cam · Kitchen · Workshop', 520, 610, { font: '500 26px Fredoka', fill: '#42595B' });
  // price tag crossed out
  const kx = seg(lt, .4, .8);
  push(); translate(730, 200); rotate(.15); shape(rr(-90, -36, 180, 72, 12), { fill: '#ffd23a', lw: 6 }); text('$$$ ?', 0, 2, { font: '600 34px Fredoka', fill: INK });
  if (kx > 0) stroke([[-110, -50], [lerp(-110, 110, kx), lerp(-50, 50, kx)]], 14, { line: '#e8392b' }); pop();
  if (kx >= 1) chip('NO PUBLIC PRICES · NO BIDDING WARS', 520, 760, { fill: '#e8392b', col: '#fff', font: '600 32px Fredoka' });
  // recruit button pressed
  const kb = seg(lt, d * .3, d * .3 + .2), pr = kb > 0 && lt < d * .3 + .4 ? 8 : 0;
  shape(rr(990, 220 + pr, 640, 110, 26), { fill: '#027F86', lw: 7 }); text('RECRUIT FREELANCER', 1310, 276 + pr, { font: '600 48px Fredoka', fill: '#ffffff' });
  // private offer envelope flies to the card
  const ke = seg(lt, d * .42, d * .62);
  if (ke > 0) { const ex = lerp(1310, 700, eio(ke)), ey = lerp(400, 300, eio(ke)) - Math.sin(ke * Math.PI) * 160; push(); translate(ex, ey); rotate(-.2 + ke * .2); shape(rect(-110, -70, 220, 140), { fill: '#fff6e3', lw: 6 }); stroke([[-110, -70], [0, 10], [110, -70]], 6); text('PRIVATE OFFER', 0, 44, { font: '600 22px Fredoka', fill: INK }); pop(); }
  // funds reserved vault
  const kv = seg(lt, d * .7, d * .78);
  if (kv > 0) { push(); translate(1310, 640); scale(back(kv, 2)); shape(rr(-230, -150, 460, 300, 30), { fill: '#c9ccd6', lw: 7 }); shape(ell(0, -10, 80, 80, 30), { fill: '#9aa0ad', lw: 7 }); for (let i = 0; i < 6; i++) stroke([[0, -10], [Math.cos(i) * 70, -10 + Math.sin(i) * 70]], 5); pop(); if (kv >= 1) chip('FUNDS RESERVED BEFORE WORK ✓', 1310, 860, { fill: '#16835D', col: '#fff', font: '600 32px Fredoka' }); }
};
K.enterprise = (lt, s, t) => {
  const d = s.t1 - s.t0;
  cam(960, 540, 1); push(); cam(960, 520, 1.15); bg('market', t); pop();
  shape(rect(120, 140, 300, 560), { fill: '#2c3a63', lw: 7, shade: () => { for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) fillOnly(rect(150 + c * 66, 170 + r * 64, 40, 36), (r + c) % 3 ? '#9fd8ff' : '#ffd23a', { boil: 0 }); } });
  text('ENTERPRISE · AI COMPANY', 270, 740, { font: '600 30px Fredoka', fill: INK });
  const kc = seg(lt, .4, 1.2); if (kc > 0) { const x = lerp(430, 700, eo(kc)); shape(rr(x, 300, 200, 130, 10), { fill: '#fff6e3', lw: 6 }); text('1 CONTRACT', x + 100, 365, { font: '600 28px Fredoka', fill: INK }); }
  screen(IMG.logoA, 980, 230, 280, 110, { contain: true });
  const steps = ['CAPTURE', 'ANNOTATION', 'QA', 'DELIVERY'];
  steps.forEach((n, i) => { const k = seg(lt, d * (.38 + i * .12), d * (.38 + i * .12) + .2), x = 980 + i * 220; shape(rr(x - 100, 470, 200, 90, 18), { fill: k >= 1 ? ['#5fd0cf', '#ffd23a', '#8fe3c2', '#FC840E'][i] : '#ffffff', lw: 6 }); text(n, x, 516, { font: '600 26px Fredoka', fill: INK }); if (i < 3) stroke([[x + 104, 515], [x + 116, 515]], 8); });
  screen(IMG.mk_ops_dash, 980, 640, 620, 300); text('managed by EgvoX', 1290, 980, { font: '600 28px Fredoka', fill: '#027F86' });
};
K.vault = (lt, s, t) => {
  cam(960, 540, 1); push(); cam(960, 520, 1.15); bg('market', t); pop();
  shape(rr(260, 160, 640, 620, 40), { fill: '#c9ccd6', lw: 8 }); shape(ell(580, 470, 200, 200, 40), { fill: '#9aa0ad', lw: 8 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + Math.min(lt, 1) * 2; stroke([[580, 470], [580 + Math.cos(a) * 170, 470 + Math.sin(a) * 170]], 7); }
  shape(rr(510, 400, 140, 140, 20), { fill: '#027F86', lw: 7 }); text('🔒', 580, 474, { font: '600 70px Fredoka' });
  for (let i = 0; i < 3; i++) { const ph = (lt * .9 + i / 3) % 1; push(); translate(1000 - ph * 280, 470); shape([[0, -30], [-40, 0], [0, 30]], { fill: '#FC840E', lw: 5, alpha: 1 - ph }); pop(); }
  screen(IMG.mk_upload, 1220, 140, 380, 640, { top: true });
  if (lt > .8) chip('PRIVATE UPLOAD · NEVER PUBLIC', 900, 880, { fill: '#027F86', col: '#fff', font: '600 38px Fredoka' });
};
K.beigeWide = (lt, s, t) => {
  cam(960, 540, 1); bg('beige', t); arrival(lt, t, 1500, 420);
  D(550, 950, .7, { face: 1, look: [.6, 0], lid: .5 }, t);
  B(1000, 950, .78, { face: -1, look: [-.6, -.3], armR: [230, -300], sm: -.3 }, t);
  worldTag(WORLD.beige.tag, lt, WORLD.beige.tagCol);
};
K.montage = (lt, s, t) => {
  const d = s.t1 - s.t0;
  cam(960, 540, 1); bg('beige', t);
  const P = [['COOKING', 0], ['CLEANING', 1], ['FIXING A BIKE', 2], ['STACKING BOXES', 3]];
  P.forEach(([n, i]) => {
    const k = seg(lt, d * i * .18 + .1, d * i * .18 + .35); if (k <= 0) return;
    const x = 200 + (i % 2) * 800, y = 70 + Math.floor(i / 2) * 470;
    push(); translate(x + 360, y + 200); scale(back(k, 1.6)); translate(-360, -200);
    shape(rr(0, 0, 720, 400, 20), { fill: '#2b2b38', lw: 7 });
    shape(rect(20, 20, 680, 360), { fill: '#efe3c8', lw: 5, shade: () => {
      fillOnly(rect(20, 250, 680, 130), '#d2c09d', { boil: .3 });
      if (i === 0) { shape(ell(360, 250, 150, 40, 24), { fill: '#7f8a99', lw: 6 }); shape(ell(360, 238, 110, 22, 20), { fill: '#f08a24', lw: 5 }); }
      if (i === 1) { stroke([[300, 80], [420, 330]], 14); shape(rr(380, 300, 120, 50, 10), { fill: '#ffd23a', lw: 6 }); }
      if (i === 2) { shape(ell(360, 230, 110, 110, 30), { fill: null, lw: 10 }); for (let k2 = 0; k2 < 8; k2++) stroke([[360, 230], [360 + Math.cos(k2) * 110, 230 + Math.sin(k2) * 110]], 4); }
      if (i === 3) { for (let r = 0; r < 3; r++) shape(rect(260 + (r % 2) * 40, 270 - r * 70, 160, 70), { fill: '#c49a6c', lw: 6 }); }
      hand(170, 330 + Math.sin(t * 6 + i) * 8, -.4, 50, PAL.skin); hand(550, 330 - Math.sin(t * 6 + i) * 8, Math.PI + .4, 50, PAL.skin);
    } });
    dot(52, 50, 10, '#ff4a3a'); text(n, 360, 60, { font: '600 34px Fredoka', fill: INK });
    pop();
  });
};
K.earnings = (lt, s, t) => {
  const d = s.t1 - s.t0;
  cam(960, 540, 1); push(); cam(960, 520, 1.15); bg('beige', t); pop();
  screen(IMG.mk_workspace, 160, 120, 860, 540);
  const steps = ['RECORD TO SPEC', 'UPLOAD PRIVATELY', 'ACCEPTED', 'PAID'];
  steps.forEach((n, i) => { const k = seg(lt, d * (.15 + i * .18), d * (.15 + i * .18) + .25); const y = 170 + i * 150; shape(rr(1160, y, 560, 110, 22), { fill: k >= 1 ? ['#5fd0cf', '#ffd23a', '#8fe3c2', '#FC840E'][i] : '#efe3c8', lw: 6 }); text(n, 1440, y + 56, { font: '600 40px Fredoka', fill: INK }); if (k >= 1 && i === 3) check(1660, y + 52, 1.2, '#16835D'); });
  if (lt > d * .75) chip('PAID PER ACCEPTED HOUR', 590, 800, { fill: '#FC840E', col: '#fff', font: '600 46px Fredoka' });
};
K.homeBack = (lt, s, t) => {
  cam(960, 540, 1); bg('home', t); arrival(lt, t, 1480, 440);
  towel([[700, 700], [900, 690], [910, 760], [690, 770]]);
  D(420, 860, .8, { face: 1, look: [.7, 0], lid: .5 }, t);
  B(1060, 850, .9, { face: -1, look: [-.6, .1], sm: .9, armR: [210, -420] }, t);
};
K.foldInsert = (lt, s, t) => {
  cam(960, 540, 1); push(); cam(960, 600, 2.2); bg('home', t); pop();
  const f = seg(lt, .2, 1.6), stage = Math.min(3, Math.floor(f * 4));
  const w = [760, 380, 380, 380][stage], h = [480, 480, 240, 240][stage];
  push(); translate(960, 600); shape(rect(-w / 2, -h / 2, w, h), { fill: '#e95f76', lw: 7, shade: () => fillOnly(rect(-w / 2, -10, w, 20), '#ffffff', { boil: .3 }) }); pop();
  // Bolt's tools working
  push(); translate(960 - w / 2 - 80, 600); rotate(-.6 + Math.sin(t * 20) * .2); for (let i = -1; i <= 1; i++) stroke(spline([[0, 0], [i * 26, -50], [i * 14, -100], [0, -110]], false), 6); pop();
  push(); translate(960 + w / 2 + 80, 600); rotate(.5 - Math.sin(t * 20) * .2); shape(rr(-40, -110, 80, 90, 14), { fill: PAL.metal, lw: 7 }); pop();
  if (lt > 1.9) chip('PERFECT FOLD', 960, 330, { fill: '#ffd23a', font: '600 54px Fredoka' });
  if (lt > 1.7) { const k = seg(lt, 1.7, 2.0); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; stroke([[960 + Math.cos(a) * (140 + k * 40), 600 + Math.sin(a) * (140 + k * 40)], [960 + Math.cos(a) * (190 + k * 60), 600 + Math.sin(a) * (190 + k * 60)]], 8, { line: '#ffd23a' }); } }
};
K.boltCam = (lt, s, t) => {
  cam(960, 540, 1); push(); cam(960, 620, 1.9); bg('home', t); pop();
  const k = seg(lt, .4, 1.2);
  B(960, 1330, 1.75, { face: -1, look: [-.3, -.4], sm: 1, camHead: k >= 1, armL: [-150, -620 + k * 60], armR: [150, -620 + k * 60] }, t);
  if (k < 1) camBox(960, lerp(80, 290, eo(k)), 1.6);
};
K.selfie = (lt, s, t) => {
  const L = s.lines[0], pause = Math.max(0, t - L.t1);
  const z = 1.1 + pause * .06;
  cam(960, 560, z); bg('home', t);
  D(560, 860, .8, { face: 1, look: [.7, 0], lid: .6 }, t);
  B(1250, 850, .9, { face: -1, look: [-.6, 0], sm: pause > 1 ? -.3 : .9, camHead: true, blink: pause > 1.2 && pause < 1.35 }, t);
};
K.cta = (lt, s, t) => {
  const d = s.t1 - s.t0;
  cam(960, 540, 1); bg('end', t);
  shape(rr(460, 60, 1000, 300, 40), { fill: '#ffffff', lw: 8 });
  screen(IMG.logo, 500, 90, 920, 240, { contain: true, frame: '#ffffff' });
  const l2 = s.lines[1], l3 = s.lines[2];
  chip('Video Contributors · Data Annotators · QA Specialists', 960, 430, { fill: '#FDBA27', font: '600 38px Fredoka' });
  chip('Earn from your everyday activity videos · paid per accepted hour', 960, 520, { fill: '#ffffff', font: '600 34px Fredoka' });
  if (t > l2.t0 - .2) {
    const k = back(seg(t, l2.t0 - .2, l2.t0 + .2), 2);
    push(); translate(960, 700); scale(k);
    shape(rr(-560, -60, 560, 120, 30), { fill: '#FC840E', lw: 7 }); text('www.egvox.com', -280, 4, { font: '600 54px Fredoka', fill: '#ffffff' });
    shape(rr(40, -60, 520, 120, 30), { fill: '#1d1428', lw: 7 });
    shape(rr(70, -32, 64, 64, 18), { fill: null, lw: 6, line: '#ffffff' }); shape(ell(102, 0, 16, 16, 16), { fill: null, lw: 5, line: '#ffffff' }); dot(122, -20, 4, '#ffffff');
    text('@egvox.robotics', 340, 4, { font: '600 46px Fredoka', fill: '#ffffff' });
    pop();
  }
  D(260, 1180, .78, { face: 1, look: [.6, -.2], sm: .2, armR: [140, -620], handRa: -1.6 }, t);
  B(1680, 1150, .82, { face: -1, look: [-.6, -.2], sm: 1, armR: [210, -480 - Math.abs(Math.sin(t * 8)) * 60] }, t);
};
K.title = (lt, s, t) => {
  cam(960, 540, 1); bg('home', t);
  T.g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(29,20,40,.55)'; g.fillRect(0, 0, W, H);
  const words = [['BOLT', 0, '#ffd23a'], ['LEARNS', 0, '#f28c78'], ['A', 1, '#ffffff'], ['TOWEL', 1, '#5fd0cf']];
  g.save(); g.font = '180px Titan'; const sp = 50, wd = words.map(w => g.measureText(w[0]).width); g.restore();
  const rowW = r => words.reduce((a, w, i) => a + (w[1] === r ? wd[i] + sp : 0), -sp), x0 = [960 - rowW(0) / 2, 960 - rowW(1) / 2], cur = [x0[0], x0[1]];
  words.forEach(([w, r, col], i) => { const a = .25 + i * .32, x = cur[r] + wd[i] / 2; cur[r] += wd[i] + sp; if (lt < a) return;
    const k = back(clamp((step12(t) - (s.t0 + a)) / .25), 2.2);
    push(); translate(x, r ? 640 : 420); rotate(i % 2 ? .04 : -.04); scale(k);
    text(w, 0, 0, { font: '180px Titan', fill: col, outlineW: 26, outlineCol: '#1d1428' }); pop(); });
  if (lt > 1.6) { T.g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(700, 800, 520, 150, 24); g.fill(); if (IMG.logo) { const im = IMG.logo, w = 440, h = w * im.height / im.width; g.drawImage(im, 960 - w / 2, 875 - h / 2, w, h); } }
  if (lt > 1.6) text('an', 640, 870, { font: '600 40px Fredoka', fill: '#ffffff' });
};

// ———— portal swirl wipe between worlds ————
function swirl(u) {          // u: 0 open → 1 covered
  if (u <= 0) return;
  T.g.setTransform(1, 0, 0, 1, 0, 0);
  g.save(); g.translate(960, 540); g.rotate(u * 6);
  const R = 1300 * eio(u);
  g.fillStyle = GATE.rim; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
  g.fillStyle = GATE.glow; for (let i = 0; i < 4; i++) { g.beginPath(); for (let k = 0; k <= 30; k++) { const v = k / 30, a = i / 4 * TAU + v * 4, r = R * v; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } for (let k = 30; k >= 0; k--) { const v = k / 30, a = i / 4 * TAU + v * 4 + .35, r = R * v; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }
  g.fillStyle = GATE.core; g.beginPath(); g.arc(0, 0, R * .12, 0, TAU); g.fill();
  g.restore();
}
const worldChange = i => i < SHOTS.length - 1 && SHOTS[i + 1].world !== SHOTS[i].world && SHOTS[i + 1].world !== 'end';

// ———— captions ————
const SPK = { DARA: '#f08a24', BOLT: '#aaa7cc' };
function captions(t) {
  const l = lineAt(t) || ALL_LINES.find(x => t >= x.t1 && t < x.t1 + .45 && !ALL_LINES.some(y => y.t0 > x.t0 && y.t0 <= t));
  if (!l) return;
  const sh = shotAt(t); if (t > sh.t1 - .05) return;
  const txt = CAPTION[l.id] || l.text;
  T.g.setTransform(1, 0, 0, 1, 0, 0);
  g.font = '600 48px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.wordSpacing = '10px';
  const words = txt.split(' '), lines = []; let cur = '';
  for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (g.measureText(tt).width > 1300 && cur) { lines.push(cur); cur = w; } else cur = tt; }
  lines.push(cur);
  const y0 = 1030 - (lines.length - 1) * 58;
  lines.forEach((ln, i) => { g.lineWidth = 11; g.strokeStyle = '#1d1428'; g.strokeText(ln, 960, y0 + i * 58); g.fillStyle = '#ffffff'; g.fillText(ln, 960, y0 + i * 58); });
  const w0 = Math.max(...lines.map(x => g.measureText(x).width));
  const px = 960 - w0 / 2 - 30, py = y0 - 40;
  g.font = '600 26px Fredoka'; const pw = g.measureText(l.sp).width + 30;
  g.fillStyle = SPK[l.sp]; g.beginPath(); g.roundRect(px - pw, py, pw, 44, 22); g.fill(); g.lineWidth = 5; g.strokeStyle = '#1d1428'; g.stroke();
  g.fillStyle = '#1d1428'; g.fillText(l.sp, px - pw / 2, py + 31);
}

// ———— frame ————
window.DUR = DUR;
window.render = (t) => {
  t = clamp(t, 0, DUR - 1e-4);
  T.frame(t);
  const i = SHOTS.indexOf(shotAt(t)), s = SHOTS[i], lt = t - s.t0;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  T.push(); (K[s.kind] || (() => {}))(lt, s, t); T.pop();
  T.reset();
  if (worldChange(i)) swirl(seg(t, s.t1 - .55, s.t1));
  if (i > 0 && worldChange(i - 1)) swirl(1 - seg(lt, 0, .45));
  captions(t);
};

// ———— events for the mixer ————
const EV = [];
for (let i = 0; i < SHOTS.length; i++) {
  const s = SHOTS[i];
  EV.push({ t: s.t0, type: 'shot', kind: s.kind, world: s.world, t1: s.t1 });
  for (const l of s.lines) EV.push({ t: l.t0, type: 'line', id: l.id, sp: l.sp, d: l.d });
  if (worldChange(i)) EV.push({ t: s.t1 - .55, type: 'swirl' });
  if (s.kind === 'gateOpen') EV.push({ t: s.lines[0].t1 - .3, type: 'gateopen' });
  if (s.kind === 'gateJump') { EV.push({ t: s.t0 + .5, type: 'boing' }); EV.push({ t: s.t0 + 1.2, type: 'suck' }); }
  if (['factoryWide', 'swampWide', 'qaStamp', 'marketWide', 'beigeWide', 'homeBack'].includes(s.kind)) EV.push({ t: s.t0 + .1, type: 'arrive' });
  if (s.kind === 'qaStamp') { EV.push({ t: s.lines[0].t1 - .55, type: 'stamp' }); EV.push({ t: s.lines[0].t1, type: 'buzzer' }); }
  if (s.kind === 'catStamp') EV.push({ t: s.t0 + (s.t1 - s.t0) * .45, type: 'paw' });
  if (s.kind === 'title') ['BOLT', 'LEARNS', 'A', 'TOWEL'].forEach((w, k) => EV.push({ t: s.t0 + .25 + k * .32, type: 'pop' }));
  if (s.kind === 'foldInsert') { for (let k = 0; k < 3; k++) EV.push({ t: s.t0 + .2 + (k + 1) * .35, type: 'snap' }); EV.push({ t: s.t0 + 1.7, type: 'ding' }); }
  if (s.kind === 'boltCam') EV.push({ t: s.t0 + 1.2, type: 'click' });
  if (s.kind === 'selfie') EV.push({ t: s.lines[0].t1, type: 'coldcut' });
  if (s.kind === 'boltGlitch') EV.push({ t: s.t0, type: 'glitch' });
  if (s.kind === 'recruit') { const d = s.t1 - s.t0; EV.push({ t: s.t0 + d * .3, type: 'click' }); EV.push({ t: s.t0 + d * .42, type: 'whoosh' }); EV.push({ t: s.t0 + d * .7, type: 'thunk' }); }
}
EV.forEach(e => { e.t = +(+e.t).toFixed(4); if (e.t1) e.t1 = +e.t1.toFixed(4); });
EV.sort((a, b) => a.t - b.t);
window.EV = EV;
window.SUBS = ALL_LINES.map(l => ({ t0: l.t0, t1: Math.max(l.t1 + .6, l.t0 + 1.8), sp: l.sp, text: CAPTION[l.id] || l.text }));
window.TEXTS = (t) => { const l = lineAt(t); return l ? [{ id: l.id, text: CAPTION[l.id] || l.text, x0: 300, y0: 940, x1: 1620, y1: 1050, pass: true }] : []; };

READY_IMG.then(() => document.fonts.ready).then(() => Promise.all(['48px Titan', '600 48px Fredoka', '34px VT', '500 24px Fredoka'].map(f => document.fonts.load(f)))).then(() => {
  const q = new URLSearchParams(location.search); if (q.get('t')) window.render(+q.get('t'));
  window.READY = true;
});
