// Microgames, round 1–2: crayon, cut paper, ink wash, blueprint, pixel, risograph.
// Each scene: (g, lt, S) with lt = local seconds, S = segment {t0,t1,beats,r,...}. Drawn at 1920×1080.
import { clamp, lerp, seg, eo, ei, eio, back, ss, hash, mulberry, TAU } from '/core/lib.js';
import { geom, drawHero, boil, RAKA } from './hero.js';
import { R } from './timeline.js';

export const W = 1920, H = 1080;
export const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const step = (lt, S) => Math.floor(lt * R[S.r].fps) / R[S.r].fps;      // character stepping

// ───────── shared textures (built once, deterministic) ─────────
export const TX = {};
export function initTextures() {
  const rnd = mulberry(42);
  // paper tooth: alpha = gaps where wax doesn't reach
  const t = mk(640, 360), tg = t.getContext('2d'), id = tg.createImageData(640, 360);
  for (let i = 0; i < 640 * 360; i++) { const x = i % 640, y = (i / 640) | 0; const n = rnd() * .6 + .4 * (Math.sin(x * .9 + Math.sin(y * .3) * 2) * .5 + .5); id.data[i * 4 + 3] = n > .78 ? 255 : 0; }
  tg.putImageData(id, 0, 0); TX.tooth = t;
  // halftone dots pattern (riso / pop)
  const d = mk(14, 14), dg = d.getContext('2d'); dg.fillStyle = '#000'; dg.beginPath(); dg.arc(7, 7, 3.6, 0, TAU); dg.fill(); TX.dot = d;
  const d2 = mk(22, 22), d2g = d2.getContext('2d'); d2g.fillStyle = '#e8336e'; d2g.beginPath(); d2g.arc(11, 11, 5.5, 0, TAU); d2g.fill(); TX.bendayRed = d2;
  // grain
  const gr = mk(480, 270), gg = gr.getContext('2d'), gd = gg.createImageData(480, 270);
  for (let i = 0; i < 480 * 270; i++) { const v = rnd(); gd.data[i * 4] = gd.data[i * 4 + 1] = gd.data[i * 4 + 2] = v > .5 ? 255 : 0; gd.data[i * 4 + 3] = Math.abs(v - .5) * 60; }
  gg.putImageData(gd, 0, 0); TX.grain = gr;
  TX.layer = mk(W, H); TX.layer2 = mk(W, H); TX.low = mk(240, 135);
}

function wob(g, pts, close, seedT, amp = 6) {
  g.beginPath(); pts.forEach((p, i) => { const ox = (hash(i * 9.1 + seedT) - .5) * amp, oy = (hash(i * 4.3 + seedT * 1.7) - .5) * amp; i ? g.lineTo(p[0] + ox, p[1] + oy) : g.moveTo(p[0] + ox, p[1] + oy); }); if (close) g.closePath();
}
function hatch(g, x, y, w, h, col, seed, lw = 9, gap = 22, ang = .9) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath();
  for (let i = -h; i < w + h; i += gap) { g.moveTo(x + i + (hash(i + seed) - .5) * 8, y + h + 10); g.lineTo(x + i + h * ang + (hash(i * 2 + seed) - .5) * 8, y - 10); }
  g.stroke(); g.restore();
}

// ════════ G1 · PASANG! · crayon: a big kid-drawn hand clips the camera onto Raka's headband ════════
export function crayon(g, lt, S) {
  const D = S.t1 - S.t0, p = lt / D, lq = step(lt, S), f12 = Math.floor(lt * 12);
  g.fillStyle = '#f6efdc'; g.fillRect(0, 0, W, H);
  const L = TX.layer, c = L.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
  // background scribbles: sky and floor in wax
  hatch(c, 0, 0, W, 300, '#9ad7e8', 3, 14, 26, .5);
  hatch(c, 0, 900, W, 180, '#e7b56a', 5, 14, 24, .5);
  // sun
  c.fillStyle = '#ffd23a'; wob(c, Array.from({ length: 14 }, (_, i) => [210 + Math.cos(i / 14 * TAU) * 90, 170 + Math.sin(i / 14 * TAU) * 90]), true, f12, 10); c.fill();
  const attach = seg(p, .28, .58), done = p > .58;
  const G = geom(960, 1560, 205, { look: done ? 0 : -.4, eyes: done ? 'closed' : 'wide', mouth: done ? 'grin' : 'o', armL: [.15, 0], armR: [.15, 0], bob: done ? Math.abs(Math.sin(lq * 14)) * .08 * (1 - seg(p, .8, 1)) : 0 });
  drawHero(c, G, { ...RAKA, shirt: '#f05a5a', pants: '#3b5bdb', ol: '#2b2a7a', lw: 9, noHeadcam: !done, jit: boil(9, lt, 8, 3) });
  // the camera being brought in by a big crayon hand
  const hc = G.headcam, cx = lerp(1640, hc[0], eio(attach)), cy = lerp(260, hc[1], eio(attach)) + (done ? 0 : Math.sin(lq * 10) * 6);
  if (!done) { c.fillStyle = '#FC840E'; wob(c, [[cx - 84, cy - 58], [cx + 84, cy - 58], [cx + 84, cy + 58], [cx - 84, cy + 58]], true, f12, 10); c.fill(); c.lineWidth = 9; c.strokeStyle = '#2b2a7a'; c.stroke(); c.beginPath(); c.arc(cx, cy, 34, 0, TAU); c.fillStyle = '#102326'; c.fill(); }
  if (p < .72) { // hand
    const hx = cx + 150, hy = cy + 40;
    c.fillStyle = '#f7c9a0'; wob(c, [[hx - 70, hy - 60], [hx + 60, hy - 80], [hx + 420, hy - 40], [hx + 430, hy + 70], [hx + 40, hy + 90], [hx - 80, hy + 40]], true, f12, 12); c.fill(); c.lineWidth = 9; c.strokeStyle = '#2b2a7a'; c.stroke();
    for (let i = 0; i < 3; i++) { wob(c, [[hx - 60, hy - 40 + i * 38], [hx - 130, hy - 50 + i * 40]], false, f12 + i, 6); c.lineWidth = 34; c.strokeStyle = '#2b2a7a'; c.stroke(); c.lineWidth = 20; c.strokeStyle = '#f7c9a0'; c.stroke(); }
  }
  // KLIK sparks
  if (done && p < .9) { c.strokeStyle = '#e8336e'; c.lineWidth = 10; c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r0 = 120 + seg(p, .58, .7) * 60; c.beginPath(); c.moveTo(hc[0] + Math.cos(a) * r0, hc[1] + Math.sin(a) * r0); c.lineTo(hc[0] + Math.cos(a) * (r0 + 60), hc[1] + Math.sin(a) * (r0 + 60)); c.stroke(); } }
  // paper tooth: knock holes in the wax
  c.globalCompositeOperation = 'destination-out'; c.drawImage(TX.tooth, 0, 0, W, H); c.globalCompositeOperation = 'source-over';
  g.drawImage(L, 0, 0);
  // hand lettering in the medium
  g.save(); g.font = '78px Gochi'; g.fillStyle = '#2b2a7a';
  if (done) { g.save(); g.translate(hc[0] + 270, hc[1] - 90); g.rotate(-.12); g.fillText('KLIK!', 0, 0); g.restore(); }
  if (p > .66) { g.font = '62px Gochi'; g.fillText(S.cap || 'kamera kepala', 1240, 760); g.beginPath(); g.moveTo(1230, 730); g.quadraticCurveTo(1120, 600, hc[0] + 110, hc[1] + 20); g.lineWidth = 8; g.strokeStyle = '#2b2a7a'; g.stroke(); }
  g.restore();
  return { focus: [960, 380] };
}

// ════════ G2 · KENCANGKAN! · cut paper: harness straps slide in and buckle; the chest camera clicks on ════════
export function paper(g, lt, S) {
  const D = S.t1 - S.t0, p = lt / D, lq = step(lt, S);
  g.fillStyle = '#ffe3b3'; g.fillRect(0, 0, W, H);
  const sh = (f) => { g.shadowColor = 'rgba(60,30,0,.32)'; g.shadowOffsetX = 8; g.shadowOffsetY = 10; g.shadowBlur = 0; f(); g.shadowColor = 'transparent'; };
  const torn = (y0, amp, col, seed) => { sh(() => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 40) g.lineTo(x, y0 + Math.sin(x * .004 + seed) * amp + (hash(x + seed) - .5) * 14); g.lineTo(W, H); g.closePath(); g.fill(); }); };
  torn(620, 60, '#7cc6b3', 1); torn(760, 40, '#3e9c8c', 4); torn(900, 30, '#2a6f68', 7);
  // paper sun
  sh(() => { g.fillStyle = '#ff8a3d'; g.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = i % 2 ? 110 : 130; g.lineTo(1600 + Math.cos(a) * r, 220 + Math.sin(a) * r); } g.fill(); });
  const k = seg(p, .2, .55), lock = p > .55;
  const G = geom(960, 1010, 120, { armL: lock ? [2.4, .6] : [.35, -.2], armR: lock ? [2.4, .6] : [.35, -.2], mouth: lock ? 'grin' : 'smile', bob: lock ? Math.abs(Math.sin(lq * 12)) * .1 * (1 - seg(p, .85, 1)) : 0 });
  const st = { ...RAKA, shirt: '#ffffff', pants: '#3a4f8a', ol: null, lw: 0, noChest: true, jit: k2 => [(hash(k2) - .5) * 4, (hash(k2 * 3) - .5) * 4] };
  sh(() => drawHero(g, G, st));
  // straps fly in from the edges
  for (const [L, from] of [[G.strapA, -1], [G.strapB, 1]]) {
    const ox = (1 - eo(k)) * 900 * from, oy = (1 - eo(k)) * -200;
    sh(() => { g.beginPath(); g.moveTo(L[0][0] + ox, L[0][1] + oy); g.lineTo(L[1][0] + ox, L[1][1] + oy); g.lineWidth = 28; g.strokeStyle = '#04B8B4'; g.lineCap = 'butt'; g.stroke(); });
  }
  // chest camera drops in and clicks
  const cc = G.chestcam, cy = lock ? cc[1] : lerp(cc[1] - 600, cc[1], ei(seg(p, .38, .55)));
  if (p > .38) sh(() => { g.fillStyle = '#04B8B4'; g.fillRect(cc[0] - 60, cy - 46, 120, 92); g.fillStyle = '#0c3236'; g.beginPath(); g.arc(cc[0], cy, 26, 0, TAU); g.fill(); });
  // cut-out letters
  if (lock) { const u = seg(p, .55, .65); g.save(); g.font = '120px "Lilita One"'; 'KLIK!'.split('').forEach((ch, i) => { const sc = back(clamp(u * 1.6 - i * .12), 2); if (sc <= 0) return; g.save(); g.translate(1260 + i * 92, 520 + (i % 2) * 18); g.rotate((hash(i) - .5) * .4); g.scale(sc, sc); sh(() => { g.fillStyle = ['#ff5a5a', '#ffd23a', '#5a8dff', '#ff8a3d', '#7cc6b3'][i]; g.fillRect(-48, -96, 96, 116); }); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(ch, 0, 0); g.restore(); }); g.restore(); }
  if (p > .7) { g.save(); g.font = '58px "Lilita One"'; g.fillStyle = '#2a6f68'; sh(() => { g.fillStyle = '#fff'; g.fillRect(270, 420, 430, 90); }); g.fillStyle = '#2a6f68'; g.fillText('kamera dada', 300, 485); g.restore(); }
  return { focus: [960, 640] };
}

// ════════ G3 · LIHAT! · ink wash POV: the viewer IS Raka. Two hands chop a carrot; vermilion REC dot ════════
export function ink(g, lt, S) {
  const D = S.t1 - S.t0, p = lt / D, lq = step(lt, S);
  g.fillStyle = '#f3ede0'; g.fillRect(0, 0, W, H);
  const c = TX.layer.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
  // cutting board in diluted ink
  c.fillStyle = 'rgba(30,30,30,.18)'; c.beginPath(); c.roundRect(360, 520, 1200, 520, 40); c.fill();
  c.fillStyle = 'rgba(30,30,30,.1)'; for (let i = 0; i < 9; i++) { c.fillRect(380, 560 + i * 52, 1160, 6); }
  // carrot (dark wash) and slices
  const chops = Math.min(4, Math.floor(seg(p, .25, .75) * 5));
  c.fillStyle = 'rgba(20,20,20,.75)'; c.beginPath(); c.ellipse(1000 - chops * 40, 760, 260 - chops * 40, 46, -.08, 0, TAU); c.fill();
  for (let i = 0; i < chops; i++) { c.beginPath(); c.ellipse(1300 - i * 10 + i * 70, 770 + (i % 2) * 14, 30, 40, .3, 0, TAU); c.fill(); }
  // left hand holding (big blot shape), right hand + knife rising/falling on the beat
  const B = 60 / R[S.r].bpm, ph = (lq % B) / B, up = p > .25 && p < .78 ? Math.sin(ph * Math.PI) : 0;
  c.fillStyle = 'rgba(15,15,15,.92)';
  c.beginPath(); c.moveTo(380, 1080); c.bezierCurveTo(420, 900, 560, 760, 700, 720); c.bezierCurveTo(780, 700, 820, 760, 760, 800); c.bezierCurveTo(700, 860, 640, 980, 640, 1080); c.fill();
  for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(720 + i * 30, 715 + i * 4, 18, 50, .5, 0, TAU); c.fill(); }
  const kx = 1180, ky = 640 - up * 160;
  c.beginPath(); c.moveTo(1560, 1080); c.bezierCurveTo(1500, 900, 1380, ky + 120, kx + 80, ky + 60); c.bezierCurveTo(kx + 140, ky + 20, kx + 220, ky + 80, kx + 200, ky + 140); c.bezierCurveTo(1340, ky + 260, 1440, 980, 1420, 1080); c.fill();
  // knife: dry brush
  c.fillStyle = 'rgba(15,15,15,.95)'; c.beginPath(); c.moveTo(kx + 40, ky + 60); c.lineTo(kx - 300, ky + 120 + up * 10); c.lineTo(kx - 300, ky + 160); c.lineTo(kx + 40, ky + 110); c.fill();
  g.save(); g.filter = 'blur(2px)'; g.drawImage(TX.layer, 0, 0); g.restore();
  g.globalAlpha = .55; g.drawImage(TX.layer, 0, 0); g.globalAlpha = 1;
  // dry-brush splash on each chop
  if (up < .05 && p > .27 && p < .78) { g.fillStyle = 'rgba(20,20,20,.6)'; for (let i = 0; i < 10; i++) { const a = hash(i + Math.floor(lt / B) * 7) * TAU, r = 60 + hash(i * 3) * 80; g.beginPath(); g.arc(kx - 120 + Math.cos(a) * r, 780 + Math.sin(a) * r * .4, 6 + hash(i) * 8, 0, TAU); g.fill(); } }
  // brush-drawn viewfinder brackets + the vermilion dot (the hero's accent: we are inside the head camera)
  g.save(); g.strokeStyle = 'rgba(15,15,15,.85)'; g.lineWidth = 18; g.lineCap = 'round';
  const br = (x, y, dx, dy) => { g.beginPath(); g.moveTo(x + dx * 120, y); g.lineTo(x, y); g.lineTo(x, y + dy * 120); g.stroke(); };
  br(120, 100, 1, 1); br(1800, 100, -1, 1); br(120, 940, 1, -1); br(1800, 940, -1, -1);
  const on = Math.floor(lt * 2) % 2 === 0; g.fillStyle = '#e03a1e'; if (on) { g.beginPath(); g.arc(210, 190, 30, 0, TAU); g.fill(); }
  g.font = '64px Arch'; g.fillStyle = 'rgba(15,15,15,.9)'; g.fillText('REC', 262, 214);
  g.font = '54px Arch'; g.fillText('POV · kamera kepala', 1190, 214);
  g.restore();
  if (p > .78) { g.save(); g.font = '96px Arch'; g.fillStyle = '#e03a1e'; g.textAlign = 'center'; g.globalAlpha = seg(p, .78, .84); g.fillText('tangan + objek terlihat!', 960, 470); g.restore(); }
  return { focus: [960, 700] };
}

// ════════ G4 · BACA SPEC! · blueprint: capture specification with dimensioned head/chest mounts ════════
export function blue(g, lt, S) {
  const D = S.t1 - S.t0, p = lt / D, lq = step(lt, S);
  g.fillStyle = '#1d4f9c'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; g.beginPath();
  for (let x = 0; x < W; x += 40) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = 0; y < H; y += 40) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke();
  g.globalAlpha = .25; g.drawImage(TX.grain, 0, 0, W, H); g.globalAlpha = 1;
  const G = geom(560, 960, 108, { armL: [.2, -.1], armR: [.2, -.1] });
  drawHero(g, G, { ...RAKA, fill: false, ol: '#ffffff', lw: 4, face: false, cam: 'rgba(255,255,255,.0)', lens: 'rgba(0,0,0,0)', harness: '#ffffff' });
  // highlight the two cameras in the hero accent
  g.save(); g.strokeStyle = '#ff6b4a'; g.lineWidth = 6;
  g.strokeRect(G.headcam[0] - 44, G.headcam[1] - 30, 88, 60); g.strokeRect(G.chestcam[0] - 49, G.chestcam[1] - 38, 98, 76); g.restore();
  // dimension leaders
  g.save(); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 3; g.font = '44px Arch';
  const lead = (from, to, label, u) => { if (u <= 0) return; const x = lerp(from[0], to[0], u), y = lerp(from[1], to[1], u); g.beginPath(); g.moveTo(...from); g.lineTo(x, y); g.lineTo(x + 140 * u, y); g.stroke(); if (u >= 1) g.fillText(label, x + 10, y - 14); };
  lead([G.headcam[0] + 44, G.headcam[1]], [760, 250], 'MOUNT A: KEPALA', seg(p, .18, .3));
  lead([G.chestcam[0] + 49, G.chestcam[1]], [760, 560], 'MOUNT B: DADA', seg(p, .26, .38));
  // vertical dimension
  g.setLineDash([14, 10]); g.beginPath(); g.moveTo(330, G.headcam[1]); g.lineTo(330, 960); g.stroke(); g.setLineDash([]);
  g.save(); g.translate(300, 700); g.rotate(-Math.PI / 2); g.fillText('tinggi mata ± 160 cm', 0, 0); g.restore();
  g.restore();
  // spec sheet
  g.save(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(1250, 150, 600, 760); g.font = '52px Arch'; g.fillStyle = '#fff'; g.fillText('CAPTURE SPEC v1.0', 1276, 230);
  g.beginPath(); g.moveTo(1250, 260); g.lineTo(1850, 260); g.stroke();
  const rows = [['Perspektif', 'orang pertama'], ['Mount', 'kepala / dada'], ['Resolusi', '1080p+'], ['Frame rate', '30 FPS'], ['Durasi klip', '5–20 menit'], ['Consent', 'WAJIB']];
  g.font = '44px Arch';
  rows.forEach(([a, b], i) => { const u = seg(p, .3 + i * .07, .36 + i * .07); if (u <= 0) return; const y = 340 + i * 96; g.globalAlpha = u; g.fillStyle = '#cfe1ff'; g.fillText(a, 1276, y); g.fillStyle = '#fff'; g.fillText(b, 1530, y);
    g.strokeStyle = i === 5 ? '#ff6b4a' : '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(1800, y - 18); g.lineTo(1814, y - 2); g.lineTo(1838, y - 36); g.stroke(); g.globalAlpha = 1; });
  g.restore();
  // red approval stamp
  if (p > .82) { const k = back(seg(p, .82, .88), 2.5); g.save(); g.translate(1550, 860); g.rotate(-.18); g.scale(k, k); g.strokeStyle = '#ff6b4a'; g.lineWidth = 8; g.strokeRect(-190, -54, 380, 108); g.font = '64px Arch'; g.fillStyle = '#ff6b4a'; g.textAlign = 'center'; g.fillText('DIPAHAMI', 0, 22); g.restore(); }
  return { focus: [1100, 500] };
}

// ════════ G5 · REKAM! · pixel: a warehouse; Raka lifts a box while the REC light blinks ════════
const PAL = [[16, 20, 30], [52, 64, 86], [98, 112, 140], [190, 200, 214], [244, 238, 222], [252, 132, 14], [253, 186, 39], [4, 184, 180], [2, 127, 134], [242, 196, 155], [178, 120, 80], [130, 82, 48], [220, 60, 70], [255, 255, 255], [34, 53, 94], [42, 26, 18]];
function quantize(c, w, h) {
  const id = c.getImageData(0, 0, w, h), d = id.data;
  for (let i = 0; i < d.length; i += 4) { let best = 0, bd = 1e9; for (let k = 0; k < PAL.length; k++) { const q = PAL[k], dd = (d[i] - q[0]) ** 2 + (d[i + 1] - q[1]) ** 2 + (d[i + 2] - q[2]) ** 2; if (dd < bd) { bd = dd; best = k; } } const q = PAL[best]; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255; }
  c.putImageData(id, 0, 0);
}
export function pixel(g, lt, S) {
  const D = S.t1 - S.t0, p = lt / D, lq = step(lt, S);
  const lo = TX.low, c = lo.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
  c.fillStyle = '#343f56'; c.fillRect(0, 0, 240, 135);
  c.fillStyle = '#626f8c'; c.fillRect(0, 100, 240, 35);
  // shelves with boxes
  for (const sx of [8, 168]) { c.fillStyle = '#b27850'; c.fillRect(sx, 24, 64, 4); c.fillRect(sx, 56, 64, 4); c.fillRect(sx, 88, 64, 4); c.fillRect(sx, 24, 4, 76); c.fillRect(sx + 60, 24, 4, 76);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { c.fillStyle = (r + k) % 2 ? '#b27850' : '#825230'; c.fillRect(sx + 6 + k * 18, 12 + r * 32, 15, 12); } }
  // forklift-free aisle; Raka walks in, squats, lifts box
  const walk = seg(p, .18, .45), lift = seg(p, .48, .7);
  const x = lerp(70, 118, walk), bob = walk > 0 && walk < 1 ? Math.abs(Math.sin(lq * 12)) * .3 : 0;
  const G = geom(x, 112, 4.6, { bob: bob - lift * .0, legL: walk < 1 ? [Math.sin(lq * 12) * .4, 0] : [.06, 0], legR: walk < 1 ? [-Math.sin(lq * 12) * .4, 0] : [.06, 0], armL: [lerp(.2, 2.4, lift), lerp(0, .8, lift)], armR: [lerp(.2, 2.4, lift), lerp(0, .8, lift)], mouth: lift >= 1 ? 'grin' : 'smile' });
  drawHero(c, G, { ...RAKA, ol: '#10141e', lw: 1, face: true });
  // the box
  const bx = lift > 0 ? G.armR[2][0] - 8 : 130, by = lift > 0 ? lerp(98, G.armR[2][1] - 6, lift) : 98;
  c.fillStyle = '#825230'; c.fillRect(bx - 1, by - 1, 18, 14); c.fillStyle = '#b27850'; c.fillRect(bx, by, 16, 12); c.fillStyle = '#f4eede'; c.fillRect(bx + 6, by, 4, 12);
  quantize(c, 240, 135);
  g.imageSmoothingEnabled = false; g.drawImage(lo, 0, 0, W, H); g.imageSmoothingEnabled = true;
  // pixel HUD
  g.save(); g.font = '700 54px Silk'; g.fillStyle = '#f4eede';
  const on = Math.floor(lt * 2.5) % 2 === 0; if (on) { g.fillStyle = '#dc3c46'; g.fillRect(80, 64, 48, 48); }
  g.fillStyle = '#f4eede'; g.fillText('REC', 148, 108);
  const secs = Math.floor(seg(p, .15, 1) * 12); g.fillText('00:' + String(secs).padStart(2, '0'), 1580, 108);
  g.font = '700 46px Silk'; g.fillText('GUDANG · KAMERA DADA', 80, 1010);
  if (lift >= 1) { g.fillStyle = '#fdba27'; g.font = '700 96px Silk'; g.textAlign = 'center'; g.fillText('+1 KLIP!', 960, 330); }
  g.restore();
  return { focus: [600, 600] };
}

// ════════ G6 · MINTA IZIN! · risograph: a passer-by walks into frame; Raka keeps recording, his consent card falls ════════
export const RISO = { pink: '#ff48b0', blue: '#0078bf', yellow: '#ffe800', paper: '#f7f1e3' };
export function riso(g, lt, S) {
  const D = S.t1 - S.t0, p = lt / D, lq = step(lt, S);
  g.fillStyle = RISO.paper; g.fillRect(0, 0, W, H);
  const plate = (col, dx, dy, f) => { g.save(); g.globalCompositeOperation = 'multiply'; g.translate(dx, dy); g.fillStyle = col; g.strokeStyle = col; f(); g.restore(); };
  // market stalls (yellow plate) and awnings (pink)
  plate(RISO.yellow, 0, 0, () => { g.fillRect(0, 760, W, 320); for (let i = 0; i < 5; i++) g.fillRect(60 + i * 380, 380, 300, 260); });
  plate(RISO.pink, 6, -4, () => { for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(40 + i * 380, 380); for (let k = 0; k <= 6; k++) g.lineTo(40 + i * 380 + k * 57, 380 + (k % 2 ? 60 : 0)); g.lineTo(380 + i * 380, 300); g.lineTo(40 + i * 380, 300); g.fill(); } });
  // the passer-by (blue plate) walks in from the right
  const walk = seg(p, .12, .5), px = lerp(2150, 1250, eo(walk));
  const shock = p > .5;
  const PB = geom(px, 1000, 92, { look: -.6, mouth: shock ? 'o' : 'smile', eyes: shock ? 'wide' : 'open', legL: walk < 1 ? [Math.sin(lq * 10) * .35, 0] : [.06, 0], legR: walk < 1 ? [-Math.sin(lq * 10) * .35, 0] : [.06, 0], armL: shock ? [2.6, .4] : [.2, 0], armR: shock ? [2.6, .4] : [.2, 0] });
  plate(RISO.blue, -3, 3, () => drawHero(g, PB, { skin: RISO.blue, shirt: RISO.blue, pants: RISO.blue, hair: RISO.blue, shoe: RISO.blue, ol: null, noHeadcam: true, noChest: true, eyes: RISO.paper, band: 'transparent' }));
  // Raka (pink plate) recording, facing right
  const R0 = geom(560, 1000, 100, { look: .6, armR: [1.6, -.4], armL: [.3, 0], mouth: shock ? 'sad' : 'smile' });
  plate(RISO.pink, 0, 0, () => drawHero(g, R0, { skin: RISO.pink, shirt: RISO.pink, pants: RISO.pink, hair: RISO.pink, shoe: RISO.pink, cam: RISO.blue, harness: RISO.blue, chestFill: RISO.blue, ol: null, eyes: RISO.paper, lens: RISO.paper, band: RISO.blue }));
  // viewfinder cone from head camera to the passer-by
  plate(RISO.yellow, 0, 0, () => { g.globalAlpha = .7; g.beginPath(); g.moveTo(...R0.headcam); g.lineTo(px - 120, 260); g.lineTo(px - 120, 760); g.closePath(); g.fill(); });
  // the consent card falls out of Raka's pocket and flutters to the ground (it returns in the boss stage)
  const fall = seg(p, .3, .62), cx = lerp(R0.hip[0] + 60, 760, fall), cy = lerp(R0.hip[1], 1010, ei(fall)), rot = fall * 5 + Math.sin(fall * 12) * .4;
  g.save(); g.translate(cx, cy); g.rotate(rot); plate(RISO.blue, 0, 0, () => { g.fillRect(-60, -40, 120, 80); }); g.fillStyle = RISO.paper; g.font = '900 30px Inter'; g.textAlign = 'center'; g.fillText('IZIN', 0, 10); g.restore();
  // shock: the face is caught without consent
  if (shock) { const k = back(seg(p, .5, .58), 2.4); g.save(); g.translate(PB.head[0], PB.head[1]); g.scale(k, k); g.strokeStyle = '#e8001c'; g.lineWidth = 10; g.setLineDash([24, 14]); g.strokeRect(-140, -140, 280, 280); g.restore();
    g.save(); g.font = '900 72px Inter'; g.fillStyle = '#e8001c'; g.textAlign = 'center'; g.globalAlpha = seg(p, .56, .6); g.fillText('WAJAH TANPA IZIN!', PB.head[0] - 160, PB.head[1] - 190); g.restore(); }
  // halftone screen + grain over the plates
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .12; g.fillStyle = g.createPattern(TX.dot, 'repeat'); g.fillRect(0, 0, W, H); g.restore();
  g.save(); g.globalAlpha = .5; g.drawImage(TX.grain, 0, 0, W, H); g.restore();
  return { focus: [PB.head[0], PB.head[1]], card: [cx, cy] };
}
