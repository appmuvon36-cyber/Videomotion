// Home look: flat toon, 7 px ink outline, one hard shadow. Stage, host, HUD.
import { clamp, lerp, seg, eo, ei, back, TAU } from '/core/lib.js';

export const P = {
  ink: '#0c1416', bg: '#053b3f', bg2: '#0a5257', teal: '#04B8B4', tealD: '#027F86', teal6: '#039998',
  orange: '#FC840E', orangeD: '#c25e00', gold: '#FDBA27', goldD: '#d18a00', cream: '#fff6e3', white: '#ffffff',
  green: '#2EE59D', greenD: '#14a56c', red: '#FF4D5E', redD: '#c42234', gray: '#7f9496', grayD: '#566a6c',
  skin: '#f2c49b', skinD: '#d39b70', navy: '#22355e',
};

export function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
export function circle(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); }

// fill a path: shade colour, then the fill colour shifted up-left inside the clip, then the outline
export function toon(g, path, fill, shade, o = {}) {
  const lw = o.lw ?? 7, sh = o.sh ?? 9;
  g.save(); path(); g.fillStyle = shade || fill; g.fill();
  if (shade) { g.clip(); g.translate(-sh, -sh); path(); g.fillStyle = fill; g.fill(); }
  g.restore();
  if (lw) { g.save(); path(); g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = o.stroke || P.ink; g.stroke(); g.restore(); }
}

export function outlined(g, txt, x, y, o = {}) {
  g.save(); g.font = o.font || '80px Titan'; g.textAlign = o.align || 'center'; g.textBaseline = o.base || 'alphabetic'; g.lineJoin = 'round';
  if (o.shadow) { g.lineWidth = o.lw || 16; g.strokeStyle = o.shadow; g.fillStyle = o.shadow; const [dx, dy] = o.sd || [6, 9]; g.strokeText(txt, x + dx, y + dy); g.fillText(txt, x + dx, y + dy); }
  g.lineWidth = o.lw || 16; g.strokeStyle = o.stroke || P.ink; g.strokeText(txt, x, y);
  g.fillStyle = o.fill || P.white; g.fillText(txt, x, y); g.restore();
}

// ───────── stage geometry ─────────
export const SCR = { x: 960 - 403, y: 205, w: 806, h: 453 };          // the game screen inside the camera monitor (42% width)

export function sunburst(g, t, dark = 0) {
  g.fillStyle = P.bg; g.fillRect(0, 0, 1920, 1080);
  g.save(); g.translate(960, 430); g.rotate(t * .12);
  g.fillStyle = P.bg2;
  for (let i = 0; i < 18; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1500, i / 18 * TAU, (i + .5) / 18 * TAU); g.closePath(); g.fill(); }
  g.restore();
  // floor
  g.fillStyle = '#04292c'; g.fillRect(0, 820, 1920, 260);
  g.fillStyle = '#063438'; for (let i = 0; i < 12; i++) g.fillRect(i * 170 - 40, 820, 80, 260);
  g.fillStyle = P.ink; g.fillRect(0, 816, 1920, 7);
  if (dark) { g.fillStyle = `rgba(0,0,0,${.78 * dark})`; g.fillRect(0, 0, 1920, 1080); }
}

// the camera-shaped arcade monitor; draws around SCR. rec = REC light on/off
export function monitor(g, t, o = {}) {
  const { x, y, w, h } = SCR, p = 34;
  // marquee
  toon(g, () => rr(g, x + 110, y - 150, w - 220, 100, 28), P.orange, P.orangeD);
  for (let i = 0; i < 18; i++) {
    const bx = x + 140 + i * ((w - 280) / 17), on = (Math.floor(t * 6) + i) % 3 === 0;
    circle(g, bx, y - 142, 7); g.fillStyle = on ? P.gold : '#7a3d00'; g.fill();
    circle(g, bx, y - 58, 7); g.fillStyle = !on ? P.gold : '#7a3d00'; g.fill();
  }
  outlined(g, 'EGVOX ARCADE', 960, y - 78, { font: '58px Titan', lw: 12, fill: P.white, shadow: P.orangeD, sd: [3, 5] });
  // body
  toon(g, () => rr(g, x - p, y - p, w + p * 2 + 150, h + p * 2, 40), '#e9eef0', '#aebcbf');
  // lens housing on the right
  toon(g, () => circle(g, x + w + 92, y + 120, 74), '#2b3a3d', '#1a2527');
  toon(g, () => circle(g, x + w + 92, y + 120, 50), '#0b2a40', '#061a28', { lw: 6 });
  circle(g, x + w + 76, y + 102, 14); g.fillStyle = 'rgba(160,230,255,.75)'; g.fill();
  // grip ridges + mode button
  for (let i = 0; i < 5; i++) { rr(g, x + w + 60, y + 240 + i * 34, 64, 16, 8); g.fillStyle = '#c3cfd2'; g.fill(); g.lineWidth = 4; g.strokeStyle = P.ink; g.stroke(); }
  // REC light
  const recOn = o.rec ?? (Math.floor(t * 2) % 2 === 0);
  toon(g, () => circle(g, x + 4, y - 4, 20), recOn ? P.red : '#6b2830', recOn ? P.redD : '#4a1a20', { lw: 6, sh: 4 });
  // screen bezel
  g.save(); rr(g, x - 8, y - 8, w + 16, h + 16, 18); g.fillStyle = P.ink; g.fill(); g.restore();
  // brand plate
  g.save(); g.font = '30px "Lilita One"'; g.fillStyle = P.tealD; g.textAlign = 'left'; g.fillText('EgvoX', x + 30, y + h + 28); g.restore();
}

// ───────── host: "Lensa", a box camera with one lens eye ─────────
export function host(g, x, y, t, o = {}) {
  const bpm = o.bpm || 104, b = 60 / bpm, ph = (t % b) / b;
  const tick = o.still ? 0 : (ph < .18 ? Math.sin(ph / .18 * Math.PI) : 0);
  const bounce = o.cheer ? Math.abs(Math.sin(t * 9)) * 26 : 0;
  g.save(); g.translate(x, y - tick * 12 - bounce); g.rotate((o.still ? 0 : tick * .05) + (o.tilt || 0));
  // legs
  g.lineCap = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 50, 60); g.lineTo(s * 58, 150 + bounce); g.lineWidth = 22; g.strokeStyle = P.ink; g.stroke(); g.lineWidth = 12; g.strokeStyle = P.gold; g.stroke();
    toon(g, () => rr(g, s * 58 - 30, 140 + bounce, 60, 26, 12), P.ink, null, { lw: 0 }); }
  // arms
  const arm = o.point ? -1.9 : o.cheer ? -2.4 : -.6 - tick * .5;
  for (const s of [-1, 1]) {
    const a = s === 1 ? arm : (o.cheer ? -2.4 : -.5 + tick * .3);
    const ex = s * (110 + Math.sin(-a) * 0) , sx = s * 95;
    const hx = sx + s * Math.sin(-a) * 90 * -1 * -1, hy = -10 + Math.cos(a) * 90;
    g.beginPath(); g.moveTo(sx, -10); g.lineTo(sx + s * 70 * Math.sin(Math.abs(a)), -10 + 90 * Math.cos(a)); g.lineWidth = 22; g.strokeStyle = P.ink; g.stroke(); g.lineWidth = 12; g.strokeStyle = P.gold; g.stroke();
    toon(g, () => circle(g, sx + s * 70 * Math.sin(Math.abs(a)), -10 + 90 * Math.cos(a), 20), P.white, '#c9d2d4', { lw: 6, sh: 4 });
  }
  // body
  toon(g, () => rr(g, -110, -110, 220, 180, 34), P.gold, P.goldD);
  toon(g, () => rr(g, -80, -150, 70, 46, 12), P.orange, P.orangeD, { lw: 6, sh: 5 });        // shutter button
  // lens eye
  toon(g, () => circle(g, 0, -20, 66), '#2b3a3d', '#1a2527', { lw: 7, sh: 6 });
  const look = o.look || 0, blink = (t % 3.7) < .12;
  if (blink) { g.beginPath(); g.moveTo(-34, -20); g.lineTo(34, -20); g.lineWidth = 8; g.strokeStyle = '#9fe8ff'; g.stroke(); }
  else {
    toon(g, () => circle(g, look * 14, -20, 42), '#0b4a6e', '#073550', { lw: 5, sh: 4 });
    circle(g, look * 14 - 14, -36, 13); g.fillStyle = '#c8f3ff'; g.fill();
    circle(g, look * 14 + 14, -6, 6); g.fillStyle = 'rgba(200,243,255,.6)'; g.fill();
  }
  // mouth
  g.beginPath(); if (o.worry) g.arc(0, 70, 22, 1.15 * Math.PI, 1.85 * Math.PI); else g.arc(0, 40, 26, .15 * Math.PI, .85 * Math.PI);
  g.lineWidth = 8; g.strokeStyle = P.ink; g.lineCap = 'round'; g.stroke();
  // REC dot on body
  circle(g, 80, -80, 10); g.fillStyle = P.red; g.fill();
  g.restore();
}

// ───────── lives: battery ─────────
export function battery(g, x, y, lives, t, crackU = -1) {
  toon(g, () => rr(g, x, y, 250, 120, 22), '#e9eef0', '#aebcbf');
  toon(g, () => rr(g, x + 250, y + 36, 26, 48, 8), '#e9eef0', '#aebcbf', { lw: 6, sh: 3 });
  for (let i = 0; i < 3; i++) {
    const alive = i < lives, last = lives === 1 && i === 0, bl = last ? (Math.floor(t * 4) % 2 ? .35 : 1) : 1;
    let bx = x + 20 + i * 76, by = y + 20, rot = 0, al = 1;
    if (i === lives && crackU >= 0 && crackU < 1) { by += crackU < .2 ? -20 * Math.sin(crackU / .2 * Math.PI) : Math.pow((crackU - .2) / .8, 2) * 600; bx += crackU * 80; rot = crackU * 2; al = 1 - seg(crackU, .6, 1); }
    else if (!alive) { g.save(); rr(g, bx, by, 64, 80, 10); g.fillStyle = '#3a4a4c'; g.fill(); g.restore(); continue; }
    g.save(); g.globalAlpha = al * bl; g.translate(bx + 32, by + 40); g.rotate(rot);
    toon(g, () => rr(g, -32, -40, 64, 80, 10), last ? P.red : P.green, last ? P.redD : P.greenD, { lw: 5, sh: 5 });
    g.restore();
  }
  g.save(); g.font = '30px "Lilita One"'; g.fillStyle = P.cream; g.textAlign = 'center'; g.fillText('BATERAI', x + 125, y + 160); g.restore();
}

export function badge(g, x, y, label) {
  toon(g, () => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 78 : 96; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); }, P.gold, P.goldD);
  outlined(g, 'LEVEL', x, y - 14, { font: '28px "Lilita One"', lw: 8 });
  outlined(g, label, x, y + 34, { font: (label.length > 3 ? '40px' : '52px') + ' Titan', lw: 10 });
}

export function recButton(g, x, y, press = 0) {
  toon(g, () => rr(g, x - 120, y, 240, 110, 18), P.tealD, '#014f54');
  toon(g, () => { g.beginPath(); g.ellipse(x, y - 4 + press * 18, 86, 30, 0, 0, TAU); }, P.red, P.redD, { sh: 5 });
  g.save(); g.font = '34px Titan'; g.fillStyle = P.white; g.textAlign = 'center'; g.fillText('REC', x, y + 76); g.restore();
}

// ───────── host card (subtitle card) ─────────
export function wrap(g, txt, maxW) {
  const words = txt.split(' '), lines = []; let cur = '';
  for (const w of words) { const test = cur ? cur + ' ' + w : w; if (g.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test; }
  lines.push(cur); return lines;
}
export function cardBox(g, txt, cx, cy, maxW = 1240, font = 48) {
  g.save(); g.font = `${font}px "Lilita One"`; const lines = wrap(g, txt, maxW - 170);
  const w = Math.min(maxW, Math.max(...lines.map(l => g.measureText(l).width)) + 190), h = lines.length * font * 1.18 + 56;
  g.restore(); return { x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2, lines, w, h };
}
export function card(g, txt, cx, cy, u, o = {}) {          // u: 0..1 entry, >1 held, out handled by caller alpha
  if (u <= 0) return;
  const font = o.font || 48, B = cardBox(g, txt, cx, cy, o.maxW, font);
  const k = u < 1 ? back(u, 2.2) : 1;
  g.save(); g.translate(cx, cy); g.scale(lerp(.6, 1, k), lerp(.6, 1, k)); g.globalAlpha = clamp(u * 3) * (o.alpha ?? 1);
  toon(g, () => rr(g, -B.w / 2, -B.h / 2, B.w, B.h, 30), P.cream, '#e8c98f');
  // tiny camera icon (the host speaking)
  toon(g, () => rr(g, -B.w / 2 + 34, -26, 70, 52, 12), P.gold, P.goldD, { lw: 5, sh: 4 });
  toon(g, () => circle(g, -B.w / 2 + 69, 0, 15), '#2b3a3d', null, { lw: 4 });
  g.font = `${font}px "Lilita One"`; g.textAlign = 'left'; g.textBaseline = 'middle';
  B.lines.forEach((l, i) => {
    const ly = (i - (B.lines.length - 1) / 2) * font * 1.18, x0 = -B.w / 2 + 130;
    // highlight ALL-CAPS words in orange-dark
    let x = x0; for (const w of l.split(' ')) { const caps = w.replace(/[^A-Za-z]/g, '').length > 2 && w === w.toUpperCase(); g.fillStyle = caps ? '#c24d00' : P.ink; g.fillText(w, x, ly); x += g.measureText(w + ' ').width; }
  });
  g.restore();
  return B;
}

// ───────── command word ─────────
export function command(g, txt, lt, hold, o = {}) {
  if (lt < 0) return;
  const inT = .12, shrink = .2, big = o.size || (txt.length > 11 ? 150 : txt.length > 8 ? 180 : 220);
  let s, x = 960, y = 540, tag = false;
  if (lt < inT) s = lerp(1.9, .92, eo(lt / inT));
  else if (lt < inT + .08) s = lerp(.92, 1, (lt - inT) / .08);
  else if (lt < hold) s = 1 + (lt - inT) * .03;
  else if (lt < hold + shrink) { const u = eo((lt - hold) / shrink); s = lerp(1.02, .3, u); x = lerp(960, 70 + txt.length * big * .3 * .32, u); y = lerp(540, 92, u); }
  else { s = .3; x = 70 + txt.length * big * .3 * .32; y = 92; tag = true; }
  if (o.fly && lt >= hold) { const u = (lt - hold) / .18; if (u >= 1) return; s = lerp(1.02, 1.7, u); g.save(); g.globalAlpha = 1 - u; } else g.save();
  g.translate(x, y); g.rotate(-.07); g.transform(1, 0, -.1, 1, 0, 0); g.scale(s, s);
  if (!tag) {
    g.save(); g.fillStyle = o.burst || P.gold; g.strokeStyle = P.ink; g.lineWidth = 10; g.beginPath();
    const w = big * txt.length * .37 + 140, h = big * .9;
    for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU, r = i % 2 ? .8 : 1.04; g.lineTo(Math.cos(a) * w * .5 * r, Math.sin(a) * h * r - big * .32); }
    g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  outlined(g, txt, 0, 0, { font: `${big}px Titan`, lw: 22, fill: P.white, shadow: tag ? P.ink : P.orange, sd: [8, 13] });
  g.restore();
}

export function stamp(g, ok, x, y, lt, s = 1) {
  if (lt < 0) return;
  const k = lt < .1 ? lerp(2.3, .95, eo(lt / .1)) : lt < .18 ? lerp(.95, 1, (lt - .1) / .08) : 1;
  g.save(); g.translate(x, y); g.scale(s * k, s * k); g.rotate(ok ? -.12 : .1);
  toon(g, () => circle(g, 0, 0, 120), ok ? P.green : P.red, ok ? P.greenD : P.redD, { lw: 12, sh: 12 });
  if (ok) outlined(g, 'OK!', 0, 36, { font: '100px Titan', lw: 16 });
  else { g.lineCap = 'round'; for (const [w, c] of [[36, P.ink], [22, P.white]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(-52, -52); g.lineTo(52, 52); g.moveTo(52, -52); g.lineTo(-52, 52); g.stroke(); } }
  g.restore();
}

// ───────── timer: a film strip with one sprocket marker per beat; the REC head hits each on the beat ─────────
export function timer(g, lt, beats, B, frozen = false) {
  const x0 = 260, x1 = 1660, y = 1028, w = x1 - x0, dur = beats * B;
  const u = clamp(lt / dur);
  g.save();
  rr(g, x0 - 20, y - 26, w + 40, 52, 14); g.fillStyle = P.ink; g.fill();
  for (let i = 0; i < 46; i++) { rr(g, x0 + i * (w / 46) + 6, y - 20, 14, 8, 2); g.fillStyle = '#41575a'; g.fill(); rr(g, x0 + i * (w / 46) + 6, y + 12, 14, 8, 2); g.fill(); }
  rr(g, x0, y - 8, w * (1 - u), 16, 8); g.fillStyle = P.gold; g.fill();
  for (let i = 1; i < beats; i++) { const bx = x0 + w * (1 - i / beats); circle(g, bx, y, i <= lt / B ? 0 : 9); g.fillStyle = P.orange; g.fill(); }
  const hx = x0 + w * (1 - u);
  circle(g, hx, y, 22); g.fillStyle = P.red; g.fill(); g.lineWidth = 5; g.strokeStyle = P.white; g.stroke();
  if (!frozen) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + lt * 20; g.beginPath(); g.moveTo(hx + Math.cos(a) * 26, y + Math.sin(a) * 26); g.lineTo(hx + Math.cos(a) * 40, y + Math.sin(a) * 40); g.lineWidth = 4; g.strokeStyle = P.gold; g.stroke(); } }
  g.restore();
}
