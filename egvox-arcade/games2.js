// Microgames, rounds 2–4: amber terminal, Swiss type, woodcut, pop art, 1-bit, and the boss.
import { clamp, lerp, seg, eo, ei, eio, back, hash, TAU } from '/core/lib.js';
import { geom, drawHero, RAKA } from './hero.js';
import { R } from './timeline.js';
import { W, H, TX, mk, RISO } from './games1.js';

const step = (lt, S) => Math.floor(lt * R[S.r].fps) / R[S.r].fps;

// ════════ G7 · UNGGAH PRIVAT! · amber phosphor terminal: private upload, checksum, PUBLIK locked ════════
const RAKA_ASCII = [
  '      _/\\_     ',
  '    .-[@]-.    ',
  '   (  o o  )   ',
  '    \\  v  /    ',
  '   __|   |__   ',
  '  /  \\ X /  \\  ',
  ' |   [#]    |  ',
  ' |  /   \\   |  ',
  '    |   |      ',
  '   _|   |_     ',
];
export function term(g, lt, S) {
  const D = S.t1 - S.t0, p = lt / D;
  g.fillStyle = '#120a02'; g.fillRect(0, 0, W, H);
  const amber = '#ffb43a', dim = '#7a4a10';
  g.save(); g.font = '58px VT'; g.fillStyle = amber; g.shadowColor = 'rgba(255,170,40,.75)'; g.shadowBlur = 14;
  // hand-authored glyph Raka; the head camera is an inverse glyph
  RAKA_ASCII.forEach((l, i) => { g.fillText(l, 120, 200 + i * 54); });
  g.fillStyle = amber; g.fillRect(120 + 6 * 29, 200 + 54 - 44, 3 * 29, 52); g.fillStyle = '#120a02'; g.fillText('[@]', 120 + 6 * 29, 254);
  g.fillStyle = amber;
  const lines = [
    [.14, '$ egvox upload --private klip_gudang.mp4'],
    [.24, '> tujuan:  [ PRIVAT ]   [ PUBLIK ]'],
    [.46, '> enkripsi ............ OK'],
    [.56, '> SHA-256  9f2c:41ab:..:e41a  OK'],
    [.66, '> status   KARANTINA -> REVIEW'],
  ];
  const x0 = 620;
  lines.forEach(([a, txt], i) => {
    if (p < a) return; const n = Math.floor(seg(p, a, a + .08) * txt.length);
    g.fillText(txt.slice(0, n) + (n < txt.length && Math.floor(lt * 8) % 2 ? '█' : ''), x0, 230 + i * 92);
  });
  // PRIVAT gets selected (inverse), PUBLIK is crossed out & locked
  if (p > .33) { const y = 230 + 92; const px = x0 + 11 * 29.2; g.fillRect(px, y - 46, 12 * 29.2, 58); g.fillStyle = '#120a02'; g.fillText('[ PRIVAT ]', px, y); g.fillStyle = amber;
    const qx = x0 + 24 * 29.2; g.lineWidth = 6; g.strokeStyle = amber; g.beginPath(); g.moveTo(qx, y - 18); g.lineTo(qx + 10 * 29.2, y - 18); g.stroke(); g.fillText('X', qx + 10.5 * 29.2, y); }
  // progress bar
  if (p > .36) { const u = seg(p, .36, .5), n = Math.floor(u * 30); g.fillText('[' + '#'.repeat(n) + '.'.repeat(30 - n) + '] ' + Math.floor(u * 100) + '%', x0, 230 + 92 * 1.5 + 6); }
  // vault lock
  if (p > .72) { const k = seg(p, .72, .8); g.fillText(k < 1 ? '  .--.  ' : '  .--.  ', 1500, 820); g.fillText(k < 1 ? ' /    \\ ' : ' |    | ', 1500, 872); g.fillText(' [####] ', 1500, 924); g.fillText(' [#()#] ', 1500, 976); g.fillText(' [####] ', 1500, 1028);
    g.font = '72px VT'; g.fillText('BRANKAS PRIVAT TERKUNCI', 620, 900); }
  g.restore();
  // phosphor scanlines + vignette
  g.save(); g.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 2);
  const v = g.createRadialGradient(960, 540, 400, 960, 540, 1150); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = v; g.fillRect(0, 0, W, H); g.restore();
  return { focus: [960, 500] };
}

// ════════ G8 · LABEL! · Swiss: strict grid, one sans, signal red. Boxes snap onto Raka's clip ════════
export function swiss(g, lt, S) {
  const D = S.t1 - S.t0, p = lt / D, B = 60 / R[S.r].bpm;
  const red = '#e30613';
  g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, W, H);
  // 12-column grid
  g.strokeStyle = 'rgba(0,0,0,.07)'; g.lineWidth = 2; for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(120 + i * 140, 0); g.lineTo(120 + i * 140, H); g.stroke(); }
  g.fillStyle = '#111'; g.font = '800 120px Inter'; g.fillText('Label.', 120, 200);
  g.font = '500 34px Inter'; g.fillText('Annotation · klip_gudang.mp4 · frame 00:04:12', 120, 260);
  // the clip frame: abstract POV of hands + box (from Raka's head camera — red dot top-left)
  const fx = 120, fy = 320, fw = 1120, fh = 560;
  g.fillStyle = '#d9d9d4'; g.fillRect(fx, fy, fw, fh);
  g.fillStyle = '#111'; g.beginPath(); g.arc(fx + 380, fy + 400, 90, 0, TAU); g.fill(); g.beginPath(); g.arc(fx + 760, fy + 400, 90, 0, TAU); g.fill();
  g.fillRect(fx + 440, fy + 230, 260, 200);
  g.fillStyle = red; g.beginPath(); g.arc(fx + 40, fy + 40, 16, 0, TAU); g.fill();
  // bounding boxes snapping in on beats
  const boxes = [[fx + 270, fy + 290, 220, 220, 'TANGAN KIRI'], [fx + 650, fy + 290, 220, 220, 'TANGAN KANAN'], [fx + 420, fy + 210, 300, 240, 'KARDUS']];
  boxes.forEach(([x, y, w, h, lab], i) => { const u = seg(lt, (2 + i) * B, (2 + i) * B + .1); if (u <= 0) return; const k = lerp(1.25, 1, eo(u));
    g.save(); g.translate(x + w / 2, y + h / 2); g.scale(k, k); g.strokeStyle = red; g.lineWidth = 7; g.strokeRect(-w / 2, -h / 2, w, h);
    g.fillStyle = red; g.font = '700 30px Inter'; const tw = g.measureText(lab).width; g.fillRect(-w / 2, -h / 2 - 44, tw + 24, 44); g.fillStyle = '#fff'; g.fillText(lab, -w / 2 + 12, -h / 2 - 12); g.restore(); });
  // timeline segments
  g.fillStyle = '#111'; g.font = '700 30px Inter'; g.fillText('AKSI', 120, 930);
  const segs = [['AMBIL', .2], ['ANGKAT', .35], ['TARUH', .25]]; let x = 260;
  segs.forEach(([lab, w], i) => { const u = seg(lt, (5 + i * .5) * B, (5 + i * .5) * B + .12); const ww = w * 980 * eo(u); g.fillStyle = i === 1 ? red : '#111'; g.fillRect(x, 900, ww, 50); if (u >= 1) { g.fillStyle = '#fff'; g.fillText(lab, x + 16, 936); } x += w * 980 + 8; });
  // right column: label list
  g.fillStyle = '#111'; g.font = '700 40px Inter'; g.fillText('Skema v2', 1380, 380);
  ['aksi', 'tangan', 'objek', 'waktu'].forEach((l, i) => { const on = lt > (2 + i) * B; g.fillStyle = on ? red : '#999'; g.fillRect(1380, 430 + i * 80, 40, 40); g.fillStyle = '#111'; g.font = '500 40px Inter'; g.fillText(l, 1450, 466 + i * 80); });
  return { focus: [680, 600] };
}

// ════════ G9 / G9b · CEK! · woodcut: QA stamp. Raka tries to stamp his own clip → the stamp kicks back ════════
function carve(g, x, y, w, h, gap = 16, ang = .35) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = '#f1ead7'; g.lineWidth = 4; g.beginPath(); for (let i = -h; i < w + h; i += gap) { g.moveTo(x + i, y + h); g.lineTo(x + i + h * ang, y); } g.stroke(); g.restore(); }
export function wood(g, lt, S) {
  const D = S.t1 - S.t0, p = lt / D, lq = step(lt, S), other = !!S.other;
  const ink = '#141210', paper = '#f1ead7', red = '#c8102e';
  g.fillStyle = paper; g.fillRect(0, 0, W, H);
  // desk
  g.fillStyle = ink; g.fillRect(0, 760, W, 320); carve(g, 0, 790, W, 290, 22, .1);
  // the clip being reviewed: a print showing Raka's face (his own work)
  g.fillStyle = ink; g.fillRect(760, 520, 420, 290); g.fillStyle = paper; g.fillRect(780, 540, 380, 250);
  const mini = geom(970, 900, 46, { mouth: 'grin' });
  drawHero(g, mini, { skin: paper, shirt: ink, pants: ink, hair: ink, shoe: ink, cam: red, harness: ink, chestFill: ink, ol: ink, lw: 4, eyes: ink, lens: paper, band: ink });
  g.font = '700 30px Inter'; g.fillStyle = ink; g.fillText(other ? 'klip: Raka' : 'klip: Raka (karya sendiri)', 770, 500);
  // reviewer
  let rev, st;
  if (!other) {
    const raise = seg(p, .2, .42), slam = seg(p, .42, .5), kick = seg(p, .5, .7);
    const armA = lerp(lerp(.4, 2.9, eo(raise)), 1.4, ei(slam)) + Math.sin(kick * Math.PI) * 1.3;
    rev = geom(520, 1060, 112, { armR: [armA, -.2], armL: [.4, 0], look: .5, eyes: kick > 0 ? 'closed' : 'open', mouth: kick > 0 ? 'o' : 'smile', lean: kick > 0 ? -Math.sin(kick * Math.PI) * .5 : 0 });
    st = { skin: paper, shirt: ink, pants: ink, hair: ink, shoe: ink, cam: red, harness: paper, chestFill: paper, ol: ink, lw: 6, eyes: ink, lens: ink, band: ink };
  } else {
    const raise = seg(p, .2, .4), slam = seg(p, .4, .48);
    const armA = lerp(lerp(.4, 2.9, eo(raise)), 1.5, ei(slam));
    rev = geom(1460, 1060, 112, { armL: [armA, -.2], armR: [.4, 0], look: -.5, mouth: p > .48 ? 'grin' : 'smile' });
    st = { skin: paper, shirt: red, pants: ink, hair: ink, shoe: ink, ol: ink, lw: 6, eyes: ink, noHeadcam: true, noChest: true, band: 'transparent' };
    // Raka watches from the side, thumbs up at the end
    const rk = geom(300, 1060, 96, { armR: p > .55 ? [2.5, .3] : [.3, 0], mouth: p > .55 ? 'grin' : 'smile', look: .5 });
    drawHero(g, rk, { skin: paper, shirt: ink, pants: ink, hair: ink, shoe: ink, cam: red, harness: paper, chestFill: paper, ol: ink, lw: 6, eyes: ink, lens: ink, band: ink });
  }
  drawHero(g, rev, st);
  carve(g, rev.torso[0][0], rev.torso[0][1], rev.torso[1][0] - rev.torso[0][0], rev.hip[1] - rev.torso[0][1], 14, .3);
  if (other) { g.save(); g.strokeStyle = ink; g.lineWidth = 6; for (const e of [rev.eyeL, rev.eyeR]) { g.beginPath(); g.arc(e[0], e[1], 26, 0, TAU); g.stroke(); } g.restore(); g.font = '700 30px Inter'; g.fillStyle = ink; g.fillText('QA Specialist (independen)', 1260, 700); }
  // the stamp in the reviewer's hand
  const hand = other ? rev.armL[2] : rev.armR[2];
  g.save(); g.translate(hand[0], hand[1]); g.fillStyle = ink; g.fillRect(-26, -90, 52, 90); g.fillRect(-70, 0, 140, 40); g.restore();
  // result
  if (!other && p > .5) {
    const k = back(seg(p, .5, .58), 2.6); g.save(); g.translate(970, 400); g.rotate(-.08); g.scale(k, k); g.fillStyle = red; g.fillRect(-380, -80, 760, 160); g.fillStyle = paper; g.font = '900 104px Inter'; g.textAlign = 'center'; g.fillText('KONFLIK!', 0, 38); g.restore();
    // stars of the bonk
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + lt * 6; g.save(); g.translate(rev.head[0] + Math.cos(a) * 150, rev.head[1] - 120 + Math.sin(a) * 40); g.fillStyle = ink; g.beginPath(); for (let k2 = 0; k2 < 10; k2++) { const r = k2 % 2 ? 10 : 24; g.lineTo(Math.cos(k2 / 10 * TAU) * r, Math.sin(k2 / 10 * TAU) * r); } g.fill(); g.restore(); }
  }
  if (other && p > .48) { const k = back(seg(p, .48, .56), 2.6); g.save(); g.translate(970, 665); g.rotate(-.15); g.scale(k, k); g.strokeStyle = red; g.lineWidth = 12; g.strokeRect(-200, -70, 400, 140); g.fillStyle = red; g.font = '900 96px Inter'; g.textAlign = 'center'; g.fillText('LULUS', 0, 34); g.restore(); }
  return { focus: [970, 600] };
}

// ════════ G10 · REKRUT! · pop art: a freelancer service card. Price tag slashed; RECRUIT FREELANCER → POW ════════
export function pop(g, lt, S) {
  const D = S.t1 - S.t0, p = lt / D, lq = step(lt, S);
  g.fillStyle = '#ffe600'; g.fillRect(0, 0, W, H);
  g.save(); g.fillStyle = g.createPattern(TX.bendayRed, 'repeat'); g.globalAlpha = .5; g.fillRect(0, 0, W, H); g.restore();
  // rays
  g.save(); g.translate(960, 540); g.fillStyle = 'rgba(255,255,255,.45)'; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1400, i / 16 * TAU, (i + .45) / 16 * TAU); g.fill(); } g.restore();
  const ol = '#111', lw = 12;
  // the service card
  g.save(); g.translate(560, 540); g.rotate(-.04);
  g.fillStyle = ol; g.fillRect(-380 + 16, -400 + 16, 760, 800); g.fillStyle = '#fff'; g.fillRect(-380, -400, 760, 800); g.lineWidth = lw; g.strokeStyle = ol; g.strokeRect(-380, -400, 760, 800);
  g.fillStyle = '#00a3e0'; g.fillRect(-380, -400, 760, 300); g.strokeRect(-380, -400, 760, 300);
  const G = geom(0, -100, 44, { mouth: 'grin', armR: [2.4, .4] });
  drawHero(g, G, { ...RAKA, shirt: '#fff', pants: '#1b3a8a', skin: '#ffc8a0', ol, lw: 6 });
  g.fillStyle = ol; g.font = '900 54px Inter'; g.fillText('Raka · Video Contributor', -350, -20);
  g.font = '700 36px Inter'; g.fillText('✔ Verified   ★ On-time 98%', -350, 40);
  g.font = '500 34px Inter'; g.fillText('Kamera kepala + dada · 1080p 30fps', -350, 100); g.fillText('Gudang · Dapur · Bengkel', -350, 150);
  // the price tag gets slashed
  const slash = seg(p, .22, .32);
  g.save(); g.translate(170, 250); g.rotate(.08); g.fillStyle = '#ff2d55'; g.fillRect(-150, -48, 300, 96); g.strokeRect(-150, -48, 300, 96); g.fillStyle = '#fff'; g.font = '900 56px Inter'; g.textAlign = 'center'; g.fillText('Rp ???', 0, 20);
  if (slash > 0) { g.strokeStyle = ol; g.lineWidth = 22; g.beginPath(); g.moveTo(-170, -60); g.lineTo(-170 + 340 * slash, -60 + 120 * slash); g.stroke(); }
  g.restore();
  // recruit button
  const press = seg(p, .55, .6) - seg(p, .62, .7);
  g.fillStyle = ol; g.fillRect(-330 + 10, 310 + 10, 660, 70); g.fillStyle = '#ff2d55'; g.fillRect(-330 + press * 8, 310 + press * 8, 660, 70); g.strokeRect(-330 + press * 8, 310 + press * 8, 660, 70);
  g.fillStyle = '#fff'; g.font = '900 44px Inter'; g.textAlign = 'center'; g.fillText('RECRUIT FREELANCER', press * 8, 362 + press * 8);
  g.restore();
  // "TANPA HARGA PUBLIK" speech burst
  if (slash >= 1) { const k = back(seg(p, .32, .4), 2); g.save(); g.translate(1380, 300); g.scale(k, k); g.fillStyle = '#fff'; g.strokeStyle = ol; g.lineWidth = lw; g.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, r = i % 2 ? 210 : 270; g.lineTo(Math.cos(a) * r * 1.4, Math.sin(a) * r * .8); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = ol; g.font = '900 64px Inter'; g.textAlign = 'center'; g.fillText('TANPA HARGA', 0, -6); g.fillText('PUBLIK!', 0, 64); g.restore(); }
  // vendor's pointing hand
  const hx = lerp(2000, 820, eo(seg(p, .4, .56))), hy = lerp(1100, 890, eo(seg(p, .4, .56)));
  g.save(); g.translate(hx, hy); g.rotate(-.5); g.fillStyle = '#ffc8a0'; g.strokeStyle = ol; g.lineWidth = lw;
  g.beginPath(); g.roundRect(0, -50, 360, 120, 40); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-160, -40, 200, 46, 22); g.fill(); g.stroke();
  g.fillStyle = '#1b3a8a'; g.fillRect(340, -70, 260, 160); g.strokeRect(340, -70, 260, 160); g.fillStyle = ol; g.font = '900 34px Inter'; g.fillText('VENDOR', 380, 22); g.restore();
  // POW
  if (p > .6) { const k = back(seg(p, .6, .68), 2.6); g.save(); g.translate(1340, 760); g.rotate(.1); g.scale(k, k); g.fillStyle = '#ff2d55'; g.strokeStyle = ol; g.lineWidth = lw; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = i % 2 ? 140 : 230; g.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffe600'; g.font = '900 120px Inter'; g.textAlign = 'center'; g.strokeText('POW!', 0, 44); g.fillText('POW!', 0, 44); g.restore(); }
  return { focus: [560, 600] };
}

// ════════ G11 · PILIH! · 1-bit: a structured private offer window; chat crossed out; TERIMA → Work Order ════════
export function bit(g, lt, S) {
  const D = S.t1 - S.t0, p = lt / D;
  const c = TX.layer2.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0);
  const bw = mk(480, 270), b = bw.getContext('2d');
  // dithered desktop pattern
  b.fillStyle = '#fff'; b.fillRect(0, 0, 480, 270); b.fillStyle = '#000'; for (let y = 0; y < 270; y += 2) for (let x = (y / 2) % 2; x < 480; x += 2) b.fillRect(x, y, 1, 1);
  // window (Unifont is a 16 px bitmap face: keep every size at 16 so it stays crisp after the 1-bit threshold)
  b.fillStyle = '#000'; b.fillRect(34, 14, 412, 246); b.fillStyle = '#fff'; b.fillRect(30, 10, 412, 246); b.strokeStyle = '#000'; b.lineWidth = 1; b.strokeRect(30.5, 10.5, 411, 245);
  for (let y = 13; y < 30; y += 2) { b.fillStyle = '#000'; b.fillRect(31, y, 410, 1); }
  b.font = '16px Silk'; b.textBaseline = 'alphabetic';
  b.fillStyle = '#fff'; b.fillRect(160, 11, 152, 19); b.fillStyle = '#000'; b.fillText('PRIVATE OFFER v2', 172, 26);
  const rows = ['Scope: 10 jam video gudang', 'Spec : Capture Spec v1.0', 'Fee  : rincian transparan', 'Dana : sudah direservasi'];
  rows.forEach((r, i) => { if (p > .12 + i * .05) b.fillText(r, 42, 54 + i * 20); });
  // chat icon crossed out
  b.strokeRect(370.5, 40.5, 56, 30); b.beginPath(); b.moveTo(378, 70); b.lineTo(376, 80); b.lineTo(388, 70); b.stroke(); b.fillText('CHAT', 382, 61);
  if (p > .3) { b.lineWidth = 3; b.beginPath(); b.moveTo(364, 86); b.lineTo(432, 34); b.stroke(); b.lineWidth = 1; }
  // buttons
  const btn = [['TERIMA', 42], ['COUNTER', 168], ['TOLAK', 302]];
  const pressed = p > .6 && p < .68;
  btn.forEach(([l, x], i) => { const inv = i === 0 && pressed; b.fillStyle = inv ? '#000' : '#fff'; b.beginPath(); b.roundRect(x + .5, 146.5, 112, 26, 6); b.fill(); b.stroke(); if (i === 0) { b.beginPath(); b.roundRect(x - 2.5, 143.5, 118, 32, 8); b.stroke(); } b.fillStyle = inv ? '#fff' : '#000'; b.fillText(l, x + 56 - l.length * 4, 165); });
  // result
  if (p > .68) { b.fillStyle = '#000'; b.fillRect(42, 190, 388, 54); b.fillStyle = '#fff'; b.fillText('AGREEMENT OK', 56, 212); b.fillText('-> WORK ORDER #0042', 56, 234); }
  // cursor
  const cx = lerp(440, 96, eo(seg(p, .35, .58))), cy = lerp(262, 160, eo(seg(p, .35, .58)));
  b.fillStyle = '#000'; b.beginPath(); b.moveTo(cx, cy); b.lineTo(cx, cy + 16); b.lineTo(cx + 4, cy + 12); b.lineTo(cx + 8, cy + 19); b.lineTo(cx + 10, cy + 18); b.lineTo(cx + 7, cy + 11); b.lineTo(cx + 12, cy + 11); b.closePath(); b.fill();
  b.fillStyle = '#fff'; b.beginPath(); b.moveTo(cx + 1, cy + 3); b.lineTo(cx + 1, cy + 13); b.lineTo(cx + 4, cy + 10); b.lineTo(cx + 7, cy + 16); b.lineTo(cx + 8, cy + 15); b.lineTo(cx + 6, cy + 10); b.lineTo(cx + 9, cy + 10); b.closePath(); b.fill();
  // threshold to pure 1-bit
  const id = b.getImageData(0, 0, 480, 270), d = id.data; for (let i = 0; i < d.length; i += 4) { const v = d[i] > 127 ? 255 : 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } b.putImageData(id, 0, 0);
  g.imageSmoothingEnabled = false; g.drawImage(bw, 0, 0, W, H); g.imageSmoothingEnabled = true;
  return { focus: [cx * 4, cy * 4] };
}

// ════════ BOSS · KIRIM DATASET! · mixed media: every earlier medium hands its piece into one package ════════
// thumbs: cached canvases of earlier games (for the pieces). hush: the silent push into the consent card
export function boss(g, lt, S, thumbs) {
  const D = S.t1 - S.t0, p = lt / D, B = 60 / R[S.r].bpm;
  // ground: a clean light-teal workspace (the EgvoX workspace look)
  g.fillStyle = '#e8f4f3'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(2,127,134,.12)'; g.lineWidth = 2; for (let x = 0; x < W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  // conveyor to ENTERPRISE dock
  g.fillStyle = '#263f42'; g.fillRect(0, 820, W, 60); g.fillStyle = '#42595b'; for (let i = 0; i < 40; i++) { const x = ((i * 60 - lt * 240 * seg(p, .8, 1)) % 2400 + 2400) % 2400 - 120; g.fillRect(x, 830, 30, 40); }
  g.fillStyle = '#027F86'; g.fillRect(1640, 380, 280, 440); g.fillStyle = '#fff'; g.font = '700 44px Inter'; g.fillText('ENTERPRISE', 1660, 450); g.font = '500 30px Inter'; g.fillText('dock', 1660, 495);
  // the package (camera case style) assembling at center
  const ship = seg(p, .84, 1), bx = lerp(960, 1780, ei(ship)), by = 680;
  const slots = [
    ['KLIP VIDEO', 'pixel', [-230, -110]], ['LABEL', 'swiss', [0, -110]], ['QA LULUS', 'wood', [230, -110]],
    ['METADATA', 'blue', [-230, 40]], ['RIGHTS MANIFEST', 'riso', [0, 40]], ['CHECKSUM', 'term', [230, 40]],
  ];
  g.save(); g.translate(bx, by);
  g.fillStyle = '#0c1416'; g.beginPath(); g.roundRect(-380 + 12, -230 + 12, 760, 420, 30); g.fill();
  g.fillStyle = '#FC840E'; g.beginPath(); g.roundRect(-380, -230, 760, 420, 30); g.fill(); g.lineWidth = 8; g.strokeStyle = '#0c1416'; g.stroke();
  g.fillStyle = '#fff'; g.font = '800 40px Inter'; g.textAlign = 'center'; g.fillText('DATASET · EgvoX', 0, -180);
  slots.forEach(([lab, med, [sx, sy]], i) => {
    const a = (1.5 + i * 2) * B, u = seg(lt, a, a + B);                        // one piece per 2 beats
    const isRights = med === 'riso';
    g.save(); g.translate(sx, sy);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-100, -60, 200, 120);
    if (u > 0) {
      const fly = 1 - eo(u), fx = fly * (i % 3 - 1) * 900, fy = -fly * 700;
      g.translate(fx, fy); g.rotate(fly * (i % 2 ? .6 : -.6));
      if (thumbs[med]) g.drawImage(thumbs[med], -100, -60, 200, 120);
      g.strokeStyle = '#0c1416'; g.lineWidth = 5; g.strokeRect(-100, -60, 200, 120);
      if (isRights) {      // the consent card from the failed game becomes the Rights Manifest
        g.fillStyle = RISO.blue; g.fillRect(-70, -40, 140, 80); g.fillStyle = RISO.paper; g.font = '900 30px Inter'; g.fillText('IZIN ✓', 0, 10);
      }
      g.fillStyle = '#0c1416'; g.fillRect(-100, 60, 200, 34); g.fillStyle = '#fff'; g.font = '700 21px Inter'; g.fillText(lab, 0, 84);
    }
    g.restore();
  });
  // lid closes, seal
  if (p > .76) { const k = back(seg(p, .76, .82), 2.6); g.save(); g.scale(k, k); g.fillStyle = '#2EE59D'; g.beginPath(); g.arc(300, 150, 70, 0, TAU); g.fill(); g.lineWidth = 8; g.strokeStyle = '#0c1416'; g.stroke(); g.fillStyle = '#0c1416'; g.font = '900 64px Inter'; g.fillText('✓', 300, 172); g.restore(); }
  g.restore();
  // Raka (home toon) pushing it at the end, with both cameras
  const rx = bx - 560, run = ship > 0;
  const G = geom(rx, 880, 66, { lean: run ? .5 : 0, armR: run ? [1.4, -.2] : [.3, 0], armL: run ? [1.3, -.3] : [.3, 0], mouth: 'grin', legL: run ? [Math.sin(lt * 18) * .5, 0] : [.06, 0], legR: run ? [-Math.sin(lt * 18) * .5, 0] : [.06, 0] });
  drawHero(g, G, { ...RAKA, lw: 7 });
  return { focus: [960, 640], rights: [bx, by + 40] };
}
