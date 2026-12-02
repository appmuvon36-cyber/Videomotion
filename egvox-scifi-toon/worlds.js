// worlds.js — one palette per world (3–5 flat colours, hard bands), props, the portal "EgvoX Gate", screens.
import { clamp, lerp, seg, eo, back, hash, TAU } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, quad, dot, text, bands, tx, zoom } from './toon.js';
import { towel, camBox } from './cast.js';

export const WORLD = {
  home:    { bg: ['#9cbf96', '#a8c3a0'], floor: '#e8d7b0', a: '#f28c78', b: '#f3e6c8', tag: 'HOME // 3:07 A.M.', tagCol: '#f3e6c8' },
  factory: { bg: ['#1f1236', '#2b1b4d', '#3a2563'], floor: '#24163f', a: '#f2b33d', b: '#c98a1e', tag: 'WORLD 01 // ROBOT FACTORY', tagCol: '#f2b33d' },
  swamp:   { bg: ['#16234a', '#1f2f5c', '#2a3d70'], floor: '#ff7f6b', a: '#ff7f6b', b: '#ffb3a3', tag: 'WORLD 02 // RAW FOOTAGE SWAMP', tagCol: '#ffb3a3' },
  qa:      { bg: ['#23292d', '#2c3338', '#363f45'], floor: '#8fe3c2', a: '#8fe3c2', b: '#d6fff0', tag: 'WORLD 03 // QA DIMENSION', tagCol: '#8fe3c2' },
  market:  { bg: ['#d9f3f1', '#c4ecea', '#aee3e0'], floor: '#f7f4ec', a: '#039998', b: '#FC840E', tag: 'WORLD 04 // EGVOX MARKETPLACE', tagCol: '#027F86' },
  beige:   { bg: ['#d8c8a8', '#d2c09d'], floor: '#b89b74', a: '#8a6a4a', b: '#efe3c8', tag: 'WORLD 05 // SUSPICIOUSLY NORMAL', tagCol: '#8a6a4a' },
  end:     { bg: ['#027F86', '#039998'], floor: '#026e74', a: '#FC840E', b: '#FDBA27', tag: '', tagCol: '#fff' },
};
export const GATE = { rim: '#7a3fd1', glow: '#b06cff', core: '#efe0ff' };   // the only glowing thing in the film

// ———— backgrounds (set space 1920×1080; drawn wider for camera moves) ————
export function home(t) {
  const W0 = WORLD.home;
  bands(W0.bg, -600, 760);
  // window: night sky bands + moon
  shape(rr(1220, 150, 420, 300, 18), { fill: '#24305e', shade: () => { fillOnly(rect(1200, 330, 460, 140), '#2f3c72', { boil: 0 }); fillOnly(ell(1540, 230, 36, 36, 24), '#fff3c4', { boil: .3 }); } });
  stroke([[1430, 150], [1430, 450]], 6); stroke([[1220, 300], [1640, 300]], 6);
  // clock 3:07
  shape(ell(980, 220, 62, 62, 30), { fill: '#f3e6c8' }); stroke([[980, 220], [980, 176]], 6); stroke([[980, 220], [1012, 228]], 6);
  // fridge (salmon)
  shape(rr(140, 210, 300, 560, 30), { fill: W0.a, shade: () => fillOnly(rect(360, 200, 100, 600), '#d8705e', { boil: .3 }) });
  stroke([[140, 430], [440, 430]], 6); stroke([[400, 300], [400, 380]], 9); stroke([[400, 480], [400, 600]], 9);
  // counter
  shape(rect(-400, 600, 2700, 60), { fill: '#f3e6c8' }); shape(rect(-400, 660, 2700, 140), { fill: '#d9c39a', shade: () => { for (let i = 0; i < 9; i++) fillOnly(rect(-300 + i * 300, 680, 8, 120), '#c4ab7e', { boil: 0 }); } });
  // floor
  fillOnly(rect(-600, 800, 3200, 600), W0.floor, { boil: 0 }); stroke([[-600, 800], [2600, 800]], 5);
  for (let i = 0; i < 10; i++) stroke([[-500 + i * 340, 800], [-700 + i * 380, 1400]], 4, { line: '#cdb98e' });
}
export function factory(t) {
  const W0 = WORLD.factory; bands(W0.bg, -600, 760);
  // big gears
  for (const [x, y, r, sp] of [[260, 220, 120, 1], [1700, 180, 150, -1]]) { push(); translate(x, y); rotate(t * .6 * sp); shape(Array.from({ length: 32 }, (_, i) => { const a = i / 32 * TAU, rr2 = i % 4 < 2 ? r : r * .82; return [Math.cos(a) * rr2, Math.sin(a) * rr2]; }), { fill: W0.b, lw: 5 }); shape(ell(0, 0, r * .3, r * .3, 18), { fill: '#2b1b4d', lw: 5 }); pop(); }
  // conveyor
  shape(rect(-400, 640, 2800, 50), { fill: '#413061' }); for (let i = 0; i < 30; i++) dot(-380 + ((i * 100 + t * 120) % 2800), 665, 10, W0.a);
  fillOnly(rect(-600, 690, 3200, 700), W0.floor, { boil: 0 }); stroke([[-600, 690], [2600, 690]], 5);
  // sign
  shape(rr(700, 40, 520, 90, 14), { fill: W0.a }); text('ASSEMBLY LINE 7', 960, 86, { font: '600 46px Fredoka', fill: INK });
}
// rows of failing robots (gold/purple Bolt-cousins) with towels on heads
export function robotRow(t, y, s, n, x0, dx, seed = 0) {
  for (let i = 0; i < n; i++) {
    const x = x0 + i * dx, h = hash(i + seed), bob = Math.abs(Math.sin(t * 6 + i)) * 6;
    push(); translate(x, y - bob); scale(s);
    shape(rr(-60, -150, 120, 130, 24), { fill: h > .5 ? '#f2b33d' : '#c98a1e' });
    shape(rr(-70, -250, 140, 100, 22), { fill: '#3a2563', shade: () => fillOnly(rect(-80, -210, 160, 12), '#4a3478', { boil: 0 }) });
    towel([[-80, -270], [0, -290], [80, -262], [70, -200], [-70, -196]], ['#e95f76', '#7fb3e8', '#ffd23a'][i % 3]);
    stroke([[-60, -110], [-100, -60 - Math.sin(t * 8 + i) * 30]], 10); stroke([[60, -110], [100, -60 + Math.sin(t * 8 + i) * 30]], 10);
    pop();
  }
}
export function swamp(t) {
  const W0 = WORLD.swamp; bands(W0.bg, -600, 700);
  // mountain of video tiles
  for (let r = 0; r < 7; r++) for (let c = 0; c < 9 - r; c++) {
    const x = 520 + r * 55 + c * 110 + (hash(r * 9 + c) - .5) * 20, y = 640 - r * 72 + (hash(c * 3 + r) - .5) * 14;
    push(); translate(x, y); rotate((hash(r + c * 7) - .5) * .4);
    shape(rr(-50, -32, 100, 64, 8), { fill: ['#ffb3a3', '#fff1e8', '#ffd0c4'][(r + c) % 3], shade: () => fillOnly(rect(-50, 20, 100, 14), '#e8a090', { boil: .2 }) });
    shape([[-10, -14], [16, 0], [-10, 14]], { fill: W0.a, lw: 4 });
    pop();
  }
  fillOnly(rect(-600, 680, 3200, 700), W0.floor, { boil: 0 }); stroke([[-600, 680], [2600, 680]], 5);
  for (let i = 0; i < 6; i++) { const ph = (t * .6 + hash(i)) % 1; shape(ell(200 + i * 300, 760 - ph * 60, 10 + ph * 10, 10 + ph * 10, 14), { fill: '#ffb3a3', lw: 4, alpha: 1 - ph }); }
}
export function qa(t) {
  const W0 = WORLD.qa; bands(W0.bg, -600, 720);
  // fluorescent lamps
  for (const x of [400, 960, 1520]) { shape(rr(x - 140, 40, 280, 30, 10), { fill: '#d6fff0' }); }
  // inspection desks
  shape(rect(-400, 620, 2800, 60), { fill: W0.a }); fillOnly(rect(-600, 680, 3200, 700), '#1d2226', { boil: 0 }); stroke([[-600, 680], [2600, 680]], 5);
  // big red light (off/on)
}
export function market(t) {
  const W0 = WORLD.market; bands(W0.bg, -600, 700);
  // skyline of storefront kiosks
  const cols = ['#039998', '#FC840E', '#027F86', '#FDBA27'];
  for (let i = 0; i < 7; i++) { const x = -200 + i * 360, h = 220 + (i % 3) * 60; shape(rr(x, 640 - h, 300, h, 16), { fill: '#ffffff', shade: () => fillOnly(rect(x, 640 - h, 300, 40), cols[i % 4], { boil: 0 }) }); for (let k = 0; k < 6; k++) fillOnly(rect(x + 6 + k * 50, 640 - h + 40, 44, 20), k % 2 ? '#fff' : cols[i % 4], { boil: 0 }); }
  fillOnly(rect(-600, 640, 3200, 700), W0.floor, { boil: 0 }); stroke([[-600, 640], [2600, 640]], 5);
  for (let i = 0; i < 12; i++) stroke([[-500 + i * 300, 640], [-900 + i * 360, 1400]], 4, { line: '#e3ddcf' });
}
export function beige(t) {
  const W0 = WORLD.beige; bands(W0.bg, -600, 760);
  shape(rr(1200, 170, 360, 260, 14), { fill: '#efe3c8', shade: () => fillOnly(rect(1200, 330, 360, 110), '#e2d3b2', { boil: 0 }) });   // a window with... beige
  shape(rr(300, 250, 260, 180, 10), { fill: '#efe3c8' }); text('HOME SWEET HOME', 430, 340, { font: '600 26px Fredoka', fill: W0.a });
  shape(rr(-200, 560, 760, 240, 30), { fill: '#a58360', shade: () => fillOnly(rect(-200, 700, 760, 100), '#8a6a4a', { boil: 0 }) });   // a beige sofa
  fillOnly(rect(-600, 800, 3200, 600), W0.floor, { boil: 0 }); stroke([[-600, 800], [2600, 800]], 5);
}
export function endBg(t) {
  bands(WORLD.end.bg, -600, 1700);
  push(); translate(960, 540); rotate(t * .05);
  for (let i = 0; i < 12; i++) fillOnly([[0, 0], [Math.cos(i / 12 * TAU) * 2000, Math.sin(i / 12 * TAU) * 2000], [Math.cos((i + .5) / 12 * TAU) * 2000, Math.sin((i + .5) / 12 * TAU) * 2000]], i % 2 ? '#03898a' : '#0aa3a2', { boil: 0 });
  pop();
}
export const BG = { home, factory, swamp, qa, market, beige, end: endBg };

// ———— the portal "EgvoX Gate" ————
export function gate(x, y, r, t, open = 1) {
  if (open <= 0) return;
  const k = open < 1 ? back(open, 1.3) : 1;
  push(); translate(x, y); scale(k);
  // flat translucent washes (not gradients)
  fillOnly(ell(0, 0, r * 1.5, r * 1.5, 40), GATE.glow, { alpha: .14, boil: .5 });
  fillOnly(ell(0, 0, r * 1.22, r * 1.22, 40), GATE.glow, { alpha: .2, boil: .5 });
  // lumpy rim
  const rim = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU, rr2 = r * (1 + .07 * Math.sin(a * 5 + t * 3) + .04 * Math.sin(a * 9 - t * 5)); return [Math.cos(a) * rr2, Math.sin(a) * rr2]; });
  shape(rim, { fill: GATE.rim, lw: 8, shade: () => {
    fillOnly(ell(0, 0, r * .86, r * .86, 40), GATE.glow, { boil: .6 });
    for (let arm = 0; arm < 4; arm++) { const pts = []; for (let i = 0; i <= 18; i++) { const u = i / 18, a = arm / 4 * TAU + t * 2.6 + u * 3.2; pts.push([Math.cos(a) * r * .86 * (1 - u), Math.sin(a) * r * .86 * (1 - u)]); } stroke(pts, 14, { line: '#d6b2ff', boil: .5 }); }
    fillOnly(ell(0, 0, r * .3, r * .3, 24), GATE.core, { boil: .5 });
  } });
  // orbiting sparks + drips
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 1.7; dot(Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18, 6, '#efe0ff'); }
  for (let i = 0; i < 3; i++) { const ph = (t * .8 + i / 3) % 1; shape(spline([[-14 + i * 30, r * .92], [-6 + i * 30, r * .92 + ph * 60], [i * 30 - 20, r * .92 + ph * 60]]), { fill: GATE.glow, lw: 4, alpha: 1 - ph }); }
  pop();
}

// ———— screens: a boiled frame holding an image (mockup / logo) ————
export function screen(img, x, y, w, h, o = {}) {
  shape(rr(x - 18, y - 18, w + 36, h + 36, 20), { fill: o.frame || '#2b2b38', lw: 7 });
  if (img) {
    const [a, b] = tx(x, y), z = zoom();
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(a, b, w * z, h * z); g.clip();
    g.fillStyle = o.bg || '#ffffff'; g.fillRect(a, b, w * z, h * z);
    const ar = img.width / img.height, sw = w * z, shh = h * z;
    if (o.contain) { const sc = Math.min(sw / img.width, shh / img.height) * .92; g.drawImage(img, a + (sw - img.width * sc) / 2, b + (shh - img.height * sc) / 2, img.width * sc, img.height * sc); }
    else { const sc = Math.max(sw / img.width, shh / img.height), dw = img.width * sc, dh = img.height * sc; g.drawImage(img, a + (sw - dw) / 2, b + (shh - dh) * (o.top ? 0 : .5) - (o.scroll || 0) * (dh - shh), dw, dh); }
    g.restore();
  }
  stroke(rr(x - 2, y - 2, w + 4, h + 4, 6), 6);
}

// terminal tag typed in (top-left), per-world colour
export function worldTag(str, lt, col) {
  if (!str) return;
  const n = Math.floor(clamp(lt / .9) * str.length);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = '34px VT'; g.textBaseline = 'top'; g.textAlign = 'left';
  const s = str.slice(0, n) + (Math.floor(lt * 3) % 2 ? '_' : ' ');
  const w = g.measureText(str + '_').width;
  g.fillStyle = 'rgba(16,10,22,.78)'; g.beginPath(); g.roundRect(44, 40, w + 40, 58, 10); g.fill();
  g.fillStyle = col; g.fillText(s, 64, 52); g.restore();
}
